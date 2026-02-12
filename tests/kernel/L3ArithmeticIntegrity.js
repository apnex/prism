/**
 * L0 Integrity Gate
 * Verifies the Integer Purity Law for PRISM v2.
 */

import Resolver from '../../shared/kernel/L3Resolver.js';
import L2Compiler from '../../draw/core/L2Compiler.js';
import BlueprintsRegistry from '../../draw/registry/BlueprintsRegistry.js';
import L3Substrate from '../../shared/kernel/L3Substrate.js';

const mockModel = {
    layout: [
        {
            id: 'root-layout',
            type: 'grid',
            pos: { x: 100, y: 100 },
            spec: { columns: 3, gap: 65, anchor: 'center' }, // Odd gap to stress-test /2 logic
            members: ['sub-layout-1', 'node-1', 'node-2']
        },
        {
            id: 'sub-layout-1',
            type: 'stack-v',
            pos: { x: 0, y: 0 },
            spec: { rows: 2, gap: 33, anchor: 'center' },
            members: ['node-3', 'node-4']
        }
    ],
    node: [
        { id: 'node-1', type: 'host', pos: { x: 0, y: 0 }, tags: { label: 'Node 1' } },
        { id: 'node-2', type: 'router', pos: { x: 0, y: 0 } },
        { id: 'node-3', type: 'router', pos: { x: 0, y: 0 } },
        { id: 'node-4', type: 'host', pos: { x: 0, y: 0 } }
    ],
    link: [
        { id: 'link-1', src: 'node-1', dst: 'node-3' }
    ],
    zone: [
        { id: 'zone-1', layout: 'root-layout', cells: [0, 1, 2], type: 'dmz' }
    ],
    group: [
        { id: 'group-1', members: ['node-1', 'node-2'], config: { padding: 15.5 } }
    ]
};

const compiler = new L2Compiler({ registry: BlueprintsRegistry });
const resolver = new Resolver({ gridScale: 60 });

const l2ir = compiler.compile(mockModel);
const resolved = resolver.resolve(mockModel, l2ir, compiler.substrate);

let faultCount = 0;
const faults = [];

const spatialAttributes = new Set(['x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'r', 'rx', 'ry', 'cx', 'cy']);

function audit(obj, path) {
    if (typeof obj === 'number') {
        const key = path.split('.').pop();
        if (spatialAttributes.has(key)) {
            if (!Number.isInteger(obj)) {
                faultCount++;
                faults.push(`${path}: ${obj}`);
            }
        }
    } else if (Array.isArray(obj)) {
        obj.forEach((item, i) => audit(item, `${path}[${i}]`));
    } else if (obj !== null && typeof obj === 'object') {
        Object.keys(obj).forEach(key => {
            audit(obj[key], `${path}.${key}`);
        });
    }
}

console.log('[ L0 AUDIT ] Commencing Integer Purity check...');
audit(resolved, 'IR');

if (faultCount === 0) {
    console.log('✅ PASS: 100% Integer Purity achieved.');
    process.exit(0);
} else {
    console.error(`❌ FAIL: Found ${faultCount} floating-point violations:`);
    faults.forEach(f => console.error(` - ${f}`));
    process.exit(1);
}
