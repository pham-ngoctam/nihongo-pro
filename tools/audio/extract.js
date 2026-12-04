const fs=require('fs'),vm=require('vm'),path=require('path');
const R=require('path').resolve(__dirname,'../..');
const html=fs.readFileSync(R+'/index.html','utf8');
const files=[...html.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]).filter(f=>!/^(https?:|vendor)/.test(f)&&!/^(app|features|eju|ocr|config)\.js$/.test(f));
const ctx={window:{},console};ctx.window.window=ctx.window;vm.createContext(ctx);
for(const f of files){try{vm.runInContext(fs.readFileSync(R+'/'+f,'utf8').replace(/^window\./gm,'window.'),ctx,{filename:f});}catch(e){console.error('ERR',f,e.message);}}
const isM=w=>/^(男|父|息子|兄|弟|夫|店長男)/.test(w), isF=w=>/^(女|母|娘|姉|妹|妻)/.test(w);
const g=w=>isM(w)?'m':isF(w)?'f':'n';
const out=new Map(), spk={};
const add=(gg,t)=>{t=String(t);out.set(gg+'|'+t,[gg,t]);};
const seen=new Set();
(function walk(o){ if(!o||typeof o!=='object'||seen.has(o))return; seen.add(o);
  if(Array.isArray(o.lines)&&(!o.lines.length||Array.isArray(o.lines[0]))){
    o.lines.forEach(([w,t])=>{spk[w]=(spk[w]||0)+1;add(g(w),t);});
    if(typeof o.q==='string'&&o.q&&!o.audioChoices&&!o.audio)add('n',o.q);
    if(Array.isArray(o.c))o.c.forEach(c=>typeof c==='string'&&add('n',c));
    if(Array.isArray(o.qs))o.qs.forEach(q=>{if(q&&typeof q.q==='string'&&q.q)add('n',q.q);if(q&&Array.isArray(q.c))q.c.forEach(c=>typeof c==='string'&&add('n',c));});
  }
  for(const k in o)walk(o[k]);
})(ctx.window);
for(const n of [1,2,3,4])add('n',n+'、');
const cyrb53=(str,seed=0)=>{let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0,ch;i<str.length;i++){ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507);h1^=Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507);h2^=Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0);};
const arr=[...out.values()].map(([gg,t])=>[gg,t,cyrb53(gg+'|'+t).toString(36),t.replace(/[＿★（）()]/g,' ')]);
console.error('files',files.length,'unique',arr.length,'chars',arr.reduce((a,b)=>a+b[1].length,0));
console.error(JSON.stringify(spk));
fs.writeFileSync(process.argv[2],JSON.stringify(arr));
