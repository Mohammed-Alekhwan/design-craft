// A small CSS reader: top-level rules as {at:[...], sel, body}, bodies kept as written (nesting included).
export function parse(css){css=css.replace(/\/\*[\s\S]*?\*\//g,'');const out=[];walk(css,[],out);return out}
function walk(css,at,out){let i=0;while(i<css.length){let j=i,q='',p=0;for(;j<css.length;j++){const c=css[j];if(q){if(c==='\\')j++;else if(c===q)q='';continue}if(c==='"'||c==="'"){q=c;continue}if(c==='(')p++;else if(c===')')p--;else if(!p&&(c==='{'||c===';'))break}
 if(j>=css.length)break;const head=css.slice(i,j).trim();if(css[j]===';'){if(head)out.push({at,sel:head,body:null});i=j+1;continue}
 let k=j+1,d=1;q='';for(;k<css.length&&d;k++){const c=css[k];if(q){if(c==='\\')k++;else if(c===q)q='';continue}if(c==='"'||c==="'")q=c;else if(c==='{')d++;else if(c==='}')d--}
 const body=css.slice(j+1,k-1);if(/^@(media|supports|container|layer)\b/.test(head))walk(body,[...at,head],out);else out.push({at,sel:head,body:body.trim().replace(/\s*\n\s*/g,' ')});i=k}}
export function split(s,by=','){const r=[];let p=0,q='',a=0;for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c==='\\')i++;else if(c===q)q='';continue}if(c==='"'||c==="'")q=c;else if(c==='('||c==='[')p++;else if(c===')'||c===']')p--;else if(!p&&c===by){r.push(s.slice(a,i).trim());a=i+1}}r.push(s.slice(a).trim());return r}
// Every selector becomes one that is nested in the wrapper (& = the wrapper). The page itself (:root, html, body, main)
// becomes the wrapper; attributes asked of <html> are asked of the wrapper; classes on <html> (motion.js sets m-live there) stay.
const headOf=s=>{let p=0;for(let i=0;i<s.length;i++){const c=s[i];if(c==='('||c==='[')p++;else if(c===')'||c===']')p--;else if(!p&&/[\s>+~]/.test(c))return[s.slice(0,i),s.slice(i).trim()]}return[s,'']};
export function scope(sel){return split(sel).map(one).filter((x,i,a)=>x&&a.indexOf(x)===i).join(', ')}
function one(s){
 if(/^:where\(\s*main >/.test(s)){let p=0,e=0;for(let i=6;i<s.length;i++){if(s[i]==='(')p++;else if(s[i]===')'&&--p===0){e=i;break}}
  return '& :where('+split(s.slice(7,e)).map(x=>x.replace(/^main >/,'.kit >')).join(', ')+')'+s.slice(e+1)}
 let[h,rest]=headOf(s);let zero=false;
 if(/^:where\((:root|html)/.test(h)){h=h.replace(/^:where\(([\s\S]*)\)$/,'$1');zero=true}
 if(/^(:root|html|body)(?![\w-])/.test(h)){
  const both=/^html:root|^:root:root/.test(h);if(both)h=h.replace(/^(html|:root):root/,':root');
  let cond=h.replace(/^(:root|html|body)/,''),cls='';cond=cond.replace(/\.[\w-]+/g,(m,i)=>{const b=cond.slice(0,i);if((b.match(/\(/g)||[]).length===(b.match(/\)/g)||[]).length){cls+=m;return''}return m});
  const root=/^:root/.test(h)&&!both,mainToo=/^main\b/.test(rest),keep=both?':not(._):not(_)':(rest||cond)&&!zero?(root?':not(._)':'')+(!root||mainToo?':not(_)':''):mainToo?':not(_)':'';
  const w=(cls?'html'+cls+' ':'')+'&'+(zero&&cond?':where('+cond+')':cond)+keep;
  rest=rest.replace(/^main\b\s*/,'').replace(/^body\b\s*/,'');return rest?w+' '+rest:w}
 if(/^main(?![\w-])/.test(s))return s.replace(/^main/,'&:not(_)');
 if(s==='*')return '&, & *';
 return s.includes('&')?s:'& '+s}
