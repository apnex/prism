// main class
class PointFactory {
	constructor(options = {}) {
		console.log('INIT new { PointFactory }');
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
		let id = 'point-' + this.newId();
		if(options.overrideId) {
			id = options.overrideId;
		}
		if(!state[id]) { // create if notExist
			state[id] = {
				id,
				"kind"	: 'point',
				"pos"	: spec.pos,
				"tags"	: Object.assign({
					enable: true
				}, spec.tags)
			};
			console.log('Creating new POINT in Model: ' + id);
			if(this.trigger) {
				console.log('Trigger CREATE exist for POINT - executing callback');
				this.trigger(state[id], 'create');
			}
		} else {
			console.log('Point: [ ' + id + ' ] already exists!');
		}
		return id;
	}
	update(id, pos) {
		let state = this.state;
		if(state[id]) {
			state[id].x = pos.x;
			state[id].y = pos.y;
			if(this.trigger) {
				console.log('Trigger UPDATE exist for POINT - executing callback');
				this.trigger(state[id], 'update');
			}
			return id;
		}
	}
	delete(id) {
		let state = this.state;
		if(this.trigger) {
			console.log('Trigger DELETE exist for POINT - executing callback');
			this.trigger(state[id], 'delete');
		}
		delete(state[id]);
		return id;
	}
}
export default PointFactory;
