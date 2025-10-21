// connect streams together and use a Transform stream to modify data on the fly — 
// while learning how streaming improves performance and memory efficiency compared to traditional file methods.

// Pipe a read stream to a write stream.
// This is the simplest form of stream piping — it copies data from one file to another efficiently.


// readFileSync() → Synchronous; blocks execution until the file is fully read.
// writeFileSync() → Synchronous; halts program until all data is written to disk.
// readStream → Asynchronous; reads files chunk-by-chunk without blocking the event loop.
// writeStream → Asynchronous; writes data progressively in chunks as it’s received.
// pipe() → Connects readable and writable streams for smooth, automatic data flow.
// Transform Stream → Processes or modifies data as it passes through (e.g., uppercase).
// Time Measurement → Used to benchmark how long file operations take.
// Memory Comparison → Shows how streaming uses far less memory than reading entire files.


import fs from 'fs';
import { Transform } from 'stream';

const readStream = fs.createReadStream('src/filesStreamsEvents/input.txt')
const writeStream = fs.createWriteStream('src/filesStreamsEvents/output.txt')

readStream.pipe(writeStream);

writeStream.on('finish', ()=>{
    console.log('File Copied Successfully using pipe');
    
})

// Create a transform stream that uppercases text.
// A Transform stream sits between a read and write stream — it modifies the data as it passes through.

// import { Transform } from 'stream';  // already imported above
const upperCaseTransform = new Transform({
    transform(chunk, encoding, callback){
        callback(null, chunk.toString().toUpperCase())
    }
})

// Pipe a file through the transform to another file.
// const readStream2 = fs.createReadStream('src/filesStreamsEvents/input2.txt');
// Used upperReadStream instead
const writeStream2 = fs.createWriteStream('src/filesStreamsEvents/output_upper.txt');
readStream
  .pipe(upperCaseTransform)
  .pipe(writeStream2)
  .on('finish', () => {
    console.log('Transformation complete: TEXT UPPERCASED');
  });


// Measure time taken to copy a large file with streams.
console.time('Time Taken')

const readStream3 = fs.createReadStream('src/filesStreamsEvents/streamSample.txt') // 1.1 MB
const writeStream3 = fs.createWriteStream('src/filesStreamsEvents/copiedLargeFile.txt')

readStream3.pipe(writeStream3).on('finish', ()=>{
    console.timeEnd('Time Taken')
})

// Compare memory usage with readFile vs streaming

// Readfile(Loads entire file at ones)
console.time('readFile');
  fs.readFileSync('src/filesStreamsEvents/streamSample.txt', 'utf8');
  console.timeEnd('readFile');
  console.log('Memory used (readFile):', process.memoryUsage().rss / 1024 / 1024, 'MB');

// Stream-based copy (reads in chunks)
console.time('stream');
const readStream4 = fs.createReadStream('src/filesStreamsEvents/streamSample.txt');
const writeStream4 = fs.createWriteStream('src/filesStreamsEvents/copiedLargeFile2.txt');
readStream4.pipe(writeStream4).on('finish', () => {
  console.timeEnd('stream');

  console.log('Memory used (stream):', process.memoryUsage().rss / 1024 / 1024, 'MB');
});


// if we use both to just Readfile and ReadStream
// readFile: 5.805ms
// Memory used (readFile): 30.3359375 MB
// stream: 0.217ms
// Memory used (stream): 30.35546875 MB

// if we use readfile and both readStream & readWrite
// readFile: 5.598ms
// Memory used (readFile): 30.58984375 MB
// stream: 38.815ms
// Memory used (stream): 33.88671875 MB