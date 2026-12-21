// A turn consists of the original hero still and 59 fixed-elevation views.
const viewer = document.querySelector('.rocket-link');
const still = viewer.querySelector('img');
const reset = document.querySelector('#spin-tip');
const steps = 60;
let frame = 0, drag, suppressClick = false, cache = new Map();
function preload(i) {
  i = (i + steps) % steps;
  if (!cache.has(i)) {
    const key = showcase[current][0];
    const image = new Image();
    image.src = i ? 'assets/spin/'+key+'/'+i+'.webp' : 'assets/hero-'+key+'.webp';
    cache.set(i, image);
  }
  return cache.get(i);
}
function turnTo(n) {
  frame = (n % steps + steps) % steps;
  const image = preload(frame);
  const paint = () => {
    if (cache.get(frame) !== image) return;
    still.src = image.src;
    reset.querySelector('span').textContent = frame ? tr('回到原位','Reset view') : tr('左右拖曳旋轉','Drag to rotate');
  };
  if (image.complete && image.naturalWidth) paint();
  else image.onload = paint;
  for (const d of [-1,1,-2,2]) preload(frame+d);
}
function clearTurn(){
  cache.clear();
  drag = null;
  frame = 0;
  viewer.classList.remove('dragging');
  reset.querySelector('span').textContent = tr('左右拖曳旋轉','Drag to rotate');
}
reset.onclick = () => turnTo(0);
viewer.onpointerenter = () => {preload(1);preload(-1)};
viewer.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  suppressClick = false;
  drag = {id:e.pointerId,x:e.clientX,y:e.clientY,start:frame,active:false};
  viewer.setPointerCapture(e.pointerId);
};
viewer.onpointermove = e => {
  if (e.pointerId !== drag?.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.active) {
    if (Math.max(Math.abs(dx),Math.abs(dy)) < 5) return;
    suppressClick = true;
    if (Math.abs(dy) > Math.abs(dx)) return;
    drag.active = true;
    viewer.classList.add('dragging');
  }
  const shift = Math.round(dx * steps / viewer.clientWidth);
  turnTo(drag.start+shift);
};
function stopTurn(e) {
  if (e.pointerId !== drag?.id) return;
  drag = null;
  viewer.classList.remove('dragging');
}
viewer.onpointerup = viewer.onpointercancel = viewer.onlostpointercapture = stopTurn;
viewer.onclick = e => {
  if (suppressClick && e.detail) {
    e.preventDefault();
    e.stopPropagation();
    suppressClick = false;
  }
};
viewer.onkeydown = e => {
  if (!['ArrowLeft','ArrowRight','Home'].includes(e.key)) return;
  e.preventDefault();
  turnTo(e.key === 'Home' ? 0 : frame + (e.key === 'ArrowRight' ? 1 : -1));
};
for (const a of document.querySelectorAll('.language')) {
  a.onclick = e => {
    if(e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const url = new URL(location.href);
    const nextLanguage = english ? 'zh' : 'en';
    url.searchParams.set('lang', nextLanguage);
    try { localStorage.setItem('portfolio-language', nextLanguage); } catch {}
    try { sessionStorage.setItem('portfolio-view', JSON.stringify({url:url.href,current,frame,filter:[...$('#filters').children].findIndex(b=>b.ariaPressed==='true')})); } catch {}
    location.replace(url.href);
  };
}
try {
  const saved = JSON.parse(sessionStorage.getItem('portfolio-view'));
  sessionStorage.removeItem('portfolio-view');
  if (saved?.url === location.href) {
    if(saved.filter>0) $('#filters').children[saved.filter]?.click();
    if(saved.current) showProject(saved.current);
    if(saved.frame) turnTo(saved.frame);
  }
} catch {}
