/*
tests/kernel/L3RecursionIntegrity.js
Sovereign Integrity Audit for Recursive Spatial Settlement.
Responsibility: Verify that nested layouts preserve absolute coordinate sums (Anti-Collapse).
*/
import L2Compiler from '../../draw/core/L2Compiler.js';
import L3Resolver from '../../shared/kernel/L3Resolver.js';
import BlueprintsRegistry from '../../draw/registry/BlueprintsRegistry.js';
import chalk from 'chalk';

const audit = {
    pass: 0, fail: 0,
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

console.log(chalk.blue.bold('◈ STARTING RECURSION INTEGRITY AUDIT'));

audit.test("Anti-Collapse: 3-Level Vertical Stack", () => {
    const mockModel = {
        node: [
            { id: 'n1', type: 'waypoint' }
        ],
        layout: [
            { id: 'l1', members: ['l2'], spec: { type: 'stack-v', gap: 100 }, pos: { x: 100, y: 100 } },
            { id: 'l2', members: ['n1'], spec: { type: 'stack-v', gap: 100 } }
        ]
    };

    const compiler = new L2Compiler({ registry: BlueprintsRegistry });
    const ir = compiler.compile(mockModel);
    
    const resolver = new L3Resolver({ viewport: { w: 1000, h: 1000 } });
    const geometry = resolver.resolve(mockModel, ir, compiler.substrate);

    const node = geometry.nodes.find(n => n.id === 'n1');
    
    // Expectation:
    // L1 at (100, 100).
    // L2 is first member of L1 -> sits at L1 origin (100, 100).
    // N1 is first member of L2 -> sits at L2 origin (100, 100).
    // If it collapsed to 0, it would fail.
    
    if (node.y === 0) throw new Error("Spatial Collapse detected: Node Y is 0");
    if (node.y !== 100) throw new Error(`Coordinate Drift: Expected 100, got ${node.y}`);
});

console.log(`\nRECURSION AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
else process.exit(0);
