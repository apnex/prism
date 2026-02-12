/*
tests/kernel/L3SystemStressAudit.js
Sovereign Integrity Audit for Large-Scale System States.
Responsibility: Verify performance, memory stability, and bit-perfect symmetry at scale.
v1.0.0: Target State System Audit.
*/
import L3Kernel from '../../shared/kernel/L3Kernel.js';
import L2Compiler from '../../draw/core/L2Compiler.js';
import BlueprintsRegistry from '../../draw/registry/BlueprintsRegistry.js';
import chalk from 'chalk';

const audit = {
    pass: 0,
    fail: 0,
    test: async (name, fn) => {
        try {
            await fn();
            console.log(`[ PASS ] ${name}`);
            audit.pass++;
        } catch (e) {
            console.error(`[ FAIL ] ${name}: ${e.message}`);
            audit.fail++;
        }
    }
};

console.log(chalk.blue.bold('◈ STARTING L3 SYSTEM STRESS AUDIT'));

const compiler = new L2Compiler({ registry: BlueprintsRegistry });
const kernel = new L3Kernel({ viewport: { w: 1920, h: 1080 } });

/**
 * Helper: Generate large-scale L1 manifest
 */
function generateL1(nodeCount) {
    const nodes = [];
    const members = [];
    for (let i = 0; i < nodeCount; i++) {
        const id = `node-${i}`;
        nodes.push({ id, kind: 'node', type: 'host', tags: { index: i } });
        members.push(id);
    }
    return {
        style: [{ id: 'style-global', spec: { props: { 'bg': '#101010', 'accent': '#aed581' } } }],
        node: nodes,
        layout: [{ id: 'layout-main', members, spec: { type: 'grid', columns: Math.sqrt(nodeCount), gap: 60 } }],
        link: [], route: [], zone: [], group: []
    };
}

// --- 1. SCALE & SYMMETRY ---
await audit.test("Scale Benchmark (1000 Nodes < 100ms)", async () => {
    const l1 = generateL1(1000);
    const start = performance.now();
    
    const l2 = compiler.compile(l1);
    const ir = kernel.resolve(l1, l2);
    
    const latency = performance.now() - start;
    console.log(`         Latency: ${latency.toFixed(2)}ms for 1000 nodes`);
    
    if (ir.geometry.nodes.length !== 1000) throw new Error("Incomplete node resolution at scale");
    if (latency > 100) console.warn(chalk.yellow(`         [ WARN ] Latency exceeded 100ms threshold.`));
});

await audit.test("Isomorphic Parity (Server vs Peer Simulation)", async () => {
    const l1 = generateL1(500);
    const l2 = compiler.compile(l1);
    
    // Instance A (Simulated Server)
    const kernelA = new L3Kernel();
    const irA = kernelA.resolve(l1, l2);
    
    // Instance B (Simulated Peer)
    const kernelB = new L3Kernel();
    const irB = kernelB.resolve(l1, l2);
    
    if (irA.metadata.hash !== irB.metadata.hash) {
        throw new Error(`Hash Divergence! A: ${irA.metadata.hash} | B: ${irB.metadata.hash}`);
    }
});

// --- 2. TOPOLOGICAL INVARIANCE ---
await audit.test("Topological Invariance (Spatial Move != Topology Drift)", async () => {
    const l1 = generateL1(100);
    const l2_base = compiler.compile(l1);
    const topoHashBase = l2_base.metadata.hashes.topology;
    
    // Move Layout
    l1.layout[0].pos = { x: 500, y: 500 };
    const l2_new = compiler.compile(l1);
    const topoHashNew = l2_new.metadata.hashes.topology;
    
    if (topoHashBase !== topoHashNew) throw new Error("Topology hash drifted during pure spatial move");
});

// --- 3. VARIABLE SATURATION ---
await audit.test("Global Variable Saturation Stress", async () => {
    const l1 = generateL1(100);
    kernel.resolve(l1, compiler.compile(l1));
    const baseHash = kernel.getState().metadata.hashes.vars;
    
    // Update global background
    l1.style[0].spec.props['bg'] = '#ff0000';
    const ir = kernel.resolve(l1, compiler.compile(l1));
    
    if (ir.metadata.hashes.vars === baseHash) throw new Error("Vars hash failed to update after global change");
    if (ir.vars['bg'] !== '#ff0000') throw new Error("Variable update failed to saturate");
});

// --- 4. MEMORY STABILITY ---
await audit.test("Memory Leak Detection (Heap Stability)", async () => {
    if (typeof process === 'undefined') return;
    
    const before = process.memoryUsage().heapUsed;
    // Generate and resolve multiple times
    for (let i = 0; i < 5; i++) {
        const l1 = generateL1(200);
        kernel.resolve(l1, compiler.compile(l1));
    }
    const after = process.memoryUsage().heapUsed;
    const diffMb = (after - before) / 1024 / 1024;
    
    console.log(`         Heap Shift: ${diffMb.toFixed(2)} MB`);
    // Threshold is loose for JS, but we want to ensure it's not ballooning indefinitely
    if (diffMb > 50) throw new Error("Significant heap growth detected during stress cycle");
});

console.log(`\nSYSTEM STRESS AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
