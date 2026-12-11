import { LESSONS } from '../src/lessons/index.ts';
const out = LESSONS.map((l) => `${l.category}|${l.id}|${l.title}|${l.summary}`);
console.log(out.join('\n'));
