import PeerGroup from './PeerGroup.js';
import RouterEngine from './RouterEngine.js';


/*
This is a router dataplane
It manages link and socket infrastructure
It exposes a low-level mechanism to send JSON messages over websockets to connected peers
It also has a control loop that can be used to make periodic updates
##TODO##
Implement an emitter for each message, and pass up to a 'processor' module?
*/

class RouterDataplane {
	constructor(handler = new RouterEngine()) {
		this.pg = new PeerGroup();
		this.handler = handler;
		this.peers = this.pg.peers;
		this.peerList = this.pg.peerList;
		this.config = {
			"name": "server01",
			"port": 8081,
			"links": []
		};
		this.links = this.config.links;
		this.init();
	}
	init() {
		// start server
		console.log('SERVER instance launching with name[ ' + this.config.name + ' : ' + this.config.port + ' ]...');
		this.pg.startServer({
			port: this.config.port,
			host: '0.0.0.0'
		});
		this.pg.on('message', (peer, msg) => { // TODO: need to update portGroup to return socket for every message
			let socket = this.peerList[peer.key];
			this.handler.cmd(JSON.parse(msg), peer, socket);
		});
		this.pg.on('createPeer', (peer, socket) => {
			console.log('New peer [' + peer.key + '] created!');
			socket.send(JSON.stringify({
				cmd: 'set',
				target: 'socket',
				body: {
					remote: peer.socket.local
				}
			}));
		});
		this.pg.on('deletePeer', (peer, socket) => {
			console.log('Old peer [' + peer.key + '] deleted!');
		});

		// start control loop
		this.loop(this.config.name);
	}
	async sleep(ms) {
		return new Promise(res => setTimeout(res, ms));
	}
	async loop(name) {
		let counter = 0;
		while(1) {
			this.pg.send(JSON.stringify({
				cmd: 'log',
				body: 'Hello! Message From ROUTER [' + name + '] !!'
			}));
			//this.linkUpdate();
			await this.sleep(5000);
		}
	}
	linkUpdate() {
		this.links.forEach((link) => {
			let key = link.host + ':' + link.port;
			if(!this.peerList[key]) {
				console.log('Peer [' + key + '] does not exist - connecting');
				this.pg.create({
					key,
					url: 'ws://' + key
				});
			}
		});
	}
}
export default RouterDataplane;
