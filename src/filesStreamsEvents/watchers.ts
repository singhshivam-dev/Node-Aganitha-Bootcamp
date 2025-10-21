// use fs.watch to monitor file changes — detecting modifications, renames, and efficiently managing repeated triggers (debouncing) — useful for live reload or log monitoring systems.

import fs, { rename } from 'fs'
const filePath = 'src/filesStreamsEvents/watch.txt'


// Debounce frequent events into one log.
let debounceTimer: NodeJS.Timeout | null = null;
function debounceLog(message: string, delay = 1000) {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    console.log(message);
    debounceTimer = null;
  }, delay);
}

// create file if not exist
if(!fs.existsSync(filePath)){
    fs.writeFileSync(filePath, 'Testing data\n', 'utf8')
    console.log(`File created to watch: ${filePath}`);
    
}

// Use (fs.watch) to monitor a file for changes.
const fileWatcher = fs.watch(filePath, (eventType, fileName)=>{
    if(!fileName) return;
    
    // Handle rename events separately.
    if(eventType === 'rename'){
        console.log(`File either renamed or deleted: ${fileName}`);
        return;
    }

// Log whenever the file is modified.
debounceLog(`File Modified: ${fileName}`)

})


// Stop watching after 30 seconds.
setTimeout(() => {
    fileWatcher.close();
    console.log(`Stopped watching for changes in file after 30s`);
    
}, 30000);

console.log(`Starting File Watcher: ${filePath}`);
