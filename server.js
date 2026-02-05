#!/usr/bin/env node
import RouterEngine from './sync/core/RouterEngine.js';
import RouterDataplane from './sync/core/RouterDataplane.js';
import Engine from './model/core/Engine.js';
import app from './model/api/App.js';
import Compiler from './draw/core/Compiler.js';
import Theme from './draw/registry/Theme.js';
import fs from 'fs';

/*
MODEL-SERVER: The Unified Controller
*/

// Initialize the Core Engine
const engine = new Engine();
const model = engine.model;
const compiler = new Compiler(model);

// Initialize the Socket Dataplane
const routerEngine = new RouterEngine(model);
const routerDataplane = new RouterDataplane(routerEngine);

// UNIFICATION: Bind the REST API to our Model and Emitter
app.api.state = model; 
model.resolveL2 = () => compiler.resolve();

// Seed Initial State: Hilbert Curve Test Scenario
function seedUI() {
    console.log('[ SERVER ] Seeding Hilbert Curve Scenario...');
    
    // 0. Seed Global Styles
    model.entity.style.create({
        id: 'style-global',
        palette: Theme.palette,
        css: Theme.css,
        animations: Theme.animations
    });

    // 1. Create 4x4 Grid Layout
    const gridId = model.entity.layout.create({
        type: 'grid',
        pos: { x: 400, y: 400 },
        config: { columns: 4, rows: 4, gap: 60, anchor: 'center' }
    });

    // 2. Create 16 Waypoint Nodes
    const wpIds = [];
    for (let i = 0; i < 16; i++) {
        const id = model.entity.node.create({
            type: 'waypoint',
            pos: { x: 0, y: 0 },
            tags: { label: `H-${i}` }
        });
        model.entity.layout.addMember(gridId, id);
        wpIds.push(id);
    }

    // 3. Hilbert Curve Sequence (row-major indices)
    // Sequence: (0,0)->(1,0)->(1,1)->(0,1)->(0,2)->(0,3)->(1,3)->(1,2)->(2,2)->(2,3)->(3,3)->(3,2)->(3,1)->(2,1)->(2,0)->(3,0)
    // Row-major index = r*4 + c
    // (0,0)->0, (1,0)->1, (1,1)->5, (0,1)->4, (0,2)->8, (0,3)->12, (1,3)->13, (1,2)->9, (2,2)->10, (2,3)->14, (3,3)->15, (3,2)->11, (3,1)->7, (2,1)->6, (2,0)->2, (3,0)->3
    const hilbertSequence = [0, 1, 5, 4, 8, 12, 13, 9, 10, 14, 15, 11, 7, 6, 2, 3].map(idx => wpIds[idx]);

    // 4. Create the Hilbert Route
    model.entity.route.create({
        src: hilbertSequence[0],
        dst: hilbertSequence[15],
        hops: hilbertSequence.slice(1, 15),
        config: { radius: 21, close: false, debug: true }
    });
}


// System Events
app.api.on('system:reload', () => {
    console.log('[ MAIN ] Relaying System Reload to Dataplane...');
    const msg = JSON.stringify({
        cmd: 'reload-client',
        body: {}
    });
    routerDataplane.pg.send(msg);
});

// TRIPLE-LAYER API
app.api.get('/api/v1/model/l1', (req, res) => {
    res.json(model.exportModel());
});

app.api.post('/api/v1/model', (req, res) => {
    if (model) {
        model.importModel(req.body);
        res.json({ status: 'ok' });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.api.get('/api/v1/model/l2', (req, res) => {
    res.json(compiler.resolve());
});

app.api.get('/api/v1/model/l3', (req, res) => {
    res.type('image/svg+xml');
    res.send(compiler.compile());
});

app.api.delete('/api/v1/model', (req, res) => {
    console.log('[ SYSTEM ] Clearing Model State...');
    model.clear();
    console.log('[ SYSTEM ] Model Cleared. Re-seeding UI...');
    seedUI(); 
    console.log('[ SYSTEM ] UI Seeded. Current Group Count: ' + model.entity.group.get().length);
    res.json({ status: 'ok' });
});

app.api.get('/api/v1/model/health', (req, res) => {
    res.json({ status: 'GREEN', issues: [] });
});

app.api.post('/api/v1/system/refresh', (req, res) => {
    console.log('[ SYSTEM ] Broadcasting Global Frame Flush...');
    routerDataplane.pg.send(JSON.stringify({
        cmd: 'rx-l1',
        body: model.exportModel()
    }));
    res.json({ status: 'ok' });
});

app.api.get('/api/v1/system/theme', (req, res) => {
    const style = model.entity.style.state['style-global'];
    if (style) {
        res.json({
            palette: style.palette,
            css: style.css,
            animations: style.animations
        });
    } else {
        res.json(Theme);
    }
});

app.api.post('/api/v1/system/lock', (req, res) => {
    const value = req.body.value === true;
    routerEngine.setLock(value);
    routerDataplane.pg.send(JSON.stringify({
        cmd: 'system-lock',
        body: { value }
    }));
    res.json({ status: 'ok', locked: value });
});

app.api.post('/api/v1/system/audit', (req, res) => {
    console.log('[ SYSTEM ] Requesting Visual Audit from Dataplane...');
    routerDataplane.pg.send(JSON.stringify({
        cmd: 'tx-audit',
        body: {}
    }));
    res.json({ status: 'ok' });
});

app.api.listen(4041, () => {
    console.log('[ API ] REST Gateway active on port 4041');
});

// Emitter Reflection: Broadcast L1 Semantic Deltas to the Network
const entityTypes = ['point', 'node', 'link', 'zone', 'layout', 'group', 'style', 'route'];
entityTypes.forEach(kind => {
	engine.emitter.on(kind, (action, entity) => {
		console.log(`[ REFLECT ]: ${action} ${kind} ${entity.id}`);
        // Broadcast atomic delta instead of full model
        routerDataplane.pg.send(JSON.stringify({
            cmd: 'rx-delta',
            body: { action, kind, entity }
        }));
	});
});

seedUI();
console.log('[ SERVER ] Controller Ready.');
