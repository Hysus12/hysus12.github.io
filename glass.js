(() => {
  const glass = document.querySelector('.glass');
  if (!glass || matchMedia('(prefers-reduced-transparency:reduce), (forced-colors:active)').matches) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.max(0, Math.min(1, x));
  function bend(distance, radius) {
    const rim = clamp(1 - distance / 18);
    return clamp(.31 * clamp(1 - distance / radius) ** 1.3 + .88 * rim * rim * (3 - 2 * rim));
  }
  // Both displacement channels address the same full-colour sample.
  function lens() {
    glass.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><defs>
      <filter id="liquid" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage preserveAspectRatio="none" width="100%" height="100%" result="surface"/>
        <feDisplacementMap in="SourceGraphic" in2="surface" xChannelSelector="R" yChannelSelector="G" scale="25"/>
      </filter></defs></svg>`;
    const map = document.createElement('canvas');
    const ctx = map.getContext('2d');
    const source = glass.querySelector('feImage');
    const resize = () => {
      const w = map.width = glass.clientWidth, h = map.height = glass.clientHeight;
      if (!w || !h) return;
      const r = h / 2, pixels = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = Math.min(x + .5 - r, 0) + Math.max(x + .5 - w + r, 0);
        const dy = y + .5 - r, len = Math.hypot(dx, dy);
        const strength = 127 * bend(r - len, r) / Math.max(1, len);
        const i = (y * w + x) * 4;
        pixels.data[i] = 127.5 - dx * strength;
        pixels.data[i+1] = 127.5 - dy * strength;
        pixels.data[i+3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
      source.setAttribute('href', map.toDataURL());
      glass.style.backdropFilter = 'url("#liquid") blur(1.35px)';
    };
    new ResizeObserver(resize).observe(glass);
  }

  // WebKit cannot apply a displacement map directly to a backdrop.
  function slices() {
    const canvas = document.createElement('canvas'), sheet = document.createElement('canvas');
    const out = canvas.getContext('2d'), bg = sheet.getContext('2d');
    if (!out || !bg) return () => {};
    glass.append(canvas);
    glass.classList.add('sliced');
    const root = document.querySelector('main'), pad = 150;
    let start = -Infinity, left, width, height;
    const invalidate = () => { start = -Infinity; last = -Infinity; schedule(); };
    new ResizeObserver(invalidate).observe(root);
    root.addEventListener('load', invalidate, true);
    root.addEventListener('click', invalidate);
    document.fonts.ready.then(invalidate);
    function cache(y) {
      start = y - pad;
      sheet.width = width;
      sheet.height = height + 2 * pad;
      bg.fillStyle = '#fafaf8';
      bg.fillRect(0, 0, width, sheet.height);
      const dy = scrollY - start;
      const visible = r => r.bottom + dy >= 0 && r.top + dy < sheet.height && r.width > 0;
      for (const el of root.querySelectorAll('img,.btn,button')) {
        const r = el.getBoundingClientRect();
        if (!visible(r)) continue;
        if (el.tagName === 'IMG') {
          if (!el.naturalWidth) continue;
          const cover = el.closest('.cover');
          bg.save();
          if (cover) {
            const b = cover.getBoundingClientRect();
            bg.beginPath();bg.rect(b.left-left,b.top+dy,b.width,b.height);bg.clip();
          }
          const scale = Math.max(r.width/el.naturalWidth,r.height/el.naturalHeight);
          const w = el.naturalWidth*scale, h = el.naturalHeight*scale;
          bg.drawImage(el,r.left-left+(r.width-w)/2,r.top+dy+(r.height-h)/2,w,h);
          bg.restore();
        } else if (el.matches('button,.btn')) {
          bg.fillStyle = getComputedStyle(el).backgroundColor;
          bg.fillRect(r.left-left,r.top+dy,r.width,r.height);
        }
      }
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (walk.nextNode()) {
        const node = walk.currentNode;
        if (!node.data.trim() || node.parentElement.closest('svg,[hidden]')) continue;
        range.selectNodeContents(node);
        if (!visible(range.getBoundingClientRect())) continue;
        const css = getComputedStyle(node.parentElement);
        bg.font = css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
        bg.fillStyle = css.color;
        bg.textBaseline = 'middle';
        let i = 0;
        for (const ch of node.data) {
          range.setStart(node,i); i+=ch.length; range.setEnd(node,i);
          const r = range.getBoundingClientRect();
          if (visible(r)) bg.fillText(ch,r.left-left,r.top+dy+r.height/2);
        }
      }
    }
    return () => {
      const box = glass.getBoundingClientRect();
      if (!box.width) return;
      if (width !== glass.clientWidth || height !== glass.clientHeight || left !== box.left) {
        width = canvas.width = glass.clientWidth; height = canvas.height = glass.clientHeight;
        left = box.left; start = -Infinity;
      }
      const y = scrollY + box.top;
      if (y < start+15 || y > start+2*pad-15) cache(y);
      const r = height/2;
      for (let row=0; row<height; row++) {
        const dy = row+.5-r, curve = bend(r-Math.abs(dy),r), inset = curve*11;
        out.drawImage(sheet,inset,y-start+row-Math.sign(dy)*curve*11,width-2*inset,1,0,row,width,1);
      }
    };
  }
  let pending = false, shine = .23, draw = null, last = -Infinity;
  function schedule() {
    if (!pending) {pending = true; requestAnimationFrame(update);}
  }
  function update() {
    pending = false;
    if (draw && last !== scrollY) draw();
    last = scrollY;
    if (still.matches) return;
    const goal = .5 + .36*Math.sin(scrollY*.005-.85);
    shine += (goal-shine)*.24;
    glass.style.setProperty('--shine',shine*100+'%');
    if (Math.abs(goal-shine)>.001) schedule();
  }
  if (CSS.supports('backdrop-filter','url("#liquid")') && /Chrome|Chromium|Edg\//.test(navigator.userAgent)) lens();
  else draw = slices();
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{last=-Infinity;schedule();});
  schedule();
})();
