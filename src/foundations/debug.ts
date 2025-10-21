interface User {
  id: number;
  name: string;
}

const users: User[] = [
  { id: 1, name: "Alter" },
  { id: 2, name: "Bound" }
];

console.table(users);

debugger; // debugger

function greet(user?: User): string {
  if (!user) throw new Error("User not found!");
  return `Hello, ${user.name}`;
}

console.log(greet(users[0])); // Hello, Alter
console.log(greet()); // Error: User not found!


// for TS directly
// node --inspect -r ts-node/register src/foundations/debug.ts

// With file converted to JS from TS
// C:\Users\Prateek\Desktop\Aganitha-FullStack-Bootcamp\node>node --inspect dist/foundations/debug.js 
// Debugger listening on ws://127.0.0.1:9229/dc000bf4-709d-4977-b343-661a05acfb00
// For help, see: https://nodejs.org/en/docs/inspector
// ┌─────────┬────┬─────────┐
// │ (index) │ id │ name    │
// ├─────────┼────┼─────────┤
// │ 0       │ 1  │ 'Alter' │
// │ 1       │ 2  │ 'Bound' │
// └─────────┴────┴─────────┘
// Hello, Alter
// C:\Users\Prateek\Desktop\Aganitha-FullStack-Bootcamp\node\dist\foundations\debug.js:10
//         throw new Error("User not found!");
//         ^

// Error: User not found!

