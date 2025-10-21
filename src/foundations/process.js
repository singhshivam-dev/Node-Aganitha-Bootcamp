console.log("Process ID:", process.pid);
console.log("Node.js Version:", process.version);

console.log("Command-line arguments:", process.argv);
// Command-line arguments: [
//   'C:\\Program Files\\nodejs\\node.exe',
//   'C:\\Users\\Prateek\\Desktop\\Aganitha-FullStack-Bootcamp\\node\\foundations\\process.js'
// ]

// log current working dir
console.log("Current working directory:", process.cwd())
// Current working directory: C:\Users\Prateek\Desktop\Aganitha-FullStack-Bootcamp\node


console.log("Environment Variables:", process.env); // prints it



console.log("Exiting with code 0");
process.exit(0); // Exiting with code 0
// The code below won't run because process already exited
console.log("Exiting with code 1");
process.exit(1); 
