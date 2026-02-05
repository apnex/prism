/*
RouterEngine.js - REFACTORED
Programmable Logic Controller for the Sync Dataplane.
Now uses MessageRouter for modular command handling.
*/

import MessageRouter from './MessageRouter.js';

class RouterEngine {
    constructor(model) {
        console.log('INIT new { RouterEngine: MODULAR }');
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

        // --- PLANE: CONTROL ---
        
        router.register('tx-entities', (msg, peer, socket) => {
            console.log('[ CONTROL ] tx-entities -> RESOLVING L1 FOR CLIENT...');
            socket.send(JSON.stringify({ cmd: 'log', body: '[ tx-entities ] action ACK by server' }));
            socket.send(JSON.stringify({ cmd: 'system-lock', body: { value: this.state.locked } }));
            socket.send(JSON.stringify({ cmd: 'rx-l1', body: model.exportModel() }));
        });

        router.register('system-lock', (msg, peer, socket) => {
            const value = msg.body.value === true;
            this.setLock(value);
            console.log(`[ CONTROL ] System Lock toggled: ${value}`);
        });

        router.register('audit-request', (msg, peer, socket) => {
            console.log('[ CONTROL ] Mandating Global Visual Audit...');
            socket.broadcast(JSON.stringify({ cmd: 'tx-audit', body: {} }));
        });

        router.register('rx-audit-report', (msg, peer) => {
            console.log(`--- [ VISUAL AUDIT REPORT: ${peer.key} ] ---`);
            console.log(JSON.stringify(msg.body, null, 2));
            console.log('--- [ END REPORT ] ---');
        });

        // --- PLANE: DATA ---

        router.register('rx-entities', (msg, peer, socket) => {
            console.log('[ DATA ] rx-entities -> Importing into Model...');
            socket.send(JSON.stringify({ cmd: 'log', body: '[ rx-entities ] action ACK by server' }));
            msg.body.forEach((entity) => {
                model.entity[entity.kind].create(entity, { overrideId: entity.id });
            });
        });

        router.register('delete-entity', (msg, peer, socket) => {
            console.log(`[ DATA ] delete-entity: ${msg.body.id}`);
            model.entity[msg.body.kind].delete(msg.body.id);
        });

        // --- PLANE: META / LOG ---

        router.register('log', (msg) => console.log(`[ PEER LOG ]: ${msg.body}`));
        
        router.register('set', (msg, peer) => {
            console.log('[ META ] set property...');
            Object.assign(peer[msg.target], msg.body);
        });

        // --- PLANE: TELEMETRY (NEW) ---
        
        router.register('telemetry', (msg, peer) => {
            console.log(`[ TELEMETRY ] Received from ${peer.key}:`, msg.body);
            // Future: Store viewport size in peer state for adaptive resolution
            peer.viewport = msg.body.viewport;
        });
    }

    /**
     * Entry point for incoming messages from the dataplane.
     */
    cmd(msg, peer, socket) {
        this.router.route(msg, peer, socket);
    }
}

export default RouterEngine;
