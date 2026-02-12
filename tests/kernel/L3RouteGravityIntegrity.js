/*
tests/kernel/L3RouteGravityIntegrity.js
Sovereign Integrity Audit for Route Curve Gravity (Event Horizons).
Responsibility: Verify the tiered precedence of route/node/boundary radii.
*/
import L2Compiler from '../../draw/core/L2Compiler.js';
import L3Resolver from '../../shared/kernel/L3Resolver.js';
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

console.log(chalk.blue.bold('◈ STARTING ROUTE GRAVITY INTEGRITY AUDIT'));

const compiler = new L2Compiler({ registry: BlueprintsRegistry });
const resolver = new L3Resolver({ viewport: { w: 1000, h: 1000 } });

audit.test("Default Gravity: Omitted radius matches 21px boundary", () => {
    const model = {
        node: [
            { id: 'n1', name: 'n1', type: 'waypoint' },
            { id: 'n2', name: 'n2', type: 'waypoint' }
        ],
        layout: [{ id: 'l1', members: ['n1', 'n2'], spec: { type: 'stack-h', gap: 100 }, pos: { x: 500, y: 500 } }],
        route: [{ id: 'r1', src: 'n1', dst: 'n2' }]
    };

    const ir = compiler.compile(model);
    const geo = resolver.resolve(model, ir, compiler.substrate);
    const route = geo.routes[0];
    const n1 = geo.nodes.find(n => n.name === 'n1');
    const n2 = geo.nodes.find(n => n.name === 'n2');
    
    console.log(`         n1: (${n1.x}, ${n1.y}), n2: (${n2.x}, ${n2.y})`);
    
    // n1 at 400. Start should be at 400 + 21 = 421.
    if (!route.d.startsWith('M 421 500')) throw new Error(`Default start offset failed. Expected M 421 500, got ${route.d.substring(0, 10)}`);
});

audit.test("Sovereign Gravity: Route radius (50px) override", () => {
    const model = {
        node: [
            { id: 'n1', name: 'n1', type: 'waypoint' },
            { id: 'n2', name: 'n2', type: 'waypoint' }
        ],
        layout: [{ id: 'l1', members: ['n1', 'n2'], spec: { type: 'stack-h', gap: 200 }, pos: { x: 500, y: 500 } }],
        route: [{ id: 'r1', src: 'n1', dst: 'n2', spec: { radius: 50 } }]
    };

    const ir = compiler.compile(model);
    const geo = resolver.resolve(model, ir, compiler.substrate);
    const route = geo.routes[0];
    const n1 = geo.nodes.find(n => n.name === 'n1');
    
    console.log(`         n1: (${n1.x}, ${n1.y})`);
    
    // n1 at 300. Start should be at 300 + 50 = 350.
    if (!route.d.startsWith('M 350 500')) throw new Error(`Route override failed. Expected M 350 500, got ${route.d.substring(0, 10)}`);
});

audit.test("Local Gravity: Node spec.radius (100px) override", () => {
    const model = {
        node: [
            { id: 'n1', name: 'n1', type: 'waypoint', spec: { radius: 100 } },
            { id: 'n2', name: 'n2', type: 'waypoint' }
        ],
        layout: [{ id: 'l1', members: ['n1', 'n2'], spec: { type: 'stack-h', gap: 300 }, pos: { x: 500, y: 500 } }],
        route: [{ id: 'r1', src: 'n1', dst: 'n2' }]
    };

    const ir = compiler.compile(model);
    const geo = resolver.resolve(model, ir, compiler.substrate);
    const route = geo.routes[0];
    const n1 = geo.nodes.find(n => n.name === 'n1');
    
    console.log(`         n1: (${n1.x}, ${n1.y})`);
    
    // n1 at 200. Start should be at 200 + 100 = 300.
    if (!route.d.startsWith('M 300 500')) throw new Error(`Node override failed. Expected M 300 500, got ${route.d.substring(0, 10)}`);
});

console.log(`\nGRAVITY AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
else process.exit(0);
