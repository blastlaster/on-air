// The installer ships only build.files: every file the app loads must be in that list,
// or the installed app stops at "Cannot find module" (as 0.5.93 did with discord-presence.js).
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const files = require('../package.json').build.files;
const shipped = (rel) => files.some((f) => f === rel || (f.endsWith('/**') && rel.startsWith(f.slice(0, -2))));

test('every local file the app requires or preloads is packaged', () => {
    const todo = [require('../package.json').main || 'main.js'], seen = new Set();
    while (todo.length) {
        const rel = todo.pop();
        if (seen.has(rel)) continue;
        seen.add(rel);
        assert.ok(shipped(rel), rel + ' is loaded by the app but missing from build.files in package.json');
        const src = fs.readFileSync(path.join(root, rel), 'utf8');
        for (const m of src.matchAll(/require\('\.\/([^']+)'\)/g)) todo.push(m[1].endsWith('.js') ? m[1] : m[1] + '.js');
        for (const m of src.matchAll(/path\.join\(__dirname, '([^']+\.js)'\)/g)) todo.push(m[1]);
    }
    assert.ok(seen.has('preload.js') && seen.has('board-preload.js'), 'the preloads were found: ' + [...seen].join(', '));
});
