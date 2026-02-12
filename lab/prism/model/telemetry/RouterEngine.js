import L2Selector from '../../shared/kernel/L2Selector.js';

/*
RouterEngine.js
The Sovereign Traffic Controller for Distributed Telemetry.
Routes intent to the correct physical or logical host.
*/

class RouterEngine {
    constructor(state, network) {
        this.state = state; // Access to L1/L2/L3 Memory
        this.network = network; // Access to WebSocket Dataplane
        this.pendingRequests = new Map(); // Correlation ID -> Resolution Promise
    }

    /**
     * Entry Point: Resolves a Deep Address Request
     * URI: /hosts/:hostId/layers/:layerId/:collection/:entityId
     */
    async route(params, query) {
        const { hostId, layerId, collection, entityId } = params;

        // 1. Local Sovereignty (Server Query)
        if (hostId === 'server' || hostId === 'local') {
            return this.executeLocal(layerId, collection, entityId, query);
        }

        // 2. Remote Sovereignty (Client Query)
        return this.executeRemote(hostId, layerId, collection, entityId, query);
    }

    /**
     * Executes a query against the Server's Memory State
     */
    executeLocal(layer, collection, id, query) {
        // L1: Semantic State (Raw Manifest)
        if (layer === 'l1') {
            // Mapping: collection 'nodes' -> entity key 'node'
            const key = collection.endsWith('s') ? collection.slice(0, -1) : collection; 
            if (id) {
                const entity = this.state.entity[key]?.get(id);
                return entity || { error: 'Not Found', code: 404 };
            }
            return this.state.get(key) || [];
        }

        // L2: Symbolic State (Compiler Output)
        if (layer === 'l2') {
            const ir = this.state.resolveL2 ? this.state.resolveL2() : null;
            if (!ir) return { error: 'L2 Not Ready', code: 503 };
            
            const target = ir[collection] || []; // routes, nodes
            if (id) {
                const entity = Array.isArray(target) 
                    ? target.find(e => e.id === id) 
                    : target[id];
                return entity || { error: 'Not Found', code: 404 };
            }
            return target;
        }

        // L3: Spatial State (Geometry Output)
        if (layer === 'l3') {
            const ir = this.state.resolveL3 ? this.state.resolveL3() : null;
            if (!ir) return { error: 'L3 Not Ready', code: 503 };

            const target = ir.geometry[collection] || [];
            if (id) {
                const entity = target.find(e => e.id === id);
                return entity || { error: 'Not Found', code: 404 };
            }
            return target;
        }

        return { error: 'Layer Not Supported Locally', code: 400 };
    }

    /**
     * Bridges the request to a remote WebSocket client
     */
    executeRemote(clientId, layer, collection, id, query) {
        return new Promise((resolve, reject) => {
            const txId = `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            // 1. Construct Control Packet
            const packet = {
                op: 'READ',
                layer: layer,
                target: collection,
                id: id,
                options: query,
                txId: txId
            };

            // 2. Register Latch
            const timeout = setTimeout(() => {
                this.pendingRequests.delete(txId);
                reject({ error: 'Client Timeout', code: 504 });
            }, 3000); // 3s SLA

            this.pendingRequests.set(txId, { resolve, reject, timeout });

            // 3. Transmit
            const sent = this.network.sendTo(clientId, packet);
            if (!sent) {
                clearTimeout(timeout);
                this.pendingRequests.delete(txId);
                reject({ error: 'Client Offline', code: 404 });
            }
        });
    }

    /**
     * Handles incoming DATA_RESULT packets from Clients
     */
    resolveRemote(packet) {
        const { txId, status, payload, error } = packet;
        if (!this.pendingRequests.has(txId)) return; // Expired or Unknown

        const latch = this.pendingRequests.get(txId);
        clearTimeout(latch.timeout);
        this.pendingRequests.delete(txId);

        if (status === 'OK') {
            latch.resolve(payload);
        } else {
            latch.resolve({ error: error || 'Client Error', code: 500 });
        }
    }
}

export default RouterEngine;
