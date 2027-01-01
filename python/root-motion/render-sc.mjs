/* Render original WebGL scene plus numerical graphics to silent 1280×720 VP9.
   Usage node render-sc.mjs /absolute/font.ttf meissner|bcs-gap [--preview] */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {spawn} from 'node:child_process';
import {build} from 'esbuild';import chromiumBin from '@sparticuz/chromium';import {chromium} from 'playwright-core';
const D=path.dirname(fileURLToPath(import.meta.url)),FONT=process.argv[2],film=process.argv[3]||'meissner',preview=process.argv.includes('--preview');
const bdl=await build({entryPoints:[path.join(D,'sc-motion.js')],bundle:true,write:false,format:'iife',minify:true});
const font=fs.readFileSync(FONT).toString('base64');
const html=`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><style>
@font-face{font-family:Vazir;src:url(data:font/ttf;base64,${font});font-weight:100 900}
*{box-sizing:border-box}html,body{width:1280px;height:720px;margin:0;overflow:hidden;font-family:Vazir,sans-serif;color:#203351}
body{background:radial-gradient(ellipse at 3% 90%,#d4e2f0 0%,transparent 56%),radial-gradient(ellipse at 98% 10%,#efddd2 0%,transparent 48%),linear-gradient(130deg,#faf9f5,#edf0f8)}
header{position:absolute;left:38px;right:38px;top:19px;height:137px;border-bottom:1.5px solid #a6b3c5}
.top{display:flex;justify-content:space-between;align-items:center;height:31px}
.brand{display:flex;align-items:center;gap:12px;font:800 15px Arial;direction:ltr;color:#425b81;letter-spacing:2.8px}
.brand i{display:inline-block;width:48px;height:23px;background:linear-gradient(95deg,#5364a4,#a7b3d3 54%,#c68366);border-radius:4px 22px 4px 22px}
.top>span{font:650 17px Vazir;color:#344c6b;letter-spacing:0}
#title{font:850 34px/1.3 Vazir;margin:13px 0 3px;text-align:right;color:#203351}
#sub{font:530 20px/1.4 Vazir;color:#52647a}
.stage{position:absolute;left:38px;top:170px;width:812px;height:460px;border-radius:20px;overflow:hidden;border:1.4px solid #b4c4d8;background:#e7edf6}
#stage3d,#annotations{position:absolute;inset:0;width:812px;height:460px}
#stage3d canvas{display:block;width:812px;height:460px}#annotations{pointer-events:none}
.side{position:absolute;right:38px;top:170px;width:372px;height:460px;border-radius:20px;background:#fbfaffd9;border:1.4px solid #c2cadd;padding:18px 22px;display:flex;flex-direction:column;justify-content:center;overflow:hidden}
#phase{font:820 18px/1.4 Vazir;color:var(--accent);text-align:right;margin-bottom:5px}
#en{font:700 14px/1.35 Arial;color:#657a90;direction:ltr;text-align:right;letter-spacing:.55px;margin-bottom:14px}
#copy p{font:530 20px/1.57 Vazir;text-align:right;border-right:3px solid var(--accent);padding:0 12px 0 0;margin:0 0 12px;unicode-bidi:plaintext}
#formula{font:700 17px/1.35 Arial;direction:ltr;text-align:center;color:var(--accent);background:#e9edf8;border:1px solid #c4cbe0;border-radius:9px;padding:8px 4px;margin:2px 0 10px}
#take{font:720 17px/1.6 Vazir;color:var(--accent);text-align:right;border-top:1px solid #ccd5e1;padding-top:8px}
footer{position:absolute;left:38px;right:38px;bottom:12px;color:#53667d}
#ticks{display:flex;direction:ltr;gap:9px;height:37px;margin-bottom:4px}.tick{flex:1;position:relative;height:6px;background:#cdd7e5;border-radius:5px}.tick i{position:absolute;inset:0 auto 0 0;border-radius:5px}.tick small{position:absolute;top:9px;left:0;right:0;text-align:center;font:680 15px Vazir;color:#4a5e7a;white-space:nowrap}
#clock{direction:ltr;font:650 14px Arial;float:left}#ref{font:600 13px Vazir,Arial;direction:ltr;float:right}
</style>
<header><div class="top"><span>فیزیک الکترونیک · روایت تصویری</span><div class="brand"><i></i> FLUX STUDIO / SUPERCONDUCTIVITY</div></div><h1 id="title"></h1><div id="sub"></div></header>
<div class="stage"><div id="stage3d"></div><svg id="annotations" viewBox="0 0 812 460"></svg></div>
<aside class="side"><div id="phase"></div><div id="en"></div><div id="copy"></div><div id="formula"></div><div id="take"></div></aside>
<footer><div id="ticks"></div><span id="clock"></span><span id="ref"></span></footer><script>${bdl.outputFiles[0].text}</script></html>`;
const hp=path.join(D,film+'-motion.html');fs.writeFileSync(hp,html);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||await chromiumBin.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,offline:true});let errors=[],network=[],warn=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});p.on('console',m=>{if(['warning','error'].includes(m.type()))warn.push(m.text())});await p.goto(pathToFileURL(hp).href+'?film='+film);await p.waitForFunction(()=>typeof window.renderAt==='function');await p.evaluate(()=>document.fonts.ready);
if(preview){let times=film==='meissner'?[3,8,13,20,26,30,35,41]:[3,9,13,20,26,32,36,42];let geo=[];for(let [i,t] of times.entries()){await p.evaluate(t=>renderAt(t),t);await p.screenshot({path:path.join(D,film+'-preview-'+(i+1)+'.jpg'),type:'jpeg',quality:94});geo.push(await p.evaluate(t=>({t,side:document.querySelector('.side').scrollHeight-document.querySelector('.side').clientHeight,title:document.querySelector('#title').getBoundingClientRect().toJSON(),sub:document.querySelector('#sub').getBoundingClientRect().toJSON(),header:document.querySelector('header').getBoundingClientRect().toJSON()}),t))}fs.writeFileSync(path.join(D,film+'-preview-report.json'),JSON.stringify({geo,errors,warn,network},null,2));console.log(JSON.stringify({film,errors,warn,network,over:geo.filter(x=>x.side>0||x.sub.bottom>x.header.bottom)}));await b.close();process.exit(errors.length||network.length?1:0)}
const fps=24,duration=44,out=path.join(D,film==='meissner'?'meissner-vortex.webm':'bcs-gap-criticality.webm');
const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-an','-c:v','libvpx-vp9','-crf','27','-b:v','0','-deadline','good','-cpu-used','4','-pix_fmt','yuv420p',out],{stdio:['pipe','inherit','inherit']});
let ready=true;ff.stdin.on('error',e=>{ready=false;console.error(e)});
for(let i=0;i<fps*duration;i++){if(!ready)throw Error('encoder failed');await p.evaluate(t=>renderAt(t),i/fps);const data=await p.screenshot({type:'jpeg',quality:94});if(!ff.stdin.write(data))await new Promise(r=>ff.stdin.once('drain',r));if(i%96===0)console.log('frame',i,'/',fps*duration,Date.now())}
ff.stdin.end();await new Promise((r,j)=>ff.on('exit',n=>n===0?r():j(Error('ffmpeg exit '+n))));await b.close();console.log(JSON.stringify({out,bytes:fs.statSync(out).size,frames:fps*duration,errors,warn,network}));if(errors.length||network.length)process.exitCode=1;
