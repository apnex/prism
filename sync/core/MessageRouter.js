/*
MessageRouter.js
Programmable Message Router for PRISM Sync.
Responsibility: Decouple message handling from transport logic.
Supports command registration across functional planes (mgmt, control, data).
*/

class MessageRouter {
    constructor() {
        console.log('INIT new { MessageRouter: TRI-PLANE }');
        // Structure: planes -> commands -> handlers
        this.planes = {
            mgmt: new Map(),
            control: new Map(),
            data: new Map()
        };
        this.interceptors = [];
    }

    /**
     * Register a handler for a specific command on a specific plane.
     * @param {string} cmd - The command name.
     * @param {string} plane - mgmt, control, or data.
     * @param {function} handler - The handler function (msg, peer, socket).
     */
    register(cmd, plane, handler) {
        if (!this.planes[plane]) {
            console.warn(`[ ROUTER ] Unknown plane: ${plane}. Defaulting to mgmt.`);
            plane = 'mgmt';
        }
        console.log(`[ ROUTER ] Registering [ ${plane.toUpperCase()} ] handler: ${cmd}`);
        this.planes[plane].set(cmd, handler);
    }

    /**
     * Add a global interceptor.
     */
    use(interceptor) {
        this.interceptors.push(interceptor);
    }

    /**
     * Route an incoming message to the appropriate plane and handler.
     */
    route(msg, peer, socket) {
        try {
            const data = (typeof msg === 'string') ? JSON.parse(msg) : msg;
            const plane = data.plane || 'mgmt';
            
            // Run interceptors
            for (const intercept of this.interceptors) {
                if (intercept(data, peer, socket) === false) return;
            }

            if (!this.planes[plane]) {
                console.error(`[ ROUTER ] Received message for invalid plane: ${plane}`);
                return;
            }

            const handler = this.planes[plane].get(data.cmd);
            if (handler) {
                handler(data, peer, socket);
            } else {
                console.warn(`[ ROUTER ] No handler for [ ${plane.toUpperCase()} ] command: ${data.cmd}`);
            }
        } catch (e) {
            console.error('[ ROUTER ] Failed to route message:', e.message);
        }
    }
}

export default MessageRouter;
