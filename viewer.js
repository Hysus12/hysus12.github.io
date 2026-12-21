// One turn has 60 fixed-elevation angles. A small sheet covers every other
// angle while the full 60-view sheet loads. Only the settled view needs 900px.
const viewer = document.querySelector('.rocket-link');
const still = viewer.querySelector('img');
const reset = document.querySelector('#spin-tip');
const tip = reset.querySelector('span');
const steps = 60;
const canvas = document.createElement('canvas');
canvas.hidden = true;
canvas.setAttribute('aria-hidden','true');
viewer.append(canvas);
const ctx = canvas.getContext('2d');
const constrained = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '');
let frame = 0, drag, suppressClick = false, active, paintId, settleId, loadingId;

function loadImage(src,priority='auto') {
  const image = new Image();
  image.decoding = 'async';
  image.fetchPriority = priority;
  image.src = src;
  return image;
}

// Reuse in-flight and decoded previews across model switches. Keep full sheets local.
const previews = new Map();
function previewFor(key, priority) {
  let sheet = previews.get(key);
  if (!sheet || (sheet.failed && priority === 'high')) {
    const image = loadImage('assets/turn/'+key+'-quick.webp',priority);
    sheet = {image, columns:6, stride:2};
    previews.set(key,sheet);
    sheet.done = image.decode().then(() => { sheet.ready = true; },
      () => { sheet.failed = true; });
  } else if (!sheet.ready && priority === 'high') {
    sheet.image.fetchPriority = 'high';
  }
  return sheet;
}

let warming = false;
async function warmNext() {
  if (warming || constrained || !ctx) return;
  warming = true;
  try {
    while (!document.hidden && previews.size < showcase.length) {
      if (!active.preview.ready && !active.preview.failed) break;
      const next = showcase.slice(current+1).concat(showcase.slice(0,current))
        .find(([key]) => !previews.has(key));
      if (!next) break;
      await previewFor(next[0],'low').done;
    }
  } finally {
    warming = false;
  }
}
document.addEventListener('visibilitychange',warmNext);

function preparePreview(model) {
  if (!ctx) return;
  const sheet = model.preview = previewFor(model.key,'high');
  const show = () => {
    if (active !== model) return;
    if (sheet.failed) requestSheet(model,'high');
    else if (!model.full?.ready) {
      if (frame && model.detail !== frame) schedulePaint();
      if (!frame) {
        drawTile(sheet,0);
        if (!still.complete || !still.naturalWidth) {
          still.style.visibility = 'hidden';
          canvas.hidden = false;
          still.decode().then(() => {
            if (active === model && !frame) useStill();
          }).catch(() => {});
        }
      }
    }
    warmNext();
  };
  if (sheet.ready) show();
  else sheet.done.then(show);
}
function requestSheet(model,priority) {
  if (model.full || !ctx) return;
  const src = 'assets/turn/'+model.key+'.webp';
  const image = loadImage(src,priority);
  const sheet = model.full = {image, ready:false, columns:7, stride:1};
  image.decode().then(() => {
    if (active !== model) return;
    sheet.ready = true;
    // Warm the canvas before the first gesture without replacing the cover.
    if (canvas.hidden && !frame) drawTile(sheet,0);
    if (frame && model.detail !== frame) schedulePaint();
  }).catch(() => {
    if (active !== model) return;
    sheet.failed = true;
    if (frame && model.preview?.failed && model.full?.failed) settle();
  });
}

function prepareTurn() {
  const model = active = {key:showcase[current][0], detail:0};
  preparePreview(model);
  if (!constrained) {
    // Let rapid pager clicks pass without fetching full-size sheets for skipped models.
    setTimeout(() => {
      model.canUpgrade = true;
      if (model === active && !document.hidden && viewer.getBoundingClientRect().bottom > 0)
        requestSheet(model,drag?.active?'high':'low');
    },350);
  }
}
function updateTip() {
  const label = frame ? tr('回到原位','Reset view') : tr('左右拖曳旋轉','Drag to rotate');
  if (tip.textContent !== label) tip.textContent = label;
}
function useStill() {
  still.style.visibility = '';
  canvas.hidden = true;
  clearTimeout(loadingId);
  updateTip();
}
function schedulePaint() {
  if (!paintId) paintId = requestAnimationFrame(paintTurn);
}
function paintTurn() {
  paintId = 0;
  if (!frame || active.detail === frame) return;
  const sheet = active.full?.ready ? active.full : active.preview;
  if (!sheet?.ready) return;
  drawTile(sheet,frame);
  still.style.visibility = 'hidden';
  canvas.hidden = false;
  clearTimeout(loadingId);
  updateTip();
}
function drawTile(sheet,angle) {
  const {image,columns,stride} = sheet;
  const tile = Math.round(angle/stride) % (steps/stride);
  const w = image.naturalWidth/columns, h = w*4/5;
  if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
  ctx.clearRect(0,0,w,h);
  ctx.drawImage(image,tile%columns*w,Math.floor(tile/columns)*h,w,h,0,0,w,h);
  canvas.dataset.angle = tile*stride;
}

function settle() {
  clearTimeout(settleId);
  const model = active, n = frame;
  if (!n || model.detail === n) return;
  settleId = setTimeout(async () => {
    const src = 'assets/spin/'+model.key+'/'+n+'.webp';
    const image = loadImage(src,'high');
    try { await image.decode(); } catch {
      if (model === active && frame === n) {clearTimeout(loadingId); updateTip();}
      return;
    }
    if (model !== active || frame !== n) return;
    model.detail = n;
    still.src = src;
    useStill();
  },80);
}
function turnTo(n) {
  stopSwap();
  const next = (n % steps + steps) % steps;
  if (next === frame) return;
  frame = next;
  clearTimeout(settleId);
  if (!frame) {
    if (active.detail) still.src = 'assets/hero-'+active.key+'.webp';
    active.detail = 0;
    useStill();
    return;
  }
  if (active.detail === frame) useStill();
  else schedulePaint();
  if (active.canUpgrade && !active.full) requestSheet(active,'high');
  if (active.full && !active.full.ready) active.full.image.fetchPriority='high';
  if (!drag?.active || !ctx || (active.preview?.failed && active.full?.failed)) settle();
}
function clearTurn() {
  clearTimeout(settleId);
  cancelAnimationFrame(paintId);
  paintId = 0;
  drag = null;
  frame = 0;
  viewer.classList.remove('dragging');
  useStill();
  prepareTurn();
}
let swap;
function stopSwap() {
  if (!swap) return;
  swap.ghost?.remove();
  swap.effects.forEach(effect => effect.cancel());
  swap = null;
}
function swapModel(direction) {
  const previous = getComputedStyle(viewer);
  const pose = previous.transform;
  const opacity = Number(previous.opacity);
  stopSwap();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    showProject(current + direction);
    return;
  }
  const state = swap = {effects:[]};
  function play(element, keys, duration, easing='linear') {
    const effect = element.animate(keys,{duration,easing});
    state.effects.push(effect);
    return effect;
  }
  const slide = (x,scale) => 'translateX('+direction*x+'%) scale('+scale+')';
  // Preserve the outgoing yaw, including a drag still using a sheet tile.
  const source = canvas.hidden ? still : canvas;
  if (opacity > .1 && (source === canvas || (still.complete && still.naturalWidth))) {
    const ghost = state.ghost = document.createElement('canvas');
    ghost.width = Math.min(1200, Math.round(viewer.clientWidth * devicePixelRatio));
    ghost.height = Math.round(ghost.width * .8);
    ghost.className = 'swap-ghost';
    ghost.style.width = previous.width;
    ghost.setAttribute('aria-hidden','true');
    ghost.getContext('2d')?.drawImage(source,0,0,ghost.width,ghost.height);
    viewer.after(ghost);
    play(ghost,[{transform:pose,opacity},{transform:slide(-27,.66),opacity:0}],175,'ease-in')
      .onfinish = () => ghost.remove();
  }
  showProject(current + direction);
  still.style.animation = 'none';
  play($('.pager .index'),[
    {transform:slide(55,.85),color:'#ff6024'},
    {transform:slide(0,1)}
  ],260,'ease-out');
  play($('.figure'),[{opacity:0,transform:slide(12,1)},{opacity:1,transform:'none'}],290,'ease-out');
  play($('.leader circle'),[
    {transform:'scale(1)',opacity:1},{transform:'scale(3)',opacity:0,offset:.35},
    {transform:'scale(1.8)',opacity:.85,offset:.65},{transform:'scale(1)',opacity:1}
  ],360);
  const entry = play(viewer,[
    {transform:slide(31,.63),opacity:0,easing:'ease-in'},
    {transform:slide(22,.74),opacity:.32,offset:.28,easing:'cubic-bezier(.19,.75,.28,1)'},
    {transform:slide(-.8,1.032),opacity:1,offset:.72,easing:'ease-out'},
    {transform:slide(0,1),opacity:1}
  ],360);
  entry.onfinish = () => { if (swap === state) stopSwap(); };
  // Never slide the previous poster back in while the next one downloads.
  if (canvas.hidden && !still.complete) {
    still.style.visibility = 'hidden';
    const model = active;
    still.decode().then(() => {
      if (active === model && canvas.hidden && !frame) useStill();
    }).catch(() => {});
  }
}
prepareTurn();
reset.onclick = () => turnTo(0);
viewer.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  stopSwap();
  suppressClick = false;
  drag = {id:e.pointerId,x:e.clientX,y:e.clientY,start:frame,active:false,width:viewer.clientWidth};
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
    loadingId = setTimeout(() => {
      if (!active.preview?.ready && !active.full?.ready && frame)
        tip.textContent = tr('載入旋轉視角…','Loading views…');
    },160);
  }
  turnTo(drag.start + Math.round(dx*steps/drag.width));
};
function stopTurn(e) {
  if (e.pointerId !== drag?.id) return;
  const moved = drag.active;
  drag = null;
  viewer.classList.remove('dragging');
  if (moved) settle();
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
