/*
tests/kernel/L3StylistIntegrity.js
Sovereign Integrity Audit for Layer 3.3
Responsibility: Verify style resolution, variable promotion, and cascade priority.
*/
import L3Stylist from '../../shared/kernel/L3Stylist.js';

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

console.log('◈ STARTING L3 STYLIST INTEGRITY AUDIT');

const stylist = new L3Stylist();

audit.test("Foundation Injection (Base Identity)", () => {
    const geo = { nodes: [{ id: 'n1' }] };
    stylist.resolve({ node: [{ id: 'n1' }] }, { nodes: {} }, geo, { vars: {}, styles: {} });
    if (!geo.nodes[0].styleRefs.includes('node')) throw new Error("Base class 'node' not injected");
});

audit.test("Style Cascade Priority (Order)", () => {
    const geo = { nodes: [{ id: 'n1' }] };
    const l1 = { 
        style: [{ id: 'blue-print', spec: { props: { fill: 'blue' } } }],
        node: [{ id: 'n1', styles: ['blue-print'], style: { fill: 'red' } }] 
    };
    stylist.resolve(l1, { nodes: {} }, geo, { vars: {}, styles: {} });
    const refs = geo.nodes[0].styleRefs;
    // Expected order: [node, blue-print, l3-style-...]
    if (refs[0] !== 'node') throw new Error(`Incorrect cascade start: ${refs[0]}`);
    if (refs[1] !== 'blue-print') throw new Error(`Blueprint must precede override: ${refs[1]}`);
    if (!refs[refs.length-1].startsWith('l3-style-')) throw new Error("Ad-hoc override must have final priority");
});

audit.test("Property Normalization (Substrate Blind)", () => {
    const geo = { nodes: [{ id: 'n1' }] };
    const l1 = { node: [{ id: 'n1', props: { '--web-color': '#000' } }] };
    const res = stylist.resolve(l1, { nodes: {} }, geo, { vars: {}, styles: {} });
    const styleId = geo.nodes[0].styleRefs.find(r => r.startsWith('l3-style-'));
    if (!res.styles[styleId]['web-color']) throw new Error("Prefix stripping failed");
    if (res.styles[styleId]['--web-color']) throw new Error("Legacy prefix still exists");
});

audit.test("Global Var Promotion ($ syntax)", () => {
    const l1 = { style: [{ id: 'style-global', spec: { props: { '--bg': '#101010' } } }] };
    const res = stylist.resolve(l1, { nodes: {} }, { nodes: [] }, { vars: {}, styles: {} });
    if (res.vars['bg'] !== '#101010') throw new Error("Global variable promotion failed");
});

audit.test("Tag-to-Var Promotion", () => {
    const l1 = { node: [{ id: 'n1', tags: { status: 'active' } }] };
    const res = stylist.resolve(l1, { nodes: {} }, { nodes: [{id: 'n1'}] }, { vars: {}, styles: {} });
    if (res.vars['status-active'] !== 'active') throw new Error("Tag-driven variable promotion failed");
});

console.log(`\nSTYLIST AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
