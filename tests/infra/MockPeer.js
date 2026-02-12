import WebSocket from 'ws';

/**
 * MockPeer: Headless PRISM Client
 * Used for L6/L8 infrastructure verification.
 */
class MockPeer {
    constructor(url = 'ws://localhost:8081') {
        this.url = url;
        this.ws = null;
        this.history = [];
        this.onMessage = null;
    }

    async connect() {
        return new Promise((resolve, reject) => {
            this.ws = new WebSocket(this.url);
            this.ws.on('open', () => {
                console.log(`[ MOCK ] Connected to ${this.url}`);
                resolve();
            });
            this.ws.on('message', (data) => {
                const msg = JSON.parse(data);
                this.history.push(msg);
                if (this.onMessage) this.onMessage(msg);
            });
            this.ws.on('error', reject);
        });
    }

    send(plane, cmd, body = {}) {
        this.ws.send(JSON.stringify({ plane, cmd, body }));
    }

    findInHistory(plane, cmd) {
        return this.history.find(m => m.plane === plane && m.cmd === cmd);
    }

    disconnect() {
        if (this.ws) this.ws.close();
    }
}

export default MockPeer;
