/*
GroupFactory.js
Manages Group entities at the L1 Semantic layer.
Groups act as elastic envelopes for node sets.
*/

class GroupFactory {
    constructor(options = {}) {
        console.log('INIT new { GroupFactory }');
        this.state = {};
        this.trigger = options.trigger || {};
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
        let id = 'group-' + this.newId();
        if (options.overrideId) {
            id = options.overrideId;
        }

        if (!this.state[id]) {
            this.state[id] = {
                id,
                kind: 'group',
                members: spec.members || [],
                config: Object.assign({
                    padding: 25
                }, spec.config),
                tags: Object.assign({
                    enable: true,
                    label: spec.label || ''
                }, spec.tags)
            };

            console.log(`Creating new group in Model: ${id} with ${spec.members.length} members`);
            if (this.trigger) {
                this.trigger(this.state[id], 'create');
            }
            return id;
        }
    }

    update(id, spec) {
        if (this.state[id]) {
            Object.assign(this.state[id], spec);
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
