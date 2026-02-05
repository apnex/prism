class PathFactory {
	constructor(options = {}) {
		console.log('INIT new { PathFactory }');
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
		//let points = this.root.entity.point.state;
		let id = 'path-' + this.newId();
		console.log('Creating new PATH in Model: ' + id);
		if(options.overrideId) {
			id = options.overrideId;
		}
		if(!this.state[id]) {
			console.log('Creating new PATH in Model - not exists: ' + id);
			let { points } = spec;

			// check for invalid path
			// Error if only 2 points, and first point == last point
			//if(src != dst) {
			this.state[id] = {
				id,
				"kind"		: 'path',
				"type"		: 'active',
				"points"	: points,
				"tags"	: Object.assign({
					enable: true
				}, spec.tags)
			};
			if(this.trigger) {
				console.log('Trigger CREATE exists for PATH - executing callback');
				this.trigger(this.state[id], 'create');
			}
			return id;
			//}
		} else {
			console.log('Link: [ ' + id + ' ] already exists!');
		}
	}
	delete(id) {
		if(this.trigger) {
			console.log('Trigger DELETE exist for LINK - executing callback');
			this.trigger(this.state[id], 'delete');
		}
		delete(this.state[id]);
		return id;
	}
}
export default PathFactory;
