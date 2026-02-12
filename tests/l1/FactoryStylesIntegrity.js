/*
tests/l1/FactoryStylesIntegrity.js
Sovereign Integrity Audit for L1 Factory Field Preservation.
Responsibility: Verify that entity factories preserve the 'styles' array from L1 intent.
*/
import NodeFactory from '../../model/factories/NodeFactory.js';
import LayoutFactory from '../../model/factories/LayoutFactory.js';
import LinkFactory from '../../model/factories/LinkFactory.js';
import ZoneFactory from '../../model/factories/ZoneFactory.js';
import RouteFactory from '../../model/factories/RouteFactory.js';
import GroupFactory from '../../model/factories/GroupFactory.js';
import chalk from 'chalk';

const audit = {
    pass: 0, fail: 0,
    test: (name, factory, spec) => {
        try {
            const id = factory.create({ ...spec, styles: ['style-fidelity-test'] });
            const entity = factory.state[id];
            if (!entity.styles || !entity.styles.includes('style-fidelity-test')) {
                throw new Error(`${name} failed to preserve 'styles' array`);
            }
            console.log(`${chalk.green('[ PASS ]')} ${name}`);
            audit.pass++;
        } catch (e) {
            console.error(`${chalk.red('[ FAIL ]')} ${name}: ${e.message}`);
            audit.fail++;
        }
    }
};

console.log(chalk.blue.bold('◈ STARTING FACTORY STYLES INTEGRITY AUDIT'));

const trigger = () => {}; // Mock trigger
audit.test("NodeFactory", new NodeFactory({ trigger }), { type: 'host' });
audit.test("LayoutFactory", new LayoutFactory({ trigger }), { members: [] });
audit.test("LinkFactory", new LinkFactory({ trigger }), { src: 'a', dst: 'b' });
audit.test("ZoneFactory", new ZoneFactory({ trigger }), { layout: 'l1', cells: [] });
audit.test("RouteFactory", new RouteFactory({ trigger }), { src: 'a', dst: 'b' });
audit.test("GroupFactory", new GroupFactory({ trigger }), { members: [] });

console.log(`\nFACTORY AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
if (audit.fail > 0) process.exit(1);
else process.exit(0);
