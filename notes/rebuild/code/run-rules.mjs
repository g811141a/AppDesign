// Fachregeln prüfen: in einer leeren Umgebung ohne document, window und localStorage
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { isDeepStrictEqual } from 'node:util';
const [code, cases] = ['rules.js', 'rules.cases.json'].map(f => readFileSync(f, 'utf8'));
const rules = vm.runInNewContext(`${code}\nrules`);
let red = 0;
for (const { rule, args, expect } of JSON.parse(cases)) {
  const got = JSON.parse(JSON.stringify(rules[rule](...args)));
  if (!isDeepStrictEqual(got, expect)) { red++; console.log(`✗ ${rule}(${JSON.stringify(args)}): ${JSON.stringify(got)} statt ${JSON.stringify(expect)}`); }
}
console.log(red ? `${red} rot` : 'Fachregeln: alles in Ordnung'); process.exitCode = red ? 1 : 0;
