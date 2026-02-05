/*
Compiler.js
The Headless L3 Backend.
Translates L1 Model state into L2 Geometric State and L3 SVG documents.
Follows the Resolver/Realizer pattern for Multi-Layer API support.
*/

import Theme from '../registry/Theme.js';
import Analyzer from '../geometry/Analyzer.js';
import Resolver from '../shared/Resolver.js';
import L2Compiler from './L2Compiler.js';
import BlueprintsRegistry from '../registry/BlueprintsRegistry.js';
import Animations from '../shared/Animations.js';

class Compiler {
    constructor(model) {
        this.model = model;
        this.analyzer = new Analyzer();
        this.resolver = new Resolver({
            viewport: { w: 1920, h: 1080 },
            gridScale: 60
        });
        this.l2compiler = new L2Compiler({
            registry: BlueprintsRegistry
        });
        this.svgWidth = 1920;
        this.svgHeight = 1080;
    }

    /**
     * PASS 1: RESOLVE (L1 -> L3)
     * Transforms raw model entities into absolute geometric coordinates.
     * @returns {Object} L3 Geometric State
     */
    resolve() {
        const l2ir = this.l2compiler.compile(this.model);
        return this.resolver.resolve(this.model, l2ir);
    }

    audit() {
        const l2 = this.resolve();
        return this.analyzer.audit(l2);
    }

    realize(l2) {
        console.log('[ COMPILER ] Realizing L2 -> L3 Visual Substrate...');
        let fragments = [];

        fragments.push('<g id="grid">');
        l2.anchors.forEach(a => {
            fragments.push(`<circle id="${a.id}" class="anchor anchor-l${a.depth || 0}" cx="${a.x}" cy="${a.y}" r="4" />`);
        });
        fragments.push('</g>');

        fragments.push('<g id="zones">');
        l2.zones.forEach(zone => {
            fragments.push(`<rect id="${zone.id}" class="${zone.class}" x="${zone.x}" y="${zone.y}" width="${zone.width}" height="${zone.height}" />`);
        });
        fragments.push('</g>');

        fragments.push('<g id="groups">');
        l2.groups.forEach(group => {
            fragments.push(`<rect id="${group.id}" class="${group.class}" x="${group.x}" y="${group.y}" width="${group.width}" height="${group.height}" />`);
        });
        fragments.push('</g>');

        fragments.push('<g id="links">');
        l2.links.forEach(link => {
            const styleStr = this.serializeStyle(link.style);
            fragments.push(`<line id="${link.id}" class="${link.class}" x1="${link.x1}" y1="${link.y1}" x2="${link.x2}" y2="${link.y2}" pathLength="${link.pathLength}" stroke-dasharray="${link['stroke-dasharray']}" stroke-dashoffset="${link['stroke-dashoffset']}" ${styleStr ? `style="${styleStr}"` : ''} />`);
        });
        l2.routes.forEach(route => {
            const styleStr = this.serializeStyle(route.style);
            fragments.push(`<path id="${route.id}" class="${route.class}" d="${route.d}" pathLength="${route.pathLength}" stroke-dasharray="${route['stroke-dasharray']}" stroke-dashoffset="${route['stroke-dashoffset']}" ${styleStr ? `style="${styleStr}"` : ''} />`);
        });
        fragments.push('</g>');

        fragments.push('<g id="nodes">');
        l2.nodes.forEach(node => {
            const styleStr = this.serializeStyle(node.style);
            
            // 1. Render the Icon (Always using <use>)
            fragments.push(`<use id="${node.id}" class="${node.class}" xlink:href="#${node.templateId || node.type}" x="${node.x}" y="${node.y}" ${styleStr ? `style="${styleStr}"` : ''} />`);

            // 2. Render the Label (from Resolved IR)
            if (node.label) {
                const l = node.label;
                const lStyle = this.serializeStyle(l.style);
                fragments.push(`<text id="${l.id}" x="${l.x}" y="${l.y}" class="${l.class}" ${lStyle ? `style="${lStyle}"` : ''}>${l.text}</text>`);
            }

            // 3. Render Debug Handles
            if (node.debug) {
                node.debug.forEach(d => {
                    if (d.type === 'handle-pair') {
                        fragments.push(`<circle cx="${d.p1.x}" cy="${d.p1.y}" r="6" class="handle-debug" />`);
                        fragments.push(`<circle cx="${d.p2.x}" cy="${d.p2.y}" r="6" class="handle-debug" />`);
                    }
                });
            }
        });
        fragments.push('</g>');

        return this.wrap(fragments.join('\n'), l2.templates);
    }

    serializeStyle(style) {
        if (!style || typeof style !== 'object') return '';
        return Object.entries(style)
            .filter(([k, v]) => v !== '' && v !== null)
            .map(([k, v]) => `${k}:${v}`)
            .join(';');
    }

    renderShape(shape) {
        const { type, ...attrs } = shape;
        let attrStr = '';
        
        Object.entries(attrs).forEach(([k, v]) => {
            if (k === 'style') {
                let s = '';
                if (typeof v === 'string') s = v;
                else if (typeof v === 'object' && v !== null) {
                    s = Object.entries(v).map(([sk, sv]) => `${sk}:${sv}`).join(';');
                }
                attrStr += ` style="${s}"`;
            } else if (k !== 'text' && k !== 'templateId') {
                attrStr += ` ${k}="${v}"`;
            }
        });
        
        if (type === 'text') {
            return `<text${attrStr}>${shape.text || ''}</text>`;
        }
        return `<${type}${attrStr} />`;
    }

    compile() {
        const l2 = this.resolve();
        return this.realize(l2);
    }

    wrap(content, templates = {}) {
        let templateDefs = '';
        Object.keys(templates).forEach(id => {
            const template = templates[id];
            const scale = template.scale || 1.0;
            templateDefs += `<g id="${id}">`;
            
            // 1. Render the boundary first (unscaled)
            const outline = template.atomics.find(a => a.id === 'outline');
            if (outline) {
                templateDefs += this.renderShape(Object.assign({ type: outline.kind }, outline.config));
            }

            // 2. Render the interior icon scaled on top
            templateDefs += `<g transform="scale(${scale})">`;
            if (template.atomics) {
                template.atomics.forEach(atomic => {
                    if (atomic.id === 'outline') return; 
                    const shape = Object.assign({ type: atomic.kind }, atomic.config);
                    if (atomic.d) {
                        shape.d = atomic.d;
                    }
                    templateDefs += this.renderShape(shape);
                });
            }
            templateDefs += `</g>`;

            templateDefs += `</g>\n`;
        });

        // Get Style Entity from Model
        const styles = this.model.get('style') || [];
        const globalStyle = styles.find(s => s.id === 'style-global') || { css: Theme.css, animations: Theme.animations };
        
        const animationCSS = globalStyle.animations || Object.values(Animations).join('\n');
        const coreCSS = globalStyle.css || Theme.css;

        const svg = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg width="${this.svgWidth}" height="${this.svgHeight}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <style>
        ${coreCSS}
        ${animationCSS}
    </style>
    <rect width="100%" height="100%" fill="${Theme.palette.background}" />
${content}
    <defs>
        ${templateDefs}
        ${Theme.defs}
    </defs>
</svg>`;
        return svg.replace(/\[object Object\]/g, ''); 
    }
}

export default Compiler;
