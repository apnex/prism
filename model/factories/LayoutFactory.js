/*
LayoutFactory.js
Manages Layout entities at the L1 Semantic layer.
Layouts act as spatial controllers for node clusters.
*/

class LayoutFactory {
    constructor(options = {}) {
        console.log('INIT new { LayoutFactory }');
        this.state = {};
        this.trigger = null;
        if (typeof options.trigger === 'function') {
            this.trigger = options.trigger;
        }
        this.root = {};
    }

    newId() {
        let dec = Math.round(Math.random() * 16777215);
        let hex = Number(dec).toString(16).padStart(6, '0');
        return hex;
    }

    get() {
        return Object.values(this.state);
    }

    create(spec, options = {}) {
        let id = 'layout-' + this.newId();
        if (options.overrideId) {
            id = options.overrideId;
        }

        if (!this.state[id]) {
            this.state[id] = {
                id,
                name: spec.name || null,
                kind: 'layout',
                pos: spec.pos,
                spec: spec.spec || spec.config,
                members: spec.members || [],
                tags: spec.tags,
                styles: spec.styles || []
            };

            console.log('Creating new layout in Model: ' + id);
            if (this.trigger) {
                this.trigger(this.state[id], 'create');
            }
            return id;
        } else {
            console.log('Layout: [ ' + id + ' ] already exists!');
        }
    }

    update(id, spec) {
        if (this.state[id]) {
            if (spec.name) this.state[id].name = spec.name;
            if (spec.pos && typeof spec.pos === 'object') {
                if (spec.pos.x !== undefined) this.state[id].pos.x = spec.pos.x;
                if (spec.pos.y !== undefined) this.state[id].pos.y = spec.pos.y;
                if (spec.pos.anchor !== undefined) this.state[id].pos.anchor = spec.pos.anchor;
                if (spec.pos.offset !== undefined) this.state[id].pos.offset = spec.pos.offset;
            }
            if (spec.spec && typeof spec.spec === 'object') {
                this.state[id].spec = Object.assign(this.state[id].spec || {}, spec.spec);
            }
            if (spec.tags && typeof spec.tags === 'object') {
                this.state[id].tags = Object.assign(this.state[id].tags || {}, spec.tags);
            }
            if (spec.members) this.state[id].members = spec.members;
            if (spec.styles) this.state[id].styles = spec.styles;

            if (this.trigger) {
                this.trigger(this.state[id], 'update');
                
                // CASCADING UPDATE: Re-emit all members to sync new positions in L2/L3
                this.state[id].members.forEach(nodeId => {
                    const node = this.root.entity.node.state[nodeId];
                    if (node) {
                        this.root.entity.node.trigger(node, 'update');
                    }
                });
            }
            return id;
        }
    }

    delete(id) {
        if (this.state[id]) {
            if (this.trigger) {
                this.trigger(this.state[id], 'delete');
            }
            delete this.state[id];
            return id;
        }
    }

    addMember(layoutId, nodeId) {
        if (this.state[layoutId]) {
            if (!this.state[layoutId].members.includes(nodeId)) {
                this.state[layoutId].members.push(nodeId);
                if (this.trigger) {
                    this.trigger(this.state[layoutId], 'update');
                }
            }
            return layoutId;
        }
    }

    removeMember(layoutId, nodeId) {
        if (this.state[layoutId]) {
            const index = this.state[layoutId].members.indexOf(nodeId);
            if (index > -1) {
                this.state[layoutId].members.splice(index, 1);
                if (this.trigger) {
                    this.trigger(this.state[layoutId], 'update');
                }
            }
            return layoutId;
        }
    }
}

export default LayoutFactory;
