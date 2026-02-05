// main class
class NodeFactory {
	constructor(options = {}) {
		console.log('INIT new { NodeFactory }');
		this.state = {}
		this.trigger = {};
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
		let state = this.state;
		let id = 'node-' + this.newId();
		if(options.overrideId) {
			id = options.overrideId;
		}
		if(!state[id]) { // create if notExist
			state[id] = {
				id,
				"kind"	: 'node',
				"type"	: spec.type,
				"pos"	: Object.assign({}, spec.pos),
				"tags"	: Object.assign({
					enable: true
				}, spec.tags)
			};
			console.log(`[ NODEFACTORY ] Created node ${id} at`, state[id].pos);
			if(this.trigger) {
				console.log('Trigger CREATE exist for NODE - executing callback');
				this.trigger(state[id], 'create');
			}
		} else {
			console.log('Node: [ ' + id + ' ] already exists!');
		}
		return id;
	}
	update(id, spec) {
		let state = this.state;
		if(state[id]) {
            if (spec.pos && typeof spec.pos === 'object') {
                if (spec.pos.x !== undefined) state[id].pos.x = spec.pos.x;
                if (spec.pos.y !== undefined) state[id].pos.y = spec.pos.y;
            }
            if (spec.tags && typeof spec.tags === 'object') {
                state[id].tags = Object.assign(state[id].tags || {}, spec.tags);
            }
			if (this.trigger) {
				console.log('Trigger UPDATE exist for NODE - executing callback');
				this.trigger(state[id], 'update');
			}
			return id;
		}
	}
	delete(id) {
		let state = this.state;
		/*Object.keys(state[id].links).forEach((link) => {
			this.deleteLink(link);
			this.model.entity.link.destroy(linkId);
		});*/
		if(this.trigger) {
			console.log('Trigger DELETE exist for NODE - executing callback');
			this.trigger(state[id], 'delete');
		}
		delete(state[id]);
		return id;
	}
}
export default NodeFactory;
