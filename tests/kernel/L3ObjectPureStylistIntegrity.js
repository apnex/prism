/*
tests/kernel/L3ObjectPureStylistIntegrity.js
Sovereign Integrity Audit for Object-Pure Stylistic Architecture.
Responsibility: Verify the 3-tier cascade (Blueprint -> Class -> style Override).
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
            console.log(`${chalk.green('[ PASS ]')} ${name}`);
            audit.pass++;
        } catch (e) {
            console.error(`${chalk.red('[ FAIL ]')} ${name}: ${e.message}`);
            audit.fail++;
        }
    }
};

console.log(chalk.blue.bold('◈ STARTING OBJECT-PURE STYLIST AUDIT'));

const compiler = new L2Compiler({ registry: BlueprintsRegistry });
const stylist = new L3Stylist();

audit.test("3-Tier Cascade: Blueprint -> Class -> Override", () => {
    const model = {
        node: [
            { 
                id: 'n1', name: 'target-node', type: 'server', 
                tags: { "tier": "gold" },
                styles: ['style-override']
            }
        ],
        class: [
            {
                id: 'class-gold',
                spec: {
                    match: { tags: { "tier": "gold" } },
                    props: { "stroke-width": 8, "opacity": 0.5 }
                }
            }
        ],
        style: [
            {
                id: 'style-override',
                spec: { props: { "opacity": 1.0, "icon-color": "#FF0000" } }
            }
        ]
    };

    const ir = compiler.compile(model);
    const geometry = { nodes: [{ id: 'n1', type: 'server' }] };
    stylist.resolve(model, ir, geometry, { vars: {}, styles: {} });

    const node = geometry.nodes[0];
    const styleId = node.styleRefs.find(r => r.startsWith('l3-style-'));
    const finalProps = stylist.styles[styleId];

    // Tier 1: Blueprint Default (icon-color: $icon) -> overridden by Tier 3
    // Tier 2: Class (stroke-width: 8) -> should be preserved
    // Tier 3: Style Override (opacity: 1.0) -> should override Class (0.5)

    if (finalProps['stroke-width'] !== 8) throw new Error(`Tier 2 (Class) failed: Expected 8, got ${finalProps['stroke-width']}`);
    if (finalProps['opacity'] !== 1.0) throw new Error(`Tier 3 (Override) failed: Expected 1.0, got ${finalProps['opacity']}`);
    if (finalProps['icon-color'] !== '#FF0000') throw new Error(`Tier 3 (Override) failed: Expected #FF0000, got ${finalProps['icon-color']}`);
});

audit.test("Variable Resolution: Agnostic $ref to Root Value", () => {
    const model = {
        node: [{ id: 'n1', type: 'server', styles: ['style-test'] }],
        style: [
            { id: 'style-global', spec: { vars: { "custom-red": "#FF0000" } } },
            { id: 'style-test', spec: { props: { "icon-color": "$custom-red" } } }
        ]
    };

    const ir = compiler.compile(model);
    const geometry = { nodes: [{ id: 'n1', type: 'server' }] };
    const res = stylist.resolve(model, ir, geometry, { vars: {}, styles: {} });

    if (res.vars['custom-red'] !== '#FF0000') throw new Error("Variable promotion failed");
    
    const node = geometry.nodes[0];
    const styleId = node.styleRefs.find(r => r.startsWith('l3-style-'));
    const finalProps = stylist.styles[styleId];

    if (finalProps['icon-color'] !== '$custom-red') throw new Error(`Property ref failed: Expected $custom-red, got ${finalProps['icon-color']}`);
});

console.log(`\nOBJECT-PURE AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
else process.exit(0);
