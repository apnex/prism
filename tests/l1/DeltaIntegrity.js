/*
tests/l1/DeltaIntegrity.js
Sovereign Integrity Audit for the DeltaEngine.
Responsibility: Prove bit-perfect planning and idempotency checks.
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

console.log(chalk.blue.bold('◈ STARTING DELTA ENGINE AUDIT'));

const engine = new Engine();
const delta = engine.model.delta;

audit.test("Classification: CREATE", () => {
    const manifest = [{ kind: 'node', name: 'new-node', type: 'server' }];
    const plan = delta.plan(manifest);
    if (plan.summary.created !== 1) throw new Error("Failed to identify creation");
    if (plan.actions[0].op !== 'CREATE') throw new Error("Incorrect operation type");
});

audit.test("Classification: UNCHANGED (Idempotency)", () => {
    const manifest = [{ kind: 'node', name: 'node-1', type: 'server' }];
    engine.model.load(manifest);
    
    const plan = delta.plan(manifest);
    if (plan.summary.unchanged !== 1) throw new Error("Failed to identify idempotent state");
});

audit.test("Classification: CONFIGURE (Deep Diff)", () => {
    const manifest = [{ kind: 'node', name: 'node-1', type: 'server', tags: { env: 'prod' } }];
    engine.model.load(manifest);
    
    const update = [{ kind: 'node', name: 'node-1', type: 'server', tags: { env: 'dev' } }];
    const plan = delta.plan(update);
    
    if (plan.summary.configured !== 1) throw new Error("Failed to identify configuration change");
    if (!plan.actions[0].diff.tags) throw new Error("Failed to capture specific property diff");
});

audit.test("Ordered Execution", () => {
    const manifest = [
        { kind: 'node', name: 'node-1' },
        { kind: 'style', name: 'style-1' }
    ];
    const plan = delta.plan(manifest);
    const report = delta.execute(plan);
    
    // Execution must be Style -> Node
    if (report[0].kind !== 'style') throw new Error("Execution order violation");
});

console.log(`\nDELTA AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
