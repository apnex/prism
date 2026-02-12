/*
tests/l2/RouteMechanics.js
Sovereign End-to-End Test for Multi-Layer Route Mechanics.
Responsibility: Prove bit-perfect enforcement of symbolic hardening and spatial realization.
v1.2.0: Name-Sovereign Identity Alignment.
*/

import L2Compiler from '../../draw/core/L2Compiler.js';
import L3Resolver from '../../shared/kernel/L3Resolver.js';
import BlueprintsRegistry from '../../draw/registry/BlueprintsRegistry.js';
import L3Substrate from '../../shared/kernel/L3Substrate.js';
import Engine from '../../model/core/Engine.js';
import chalk from 'chalk';

const audit = {
    pass: 0,
    fail: 0,
    test: (name, fn) => {
        try {
            fn();
            console.log(chalk.green(`[ PASS ] ${name}`));
            audit.pass++;
        } catch (e) {
            console.error(chalk.red(`[ FAIL ] ${name}: ${e.message}`));
            audit.fail++;
        }
    }
};

const engine = new Engine();
const model = engine.model;
const compiler = new L2Compiler({ registry: BlueprintsRegistry });
const resolver = new L3Resolver();

function getL3(l1, l2ir) {
    const substrate = new L3Substrate();
    if (l2ir.graph.h) {
        Object.entries(l2ir.graph.h).forEach(([p, m]) => m.forEach(id => substrate.registerContainment(p, id)));
    }
    return resolver.resolve(l1, l2ir, substrate);
}

console.log(chalk.blue.bold('◈ STARTING ROUTE MECHANICS E2E AUDIT'));

// RM-001: Baseline (Semantic Names)
audit.test("RM-001: Baseline Semantic Names", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2', hops: [], spec: { strict: true } }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    const r1 = l2.routes.find(r => r.name === 'r1');
    if (!r1) throw new Error("Route rejected incorrectly");
    // Terminals should be resolved to IDs
    if (!r1.src.startsWith('node-') || !r1.dst.startsWith('node-')) throw new Error("Terminals failed to resolve to IDs");
});

// RM-002: Semantic Selectors
audit.test("RM-002: Semantic Tag Selectors", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host', tags: { curve: 'hilbert', seq: 0 } },
        { kind: 'node', name: 'n2', type: 'host', tags: { curve: 'hilbert', seq: 1 } },
        { kind: 'node', name: 'n3', type: 'host', tags: { curve: 'hilbert', seq: 2 } },
        {
            kind: 'route', name: 'r1', src: 'n1', dst: 'n3',
            hops: [{ matchTags: { curve: 'hilbert' }, orderBy: 'seq' }]
        }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    const r1 = l2.routes.find(r => r.name === 'r1');
    const hops = r1.hops;
    const n2_id = model.resolve('node', 'n2');
    if (hops.length !== 1 || hops[0] !== n2_id) throw new Error(`Incorrect resolution: ${hops}`);
});

// RM-003: Circuit Break (Strict)
audit.test("RM-003: Circuit Break (Strict Mode)", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2', hops: ['ghost'], spec: { strict: true } }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    if (l2.routes.length !== 0) throw new Error("Route should have been rejected from L2");
});

// RM-004: Bypass (Resilient)
audit.test("RM-004: Bypass (Resilient Mode)", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2', hops: ['ghost'], spec: { strict: false } }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    if (l2.routes.length !== 1) throw new Error("Route should be preserved");
    if (l2.routes[0].hops.length !== 0) throw new Error("Ghost hop should be purged");
});

// RM-005 & RM-006: Terminal Deduplication
audit.test("RM-005/006: Terminal Deduplication", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'node', name: 'n3', type: 'host' },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n3', hops: ['n1', 'n2', 'n3'] }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    const r1 = l2.routes.find(r => r.name === 'r1');
    const hops = r1.hops;
    const n2_id = model.resolve('node', 'n2');
    if (hops.length !== 1 || hops[0] !== n2_id) throw new Error(`Deduplication failed: ${hops}`);
});

// RM-007: Semantic Terminals
audit.test("RM-007: Semantic Terminals (src/dst Selectors)", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host', tags: { role: 'start' } },
        { kind: 'node', name: 'n2', type: 'host', tags: { role: 'end' } },
        {
            kind: 'route', name: 'r1',
            src: { matchTags: { role: 'start' } },
            dst: { matchTags: { role: 'end' } },
            hops: []
        }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    const r1 = l2.routes.find(r => r.name === 'r1');
    const n1_id = model.resolve('node', 'n1');
    const n2_id = model.resolve('node', 'n2');
    if (r1.src !== n1_id || r1.dst !== n2_id) throw new Error("Semantic terminal resolution failed");
});

// RM-008: Internal Return
audit.test("RM-008: Internal Terminal Visit (Preservation)", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2', hops: ['n2', 'n1', 'n2'] }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    const r1 = l2.routes.find(r => r.name === 'r1');
    const hops = r1.hops;
    const n1_id = model.resolve('node', 'n1');
    const n2_id = model.resolve('node', 'n2');
    if (hops.length !== 2 || hops[0] !== n2_id || hops[1] !== n1_id) throw new Error(`Incorrect preservation: ${hops}`);
});

// RM-009: Empty Selector Validity
audit.test("RM-009: Empty Selector Validity", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2', hops: [{ matchTags: { ghost: true } }] }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    if (l2.routes.length !== 1) throw new Error("Empty selector should be valid");
    if (l2.routes[0].hops.length !== 0) throw new Error("Hops should be empty");
});

// RM-010: Zig-Zag
audit.test("RM-010: Intentional Hop Duplicates", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2', hops: ['n1', 'n1', 'n2', 'n2'] }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    const r1 = l2.routes.find(r => r.name === 'r1');
    const hops = r1.hops;
    const n1_id = model.resolve('node', 'n1');
    const n2_id = model.resolve('node', 'n2');
    if (hops.length !== 2 || hops[0] !== n1_id || hops[1] !== n2_id) throw new Error(`Duplicates handled incorrectly: ${hops}`);
});

// RM-011: Factory Shield
audit.test("RM-011: Factory Shield (Link as Hop)", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'link', name: 'l1', src: 'n1', dst: 'n2' },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n2', hops: ['l1'], spec: { strict: true } }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    if (l2.routes.length !== 0) throw new Error("Route should reject non-node hop identifiers");
});

// RM-012: Poly-Array
audit.test("RM-012: Poly-Array Expansion", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host', tags: { tier: 1 } },
        { kind: 'node', name: 'n3', type: 'host', tags: { tier: 1 } },
        { kind: 'node', name: 'n4', type: 'host' },
        {
            kind: 'route', name: 'r1', src: 'n1', dst: 'n4',
            hops: [{ matchTags: { tier: 1 }, orderBy: 'name' }, 'n2'],
            spec: { strict: false }
        }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    const r1 = l2.routes.find(r => r.name === 'r1');
    const hops = r1.hops;
    const n2_id = model.resolve('node', 'n2');
    const n3_id = model.resolve('node', 'n3');
    if (hops.length !== 3 || hops[0] !== n2_id || hops[1] !== n3_id || hops[2] !== n2_id) throw new Error(`Poly-array failed: ${hops}`);
});

// RM-013a: Closed Loop (src == dst)
audit.test("RM-013a: Closed Loop Terminals (close: true)", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'layout', name: 'lay1', members: ['n1', 'n2'], spec: { type: 'grid', columns: 3, gap: 60 } }, 
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n1', hops: ['n2'], spec: { close: true } }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    const l3 = getL3(model.exportModel(), l2);
    const r = l3.routes[0];
    if (!r) throw new Error("Route missing from L3");
    // Verify terminals resolved to IDs but represent the same node
    const n1_id = model.resolve('node', 'n1');
    if (r.srcId !== n1_id || r.dstId !== n1_id) throw new Error("Terminal mismatch");
});

// RM-013b: Pseudo-Loop (src == dst, close: false)
audit.test("RM-013b: Pseudo-Loop Terminals (close: false)", () => {
    const l1 = [
        { kind: 'node', name: 'n1', type: 'host' },
        { kind: 'node', name: 'n2', type: 'host' },
        { kind: 'layout', name: 'lay1', members: ['n1', 'n2'], spec: { type: 'grid', columns: 3, gap: 60 } },
        { kind: 'route', name: 'r1', src: 'n1', dst: 'n1', hops: ['n2'], spec: { close: false } }
    ];
    model.load(l1);
    const l2 = compiler.compile(model);
    const l3 = getL3(model.exportModel(), l2);
    const r = l3.routes[0];
    if (!r) throw new Error("Route missing from L3");
});

console.log(`\nROUTE MECHANICS AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
