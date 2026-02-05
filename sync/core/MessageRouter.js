/*
MessageRouter.js
Programmable Message Router for PRISM Sync.
Responsibility: Decouple message handling from transport logic.
Supports command registration and multi-plane message routing.
*/

class MessageRouter {
    constructor() {
        console.log('INIT new { MessageRouter }');
        this.handlers = new Map();
        this.interceptors = [];
    }

    /**
     * Register a handler for a specific command.
     * @param {string} cmd - The command name.
     * @param {function} handler - The handler function (msg, peer, socket).
     */
    register(cmd, handler) {
        console.log(`[ ROUTER ] Registering handler for command: ${cmd}`);
        this.handlers.set(cmd, handler);
    }

    /**
     * Add a global interceptor (e.g., for logging or auth).
     */
    use(interceptor) {
        this.interceptors.push(interceptor);
    }

    /**
     * Route an incoming message to the appropriate handler.
     */
    route(msg, peer, socket) {
        try {
            const data = (typeof msg === 'string') ? JSON.parse(msg) : msg;
            
            // Run interceptors
            for (const intercept of this.interceptors) {
                if (intercept(data, peer, socket) === false) return;
            }

            const handler = this.handlers.get(data.cmd);
            if (handler) {
                handler(data, peer, socket);
            } else {
                console.warn(`[ ROUTER ] No handler registered for command: ${data.cmd}`);
            }
        } catch (e) {
            console.error('[ ROUTER ] Failed to route message:', e.message);
        }
    }
}

export default MessageRouter;
