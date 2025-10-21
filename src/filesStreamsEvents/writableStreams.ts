// send data to files in Node.js using writable streams — 
// including writing text, handling stream flow, closing the stream properly, and writing binary data.

import fs from 'fs';

// Create a write stream for a log file.
const logStream = fs.createWriteStream('src/filesStreamsEvents/app.log', {flags: 'a'}) // 'a' = append mode
console.log("Write Stream for app.log");

// Write multiple lines in a loop
for (let i = 1; i <= 5; i++) {
  logStream.write(`Log entry ${i}\n`);
}

// Handle backpressure with stream.write() return value.
let i = 0;
function writeLogs(){
    let canWrite = true;
    while(i<100 && canWrite){
        i++;
        canWrite = logStream.write(`Extra lIne ${i}\n`)
    }
    if (i < 100) {
        logStream.once('drain', writeLogs); // Drains data, when buffer memory is full
    }else{
        logStream.end('----Log Ended----')
    }
}


// Write binary data to a file with a Buffer.
const bufferData = Buffer.from('binary data', 'utf8')
const binStream = fs.createWriteStream('src/filesStreamsEvents/binary_output.bin')
binStream.write(bufferData);
binStream.end();
binStream.on('finish', ()=>{
    console.log("Binary Data Written Successfully");
    
})

// Ensure the stream is closed with finish event.
logStream.on('finish', ()=>{
    console.log("Data writing completed Stream Closed");
    
})

logStream.end(); // closes the stream