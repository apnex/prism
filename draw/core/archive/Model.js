/* Model
-- Unified Schema: { id, kind, type, pos: {x, y}, tags: {} }
-- Model deals in structure of nodes and links
-- Model does not handle layout or visual coordinate space
-- Generates and owns IDs for all managed object kinds [node, link, zone]
*/

class Model {
    constructor(input, options = {}) {
        console.log('INIT new { MODEL }');
        this.state = {
            zones: {},
            nodes: {},
            links: {},
            layouts: {}
        };
    }

    /**
     * Generate a deterministic-style hex ID.
     * @returns {string} 6-char hex string
     */
    newId() {
        let dec = Math.round(Math.random() * 16777215); // 000000-FFFFFF
        let hex = Number(dec).toString(16).padStart(6, '0');
        return hex;
    }

    createZone(pos1, pos2, type = 'zone', tags, options = {}) {
        let id = options.overrideId || 'zone-' + this.newId();
        console.log('[ MODEL ]: createZone - ID[' + id + '] POS1[ ' + pos1.x + ':' + pos1.y + ' ]');
        this.state.zones[id] = {
            id,
            kind: 'zone',
            type,
            pos: { x: pos1.x, y: pos1.y }, // Reference position
            pos1: { x: pos1.x, y: pos1.y },
            pos2: { x: pos2.x, y: pos2.y },
            tags: Object.assign({
                enable: true
            }, tags)
        };
        return id;
    }

    updateZone(id, pos1, pos2) {
        let zones = this.state.zones;
        if(zones[id]) {
            zones[id].pos1 = { x: pos1.x, y: pos1.y };
            zones[id].pos2 = { x: pos2.x, y: pos2.y };
        }
    }

    deleteZone(id) {
        console.log('[ MODEL ]: deleteZone - ' + id);
        let zones = this.state.zones;
        if(zones[id]) {
            delete(zones[id]);
            return id;
        }
    }

    createNode(type, pos, tags, options = {}) {
        let id = options.overrideId || 'node-' + this.newId();
        console.log('[ MODEL ]: createNode - ID[' + id + '] TYPE[ ' + type + ' ]');
        this.state.nodes[id] = {
            id,
            kind: 'node',
            type,
            pos: { x: pos.x, y: pos.y },
            tags: Object.assign({
                enable: true
            }, tags)
        };
        return id;
    }

    updateNode(id, pos) {
        let nodes = this.state.nodes;
        if(nodes[id]) {
            nodes[id].pos.x = pos.x;
            nodes[id].pos.y = pos.y;
        }
    }

    deleteNode(id) {
        let nodes = this.state.nodes;
        if(!nodes[id]) return;
        // Search and delete links connected to this node
        Object.keys(this.state.links).forEach(linkId => {
            const link = this.state.links[linkId];
            if (link.src === id || link.dst === id) {
                this.deleteLink(linkId);
            }
        });
        delete(nodes[id]);
        return id;
    }

    createLink(src, dst, tags, options = {}) {
        if(src != dst) {
            let links = this.state.links;
            let id = options.overrideId || 'link-' + this.newId();
            console.log('[ MODEL ]: createLink - ID[' + id + '] ' + src + ' <-> ' + dst);
            
            links[id] = {
                id,
                kind: 'link',
                type: 'active',
                src,
                dst,
                tags: Object.assign({
                    enable: true
                }, tags)
            };
            return id;
        } else {
            return null;
        }
    }

    deleteLink(id) {
        let links = this.state.links;
        if(links[id]) {
            console.log('[ MODEL ]: deleteLink - ' + id);
            delete(links[id]);
        }
    }

    createLayout(spec, options = {}) {
        let id = options.overrideId || 'layout-' + this.newId();
        this.state.layouts[id] = Object.assign({
            id,
            kind: 'layout',
            members: []
        }, spec);
        return id;
    }
}

// create instance
const createInstance = function() {
    const instance = new Model();
    instance.zones = instance.state.zones;
    instance.nodes = instance.state.nodes;
    instance.links = instance.state.links;
    instance.layouts = instance.state.layouts;
    return instance;
};

// export
export default createInstance();
