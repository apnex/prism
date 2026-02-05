/* MODEL
-- Model has no external dependencies or inheritance
*/

// main class
class Model {
	constructor(options = {}) {
		console.log('INIT new { MODEL }');
		this.entity = {}
	}
	create(entity, factory, options = {}) {
		this.entity[entity] = factory;

		// embed this model as root for comms between factories
		this.entity[entity].root = this;
	}
	list() {
		return Object.keys(this.entity);
	}
	get(entity) {
		if(this.entity[entity]) {
			return this.entity[entity].get();
		}
	}
	exportModel() {
		let myModel = {};
		Object.keys(this.entity).forEach((kind) => {
			myModel[kind] = this.entity[kind].get();
		});
		return myModel;
	}
	clear() {
		console.log('[ MODEL ] Clearing all entities...');
		Object.keys(this.entity).forEach((kind) => {
			const factory = this.entity[kind];
			Object.keys(factory.state).forEach(id => {
				factory.delete(id);
			});
		});
	}
	importModel(data) {
		console.log('[ MODEL ] Bulk Import Initiated...');
		this.clear();
		
		// Enforce Creation Order to preserve relational integrity
		const order = ['point', 'node', 'layout', 'link', 'zone', 'group', 'route'];
		order.forEach(kind => {
			if (data[kind] && this.entity[kind]) {
				console.log(` - Hydrating ${kind} factory...`);
				data[kind].forEach(spec => {
					this.entity[kind].create(spec, { overrideId: spec.id });
				});
			}
		});
		console.log('[ MODEL ] Bulk Import Complete.');
	}
}
export default Model;
