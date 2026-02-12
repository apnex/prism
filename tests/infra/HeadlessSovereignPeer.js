/*
tests/infra/HeadlessSovereignPeer.js
A Node.js implementation of the PRISM Director for high-fidelity headless testing.
Acts as a full L1->L3 stack that synchronizes with a remote Server.
v2.0.0: Logic-De-Coupling (Substrate-Blind Data Injection).
*/
import WebSocket from 'ws';
import ky from 'ky';
import L3Kernel from '../../shared/kernel/L3Kernel.js';
import L2Compiler from '../../draw/core/L2Compiler.js';
import BlueprintsRegistry from '../../draw/registry/BlueprintsRegistry.js';

class HeadlessSovereignPeer {
    constructor(wsUrl) {
        this.wsUrl = wsUrl;
        this.socket = null;
        this.kernel = new L3Kernel({ viewport: { w: 1920, h: 1080 } });
        this.compiler = new L2Compiler({ registry: BlueprintsRegistry });
        
        this.lastL1 = null;
        this.genesis = { vars: {}, styles: {} };
        this.history = [];
        this.onSync = null; // Callback for test assertions
    }

    async connect() {
        // Hydrate Genesis from Server
        try {
            const baseUrl = this.wsUrl.replace('ws://', 'http://').replace(':8081', ':4041');
            const theme = await ky.get(`${baseUrl}/api/v1/system/theme`).json();
            this.genesis = { vars: theme.vars, styles: theme.styles };
        } catch (e) {
            console.error('[ PEER ] Failed to fetch Genesis data, using empty baseline.');
        }

        return new Promise((resolve, reject) => {
            console.log(`[ PEER ] Connecting to ${this.wsUrl}...`);
            this.socket = new WebSocket(this.wsUrl);

            this.socket.on('open', () => {
                console.log('[ PEER ] WebSocket Open.');
                this.send('tx-entities', 'all');
            });

            this.socket.on('message', (data) => {
                const msg = JSON.parse(data);
                this.history.push(msg);
                this.handleMessage(msg);
                if (msg.cmd === 'rx-l1' && resolve) {
                    const temp = resolve;
                    resolve = null;
                    temp();
                }
            });

            this.socket.on('error', reject);
        });
    }

    send(cmd, body = {}) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify({ cmd, body }));
        }
    }

    handleMessage(msg) {
        switch(msg.cmd) {
            case 'rx-l1':
                this.sync(msg.body);
                break;
            case 'rx-batch':
                msg.body.forEach(delta => this.applyDelta(delta));
                this.resolveLocal();
                if (this.onSync) this.onSync('batch', msg.body);
                break;
            case 'rx-delta':
                this.applyDelta(msg.body);
                this.resolveLocal();
                if (this.onSync) this.onSync('delta', msg.body);
                break;
        }
    }

    applyDelta(delta) {
        if (!this.lastL1) return;
        const { action, kind, entity } = delta;
        if (!this.lastL1[kind]) this.lastL1[kind] = [];
        
        if (action === 'delete') {
            const index = this.lastL1[kind].findIndex(e => e.id === entity.id);
            if (index !== -1) this.lastL1[kind].splice(index, 1);
        } else {
            const index = this.lastL1[kind].findIndex(e => e.id === entity.id);
            if (index !== -1) this.lastL1[kind][index] = entity;
            else this.lastL1[kind].push(entity);
        }
    }

    resolveLocal() {
        if (!this.lastL1) return;
        const l2ir = this.compiler.compile(this.lastL1);
        this.kernel.resolve(this.lastL1, l2ir, this.genesis);
    }

    sync(l1state) {
        this.lastL1 = l1state;
        this.resolveLocal();
        console.log(`[ PEER ] Local Stack Synchronized. L3 Hash: ${this.kernel.getState().metadata.hash}`);
        if (this.onSync) this.onSync('sync', l1state);
    }

    disconnect() {
        if (this.socket) this.socket.close();
    }
}

export default HeadlessSovereignPeer;
