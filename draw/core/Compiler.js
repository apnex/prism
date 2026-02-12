/*
Compiler.js
Headless Physical Realizer for PRISM.
Responsibility: Transform L3 Spatial IR into L4 Physical SVG.
v6.5: Logic-De-Coupling (Substrate-Blind Data Injection).
*/

import { GenesisVars, GenesisStyles, BaseAnimations } from '../registry/Constants.js';
import BlueprintsRegistry from '../registry/BlueprintsRegistry.js';
import L2Compiler from './L2Compiler.js';
import L3Kernel from '../shared/kernel/L3Kernel.js';
import L3Integrity from '../shared/kernel/L3Integrity.js';
import L3Analyzer from '../shared/kernel/L3Analyzer.js';

class Compiler {
    constructor(model) {
        this.model = model;
        this.l3analyzer = new L3Analyzer();
        this.l3kernel = new L3Kernel({
            viewport: { w: 1920, h: 1080 },
            gridScale: 60
        });
        this.l2compiler = new L2Compiler({
            registry: BlueprintsRegistry
        });
        this.registry = BlueprintsRegistry;
        this.svgWidth = 1920;
        this.svgHeight = 1080;

        this.STANDARD_PROPS = [
            'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 
            'stroke-dasharray', 'stroke-linejoin', 'stroke-linecap', 'opacity', 
            'visibility', 'display', 'z-index', 'font-size', 'font-family', 
            'text-anchor', 'dominant-baseline', 'transform', 'rx', 'ry'
        ];
    }

    /**
     * LAYER 1: Semantic (Intent)
     */
    getL1() {
        return this.model.exportModel();
    }

    /**
     * LAYER 2: Symbolic (Atomic Compilation)
     */
    getL2() {
        return this.l2compiler.compile(this.model);
    }

    /**
     * LAYER 3: Spatial (Geometric Realization)
     */
    getL3() {
        const l1 = this.getL1();
        const l2ir = this.getL2();
        // INJECTION: Passing genesis data to the kernel
        return this.l3kernel.resolve(l1, l2ir, { vars: GenesisVars, styles: GenesisStyles });
    }

    /**
     * LAYER 4: Physical (Actual Rendering)
     */
    getL4() {
        const l1 = this.getL1();
        const l2ir = this.getL2();
        const l3 = this.getL3();
        const svg = this.realize(l3, l2ir);
        const hash = L3Integrity.hash(svg);
        return { svg, metadata: { hash } };
    }

    /**
     * LEGACY WRAPPER
     */
    resolve() { return this.getL3(); }
    compile() { return this.getL4().svg; }
    audit() { return this.l3analyzer.audit(this.getL3().geometry); }

    getEntityL4(kind, id) {
        const l4 = this.getL4();
        const svg = l4.svg;
        const regex = new RegExp(`<g id="${id}"[\\s\\S]*?<\\/g>`, 'g');
        const match = svg.match(regex);
        if (!match) return null;
        return { id, kind, xml: match[0] };
    }

    getAllDefs() {
        let fragments = [];
        this.registry.blueprints.forEach(blueprint => {
            fragments.push(`<symbol id="${blueprint.id}" viewBox="-50 -50 100 100">`);
            const atomics = [];
            this.l2compiler.processComponents(blueprint.components, atomics);
            atomics.forEach(atomic => {
                const config = atomic.config || {};
                let attrStr = Object.entries(config)
                    .map(([k, v]) => `${k}="${v}"`)
                    .join(' ');
                if (atomic.kind === 'circle') fragments.push(`\t<circle id="${atomic.id}" ${attrStr} />`);
                else if (atomic.kind === 'rect') fragments.push(`\t<rect id="${atomic.id}" ${attrStr} />`);
                else if (atomic.kind === 'path') {
                    const d = atomic.commands ? atomic.commands.map(cmd => cmd.join(' ')).join(' ') : '';
                    fragments.push(`\t<path id="${atomic.id}" ${attrStr} d="${d}" />`);
                }
                else if (atomic.kind === 'line') fragments.push(`\t<line id="${atomic.id}" ${attrStr} />`);
                else if (atomic.kind === 'ellipse') fragments.push(`\t<ellipse id="${atomic.id}" ${attrStr} />`);
            });
            fragments.push('</symbol>');
        });
        return fragments.join('\n');
    }

    getDefs(l2ir) {
        if (!l2ir || !l2ir.templates) return '';
        let fragments = [];
        Object.values(l2ir.templates).forEach(template => {
            fragments.push(`<symbol id="${template.id}" viewBox="-50 -50 100 100">`);
            template.atomics.forEach(atomic => {
                const config = atomic.config || {};
                let attrStr = Object.entries(config)
                    .map(([k, v]) => `${k}="${v}"`)
                    .join(' ');
                if (atomic.kind === 'circle') fragments.push(`\t<circle id="${atomic.id}" ${attrStr} />`);
                else if (atomic.kind === 'rect') fragments.push(`\t<rect id="${atomic.id}" ${attrStr} />`);
                else if (atomic.kind === 'path') {
                    const d = atomic.commands ? atomic.commands.map(cmd => cmd.join(' ')).join(' ') : '';
                    fragments.push(`\t<path id="${atomic.id}" ${attrStr} d="${d}" />`);
                }
                else if (atomic.kind === 'line') fragments.push(`\t<line id="${atomic.id}" ${attrStr} />`);
                else if (atomic.kind === 'ellipse') fragments.push(`\t<ellipse id="${atomic.id}" ${attrStr} />`);
            });
            fragments.push('</symbol>');
        });
        return fragments.join('\n');
    }

    serializeRule(selector, props) {
        const body = Object.entries(props).map(([k, v]) => {
            const finalVal = (typeof v === 'string' && v.startsWith('$')) ? `var(--${v.substring(1)})` : v;
            const key = this.STANDARD_PROPS.includes(k) ? k : `--${k}`;
            return `\t${key}: ${finalVal};`;
        }).join('\n');
        return `${selector} {\n${body}\n}`;
    }

    realize(l3, l2ir) {
        console.log('[ COMPILER ] Realizing L3 -> L4 Visual Substrate...');
        const { geometry, styles, vars } = l3;
        let fragments = [];

        fragments.push(`<svg id="container" xmlns="http://www.w3.org/2000/svg" width="${this.svgWidth}" height="${this.svgHeight}" viewBox="0 0 ${this.svgWidth} ${this.svgHeight}" xmlns:xlink="http://www.w3.org/1999/xlink">`);
        fragments.push('<style id="style-global">');
        fragments.push(':root {');
        Object.entries(vars).forEach(([key, val]) => {
            fragments.push(`\t--${key}: ${val};`);
        });
        fragments.push('}');
        Object.entries(styles).forEach(([id, props]) => {
            fragments.push(this.serializeRule(`.${id}`, props));
        });
        fragments.push('</style>');

        fragments.push('<defs id="defs">');
        fragments.push(this.getDefs(l2ir));
        fragments.push('</defs>');

        fragments.push('<rect id="canvas" width="100%" height="100%" fill="var(--background)" />');

        fragments.push('<g id="layouts">');
        if (geometry.cells) {
            geometry.cells.forEach(c => {
                const classStr = (c.styleRefs || []).join(' ');
                fragments.push(`<circle id="${c.id}" class="${classStr}" cx="${c.x}" cy="${c.y}" r="5" />`);
            });
        }
        fragments.push('</g>');

        fragments.push('<g id="zones">');
        if (geometry.zones) {
            geometry.zones.forEach(zone => {
                const classStr = (zone.styleRefs || []).join(' ');
                fragments.push(`<rect id="${zone.id}" class="${classStr}" x="${zone.x}" y="${zone.y}" width="${zone.width}" height="${zone.height}" />`);
            });
        }
        fragments.push('</g>');

        fragments.push('<g id="groups">');
        if (geometry.groups) {
            geometry.groups.forEach(g => {
                const classStr = (g.styleRefs || []).join(' ');
                fragments.push(`<rect id="${g.id}" class="${classStr}" x="${g.x}" y="${g.y}" width="${g.width}" height="${g.height}" />`);
            });
        }
        fragments.push('</g>');

        fragments.push('<g id="links">');
        if (geometry.links) {
            geometry.links.forEach(l => {
                const classStr = (l.styleRefs || []).join(' ');
                fragments.push(`<line id="${l.id}" class="${classStr}" x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" />`);
            });
        }
        if (geometry.routes) {
            geometry.routes.forEach(r => {
                const classStr = (r.styleRefs || []).join(' ');
                fragments.push(`<g id="${r.id}">`);
                fragments.push(`<path id="${r.id}--path" class="${classStr}" d="${r.d}" />`);
                fragments.push(`</g>`);
            });
        }
        fragments.push('</g>');

        fragments.push('<g id="nodes">');
        if (geometry.nodes) {
            geometry.nodes.forEach(n => {
                const classStr = (n.styleRefs || []).join(' ');
                fragments.push(`<g id="${n.id}" transform="translate(${n.x}, ${n.y})" class="${classStr}">`);
                fragments.push(`\t<use xlink:href="#${n.templateId}" x="-50" y="-50" width="100" height="100" />`);
                if (n.label) {
                    fragments.push(`<text id="${n.id}-label" x="0" y="35" class="label">${n.label.text}</text>`);
                }
                fragments.push('</g>');
            });
        }
        fragments.push('</g>');

        fragments.push('</svg>');
        return fragments.join('\n');
    }
}

export default Compiler;
