/*
RouterEngine.js - TRI-PLANE EDITION
Programmable Logic Controller for the Sync Dataplane.
*/

import MessageRouter from './MessageRouter.js';

class RouterEngine {
    constructor(model) {
        console.log('INIT new { RouterEngine: TRI-PLANE }');
        this.model = model;
        this.router = new MessageRouter();
        this.state = {
            locked: false
        };

        this.initHandlers();
    }

    setLock(value) {
        this.state.locked = value;
    }

    initHandlers() {
        const { router, model } = this;

        // --- PLANE: MANAGEMENT (META) ---

        router.register('tx-entities', 'mgmt', (msg, peer, socket) => {
            console.log('[ MGMT ] tx-entities -> RESOLVING L1 FOR CLIENT...');
            socket.send(JSON.stringify({ plane: 'mgmt', cmd: 'log', body: '[ tx-entities ] action ACK by server' }));
            socket.send(JSON.stringify({ plane: 'control', cmd: 'system-lock', body: { value: this.state.locked } }));
            socket.send(JSON.stringify({ plane: 'data', cmd: 'rx-l1', body: model.exportModel() }));
        });

        router.register('log', 'mgmt', (msg, peer) => {
            if (msg.body.startsWith('L2_AUDIT_START')) {
                console.log(`[ SYMMETRY:L2 ] Received from ${peer.key}`);
                console.log(msg.body);
            } else if (msg.body.startsWith('L3_AUDIT_START')) {
                console.log(`[ SYMMETRY:L3 ] Received from ${peer.key}`);
                console.log(msg.body);
            } else if (msg.body.startsWith('L4_AUDIT_START')) {
                console.log(`[ SYMMETRY:L4 ] Received from ${peer.key}`);
                console.log(msg.body);
            } else if (msg.body.startsWith('HASH_AUDIT_START')) {
                console.log(`[ SYMMETRY:HASH ] Received from ${peer.key}`);
                console.log(msg.body);
            } else {
                console.log(`[ PEER LOG ]: ${msg.body}`);
            }
        });
        
        router.register('set', 'mgmt', (msg, peer) => {
            console.log('[ MGMT ] set property...');
            Object.assign(peer[msg.target], msg.body);
        });

        router.register('telemetry', 'mgmt', (msg, peer) => {
            console.log(`[ MGMT:TELEMETRY ] Received from ${peer.key}:`, msg.body);
            peer.viewport = msg.body.viewport;
        });

        // --- PLANE: CONTROL ---

        router.register('system-lock', 'control', (msg, peer, socket) => {
            const value = msg.body.value === true;
            this.setLock(value);
            console.log(`[ CONTROL ] System Lock toggled: ${value}`);
        });

        router.register('audit-request', 'control', (msg, peer, socket) => {
            console.log('[ CONTROL ] Mandating Global Visual Audit...');
            socket.broadcast(JSON.stringify({ plane: 'control', cmd: 'tx-audit', body: {} }));
        });

        router.register('rx-audit-report', 'control', (msg, peer) => {
            console.log(`--- [ VISUAL AUDIT REPORT: ${peer.key} ] ---`);
            console.log(JSON.stringify(msg.body, null, 2));
            console.log('--- [ END REPORT ] ---');
        });

        // --- PLANE: DATA ---

        router.register('rx-entities', 'data', (msg, peer, socket) => {
            console.log('[ DATA ] rx-entities -> Importing into Model...');
            socket.send(JSON.stringify({ plane: 'mgmt', cmd: 'log', body: '[ rx-entities ] action ACK by server' }));
            msg.body.forEach((entity) => {
                model.entity[entity.kind].create(entity, { overrideId: entity.id });
            });
        });

        router.register('delete-entity', 'data', (msg, peer, socket) => {
            console.log(`[ DATA ] delete-entity: ${msg.body.id}`);
            model.entity[msg.body.kind].delete(msg.body.id);
        });
    }

    /**
     * Entry point for incoming messages from the dataplane.
     */
    cmd(msg, peer, socket) {
        // Telemetry Loopback (op-based protocol)
        if (msg.op === 'RESULT' && this.telemetryRouter) {
            this.telemetryRouter.resolveRemote(msg);
            return;
        }
        this.router.route(msg, peer, socket);
    }
}

export default RouterEngine;
