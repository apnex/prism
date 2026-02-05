/*
Context.js - L2 EDITION
Responsibility: Tracking L3 DOM elements and their relationship to the L2 Model.
*/
import l2Model from './L2Model.js';

class Context {
    constructor(doc) {
        console.log('INIT new { CONTEXT: L2-AWARE }');
        this.document = doc;
        this.current = {
            node: null,
            zone: null,
            link: null
        };
    }

    mouseover(event) {
        const id = event.target.id;
        if (l2Model.state.nodes[id]) this.current.node = id;
        if (l2Model.state.zones[id]) this.current.zone = id;
        if (l2Model.state.links[id]) this.current.link = id;
        return this;
    }

    mouseout(event) {
        const id = event.target.id;
        if (this.current.node === id) this.current.node = null;
        if (this.current.zone === id) this.current.zone = null;
        if (this.current.link === id) this.current.link = null;
        return this;
    }

    activeNodes() {
        const id = this.current.node;
        if (id && l2Model.state.nodes[id]) {
            const node = l2Model.state.nodes[id];
            return [{
                id,
                type: node.type,
                setClass: (cls) => {
                    const el = document.getElementById(id);
                    if (el) el.setAttribute('class', cls);
                }
            }];
        }
        return [];
    }

    activeZones() {
        const id = this.current.zone;
        if (id && l2Model.state.zones[id]) {
            return [{
                id,
                setClass: (cls) => {
                    const el = document.getElementById(id);
                    if (el) el.setAttribute('class', cls);
                }
            }];
        }
        return [];
    }

    updateNodes() { return this.activeNodes(); }
    updateZones() { return this.activeZones(); }
}

const createInstance = (doc) => new Context(doc);
export default createInstance;
