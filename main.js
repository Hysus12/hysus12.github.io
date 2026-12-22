const $ = s => document.querySelector(s);
const icon = (id, cls='') => `<svg class="i ${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const num = n => String(n).padStart(2, '0');
const link = (label, url, cls='') => `<a class="btn ${cls}" target="_blank" rel="noopener" href="${url}">${label}${icon('out')}</a>`;
const menu = $('.accounts');
if (location.protocol === 'file:') {
  for (const a of document.querySelectorAll('a[download]')) {
    a.removeAttribute('download');
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML = tr('預覽履歷','Résumé') + icon('out');
  }
}
document.addEventListener('click', e => {
  if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

const showcase = [
  // image, caption, report
  ['mini4', 'Mini4', 'mini4'],
  ['ssto', 'SSTO', 'ssto'],
  ['libra', 'LIBRA', 'magnus'],
  ['scorpio', 'SCORPIO III', 'magnus'],
  ['wheel', tr('反應輪','Reaction wheel'), 'wheel'],
  ['virgo', 'Virgo-Pilot', 'virgo']
];
let current = 0;
$('.pager .total').textContent = num(showcase.length);
function showProject(n) {
  current = (n + showcase.length) % showcase.length;
  const [key, name, project] = showcase[current];
  const img = $('#rocket-img');
  img.src = 'assets/hero-' + key + '.webp';
  clearTurn();
  img.alt = name + tr(' 3D 渲染圖',' 3D rendering');
  $('.rocket-link').href = $('.figure').href = '#' + project;
  $('.rocket-link').setAttribute('aria-label', tr('查看 ','View ') + name + tr(' 專案',' project'));
  $('.figure').innerHTML = `<span>FIG. ${num(current+1)}</span> ${name}`;
  $('.index').textContent = num(current+1);
}
$('.pager .round:first-child').onclick = () => swapModel(-1);
$('.pager .round:last-child').onclick = () => swapModel(1);

const percent = n => (100*n).toFixed(2) + '%';
function graph() {
  const {heuristic, ridge} = benchmark.question_year.metrics;
  const gain=((ridge.top_option_accuracy-heuristic.top_option_accuracy)*100).toFixed(2);
  const bars = [[tr('關鍵字基準','Baseline'),heuristic],[tr('嶺迴歸','Ridge'),ridge]];
  return `<div class="graph"><small>GSS　/　${benchmark.question_year.test} ${tr('筆測試資料','test cases')}</small><strong>${tr('最高票選項命中率','Top-choice accuracy')}</strong>
    ${bars.map(([label,m]) => `<div><span>${label}</span><em><i style="width:${percent(m.top_option_accuracy)}"></i></em><b>${percent(m.top_option_accuracy)}</b></div>`).join('')}
    <small>${tr('同題同年分組　·　提升','Question–year split · +')} ${gain} ${tr('個百分點','pp')}</small></div>`;
}
function cover(p) {
  if (p.id === 'priora') return graph();
  const play = p.id === 'thor' || p.videos || p.film || p.media[0][0].endsWith('.mp4');
  const thumb = ['tvc','outersky'].includes(p.id) ? p.cover || p.media[0][0] : 'thumbs/'+p.id+'.webp';
  return `<img loading="lazy" decoding="async" fetchpriority="low" src="assets/${thumb}" alt="">${play ? '<span class="play" aria-hidden="true"></span>' : ''}`;
}

const categories = english ? ['All','Aerospace','Hardware','Software','3D / AR','AI research'] : ['全部','航太實驗','硬體整合','軟體工具','3D / AR','AI 研究'];
$('#filters').innerHTML = categories.map((c,i) => `<button aria-pressed="${!i}">${c}</button>`).join('');
$('#projects').innerHTML = projects.map(p => `
  <a class="project ${p.id}" href="#${p.id}">
    <div class="cover">${cover(p)}</div>
    <div class="project-copy"><div class="meta">${p.category}<span>/</span>${p.year}</div>
    <h3>${p.title} <span>${p.subtitle}</span>${icon('out')}</h3>
    <p>${p.summary}</p></div>
  </a>`).join('');
$('#filters').onclick = e => {
  if (!e.target.matches('button')) return;
  const selected = e.target.textContent;
  for (const btn of $('#filters').children) btn.setAttribute('aria-pressed', btn === e.target);
  Array.from($('#projects').children).forEach((el,i) => {
    el.hidden = selected !== categories[0] && projects[i].category !== selected;
  });
  updateNav();
};

const dialog = $('#detail');
const article = dialog.querySelector('article');
function makerGallery() {
  return `<h4>${tr('MakerWorld 模型圖庫','MakerWorld gallery')}</h4><div class="prints">${prints.map(([name, slug]) =>
    `<a target="_blank" rel="noopener" href="https://makerworld.com/en/models/${slug}">
      <img loading="lazy" src="assets/maker-${slug.split('-')[0]}.webp" alt="">
      <span>${name} ${icon('out')}</span>
    </a>`).join('')}</div>`;
}
function rocketGallery() {
  return `<div class="models">${rockets.map(([key,name,repo,author,source])=>{
    return `<div>
      <img loading="lazy" src="assets/${key}.webp" alt="${name}">
      <div><h4>${name}</h4>
      <a class="credit" target="_blank" rel="noopener" href="https://sketchfab.com/3d-models/${source}">${tr('模型 ·','Model ·')} ${author} ↗</a></div>
      <div>${link('3D / AR','https://terakier116.github.io/'+repo+'/')}${link('GitHub','https://github.com/terakieR116/'+repo)}</div>
    </div>`;
  }).join('')}<p>${tr('所有火箭模型依 ','All rocket models are licensed under ')}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>${tr(' 授權使用。','.')}</p></div>`;
}
function youtubeVideos(p,t) {
  const clips = t.film ? [p.film] : p.videos;
  // Local files have no HTTP referrer for the YouTube player.
  const loop = t.loop && location.protocol !== 'file:';
  return `<div class="videos${t.film?' film':''}">${clips.map(([id,name,poster])=>{
    const url = (t.film?'https://www.youtube.com/watch?v=':'https://youtube.com/shorts/')+id;
    const player = loop
      ? `<iframe class="loop-clip" tabindex="-1" title="${name}" loading="lazy" allow="autoplay" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1&disablekb=1&fs=0"></iframe>`
      : `<button data-video="${id}" aria-label="${tr('播放','Play ')}${name}"><img loading="lazy" src="${poster ? 'assets/'+poster : 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'}" alt=""><span class="play"></span></button>`;
    return `<div>${player}<a href="${url}" target="_blank" rel="noopener">${name}${t.film?' · YouTube':''} ↗</a></div>`;
  }).join('')}</div>`;
}
let playerAPI;
function loopExcerpt(frame) {
  const start = Number(frame.dataset.start);
  let player, timer;
  if (!playerAPI) playerAPI = new Promise(resolve=>{
    if (window.YT?.Player) return resolve();
    window.onYouTubeIframeAPIReady = resolve;
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    document.head.append(script);
  });
  playerAPI.then(()=>{
    if (!frame.isConnected) return;
    // Playlist looping would restart the entire film.
    player = new YT.Player(frame,{events:{
      onReady:({target})=>{
        if (!frame.isConnected) return;
        target.mute();
        target.playVideo();
        timer = setInterval(()=>{
          if (target.getPlayerState()===1 && target.getDuration()>start &&
              target.getCurrentTime()>=target.getDuration()-.12) target.seekTo(start,true);
        },60);
      },
      onStateChange:({data,target})=>{
        if (data===0 && frame.isConnected) {
          target.seekTo(start,true);
          target.playVideo();
        }
      }
    }});
  });
  return ()=>{clearInterval(timer);player?.destroy();};
}
function relatedProjects(ids) {
  const rows=ids.map(id=>projects.find(p=>p.id===id));
  return `<h4>${tr('相關作品','Related projects')}</h4><div class="related">${rows.map(p=>`<a href="#${p.id}">${p.title} ${icon('right')}</a>`).join('')}</div>`;
}
const splits = english ? [['question_year','Question–year'],['group_aware','Question–year–group'],['temporal','Future years']] : [['question_year','同題同年'],['group_aware','同題同年同族群'],['temporal','跨年度']];
function comparisonPlot() {
  return `<div class="plot-area">
    <div class="legend"><span>${tr('關鍵字基準','Keyword baseline')}</span><span>${tr('嶺迴歸','Ridge regression')}</span></div>
    ${splits.map(([key,label])=>{
      const {test,metrics}=benchmark[key];
      return `<div class="plot-row"><div>${label}<small>n = ${test}</small></div>
        <div>${['heuristic','ridge'].map(m=>{
          const v=percent(metrics[m].top_option_accuracy);
          return `<div class="bar-line"><i style="width:${v}"></i><b>${v}</b></div>`;
        }).join('')}</div></div>`;
    }).join('')}
    <div class="plot-axis"><span>0</span><span>25</span><span>50</span><span>75</span><span>100%</span></div>
  </div>`;
}
function benchmarkTable(){
  return {
    table:tr('三種資料切分下的最高票命中率與分布誤差','Top-choice accuracy and distribution errors across three splits'),
    columns:[tr('測試集','Test split'),tr('方法','Method'),tr('命中率 ↑','Accuracy ↑'),'MAE ↓','JS ↓'],
    rows:splits.flatMap(([key,label])=>['heuristic','ridge'].map((name,i)=>{
      const m=benchmark[key].metrics[name];
      return [i?'':label,i?tr('嶺迴歸','Ridge'):tr('基準','Baseline'),percent(m.top_option_accuracy),(100*m.probability_mae).toFixed(2),m.js_divergence.toFixed(5)];
    })), numeric:true, paired:true,
    note:tr('MAE 的單位為百分點。JS 為 Jensen–Shannon 散度。箭頭表示各指標的較佳方向。樣本數以群體回答分布為單位。','MAE is in percentage points. JS denotes Jensen–Shannon divergence. Arrows indicate the preferred direction. Each sample represents one group response distribution.')
  };
}
function paperTable(t,n){
  return `<div class="tab-wrap"><table class="${t.numeric?'numbers':''} ${t.paired?'paired':''}">
    <caption><b>${tr('表','Table')} ${n}</b>${t.table}</caption>
    <thead><tr>${t.columns.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead>
    <tbody>${t.rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:!c?'':`<th ${t.paired?'rowspan="2"':''} scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody>
  </table>${t.note?`<div class="note">${tr('註　','Note. ')}${t.note}</div>`:''}</div>`;
}
function plate(p,t){
  const items=t.frames?t.labels.map((label,i)=>[t.frames+'-frame-'+(i+1)+'.jpg',label]):t.image?[[t.image,t.caption]]:t.plate.map(i=>p.media[i]);
  const type=t.frames?'sequence':t.image?'chart':'photos';
  return `<div class="plate ${type} cols-${items.length}">${items.map(([src,alt],i)=>{
    const img=`<img src="assets/${src}" alt="${alt}">`;
    const media=p.id==='wheel'?`<div class="wheel-frame">${img}</div>`:`<a href="assets/${src}" target="_blank" rel="noopener" title="${tr('檢視原圖','Open original')}">${img}</a>`;
    return `<div>${media}${t.labels?`<div class="sublabel">(${'abc'[i]}) ${t.labels[i]}</div>`:''}</div>`;
  }).join('')}</div>`;
}
function paperBody(p,report){
  let section=0,fig=0,tab=0,vid=0;
  return report.body.map(t=>{
    if(t.heading) return `<h3 class="paper-heading"><span>${++section}.</span> ${t.heading}</h3>`;
    if(typeof t==='string') return `<p>${t}</p>`;
    if(t.eq)return `<div class="equation"><div>${t.eq}</div><span>(${t.ref})</span></div>`;
    if(t.table||t.bench)return paperTable(t.bench?benchmarkTable():t,++tab);
    if(t.rocketGallery) return rocketGallery();
    if(t.film||t.videos)return youtubeVideos(p,t);
    if(t.excerpt){
      const url = 'https://www.youtube.com/watch?v='+t.excerpt+'&t='+t.start+'s';
      const embed = location.protocol==='file:' ? '' :
        `<iframe data-start="${t.start}" tabindex="-1" title="${t.caption}" allow="autoplay" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${t.excerpt}?start=${t.start}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&autoplay=1&mute=1&controls=0&playsinline=1&disablekb=1&fs=0"></iframe>`;
      return `<figure class="record excerpt">${embed}<figcaption><b>${tr('影片','Video')} ${++vid}</b>${t.caption} · <a href="${url}" target="_blank" rel="noopener">YouTube 00:47 ↗</a></figcaption></figure>`;
    }
    if(t.video!==undefined){
      const [file,label,poster=p.cover]=p.media[t.video];
      const playback = t.loop ? 'autoplay muted loop disablepictureinpicture' : 'controls';
      return `<figure class="record"><video src="assets/${file}" poster="assets/${poster}" aria-label="${label}" playsinline ${playback} preload="metadata"></video>
        <figcaption><b>${tr('影片','Video')} ${++vid}</b>${t.caption}</figcaption>
        ${p.id==='mini4'?tr('<button type="button" class="seek">▶　從 01:33 看手動擾動</button>','<button type="button" class="seek">▶ Disturbance at 01:33</button>'):''}
        </figure>`;
    }
    return `<figure>${t.comparison?comparisonPlot():plate(p,t)}
      <figcaption><b>${tr('圖','Figure')} ${++fig}</b>${t.comparison?tr('各測試集最高票選項命中率。三組均使用相同的百分比刻度。','Top-choice accuracy on a common scale across all three test splits.'):t.caption}</figcaption></figure>`;
  }).join('');
}
let releasePlayback;
function openProject(p) {
  const report=reports[p.id],index=num(projects.indexOf(p)+1);
  const refs=[...(report.sources||[])];
  const links=[...(p.links||[])];
  if(p.repo)links.push([p.repo+tr(' 原始碼',' source code'),'https://github.com/Hysus12/'+p.repo]);
  if(p.film)links.push([p.film[1],'https://www.youtube.com/watch?v='+p.film[0]]);
  if(p.videos)for(const [id,label] of p.videos)links.push([label,'https://youtube.com/shorts/'+id]);
  for(const [name,url] of links) refs.push(`<a href="${url}" target="_blank" rel="noopener">${name} ↗</a>`);
  $('.detail-bar span').textContent=tr('專案研究紀錄　/　','Project notes / ')+index;
  const pdfLink=$('.paper-file');
  pdfLink.hidden=!report.pdf;
  if(report.pdf) pdfLink.href=report.pdf;
  else pdfLink.removeAttribute('href');
  article.dataset.project=p.id;
  article.innerHTML=`<div class="paper-head">
    <div class="running-head"><span>${p.title}　/　${p.category}</span><span>${p.year}</span></div>
    <h2 id="project-name">${report.title}</h2>
    <div class="author">${tr('黃俊溢 <span>Jun Yi Huang</span>','Jun Yi Huang')}</div>
    <div class="abstract"><p><b>${tr('摘要','Abstract')}</b>${report.abstract}</p>
    <p class="keywords"><b>${tr('關鍵詞','Keywords')}</b>${report.keywords||p.tech.join(tr('、',', '))}</p></div></div>
    <div class="paper-body">${paperBody(p,report)}</div>
    ${refs.length?`<section class="references"><h3>${tr('參考資料與專案紀錄','References and records')}</h3><ol>${refs.map(r=>`<li>${r}</li>`).join('')}</ol></section>`:''}
    ${p.related ? relatedProjects(p.related) : ''}
    ${p.id==='outersky'?makerGallery():''}
    <a class="credit" href="${tr('credits.html','credits-en.html')}" target="_blank" rel="noopener">${tr('素材來源與授權','Credits and licenses')} ↗</a>`;
  if (p.id==='mini4') $('.seek').onclick=()=>{
    const video=$('.record video');
    video.currentTime=93;
    video.play().catch(()=>video.focus());
  };
  for (const btn of article.querySelectorAll('[data-video]')) {
    btn.onclick = () => {
      if (location.protocol === 'file:') {
        window.open(btn.parentElement.querySelector('a').href, '_blank', 'noopener');
        return;
      }
      const url = 'https://www.youtube-nocookie.com/embed/'+btn.dataset.video+'?autoplay=1';
      btn.outerHTML = `<iframe src="${url}" title="${btn.ariaLabel}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    };
  }

  dialog.showModal();
  if (p.id==='nervloop') releasePlayback=attachTraces(article.querySelector('video'));
  const excerpt = article.querySelector('.excerpt iframe');
  if (excerpt) releasePlayback=loopExcerpt(excerpt);
  dialog.scrollTop = 0;
}
function syncProject() {
  releasePlayback?.();
  releasePlayback = null;
  const hash = ({'#survey':'#priora', '#rocket':'#mission'})[location.hash] || location.hash;
  const p = projects.find(p => '#'+p.id === hash);
  if (p) openProject(p);
  else if (dialog.open) {
    dialog.close();
    article.replaceChildren();
  }
}
function dismiss() {
  if (history.state?.project) history.back();
  else {
    history.replaceState(null,'',location.href.split('#')[0]);
    syncProject();
  }
}
$('.print-report').onclick=()=>window.print();
dialog.oncancel = e => {e.preventDefault(); dismiss()};
dialog.onclick = e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
};
$('.detail-bar .round').onclick = dismiss;
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (projects.some(p => '#'+p.id === a.hash)) {
    e.preventDefault();
    if (dialog.open) history.replaceState(history.state,'',a.hash);
    else history.pushState({project:true},'',a.hash);
    syncProject();
    $('.detail-bar .round').focus({preventScroll:true});
  }
});
window.addEventListener('hashchange', syncProject);
syncProject();

const sections = Array.from(document.querySelectorAll('main > section'));
function updateNav() {
  const bottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
  const visible = bottom ? sections.at(-1) : sections.filter(s => s.getBoundingClientRect().top <= 120).at(-1);
  for (const a of document.querySelectorAll('nav a')) {
    if (a.hash === '#'+visible?.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('resize',updateNav);
updateNav();
