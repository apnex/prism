import ky from '../lib/ky.min.js';
import l3Model from './L3Model.js';
import L2Compiler from './L2Compiler.js';
import BlueprintsRegistry from '../registry/BlueprintsRegistry.js';

/*
Director.js - L3 REFLECTOR EDITION
v6.5: Logic-De-Coupling (Substrate-Blind Data Injection).
*/

import L3Kernel from '../shared/kernel/L3Kernel.js';
import L3Integrity from '../shared/kernel/L3Integrity.js';

class Director {
    constructor(draw, network) {
        console.log('INIT new { DIRECTOR: REACTIVE-ORCHESTRATOR }');
        this.draw = draw;
        this.network = network;
        this.booted = false;
        this.locked = true; 

        this.l3kernel = new L3Kernel({
            viewport: { w: 1920, h: 1080 },
            gridScale: 60
        });

        this.compiler = new L2Compiler({
            registry: BlueprintsRegistry
        });

        this.lastL1Frame = null;
        this.genesis = { vars: {}, styles: {} };

        // Reactive Metabolism Buffer
        this.pendingAnchors = new Set(); 
        this.pendingDeletions = new Set(); 
        this.pulseActive = false;
        this.PULSE_MS = 500;
    }

    setLock(value) {
        console.log('[ DIRECTOR ] Interactivity Lock: ' + value);
        this.locked = value;
    }

    getViewport() {
        const container = document.getElementById('container');
        if (container) {
            const rect = container.getBoundingClientRect();
            return {
                w: Math.round(rect.width) || container.clientWidth || 1920,
                h: Math.round(rect.height) || container.clientHeight || 1080
            };
        }
        return { w: window.innerWidth, h: window.innerHeight };
    }

    handleRemote(msg) {
        const cmd = msg.cmd || msg.op;
        switch(cmd) {
            case 'READ': this.handleRead(msg); break;
            case 'system-lock': this.setLock(msg.body.value); break;
            case 'tx-audit': this.performVisualAudit(); break;
            case 'tx-l2-audit': this.performL2Audit(); break;
            case 'tx-l3-audit': this.performL3Audit(); break;
            case 'tx-l4-audit': this.performL4Audit(); break;
            case 'tx-hash-audit': this.performHashAudit(); break;
            case 'rx-l1': this.syncModel(msg.body); break;
            case 'rx-batch':
                console.log(`[ DIRECTOR ] Processing Metabolic Pulse: ${msg.body.length} deltas.`);
                msg.body.forEach(delta => this.handleDelta(delta));
                break;
            case 'rx-delta': this.handleDelta(msg.body); break;
            case 'reload-client': window.location.reload(); break;
            case 'log': console.log('[ SERVER ]: ' + msg.body); break;
        }
    }

    async handleRead(msg) {
        const { layer, target, id, options, txId } = msg;
        let payload = null;
        let status = 'OK';
        let error = null;

        console.log(`[ DIRECTOR ] RX READ: ${layer}/${target}/${id || '*'}`);

        try {
            if (layer === 'projection' || target === 'projection') {
                const identifier = target === 'projection' ? id : target;
                if (!identifier) throw new Error("Entity identifier required for projection");

                let kind = null;
                let resolvedId = null;
                const kinds = ['node', 'link', 'route', 'layout', 'zone', 'group'];
                
                for (const k of kinds) {
                    const collection = k === 'node' ? 'node' : (k === 'route' ? 'route' : k);
                    const entity = this.lastL1Frame[collection]?.find(e => e.id === identifier || e.name === identifier);
                    if (entity) {
                        resolvedId = entity.id;
                        kind = k;
                        break;
                    }
                }

                if (!kind) throw new Error(`Entity ${identifier} not found on client`);
                const coll = kind + 's';
                
                payload = {
                    identity: { id: resolvedId, name: identifier, kind, host: 'remote' },
                    l1: this.lastL1Frame[kind === 'node' ? 'node' : (kind === 'route' ? 'route' : kind)]?.find(e => e.id === resolvedId),
                    l2: this.compiler.compile(this.lastL1Frame)[coll]?.[resolvedId],
                    l3: this.l3kernel.state.geometry[coll]?.find(e => e.id === resolvedId),
                    l4: this.readL4(coll, resolvedId, options)
                };
            } else {
                let resolvedId = id;
                if (id && layer !== 'l0') {
                    const collection = target === 'nodes' ? 'node' : (target === 'routes' ? 'route' : target);
                    const entity = this.lastL1Frame[collection]?.find(e => e.id === id || e.name === id);
                    if (entity) resolvedId = entity.id;
                }

                if (target === 'hash') {
                    payload = this.getHash(layer, id);
                } else if (layer === 'l4') {
                    payload = this.readL4(target, resolvedId, options);
                } else if (layer === 'l3') {
                    const l3 = this.l3kernel.state;
                    if (!l3) throw new Error("L3 Not Ready on client");
                    payload = resolvedId ? l3.geometry[target]?.find(e => e.id === resolvedId) : (target ? l3.geometry[target] : l3);
                } else if (layer === 'l2') {
                    const l2 = this.compiler.compile(this.lastL1Frame);
                    payload = resolvedId ? l2[target]?.find(e => e.id === resolvedId) : (target ? l2[target] : l2);
                } else if (layer === 'l1') {
                    const collection = target === 'nodes' ? 'node' : (target === 'routes' ? 'route' : target);
                    payload = resolvedId ? this.lastL1Frame[collection]?.find(e => e.id === resolvedId) : (target ? this.lastL1Frame[collection] : this.lastL1Frame);
                } else {
                    status = 'ERROR';
                    error = `Layer ${layer} not supported on client`;
                }
            }
        } catch (e) {
            status = 'ERROR';
            error = e.message;
        }

        this.network.socket.send(JSON.stringify({ op: 'RESULT', txId, status, payload, error }));
    }

    getHash(layer, islandId) {
        let hashes = null;
        if (layer === 'l3') hashes = this.l3kernel.state.metadata;
        else if (layer === 'l2') hashes = this.compiler.compile(this.lastL1Frame).metadata;
        else if (layer === 'l4') hashes = this.calculateL4Hash();

        if (hashes && islandId) return hashes.hashes[islandId] || hashes.islands?.collections[islandId] || null;
        return hashes;
    }

    calculateL4Hash() {
        const svg = document.getElementById('container');
        if (!svg) return { hash: 'none' };
        const nodeCount = svg.querySelectorAll('.node').length;
        const linkCount = svg.querySelectorAll('.link').length;
        const routeCount = svg.querySelectorAll('.route').length;
        const state = `nodes:${nodeCount};links:${linkCount};routes:${routeCount}`;
        return { hash: btoa(state).substring(0, 8), islands: { collections: { nodes: nodeCount.toString(), links: linkCount.toString(), routes: routeCount.toString() } } };
    }

    readL4(target, id, options = {}) {
        const results = [];
        const selector = id ? `#${id}, #${id}--path, #${id}--icon, #${id}--label, [id^="${id}-h"]` : `.${target.slice(0, -1)}, .${target}`;
        const elements = document.querySelectorAll(selector);

        elements.forEach(el => {
            const entityId = el.id.replace('--path', '').replace('--icon', '').replace('--label', '');
            const data = { id: el.id, entityId, layer: 'l4', dom: { tag: el.tagName, classes: Array.from(el.classList), attributes: {} }, computed: {}, geometry: {} };
            const attrs = ['d', 'transform', 'x', 'y', 'cx', 'cy', 'r', 'width', 'height', 'style', 'xlink:href', 'href'];
            attrs.forEach(a => { if (el.hasAttribute(a)) data.dom.attributes[a] = el.getAttribute(a); });
            const fields = options.fields || ['stroke', 'fill', 'opacity', 'visibility', 'stroke-width'];
            const computed = window.getComputedStyle(el);
            fields.forEach(f => { data.computed[f] = computed.getPropertyValue(f) || computed[f]; });
            const bbox = el.getBBox ? el.getBBox() : el.getBoundingClientRect();
            data.geometry.bbox = { x: Math.round(bbox.x), y: Math.round(bbox.y), width: Math.round(bbox.width), height: Math.round(bbox.height) };
            results.push(data);
        });
        return results;
    }

    async handleDelta(delta) {
        const { action, kind, entity } = delta;
        if (kind === 'style' || kind === 'class') {
            this.draw.upsertEntity(kind, entity);
            if (!this.lastL1Frame) return;
            if (!this.lastL1Frame[kind]) this.lastL1Frame[kind] = [];
            const idx = this.lastL1Frame[kind].findIndex(e => e.id === entity.id);
            if (idx !== -1) this.lastL1Frame[kind][idx] = entity;
            else this.lastL1Frame[kind].push(entity);
            return;
        }

        if (!this.lastL1Frame) return; 
        if (action === 'delete') {
            const targetId = entity.id || entity;
            if (kind === 'node') {
                const parentId = this.l3kernel.substrate.memberToParent.get(targetId);
                if (parentId) this.pendingAnchors.add({ id: parentId, kind: 'layout' });
            }
            const index = this.lastL1Frame[kind].findIndex(e => e.id === targetId);
            if (index !== -1) this.lastL1Frame[kind].splice(index, 1);
            this.pendingDeletions.add(targetId);
        } else {
            if (!this.lastL1Frame[kind]) this.lastL1Frame[kind] = [];
            const index = this.lastL1Frame[kind].findIndex(e => e.id === entity.id);
            if (index !== -1) this.lastL1Frame[kind][index] = entity;
            else this.lastL1Frame[kind].push(entity);
        }
        this.pendingAnchors.add({ id: entity.id, kind });
        if (!this.pulseActive) {
            this.pulseActive = true;
            setTimeout(() => this.flushMetabolism(), this.PULSE_MS);
        }
    }

    async flushMetabolism() {
        if (!this.lastL1Frame) return;
        const previousIDs = l3Model.getAllIDs();
        this.pendingDeletions.forEach(id => this.draw.deleteEntity(id));

        this.l3kernel.resolver.config.viewport = this.getViewport();
        const l2ir = this.compiler.compile(this.lastL1Frame);
        const l3ir = this.l3kernel.resolve(this.lastL1Frame, l2ir, this.genesis);
        
        this.draw.painter.hydrateTemplates(l2ir.templates);
        l3Model.ingest(l3ir);

        const currentIDs = l3Model.getAllIDs();
        previousIDs.forEach(id => { if (!currentIDs.has(id)) this.draw.deleteEntity(id); });

        const dirtyBuffer = new Set();
        this.pendingAnchors.forEach(anchor => {
            if (!this.pendingDeletions.has(anchor.id)) {
                const affected = this.l3kernel.substrate.getAffectedEntities(anchor.id, anchor.kind);
                affected.forEach(id => dirtyBuffer.add(id));
            }
        });

        dirtyBuffer.forEach(id => {
            const lookup = l3Model.find(id);
            if (lookup) this.draw.upsertEntity(lookup.kind, lookup.entity);
        });

        this.draw.painter.commit();
        this.pendingAnchors.clear();
        this.pendingDeletions.clear();
        this.pulseActive = false;
    }

    async syncModel(l1Frame) {
        console.log('[ DIRECTOR ] Received L1 Model. Resolving Locally...');
        this.lastL1Frame = l1Frame;
        this.l3kernel.resolver.config.viewport = this.getViewport();
        const l2ir = this.compiler.compile(l1Frame);
        const l3ir = this.l3kernel.resolve(l1Frame, l2ir, this.genesis);
        this.draw.painter.hydrateTemplates(l2ir.templates);
        await this.syncL3(l3ir);
    }

    async syncL3(l3ir) {
        l3Model.ingest(l3ir);
        this.draw.clear();
        this.draw.upsertEntity('vars', l3ir.vars);
        const styles = l3Model.get('styles');
        styles.forEach(s => this.draw.upsertEntity('style', s));
        const kinds = ['cells', 'zones', 'groups', 'links', 'routes', 'nodes'];
        kinds.forEach(kind => { if (l3ir.geometry[kind]) l3ir.geometry[kind].forEach(entity => this.draw.upsertEntity(kind, entity)); });
        this.draw.painter.commit();
    }

    async bootstrap() {
        try {
            const theme = await ky.get('http://localhost:4041/api/v1/system/theme').json();
            this.genesis = { vars: theme.vars, styles: theme.styles };
            this.draw.painter.hydrateRegistry(theme.defs);
            this.draw.painter.ingestGenesis(theme.styles);
            this.draw.painter.upsertVars(theme.vars);
            this.draw.painter.commit();
        } catch (e) { console.error('[ DIRECTOR ] Bootstrap Failure:', e); }
        this.network.init();
    }

    async performHashAudit() {
        if (!this.lastL1Frame) return;
        const l2ir = this.compiler.compile(this.lastL1Frame);
        const l3ir = this.l3kernel.resolve(this.lastL1Frame, l2ir, this.genesis);
        const hashes = l3ir.metadata.hashes;
        const svg = this.draw.painter.container ? this.draw.painter.container.outerHTML : 'SVG_NOT_FOUND';
        const l4Hash = L3Integrity.hash(svg);
        const audit = { l2: l2ir.metadata.hash, l3: hashes.root, l4: l4Hash, details: { vars: hashes.vars, styles: hashes.styles, geometry: hashes.geometry } };
        this.network.send('log', `HASH_AUDIT_START: ${JSON.stringify(audit)} :HASH_AUDIT_END`);
    }

    async performL2Audit() {
        const l2ir = this.compiler.compile(this.lastL1Frame);
        this.network.send('log', `L2_AUDIT_START: ${JSON.stringify(l2ir)} :L2_AUDIT_END`);
    }

    async performL3Audit() {
        const l2ir = this.compiler.compile(this.lastL1Frame);
        const l3ir = this.l3kernel.resolve(this.lastL1Frame, l2ir, this.genesis);
        this.network.send('log', `L3_AUDIT_START: ${JSON.stringify(l3ir)} :L3_AUDIT_END`);
    }

    async performL4Audit() {
        this.draw.painter.reflectTelemetry(this.network);
        const container = document.getElementById('container');
        if (!container) return;
        const entities = {};
        const globalStyle = document.getElementById('prism-styles');
        const defs = document.getElementById('defs');
        entities['_metadata'] = { styleSize: globalStyle ? globalStyle.textContent.length : 0, styleContent: globalStyle ? globalStyle.textContent : '', defsSize: defs ? defs.innerHTML.length : 0 };
        const elements = container.querySelectorAll('.node, .icon, .link, .route, .waypoint, .zone, .group, .cell, .label');
        elements.forEach(el => { if (el.id) entities[el.id] = { tag: el.tagName, class: el.getAttribute('class'), style: el.getAttribute('style'), d: el.getAttribute('d'), x: el.getAttribute('x') || el.getAttribute('cx'), y: el.getAttribute('y') || el.getAttribute('cy'), transform: el.getAttribute('transform') }; });
        this.network.send('log', `L4_AUDIT_START: ${JSON.stringify(entities)} :L4_AUDIT_END`);
    }

    async performVisualAudit() {
        const report = { timestamp: new Date().toISOString(), styleTrace: this.draw.painter._trace || [], entities: [] };
        const elements = document.querySelectorAll('.icon, .link, .waypoint');
        elements.forEach(el => { const computed = window.getComputedStyle(el); report.entities.push({ id: el.id, computed: { stroke: computed.stroke, opacity: computed.opacity } }); });
        this.network.send('log', `AUDIT_START: ${JSON.stringify(report)} :AUDIT_END`);
    }
}

const createInstance = (draw, network) => new Director(draw, network);
export default createInstance;
