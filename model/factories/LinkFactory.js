// main class
class LinkFactory {
	constructor(options = {}) {
		console.log('INIT new { LinkFactory }');
		this.state = {}
		this.trigger = null;
		if(typeof options.trigger === 'function') { // set callbacks
			this.trigger = options.trigger;
		}
		this.root = {};
	}
	get() {
		return Object.values(this.state);
    }
	create(spec, options = {}) {
		let state = this.state;
        let id = options.overrideId || (this.root && this.root.id ? this.root.id.generate('link') : 'link-' + Math.random().toString(16).slice(2, 8));

		if(!state[id]) { // create if notExist
			let { src, dst } = spec;
			if(src != dst) {
				state[id] = {
					"id"	: id,
                    "name"  : spec.name || null,
					"kind"	: 'link',
					"src"	: src,
					"dst"	: dst,
					"tags"	: spec.tags,
                    "spec"  : spec.spec,
					"styles": spec.styles || []
				};
				if(this.trigger) {
					console.log('Trigger CREATE exists for LINK - executing callback');
					this.trigger(this.state[id], 'create');
				}
                return id;
			}
		} else {
			console.log('Link: [ ' + id + ' ] already exists!');
		}
		return id;
	}
	delete(id) {
		if(this.state[id]) {
			if(this.trigger) {
				console.log('Trigger DELETE exist for LINK - executing callback');
				this.trigger(this.state[id], 'delete');
			}
			delete(this.state[id]);
			return id;
		}
	}
	update(id, spec) {
		let state = this.state;
		if(state[id]) {
            if (spec.name) state[id].name = spec.name;
			if (spec.src) state[id].src = spec.src;
			if (spec.dst) state[id].dst = spec.dst;
            if (spec.spec) state[id].spec = Object.assign(state[id].spec || {}, spec.spec);
            if (spec.tags && typeof spec.tags === 'object') {
                state[id].tags = Object.assign(state[id].tags || {}, spec.tags);
            }
			if (spec.styles) state[id].styles = spec.styles;
			if (this.trigger) {
				console.log('Trigger UPDATE exist for LINK - executing callback');
				this.trigger(state[id], 'update');
			}
			return id;
		}
	}
}
export default LinkFactory;
