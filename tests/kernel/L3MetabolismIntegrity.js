/*
tests/kernel/L3MetabolismIntegrity.js
Sovereign Integrity Audit for Kernel Metabolism
Responsibility: Verify state-awareness, metabolic ripples, and mutation stability.
*/
import L3Kernel from '../../shared/kernel/L3Kernel.js';
import L2Compiler from '../../draw/core/L2Compiler.js';
import BlueprintsRegistry from '../../draw/registry/BlueprintsRegistry.js';
import L3Integrity from '../../shared/kernel/L3Integrity.js';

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

console.log('◈ STARTING L3 METABOLISM INTEGRITY AUDIT');

const kernel = new L3Kernel({ viewport: { w: 1000, h: 1000 } });
const compiler = new L2Compiler({ registry: BlueprintsRegistry });

const mockL1 = {
    layout: [{ id: 'l1', pos: { x: 100, y: 100 }, spec: { type: 'grid', columns: 2, gap: 60 }, members: ['n1', 'n2'] }],
    node: [
        { id: 'n1', type: 'host', tags: { status: 'active' } },
        { id: 'n2', type: 'host', tags: { status: 'idle' } }
    ],
    link: [{ id: 'lk1', src: 'n1', dst: 'n2' }],
    style: [{ id: 'style-global', spec: { props: { '--bg': '#000' } } }],
    zone: [], group: [], route: []
};

audit.test("Initial Metabolism (Cold Boot)", () => {
    const l2 = compiler.compile(mockL1);
    const ir = kernel.resolve(mockL1, l2);
    if (ir.geometry.nodes.length !== 2) throw new Error("Failed to settle initial nodes");
    if (!ir.metadata.hash) throw new Error("Missing Master Root Hash");
});

audit.test("Metabolic Ripple (Relational Mutation)", () => {
    const baseHash = kernel.getState().metadata.hash;
    
    // Simulate changing the layout gap
    const nextL1 = JSON.parse(JSON.stringify(mockL1));
    nextL1.layout[0].spec.gap = 120;
    
    const nextL2 = compiler.compile(nextL1);
    const ir = kernel.resolve(nextL1, nextL2);
    
    if (ir.metadata.hash === baseHash) throw new Error("Hash failed to drift on relational mutation");
    
    const node = ir.geometry.nodes.find(n => n.id === 'n1');
    if (node.x !== 40) throw new Error(`Node failed to relocate: expected 40, got ${node.x}`);
});

audit.test("Mutation Stability (Fresh vs Delta)", () => {
    // 1. Generate state via multiple patches
    const l2 = compiler.compile(mockL1);
    const stateA = kernel.resolve(mockL1, l2);
    const hashDelta = stateA.metadata.hash;
    
    // 2. Generate same state via fresh kernel
    const freshKernel = new L3Kernel({ viewport: { w: 1000, h: 1000 } });
    const freshCompiler = new L2Compiler({ registry: BlueprintsRegistry });
    const freshL2 = freshCompiler.compile(mockL1);
    const stateB = freshKernel.resolve(mockL1, freshL2);
    const hashFresh = stateB.metadata.hash;
    
    if (hashDelta !== hashFresh) {
        throw new Error(`State divergence! Delta: ${hashDelta} | Fresh: ${hashFresh}`);
    }
});

audit.test("Adjacency Sovereignty (Dirty Set)", () => {
    // Verify the substrate can identify entities affected by a node change
    const l2 = compiler.compile(mockL1);
    kernel.resolve(mockL1, l2);
    const dirty = kernel.substrate.getAffectedEntities('n1', 'node');
    if (!dirty.has('lk1')) throw new Error("Ripple failed to reach relational link");
    // Substrate identifies parents too
    if (!dirty.has('l1-c0')) throw new Error("Ripple failed to reach structural parent");
});

console.log(`\nMETABOLISM AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
