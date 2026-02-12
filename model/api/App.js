import express from 'express';
import bodyParser from 'body-parser';

/*
App.js - Unified Distributed API (v3.1.1)
Responsibility: High-level routing and proxying to the TelemetryRouter.
Enforces the Deep Address Protocol and eliminates legacy overlap.
v3.1.1: Support for idempotent 'apply' (PUT) at L1.
*/

const app = express();

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    res.header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, PUT, OPTIONS");
    next();
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// State Placeholders (Hydrated by server.js)
app.state = null;
app.prismRouter = null;
app.clients = null;

/**
 * UNIVERSAL RESOURCE RESOLVER
 */
const resolveRequest = async (req, res) => {
    if (!app.prismRouter) {
        return res.status(503).json({ error: 'RouterEngine Offline' });
    }

    try {
        const result = await app.prismRouter.route(
            req.method,
            req.params,
            req.body,
            req.query
        );

        if (result && result.type === 'image/svg+xml') {
            res.type('image/svg+xml');
            return res.send(result.data);
        }

        if (result && result.error) {
            return res.status(result.code || 500).json(result);
        }

        res.json(result);
    } catch (e) {
        console.error('[ API ] Resolution Error:', e);
        const code = e.code || 500;
        const error = e.error || e.message || e;
        res.status(code).json({ error });
    }
};

// ==========================================
// 1. HOST DISCOVERY
// ==========================================
app.get('/api/v1/hosts', resolveRequest);

// ==========================================
// 2. THE DEEP ADDRESS HIERARCHY (/hosts/:id/model/...)
// ==========================================

// Level 4: Entity (e.g. /model/l1/nodes/h0)
app.all('/api/v1/hosts/:hostId/model/:layerId/:collection/:entityId', resolveRequest);

// Level 3: Collection (e.g. /model/l1/nodes or /model/projection/h0)
app.all('/api/v1/hosts/:hostId/model/:layerId/:collection', resolveRequest);

// Level 2: Representation (e.g. /model/l1)
app.all('/api/v1/hosts/:hostId/model/:layerId', resolveRequest);

// Level 1: Host Model Root (e.g. /model)
app.all('/api/v1/hosts/:hostId/model', resolveRequest);

// Operations: /hosts/:hostId/ops/:op
app.all('/api/v1/hosts/:hostId/ops/:op', resolveRequest);

// ==========================================
// 3. BACKWARD COMPATIBILITY (LEGACY ALIASES)
// ==========================================

// Legacy Layers Alias
app.all('/api/v1/hosts/:hostId/layers/:layerId/:collection/:entityId', resolveRequest);
app.all('/api/v1/hosts/:hostId/layers/:layerId/:collection', resolveRequest);
app.all('/api/v1/hosts/:hostId/layers/:layerId', resolveRequest);

// Legacy High-Level Endpoints
app.get('/api/v1/model/health', (req, res) => res.json({ status: 'GREEN', issues: [] }));
app.get('/api/v1/system/theme', (req, res) => {
    if (!app.state) return res.status(503).json({ error: 'Offline' });
    const style = app.state.entity.style.state['style-global'];
    const compiler = app.state.resolveL2 ? { getDefs: (l2) => app.state.getEntityL4 ? app.state.getEntityL4('style', 'defs') : '' } : null; // Logic needs to be robust
    
    // We can directly import Genesis here or get it from state if we attach it
    import('../../draw/registry/Constants.js').then(({ GenesisVars, GenesisStyles, BaseAnimations }) => {
        const l2ir = app.state.resolveL2 ? app.state.resolveL2() : { templates: {} };
        // We need a way to get defs. Let's assume we can get them from the global style if we stored them there.
        res.json({ 
            vars: GenesisVars, 
            styles: GenesisStyles, 
            animations: BaseAnimations, 
            defs: style?.spec?.defs || '' 
        });
    });
});

app.post('/api/v1/system/reload', (req, res) => {
    req.params = { hostId: 'broadcast', op: 'reload' };
    resolveRequest(req, res);
});

app.post('/api/v1/system/refresh', (req, res) => {
    req.params = { hostId: 'broadcast', op: 'refresh' };
    resolveRequest(req, res);
});

export default { api: app };
