const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const classes = new Set();
const regex = /class=["']([^"']+)["']/g;
let match;
while ((match = regex.exec(html)) !== null) {
  match[1].split(/\s+/).forEach(c => c && classes.add(c));
}
console.log('Total unique classes:', classes.size);
fs.writeFileSync('scratch_classes.json', JSON.stringify([...classes].sort(), null, 2));
console.log('Saved scratch_classes.json');
