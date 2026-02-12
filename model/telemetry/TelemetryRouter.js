import L2Selector from '../../shared/kernel/L2Selector.js';
import L3Integrity from '../../shared/kernel/L3Integrity.js';

/*
TelemetryRouter.js
The Sovereign Traffic Controller for Distributed Telemetry.
Routes intent to the correct physical or logical host.
v8.2: Support for Manifest-Driven Deletion (DELETE with body).
*/

class TelemetryRouter {
    constructor(state, network) {
        this.state = state; 
        this.network = network; 
        this.pendingRequests = new Map(); 
    }

    async route(method, params, body, query) {
        const { hostId, layerId, collection, entityId, op } = params;

        if (!hostId && method === 'GET') {
            return this.listHosts();
        }

        if (op) {
            return this.executeOps(hostId, op, body);
        }

        if (hostId === 'server' || hostId === 'local') {
            return this.executeLocal(method, layerId, collection, entityId, body, query);
        }

        if (method === 'GET') {
            return this.executeRemote(hostId, layerId, collection, entityId, query);
        }

        return { error: 'Method Not Allowed on Remote Host', code: 405 };
    }

    listHosts() {
        const hosts = [{ id: 'local', type: 'headless', status: 'ACTIVE' }];
        if (this.network && this.network.clients) {
            this.network.clients.forEach((peer, ws) => {
                hosts.push({
                    id: peer.id, 
                    type: 'browser',
                    status: ws.readyState === 1 ? 'ACTIVE' : 'OFFLINE',
                    address: peer.key 
                });
            });
        }
        return hosts;
    }

    executeOps(hostId, op, body) {
        const packet = { plane: 'mgmt', cmd: '', body: body || {} };
        
        switch (op) {
            case 'reload': packet.cmd = 'reload-client'; break;
            case 'refresh': packet.cmd = 'rx-l1'; packet.body = this.state.exportModel(); break;
            case 'lock': packet.cmd = 'system-lock'; packet.body = { value: body?.value === true }; break;
            default: return { error: `Operation ${op} not recognized`, code: 400 };
        }

        if (hostId === 'broadcast') {
            this.network.broadcast(packet);
            return { status: 'ok', target: 'broadcast' };
        } else {
            const sent = this.network.sendTo(hostId, packet);
            return sent ? { status: 'ok', target: hostId } : { error: 'Host Offline', code: 404 };
        }
    }

    executeLocal(method, layer, collection, id, body, query) {
        if (method === 'GET') {
            if (layer === 'l0') {
                return {
                    host: 'local',
                    type: 'headless',
                    status: 'ACTIVE',
                    metrics: {
                        uptime: Math.round(process.uptime()),
                        memory: process.memoryUsage(),
                        cpu: process.cpuUsage()
                    },
                    capabilities: ['l1-l3', 'telemetry-hub', 'persistence', 'distributed-soul']
                };
            }

            if (layer === 'projection') {
                const identifier = collection; 
                if (!identifier) return { error: 'Entity identifier required', code: 400 };

                let kind = null;
                let resolvedId = null;
                const kinds = ['node', 'link', 'route', 'layout', 'zone', 'group'];
                for (const k of kinds) {
                    resolvedId = this.state.resolve(k, identifier);
                    if (resolvedId) { kind = k; break; }
                }
                if (!kind) return { error: 'Entity Not Found', code: 404 };

                const coll = kind + 's';
                const entity = this.state.find(kind, resolvedId);

                return {
                    identity: { id: resolvedId, name: entity.name, kind, host: 'local' },
                    l1: entity,
                    l2: this.executeLocal('GET', 'l2', coll, resolvedId),
                    l3: this.executeLocal('GET', 'l3', coll, resolvedId),
                    l4: this.executeLocal('GET', 'l4', coll, resolvedId)
                };
            }

            // Universal Read Resolver (Layer-Agnostic ID/Name resolution)
            const key = collection?.endsWith('s') ? collection.slice(0, -1) : collection;
            let resolvedId = id;
            if (id && layer !== 'l1' && layer !== 'l4') { 
                 resolvedId = this.state.resolve(key, id) || id;
            }

            if (layer === 'l1') {
                if (collection === 'hash') {
                    const model = this.state.exportModel();
                    const islands = {
                        collections: {
                            nodes: L3Integrity.hash(model.node || []),
                            links: L3Integrity.hash(model.link || []),
                            routes: L3Integrity.hash(model.route || []),
                            layouts: L3Integrity.hash(model.layout || []),
                            styles: L3Integrity.hash(model.style || [])
                        }
                    };
                    const rootHash = L3Integrity.hash(islands.collections);
                    if (id) return islands.collections[id] || { error: 'Hash Island Not Found', code: 404 };
                    return { hash: rootHash, islands };
                }
                if (id) {
                    const rId = this.state.resolve(key, id);
                    if (!rId) return { error: 'Entity Not Found', code: 404 };
                    const entity = this.state.find(key, rId);
                    return entity || { error: 'Not Found', code: 404 };
                }
                return key ? (this.state.get(key) || []) : this.state.exportModel();
            }

            if (layer === 'l2') {
                const ir = this.state.resolveL2 ? this.state.resolveL2() : null;
                if (!ir) return { error: 'L2 Not Ready', code: 503 };
                
                if (collection === 'hash') {
                    if (id) return ir.metadata.hashes[id] || { error: 'Hash Island Not Found', code: 404 };
                    return ir.metadata;
                }

                const target = collection ? (ir[collection] || []) : ir;
                if (id) {
                    const entity = Array.isArray(target) ? target.find(e => e.id === resolvedId) : target[resolvedId];
                    return entity || { error: 'Not Found', code: 404 };
                }
                return target;
            }

            if (layer === 'l3') {
                const ir = this.state.resolveL3 ? this.state.resolveL3() : null;
                if (!ir) return { error: 'L3 Not Ready', code: 503 };
                
                if (collection === 'hash') {
                    if (id) {
                        const h = ir.metadata.hashes;
                        return h.islands?.collections[id] || h.islands?.structure.find(s => s.id === id) || h[id] || { error: 'Hash Island Not Found', code: 404 };
                    }
                    return ir.metadata;
                }

                const target = collection ? (ir.geometry[collection] || []) : ir;
                if (id) {
                    const entity = Array.isArray(target) ? target.find(e => e.id === resolvedId) : target[resolvedId];
                    return entity || { error: 'Not Found', code: 404 };
                }
                return target;
            }

            if (layer === 'l4') {
                const l4 = this.state.resolveL4 ? this.state.resolveL4() : null;
                if (!l4) return { error: 'L4 Not Ready', code: 503 };

                if (collection === 'hash') {
                    if (id) return l4.metadata?.hashes?.[id] || l4.metadata?.islands?.collections?.[id] || { error: 'Hash Island Not Found', code: 404 };
                    return l4.metadata || { hash: l4.hash };
                }

                if (collection === 'export') {
                    return { type: 'image/svg+xml', data: l4.svg };
                }

                if (id) {
                    const compiler = this.state.compiler; // Assuming compiler is bound to model or available
                    // We can use the bound resolveL4 logic or call the compiler directly if available
                    // For now, let's assume we can get it from the model's resolveL4 context if we enhance it
                    const entityL4 = this.state.getEntityL4 ? this.state.getEntityL4(key, resolvedId) : null;
                    return entityL4 || { error: 'L4 Entity Not Found', code: 404 };
                }
            }
            
            return { error: 'Representation Not Found', code: 404 };
        }

        // L1 MUTATIONS (POST/PATCH/DELETE/PUT)
        if (layer === 'l1') {
            if (method === 'PUT') {
                const kind = (collection?.endsWith('s') ? collection.slice(0, -1) : collection) || body.kind;
                const name = body.name || (Array.isArray(body) ? null : body.name);

                if (kind && name) {
                    const changeSet = this.state.delta.plan([body]);
                    if (query.plan === 'true') return changeSet;
                    const report = this.state.delta.execute(changeSet);
                    return { status: 'ok', action: report[0].action, id: report[0].id };
                } else if (!collection) {
                    if (query.plan === 'true') return this.state.delta.plan(body);
                    const report = this.state.import(body);
                    return { status: 'ok', action: 'merged', report };
                }
                return { error: 'Kind and Name are required for idempotent granular apply', code: 400 };
            }

            if (method === 'DELETE' && !collection) {
                if (body && (Array.isArray(body) || Object.keys(body).length > 0)) {
                    // Manifest-Driven Deletion
                    const recursive = query.recursive === 'true';
                    const changeSet = this.state.delta.planDeletion(body, recursive);
                    if (query.plan === 'true') return changeSet;
                    const report = this.state.delta.execute(changeSet);
                    return { status: 'ok', action: 'purged', report };
                } else {
                    // Global Clear
                    this.state.clear();
                    return { status: 'ok' };
                }
            }

            if (!collection) {
                if (method === 'POST') { this.state.load(body); return { status: 'ok' }; }
                if (method === 'PATCH') { this.state.import(body); return { status: 'ok' }; }
                return { error: 'Method not supported for bulk L1', code: 405 };
            }

            const kind = collection?.endsWith('s') ? collection.slice(0, -1) : collection;
            if (!this.state.entity[kind]) return { error: `Invalid collection: ${collection}`, code: 400 };

            if (method === 'POST') return { status: 'ok', id: this.state.entity[kind].create(body) };
            
            if (method === 'PATCH' && id) {
                const resolvedId = this.state.resolve(kind, id);
                if (!resolvedId) return { error: 'Entity Not Found', code: 404 };
                return { status: 'ok', id: this.state.entity[kind].update(resolvedId, body) };
            }
            
            if (method === 'DELETE' && id) {
                const resolvedId = this.state.resolve(kind, id);
                if (!resolvedId) return { error: 'Entity Not Found', code: 404 };
                const recursive = query.recursive === 'true';
                const changeSet = this.state.delta.planDeletion([{ kind, id: resolvedId }], recursive);
                const report = this.state.delta.execute(changeSet);
                return { status: 'ok', action: 'deleted', report };
            }
        }

        return { error: 'Resource or Method not supported', code: 400 };
    }

    executeRemote(clientId, layer, collection, id, query) {
        return new Promise((resolve, reject) => {
            const txId = `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            const packet = { 
                op: 'READ', 
                layer: layer, 
                target: (layer === 'projection') ? 'projection' : collection, 
                id: (layer === 'projection') ? collection : id, 
                options: query, 
                txId 
            };
            
            const timeout = setTimeout(() => {
                this.pendingRequests.delete(txId);
                reject({ error: `Client ${clientId} Timeout`, code: 504 });
            }, 3000); 
            this.pendingRequests.set(txId, { resolve, reject, timeout });
            const sent = this.network.sendTo(clientId, packet);
            if (!sent) {
                clearTimeout(timeout);
                this.pendingRequests.delete(txId);
                reject({ error: `Client ${clientId} Offline`, code: 404 });
            }
        });
    }

    resolveRemote(packet) {
        const { txId, status, payload, error } = packet;
        if (!this.pendingRequests.has(txId)) return; 
        const latch = this.pendingRequests.get(txId);
        clearTimeout(latch.timeout);
        this.pendingRequests.delete(txId);
        if (status === 'OK') latch.resolve(payload);
        else latch.resolve({ error: error || 'Client Error', code: 500 });
    }
}

export default TelemetryRouter;
