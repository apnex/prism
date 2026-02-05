class LinkFactory {
	constructor(options = {}) {
		console.log('INIT new { LinkFactory }');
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
		let points = this.root.entity.point.state;
		let nodes = this.root.entity.node.state;
		let id = 'link-' + this.newId();
		console.log('Creating new LINK in Model: ' + id);
		if(options.overrideId) {
			id = options.overrideId;
		}
		if(!this.state[id]) {
			console.log('Creating new LINK in Model - not exists: ' + id);
			let { src, dst } = spec;
			if(src != dst) {
				this.state[id] = {
					id,
					"kind"	: 'link',
					"type"	: 'active',
					"src"	: src,
					"dst"	: dst,
					"tags"	: Object.assign({
						enable: true
					}, spec.tags)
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
			if (spec.src) state[id].src = spec.src;
			if (spec.dst) state[id].dst = spec.dst;
			if (spec.type) state[id].type = spec.type;
			if (spec.tags && typeof spec.tags === 'object') {
				state[id].tags = Object.assign(state[id].tags || {}, spec.tags);
			}
			if (this.trigger) {
				console.log('Trigger UPDATE exist for LINK - executing callback');
				this.trigger(state[id], 'update');
			}
			return id;
		}
	}
}
export default LinkFactory;
