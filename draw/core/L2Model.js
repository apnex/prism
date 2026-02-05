/*
L2Model.js
The authoritative Geometric Shadow Model for the Client.
Contains zero semantic logic; only absolute coordinates and VIL classes.
*/

class L2Model {
    constructor() {
        console.log('INIT new { L2_MODEL }');
        this.state = {
            templates: {},
            nodes: {},
            links: {},
            routes: {},
            zones: {},
            groups: {},
            anchors: {}
        };
    }

    /**
     * Clear the local state.
     */
    clear() {
        this.state.templates = {};
        this.state.nodes = {};
        this.state.links = {};
        this.state.zones = {};
        this.state.groups = {};
        this.state.anchors = {};
    }

    /**
     * Ingest a complete L2 Geometric Frame from the Server.
     * @param {Object} l2Frame 
     */
    ingest(l2Frame) {
        console.log('[ L2MODEL ] Ingesting new Geometric Frame...');
        // Reset local state to ensure 1:1 parity with Server
        this.clear();

        if (l2Frame.templates) this.state.templates = l2Frame.templates;
        if (l2Frame.nodes) l2Frame.nodes.forEach(n => this.state.nodes[n.id] = n);
        if (l2Frame.links) l2Frame.links.forEach(l => this.state.links[l.id] = l);
        if (l2Frame.routes) l2Frame.routes.forEach(r => this.state.routes[r.id] = r);
        if (l2Frame.zones) l2Frame.zones.forEach(z => this.state.zones[z.id] = z);
        if (l2Frame.groups) l2Frame.groups.forEach(g => this.state.groups[g.id] = g);
        if (l2Frame.anchors) l2Frame.anchors.forEach(a => this.state.anchors[a.id] = a);
    }

    /**
     * Update or Insert a single L2 object.
     * @param {string} kind 
     * @param {Object} obj 
     */
    upsert(kind, obj) {
        if (this.state[kind]) {
            this.state[kind][obj.id] = obj;
        }
    }

    setTemplates(templates) {
        this.state.templates = templates;
    }

    getTemplates() {
        return this.state.templates;
    }

    /**
     * Delete an object from the L2 state.
     * @param {string} id 
     */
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
}

export default new L2Model();
