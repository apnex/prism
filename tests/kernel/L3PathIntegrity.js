/*
tests/kernel/L3PathIntegrity.js
Sovereign Integrity Audit for Layer 3.2: Pathing & Relational Ripples
Responsibility: Verify bit-perfect routing, handle-awareness, and subtractive re-routing.
v1.1.2: Corrected Compiler Initialization.
*/
import Engine from '../../model/core/Engine.js';
import Compiler from '../../draw/core/Compiler.js';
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

console.log(chalk.blue.bold('◈ STARTING L3 PATH INTEGRITY AUDIT'));

const engine = new Engine();
const model = engine.model;
const compiler = new Compiler(model);

audit.test("Basic Route Resolution (Point-to-Point)", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'layout', name: 'l1', members: ['n1', 'n2'], spec: { type: 'grid', columns: 2, gap: 100 } },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2' }
    ];
    model.load(l1);
    const l3ir = compiler.getL3();
    
    const route = l3ir.geometry.routes[0];
    if (!route) throw new Error("Route failed to resolve");
    if (!route.d.startsWith('M')) throw new Error("Invalid path string");
});

audit.test("Subtractive Re-routing (Hop Deletion)", () => {
    const l1_with_hop = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'node', name: 'h1', type: 'waypoint' },
        { kind: 'layout', name: 'l1', members: ['n1', 'n2', 'h1'], spec: { type: 'grid', columns: 3, gap: 100 } },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2', hops: ['h1'] }
    ];
    
    // 1. Initial Path with Hop
    model.load(l1_with_hop);
    const l3_1 = compiler.getL3();
    const path1 = l3_1.geometry.routes[0].d;
    const segmentCount1 = path1.split(' ').length;

    // 2. Remove Hop from L1
    const l1_no_hop = JSON.parse(JSON.stringify(l1_with_hop));
    l1_no_hop.find(e => e.name === 'r1').hops = [];
    
    model.load(l1_no_hop);
    const l3_2 = compiler.getL3();
    const path2 = l3_2.geometry.routes[0].d;
    const segmentCount2 = path2.split(' ').length;

    if (path1 === path2) throw new Error("Path failed to update after hop deletion");
    if (segmentCount2 >= segmentCount1) throw new Error("Path still contains intermediate segments after deletion");
});

audit.test("Route Z-Order Consistency", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'layout', name: 'l1', members: ['n1', 'n2'], spec: { type: 'grid', columns: 2, gap: 100 } },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2' }
    ];
    model.load(l1);
    const l3 = compiler.getL3();
    const route = l3.geometry.routes[0];
    if (route.z !== 40) throw new Error(`Route Z mismatch: expected 40, got ${route.z}`);
});

audit.test("Bit-Perfect Path Grounding (Integers)", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'layout', name: 'l1', pos: { x: 10.5, y: 10.5 }, members: ['n1', 'n2'], spec: { type: 'grid', columns: 2, gap: 100 } },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2' }
    ];
    model.load(l1);
    const l3 = compiler.getL3();
    const route = l3.geometry.routes[0];
    
    if (route.d.includes('.')) throw new Error(`Path string contains floating point noise: ${route.d}`);
});

console.log(`\nPATH AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
