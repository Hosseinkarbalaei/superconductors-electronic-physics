// Original local films. No network or copied manufacturer footage.
import {assets} from './embedded.js';
const esc=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
export const FILMS={
meissner:{movie:'meissner-vortex',poster:'meissner-vortex-poster',duration:44,title:'مایسنر، طول نفوذ و گردابه',label:'فیلم فیزیک میدان',caption:'مدل‌های ایده‌آل و مفهومی؛ نه اندازه‌گیری نمونه واقعی.'},
'bcs-gap':{movie:'bcs-gap-criticality',poster:'bcs-gap-criticality-poster',duration:44,title:'جفت‌شدن و شکاف ابررسانایی',label:'فیلم فیزیک کوانتومی',caption:'BCS متعارف حد ضعیف و نمونه فرضی؛ هیچ ادعای اندازه‌گیری ماده واقعی.'},
'rebco-stack':{movie:'rebco-coated-conductor',poster:'rebco-coated-conductor-poster',duration:42,title:'از زیرلایه تا نوار ابررسانا',label:'فیلم ساخت نوار',caption:'معماری کلی یک مسیر صنعتی؛ نه دستور فرایند یا ابعاد واقعی.'},
'levitation-transit':{movie:'superconducting-applications',poster:'superconducting-applications-poster',duration:42,title:'از میدان تا کاربرد مهندسی',label:'فیلم کاربردها',caption:'نمای مفهومی مستقل از MRI، آهنربا و قطار؛ بدون مشخصه یا دستور عملیاتی.'}
};
export function hasFilm(id){return !!(FILMS[id]&&assets[FILMS[id].movie])}
export function mountFilmSwitcher(host,id,buildScene,onActive,onMode){
 const cfg=FILMS[id];if(!cfg||!assets[cfg.movie])return buildScene(host);
 let mode=-1,cleanup=()=>{},active=null;
 host.classList.add('motion-view');
 host.innerHTML='<div class="motion-tabs"><strong>'+esc(cfg.title)+'</strong><div class="motion-pills"><button data-motion-view="0" aria-pressed="true">مدل / نمودار</button><button data-motion-view="1" aria-pressed="false">فیلم کوتاه ▶</button>'+(cfg.photo?'<button data-photo="'+cfg.photo+'" data-credit="'+esc(cfg.photoCredit)+'">عکس واقعی ⤢</button>':'')+'</div></div><div class="motion-main"></div>';
 const main=host.querySelector('.motion-main'),buttons=[...host.querySelectorAll('[data-motion-view]')];
 function activate(n){
  if(n===mode)return;cleanup();onActive(null);mode=n;buttons.forEach((b,i)=>{b.classList.toggle('active',i===n);b.setAttribute('aria-pressed',String(i===n))});main.className='motion-main';main.innerHTML='';
  if(n===0){cleanup=buildScene(main);onMode(0);return}
  main.innerHTML='<div class="motion-player"><video playsinline preload="metadata" tabindex="0" aria-label="'+esc(cfg.label)+'" poster="'+assets[cfg.poster]+'" src="'+assets[cfg.movie]+'"></video><div class="motion-control"><button data-film-play aria-pressed="false">پخش ▶</button><button data-film-replay>از ابتدا ↺</button><button data-film-full>تمام‌صفحه فیلم ⤢</button><input dir="ltr" data-film-seek type="range" min="0" max="'+cfg.duration+'" step=".05" value="0" aria-label="زمان فیلم"><output class="motion-time" dir="ltr">0.0 / '+cfg.duration+' s</output></div><div class="motion-note">'+esc(cfg.caption)+'</div></div>';
  active=main.querySelector('video');let v=active,play=main.querySelector('[data-film-play]'),replay=main.querySelector('[data-film-replay]'),full=main.querySelector('[data-film-full]'),seek=main.querySelector('[data-film-seek]'),out=main.querySelector('output');
  const update=()=>{let dur=Number.isFinite(v.duration)?v.duration:cfg.duration;seek.max=dur;seek.value=v.currentTime;out.textContent=v.currentTime.toFixed(1)+' / '+dur.toFixed(1)+' s';play.textContent=v.paused?'پخش ▶':'مکث Ⅱ';play.setAttribute('aria-pressed',String(!v.paused))};
  const toggle=()=>{if(v.paused)v.play().catch(()=>{main.querySelector('.motion-note').textContent='پخش WebM در دسترس نیست؛ به مدل/نمودار اسلاید بازگردید.'});else v.pause();update()};
  const fsChange=()=>{v.controls=document.fullscreenElement===v||!!v.webkitDisplayingFullscreen};document.addEventListener('fullscreenchange',fsChange);v.addEventListener('webkitendfullscreen',fsChange);
 full.onclick=()=>{v.controls=true;if(v.requestFullscreen)v.requestFullscreen().catch(()=>{v.controls=false});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else v.controls=false};play.onclick=toggle;replay.onclick=()=>{v.currentTime=0;v.play().catch(()=>{});update()};seek.oninput=()=>{v.currentTime=+seek.value;update()};v.addEventListener('click',()=>{if(!v.controls)toggle()});v.addEventListener('keydown',e=>{if(!v.controls&&(e.key===' '||e.key==='Enter')){e.preventDefault();e.stopPropagation();toggle()}});
  for(const e of ['loadedmetadata','timeupdate','play','pause','ended','seeked'])v.addEventListener(e,update);
  v.onerror=()=>{main.querySelector('.motion-note').textContent='پخش WebM در دسترس نیست؛ مدل/نمودار اسلاید موجود است.'};
  onActive({get state(){return{film:cfg.movie,paused:v.paused,currentTime:v.currentTime,duration:v.duration}},pause(x=true){if(x)v.pause();else v.play().catch(()=>{})},closeFilm(){activate(0)}});onMode(1);
  update();cleanup=()=>{v.pause();document.removeEventListener('fullscreenchange',fsChange);v.removeEventListener('webkitendfullscreen',fsChange);if(document.fullscreenElement===v)document.exitFullscreen().catch(()=>{});v.controls=false;v.removeAttribute('src');v.load();v.remove();active=null;onActive(null)}
 }
 buttons.forEach((b,i)=>b.onclick=()=>activate(i));activate(0);
 return()=>{cleanup();onActive(null)}
}
