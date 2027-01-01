import fs from 'node:fs';import crypto from 'node:crypto';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import chromiumBin from '@sparticuz/chromium';
import { chromium } from 'playwright-core';
const file=path.resolve(process.argv[2]);
const out=path.resolve(process.argv[3]||'fab01-root-review/baseline');
const [width,height,dpr=1]=(process.env.VIEW||'1366x768x1').split('x').map(Number);
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||await chromiumBin.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,reducedMotion:'reduce',offline:true});const p=await c.newPage();
let activeId='initial',errors=[],warnings=[],network=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['warning','error'].includes(m.type()))warnings.push(activeId+': '+m.text())});p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
await p.goto(pathToFileURL(file).href);await p.waitForFunction(()=>!!window.lesson);await p.evaluate(()=>document.fonts.ready);
const ids=await p.evaluate(()=>lesson.slides.map(s=>s.id));
const wanted=process.env.IDS?.split(',')||ids;
let results=[];
for(const id of wanted){
 activeId=id;
 await p.evaluate(x=>lesson.go(x),id);await p.waitForTimeout(180);
 const m=await p.evaluate(()=>{
  const $=s=>document.querySelector(s),rect=e=>e?.getBoundingClientRect(),vis=e=>{if(!e)return false;let r=rect(e),c=getComputedStyle(e);return r.width>1&&r.height>1&&c.visibility==='visible'&&c.display!=='none'&&Number(c.opacity)>.02&&e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})};
  let arr=[...document.querySelectorAll('#slide p,#slide h1,#slide h2,#slide h3,#slide small,#slide button,#slide figcaption,#slide svg text,#slide .kicker,#slide .visual-caption,#slide [role=button]')].filter(vis);
  const box=e=>{let r=rect(e);return{x:r.x,y:r.y,w:r.width,h:r.height}};
  const matrix=e=>e.getScreenCTM?.();const scale=rect($('#screen')).width/$('#screen').offsetWidth;
  let labels=arr.map(e=>{let style=getComputedStyle(e),m=matrix(e),sc=e.namespaceURI.includes('svg')&&m?Math.min(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d)):scale;return {tag:e.tagName,cls:e.getAttribute('class')||'',text:(e.textContent||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,140),px:Math.round(100*sc*parseFloat(style.fontSize))/100,fg:style.color,fill:style.fill,weight:style.fontWeight,box:box(e)}}).filter(e=>e.text);
  let main=[...document.querySelectorAll('.text p')].filter(vis);let visual=$('.visual');
  let copy=$('.text'),canvas=[...document.querySelectorAll('#slide canvas')].filter(vis),imgs=[...document.querySelectorAll('#slide img')].filter(vis);
  const dim=box($('#screen'));let heading=$('#heading h1'),rr=heading?box(heading):null;
let outside=(r,b=dim,t=2)=>r&&(r.x<b.x-t||r.y<b.y-t||r.x+r.w>b.x+b.w+t||r.y+r.h>b.y+b.h+t);
let contentGeometry=[...document.querySelectorAll('#slide .visual-body,#slide .text,#slide .scene-host,#slide .scene-tabs,#slide .ranges,#slide .metrics,#slide .scene-actions,#slide .photo-wrap,#slide .evidence-tabs,#slide .game-ui,#slide .control-panel')].filter(vis).map(e=>({name:e.className,box:box(e),overflowY:e.scrollHeight-e.clientHeight,overflowX:e.scrollWidth-e.clientWidth}));
  return {title:heading?.textContent,heading:rr,headingOutside:outside(rr),documentScroll:[document.documentElement.scrollTop,document.documentElement.scrollLeft],screenScroll:[$('#screen').scrollTop,$('#screen').scrollLeft],geometry:contentGeometry.filter(x=>outside(x.box)),viewport:[innerWidth,innerHeight],scale,screen:dim,copy:copy?box(copy):null,visual:visual?box(visual):null,body:minmax(main.map(e=>parseFloat(getComputedStyle(e).fontSize)*scale)),labels:labels.filter(e=>e.px<15),labelSummary:{under10:labels.filter(e=>e.px<10).length,under12:labels.filter(e=>e.px<12).length,under15:labels.filter(e=>e.px<15).length,total:labels.length},canvases:canvas.map(e=>({box:box(e),width:e.width,height:e.height})),imgs:imgs.map(e=>({box:box(e),nat:[e.naturalWidth,e.naturalHeight],alt:e.alt})),copyOverflow:copy?copy.scrollHeight-copy.clientHeight:0};
 function minmax(a){return a.length?{min:Math.min(...a),max:Math.max(...a)}:null}
 });
 m.id=id;results.push(m);console.log(id,'body',m.body?.min?.toFixed(1),'labels<12',m.labelSummary.under12,'<10',m.labelSummary.under10,'visual',m.visual?.w?.toFixed(0),m.visual?.h?.toFixed(0),'over',m.copyOverflow);
 if(process.env.SHOTS==='1'||process.env.IDS)await p.screenshot({path:path.join(out,id+'.png')});
}
fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify({file,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),width,height,dpr,results,errors,warnings,network},null,2));
console.log('FINAL',JSON.stringify({slides:results.length,errors,warnings,network}));
await browser.close();
