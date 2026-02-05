/**
 * L2 Expansion Integrity Gate
 * Verifies the Blueprint Expansion and Boundary Projection for PRISM v2.
 */

import L2Compiler from './draw/core/L2Compiler.js';
import BlueprintsRegistry from './draw/registry/BlueprintsRegistry.js';

const mockModel = {
    node: [
        { 
            id: 'router-1', 
            type: 'router', 
            pos: { x: 100, y: 100 }, 
            tags: { color: '#00ff00', label: 'Core Router' } 
        },
        { 
            id: 'host-1', 
            type: 'host', 
            pos: { x: 300, y: 300 } 
        }
    ]
};

const compiler = new L2Compiler({ registry: BlueprintsRegistry });
const ir = compiler.compile(mockModel);

console.log('[ L2 EXPANSION AUDIT ] Commencing audit...');

// 1. Template Integrity
if (ir.templates.router && ir.templates.host) {
    console.log('✅ PASS: Templates extracted successfully.');
} else {
    console.error('❌ FAIL: Missing templates in IR.');
    process.exit(1);
}

// 2. Node Expansion
const router = ir.nodes['router-1'];
if (router && router.templateId === 'router') {
    console.log('✅ PASS: Router expanded successfully.');
} else {
    console.error('❌ FAIL: Router expansion failed.');
    process.exit(1);
}

// 3. Boundary Projection Audit
console.log('[ L2 AUDIT ] Checking Boundary Projections for Router...');
const routerHandles = router.handles;
const expectedPorts = ['port-n', 'port-s', 'port-e', 'port-w'];

expectedPorts.forEach(port => {
    const h = routerHandles[port];
    if (h) {
        // Router boundary is circle r:21. 
        // port-n was [0, -21] -> should remain [0, -21] as it is on the boundary.
        // center is [0, 0] -> should remain [0, 0].
        console.log(` - Handle ${port}: {x: ${h.x}, y: ${h.y}}`);
        
        const dist = Math.sqrt(h.x * h.x + h.y * h.y);
        if (Math.abs(dist - 21) <= 0.5) {
            console.log(`   ✅ Projected correctly to boundary (dist: ${dist.toFixed(2)})`);
        } else {
            console.error(`   ❌ FAIL: Handle ${port} not on boundary (dist: ${dist.toFixed(2)})`);
            process.exit(1);
        }
    } else {
        console.error(`❌ FAIL: Missing handle ${port}`);
        process.exit(1);
    }
});

// 4. Manual Projection Test (Rect Boundary)
console.log('[ L2 AUDIT ] Testing Rect Boundary Projection...');
const rectBlueprint = {
    id: 'test-rect',
    boundary: { type: 'rect', w: 100, h: 50 },
    components: [],
    exports: {
        'corner': { x: 100, y: 100 }, // Way outside
        'top': { x: 0, y: 100 }
    }
};

const testCompiler = new L2Compiler({ registry: { blueprints: [rectBlueprint] } });
const testModel = { node: [{ id: 'rect-1', type: 'test-rect', pos: { x: 0, y: 0 } }] };
const testIR = testCompiler.compile(testModel);
const rectNode = testIR.nodes['rect-1'];

// Expected projection for 'corner' (100, 100) onto box 100x50:
// halfW = 50, halfH = 25.
// scaleX = 50/100 = 0.5
// scaleY = 25/100 = 0.25
// minScale = 0.25
// Projected = (100 * 0.25, 100 * 0.25) = (25, 25)
const corner = rectNode.handles.corner;
console.log(` - Rect Corner (Projected): {x: ${corner.x}, y: ${corner.y}}`);
if (corner.x === 25 && corner.y === 25) {
    console.log('   ✅ PASS: Rect projection correct.');
} else {
    console.error(`   ❌ FAIL: Rect projection incorrect. Expected {x: 25, y: 25}, got {x: ${corner.x}, y: ${corner.y}}`);
    process.exit(1);
}

console.log('✅ ALL L2 EXPANSION TESTS PASSED.');
process.exit(0);
