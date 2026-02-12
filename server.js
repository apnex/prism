import http from 'http';
import App from './model/api/App.js';
import Engine from './model/core/Engine.js';
import Compiler from './draw/core/Compiler.js';
import RouterEngine from './sync/core/RouterEngine.js';
import RouterDataplane from './sync/core/RouterDataplane.js';
import TelemetryRouter from './model/telemetry/TelemetryRouter.js';
import { GenesisVars, GenesisStyles, BaseAnimations } from './draw/registry/Constants.js';

/*
PRISM Server - Unified Architecture
v8.0: Object-Pure Logic & Hardened Realization.
*/

const PORT_API = 4041;

// 1. Initialize Kernel
const engine = new Engine();
const model = engine.model;
const compiler = new Compiler(model);

// 2. Initialize Original Router Infrastructure (The "Distributed Soul")
const routerEngine = new RouterEngine(model);
const routerDataplane = new RouterDataplane(routerEngine);

// 3. Initialize Telemetry Extension
const networkInterface = {
    clients: routerDataplane.peers, 
    sendTo: (clientId, packet) => {
        const ws = routerDataplane.peerList[clientId];
        if (ws && ws.readyState === 1) {
            ws.send(JSON.stringify(packet));
            return true;
        }
        return false;
    },
    broadcast: (packet) => {
        routerDataplane.pg.send(JSON.stringify(packet));
    }
};

const telemetryRouter = new TelemetryRouter(model, networkInterface);
routerEngine.telemetryRouter = telemetryRouter;

// 4. Initialize API (The Control Plane)
App.api.state = model;
App.api.prismRouter = telemetryRouter;
App.api.clients = routerDataplane.peers;

// Bind Resolvers for Deep Addressing
model.resolveL2 = () => compiler.getL2();
model.resolveL3 = () => compiler.getL3();
model.resolveL4 = () => compiler.getL4();
model.getEntityL4 = (kind, id) => compiler.getEntityL4(kind, id);

// 5. Seed Initial State
function bootSystem() {
    console.log('[ SERVER ] Booting System State...');
    
    // Priming the Visual Substrate with ALL available blueprint symbols
    const defs = compiler.getAllDefs();

    model.entity.style.create({
        id: 'style-global',
        spec: { 
            vars: GenesisVars, 
            props: {}, // GenesisStyles are handled by the Painter as baseline
            defs: defs 
        }
    });

    model.entity.style.create({ id: 'style-node-default', spec: { props: { "icon-color": "$icon" } } });
    model.entity.style.create({ id: 'style-link-default', spec: { props: { "link-color": "$link" } } });
}

// 6. Metabolic Pulse (Emitter Reflection)
let metabolicBuffer = [];
const PULSE_INTERVAL = 200; 
const entityTypes = ['node', 'link', 'zone', 'layout', 'group', 'style', 'route', 'class'];

entityTypes.forEach(kind => {
    engine.emitter.on(kind, (action, entity) => {
        const payload = (entity && typeof entity === 'object') ? entity : { id: entity };
        if (payload && payload.id) {
            metabolicBuffer.push({ action, kind, entity: payload });
        }
    });
});

setInterval(() => {
    if (metabolicBuffer.length === 0) return;
    const batch = [...metabolicBuffer];
    metabolicBuffer = [];
    routerDataplane.pg.send(JSON.stringify({ plane: 'data', cmd: 'rx-batch', body: batch }));
}, PULSE_INTERVAL);

bootSystem();

// Start HTTP Server (Port 4041)
const server = http.createServer(App.api);
server.listen(PORT_API, () => {
    console.log(`[ SYSTEM ] API Gateway Active on Port ${PORT_API}`);
    console.log(`[ SYSTEM ] Distributed Soul Active via RouterDataplane`);
});
