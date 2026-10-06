const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('app.js', 'utf8');

const regex = /getElementById\('([^']+)'\)/g;
let m;
const missing = [];
while ((m = regex.exec(js)) !== null) {
  const id = m[1];
  if (!html.includes(`id="${id}"`)) {
    missing.push(id);
  }
}
console.log('MISSING_IDS:', JSON.stringify(missing));
