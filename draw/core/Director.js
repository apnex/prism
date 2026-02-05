import ky from '../lib/ky.min.js';
import l2Model from './L2Model.js';
import Resolver from '../shared/Resolver.js';
import Blueprints from '../shared/Blueprints.js';

/*
Director.js - L2 REFLECTOR EDITION
Interactivity: LOCKED
Responsibility: Mirror the Server's Semantic State and Resolve it Locally.
*/

class Director {
    constructor(draw, network) {
        console.log('INIT new { DIRECTOR: L2-MIRROR }');
        this.draw = draw;
        this.network = network;
        this.booted = false;
        
        // The L2 Director enforces the Sovereign Valve
        this.locked = true; 

        this.resolver = new Resolver({
            viewport: { w: window.innerWidth, h: window.innerHeight },
            gridScale: 60
        });

        this.lastL1Frame = null;
    }


    setLock(value) {
        console.log('[ DIRECTOR ] Interactivity Lock: ' + value);
        this.locked = value;
    }

    handleRemote(msg) {
        console.log('[ DIRECTOR ] received remote cmd: ' + msg.cmd);
        switch(msg.cmd) {
            case 'system-lock':
                this.setLock(msg.body.value);
                break;
            case 'tx-audit':
                this.performVisualAudit();
                break;
            case 'rx-l1':
                this.syncModel(msg.body);
                break;
            case 'rx-delta':
                this.handleDelta(msg.body);
                break;
            case 'rx-l2': 
                this.syncL2(msg.body); 
                break;
            case 'delete-l2':
                this.removeL2(msg.body.id);
                break;
            case 'reload-client':
                console.log('[ DIRECTOR ] SERVER MANDATE: Reloading page...');
                window.location.reload();
                break;
            case 'log': 
                console.log('[ SERVER ]: ' + msg.body); 
                break;
        }
    }

    /**
     * Differential Update Handler
     * Applies atomic L1 mutations and triggers targeted L3 updates.
     */
    async handleDelta(delta) {
        const { action, kind, entity } = delta;
        console.log(`[ DIRECTOR ] Processing Delta: ${action} ${kind} ${entity.id}`);

        if (kind === 'style') {
            // Global Style Update
            if (entity.id === 'style-global') {
                console.log('[ DIRECTOR ] Applying Metabolic Style Update...');
                
                // 1. Update CSS Variables from Palette
                if (entity.palette) {
                    const p = entity.palette;
                    const root = document.documentElement;
                    if (p.icon) root.style.setProperty('--icon', p.icon);
                    if (p.background) root.style.setProperty('--fill', p.background);
                    if (p.background) root.style.setProperty('--background', p.background);
                    if (p.link) root.style.setProperty('--link-color', p.link);
                }

                // 2. Hydrate Global CSS and Animations
                this.draw.painter.hydrateStyles(entity.css + (entity.animations || ''));
                
                // Force a re-resolution if palette changed
                if (this.lastL1Frame) {
                    const l2Frame = this.resolver.resolve(this.lastL1Frame);
                    l2Frame.links.forEach(l => this.draw.upsertEntity('links', l));
                    l2Frame.nodes.forEach(n => this.draw.upsertEntity('nodes', n));
                }
            }
            return;
        }

        if (!this.lastL1Frame) return; // Ignore if model not bootstrapped

        // 1. Update Local L1 Frame
        if (action === 'delete') {
            const index = this.lastL1Frame[kind].findIndex(e => e.id === entity.id);
            if (index !== -1) this.lastL1Frame[kind].splice(index, 1);
            this.removeL2(entity.id);
        } else {
            // Action is 'create' or 'update'
            if (!this.lastL1Frame[kind]) this.lastL1Frame[kind] = [];
            const index = this.lastL1Frame[kind].findIndex(e => e.id === entity.id);
            if (index !== -1) {
                this.lastL1Frame[kind][index] = entity;
            } else {
                this.lastL1Frame[kind].push(entity);
            }
        }

        // 2. Resolve and Targeted Realization
        // We re-resolve the whole model to ensure spatial consistency (e.g. layout shifts)
        const l2Frame = this.resolver.resolve(this.lastL1Frame);
        
        // Ensure templates are hydrated for new entities
        if (l2Frame.templates) {
            l2Model.setTemplates(l2Frame.templates);
            this.draw.painter.hydrateTemplates(l2Frame.templates);
        }

        // 3. Selective Realization
        // We always upsert for deltas to ensure in-place updates without flicker
        l2Frame.anchors.forEach(a => this.draw.upsertEntity('anchors', a));
        l2Frame.zones.forEach(z => this.draw.upsertEntity('zones', z));
        l2Frame.groups.forEach(g => this.draw.upsertEntity('groups', g));
        l2Frame.links.forEach(l => this.draw.upsertEntity('links', l));
        l2Frame.nodes.forEach(n => this.draw.upsertEntity('nodes', n));
    }

    /**
     * Local Resolution Pass
     * Transforms L1 Semantic Intent into Local L2 Geometric State.
     */
    async syncModel(l1Frame) {
        console.log('[ DIRECTOR ] Received L1 Model. Resolving Locally...');
        this.lastL1Frame = l1Frame;
        
        // Update resolver config with current viewport
        this.resolver.config.viewport = { w: window.innerWidth, h: window.innerHeight };
        
        const l2Frame = this.resolver.resolve(l1Frame);
        await this.syncL2(l2Frame);
    }

    async syncL2(l2Frame) {
        console.log('[ DIRECTOR ] Metabolic Unfurling Initiated...');
        
        // 1. Initial State Wipe
        this.draw.clear();
        l2Model.clear();

        // 2. Hydrate Templates
        if (l2Frame.templates) {
            l2Model.setTemplates(l2Frame.templates);
            this.draw.painter.hydrateTemplates(l2Frame.templates);
        }

        // 3. Selective Realization
        // We always upsert for deltas to ensure in-place updates without flicker
        // The temporal wave is handled via CSS animation-delay in the Resolver.
        l2Frame.anchors.forEach(a => this.draw.upsertEntity('anchors', a));
        l2Frame.zones.forEach(z => this.draw.upsertEntity('zones', z));
        l2Frame.groups.forEach(g => this.draw.upsertEntity('groups', g));
        l2Frame.links.forEach(l => this.draw.upsertEntity('links', l));
        l2Frame.nodes.forEach(n => this.draw.upsertEntity('nodes', n));
        
        console.log('[ DIRECTOR ] Unfurling Wave Triggered.');
    }

    removeL2(id) {
        l2Model.delete(id);
        this.draw.deleteEntity(id);
    }

    async bootstrap() {
        console.log('[ DIRECTOR ] Bootstrapping Visual System...');
        
        // 1. Fetch and Hydrate Theme Registry
        try {
            const theme = await ky.get('http://localhost:4041/api/v1/system/theme').json();
            this.draw.painter.hydrateRegistry(theme.defs);
            this.draw.painter.hydrateStyles(theme.css + (theme.animations || ''));
            console.log('[ DIRECTOR ] Theme Hydrated (Defs + CSS + Animations). Triggering Frame Refresh.');
            this.draw.refresh(); // Force refresh once theme is ready
        } catch (e) {
            console.error('[ DIRECTOR ] Failed to hydrate theme:', e);
        }

        // 2. Start Network Metabolism
        this.network.subscribe((msg) => {
            if (msg.cmd === 'rx-l1' || msg.cmd === 'rx-l2') {
                this.sendTelemetry(); 
            }
        });
        this.network.init();

        // 3. Bind Resize Observer
        window.addEventListener('resize', () => {
            console.log('[ DIRECTOR ] Viewport Resize Detected. Re-resolving...');
            this.sendTelemetry();
            if (this.lastL1Frame) {
                this.syncModel(this.lastL1Frame);
            }
        });
    }

    sendTelemetry() {
        this.network.send('telemetry', {
            viewport: { w: window.innerWidth, h: window.innerHeight }
        });
    }

    async performVisualAudit() {
        console.log('[ DIRECTOR ] Performing Visual Self-Audit...');
        const report = {
            timestamp: new Date().toISOString(),
            viewport: { w: window.innerWidth, h: window.innerHeight },
            entities: [],
            templates: {}
        };

        // Audit the Templates in <defs>
        const defs = document.getElementById('defs');
        if (defs) {
            report.templates.raw = defs.innerHTML;
        }

        const nodes = document.querySelectorAll('#nodes use, #nodes g');
        nodes.forEach(el => {
            const style = window.getComputedStyle(el);
            const entityData = {
                id: el.id,
                class: el.getAttribute('class'),
                computed: {
                    fill: style.fill,
                    stroke: style.stroke,
                    'stroke-width': style.strokeWidth
                },
                variables: {
                    '--vil-pulse': style.getPropertyValue('--vil-pulse').trim(),
                    '--icon-color': style.getPropertyValue('--icon-color').trim(),
                    '--fill': style.getPropertyValue('--fill').trim()
                }
            };
            report.entities.push(entityData);
        });

        const links = document.querySelectorAll('#links line');
        links.forEach(el => {
            const style = window.getComputedStyle(el);
            report.entities.push({
                id: el.id,
                type: 'link',
                computed: {
                    stroke: style.stroke,
                    'stroke-width': style.strokeWidth
                },
                variables: {
                    '--link-color': style.getPropertyValue('--link-color').trim()
                }
            });
        });

        // Broadcast to server log via a dedicated log command first to ensure visibility
        this.network.send('log', `AUDIT_START: ${JSON.stringify(report)} :AUDIT_END`);
        this.network.send('rx-audit-report', report);
    }
}

const createInstance = (draw, network) => {
    return new Director(draw, network);
};

export default createInstance;
