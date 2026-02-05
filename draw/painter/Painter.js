/*
Painter provides a low-level API for rendering raw SVG elements to the DOM
Does not maintain separate state, it instead directly queries and translates to/from the DOM
Has no knowledge of Model or Grid
Uses raw pixel coordinate space
Supports <use>, <rect>, <line>, <path>
*/

// main class
class Painter {
	constructor(container) {
		console.log('INIT new { PAINTER }');
		let root = document.getElementById(container);
		let screen = root.getBoundingClientRect();
		console.log('[ PAINTER ]: container [ ' + container + ' ] screen { ' + screen.width + ':' + screen.height + ' }');
		
		this.sheet = null;
		this.initStyleSheet();
	}

	initStyleSheet() {
		if (typeof document !== 'undefined') {
			let style = document.getElementById('theme-styles');
			if (!style) {
				style = document.createElement('style');
				style.id = 'theme-styles';
				document.head.appendChild(style);
			}
			this.sheet = style.sheet;
		}
	}

	get(id) {
		// returns the normalised JSON definition of element
	}
	getElement(id) {
		let element = document.getElementById(id);
		return element;
	}
	createLine(id, spec, groupId) {
		console.log('[ PAINTER ]: line.create[ ' + id + ' ]: SRC[ ' + spec.x1 + ':' + spec.y1 + ' ] DST[ ' + spec.x2 + ':' + spec.y2 + ' ]');
		let group = document.getElementById(groupId);
		group.appendChild(this.renderShape('line', {
			"id"		: id,
			"class"		: spec.class,
			"x1"		: spec.x1,
			"y1"		: spec.y1,
			"x2"		: spec.x2,
			"y2"		: spec.y2,
            "pathLength" : spec.pathLength,
            "stroke-dasharray" : spec['stroke-dasharray'],
            "stroke-dashoffset" : spec['stroke-dashoffset'],
			"style"     : spec.style
		}));
		return id;
	}
    createPath(id, spec, groupId) {
        console.log('[ PAINTER ]: path.create[ ' + id + ' ]');
        let group = document.getElementById(groupId);
        group.appendChild(this.renderShape('path', {
            "id"    : id,
            "class" : spec.class,
            "d"     : spec.d,
            "pathLength" : spec.pathLength,
            "stroke-dasharray" : spec['stroke-dasharray'],
            "stroke-dashoffset" : spec['stroke-dashoffset'],
            "style" : spec.style
        }));
        return id;
    }
	updateLine(id, spec) {
		return this.update(id, spec);
	}
	deleteLine(id) {
		console.log('[ PAINTER ]: line.delete[ ' + id + ' ]');
		return this.delete(id);
	}
	createRect(id, spec, groupId) {
		console.log('[ PAINTER ]: rect.create[ ' + id + ' ] POS[ ' + spec.x + ':' + spec.y + ' ] WIDTH[ ' + spec.width + ' ] HEIGHT[ ' + spec.height + ' ]');
		let group = document.getElementById(groupId);
		group.appendChild(this.renderShape('rect', {
			"id"		: id,
			"class"		: spec.class,
			"x"		: spec.x,
			"y"		: spec.y,
			"width"		: spec.width,
			"height"	: spec.height,
			"style"     : spec.style
		}));
		return id;
	}
	updateRect(id, spec) {
		return this.update(id, spec);
	}
	deleteRect(id) {
		console.log('[ PAINTER ]: rect.delete[ ' + id + ' ]');
		return this.delete(id);
	}
	update(id, spec) {
		let element = document.getElementById(id);
		if(element) {
			this.assignAttr(element, spec);
			return id;
		}
	}
	delete(id) {
		let element = document.getElementById(id);
		if(element) {
			let parent = element.parentNode;
			if(parent) {
				parent.removeChild(element);
				return id;
			}
		}
	}
	createIcon(id, spec, groupId) {
		console.log('[ PAINTER ]: icon.create[ ' + id + ' ] POS[ ' + spec.x + ':' + spec.y + ' ]');
		let group = document.getElementById(groupId);
		group.appendChild(this.renderUse(spec.templateId || spec.type, {
			"id"	: id,
			"class"	: spec.class,
			"x"	: spec.x,
			"y"	: spec.y,
			"style" : spec.style
		}));
		return id;
	}
	updateIcon(id, spec) {
		return this.update(id, spec);
	}
	deleteIcon(id) {
		console.log('[ PAINTER ]: icon.delete[ ' + id + ' ]');
		return this.delete(id);
	}
	createCircle(id, spec, groupId) {
		//console.log('[ PAINTER ]: circle.create[ ' + id + ' ] POS[ ' + spec.cx + ':' + spec.cy + ' ] RADIUS[ ' + spec.r + ' ]');
		let group = document.getElementById(groupId);
		if(!id) {
			id = 'missing';
		}
		group.appendChild(this.renderShape('circle', {
			"id"	: id,
			"class"	: spec.class,
			"r"	: spec.r,
			"cx"	: spec.cx,
			"cy"	: spec.cy,
			"style" : spec.style
		}));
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
	assignAttr(o, a, ns = null) {
		for(let key in a) {
            if (key === 'type' || key === 'templateId') continue; 
			if (key === 'style' && typeof a[key] === 'object' && a[key] !== null) {
                // Serialize style object to string for maximum cross-browser compatibility with <use>
                let styleStr = '';
                for (let prop in a[key]) {
                    const val = a[key][prop];
                    if (val !== '' && val !== null) {
                        styleStr += `${prop}:${val};`;
                    }
                }
                if (styleStr !== '') {
                    o.setAttribute('style', styleStr);
                } else {
                    o.removeAttribute('style');
                }
			} else if (key === 'text') {
                o.textContent = a[key];
            } else {
				o.setAttribute(key, a[key])
			}
		}
		return o;
	}
	hydrateRegistry(defsXml) {
		console.log('[ PAINTER ]: Hydrating Visual Registry...');
		const defs = document.getElementById('defs');
		if (defs) {
            if (!defsXml || defsXml === '') {
                console.log('[ PAINTER ]: Registry XML empty. Skipping clear.');
                return true;
            }
			const parser = new DOMParser();
			const doc = parser.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${defsXml}</svg>`, 'image/svg+xml');
			const nodes = doc.documentElement.childNodes;
			defs.innerHTML = ''; 
			for (const node of Array.from(nodes)) {
				defs.appendChild(document.importNode(node, true));
			}
			return true;
		}
		return false;
	}
    
    hydrateTemplates(templates) {
        console.log('[ PAINTER ]: Hydrating L2 Templates...', Object.keys(templates));
        const defs = document.getElementById('defs');
        if (!defs) {
            console.error('[ PAINTER ]: Defs element not found!');
            return;
        }

        Object.keys(templates).forEach(id => {
            // Remove existing template to ensure update
            const existing = document.getElementById(id);
            if (existing) {
                existing.parentNode.removeChild(existing);
            }
            
            console.log(`[ PAINTER ]: Creating Template: ${id}`);
            const template = templates[id];
            const scale = template.scale || 1.0;
            const rootGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            rootGroup.setAttribute('id', id);

            // 1. Unscaled Boundary (Render First)
            const outlineData = template.atomics.find(a => a.id === 'outline');
            if (outlineData) {
                const outlineEl = this.renderShape(outlineData.kind, Object.assign({ type: outlineData.kind }, outlineData.config));
                rootGroup.appendChild(outlineEl);
            }

            // 2. Scaled Inner Group (Render on Top)
            const innerGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            innerGroup.setAttribute('transform', `scale(${scale})`);

            if (template.atomics) {
                template.atomics.forEach(atomic => {
                    if (atomic.id === 'outline') return; 
                    const kind = atomic.kind;
                    const shape = Object.assign({ type: kind }, atomic.config);
                    if (atomic.d) shape.d = atomic.d;
                    const el = this.renderShape(kind, shape);
                    innerGroup.appendChild(el);
                });
            }
            rootGroup.appendChild(innerGroup);

            defs.appendChild(rootGroup);
        });
        console.log('[ PAINTER ]: Defs content count:', defs.childNodes.length);
    }

	hydrateStyles(css) {
		console.log('[ PAINTER ]: Hydrating Visual Styles via CSSOM...');
		if (!this.sheet) this.initStyleSheet();
		
		// Clear existing rules
		while(this.sheet.cssRules.length > 0) {
			this.sheet.deleteRule(0);
		}

		// Inject rules
        // We use a more robust block-aware split or just set textContent for complex blobs
        // CSSOM insertRule is strict; for multi-line @keyframes, we need careful handling.
        // For architectural purity and speed, we will set textContent directly if 
        // the string contains @keyframes, as they are "Group Rules" in CSSOM terms.
        
        if (css.includes('@keyframes')) {
            this.sheet.ownerNode.textContent = css;
        } else {
            const rules = css.split('}').map(r => r.trim()).filter(r => r.length > 0);
            rules.forEach(rule => {
                try {
                    this.sheet.insertRule(rule + '}', this.sheet.cssRules.length);
                } catch (e) {
                    console.warn('[ PAINTER ] Failed to insert CSS rule:', rule, e.message);
                }
            });
        }
	}
}

// create instance
const createInstance = function(container) {
	const instance = new Painter(container);
	instance.rect = {
		center: (id, pos) => {
			let element = document.getElementById(id);
			if(element) {
				instance.assignAttr(element, {
					"x": pos.x - (element.getAttribute("width") / 2),
					"y": pos.y - (element.getAttribute("height") / 2)
				})
				return id;
			}
		}
	};
	return instance;
};

// export
export default createInstance;
