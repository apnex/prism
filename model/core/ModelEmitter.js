import { EventEmitter } from 'events';
class ServerEmitter extends EventEmitter {
	constructor() {
		console.log('INIT new { SERVEREMITTER }');
		super();
	}
	emit(kind, action, entity) {
		super.emit(kind, action, entity);
	}
}
export default ServerEmitter;
