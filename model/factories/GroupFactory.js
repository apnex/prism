/*
lab/prism/model/factories/GroupFactory.js
Manages Group entities at the L1 Semantic layer.
v2.0: Decoupled Identity.
*/

class GroupFactory {
    constructor(options = {}) {
        console.log('INIT new { GroupFactory }');
        this.state = {};
        this.trigger = null;
        if (typeof options.trigger === 'function') {
            this.trigger = options.trigger;
        }
    }

    get() {
        return Object.values(this.state);
    }

    create(spec, options = {}) {
        let id = options.overrideId || (this.root && this.root.id ? this.root.id.generate('group') : 'group-' + Math.random().toString(16).slice(2, 8));

        if (!this.state[id]) {
            this.state[id] = {
                id,
                name: spec.name || null,
                kind: 'group',
                members: spec.members || [],
                spec: spec.spec || spec.config,
                tags: spec.tags,
                styles: spec.styles || []
            };

            console.log(`Creating new group in Model: ${id} with ${spec.members?.length || 0} members`);
            if (this.trigger) {
                this.trigger(this.state[id], 'create');
            }
            return id;
        }
    }

    update(id, spec) {
        if (this.state[id]) {
            if (spec.name) this.state[id].name = spec.name;
            if (spec.members) this.state[id].members = spec.members;
            if (spec.spec) this.state[id].spec = Object.assign(this.state[id].spec || {}, spec.spec);
            if (spec.tags) this.state[id].tags = Object.assign(this.state[id].tags || {}, spec.tags);
            if (spec.styles) this.state[id].styles = spec.styles;
            
            if (this.trigger) {
                this.trigger(this.state[id], 'update');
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
}

export default GroupFactory;
