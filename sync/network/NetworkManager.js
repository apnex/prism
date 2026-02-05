/*
NetworkManager.js
Manages the WebSocket lifecycle and bi-directional state synchronization.
Acts as the "Distributed Soul" for the DRAW application.
*/

class NetworkManager {
    constructor(url) {
        console.log('INIT new { NETWORK_MANAGER }');
        this.url = url;
        this.socket = null;
        this.subscribers = [];
        this.state = {
            connected: false
        };
    }

    /**
     * Subscribe to the incoming network message stream.
     * @param {Function} callback 
     */
    subscribe(callback) {
        this.subscribers.push(callback);
    }

    /**
     * Broadcast an incoming network message to subscribers.
     * @param {Object} message 
     */
    emit(message) {
        this.subscribers.forEach(cb => cb(message));
    }

    /**
     * Send a JSON-encapsulated command packet to the server.
     * @param {string} cmd 
     * @param {any} body 
     */
    send(cmd, body) {
        if (this.state.connected) {
            this.socket.send(JSON.stringify({ cmd, body }));
        } else {
            console.warn('[ NETWORK ]: Cannot send, socket disconnected');
        }
    }

    init() {
        console.log('[ NETWORK ] connecting to ' + this.url);
        this.socket = new WebSocket(this.url);

        this.socket.addEventListener('open', () => {
            console.log('[ NETWORK ] Connected to server');
            this.state.connected = true;
            // Handshake: Request initial state hydration
            this.send('tx-entities', 'all');
        });

        this.socket.addEventListener('message', (event) => {
            try {
                const msg = JSON.parse(event.data);
                this.emit(msg);
            } catch (e) {
                console.error('[ NETWORK ] Failed to parse message:', event.data);
            }
        });

        this.socket.addEventListener('close', () => {
            console.log('[ NETWORK ] Disconnected from server. Retrying in 10s...');
            this.state.connected = false;
            setTimeout(() => {
                this.init();
            }, 10000);
        });

        this.socket.addEventListener('error', (err) => {
            console.error('[ NETWORK ] WebSocket Error:', err);
        });
    }
}

const createInstance = (url) => {
    return new NetworkManager(url);
};

export default createInstance;
