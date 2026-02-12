/*
tests/infra/TriPlaneIntegrity.js
Sovereign Integrity Audit for the Multi-Plane Dataplane.
Responsibility: Verify bit-perfect state sync between Server and Headless Peer.
v1.1.2: Hardened API & Namespace Alignment.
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
    console.log(chalk.blue.bold('◈ STARTING INFRA TRIPLANE INTEGRITY AUDIT'));

    const peer = new HeadlessSovereignPeer('ws://localhost:8081');
    
    try {
        await peer.connect();

        // --- 1. DATA PLANE: Bit-Perfect Sync ---
        await audit.test("Isomorphic State Sync (L3 Hash Match)", async () => {
            // A. Get Server Truth
            const res = await ky.get('http://localhost:4041/api/v1/hosts/local/model/l3/hash').json();
            const serverL3 = res.hash;

            // B. Get Peer Mirror
            const peerL3 = peer.kernel.getState().metadata.hash;

            console.log(`         Server L3: ${serverL3} | Peer L3: ${peerL3}`);
            if (serverL3 !== peerL3) {
                const fullServerL3 = await ky.get('http://localhost:4041/api/v1/hosts/local/model/l3').json();
                console.log('         --- DRIFT ANALYSIS ---');
                console.log('         Server Styles:', Object.keys(fullServerL3.styles).length);
                console.log('         Peer Styles:  ', Object.keys(peer.kernel.state.styles).length);
                console.log('         Server Vars:  ', Object.keys(fullServerL3.vars).length);
                console.log('         Peer Vars:    ', Object.keys(peer.kernel.state.vars).length);
                throw new Error("Peer drifted from Server truth during bootstrap");
            }
        });

        // --- 2. DATA PLANE: Metabolic Ripple ---
        await audit.test("Metabolic Ripple Propagation", async () => {
            let syncReceived = false;
            peer.onSync = (type) => { if (type === 'delta' || type === 'batch') syncReceived = true; };

            // Trigger mutation on Server
            // We'll use the 'apply' endpoint (PUT) for convenience
            await ky.put('http://localhost:4041/api/v1/hosts/local/model/l1', {
                json: { kind: 'layout', name: 'hilbert-grid', pos: { anchor: 'center', offset: { x: 55, y: 55 } } }
            }).json();

            // Wait for pulse
            await new Promise(res => setTimeout(res, 1000));

            if (!syncReceived) throw new Error("Peer failed to receive metabolic delta");
            
            const res = await ky.get('http://localhost:4041/api/v1/hosts/local/model/l3/hash').json();
            const serverL3 = res.hash;
            const peerL3 = peer.kernel.getState().metadata.hash;

            if (serverL3 !== peerL3) {
                throw new Error(`Ripple Drift! Server: ${serverL3} | Peer: ${peerL3}`);
            }
        });

        // --- 3. CONTROL PLANE: Identity Restoration ---
        await audit.test("Control Plane: tx-entities Restoration", async () => {
            peer.lastL1 = null; // Purge local state
            peer.send('tx-entities', 'all');

            await new Promise(res => setTimeout(res, 500));
            if (!peer.lastL1) throw new Error("Control plane request failed to restore state");
        });

    } catch (err) {
        console.error(chalk.red(`✖ INFRA AUDIT FAILED: ${err.message}`));
    } finally {
        peer.disconnect();
        console.log(`\nINFRA AUDIT COMPLETE: ${audit.pass} PASSED, ${audit.fail} FAILED`);
        if (audit.fail > 0) process.exit(1);
    }
}

runTest();
