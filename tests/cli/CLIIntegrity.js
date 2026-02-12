/*
tests/cli/CLIIntegrity.js
Comprehensive Integrity Audit for the PRISM CLI Orchestrator.
Responsibility: Verify full command coverage, fidelity of representation, and deep traversal.
v2.0.0: Expanded Surface Area.
*/
import { execSync } from 'child_process';
import chalk from 'chalk';
import fs from 'fs';
import path from 'path';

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

const prism = (args) => {
    try {
        return execSync(`./bin/prism.sh ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e) {
        return e.stdout + e.stderr;
    }
};

console.log(chalk.blue.bold('◈ STARTING EXPANDED CLI INTEGRITY AUDIT'));

// --- 1. DISCOVERY & CONTEXT ---
audit.test("Discovery: hosts (Table Fidelity)", () => {
    const output = prism('hosts');
    if (!output.includes('ID') || !output.includes('TYPE') || !output.includes('STATUS')) {
        throw new Error("Missing table headers in hosts output");
    }
});

audit.test("Context: Switching & Persistence", () => {
    prism('context server');
    if (!prism('context').includes('server')) throw new Error("Context failed to switch to 'server'");
    prism('context local');
    if (!prism('context').includes('local')) throw new Error("Context failed to switch to 'local'");
});

// --- 2. QUERY ENGINE (SINGULAR / PLURAL / DEEP) ---
audit.test("Query: Singular vs Plural Aliasing", () => {
    prism('clear');
    prism("create '{\"kind\": \"node\", \"name\": \"alias-node\", \"type\": \"host\"}'");
    
    const singular = prism('get node');
    const plural = prism('get nodes');
    
    if (!singular.includes('alias-node') || !plural.includes('alias-node')) {
        throw new Error("Singular/Plural aliasing failed for 'node/nodes'");
    }
    
    if (singular.split('\n').length !== plural.split('\n').length) {
        throw new Error("Singular and Plural outputs differ in structure");
    }
});

audit.test("Query: Deep Address Traversal (L2 Graph)", () => {
    const output = prism('get l2/graph --json');
    const graph = JSON.parse(output);
    if (!graph.h || !graph.t || !graph.s) {
        throw new Error("L2 Graph missing sovereign islands (h, t, s)");
    }
});

audit.test("Query: Entity Projection (L1-L3 Join)", () => {
    const nodes = JSON.parse(prism('get nodes --json'));
    const testNodeId = nodes[0].id;
    const output = prism(`get projection/${testNodeId} --json`);
    const proj = JSON.parse(output);
    
    if (!proj.l1 || !proj.l2 || !proj.l3 || !proj.identity) {
        throw new Error("Projection failed to return unified multi-layer report");
    }
    if (proj.identity.id !== testNodeId) throw new Error("Projection ID mismatch");
});

// --- 3. MUTATIONS (APPLY / PATCH / DELETE) ---
audit.test("Mutation: Idempotency (Apply)", () => {
    prism('clear');
    const manifestPath = 'tests/cli/data/node.json';
    
    // First Apply: Created
    const out1 = prism(`apply ${manifestPath}`);
    if (!out1.includes('created')) throw new Error("Apply failed to report 'created' on first run");
    
    // Second Apply: Unchanged
    const out2 = prism(`apply ${manifestPath}`);
    if (!out2.includes('unchanged')) throw new Error("Apply failed to report 'unchanged' on second run");
});

audit.test("Mutation: Deep Patching", () => {
    prism('clear');
    prism("create '{\"kind\": \"node\", \"name\": \"patch-node\", \"type\": \"host\"}'");
    const node = JSON.parse(prism('get node patch-node --json'));
    
    prism(`patch ${node.id} '{"kind": "node", "tags": {"tier": "gold"}}'`);
    const updated = JSON.parse(prism(`get node ${node.id} --json`));
    
    if (updated.tags.tier !== 'gold') throw new Error("Deep patch failed to update tags");
});

audit.test("Mutation: Recursive H-Plane Purge", () => {
    prism('clear');
    prism("apply tests/cli/data/manifest.json");
    const layout = JSON.parse(prism('get layouts --json')).find(l => l.name === 'test-manifest-layout');
    
    // Recursive Delete
    prism(`delete -r ${layout.id}`);
    
    const nodes = JSON.parse(prism('get nodes --json'));
    if (nodes.length > 0) throw new Error("Recursive delete failed to purge child members");
});

// --- 4. ORCHESTRATION & OPS ---
audit.test("Orchestration: Load & Clear", () => {
    prism('clear');
    if (JSON.parse(prism('get nodes --json')).length !== 0) throw new Error("Clear failed");
    
    prism('load tests/cli/data/manifest.json');
    if (JSON.parse(prism('get nodes --json')).length !== 2) throw new Error("Load failed to populate model");
});

audit.test("Operations: System Lock (Control Plane)", () => {
    const out = prism('ops lock --host local');
    if (!out.includes('DONE')) throw new Error("Ops lock command failed");
});

// --- 5. VERIFICATION & SIMULATION ---
audit.test("Verification: Semantic Health", () => {
    const out = prism('health');
    if (!out.includes('GREEN')) throw new Error("Health check failed");
});

audit.test("Simulation: Execution Planning (--plan)", () => {
    prism('clear');
    const out = prism('apply tests/cli/data/node.json --plan');
    if (!out.includes('PLAN GENERATED') || !out.includes('CREATE')) {
        throw new Error("Plan simulation failed to predict mutations");
    }
});

audit.test("Query: Singular Entity by Name & ID", () => {
    prism('clear');
    prism("create '{\"kind\": \"node\", \"name\": \"target-node\", \"type\": \"host\"}'");
    const node = JSON.parse(prism('get nodes --json'))[0];
    
    // By Name
    const byName = prism('get node target-node');
    if (!byName.includes(node.id)) throw new Error("Failed to retrieve entity by Name");
    
    // By ID
    const byId = prism(`get node ${node.id}`);
    if (!byId.includes('target-node')) throw new Error("Failed to retrieve entity by ID");
});

audit.test("Query: Error Handling for Non-Existent Entity", () => {
    const out = prism('get node non-existent-node');
    if (!out.includes('Entity Not Found')) throw new Error("CLI failed to report 'Entity Not Found'");
});

audit.test("Mutation: Create with custom ID via --name", () => {
    prism('clear');
    prism("create '{\"kind\": \"node\", \"type\": \"host\"}' --name custom-id-node");
    const out = prism('get node custom-id-node');
    if (!out.includes('custom-id-node')) throw new Error("Failed to create node with custom name via --name flag");
});

console.log(`\nCLI AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);

if (audit.fail > 0) process.exit(1);
else process.exit(0);
