/*
tests/kernel/L3StyleSovereignty.js
Sovereign Integrity Audit for Visual Identity Isolation.
Responsibility: Verify that distinct L1 styles generate unique L3 classes (Anti-Bleeding).
*/
import L2Compiler from '../../draw/core/L2Compiler.js';
import L3Stylist from '../../shared/kernel/L3Stylist.js';
import BlueprintsRegistry from '../../draw/registry/BlueprintsRegistry.js';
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

console.log(chalk.blue.bold('◈ STARTING STYLE SOVEREIGNTY AUDIT'));

audit.test("Anti-Bleeding: Identical Props, Unique IDs", () => {
    const mockModel = {
        node: [
            { id: 'n1', type: 'waypoint', styles: ['style-a'] },
            { id: 'n2', type: 'waypoint', styles: ['style-b'] }
        ],
        style: [
            { id: 'style-a', spec: { props: { "opacity": 0.5 } } },
            { id: 'style-b', spec: { props: { "opacity": 0.5 } } }
        ]
    };

    const compiler = new L2Compiler({ registry: BlueprintsRegistry });
    const ir = compiler.compile(mockModel);
    
    const stylist = new L3Stylist();
    const geometry = { nodes: [{ id: 'n1', type: 'waypoint' }, { id: 'n2', type: 'waypoint' }] };
    const res = stylist.resolve(mockModel, ir, geometry, { vars: {}, styles: {} });

    const style1 = geometry.nodes[0].styleRefs[geometry.nodes[0].styleRefs.length - 1];
    const style2 = geometry.nodes[1].styleRefs[geometry.nodes[1].styleRefs.length - 1];

    if (style1 === style2) {
        throw new Error(`Style Bleeding detected: Both nodes sharing class ${style1}`);
    }
});

console.log(`\nSTYLE AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
else process.exit(0);
