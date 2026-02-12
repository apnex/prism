/*
tests/l1/IdentityIntegrity.js
Sovereign Integrity Audit for the IdentityEngine.
Responsibility: Prove bit-perfect generation and collision resistance.
*/
import Engine from '../../model/core/Engine.js';
import chalk from 'chalk';

const audit = {
    pass: 0, fail: 0,
    test: (name, fn) => {
        try { fn(); console.log(`[ PASS ] ${name}`); audit.pass++; }
        catch (e) { console.error(`[ FAIL ] ${name}: ${e.message}`); audit.fail++; }
    }
};

console.log(chalk.blue.bold('◈ STARTING IDENTITY ENGINE AUDIT'));

const engine = new Engine();
const idEngine = engine.model.id;

audit.test("Prefix-Aware Generation", () => {
    const id = idEngine.generate('node');
    if (!id.startsWith('node-')) throw new Error(`Incorrect prefix: ${id}`);
    if (id.length !== 11) throw new Error(`Incorrect length: ${id.length}`);
});

audit.test("System ID Pattern Validation", () => {
    if (!idEngine.isSystemId('node-af72bc')) throw new Error("Valid ID rejected");
    if (idEngine.isSystemId('custom-name')) throw new Error("Custom name accepted as system ID");
    if (idEngine.isSystemId('node-123')) throw new Error("Invalid hex length accepted");
});

audit.test("Collision Resistance", () => {
    const node1 = idEngine.generate('node');
    engine.model.entity.node.create({ name: 'test' }, { overrideId: node1 });
    
    // Generate many IDs and ensure none match node1
    for (let i = 0; i < 100; i++) {
        const nextId = idEngine.generate('node');
        if (nextId === node1) throw new Error("Collision detected!");
    }
});

console.log(`\nIDENTITY AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
