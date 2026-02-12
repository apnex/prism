/*
tests/kernel/L3ResolverIntegrity.js
Sovereign Integrity Audit for Layer 3.2
Responsibility: Verify spatial settlement, Z-order, and Handle-and-Hook protocol.
v1.1.2: Hardened Cell Realization & Styles.
*/
import L3Resolver from '../../shared/kernel/L3Resolver.js';
import L3Substrate from '../../shared/kernel/L3Substrate.js';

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

console.log('◈ STARTING L3 RESOLVER INTEGRITY AUDIT');

const substrate = new L3Substrate();
const resolver = new L3Resolver({ viewport: { w: 1000, h: 1000 } });

// --- 1. SPATIAL SETTLEMENT ---
audit.test("Namespace Integrity (geometry)", () => {
    const l1 = { layout: [{ id: 'l1', name: 'l1', members: ['n1'], spec: { columns: 3, gap: 60 } }], node: [{ id: 'n1', name: 'n1' }] };
    const l2 = { 
        layouts: { l1: { id: 'l1', resolvedMembers: ['n1'], boundingBox: { minX: -10, minY: -10, maxX: 10, maxY: 10 } } },
        cells: { 'l1-c0': { id: 'l1-c0', x: 0, y: 0 } },
        nodes: { n1: { id: 'n1', styles: [] } },
        routes: []
    };
    substrate.clear();
    substrate.registerContainment('l1', 'l1-c0');
    substrate.registerContainment('l1-c0', 'n1');
    
    const geo = resolver.resolve(l1, l2, substrate);
    if (!geo.nodes || !geo.cells || !geo.layouts) throw new Error("Missing geometric collections");
});

audit.test("Cell Realization (Completeness & Styling)", () => {
    const l1 = { layout: [{ id: 'l1', name: 'l1', members: ['n1'], spec: { columns: 2, gap: 60 } }] };
    const l2 = { 
        layouts: { l1: { id: 'l1', columns: 2, rows: 1, resolvedMembers: ['n1'], boundingBox: { minX: 0, minY: 0, maxX: 60, maxY: 0 } } },
        cells: { 'l1-c0': { id: 'l1-c0', x: 0, y: 0 }, 'l1-c1': { id: 'l1-c1', x: 60, y: 0 } },
        nodes: { n1: { id: 'n1', styles: [] } },
        routes: []
    };
    substrate.clear();
    substrate.registerContainment('l1', 'l1-c0');
    substrate.registerContainment('l1', 'l1-c1');
    substrate.registerContainment('l1-c0', 'n1');

    const geo = resolver.resolve(l1, l2, substrate);
    
    if (geo.cells.length !== 2) throw new Error(`Incorrect cell realization count: ${geo.cells.length}`);
    
    const c0 = geo.cells.find(c => c.id === 'l1-c0');
    const c1 = geo.cells.find(c => c.id === 'l1-c1');

    if (!c0.styleRefs.includes('cell') || !c0.styleRefs.includes('status-occupied')) {
        throw new Error(`Occupied cell missing correct styleRefs: ${c0.styleRefs}`);
    }
    if (!c1.styleRefs.includes('cell') || !c1.styleRefs.includes('status-empty')) {
        throw new Error(`Empty cell missing correct styleRefs: ${c1.styleRefs}`);
    }
});

audit.test("Integer Grounding (Whole Numbers)", () => {
    const l1 = { layout: [{ id: 'l1', name: 'l1', pos: { x: 100.4, y: 200.6 }, spec: { columns: 3, gap: 60 } }] };
    const l2 = { 
        layouts: { l1: { id: 'l1', resolvedMembers: [], boundingBox: { minX: 0, minY: 0, maxX: 0, maxY: 0 } } },
        cells: {}, nodes: {}, routes: []
    };
    const geo = resolver.resolve(l1, l2, substrate);
    const layout = geo.layouts[0];
    if (!Number.isInteger(layout.x) || !Number.isInteger(layout.y)) throw new Error(`Coordinates not rounded: ${layout.x}, ${layout.y}`);
});

// --- 2. Z-ORDER PROTOCOL ---
audit.test("Sovereign Z-Hierarchy", () => {
    const l1 = { 
        layout: [{ id: 'l1', name: 'l1', members: ['n1'], spec: { columns: 3, gap: 60 } }], 
        node: [{ id: 'n1', name: 'n1', tags: { label: 'Test' } }] 
    };
    const l2 = { 
        layouts: { l1: { id: 'l1', resolvedMembers: ['n1'], boundingBox: { minX: -10, minY: -10, maxX: 10, maxY: 10 } } },
        cells: { 'l1-c0': { id: 'l1-c0', x: 0, y: 0 } },
        nodes: { n1: { id: 'n1', tags: { label: 'Test' }, styles: ["style-node-default"] } },
        routes: []
    };
    const geo = resolver.resolve(l1, l2, substrate);
    const n = geo.nodes[0];
    const l = geo.layouts[0];
    
    if (l.z !== 0) throw new Error(`Layout Z mismatch: ${l.z}`);
    if (n.z !== 100) throw new Error(`Node Z mismatch: ${n.z}`);
});

// --- 3. HANDLE-AND-HOOK PROTOCOL ---
audit.test("Viewport Docking (top-left with 5px safety)", () => {
    const l1 = { layout: [{ id: 'l1', name: 'l1', pos: { anchor: 'top-left' }, spec: { columns: 3, gap: 60 } }] };
    const l2 = { 
        layouts: { l1: { id: 'l1', resolvedMembers: [], boundingBox: { minX: -30, minY: -30, maxX: 30, maxY: 30 } } },
        cells: {}, nodes: {}, routes: []
    };
    const geo = resolver.resolve(l1, l2, substrate);
    const layout = geo.layouts[0];
    if (layout.x !== 35 || layout.y !== 35) throw new Error(`Docking math failed: ${layout.x}, ${layout.y}`);
});

audit.test("Recursive Attachment (origin: c0)", () => {
    const l1 = { 
        layout: [
            { id: 'parent', name: 'parent', pos: { x: 500, y: 500 }, members: ['child'], spec: { columns: 1, gap: 60 } },
            { id: 'child', name: 'child', members: [], spec: { origin: 'c0', columns: 1, gap: 60 } }
        ] 
    };
    const l2 = { 
        layouts: { 
            parent: { id: 'parent', resolvedMembers: ['child'], boundingBox: { minX: -50, minY: -50, maxX: 50, maxY: 50 } },
            child: { id: 'child', resolvedMembers: [], boundingBox: { minX: -20, minY: -20, maxX: 20, maxY: 20 } }
        },
        cells: { 
            'parent-c0': { id: 'parent-c0', x: 0, y: 0 },
            'child-c0': { id: 'child-c0', x: -10, y: -10 }
        },
        nodes: {}, routes: []
    };
    substrate.clear();
    substrate.registerContainment('parent', 'parent-c0');
    substrate.registerContainment('parent-c0', 'child');
    
    const geo = resolver.resolve(l1, l2, substrate);
    const child = geo.layouts.find(l => l.id === 'child');
    if (child.x !== 510 || child.y !== 510) throw new Error(`Attachment math failed: ${child.x}, ${child.y}`);
});

console.log(`\nRESOLVER AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
