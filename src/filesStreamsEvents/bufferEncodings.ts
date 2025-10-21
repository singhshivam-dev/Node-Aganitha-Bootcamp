// Buffer: A Buffer is a temporary storage area in Node.js used to handle binary data 
// (like files, images, or network packets) directly in memory.

// Encoding: Encoding is the way data (like text) is represented in bytes — 
// for example, `utf8` for readable text or `base64` for safe data transfer.


// Create a Buffer from a string.
const buff = Buffer.from('Hello');
console.log(buff);

// Convert a Buffer back to string.
console.log(buff.toString());

// Show the difference between utf8 and base64 encoding.
const str = 'Hello'
console.log('utf8: ', Buffer.from(str).toString("utf8"));
console.log('base64: ', Buffer.from(str).toString("base64"));

// Allocate a Buffer of 10 bytes and fill with 0xff.
const buff2 = Buffer.alloc(10, 0xff);
console.log(buff2);

// Measure Buffer length in bytes vs string length in characters.
const str1 = 'Check again';
const buff3 = Buffer.from(str1);
console.log('string length: ', str1.length);
console.log('Buffer length: ', buff3.length);


