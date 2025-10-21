import fs from 'fs';
import path from 'path';


// Create a file and write “Hello, Node.js” into it.
const filePath = path.join(__dirname, "hello.txt")

fs.writeFileSync(filePath, "Hello, Node.js\n")

// Append a line to same file
fs.appendFileSync(filePath, "Appending next line\n")

// Read the file contents back and print them.
// const readfile = fs.readFileSync(filePath, "utf-8");
// console.log("File path:\n", readfile);

// Read the file contents back and print them.
// Check if a file exists before reading.
if (fs.existsSync(filePath)) {
  const readfile = fs.readFileSync(filePath, "utf-8");
  console.log("File contents:\n", readfile);
} else {
  console.log("File does not exist!");
}

// Delete the file with fs.unlink.
fs.unlinkSync(filePath);
console.log("File Deleted...");
