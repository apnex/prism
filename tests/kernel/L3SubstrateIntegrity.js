/*
tests/kernel/L3SubstrateIntegrity.js
Sovereign Integrity Audit for Layer 3.1: Topological Substrate.
Responsibility: Verify tiered hierarchy (H-Plane), relational connectivity (T-Plane), and semantic membership (S-Plane).
*/
import L3Substrate from '../../shared/kernel/L3Substrate.js';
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

console.log('◈ STARTING L3 SUBSTRATE INTEGRITY AUDIT');

const substrate = new L3Substrate();

// --- 1. H-PLANE: STRUCTURAL HIERARCHY ---
audit.test("Tiered H-Plane (Layout -> Cell -> Node)", () => {
    substrate.clear();
    substrate.registerContainment('L1', 'L1-c0');
    substrate.registerContainment('L1-c0', 'N1');
    
    const descendants = substrate.getStructuralDescendants('L1');
    if (!descendants.has('L1-c0') || !descendants.has('N1')) throw new Error("Hierarchy mapping failed");
    
    if (substrate.memberToParent.get('N1') !== 'L1-c0') throw new Error("Inverse mapping failed");
});

audit.test("Recursive Occupancy (Nested Layouts)", () => {
    substrate.clear();
    substrate.registerContainment('Parent', 'P-c0');
    substrate.registerContainment('P-c0', 'Child');
    substrate.registerContainment('Child', 'C-c0');
    
    const all = substrate.getStructuralDescendants('Parent');
    if (all.size !== 3) throw new Error(`Expected 3 descendants, found ${all.size}`);
    if (!all.has('C-c0')) throw new Error("Deep recursive mapping failed");
});

// --- 2. T-PLANE: RELATIONAL TOPOLOGY ---
audit.test("Relational Connectivity (Node <-> Path)", () => {
    substrate.clear();
    substrate.registerRelation('N1', 'R1');
    substrate.registerRelation('N2', 'R1');
    
    const adj = substrate.getRelationalAdjacents('N1');
    if (!adj.has('R1')) throw new Error("Failed to map node to path");
});

// --- 3. S-PLANE: SEMANTIC GROUPING ---
audit.test("Semantic Membership (Identity <-> Group)", () => {
    substrate.clear();
    substrate.registerGroupMembership('GroupX', 'N1');
    if (!substrate.getLogicalGroups('N1').has('GroupX')) throw new Error("Group membership failed");
});

// --- 4. METABOLIC RIPPLE (DIRTY SET) ---
audit.test("Multi-Plane Dirty Ripple", () => {
    substrate.clear();
    // Setup complex island: L1 -> Cell0 -> N1 <-> R1 <-> N2
    substrate.registerContainment('L1', 'L1-c0');
    substrate.registerContainment('L1-c0', 'N1');
    substrate.registerRelation('N1', 'R1');
    substrate.registerRelation('N2', 'R1');
    substrate.registerGroupMembership('ZoneZ', 'L1-c0');

    const dirty = substrate.getAffectedEntities('L1', 'layout');
    
    const expectations = ['L1-c0', 'N1', 'R1', 'N2', 'ZoneZ'];
    expectations.forEach(id => {
        if (!dirty.has(id)) throw new Error(`Ripple failed to reach ${id}`);
    });
});

console.log(`\nSUBSTRATE AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
