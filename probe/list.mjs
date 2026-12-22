const O = 'kit/assets/objects/', S = 'kit/assets/sections/';
const spy = `window.log=[];const t0=performance.now(),say=(...a)=>log.push(Math.round(performance.now()-t0)+' '+a.join(' '));
const sheets=()=>[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href.split('/').pop().slice(0,14)+(l.sheet?'+':'-')).join(',');
const gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){const p=this.parentElement;say('context',k,this.className,this.width+'x'+this.height,'in',p&&p.className,p&&p.clientWidth+'x'+p.clientHeight,document.readyState,sheets(),'inner',innerHeight,'svh',CSS.supports('height','100svh'));return gc.call(this,k,...a)};
const add=DOMTokenList.prototype.add;DOMTokenList.prototype.add=function(...a){if(a.includes('m-rv'))setTimeout(()=>0),say('m-rv',document.readyState,sheets());return add.apply(this,a)};
addEventListener('DOMContentLoaded',()=>say('DOMContentLoaded',sheets()));addEventListener('load',()=>say('load',sheets()));`;
const later = `JSON.stringify(log.slice(0,14),null,1)`;
export default [
  { page: O + 'print-cup/demo.html', wait: 8000, before: spy, js: later + `+' stage '+document.querySelector('.pd-stage').clientHeight+' pd '+document.querySelector('.pd').clientHeight` },
  { page: O + 'print-lamp/demo.html', wait: 8000, before: spy, js: later },
  { page: S + 'sec-journal-topic-rows.html', wait: 3000, before: spy, js: later + `+[...document.querySelectorAll('.item-row')].map(u=>{const r=u.getBoundingClientRect();return [r.x,r.y,r.width,r.height,getComputedStyle(u).display,u.className].join()}).join(' | ')` },
  { page: 'kit/assets/layout/hero-horizontal-reel.html', wait: 3000, before: spy, js: later + `+[...document.querySelectorAll('.rl-card')].map(c=>c.offsetLeft+'/'+c.offsetWidth+'/'+c.offsetParent?.className).join(' | ')+' track '+document.querySelector('.rl-track').scrollLeft+' '+getComputedStyle(document.querySelector('.rl-card')).width` },
];
