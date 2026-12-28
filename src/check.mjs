import { readFile } from 'node:fs/promises';
import { problems } from './projects.mjs';

const found = problems(await readFile('projects.json', 'utf8'));
for (const { line = 1, message } of found) console.log(`::error file=projects.json,line=${line},title=projects.json::${message}`);
if (found.length) process.exitCode = 1;
else console.log('projects.json is valid');
