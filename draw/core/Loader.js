/*
Loader.js - L2 EDITION
Responsibility: Stubbed for L2-Mirror Mode.
In a Mirror-only state, the Loader has no role as the L2 stream is the authoritative loader.
*/
class Loader {
    constructor(engineer) {
        console.log('INIT new { LOADER: L2-STUB }');
    }

    importDiagram(spec) {
        console.warn('[ LOADER ] Import disabled in L2-Mirror mode.');
    }

    exportModel() {
        console.warn('[ LOADER ] Export disabled in L2-Mirror mode.');
        return {};
    }
}

const createInstance = (engineer) => new Loader(engineer);
export default createInstance;
