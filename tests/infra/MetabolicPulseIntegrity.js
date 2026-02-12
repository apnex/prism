/*
tests/infra/MetabolicPulseIntegrity.js
Sovereign Integrity Audit for the Transactional Pulse Ticker.
Responsibility: Verify batching logic, pulse timing, and zero-loss delivery.
v1.1.1: Hardened API & Namespace Alignment.
*/
import HeadlessSovereignPeer from './HeadlessSovereignPeer.js';
import chalk from 'chalk';
import ky from 'ky';

const audit = {
    pass: 0, fail: 0,
    test: async (name, fn) => {
        try { await fn(); console.log(`[ PASS ] ${name}`); audit.pass++; }
        catch (e) { console.error(`[ FAIL ] ${name}: ${e.message}`); audit.fail++; }
    }
};

async function runTest() {
    console.log(chalk.blue.bold('◈ STARTING METABOLIC PULSE INTEGRITY AUDIT'));

    const peer = new HeadlessSovereignPeer('ws://localhost:8081');
    
    try {
        await peer.connect();

        // --- 1. BATCHING INTEGRITY ---
        await audit.test("Transactional Batching (Many Patches -> One Pulse)", async () => {
            peer.history = []; 
            const BATCH_SIZE = 20;
            
            console.log(`         Dispatching ${BATCH_SIZE} L1 entities...`);
            const promises = [];
            for (let i = 0; i < BATCH_SIZE; i++) {
                promises.push(ky.post('http://localhost:4041/api/v1/hosts/local/model/l1/nodes', {
                    json: { kind: 'node', name: `pulse-test-${i}`, type: 'waypoint', tags: { tick: i } }
                }).json());
            }
            await Promise.all(promises);

            await new Promise(res => setTimeout(res, 1000));

            const batchMsgs = peer.history.filter(m => m.cmd === 'rx-batch');
            if (batchMsgs.length === 0) throw new Error("No batch messages received");
            
            const totalEntities = batchMsgs.reduce((acc, m) => acc + m.body.length, 0);
            console.log(`         Total entities received: ${totalEntities}`);
            if (totalEntities < BATCH_SIZE) {
                throw new Error(`Packet Loss detected: Expected ${BATCH_SIZE}, got ${totalEntities}`);
            }
        });

        // --- 2. PULSE CONCURRENCY ---
        await audit.test("Zero-Loss Concurrency (100 Entities Stress)", async () => {
            const STRESS_SIZE = 100;
            console.log(`         Dispatching ${STRESS_SIZE} simultaneous entities into Stress Layout...`);
            
            const nodes = [];
            const members = [];
            for (let i = 0; i < STRESS_SIZE; i++) {
                const name = `stress-node-${i}`;
                nodes.push({ kind: 'node', name, type: 'waypoint' });
                members.push(name);
            }
            
            await ky.patch('http://localhost:4041/api/v1/hosts/local/model/l1', {
                json: [
                    ...nodes,
                    { kind: 'layout', name: 'layout-stress', members, spec: { type: 'grid', columns: 10, gap: 60 } }
                ]
            }).json();

            await new Promise(res => setTimeout(res, 1500));

            const nodesInL3 = peer.kernel.getState().geometry.nodes.filter(n => n.name && n.name.startsWith('stress-node-'));
            console.log(`         Resolved nodes in Mirror: ${nodesInL3.length}`);
            
            if (nodesInL3.length !== STRESS_SIZE) {
                throw new Error(`Symmetry broken under stress! Expected ${STRESS_SIZE}, Mirror has ${nodesInL3.length}`);
            }
        });

    } catch (err) {
        console.error(chalk.red(`✖ PULSE AUDIT FAILED: ${err.message}`));
    } finally {
        peer.disconnect();
        console.log(`\nPULSE AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
        if (audit.fail > 0) process.exit(1);
    }
}

runTest();
