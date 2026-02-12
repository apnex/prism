// assemble the model + factories
import Model from './Model.js';
import NodeFactory from '../factories/NodeFactory.js';
import LinkFactory from '../factories/LinkFactory.js';
import ZoneFactory from '../factories/ZoneFactory.js';
import LayoutFactory from '../factories/LayoutFactory.js';
import GroupFactory from '../factories/GroupFactory.js';
import StyleFactory from '../factories/StyleFactory.js';
import RouteFactory from '../factories/RouteFactory.js';
import ClassFactory from '../factories/ClassFactory.js';
import ModelEmitter from './ModelEmitter.js';

// ENGINE instantiates/assembles the model and its factories + triggers
class Engine {
	constructor(options = {}) {
		console.log('INIT new { ENGINE }');
		this.model = new Model();
		this.emitter = new ModelEmitter();
		this.init();
	}
	init() {
		// init factories
		this.initFactory('node', NodeFactory);
		this.initFactory('link', LinkFactory);
		this.initFactory('zone', ZoneFactory);
		this.initFactory('layout', LayoutFactory);
		this.initFactory('group', GroupFactory);
		this.initFactory('style', StyleFactory);
		this.initFactory('route', RouteFactory);
		this.initFactory('class', ClassFactory);
	}
	initFactory(name, factory) {
		this.model.create(name,
			new (factory)({
				trigger: (entity, action) => {
					this.emitter.emit(name, action, entity);
				}
			})
		);
	}
}
export default Engine;
