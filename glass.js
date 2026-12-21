(() => {
  const glass = document.querySelector('.glass');
  if (!glass || matchMedia('(prefers-reduced-transparency:reduce), (forced-colors:active)').matches) return;

  const clamp = x => Math.max(0, Math.min(1, x));
  // Mirror the same refraction profile above and below the centre line.
  function bend(depth, radius) {
    const rim=clamp(1-depth/Math.min(19,radius*.66));
    return .12*clamp(1-depth/radius)**2+.88*rim*rim*(3-2*rim);
  }
  function strength(width, channel) {
    return (width<740 ? 21 : 28) + (channel-1)*.85;
  }
  function surface(w,h,scale,write) {
    const radius=h/2, width=Math.round(w*scale), height=Math.round(h*scale);
    for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
      const px=(x+.5)/scale, dy=(y+.5)/scale-radius;
      const dx=px-Math.min(w-radius,Math.max(radius,px));
      const dist=Math.hypot(dx,dy);
      const rim=bend(radius-dist,radius);
      const lateral=2*px/w-1;
      const stretch=.72*lateral*rim;
      const u=stretch+dx*rim/(dist||1), v=dy*rim/(dist||1);
      write(x,y,Math.max(-1,Math.min(1,u)),v);
    }
  }
  function lens() {
    glass.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><defs>
      <filter id="liquid" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feImage preserveAspectRatio="none" result="surface"/>
        <feDisplacementMap in="SourceGraphic" in2="surface" xChannelSelector="R" yChannelSelector="G"/>
        <feColorMatrix values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
        <feDisplacementMap in="SourceGraphic" in2="surface" xChannelSelector="R" yChannelSelector="G"/>
        <feColorMatrix values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
        <feDisplacementMap in="SourceGraphic" in2="surface" xChannelSelector="R" yChannelSelector="G"/>
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
        <feBlend in="red" in2="green" mode="screen" result="rg"/>
        <feBlend in="rg" in2="blue" mode="screen"/>
      </filter></defs></svg>`;
    const map = document.createElement('canvas');
    const ctx = map.getContext('2d');
    const source = glass.querySelector('feImage');
    const resize = () => {
      // Use a padded, pixel-aligned filter region so neither rim gets clipped.
      const w=glass.clientWidth,h=glass.clientHeight,pad=24;
      if (!w || !h) return;
      map.width=w+pad*2; map.height=h+pad*2;
      const pixels=ctx.createImageData(map.width,map.height);
      surface(w,h,1,(x,y,dx,dy)=>{
        const i=((y+pad)*map.width+x+pad)*4;
        pixels.data[i]=128-127*dx;
        pixels.data[i+1]=128-127*dy;
        pixels.data[i+3]=255;
      });
      ctx.putImageData(pixels,0,0);
      for(const el of [source,glass.querySelector('filter')]) {
        el.setAttribute('x',-pad); el.setAttribute('y',-pad);
        el.setAttribute('width',map.width); el.setAttribute('height',map.height);
      }
      glass.querySelectorAll('feDisplacementMap').forEach((node,i)=>
        node.setAttribute('scale',strength(w,i)));
      source.setAttribute('href',map.toDataURL());
      glass.style.backdropFilter='url("#liquid") saturate(1.12) blur(.8px)';
    };
    new ResizeObserver(resize).observe(glass);
  }

  // WebKit cannot apply a displacement map directly to a backdrop.
  function slices() {
    const canvas = document.createElement('canvas'), sheet = document.createElement('canvas');
    const out = canvas.getContext('2d'), bg = sheet.getContext('2d',{willReadFrequently:true});
    if (!out || !bg) return () => {};
    glass.append(canvas);
    glass.classList.add('sliced');
    const root = document.querySelector('main'), pad = 150;
    let start = -Infinity, left, width, height, scale, offsets, buffer, strip;
    // Cache the sampling positions once per size. Only read pixels when the strip changes.
    function prepare() {
      canvas.width=width*scale; canvas.height=height*scale;
      buffer=out.createImageData(canvas.width,canvas.height);
      buffer.data.fill(255);
      offsets=new Int32Array(canvas.width*canvas.height*3);
      surface(width,height,scale,(x,y,dx,dy)=>{
        const base=(y*canvas.width+x)*3;
        for(let c=0;c<3;c++){
          const amount=strength(width,c)*scale/2;
          const sx=Math.max(0,Math.min(canvas.width-1,Math.round(x-dx*amount)));
          const sy=Math.round(y-dy*amount);
          offsets[base+c]=(sy*canvas.width+sx)*4+c;
        }
      });
    }
    const invalidate = () => { start = -Infinity; last = -Infinity; schedule(); };
    new ResizeObserver(invalidate).observe(root);
    root.addEventListener('load', event => {
      const el=event.target;
      if (el.tagName !== 'IMG') return;
      const rect=el.getBoundingClientRect();
      if (rect.top < height+pad+glass.offsetTop && rect.bottom > -pad) invalidate();
    }, true);
    root.addEventListener('click', invalidate);
    document.fonts.ready.then(invalidate);
    function cache(y) {
      start = y - pad;
      sheet.width = canvas.width;
      sheet.height = (height + 2 * pad)*scale;
      bg.setTransform(scale,0,0,scale,0,0);
      bg.fillStyle = '#fafaf8';
      bg.fillRect(0, 0, width, sheet.height);
      const dy = scrollY - start;
      const visible = r => r.bottom + dy >= 0 && r.top + dy < height+2*pad && r.width > 0;
      for (const el of root.querySelectorAll('img,.btn,button')) {
        const r = el.getBoundingClientRect();
        if (!visible(r)) continue;
        if (el.tagName === 'IMG') {
          if (!el.naturalWidth) continue;
          const src = new URL(el.currentSrc || el.src);
          if (src.protocol !== 'data:' && src.origin !== location.origin) continue;
          const cover = el.closest('.cover');
          bg.save();
          if (cover) {
            const b = cover.getBoundingClientRect();
            bg.beginPath();bg.rect(b.left-left,b.top+dy,b.width,b.height);bg.clip();
          }
          const scale = Math.max(r.width/el.naturalWidth,r.height/el.naturalHeight);
          const w = el.naturalWidth*scale, h = el.naturalHeight*scale;
          const [ox,oy]=getComputedStyle(el).objectPosition.split(' ').map(v=>parseFloat(v)/100);
          bg.drawImage(el,r.left-left+(r.width-w)*ox,r.top+dy+(r.height-h)*oy,w,h);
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
      try {
        strip=bg.getImageData(0,0,sheet.width,sheet.height).data;
      } catch (error) {
        if (error.name !== 'SecurityError') throw error;
        strip=null;
      }
    }
    return () => {
      const box = glass.getBoundingClientRect();
      if (!box.width) return;
      const density=devicePixelRatio>1?2:1;
      if (width !== glass.clientWidth || height !== glass.clientHeight || left !== box.left || density!==scale) {
        width=glass.clientWidth; height=glass.clientHeight; scale=density;
        left=box.left; start=-Infinity;
        prepare();
      }
      const y=scrollY+box.top;
      if (y<start+15 || y>start+2*pad-15) cache(y);
      const offset=Math.round((y-start)*scale);
      if (!strip) {
        // Local WebKit previews may draw a file image but prohibit reading its pixels.
        for (let row=0;row<height;row++) {
          const slope=(row+.5)*2/height-1;
          const rim=bend((1-Math.abs(slope))*height/2,height/2);
          const shift=strength(width,1)*.5*rim*Math.sign(slope);
          const inset=Math.abs(shift)*.72*scale;
          out.drawImage(sheet,inset,offset+(row-shift)*scale,sheet.width-2*inset,scale,
            0,row*scale,canvas.width,scale);
        }
        return;
      }
      const origin=offset*sheet.width*4;
      for(let i=0,j=0;i<buffer.data.length;i+=4,j+=3) {
        buffer.data[i]=strip[origin+offsets[j]];
        buffer.data[i+1]=strip[origin+offsets[j+1]];
        buffer.data[i+2]=strip[origin+offsets[j+2]];
      }
      out.putImageData(buffer,0,0);
    };
  }
  let pending = false, draw = null, last = -Infinity;
  function schedule() {
    if (!pending) {pending = true; requestAnimationFrame(update);}
  }
  function update() {
    pending = false;
    if (draw && last !== scrollY) draw();
    last = scrollY;
  }
  if (CSS.supports('backdrop-filter','url("#liquid")') && /Chrome|Chromium|Edg\//.test(navigator.userAgent)) lens();
  else draw = slices();
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{last=-Infinity;schedule();});
  schedule();
})();
