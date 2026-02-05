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

// Seed Initial State (The UI Dock - REFACTORED)
function seedUI() {
    console.log('[ SERVER ] Seeding Styles and UI Dock...');
    
    // 0. Seed Global Styles from Theme.js
    model.entity.style.create({
        id: 'style-global',
        palette: Theme.palette,
        css: Theme.css,
        animations: Theme.animations
    });

    const infraIcons = [ 'host', 'server', 'loadbalancer', 'firewall', 'vxlan', 'router' ];
    
    // 1. Create Layout (Centered at 180, 30 to match original 0-360 span)
    const hubId = model.entity.layout.create({
        type: 'stack-h',
        pos: { x: 180, y: 30 },
        config: { columns: 6, gap: 60, anchor: 'center' },
        tags: { system: true, role: 'dock' }
    });

    // 2. Create and Join Nodes
    const nodeIds = [];
    infraIcons.forEach(type => {
        const id = model.entity.node.create({
            type,
            pos: { x: 0, y: 0 },
            tags: { button: true, dock: 'infra' }
        });
        model.entity.layout.addMember(hubId, id);
        nodeIds.push(id);
    });

    // 3. Create Node-Anchored Group (Orange Panel)
    model.entity.group.create({
        members: nodeIds,
        tags: { label: 'Infra Dock Group' }
    });

    // 4. Create Layout-Relative Zone (Grey Panel)
    model.entity.zone.create({
        type: 'panel',
        layout: hubId,
        cells: [0, 1, 2, 3, 4, 5],
        class: 'panel',
        tags: { enable: false, dock: 'infra' }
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
const entityTypes = ['point', 'node', 'link', 'zone', 'layout', 'group', 'style'];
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
