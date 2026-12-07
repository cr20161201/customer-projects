/* Shared offline timeline renderer. No network request is needed for local files. */
(() => {
  const config = window.INSPECTION_DEMO_DATA;
  const is4k = location.pathname.endsWith('index-4k.html');
  const rawStart = new URLSearchParams(location.search).get('start');
  const parsedStart = rawStart && Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/.test(rawStart) ? rawStart : rawStart + '+08:00');
  const origin = Number.isFinite(parsedStart) ? parsedStart : null;
  const elapsedOrigin = performance.now();
  const now = () => origin === null ? Date.now() : origin + performance.now() - elapsedOrigin;
  const parts = ms => new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date(ms)).split(' ');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const timestamp = value => value ? Date.parse(value) : Infinity;
  function snapshot(at) {
    const today = parts(at)[0];
    return config.records.filter(r => timestamp(r.inTime) <= at).map(r => {
      if(r.status==='已取消')return {...r,result:'',startTime:null,finishTime:null,outTime:null};
      const started = timestamp(r.startTime) <= at, done = started && timestamp(r.finishTime) <= at;
      return {...r,status:done?'已完成':started?'质检中':'待质检',result:done?r.result:'',startTime:started?r.startTime:null,finishTime:done?r.finishTime:null,outTime:done&&timestamp(r.outTime)<=at?r.outTime:null};
    }).filter(r => r.status !== '已完成' || parts(timestamp(r.finishTime))[0] === today).sort((a,b) => {
      const rank = {'已完成':0,'质检中':1,'待质检':2,'已取消':3};
      const diff = rank[a.status]-rank[b.status];
      const field = a.status==='已完成'?'finishTime':a.status==='质检中'?'startTime':'inTime';
      return diff || timestamp(b[field])-timestamp(a[field]);
    });
  }
  const cellTime = value => value ? parts(timestamp(value)).map((v,i)=>`<span class="${i?'time':'date'}-part">${esc(v)}</span>`).join('') : '';
  function header() {return `<header class="top"><div class="logo"><img src="SZ CHINA TEX WHITE LOGO-01.svg" alt="SHENZHEN CHINATEX"></div><div class="title">${esc(config.title)}<small>${esc(config.subtitle)}</small></div><div class="clock"></div></header>`;}
  function detail(rows) {
    const keys=['status','sample','customerStyle','style','version','color','size','result','technician','sales','inTime','startTime','finishTime','outTime'];
    const padded=rows.slice();while(padded.length<10)padded.push({});
    return `<div class="box tablebox"><table class="table"><thead><tr>${config.columns.map((h,i)=>`<th>${is4k&&i>=10?`<span>${esc(h.slice(0,-2))}</span><span>时间</span>`:esc(h)}</th>`).join('')}</tr></thead><tbody>${padded.map(r=>`<tr>${keys.map((k,i)=>{const value=r[k];const cls=i===0?({'已完成':'status-done','质检中':'status-doing','待质检':'status-pending'}[value]||''):i===7?(value==='通过'?'pass':value?'reject':''):'';return `<td class="${cls}">${i>=10?cellTime(value):esc(value)}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function summary(rows) {
    const done=rows.filter(r=>r.status==='已完成'),pass=done.filter(r=>r.result==='通过').length;
    const count=status=>rows.filter(r=>r.status===status).length;
    const metrics=[['质检通过率',done.length?Math.round(pass/done.length*100)+'%':'0%'],['已完成质检样衣件数',done.length],['质检通过件数',pass],['质检中样衣件数',count('质检中')],['待检样衣件数',count('待质检')],['质检拒绝件数',done.length-pass]];
    return `<div class="summary-layout"><div class="summary">${metrics.map(([label,value])=>`<div class="kpi"><strong>${value}</strong><span>${label}</span></div>`).join('')}</div><div class="box tablebox staff"><table class="table"><thead><tr><th>技术员</th><th>待检</th><th>质检中</th><th>完成</th></tr></thead><tbody>${config.technicians.slice().sort((a,b)=>a.localeCompare(b,'en')).map(name=>`<tr><td>${esc(name)}</td>${['待质检','质检中','已完成'].map(status=>`<td>${rows.filter(r=>r.technician===name&&r.status===status).length}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  }
  let slides=[], index=0, timer;
  function clock() {
    const at=now(),[date,time]=parts(at);
    const weekday=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',weekday:'long'}).format(new Date(at));
    document.querySelectorAll('.clock').forEach(el=>el.textContent=`${time}　${date.slice(5,7)}月${date.slice(8)}日　${weekday}`);
  }
  // Capture once per cycle. Page changes and the live clock never recompute rows.
  let cycleSnapshot;
  function beginCycle() {
    const capturedAt=now();
    cycleSnapshot={capturedAt,rows:snapshot(capturedAt)};
    const rows=cycleSnapshot.rows,pages=[];
    for(let i=0;i<Math.max(rows.length,1);i+=10)pages.push(detail(rows.slice(i,i+10)));
    pages.push(summary(rows));
    document.getElementById('deck').innerHTML=pages.map((body,i)=>`<section class="slide a ${i<pages.length-1?'detail-bold ':''}${i===0?'active':''}">${header()}${body}</section>`).join('');
    slides=[...document.querySelectorAll('.slide')];index=0;clock();fit();
  }
  function advance(direction=1) {
    // Refresh only when advancing past the summary, not when entering page one.
    if(direction>0&&index===slides.length-1){beginCycle();window.dispatchEvent(new CustomEvent('inspection-refresh',{detail:{capturedAt:cycleSnapshot.capturedAt}}));return;}
    index=(index+direction+slides.length)%slides.length;
    slides.forEach((el,i)=>el.classList.toggle('active',i===index));
  }
  function restart(){clearInterval(timer);timer=setInterval(()=>advance(),15000);}
  function fit(){const width=is4k?3840:2080,height=is4k?2160:1040,scale=Math.min(innerWidth/width,innerHeight/height),deck=document.getElementById('deck');deck.style.transform=`scale(${scale})`;deck.style.left=(innerWidth-width*scale)/2+'px';deck.style.top=(innerHeight-height*scale)/2+'px';}
  document.addEventListener('click',()=>{advance();restart();});
  document.addEventListener('keydown',e=>{if(['ArrowRight',' ','Enter','ArrowLeft'].includes(e.key)){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1);restart();}});
  addEventListener('resize',fit);
  window.InspectionTimeline={snapshot,now};
  beginCycle();restart();setInterval(clock,1000);
})();
