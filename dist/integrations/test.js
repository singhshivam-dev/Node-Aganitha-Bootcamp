"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const retries_1 = require("./retries");
async function testRetries() {
    try {
        const data = await (0, retries_1.fetchJsonWithRetry)('https://httpstat.us/503'); // simulate 503
        console.log('Data received:', data);
    }
    catch (err) {
        console.error('Final error after retries:', err.message);
    }
}
testRetries();
//# sourceMappingURL=test.js.map