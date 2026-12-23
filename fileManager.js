const fs = require('fs-extra');
const path = require('path');
const moment = require('moment');

const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');
const ROOT_FOLDERS = ['login_sessions', 'bet_activities', 'network_logs', 'websocket_logs', 'storage_dumps'];

async function ensureDirectories() {
    for (const folder of ROOT_FOLDERS) {
        await fs.ensureDir(path.join(DATA_DIR, folder));
    }
}

ensureDirectories();

function safeSiteName(site) {
    return String(site || 'unknown').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'unknown';
}

async function saveData(data) {
    const { type, site, timestamp } = data;
    const savedMoment = moment(timestamp || new Date());
    const date = savedMoment.format('YYYY-MM-DD');
    const time = savedMoment.format('HH-mm-ss-SSS');
    const safeSite = safeSiteName(site);
    
    let folderPath;
    let fileName;

    // Organize by Type
    switch (type) {
        case 'login_session':
        case 'cookie_change':
            folderPath = path.join(DATA_DIR, 'login_sessions', safeSite, date);
            fileName = `auth_${time}.json`;
            break;
        case 'user_action':
        case 'bet_activity':
            folderPath = path.join(DATA_DIR, 'bet_activities', safeSite, date);
            fileName = `bet_${time}.json`;
            break;
        case 'network_request_raw':
            folderPath = path.join(DATA_DIR, 'network_logs', safeSite, date);
            fileName = `net_${time}.json`;
            break;
        case 'websocket_message':
        case 'websocket_sent':
            folderPath = path.join(DATA_DIR, 'websocket_logs', safeSite, date);
            fileName = `ws_${time}.json`;
            break;
        default:
            folderPath = path.join(DATA_DIR, 'storage_dumps', safeSite, date);
            fileName = `data_${time}.json`;
    }

    await fs.ensureDir(folderPath);
    
    // Handle duplicate filenames
    let filePath = path.join(folderPath, fileName);
    let suffix = 1;
    while (await fs.pathExists(filePath)) {
        const extension = path.extname(fileName);
        const base = path.basename(fileName, extension);
        filePath = path.join(folderPath, `${base}_${suffix}${extension}`);
        suffix += 1;
    }
    
    // Save with large limit support
    await fs.writeJson(filePath, data, { spaces: 2, EOL: '\n' });
    
    return filePath;
}

module.exports = { saveData };