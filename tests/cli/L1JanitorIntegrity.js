/*
tests/cli/L1JanitorIntegrity.js
Sovereign Integrity Audit for the Architectural Janitor.
Responsibility: Verify default hydration and soft-validation logic.
*/
import L1Janitor from '../../shared/kernel/L1Janitor.js';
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

console.log(chalk.blue.bold('◈ STARTING JANITOR INTEGRITY AUDIT'));

audit.test("Layout Hydration: Default Anchor", () => {
    const intent = { kind: 'layout', name: 'test-layout', members: [] };
    const processed = L1Janitor.process('layout', intent);
    if (processed.pos.anchor !== 'center') throw new Error("Janitor failed to inject 'anchor: center'");
});

audit.test("Node Validation: Missing Type Soft-Warning", () => {
    const intent = { kind: 'node', name: 'test-node' };
    const processed = L1Janitor.process('node', intent);
    if (processed.spec.type !== 'waypoint') throw new Error("Janitor failed to default missing type to 'waypoint'");
});

audit.test("Global Tags: Enable Enforcement", () => {
    const intent = { kind: 'node', name: 'test-node', type: 'host' };
    const processed = L1Janitor.process('node', intent);
    if (processed.tags.enable !== true) throw new Error("Janitor failed to inject 'enable: true'");
});

console.log(`\nJANITOR AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
else process.exit(0);
