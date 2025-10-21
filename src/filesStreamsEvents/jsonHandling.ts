import fs from "fs";
import path from "path";

// creating JSON file
const filePath2 = path.join(__dirname, "data.json");

// json file sample content
const data = {
    name: "NodeJs",
    version: 1.1,
    topics: ["Files", "JSON", "Debugging"]
}

// Write a JSON object to a file.
fs.writeFileSync(filePath2, JSON.stringify(data))

// Handle errors if the JSON is invalid.
function loadJSON(file: string, defaults = {}) {
  try {
    const content = fs.readFileSync(file, "utf-8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading/parsing JSON:", (err as Error).message);
  }
}

// Read the JSON file and parse it.
// Write a helper to safely load JSON with defaults.
const loadedData = loadJSON(filePath2, { name: "Default", version: 0 });
console.log("Loaded JSON:", loadedData);

// Pretty-print JSON with indentation.
console.log("Pretty JSON:\n", JSON.stringify(loadedData, null, 4));

// Handle errors if the JSON is invalid.
// fs.writeFileSync(filePath2, "{ invalid json }");
// const safeData = loadJSON(filePath2, { name: "Fallback" });
// console.log("Safe JSON load:", safeData);