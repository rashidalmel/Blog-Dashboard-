const fs = require('fs');
const path = require('path');
const file = path.resolve('Client','src','app','components','register','register.component.html');
const text = fs.readFileSync(file,'utf8');
const lines = text.split(/\r?\n/);
const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
// include common SVG void-like tags
const svgVoid = new Set(['path','circle','line','rect','polyline','polygon','stop']);
const isVoid = (tag) => voidTags.has(tag) || svgVoid.has(tag);
const tagRegex = /<\/?([a-zA-Z0-9-]+)([^>]*)>/g;
let stack = [];
for (let i=0;i<lines.length;i++){
  const line = lines[i];
  let m;
  while((m = tagRegex.exec(line)) !== null){
    const full = m[0];
    const name = m[1];
    const closing = full.startsWith('</');
    const selfClose = full.endsWith('/>') || /<[^>]+\/>$/.test(full);
    if (selfClose || isVoid(name.toLowerCase())) continue;
    if (!closing){
      stack.push({name, line: i+1});
    } else {
      // pop until matching tag found
      if (stack.length===0){
        console.log(`Unexpected closing tag </${name}> at line ${i+1}`);
        continue;
      }
      const last = stack[stack.length-1];
      if (last.name.toLowerCase() === name.toLowerCase()){
        stack.pop();
      } else {
        // search backwards
        let foundIndex = -1;
        for (let j=stack.length-1;j>=0;j--){
          if (stack[j].name.toLowerCase() === name.toLowerCase()){ foundIndex = j; break; }
        }
        if (foundIndex === -1){
          console.log(`Unexpected closing tag </${name}> at line ${i+1} (no open tag)`);
        } else {
          console.log(`Implied end: closing </${name}> at line ${i+1} closes open tag from line ${stack[foundIndex].line} (implied end)`);
          stack.splice(foundIndex,1);
        }
      }
    }
  }
}
if (stack.length>0){
  console.log('\nUnclosed tags:');
  stack.forEach(s=>console.log(`${s.name} opened at line ${s.line}`));
} else console.log('\nAll tags balanced (by heuristic)');
