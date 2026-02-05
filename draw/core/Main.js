import engFactory from './Engineer.js';
import networkFactory from '../../sync/network/NetworkManager.js';
import directorFactory from './Director.js';

/*
MAIN: The L2-Mirror Bootloader
Responsibility: 
1. Initialize the L2-compliant Engineer and Director.
2. Bind the L2 Network Stream.
3. Initiate the bootstrap sequence.
*/

const network = networkFactory('ws://localhost:8081');
const draw = engFactory();
const director = directorFactory(draw, network);

// Bind Network Stream (L2-Only)
network.subscribe((message) => {
    director.handleRemote(message);
});

// Start System
director.bootstrap();
