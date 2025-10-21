import EventEmitter from "events";

// Create an EventEmitter.
const emitter = new EventEmitter();

// Add a listener for a custom event.
emitter.on('greet', (name)=>{
    console.log(`Hello, ${name}`);
})

// Emit the event and handle the data.
emitter.emit('greet', 'Charlie342!')

// Add multiple listeners and see order of execution.
emitter.on('greet', (name)=>{
    console.log(`${name}, login `);
})
emitter.on('greet', (name)=>{
    console.log(`${name} Logout`);
})

console.log("Emitting multiple events...");
emitter.emit('greet', 'Alpha201')


// Remove a listener and verify it no longer fires.
const elimination = (name: string) => console.log(`Eliminated, ${name}`);
emitter.on(`elimination`, elimination)

emitter.emit('elimination', 'Delta308');    // emitting to check

// Removing listener
emitter.removeListener('elimination', elimination); // or emitter.off

emitter.emit('elimination', 'Delta308'); // can't trigger anymore