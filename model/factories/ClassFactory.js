/*
ClassFactory.js
Manages Class entities at the L1 Semantic layer.
Classes define the mapping (bindings) between model state and stylistic properties.
*/

class ClassFactory {
    constructor(options = {}) {
        console.log('INIT new { ClassFactory: FIRST-CLASS }');
        this.state = {};
        this.trigger = options.trigger || null;
    }

    get() {
        return Object.values(this.state);
    }

    /**
     * Create a Class (Binding) Entity
     */
    create(spec, options = {}) {
        let id = options.overrideId || spec.id || (this.root && this.root.id ? this.root.id.generate('class') : 'class-' + Math.random().toString(16).slice(2, 8));

        if (!this.state[id]) {
            this.state[id] = {
                id,
                name: spec.name || id,
                kind: 'class',
                spec: {
                    match: spec.match || spec.spec?.match || {},
                    apply: spec.apply || spec.spec?.apply || [],
                    props: spec.props || spec.spec?.props || {}
                },
                tags: Object.assign({ enable: true }, spec.tags)
            };
            
            console.log(`[ CLASSFACTORY ] Created class: ${id}`);
            if (this.trigger) {
                this.trigger(this.state[id], 'create');
            }
            return id;
        }
    }

    update(id, spec) {
        if (this.state[id]) {
            if (spec.name) this.state[id].name = spec.name;
            if (spec.spec) {
                this.state[id].spec = Object.assign(this.state[id].spec, spec.spec);
            }
            if (spec.match) this.state[id].spec.match = Object.assign(this.state[id].spec.match, spec.match);
            if (spec.apply) this.state[id].spec.apply = spec.apply;
            if (spec.props) this.state[id].spec.props = Object.assign(this.state[id].spec.props, spec.props);
            
            if (spec.tags) {
                this.state[id].tags = Object.assign(this.state[id].tags, spec.tags);
            }

            console.log(`[ CLASSFACTORY ] Updated class entity: ${id}`);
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

export default ClassFactory;
