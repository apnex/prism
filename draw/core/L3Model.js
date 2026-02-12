/*
L3Model.js
The authoritative Geometric Shadow Model for the Client.
v3.2: Integrity Hardened.
*/

class L3Model {
    constructor() {
        console.log('INIT new { L3_MODEL: SOVEREIGN-STATE }');
        this.state = {
            metadata: {},
            vars: {},
            styles: {}, 
            templates: {},
            nodes: {},
            links: {},
            routes: {},
            zones: {},
            groups: {},
            cells: {},
            layouts: {}
        };
    }

    /**
     * Clear the local state.
     */
    clear() {
        this.state.metadata = {};
        this.state.vars = {};
        this.state.styles = {};
        this.state.templates = {};
        this.state.nodes = {};
        this.state.links = {};
        this.state.routes = {};
        this.state.zones = {};
        this.state.groups = {};
        this.state.cells = {};
        this.state.layouts = {};
    }

    /**
     * Ingest a complete Sovereign L3 Manifest.
     */
    ingest(l3ir) {
        console.log('[ L3MODEL ] Ingesting Sovereign L3 Manifest...');
        this.clear();

        if (l3ir.metadata) this.state.metadata = l3ir.metadata;
        if (l3ir.vars) this.state.vars = l3ir.vars;
        
        // Registry Ingestion
        if (l3ir.styles) {
            Object.entries(l3ir.styles).forEach(([id, spec]) => {
                this.state.styles[id] = { id, spec };
            });
        }

        // Geometry Ingestion
        const geo = l3ir.geometry || {};
        if (geo.nodes) geo.nodes.forEach(n => this.state.nodes[n.id] = n);
        if (geo.links) geo.links.forEach(l => this.state.links[l.id] = l);
        if (geo.routes) geo.routes.forEach(r => this.state.routes[r.id] = r);
        if (geo.zones) geo.zones.forEach(z => this.state.zones[z.id] = z);
        if (geo.groups) geo.groups.forEach(g => this.state.groups[g.id] = g);
        if (geo.cells) geo.cells.forEach(c => this.state.cells[c.id] = c);
        if (geo.layouts) geo.layouts.forEach(l => this.state.layouts[l.id] = l);
    }

    /**
     * Apply Merkle Hashes to the Layout collection.
     */
    applyMerkleHashes(hashes) {
        Object.entries(hashes).forEach(([id, hash]) => {
            if (this.state.layouts[id]) {
                if (!this.state.layouts[id].metadata) this.state.layouts[id].metadata = {};
                this.state.layouts[id].metadata.relativeHash = hash;
            }
        });
    }

    upsert(kind, obj) {
        if (this.state[kind]) {
            this.state[kind][obj.id] = obj;
        }
    }

    setTemplates(templates) { this.state.templates = templates; }
    getTemplates() { return this.state.templates; }

    delete(id) {
        Object.keys(this.state).forEach(kind => {
            if (this.state[kind] && this.state[kind][id]) {
                delete this.state[kind][id];
            }
        });
    }

    get(kind) {
        return Object.values(this.state[kind] || {});
    }

    /**
     * Returns a Set of all entity IDs currently tracked in the state.
     */
    getAllIDs() {
        const ids = new Set();
        const kinds = ['nodes', 'links', 'routes', 'zones', 'groups', 'cells', 'styles'];
        kinds.forEach(kind => {
            Object.keys(this.state[kind] || {}).forEach(id => ids.add(id));
        });
        return ids;
    }

    /**
     * Specialized Lookup for Reactive Orchestrator.
     */
    find(id) {
        for (const kind of Object.keys(this.state)) {
            if (this.state[kind] && this.state[kind][id]) {
                return { kind, entity: this.state[kind][id] };
            }
        }
        return null;
    }

    /**
     * Produces a sorted, array-based frame for deterministic hashing.
     */
    getCanonicalFrame() {
        const frame = {};
        const kinds = ['nodes', 'links', 'routes', 'zones', 'groups', 'cells', 'styles', 'layouts'];
        
        kinds.forEach(kind => {
            const collection = this.state[kind] || {};
            frame[kind] = Object.values(collection).sort((a, b) => (a.id > b.id ? 1 : -1));
        });

        return frame;
    }
}

export default new L3Model();
