// main class
class ZoneFactory {
	constructor(options = {}) {
		console.log('INIT new { ZoneFactory }');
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
		let id = 'zone-' + this.newId();
		if(options.overrideId) {
			id = options.overrideId;
		}
		if(!state[id]) { // create if-not-exist
			state[id] = Object.assign({
				id,
				'kind'	: 'zone',
				'type'	: 'panel',
				'class'	: spec.class,
				'pos1'	: spec.pos1,
				'pos2'	: spec.pos2,
				"tags"	: Object.assign({
					enable: true
				}, spec.tags)
			}, spec);
			console.log('Creating new zone in Model: ' + id);
			if(this.trigger) {
				console.log('Trigger CREATE exist for ZONE - executing callback');
				this.trigger(state[id], 'create');
			}
		} else {
			console.log('Zone: [ ' + id + ' ] already exists!');
		}
		return id;
	}
	update(id, spec) {
		let state = this.state;
		if(state[id]) {
			if (spec.pos1 && typeof spec.pos1 === 'object') {
				if (spec.pos1.x !== undefined) state[id].pos1.x = spec.pos1.x;
				if (spec.pos1.y !== undefined) state[id].pos1.y = spec.pos1.y;
			}
			if (spec.pos2 && typeof spec.pos2 === 'object') {
				if (spec.pos2.x !== undefined) state[id].pos2.x = spec.pos2.x;
				if (spec.pos2.y !== undefined) state[id].pos2.y = spec.pos2.y;
			}
			if (spec.tags && typeof spec.tags === 'object') {
				state[id].tags = Object.assign(state[id].tags || {}, spec.tags);
			}
			if (spec.type) state[id].type = spec.type;
			if (spec.class) state[id].class = spec.class;
			
			if(this.trigger) {
				console.log('Trigger UPDATE exist for ZONE - executing callback');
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
			console.log('Trigger DELETE exist for ZONE - executing callback');
			this.trigger(state[id], 'delete');
		}
		delete(state[id]);
		return id;
	}
}
export default ZoneFactory;
