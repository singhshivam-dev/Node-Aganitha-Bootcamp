// Readable streams: These are data sources in Node.js that let you read data piece by piece (in chunks)
// instead of loading it all at once — great for large files or network data.

// It don't generate file with createReadStream -- so file need to be made before

import fs from 'fs'
const streamSamplePath = 'src/filesStreamsEvents/streamSample.txt'; // 1.1MB file 

// Create a read stream for a text file.
const readStream = fs.createReadStream(streamSamplePath, 'utf8');
console.log('Read Stream created for', streamSamplePath);
let chunkCount = 0;

// Read data in chunks and log chunk sizes.
// Count how many chunks are emitted for a 1 MB file ---- 18 Chunks (Chunk 18: size = 44625 bytes)
readStream.on('data', (chunk)=> {
    chunkCount++;
    console.log(`Chunk ${chunkCount}: size = ${chunk.length} bytes\n`); // Chunk 1: size = 65536 bytes...
    // console.log(chunk, `\n`); // logs the actual data text, can be done but data is too big
})

// Handle the end event to print “done.”
readStream.on('end', ()=>{
    console.log(`Total chunks emitted: ${chunkCount}`);
    console.log('Done.');
})

// Add error handling for missing file.
readStream.on('error', (err)=>{
    console.error("Error reading file", err.message);
    // if we put a file that doesn't exist there
    // Error reading file ENOENT: no such file or directory, open 'C:\Users\Prateek\Desktop\Aganitha-FullStack-Bootcamp\node\dist\filesStreamsEvents\sreamSample.txt'
})