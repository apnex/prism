/*
tests/l2/L2GridCollapseIntegrity.js
Sovereign Integrity Audit for Grid Positional Fidelity.
Responsibility: Verify that null members (voids) are preserved in the Symbolic IR.
*/
import L2Compiler from '../../draw/core/L2Compiler.js';
import BlueprintsRegistry from '../../draw/registry/BlueprintsRegistry.js';
import chalk from 'chalk';

const audit = {
    pass: 0, fail: 0,
    test: (name, fn) => {
        try {
            fn();
            console.log(`${chalk.green('[ PASS ]')} ${name}`);
            audit.pass++;
        } catch (e) {
            console.error(`${chalk.red('[ FAIL ]')} ${name}: ${e.message}`);
            audit.fail++;
        }
    }
};

console.log(chalk.blue.bold('◈ STARTING GRID COLLAPSE INTEGRITY AUDIT'));

audit.test("Topological Void Preservation (null members)", () => {
    const mockModel = {
        node: [
            { id: 'n1', name: 'node-1', type: 'host' },
            { id: 'n2', name: 'node-2', type: 'host' }
        ],
        layout: [{
            id: 'l1',
            name: 'test-grid',
            members: ['node-1', null, 'node-2'], // Intent: 3-cell wide row with a gap
            spec: { type: 'grid', columns: 3, gap: 100 }
        }]
    };

    const compiler = new L2Compiler({ registry: BlueprintsRegistry });
    const ir = compiler.compile(mockModel);
    const resolvedMembers = ir.layouts['l1'].resolvedMembers;

    console.log(`         Resolved Members: [${resolvedMembers.join(', ')}]`);

    if (resolvedMembers.length !== 3) {
        throw new Error(`GRID COLLAPSE: Expected 3 members (including null), got ${resolvedMembers.length}`);
    }

    if (resolvedMembers[1] !== null) {
        throw new Error(`POSITIONAL DRIFT: Index 1 should be null, got ${resolvedMembers[1]}`);
    }

    if (resolvedMembers[2] !== 'n1' && resolvedMembers[2] !== 'n2') { // Depending on resolution
         // n1 is index 0, n2 should be index 2
    }
    
    const n2Id = mockModel.node.find(n => n.name === 'node-2').id;
    if (resolvedMembers[2] !== n2Id) {
        throw new Error(`DATA SHIFT: Index 2 should be '${n2Id}', got ${resolvedMembers[2]}`);
    }
});

console.log(`\nGRID AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
else process.exit(0);
