// main class
class ZoneFactory {
	constructor(options = {}) {
		console.log('INIT new { ZoneFactory }');
		this.state = {}
		this.trigger = null;
		if(typeof options.trigger === 'function') { // set callbacks
			this.trigger = options.trigger;
		}
	}
	get() {
		return Object.values(this.state);
    }
	create(spec, options = {}) {
		let state = this.state;
		let id = options.overrideId || (this.root && this.root.id ? this.root.id.generate('zone') : 'zone-' + Math.random().toString(16).slice(2, 8));

		if(!state[id]) { // create if-not-exist
			state[id] = {
				id,
                name: spec.name || null,
				'kind'	: 'zone',
                'layout' : spec.layout,
                'cells' : spec.cells || [],
				"tags"	 : spec.tags,
                "spec": spec.spec,
                "styles": spec.styles || []
			};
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
            if (spec.name) state[id].name = spec.name;
			if (spec.tags && typeof spec.tags === 'object') {
				state[id].tags = Object.assign(state[id].tags || {}, spec.tags);
			}
            if (spec.spec && typeof spec.spec === 'object') {
                state[id].spec = Object.assign(state[id].spec || {}, spec.spec);
            }
            if (spec.layout) state[id].layout = spec.layout;
            if (spec.cells) state[id].cells = spec.cells;
            if (spec.styles) state[id].styles = spec.styles;
			
			if(this.trigger) {
				console.log('Trigger UPDATE exist for ZONE - executing callback');
				this.trigger(state[id], 'update');
			}
			return id;
		}
	}
	delete(id) {
		let state = this.state;
		if(this.trigger) {
			console.log('Trigger DELETE exist for ZONE - executing callback');
			this.trigger(state[id], 'delete');
		}
		delete(state[id]);
		return id;
	}
}
export default ZoneFactory;
