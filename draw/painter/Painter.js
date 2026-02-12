/*
Painter.js
v7.0: Object-Pure Physical Realizer (L4 Client Substrate).
Responsibility: Object-Oriented state management for the physical mirror.
*/

class Painter {
    constructor(container) {
        console.log('INIT new { PAINTER: OBJECT-PURE }');
        this.containerId = container;
        this.styleTag = null;
        
        // Internal State
        this.registry = new Map(); // Key: Selector, Value: { props }
        this.baseStyles = {}; // Ingested Genesis JSON
        this._trace = []; 

        this.STANDARD_PROPS = [
            'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 
            'stroke-dasharray', 'stroke-linejoin', 'stroke-linecap', 'opacity', 
            'visibility', 'display', 'z-index', 'font-size', 'font-family', 
            'text-anchor', 'dominant-baseline', 'transform', 'rx', 'ry'
        ];

        // Sovereign Protection: Selectors that can NEVER be purged
        this.inalienable = new Set([
            ':root', '.icon', '.link', '.route', '.node', '.zone', '.group', '.cell', '.label', '.waypoint',
            '.anchor-l0', '.anchor-l1', '.anchor-l2', '.anchor-l3', '.status-occupied', '.status-empty'
        ]);
        
        this.initLayers();
    }

    /**
     * PASS 3: Buffer Surgical Update
     */
    upsertStyleRule(selector, props = {}) {
        const existing = this.registry.get(selector) || {};
        this.registry.set(selector, Object.assign(existing, props));
        this._trace.push({ t: Date.now(), a: 'upsert', s: selector });
    }

    removeStyleRule(selector) {
        if (this.inalienable.has(selector)) return;
        this.registry.delete(selector);
    }

    initLayers() {
        if (typeof document === 'undefined') return;
        const svg = document.getElementById(this.containerId);
        if (!svg) return;

        this.styleTag = document.getElementById('prism-styles');
        if (!this.styleTag) {
            this.styleTag = document.createElement('style');
            this.styleTag.id = 'prism-styles';
            document.head.appendChild(this.styleTag);
        }

        const layers = ['defs', 'layouts', 'zones', 'groups', 'links', 'nodes'];
        layers.forEach(id => {
            let el = document.getElementById(id);
            if (!el) {
                const tag = (id === 'defs' ? 'defs' : 'g');
                el = document.createElementNS('http://www.w3.org/2000/svg', tag);
                el.id = id;
                svg.appendChild(el);
            }
        });
    }

    /**
     * PASS 1: Ingest Genesis JSON
     */
    ingestGenesis(styles = {}) {
        this.baseStyles = styles;
    }

    /**
     * PASS 2: Buffer Sovereign Variables (to Document Root)
     */
    upsertVars(vars = {}) {
        const target = document.documentElement;
        if (!target) return;
        Object.entries(vars).forEach(([key, val]) => {
            const cleanKey = key.startsWith('--') ? key : `--${key}`;
            target.style.setProperty(cleanKey, val);
        });
    }

    /**
     * PASS 4: Realization (The Last Mile)
     */
    commit() {
        this.initLayers();
        if (!this.styleTag) return;

        let output = `/* PRISM MANAGED STYLESHEET */\n`;
        
        // 1. Serialize Base Styles
        Object.entries(this.baseStyles).forEach(([selector, props]) => {
            output += this.serializeRule(`.${selector}`, props) + '\n';
        });

        // 2. Serialize Dynamic Registry
        this.registry.forEach((props, selector) => {
            output += this.serializeRule(selector, props) + '\n';
        });

        this.styleTag.textContent = output;
    }

    /**
     * Substrate-Aware Transpiler: JSON -> CSS
     */
    serializeRule(selector, props) {
        const body = Object.entries(props).map(([k, v]) => {
            const finalVal = (typeof v === 'string' && v.startsWith('$')) ? `var(--${v.substring(1)})` : v;
            const key = this.STANDARD_PROPS.includes(k) ? k : `--${k}`;
            return `\t${key}: ${finalVal};`;
        }).join('\n');
        return `${selector} {\n${body}\n}`;
    }

    hydrateTemplates(templates) {
        this.initLayers();
        const defs = document.getElementById('defs');
        if (!defs) return;
        Object.keys(templates).forEach(id => {
            const existing = document.getElementById(id);
            if (existing) existing.parentNode.removeChild(existing);
            const template = templates[id];
            
            const symbol = document.createElementNS('http://www.w3.org/2000/svg', 'symbol');
            symbol.setAttribute('id', id);
            symbol.setAttribute('viewBox', '-50 -50 100 100');

            if (template.atomics) {
                template.atomics.forEach(atomic => {
                    const el = this.renderShape(atomic.kind, Object.assign({ type: atomic.kind }, atomic.config));
                    if (atomic.kind === 'path' && atomic.commands) {
                        const d = atomic.commands.map(cmd => cmd.join(' ')).join(' ');
                        el.setAttribute('d', d);
                    }
                    symbol.appendChild(el);
                });
            }
            defs.appendChild(symbol);
        });
    }

    createIcon(id, spec, groupId) {
		const container = document.getElementById(groupId);
        if (!container) return;

        let group = document.getElementById(id);
        if (!group) {
            group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            group.id = id;
            container.appendChild(group);
        }

        group.setAttribute('transform', `translate(${spec.x}, ${spec.y})`);
        if (spec.class) group.setAttribute('class', spec.class);

        const iconId = `${id}--icon`;
        let icon = document.getElementById(iconId);
        const template = spec.templateId || spec.type;
        if (!icon) {
            icon = this.renderUse(template, { id: iconId, class: 'icon', x: -50, y: -50, width: 100, height: 100 });
            group.appendChild(icon);
        } else {
            icon.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#' + template);
        }

        const labelId = `${id}--label`;
        if (spec.label) {
            let label = document.getElementById(labelId);
            if (!label) {
                label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                label.id = labelId;
                group.appendChild(label);
            }
            label.setAttribute('x', 0);
            label.setAttribute('y', 35);
            label.setAttribute('class', 'label');
            label.textContent = spec.label.text;
        }
		return id;
	}

	createCircle(id, spec, groupId) {
		let group = document.getElementById(groupId);
		group.appendChild(this.renderShape('circle', { "id": id, "class": spec.class, "r": spec.r, "cx": spec.cx, "cy": spec.cy }));
		return id;
	}
	createRect(id, spec, groupId) {
		let group = document.getElementById(groupId);
		group.appendChild(this.renderShape('rect', { "id": id, "class": spec.class, "x": spec.x, "y": spec.y, "width": spec.width, "height": spec.height }));
		return id;
	}
    createLine(id, spec, groupId) {
        let group = document.getElementById(groupId);
        if (!group) return;
        group.appendChild(this.renderShape('line', { "id": id, "class": spec.class, "x1": spec.x1, "y1": spec.y1, "x2": spec.x2, "y2": spec.y2 }));
        return id;
    }
    createPath(id, spec, groupId) {
        let group = document.getElementById(groupId);
        if (!group) {
            group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            group.id = id;
            document.getElementById(groupId).appendChild(group);
        }
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.id = `${id}--path`;
        path.setAttribute('class', spec.class || (spec.styleRefs ? spec.styleRefs.join(' ') : 'route'));
        path.setAttribute('d', spec.d);
        group.appendChild(path);
        return id;
    }

	renderShape(type, a) {
		let element = document.createElementNS('http://www.w3.org/2000/svg', type);
		return this.assignAttr(element, a);
	}
	renderUse(type, a) {
		let element = document.createElementNS('http://www.w3.org/2000/svg', 'use');
		element.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#' + type);
		return this.assignAttr(element, a);
	}
	assignAttr(o, a) {
		for(let key in a) {
            if (key === 'type' || key === 'templateId' || key === 'styleRefs') continue; 
            if (a[key] === undefined || a[key] === null) continue;
            if (key === 'text') o.textContent = a[key];
            else o.setAttribute(key, a[key]);
		}
		return o;
	}
}

const createInstance = function(container) { return new Painter(container); };
export default createInstance;
