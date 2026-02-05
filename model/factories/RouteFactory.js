class RouteFactory {
	constructor(options = {}) {
		console.log('INIT new { RouteFactory }');
		this.state = {}
		this.trigger = {};
		this.root = {};
		if(options.trigger) { // set callbacks
			this.trigger = options.trigger;
		}
	}
	newId() {
		let dec = Math.round(Math.random() * 16777215); // 000000-FFFFFF
		let hex = Number(dec).toString(16).padStart(6, '0');
		return hex;
    }
	get() {
		return Object.values(this.state);
    }
	create(spec, options = {}) {
		let id = 'route-' + this.newId();
		console.log('Creating new ROUTE in Model: ' + id);
		if(options.overrideId) {
			id = options.overrideId;
		}
		if(!this.state[id]) {
			let { src, dst, hops, config } = spec;
			this.state[id] = {
				id,
				"kind"	: 'route',
				"src"	: src,
				"dst"	: dst,
				"hops"	: hops || [],
				"config" : Object.assign({
					radius: 40,
					close: false,
					debug: false
				}, config),
				"tags"	: Object.assign({
					enable: true
				}, spec.tags)
			};

			if(this.trigger) {
				this.trigger(this.state[id], 'create');
			}
			return id;
		}
	}
	delete(id) {
		if(this.state[id]) {
			if(this.trigger) {
				this.trigger(this.state[id], 'delete');
			}
			delete(this.state[id]);
			return id;
		}
	}
	update(id, spec) {
		let state = this.state;
		if(state[id]) {
			if (spec.src) state[id].src = spec.src;
			if (spec.dst) state[id].dst = spec.dst;
			if (spec.hops) state[id].hops = spec.hops;
			if (spec.config) state[id].config = Object.assign(state[id].config || {}, spec.config);
			if (spec.tags && typeof spec.tags === 'object') {
				state[id].tags = Object.assign(state[id].tags || {}, spec.tags);
			}
			if (this.trigger) {
				this.trigger(state[id], 'update');
			}
			return id;
		}
	}
}
export default RouteFactory;
