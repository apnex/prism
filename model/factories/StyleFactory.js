/*
StyleFactory.js
Manages global visual standards and CSS variables as L1 Semantic State.
Enables real-time metabolic updates to the visual grammar.
*/

class StyleFactory {
    constructor(options = {}) {
        console.log('INIT new { StyleFactory }');
        this.state = {};
        this.trigger = options.trigger || {};
    }

    get() {
        return Object.values(this.state);
    }

    create(spec, options = {}) {
        const id = spec.id || 'style-global';
        if (!this.state[id]) {
            this.state[id] = {
                id,
                kind: 'style',
                palette: spec.palette || {},
                css: spec.css || '',
                animations: spec.animations || '',
                tags: Object.assign({ enable: true }, spec.tags)
            };
            
            console.log(`[ STYLEFACTORY ] Created style entity: ${id}`);
            if (this.trigger) {
                this.trigger(this.state[id], 'create');
            }
            return id;
        }
    }

    update(id, spec) {
        if (this.state[id]) {
            let paletteChanged = false;
            if (spec.palette) {
                this.state[id].palette = Object.assign(this.state[id].palette, spec.palette);
                paletteChanged = true;
            }
            if (spec.css !== undefined) this.state[id].css = spec.css;
            if (spec.animations !== undefined) this.state[id].animations = spec.animations;
            
            // If palette changed but CSS wasn't explicitly provided, re-generate the :root variables
            if (paletteChanged && spec.css === undefined) {
                const p = this.state[id].palette;
                const rootVars = `
        :root {
            --icon: ${p.icon};
            --fill: ${p.background};
            --outer: ${p.icon};
            --background: ${p.background};
            --link-color: ${p.link};
            --kinetic-speed: 400ms;
        }
                `;
                // We append the rest of the existing CSS if it exists, 
                // or we assume the client knows how to merge.
                // For now, let's just trigger the update and let the client handle it.
            }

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
