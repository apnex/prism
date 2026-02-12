/*
L3Kernel.js
The Sovereign Orchestrator of the L3 Visual IR.
Responsibility: Binding Substrate, Resolver, Stylist, and Fabric into a reactive engine.
v1.1.0: Logic-De-Coupling (Substrate-Blind Data Injection).
*/

import L3Substrate from './L3Substrate.js';
import L3Resolver from './L3Resolver.js';
import L3Stylist from './L3Stylist.js';
import L3Fabric from './L3Fabric.js';

class L3Kernel {
    constructor(config = {}) {
        this.substrate = new L3Substrate();
        this.resolver = new L3Resolver(config);
        this.stylist = new L3Stylist();
        this.state = {
            metadata: {
                artifact: 'L3-SOVEREIGN-IR',
                version: '1.1.0'
            },
            vars: {},
            styles: {},
            geometry: {}
        };
    }

    /**
     * Executes the Multi-Pass Metabolism to produce a bit-perfect L3 IR.
     * @param {Object} l1state - The Semantic Intent.
     * @param {Object} l2ir - The Symbolic IR (Graph & Blueprints).
     * @param {Object} genesis - Optional baseline data { vars, styles }
     * @returns {Object} The complete L3 IR Manifest.
     */
    resolve(l1state, l2ir, genesis = {}) {
        // Pass 0: Update Substrate from L2 Graph
        this.updateSubstrate(l2ir);

        // Pass 1: Spatial Settlement (L3.2)
        const geometry = this.resolver.resolve(l1state, l2ir, this.substrate);

        // Pass 2: Visual Styling & Variable Promotion (L3.3)
        // INJECTION: Passing genesis data to the Stylist to maintain de-coupling
        const { vars, styles } = this.stylist.resolve(l1state, l2ir, geometry, genesis);

        // Pass 3: Integrity Fabric (L3.4)
        const ir = {
            metadata: {
                ...this.state.metadata,
                timestamp: new Date().toISOString()
            },
            vars,
            styles,
            geometry
        };

        const hashes = L3Fabric.calculate(ir, this.substrate);
        ir.metadata.hashes = hashes;
        ir.metadata.hash = hashes.root;

        this.state = ir;
        return ir;
    }

    updateSubstrate(l2ir) {
        this.substrate.clear();
        if (!l2ir.graph) return;

        // 1. H-Plane (Structural)
        if (l2ir.graph.h) {
            Object.entries(l2ir.graph.h).forEach(([parent, members]) => {
                members.forEach(member => this.substrate.registerContainment(parent, member));
            });
        }

        // 2. T-Plane (Relational)
        if (l2ir.graph.t) {
            Object.entries(l2ir.graph.t).forEach(([node, paths]) => {
                paths.forEach(path => this.substrate.registerRelation(node, path));
            });
        }

        // 3. S-Plane (Semantic)
        if (l2ir.graph.s) {
            Object.entries(l2ir.graph.s).forEach(([group, members]) => {
                members.forEach(member => this.substrate.registerGroupMembership(group, member));
            });
        }
        
        // 4. Hydrate Zones
        if (l2ir.layouts) {
            Object.values(l2ir.layouts).forEach(layout => {
                if (layout.zones) {
                    layout.zones.forEach(zoneId => {
                        this.substrate.registerZone(layout.id, zoneId);
                    });
                }
            });
        }
    }

    getState() { return this.state; }
    getAudit() { return this.state.metadata.hashes || {}; }
}

export default L3Kernel;
