/*
tests/l1/L1SemanticIntegrity.js
Sovereign Integrity Audit for Layer 1: Semantic Intent.
Responsibility: Enforce the Spatially Passive Law and Topology Sanity.
v1.1.2: Hardened Path Discovery.
*/
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const audit = {
    pass: 0,
    fail: 0,
    test: (name, fn) => {
        try {
            fn();
            console.log(`[ PASS ] ${name}`);
            audit.pass++;
        } catch (e) {
            console.error(`[ FAIL ] ${name}: ${e.message}`);
            audit.fail++;
        }
    }
};

console.log('◈ STARTING L1 SEMANTIC INTEGRITY AUDIT');

// Absolute path anchoring
const manifestPath = path.resolve(__dirname, '../../diagrams/default.json');
if (!fs.existsSync(manifestPath)) {
    console.error(`[ ERROR ] Manifest not found at: ${manifestPath}`);
    process.exit(1);
}

const manifestData = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

// Convert to Keyed Object for easier audit logic
const manifest = Array.isArray(manifestData) ? {
    node: manifestData.filter(e => e.kind === 'node'),
    layout: manifestData.filter(e => e.kind === 'layout'),
    link: manifestData.filter(e => e.kind === 'link'),
    route: manifestData.filter(e => e.kind === 'route'),
    style: manifestData.filter(e => e.kind === 'style'),
    zone: manifestData.filter(e => e.kind === 'zone'),
    group: manifestData.filter(e => e.kind === 'group')
} : manifestData;

// --- 1. SPATIALALLY PASSIVE LAW ---
audit.test("Nodes are Spatially Passive (Zero manual 'pos')", () => {
    const faultyNodes = (manifest.node || []).filter(n => n.pos !== undefined);
    if (faultyNodes.length > 0) {
        throw new Error(`Manual 'pos' detected in nodes: ${faultyNodes.map(n => n.name).join(', ')}`);
    }
});

// --- 2. TOPOLOGY SANITY ---
audit.test("Layout Circular Dependency Check", () => {
    const layouts = manifest.layout || [];
    const adj = new Map();
    layouts.forEach(l => adj.set(l.name, l.members || []));

    const visited = new Set();
    const stack = new Set();

    function hasCycle(id) {
        if (stack.has(id)) return true;
        if (visited.has(id)) return false;

        visited.add(id);
        stack.add(id);

        const members = adj.get(id) || [];
        for (const mId of members) {
            if (adj.has(mId)) {
                if (hasCycle(mId)) return true;
            }
        }

        stack.delete(id);
        return false;
    }

    for (const layout of layouts) {
        if (hasCycle(layout.name)) {
            throw new Error(`Circular layout dependency detected involving: ${layout.name}`);
        }
    }
});

// --- 3. REFERENCE INTEGRITY ---
audit.test("Relational Terminal Integrity (Names Only)", () => {
    const nodeNames = new Set((manifest.node || []).map(n => n.name));
    const layoutNames = new Set((manifest.layout || []).map(l => l.name));
    const allValidNames = new Set([...nodeNames, ...layoutNames]);

    const links = manifest.link || [];
    links.forEach(lk => {
        if (typeof lk.src === 'string' && !allValidNames.has(lk.src)) {
            throw new Error(`Link ${lk.name} references missing source: ${lk.src}`);
        }
        if (typeof lk.dst === 'string' && !allValidNames.has(lk.dst)) {
            throw new Error(`Link ${lk.name} references missing destination: ${lk.dst}`);
        }
    });

    const routes = manifest.route || [];
    routes.forEach(rt => {
        const terminals = [rt.src, rt.dst];
        (rt.hops || []).forEach(h => {
            if (typeof h === 'string') terminals.push(h);
        });
        
        terminals.forEach(t => {
            if (typeof t === 'string' && !nodeNames.has(t)) {
                throw new Error(`Route ${rt.name} references missing node: ${t}`);
            }
        });
    });
});

console.log(`\nSEMANTIC AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
