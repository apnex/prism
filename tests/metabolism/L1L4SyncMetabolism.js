/*
tests/metabolism/L1L4SyncMetabolism.js
Verification of O(Δ) targeted visual updates and post-resolution ripple.
Responsibility: Verify the L1 Intent -> L2 Symbolic -> L3 Spatial -> L4 Physical pipeline.
*/
import Director from '../../draw/core/Director.js';
import l3Model from '../../draw/core/L3Model.js';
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
    },
    asyncTest: async (name, fn) => {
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

async function runTest() {
    console.log(chalk.blue.bold('◈ STARTING L1-L4 SYNC METABOLISM AUDIT'));

    // 1. Mock Browser Environment
    global.window = { 
        innerWidth: 1920, 
        innerHeight: 1080,
        location: { reload: () => {} }
    };
    global.document = {
        getElementById: (id) => ({ 
            id, 
            setAttribute: () => {}, 
            appendChild: () => {}, 
            removeChild: () => {},
            style: { setProperty: () => {} },
            parentNode: { removeChild: () => {} },
            getBoundingClientRect: () => ({ width: 1920, height: 1080 }),
            clientWidth: 1920,
            clientHeight: 1080
        }),
        querySelectorAll: () => [],
        documentElement: { style: { setProperty: () => {} } }
    };

    // 2. Mock Draw (Engineer)
    const upsertHistory = [];
    const deleteHistory = [];
    const mockDraw = {
        upsertEntity: (kind, entity) => {
            upsertHistory.push({ kind, id: entity.id });
        },
        deleteEntity: (id) => {
            deleteHistory.push(id);
        },
        painter: { 
            commit: () => {},
            hydrateTemplates: () => {},
            upsertVars: () => {},
            upsertStyleRule: () => {}
        },
        clear: () => {}
    };

    // 3. Setup Director
    const director = Director(mockDraw, { init: () => {}, send: () => {} });
    
    // Initial L1 Model
    const mockL1 = {
        layout: [{ id: 'layout-grid', type: 'grid', pos: { x: 400, y: 400 }, spec: { type: 'grid', gap: 60, columns: 2 }, members: ['node-1', 'node-2'] }],
        node: [
            { id: 'node-1', type: 'waypoint', tags: {} },
            { id: 'node-2', type: 'waypoint', tags: {} }
        ],
        route: [{ id: 'route-1', src: 'node-1', dst: 'node-2', spec: {} }],
        style: [], zone: [], group: [], link: []
    };

    // --- EXECUTE AUDIT ---

    // A. Initial Synchronization
    await director.syncModel(mockL1);
    audit.test("Initial Sync Integrity", () => {
        if (l3Model.get('nodes').length !== 2) throw new Error("Nodes not ingested into shadow model");
    });

    upsertHistory.length = 0;

    // B. Layout Mutation Ripple
    await audit.asyncTest("Metabolic Ripple (Layout Mutation)", async () => {
        const layoutDelta = {
            action: 'update',
            kind: 'layout',
            entity: { id: 'layout-grid', type: 'grid', pos: { x: 400, y: 400 }, spec: { type: 'grid', gap: 120, columns: 2 }, members: ['node-1', 'node-2'] }
        };

        await director.handleDelta(layoutDelta);
        
        // Wait for Metabolic Flush (500ms in Director)
        await new Promise(res => setTimeout(res, 600));

        const realizedIDs = upsertHistory.map(h => h.id);
        if (!realizedIDs.includes('node-1') || !realizedIDs.includes('node-2') || !realizedIDs.includes('route-1')) {
            throw new Error(`Targeted realization missed dependents. Found: ${realizedIDs.join(', ')}`);
        }
    });

    // C. Subtractive Realization (Orphan Cleanup)
    await audit.asyncTest("Negative Metabolism (Identity Deletion)", async () => {
        deleteHistory.length = 0;
        const deleteDelta = {
            action: 'delete',
            kind: 'node',
            entity: { id: 'node-2' }
        };

        await director.handleDelta(deleteDelta);
        await new Promise(res => setTimeout(res, 600));

        if (!deleteHistory.includes('node-2')) throw new Error("Explicit deletion failed to reach L4");
        
        const currentNodes = l3Model.get('nodes');
        if (currentNodes.find(n => n.id === 'node-2')) throw new Error("Node still exists in shadow model");
    });

    console.log(`\nMETABOLISM AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
    if (audit.fail > 0) process.exit(1);
}

runTest();
