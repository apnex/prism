/**
 * Icon Gallery Generator
 * Renders the new PRISM v2 Pilot Icons to a standalone SVG.
 */

import Compiler from './draw/core/Compiler.js';
import Engine from './model/core/Engine.js';

// 1. Setup a mock L1 Model
const engine = new Engine();
const model = engine.model;

// Create a simple horizontal layout for the gallery
const layoutId = model.entity.layout.create({
    type: 'stack-h',
    pos: { x: 100, y: 100 },
    config: { columns: 2, gap: 100, anchor: 'center' }
});

// Add our two pilot icons
const hostId = model.entity.node.create({
    type: 'host',
    pos: { x: 0, y: 0 },
    tags: { label: 'v2 Host', color: '#4caf50' }
});

const routerId = model.entity.node.create({
    type: 'router',
    pos: { x: 0, y: 0 },
    tags: { label: 'v2 Router', color: '#2196f3' }
});

model.entity.layout.addMember(layoutId, hostId);
model.entity.layout.addMember(layoutId, routerId);

// 2. Initialize the Headless Compiler
const compiler = new Compiler(model);

// 3. Compile to SVG
console.log('[ GALLERY ] Compiling icons...');
const svg = compiler.compile();

// 4. Save to file
import fs from 'fs';
fs.writeFileSync('icon_gallery_v2.svg', svg);

console.log('✅ Success: icon_gallery_v2.svg generated.');
