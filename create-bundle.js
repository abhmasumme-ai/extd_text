// create-bundle.js
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

// ফোল্ডার পাথ সেট করা
const dataDir = path.join(__dirname, 'server', 'data');
const output = fs.createWriteStream(path.join(__dirname, 'betting-data-bundle.zip'));
const archive = archiver('zip', {
  zlib: { level: 9 } // সর্বোচ্চ কম্প্রেশন
});

output.on('close', function() {
  console.log(`✅ Bundle created! Size: ${archive.pointer()} total bytes.`);
  console.log('📁 File name: betting-data-bundle.zip');
});

archive.on('error', function(err) {
  throw err;
});

archive.pipe(output);

// ডাটা ফোল্ডারটি জিপ ফাইলে অ্যাড করা
if (fs.existsSync(dataDir)) {
  archive.directory(dataDir, 'data');
  console.log('📦 Adding data folder to bundle...');
} else {
  console.log('❌ Data folder not found. Make sure you have run the server and placed some bets.');
}

archive.finalize();