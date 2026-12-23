// Load the public recordings only when the hand study is open.
const traceLoads = {};
function loadTraces(src, name) {
  return traceLoads[src] ||= new Promise((resolve,reject)=>{
    const file = document.createElement('script');
    file.src = src;
    file.onload = () => resolve(window[name]);
    file.onerror = () => { delete traceLoads[src]; reject(); };
    document.head.append(file);
  });
}
function attachTraces(bench, control) {
  const disposers = [];
  for (const [video, src, name, render] of [
    [bench, 'assets/nervloop-traces.js', 'handTraces', renderTraces],
    [control, 'assets/nervloop-control-data.js', 'handControl', renderControl],
  ]) loadTraces(src, name).then(data=>{
    if (video.isConnected) disposers.push(render(video,data));
  },()=>{});
  return () => disposers.forEach(dispose=>dispose());
}
function renderControl(video,{emg,gestures}) {
  const panel = document.createElement('div');
  panel.className = 'hand-scope';
  const effects = tr('拖曳框選,右鍵,關閉選單,點擊,捲動頁面,切換桌面,播放,暫停,切回桌面',
    'Drag to select,Right-click,Close menu,Click,Scroll,Next desktop,Play,Pause,Previous desktop').split(',');
  const peaks = emg.map(row=>Math.max(...row.flat().map(Math.abs)));
  const seconds = emg[0].length/100;
  panel.innerHTML = `
    <div class="hand-title"><strong>${tr('EMG 肌電訊號','EMG Muscle signals')}</strong><span>6 CH　/　1,000 Hz</span></div>
    <canvas aria-label="${tr('手勢操作時的六通道表面肌電','Six surface EMG channels during computer control')}"></canvas>
    <div class="hand-marker"></div>
    <div class="hand-time"><span>${tr('辨識手勢','Recognized gesture')}　<b></b></span><time></time></div>`;
  video.after(panel);
  const waves = panel.querySelector('canvas');
  const cursor = panel.querySelector('.hand-marker');
  const current = panel.querySelector('b');
  const time = panel.querySelector('time');
  const left = 32, right = 10;
  function paint(){
    const t = Math.min(seconds,video.currentTime);
    time.textContent = t.toFixed(2)+' s';
    cursor.style.left = waves.offsetLeft+left+(waves.clientWidth-left-right)*t/seconds+'px';
    // Taps last a tenth of a second, so hold each label long enough to read.
    const at = gestures.findLastIndex(([from,to])=>t*1000>=from && t*1000<Math.max(to,from+900));
    current.textContent = at<0 ? '—' : effects[at];
  }
  function draw(){
    const w = waves.clientWidth, h = waves.clientHeight;
    if (!w) return;
    const dpr = Math.max(1, window.devicePixelRatio);
    waves.width = Math.round(w*dpr);
    waves.height = Math.round(h*dpr);
    const ctx = waves.getContext('2d');
    ctx.scale(dpr,dpr);
    ctx.font = '11px Manrope, sans-serif';
    ctx.fillStyle = '#b2bdc4';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const x = s => left+(w-left-right)*s/seconds;
    emg.forEach((row,i)=>{
      const y = (i+.5)*h/6, scale = .47*h/6/peaks[i];
      ctx.fillText('0'+(i+1), left-10, y);
      ctx.strokeStyle = '#84e3cd';
      ctx.beginPath();
      row.forEach(([low,high],j)=>{
        const px = x((j+.5)/100);
        ctx.moveTo(px,y-low*scale);
        ctx.lineTo(px,y-high*scale);
      });
      ctx.stroke();
    });
    cursor.style.top = waves.offsetTop+'px';
    cursor.style.height = h+'px';
    paint();
  }
  let raf;
  function tick(){
    cancelAnimationFrame(raf);
    paint();
    if(!video.paused && !video.ended) raf=requestAnimationFrame(tick);
  }
  const events = ['play','pause','seeked','seeking','ended'];
  for(const event of events) video.addEventListener(event,tick);
  function scrub(e){
    const fraction=(e.clientX-waves.getBoundingClientRect().left-left)/(waves.clientWidth-left-right);
    video.currentTime=seconds*Math.min(1,Math.max(0,fraction));
    paint();
  }
  waves.tabIndex=0;
  waves.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    waves.setPointerCapture(e.pointerId);
    scrub(e);
  };
  waves.onpointermove=e=>{ if(waves.hasPointerCapture(e.pointerId)) scrub(e); };
  waves.onkeydown=e=>{
    const step={ArrowRight:.2,ArrowLeft:-.2}[e.key];
    if(!step) return;
    e.preventDefault();
    video.currentTime=Math.min(seconds,Math.max(0,video.currentTime+step));
    paint();
  };
  const observer = new ResizeObserver(draw);
  observer.observe(panel);
  draw();
  tick();
  return ()=>{
    observer.disconnect();
    for(const event of events) video.removeEventListener(event,tick);
    cancelAnimationFrame(raf);
  };
}
function renderTraces(video,{emg,peaks,motors}) {
  const panel = document.createElement('div');
  panel.className = 'hand-scope';
  const names = tr('拇指外展,拇指屈曲,拇指指節,食指,中指,無名指,小指','Thumb spread,Thumb flexion,Thumb joint,Index,Middle,Ring,Little');
  panel.innerHTML = `
    <div class="hand-title"><strong>${tr('EMG 肌電訊號','EMG Muscle signals')}</strong><span>6 CH　/　1,000 Hz</span></div>
    <canvas aria-label="${tr('六通道表面肌電','Six surface EMG channels')}"></canvas>
    <div class="hand-values">
      <select aria-label="${tr('選擇馬達','Select motor')}">${names.split(',').map((n,i)=>'<option '+(i===3?'selected':'')+'>'+n+'</option>').join('')}</select>
      <span>${tr('指令','Command')} <b></b></span><span>${tr('回授','Position')} <b></b></span>
    </div>
    <canvas aria-label="${tr('馬達指令與位置回授','Motor command and position feedback')}"></canvas>
    <div class="hand-marker"><i></i><i></i></div>
    <div class="hand-time"><span>${tr('拖曳波形或用方向鍵回看','Drag the traces or use arrow keys')}</span><time></time></div>
    <small>${tr('各通道依自身峰值縮放，每 10 毫秒顯示濾波後的最小值與最大值。','Each channel uses its own peak scale. Each 10 ms interval shows the filtered minimum and maximum.')}</small>`;
  video.after(panel);
  const [waves,travel] = panel.querySelectorAll('canvas');
  const channel = panel.querySelector('select');
  const values = panel.querySelectorAll('b');
  const cursor = panel.querySelector('.hand-marker');
  const time = panel.querySelector('time');
  const left = 32, right = 10, bottom = 23, inset = 9;
  const colors = ['#ff8a53', '#71caff'];
  const start = 12000, seconds = 10;

  function grid(canvas, height, ticks) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = Math.max(1, window.devicePixelRatio);
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr,dpr);
    ctx.font = '11px Manrope, sans-serif';
    ctx.fillStyle = '#b2bdc4';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#ffffff19';
    const x = t => left + (w-left-right)*(t-start) / (seconds*1000);
    const step = w < 600 ? 2 : 1;
    ctx.beginPath();
    for (let i=0; i<=seconds; i+=step) {
      const px = x(start+i*1000);
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      if (ticks) {
        ctx.textAlign = i===seconds ? 'right' : 'center';
        ctx.fillText(i+'s', px, height+14);
      }
    }
    ctx.stroke();
    ctx.textAlign = 'right';
    return {ctx, x};
  }

  function drawSignals() {
    const h = waves.clientHeight;
    const {ctx,x} = grid(waves,h,false);
    emg.forEach((row, i) => {
      const y = (i+.5)*h/6;
      ctx.fillText('0'+(i+1), left-10, y);
      ctx.strokeStyle = '#89e2ce38';
      ctx.beginPath();
      ctx.moveTo(left,y);
      ctx.lineTo(waves.clientWidth-right,y);
      ctx.stroke();
      ctx.strokeStyle = '#84e3cd';
      ctx.beginPath();
      const scale = .47*h/6/peaks[i];
      for (let j=0; j<row.length; j++) {
        const px = x(start+j*10+5);
        ctx.moveTo(px,y-row[j][0]*scale);
        ctx.lineTo(px,y-row[j][1]*scale);
      }
      ctx.stroke();
    });
  }

  function drawTravel() {
    const h = travel.clientHeight-bottom;
    const {ctx,x} = grid(travel,h,true);
    const y = pct => h-inset - (h-2*inset)*pct/100;
    for (const value of [0,50,100]) {
      ctx.fillText(value+'%', left-4, y(value));
      ctx.beginPath();
      ctx.moveTo(left, y(value));
      ctx.lineTo(travel.clientWidth-right, y(value));
      ctx.stroke();
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(left,0,travel.clientWidth-left-right,h);
    ctx.clip();
    colors.forEach((color,i) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.setLineDash(i ? [] : [5,3]);
      ctx.beginPath();
      let last = -Infinity;
      for (const row of motors) {
        if (row[i+1] === null) {
          last = -Infinity;
          continue;
        }
        const px = x(row[0]), py = y(row[i+1][channel.selectedIndex]);
        if (row[0]-last > 100) ctx.moveTo(px,py);
        else ctx.lineTo(px,py);
        last = row[0];
      }
      ctx.stroke();
    });
    ctx.restore();
  }


  let raf;
  function paint(){
    const t = Math.min(seconds,video.currentTime);
    const ms = start+t*1000;
    const row = motors.findLast(r=>r[0]<=ms);
    time.textContent = t.toFixed(2)+' s';
    cursor.style.left = waves.offsetLeft+left+(waves.clientWidth-left-right)*t/seconds+'px';
    values.forEach((value,i)=>{
      const pct = row && ms-row[0]<100 ? row[i+1]?.[channel.selectedIndex] : undefined;
      value.textContent = pct == null ? '—' : pct.toFixed(1)+'%';
      const dot = cursor.children[i];
      dot.hidden = pct == null;
      if (!dot.hidden) dot.style.bottom = inset+(travel.clientHeight-bottom-2*inset)*pct/100+'px';
    });
    for(const c of [waves,travel]) c.setAttribute('aria-valuenow',t.toFixed(2));
  }
  function redraw(){
    if(!waves.clientWidth) return;
    drawSignals();
    drawTravel();
    cursor.style.top = waves.offsetTop+'px';
    cursor.style.height = travel.offsetTop+travel.clientHeight-bottom-waves.offsetTop+'px';
    paint();
  }
  const observer = new ResizeObserver(redraw);
  observer.observe(panel);
  observer.observe(travel);
  channel.onchange = redraw;
  function tick(){
    cancelAnimationFrame(raf);
    paint();
    if(!video.paused && !video.ended) raf=requestAnimationFrame(tick);
  }
  for(const event of ['play','pause','seeked','seeking','ended']) video.addEventListener(event,tick);
  for(const c of [waves,travel]){
    c.tabIndex=0;
    c.setAttribute('role','slider');
    c.setAttribute('aria-valuemin','0');
    c.setAttribute('aria-valuemax','10');
    function scrub(e){
      const fraction=(e.clientX-c.getBoundingClientRect().left-left)/(c.clientWidth-left-right);
      video.currentTime=seconds*Math.min(1,Math.max(0,fraction));
      paint();
    }
    c.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0) return;
      c.setPointerCapture(e.pointerId);
      scrub(e);
    };
    c.onpointermove=e=>{ if(c.hasPointerCapture(e.pointerId)) scrub(e); };
    c.onkeydown=e=>{
      const t=video.currentTime;
      const target={ArrowRight:t+.1,ArrowLeft:t-.1,Home:0,End:seconds}[e.key];
      if(typeof target!=='number') return;
      e.preventDefault();
      video.currentTime=Math.min(seconds,Math.max(0,target));
      paint();
    };
  }
  redraw();
  tick();
  return ()=>{
    observer.disconnect();
    for(const event of ['play','pause','seeked','seeking','ended']) video.removeEventListener(event,tick);
    cancelAnimationFrame(raf);
  };
}

