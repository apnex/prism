/*
lab/prism/model/factories/StyleFactory.js
v2.1: Decoupled Identity & Support for ID Overrides.
*/

class StyleFactory {
    constructor(options = {}) {
        console.log('INIT new { StyleFactory: FIRST-CLASS }');
        this.state = {};
        this.trigger = options.trigger || null;
    }

    get() {
        return Object.values(this.state);
    }

    /**
     * Create a Style Entity
     */
    create(spec, options = {}) {
        let id = options.overrideId || spec.id || (this.root && this.root.id ? this.root.id.generate('style') : 'style-' + Math.random().toString(16).slice(2, 8));

        if (!this.state[id]) {
            this.state[id] = {
                id,
                name: spec.name || id,
                kind: 'style',
                spec: Object.assign({
                    props: spec.props || {},
                    animation: spec.animation || null,
                    css: spec.css || '', 
                    defs: spec.defs || ''
                }, spec.spec),
                tags: Object.assign({ enable: true }, spec.tags)
            };
            
            console.log(`[ STYLEFACTORY ] Created style: ${id}`);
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
            // Compatibility for old direct props
            if (spec.props) this.state[id].spec.props = Object.assign(this.state[id].spec.props, spec.props);
            if (spec.animation !== undefined) this.state[id].spec.animation = spec.animation;
            
            if (spec.tags) {
                this.state[id].tags = Object.assign(this.state[id].tags, spec.tags);
            }

            console.log(`[ STYLEFACTORY ] Updated style entity: ${id}`);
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

export default StyleFactory;
