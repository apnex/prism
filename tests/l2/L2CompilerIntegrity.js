/*
tests/l2/L2CompilerIntegrity.js
Sovereign Integrity Audit for Layer 2: Symbolic Settlement.
Responsibility: Verify blueprint expansion, selector resolution, and bounding box math.
v1.1.0: Hardened Grid Logic & Member Resolution.
*/
import L2Compiler from '../../draw/core/L2Compiler.js';
import BlueprintsRegistry from '../../draw/registry/BlueprintsRegistry.js';
import chalk from 'chalk';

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

console.log('◈ STARTING L2 COMPILER INTEGRITY AUDIT');

const compiler = new L2Compiler({ registry: BlueprintsRegistry });

// --- 1. SELECTOR RESOLUTION ---
audit.test("Selector Expansion (Symbolic Membership)", () => {
    const mockL1 = {
        node: [
            { id: 'n1', name: 'n1', type: 'host', tags: { zone: 'DMZ' } },
            { id: 'n2', name: 'n2', type: 'host', tags: { zone: 'DMZ' } },
            { id: 'n3', name: 'n3', type: 'host', tags: { zone: 'SECURE' } }
        ],
        layout: [
            { id: 'l1', name: 'l1', members: [{ matchTags: { zone: 'DMZ' } }], spec: { columns: 3, gap: 60 } }
        ]
    };
    const ir = compiler.compile(mockL1);
    const resolved = ir.layouts['l1'].resolvedMembers;
    if (resolved.length !== 2) throw new Error(`Selector failed to resolve DMZ nodes. Found: ${resolved.length}`);
    if (!resolved.includes('n1') || !resolved.includes('n2')) throw new Error("Incorrect nodes resolved");
});

// --- 2. GRID DIMENSION LOGIC ---
audit.test("Grid Dimension Logic (Explicit Rows/Cols)", () => {
    const mockL1 = {
        node: [{ id: 'n1', name: 'n1', type: 'host' }],
        layout: [{ 
            id: 'l1', name: 'l1', 
            spec: { type: 'grid', columns: 16, rows: 16, gap: 40 },
            members: ['n1'] 
        }]
    };
    const ir = compiler.compile(mockL1);
    const l = ir.layouts['l1'];
    
    if (l.columns !== 16 || l.rows !== 16) {
        throw new Error(`Compiler failed to respect explicit grid dimensions: ${l.columns}x${l.rows}`);
    }
    
    // Check total cells generated in L2 IR
    const cellCount = Object.keys(ir.cells).filter(id => id.startsWith('l1-c')).length;
    if (cellCount !== 256) {
        throw new Error(`Incorrect cell count in L2 IR: expected 256, got ${cellCount}`);
    }
});

// --- 3. BLUEPRINT PROJECTION ---
audit.test("Handle Projection (Circle Boundary)", () => {
    const mockL1 = { node: [{ id: 'n1', name: 'n1', type: 'host' }] };
    const ir = compiler.compile(mockL1);
    const n = ir.nodes['n1'];
    const h = n.handles['port-n'];
    if (Math.abs(h.y) !== 21) throw new Error(`Handle failed to project to circular boundary: ${h.y}`);
});

// --- 4. RECT BOUNDARY PROJECTION ---
audit.test("Handle Projection (Rect Boundary)", () => {
    const rectBlueprint = {
        id: 'test-rect',
        boundary: { type: 'rect', w: 100, h: 50 },
        components: [],
        ports: {
            'corner': { x: 100, y: 100 }, // Way outside
            'top': { x: 0, y: 100 }
        }
    };

    const testCompiler = new L2Compiler({ registry: { blueprints: [rectBlueprint] } });
    const testModel = { node: [{ id: 'rect-1', type: 'test-rect', pos: { x: 0, y: 0 } }] };
    const testIR = testCompiler.compile(testModel);
    const rectNode = testIR.nodes['rect-1'];

    const corner = rectNode.handles.corner;
    if (corner.x !== 25 || corner.y !== 25) {
        throw new Error(`Rect projection incorrect. Expected {x: 25, y: 25}, got {x: ${corner.x}, y: ${corner.y}}`);
    }
});

// --- 5. BOUNDING BOX ACCURACY ---
audit.test("Bounding Box Calculation (Padding + Radius)", () => {
    const mockL1 = {
        layout: [{ id: 'l1', name: 'l1', spec: { type: 'grid', gap: 100, columns: 1, padding: 20 }, members: ['n1'] }],
        node: [{ id: 'n1', name: 'n1', type: 'host' }]
    };
    const ir = compiler.compile(mockL1);
    const box = ir.layouts['l1'].boundingBox;
    if (box.minX !== -41) throw new Error(`Bounding box math failed: expected -41, got ${box.minX}`);
});

// --- 6. SUBSTRATE HYDRATION ---
audit.test("H-Plane Registry (Structural Hierarchy)", () => {
    const mockL1 = {
        layout: [{ id: 'l1', name: 'l1', members: ['n1'], spec: { columns: 3, gap: 60 } }],
        node: [{ id: 'n1', name: 'n1', type: 'host' }]
    };
    compiler.compile(mockL1);
    const sub = compiler.substrate;
    if (!sub.memberToParent.has('n1')) throw new Error("Node failed to register parent cell in substrate");
    if (!sub.memberToParent.has('l1-c0')) throw new Error("Cell failed to register parent layout in substrate");
});

console.log(`\nSYMBOLIC AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
