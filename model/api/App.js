import express from 'express';
import bodyParser from 'body-parser';
import os from 'os';

/*
App.js - Unified API Router
Refactored to Pure ESM for OIS-VIL compatibility.
*/

const app = express();

// Enable CORS for VIL Cross-Origin Handshake
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    res.header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    next();
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// Placeholder for Model Binding
app.state = null;

// Registry Exploration
app.get('/schema', (req, res) => {
    console.log('[ GET ] /schema');
    const hostname = os.hostname();
    const items = {
        server: {
            name: hostname,
            address: req.headers.host
        }
    };
    res.status(200).send(items);
});

// Real-time Model Access
app.get('/nodes', (req, res) => {
    if (app.state) {
        res.json(app.state.get('node'));
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.post('/nodes', (req, res) => {
    if (app.state) {
        const id = app.state.entity.node.create(req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.post('/links', (req, res) => {
    if (app.state) {
        const id = app.state.entity.link.create(req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.post('/zones', (req, res) => {
    if (app.state) {
        const id = app.state.entity.zone.create(req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.post('/layouts', (req, res) => {
    if (app.state) {
        const id = app.state.entity.layout.create(req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.post('/groups', (req, res) => {
    if (app.state) {
        const id = app.state.entity.group.create(req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.post('/styles', (req, res) => {
    if (app.state) {
        const id = app.state.entity.style.create(req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.post('/layouts/:id/members', (req, res) => {
    if (app.state) {
        const id = app.state.entity.layout.addMember(req.params.id, req.body.nodeId);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.delete('/nodes/:id', (req, res) => {
    if (app.state) {
        app.state.entity.node.delete(req.params.id);
        res.json({ status: 'ok' });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.delete('/links/:id', (req, res) => {
    if (app.state) {
        app.state.entity.link.delete(req.params.id);
        res.json({ status: 'ok' });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.delete('/zones/:id', (req, res) => {
    if (app.state) {
        app.state.entity.zone.delete(req.params.id);
        res.json({ status: 'ok' });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.delete('/layouts/:id', (req, res) => {
    if (app.state) {
        app.state.entity.layout.delete(req.params.id);
        res.json({ status: 'ok' });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

// Update Entities (Moves/State changes)
app.patch('/nodes/:id', (req, res) => {
    if (app.state) {
        const id = app.state.entity.node.update(req.params.id, req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.patch('/layouts/:id', (req, res) => {
    if (app.state) {
        const id = app.state.entity.layout.update(req.params.id, req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.patch('/zones/:id', (req, res) => {
    if (app.state) {
        const id = app.state.entity.zone.update(req.params.id, req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.patch('/links/:id', (req, res) => {
    if (app.state) {
        const id = app.state.entity.link.update(req.params.id, req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

app.patch('/styles/:id', (req, res) => {
    if (app.state) {
        const id = app.state.entity.style.update(req.params.id, req.body);
        res.json({ status: 'ok', id });
    } else {
        res.status(503).json({ error: 'Model not initialized' });
    }
});

// Bulk Getters
app.get('/links', (req, res) => {
    if (app.state) res.json(app.state.get('link'));
    else res.status(503).json({ error: 'Model not initialized' });
});

app.get('/zones', (req, res) => {
    if (app.state) res.json(app.state.get('zone'));
    else res.status(503).json({ error: 'Model not initialized' });
});

// SYSTEM CONTROL
app.post('/api/v1/system/reload', (req, res) => {
    console.log('[ SYSTEM ] Broadcasting Client Reload Mandate...');
    if (app.state && app.state.resolveL2) {
        // We'll use the peerGroup to broadcast via routerEngine context if available, 
        // but for now we need a reference to the routerDataplane. 
        // This is typically handled by emitting a system event.
        res.app.emit('system:reload');
        res.json({ status: 'ok' });
    } else {
        res.status(503).json({ error: 'System not ready' });
    }
});

export default { api: app };
