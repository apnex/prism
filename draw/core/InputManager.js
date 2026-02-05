/*
DORMANT: PHASE 2 INFRASTRUCTURE
This component is currently inactive. It is preserved for the future 
Client-Side Interactivity Layer (Phase 2).
*/

/*
InputManager provides a normalized HID (Human Interface Device) sensor layer.
It captures raw DOM/Window events, tracks modifier state, and emits 
normalized Interaction objects to subscribers.
Does not contain application logic or system intent.
*/

class InputManager {
    constructor(container) {
        console.log('INIT new { INPUT_MANAGER }');
        this.container = container;
        this.subscribers = [];
        this.state = {
            keys: {
                shift: false,
                alt: false,
                ctrl: false,
                meta: false
            },
            buttons: new Set()
        };
        this.init();
    }

    /**
     * Subscribe to the normalized interaction stream.
     * @param {Function} callback 
     */
    subscribe(callback) {
        this.subscribers.push(callback);
    }

    /**
     * Broadcast a normalized interaction.
     * @param {Object} interaction 
     */
    emit(interaction) {
        this.subscribers.forEach(cb => cb(interaction));
    }

    /**
     * Calculate coordinates relative to the SVG container.
     * @param {Event} event 
     * @returns {Object} {x, y}
     */
    getRelativePos(event) {
        const rect = this.container.getBoundingClientRect();
        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };
    }

    init() {
        // Pointer Handlers
        const pointerEvents = ['mousedown', 'mousemove', 'mouseup', 'mouseover', 'mouseout'];
        pointerEvents.forEach(type => {
            this.container.addEventListener(type, (e) => this.handlePointer(e, type));
        });

        // Suppress Context Menu
        window.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            return false;
        });

        // Key Handlers
        window.addEventListener('keydown', (e) => this.handleKey(e, 'keydown'));
        window.addEventListener('keyup', (e) => this.handleKey(e, 'keyup'));
    }

    handlePointer(event, type) {
        // Update button state
        if (type === 'mousedown') this.state.buttons.add(event.button);
        if (type === 'mouseup') this.state.buttons.delete(event.button);

        this.emit({
            type: type,
            pos: this.getRelativePos(event),
            button: event.button,
            keys: { ...this.state.keys },
            target: event.target,
            raw: event
        });
    }

    handleKey(event, type) {
        const isDown = (type === 'keydown');
        
        // Update persistent modifier state
        if (event.key === 'Shift') this.state.keys.shift = isDown;
        if (event.key === 'Alt') this.state.keys.alt = isDown;
        if (event.key === 'Control') this.state.keys.ctrl = isDown;
        if (event.key === 'Meta') this.state.keys.meta = isDown;

        this.emit({
            type: type,
            key: event.key,
            pos: null, // Keys are global, but could be paired with last known mouse pos if needed
            keys: { ...this.state.keys },
            raw: event
        });
    }
}

const createInstance = (container) => {
    return new InputManager(container);
};

export default createInstance;
