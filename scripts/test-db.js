const db = require('../config/db');

// Wait to allow connect callback to print
setTimeout(() => {
    console.log('Done waiting');
    // end connection gracefully if connected
    if (db && db.end) db.end();
}, 2000);
