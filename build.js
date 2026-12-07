// Concatenate engine.js + hook_shots.js -> film.js (what film.html loads)
const fs = require('fs');
const path = require('path');
const root = __dirname;
const engine = fs.readFileSync(path.join(root, 'engine.js'), 'utf8').replace(/\s*$/, '');
const shots = fs.readFileSync(path.join(root, 'hook_shots.js'), 'utf8');
fs.writeFileSync(path.join(root, 'film.js'), engine + '\n\n' + shots);
console.log('film.js', (engine.length + shots.length) / 1024 | 0, 'KB');
