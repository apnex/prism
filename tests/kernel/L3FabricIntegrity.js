/*
tests/kernel/L3FabricIntegrity.js
Sovereign Integrity Audit for Layer 3.4
Responsibility: Verify deterministic hashing, float grounding, and Merkle tree propagation.
v3.0.1: Alignment with Decomposed Merkle Island Hierarchy.
*/
import L3Integrity from '../../shared/kernel/L3Integrity.js';
import L3Fabric from '../../shared/kernel/L3Fabric.js';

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

console.log('◈ STARTING L3 FABRIC INTEGRITY AUDIT');

// --- 1. DETERMINISTIC SERIALIZATION ---
audit.test("Alphabetical Sovereignty (Key Sorting)", () => {
    const h1 = L3Integrity.hash({ z: 1, a: 2, m: 3 });
    const h2 = L3Integrity.hash({ a: 2, m: 3, z: 1 });
    if (h1 !== h2) throw new Error("Key order affected hash");
});

audit.test("Integer Grounding (Float Snapping)", () => {
    const h1 = L3Integrity.hash({ x: 10.0004 });
    const h2 = L3Integrity.hash({ x: 10.0 });
    if (h1 !== h2) throw new Error("Floating point noise leaked into hash");
});

audit.test("Negative Grounding", () => {
    const h1 = L3Integrity.hash({ y: -21.4 });
    const h2 = L3Integrity.hash({ y: -21 });
    if (h1 !== h2) throw new Error("Negative float grounding mismatch");
});

audit.test("Recursive Settlement (Deep Object Sorting)", () => {
    const obj1 = { outer: { z: 1, a: 2 } };
    const obj2 = { outer: { a: 2, z: 1 } };
    const h1 = L3Integrity.hash(obj1);
    const h2 = L3Integrity.hash(obj2);
    if (h1 !== h2) throw new Error("Nested keys failed to sort deterministically");
});

// --- 2. TRIPLE-ROOT MERKLE DYNAMICS ---
const mockIR = {
    vars: { bg: '#000' },
    styles: { 's1': { fill: '$bg' } },
    geometry: { 
        layouts: [{ id: 'l1', x: 100, y: 100 }],
        cells: [{ id: 'c1', x: 100, y: 100, status: 'occupied' }],
        nodes: [{ id: 'n1', x: 100, y: 100, styleRefs: ['s1'] }],
        links: [], routes: [], zones: [], groups: []
    }
};

audit.test("Merkle Root Propagation", () => {
    const substrate = { 
        memberToParent: new Map([['c1', 'l1'], ['n1', 'c1']]), 
        getImmediateChildren: (id) => (id === 'l1' ? ['c1'] : (id === 'c1' ? ['n1'] : [])) 
    };
    const base = L3Fabric.calculate(mockIR, substrate);
    
    const modified = JSON.parse(JSON.stringify(mockIR));
    modified.geometry.nodes[0].x = 101;
    const next = L3Fabric.calculate(modified, substrate);
    
    if (base.root === next.root) throw new Error("Geometry change failed to propagate to Master Root");
    if (base.vars !== next.vars) throw new Error("Geometry change leaked into Vars Root");
});

audit.test("Registry Isolation (Vars vs Geometry)", () => {
    const substrate = { 
        memberToParent: new Map([['c1', 'l1'], ['n1', 'c1']]), 
        getImmediateChildren: (id) => (id === 'l1' ? ['c1'] : (id === 'c1' ? ['n1'] : [])) 
    };
    const base = L3Fabric.calculate(mockIR, substrate);
    const modified = JSON.parse(JSON.stringify(mockIR));
    modified.vars.bg = '#fff';
    const next = L3Fabric.calculate(modified, substrate);
    
    if (base.geometry !== next.geometry) throw new Error("Var change corrupted Geometry Root");
    if (base.root === next.root) throw new Error("Var change failed to update Master Root");
});

// --- 3. RESILIENCE ---
audit.test("Null/Undefined Immunity", () => {
    L3Integrity.hash({ a: null, b: undefined, c: [] }); // Should not throw
});

audit.test("Administrative Exclusion", () => {
    const obj = { id: 'test', metadata: { internal: 123 }, data: 456 };
    const h1 = L3Integrity.hash(obj, ['metadata']);
    const h2 = L3Integrity.hash({ id: 'test', data: 456 });
    if (h1 !== h2) throw new Error("Exclusion rule failed to prune noise");
});

audit.test("Recursive Merkle Islands (Branches)", () => {
    const substrate = {
        memberToParent: new Map([['child-l', 'p-c0']]),
        getImmediateChildren: (id) => {
            if (id === 'parent-l') return ['p-c0'];
            if (id === 'p-c0') return ['child-l'];
            if (id === 'child-l') return ['c-c0'];
            return [];
        }
    };
    
    const l3ir = {
        vars: {}, styles: {},
        geometry: {
            layouts: [
                { id: 'parent-l', x: 100, y: 100 },
                { id: 'child-l', x: 150, y: 150 }
            ],
            cells: [
                { id: 'p-c0', x: 150, y: 150, status: 'occupied' },
                { id: 'c-c0', x: 150, y: 150, status: 'empty' }
            ],
            nodes: [], links: [], routes: [], zones: [], groups: []
        }
    };

    const res = L3Fabric.calculate(l3ir, substrate);
    if (!res.islands.structure || res.islands.structure.length !== 1) throw new Error(`Expected 1 root structural island, found ${res.islands.structure?.length}`);
    if (res.islands.structure[0].id !== 'parent-l') throw new Error("Incorrect root island identified");
    if (!res.root) throw new Error("Recursive master root calculation failed");
});

console.log(`\nINTEGRITY AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
