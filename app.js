'use strict';
const META={"counts": {"hafez": 495, "khayyam": 178, "saadi": 521, "saadighazal": 637, "ferdousi": 857, "shams": 3230, "masnavi": 972}, "tracks": ["audio/1.mp3", "audio/2.mp3", "audio/3.mp3"]}, ART={"hafez": {"id": 446175, "fa": "برگی خوشنویسی از گزیدهٔ شعر سعدی و حافظ، سدهٔ ۹ هـ.ق"}, "rose": {"id": 446218, "fa": "مخمل گل‌دار ایرانی، سدهٔ ۱۷ میلادی"}, "garden": {"id": 455034, "fa": "مجلس باغ، برگی از کلیات سعدی"}, "frontis": {"id": 452669, "fa": "سرلوح مُذَهَّب بوستان سعدی، ۱۵۱۴ میلادی"}, "rudabeh": {"id": 452116, "fa": "رودابه و زال، شاهنامهٔ شاه تهماسب"}, "rostam": {"id": 446293, "fa": "رخش رستم را از شیر می‌رهاند، شاهنامه"}, "zahhak": {"id": 452113, "fa": "ضحاک و خوابگزاران، شاهنامهٔ شاه تهماسب"}, "bijan": {"id": 451782, "fa": "رستم بیژن را از چاه می‌رهاند، شاهنامه"}, "simorgh": {"id": 452627, "fa": "زال در آشیان سیمرغ، شاهنامه، سدهٔ ۱۴ میلادی"}, "farhad": {"id": 446595, "fa": "فرهاد و شیرین، خمسهٔ نظامی، ۱۵۲۴ میلادی"}, "leyli": {"id": 446603, "fa": "لیلی و مجنون در مکتب، خمسهٔ نظامی"}}, INLINE=null;
const POETS={
 hafez:{n:'حافظ',b:'غزلیات',c:'#6fd8de',packs:['hafez'],art:['hafez']},
 khayyam:{n:'خیام',b:'رباعیات',c:'#f0a9a2',packs:['khayyam'],art:['rose']},
 saadi:{n:'سعدی',b:'غزلیات، گلستان و بوستان',c:'#9fdcb8',packs:['saadi','saadighazal'],art:['garden','frontis']},
 ferdousi:{n:'فردوسی',b:'شاهنامه',c:'#f0c56f',packs:['ferdousi'],art:['rudabeh','rostam','zahhak','bijan','simorgh']},
 moulavi:{n:'مولانا',b:'دیوان شمس و مثنوی',c:'#c6bdfa',packs:['shams','masnavi'],art:['leyli']}};
const CHANNEL='https://t.me/WeWroom';
const $=s=>document.querySelector(s),app=$('#app');
const fa=n=>Number(n).toLocaleString('fa-IR',{useGrouping:false});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const src=k=>INLINE?INLINE[k]:`img/${k}.webp`;
const count=(packs)=>packs.reduce((s,p)=>s+META.counts[p],0);
const TOTAL=count(Object.keys(META.counts));
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}

/* ---------- انتخاب منصفانه ---------- */
function randomIndex(n){
  const limit=Math.floor(4294967296/n)*n,a=new Uint32Array(1);
  do crypto.getRandomValues(a);while(a[0]>=limit);   // Rejection sampling
  return a[0]%n;
}
/* همهٔ قطعه‌های داده‌شده شانس برابر دارند */
function pickFrom(packs){let i=randomIndex(count(packs));for(const p of packs){if(i<META.counts[p])return[p,i];i-=META.counts[p]}}

/* ---------- داده ---------- */
const cache={};
function load(p){
  return cache[p]||=(async()=>{
    const tag=document.getElementById('pack-'+p);let buf;
    if(tag)buf=Uint8Array.from(atob(tag.textContent),c=>c.charCodeAt(0));
    else{const r=await fetch(`data/${p}.bin`);if(!r.ok)throw new Error(r.status);buf=await r.arrayBuffer()}
    return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  })().catch(e=>{delete cache[p];throw e});
}
let EDITS={};
if(!INLINE&&location.protocol.startsWith('http'))fetch('edits.json').then(r=>r.ok?r.json():{}).then(j=>EDITS=j).catch(()=>{});

/* ---------- تنظیمات (تنها چیزی که روی دستگاه می‌ماند) ---------- */
let cfg={theme:'night',fx:true,music:true,vol:.4,calm:false,track:0,fair:'poem'};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('ww2')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('ww2',JSON.stringify(cfg))}catch{}};
function apply(){
  document.documentElement.dataset.theme=cfg.theme;document.body.classList.toggle('calm',cfg.calm);
  $('meta[name=theme-color]').content={night:'#0a1a22',paper:'#f4eee2',teal:'#05667f'}[cfg.theme];
  $('#snd').innerHTML=`<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>${cfg.music?'':'<path d="M3 3l18 18"/>'}</svg>`;
  $('#snd').setAttribute('aria-pressed',cfg.music);
}

/* ---------- صدا ---------- */
let ac,master,track,unlocked=false;
function audio(){ac||=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}
function tone(f,t,v,d,out,type){const c=audio(),o=c.createOscillator(),g=c.createGain();o.type=type||'triangle';o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out||c.destination);o.start(t);o.stop(t+d+.05)}
const sTap=()=>{if(cfg.fx)tone(784,audio().currentTime,.05,.2)};
const santur=(f,t,v,out)=>{tone(f,t,v,1.9,out);tone(f*1.003,t,v*.7,1.5,out);tone(f*2,t,v*.25,.7,out,'sine');tone(f*3.01,t,v*.08,.35,out,'sine')};
function sChime(){if(!cfg.fx)return;const t=audio().currentTime;[293.7,392,440,587.3].forEach((f,i)=>santur(f,t+i*.12,.07))}
function sPage(){if(!cfg.fx)return;const c=audio();for(let k=0;k<4;k++){const len=c.sampleRate*.24|0,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/len)**2; // فقط صدا؛ ربطی به فال ندارد
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1800+k*600;f.Q.value=.6;g.gain.value=.2;s.connect(f).connect(g).connect(c.destination);s.start(c.currentTime+k*.22)}}
function stopMusic(){if(track)track.pause()}
function playMusic(){
  if(!unlocked||!cfg.music||document.hidden)return;
  if(!track){track=new Audio();track.loop=true;track.preload='none'}
  const url=META.tracks[cfg.track]||META.tracks[0];
  if(track.dataset.u!==String(cfg.track)){track.dataset.u=cfg.track;track.src=url}
  track.volume=cfg.vol;track.play().catch(()=>{});
}
function setMusic(on){cfg.music=on;save();apply();on?playMusic():stopMusic()}
document.addEventListener('visibilitychange',()=>document.hidden?stopMusic():playMusic());
function unlock(e){if(unlocked)return;unlocked=true;if(!e.target.closest('#snd'))playMusic()}
addEventListener('click',unlock,true);

/* ---------- تعبیر موضوعی ---------- */
const THEMES=[
['امید و گشایش',/امید|بهار|مژده|نوید|گشایش|شادی|شادمانی|وصال|سپیده/g,['نشانهٔ گشایش در این شعر پررنگ است. کاری را که نیمه‌تمام مانده با دلِ روشن‌تر دنبال کن.','روزنه‌ای تازه می‌تواند پیدا شود، به شرطی که خودت هم قدمی برداری.']],
['صبر و دوری',/صبر|شکیب|فراق|هجر|دوری|انتظار|جدایی/g,['آنچه می‌خواهی شاید زمان بیشتری بخواهد. صبر کن، ولی دست روی دست نگذار.','دلتنگی‌ات نشان می‌دهد چه چیزی برایت ارزش دارد. عجله نکن و راه گفت‌وگو را باز بگذار.']],
['عشق و دل‌بستگی',/عشق|عاشق|معشوق|دلبر|یار|مهر/g,['دلت در کار است. با صداقت پیش برو و انتظارهایت را روشن کن.','دل‌بستگی نیرو می‌دهد و آسیب‌پذیر هم می‌کند. هر دو را ببین.']],
['گذر عمر',/مرگ|عمر|فانی|ناپایدار|گذرا|خاک|روزگار/g,['فرصت همیشگی نیست. آنچه واقعاً مهم است را به فردا نسپار.','از نگرانیِ چیزهای رفتنی کم کن و قدر امروز و آدم‌های کنارت را بدان.']],
['راستی و یک‌رنگی',/ریا|دروغ|راستی|صداقت|زهد|فریب|نیرنگ/g,['ظاهر کارها ممکن است با باطنشان فرق داشته باشد. خودت یک‌رنگ بمان و بسنج.','راستی شاید کوتاه‌ترین راه نباشد، ولی مطمئن‌ترین است.']],
['خرد و تدبیر',/خرد|دانش|عقل|تدبیر|اندیشه|مشورت|پند/g,['پیش از تصمیم، مشورت کن و همهٔ جوانب را ببین.','پندی در این ماجراست. با آرامش و حساب‌وکتاب جلو برو.']],
['داد و مسئولیت',/پادشاه|شاه|عدل|داد|ستم|ظلم|فرمان|رعیت/g,['اختیاری که داری مسئولیت هم دارد. انصاف را در حقِ زیردست و همراه نگه دار.','نتیجهٔ کارِ بی‌انصافانه برمی‌گردد. عادلانه تصمیم بگیر.']],
['دلیری و ایستادگی',/نبرد|جنگ|پهلوان|رستم|سپاه|دلیر|دشمن/g,['چالشی پیش رویت است. دلیر باش، ولی پیش از درگیر شدن راه‌های آشتی را بسنج.','توانِ ایستادگی داری. غرور را از شجاعت جدا کن.']],
['بخشش و قناعت',/بخشش|کرم|سخاوت|قناعت|احسان|نیکی|درویش|فقر|مال/g,['نیکیِ کوچک اثرش می‌ماند. آنچه از دستت برمی‌آید دریغ نکن.','آرامش در اندازه نگه داشتن است. پیش از خواستنِ بیشتر، داشته‌هایت را ببین.']],
['شناخت خود',/نفس|روح|جان|حقیقت|خدا|حق|درون|غرور/g,['پاسخ را پیش از بیرون، در درون خودت جست‌وجو کن.','چیزی که تو را عقب نگه داشته شاید عادت یا غرور خودت باشد. آرام و صادقانه ببینش.']]];
function tabir(it){
  if(it.f)return['تعبیر اختصاصی این غزل',it.f];
  const text=it.s+' '+it.v.map(x=>x[1]).join(' ');
  let best=THEMES[9],n=0;for(const t of THEMES){const c=(it.s.match(t[1])||[]).length*3+(text.match(t[1])||[]).length/4;if(c>n){n=c;best=t}}
  return['تعبیر کلی، بر پایهٔ حال‌وهوای «'+best[0]+'»',best[2][it.u.length+it.v.length&1]];
}

/* ---------- صفحه‌ها ---------- */
const LOGO=`<svg class="logo" viewBox="0 0 800 800" role="img" aria-label="لوگوی White Wave"><circle cx="397" cy="398" r="361" style="stroke:#2b2f33;stroke-width:10"/><path style="stroke:#fff;stroke-width:13" d="M94 426C128 377 170 338 210 338C255 338 280 368 305 400L352 460C385 503 415 528 455 528C505 528 535 495 560 455L598 395C618 362 632 337 651 337C677 338 687 375 687 421"/><circle class="dot" cx="395" cy="431" r="17" style="fill:#fff;stroke:none"/></svg>`;
let token=0,here='home';
function view(html,name,deep){
  token++;stopSpeak();here=name;
  const d=document.createElement('div');d.className='view';d.innerHTML=html;app.replaceChildren(d);scrollTo(0,0);
  $('#back').hidden=name==='home';
  document.querySelectorAll('nav button').forEach(b=>b.dataset.nav===name?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  if(deep)try{if(!history.state)history.pushState(1,'')}catch{}
  return d;
}
addEventListener('popstate',()=>home());
const goHome=()=>{try{if(history.state){history.back();return}}catch{}home()};
function home(){
  const card=(k,p,i,wide)=>`<button class="poster${wide?' wide':''}" data-m="${k}" style="--c:${p.c};animation-delay:${i*.07}s"><img src="${src(p.art[0])}" alt=""><span><b>${p.n}</b><small>${p.b}</small><small>${fa(wide?TOTAL:count(p.packs))} قطعه</small></span></button>`;
  const v=view(`${LOGO}<h1>موج سفید</h1><p class="mut">نیت کن، و بگذار موج شعری برایت بیاورد</p><div class="posters">${
    card('all',{n:'فال ترکیبی',b:'از میان هر پنج شاعر',c:'var(--gold,#e0c07c)',art:['farhad']},0,true)}${Object.entries(POETS).map(([k,p],i)=>card(k,p,i+1)).join('')}</div>
  <footer>مالک پروژه و طراح لوگو: صاحب کانال White Wave<br><a href="${CHANNEL}" target="_blank" rel="noopener noreferrer" dir="ltr">${CHANNEL}</a></footer>`,'home');
  v.onclick=e=>{const b=e.target.closest('[data-m]');if(b){sTap();intent(b.dataset.m)}};
}
const SUB={saadi:[['همه',['saadi','saadighazal']],['غزلیات',['saadighazal']],['گلستان و بوستان',['saadi']]],moulavi:[['همه',['shams','masnavi']],['دیوان شمس',['shams']],['مثنوی',['masnavi']]]};
const artOf=m=>m==='all'?['farhad']:POETS[m].art;
function intent(mode,sub=0){
  const p=POETS[mode],subs=SUB[mode],packs=mode==='all'?[]:subs?subs[sub][1]:p.packs,a=artOf(mode);
  packs.forEach(x=>load(x).catch(()=>{}));
  const v=view(`<div class="hero"><img src="${src(a[0])}" alt=""></div><div class="title"><h2>${mode==='all'?'فال ترکیبی':'فال '+p.n}</h2>
  ${subs?`<div class="chips">${subs.map((s,i)=>`<button data-s="${i}" aria-pressed="${i===sub}">${s[0]}</button>`).join('')}</div>`:''}
  <p class="mut">${fa(mode==='all'?TOTAL:count(packs))} قطعه<br>چشم‌هایت را ببند، نیت کن و نقطه را لمس کن</p><button class="intent" aria-label="گرفتن فال"><i></i></button></div>`,'intent',true);
  v.onclick=e=>{const s=e.target.closest('[data-s]');if(s){sTap();intent(mode,+s.dataset.s)}else if(e.target.closest('.intent'))reveal(mode,sub)};
}
async function draw(mode,sub){
  let packs;
  if(mode!=='all')packs=SUB[mode]?SUB[mode][sub][1]:POETS[mode].packs;
  else if(cfg.fair==='poet'){const k=Object.keys(POETS);packs=POETS[k[randomIndex(k.length)]].packs}
  else packs=Object.values(POETS).flatMap(p=>p.packs);
  const[pack,i]=pickFrom(packs),list=await load(pack);
  return{pack,i,list,it:{...list[i],...EDITS[list[i].u]},poet:Object.keys(POETS).find(k=>POETS[k].packs.includes(pack))};
}
async function reveal(mode,sub){
  const a=artOf(mode);sPage();
  view(`<div class="stage"><div class="book"><div class="page r"><img src="${src(a[0])}" alt=""></div><div class="page l"><div class="lines"></div></div>${[0,1,2,3].map(k=>`<div class="page leaf" style="animation-delay:${k*.24}s;z-index:${9-k}"><div class="lines"></div></div>`).join('')}</div></div><p class="mut">ورق می‌خورد…</p>`,'intent',true);
  const me=token;
  try{
    const[r]=await Promise.all([draw(mode,sub),new Promise(ok=>setTimeout(ok,cfg.calm?150:1600))]);
    if(me!==token)return;sChime();result(mode,sub,r);
  }catch(err){console.warn(err);if(me!==token)return;
    view(`<p style="margin-top:60px">متن بارگذاری نشد. اتصال را بررسی کن یا مرورگر را به‌روز کن.</p><div class="acts"><button class="btn main">تلاش دوباره</button></div>`,'intent',true).querySelector('button').onclick=()=>reveal(mode,sub)}
}
function couplets(it){
  const g=[];for(const[pos,text,ci]of it.v){const last=g[g.length-1];if(last&&last.ci===ci)last.t.push(text);else g.push({ci,t:[text],p:pos==='Paragraph'})}
  return g;
}
const plain=it=>couplets(it).map(c=>c.t.join('\n')).join('\n\n');
function result(mode,sub,r){
  const{it,poet,pack,i,list}=r,p=POETS[poet],G=couplets(it),[label,f]=tabir(it);
  const a=p.art[i%p.art.length],c=ART[a];
  const witness=pack==='hafez'?couplets(list[(i+1)%list.length])[0].t:null;
  const v=view(`<div class="hero"><img src="${src(a)}" alt="${esc(c.fa)}"></div><div class="title"><h2>${p.n}</h2><p class="mut">${esc(it.t)}</p></div>
  <div class="sheet"><div class="tabs" role="tablist"><button role="tab" data-t="0" aria-selected="true">متن شعر</button><button role="tab" data-t="1" aria-selected="false">معنی</button><button role="tab" data-t="2" aria-selected="false">تعبیر فال</button></div>
  <section><p class="mut">برای دیدن معنی، روی هر بیت بزن</p>${G.map((g,k)=>`<button class="beyt${g.p?' prose':''}" data-i="${k}" aria-expanded="false" style="animation-delay:${Math.min(k,10)*.1}s">${g.t.map(t=>`<span>${esc(t)}</span>`).join('')}</button>`).join('')}</section>
  <section hidden><div class="box"><span class="tag">${it.ai?'خلاصهٔ گنجور · تولید با هوش مصنوعی':'خلاصه از گنجور'}</span><p>${esc(it.s)}</p></div></section>
  <section hidden><div class="box"><span class="tag">${esc(label)}</span><p>${esc(f)}</p></div>${witness?`<div class="box"><span class="tag">شاهد فال (مطلع غزل بعدی)</span>${witness.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`:''}<p class="mut">فال برای سرگرمی و تأمل است، نه پیش‌بینی آینده.</p></section></div>
  <div class="acts"><button class="btn main" data-a="again">فال دوباره</button><button class="btn" data-a="card">کارت تصویری</button><button class="btn" data-a="share">اشتراک متن</button><button class="btn" data-a="copy">کپی</button>${voice()?'<button class="btn" data-a="read">خوانش دستگاه</button>':''}</div>
  <p class="cap">منبع متن: ${esc(it.src)} · <a href="https://ganjoor.net${esc(it.u)}" target="_blank" rel="noopener noreferrer">دیدن و شنیدن در گنجور</a>${poet==='khayyam'?'<br>انتساب برخی رباعیات به خیام محل بحث است.':''}<br>نگاره (تزئینی): ${esc(c.fa)}، موزهٔ متروپولیتن، مالکیت عمومی</p>`,'result',true);
  const secs=v.querySelectorAll('section'),full=`${it.t}\n\n${plain(it)}\n\nWhite Wave | ${CHANNEL}`;
  v.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;sTap();
    if(b.dataset.t!==undefined){v.querySelectorAll('[role=tab]').forEach(x=>x.setAttribute('aria-selected',x===b));secs.forEach((s,k)=>s.hidden=k!==+b.dataset.t)}
    else if(b.dataset.i!==undefined){const open=b.classList.toggle('open');b.setAttribute('aria-expanded',open);
      if(open){const m=it.m[G[b.dataset.i].ci];const d=document.createElement('div');d.className='mean';d.textContent=m?m+(it.ai?' (هوش مصنوعی)':''):'برای این بیت شرحی ثبت نشده.';b.after(d)}else b.nextElementSibling.remove()}
    else if(b.dataset.a==='again')intent(mode,sub);
    else if(b.dataset.a==='copy')copy(full);
    else if(b.dataset.a==='share')share({title:'فال White Wave',text:full.slice(0,3500)},full);
    else if(b.dataset.a==='card')card(p,it,a).catch(()=>toast('ساخت کارت ممکن نشد'));
    else if(b.dataset.a==='read')speak(plain(it));
  };
}

/* ---------- کپی، اشتراک، کارت ---------- */
function sheet(html){const d=$('#set');d.innerHTML=html+'<div class="acts"><button type="button" class="btn main" data-close>بستن</button></div>';if(!d.open)d.showModal?d.showModal():d.setAttribute('open','');return d}
function closeSheet(){const d=$('#set');d.close?d.close():d.removeAttribute('open')}
$('#set').addEventListener('click',e=>{if(e.target.closest('[data-close]')||e.target===e.currentTarget&&e.clientY<e.currentTarget.getBoundingClientRect().top)closeSheet()});
async function copy(t){
  try{await navigator.clipboard.writeText(t);return toast('کپی شد')}catch{}
  const x=sheet(`<p>متن را نگه دار و کپی کن:</p><textarea readonly></textarea>`).querySelector('textarea');x.value=t;x.select();
  try{if(document.execCommand('copy')){closeSheet();toast('کپی شد')}}catch{}
}
async function share(data,fallback){
  if(!navigator.share)return copy(fallback);
  try{await navigator.share(data)}catch(e){if(e.name!=='AbortError')copy(fallback)}
}
const image=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
async function card(p,it,a){
  await Promise.all([document.fonts.load('600 80px nasta','حافظ'),document.fonts.load('40px vazir','متن')]).catch(()=>{});
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const art=await image(src(a)),s=Math.max(W/art.width,620/art.height);
  x.fillStyle='#0a1a22';x.fillRect(0,0,W,H);x.drawImage(art,(W-art.width*s)/2,(620-art.height*s)/3,art.width*s,art.height*s);
  const gr=x.createLinearGradient(0,280,0,640);gr.addColorStop(0,'#0a1a2200');gr.addColorStop(1,'#0a1a22');x.fillStyle=gr;x.fillRect(0,280,W,360);x.fillRect(0,636,W,H-636);
  x.strokeStyle='#e0c07c';x.lineWidth=3;x.strokeRect(30,30,W-60,H-60);
  x.textAlign='center';x.direction='rtl';x.fillStyle='#e0c07c';x.font='600 76px nasta';x.fillText('فال '+p.n,W/2,640);
  x.fillStyle='#f1f7f7';x.font='38px vazir';let y=760;
  const lines=[];for(const g of couplets(it).slice(0,3)){for(const t of g.t){let line='';for(const w of t.split(/\s+/)){if(x.measureText(line+' '+w).width>940&&line){lines.push(line);line=w}else line=line?line+' '+w:w}lines.push(line)}lines.push('')}
  for(const l of lines.slice(0,9)){x.fillText(l,W/2,y);y+=l?62:26}
  x.fillStyle='#0686a8';x.beginPath();x.arc(W/2,1215,52,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(W/2-36,1218);x.bezierCurveTo(W/2-14,1188,W/2-6,1210,W/2+2,1222);x.bezierCurveTo(W/2+14,1240,W/2+22,1208,W/2+36,1212);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(W/2,1215,5,0,7);x.fill();
  x.fillStyle='#a3bec5';x.direction='ltr';x.font='28px vazir';x.fillText('White Wave  ·  t.me/WeWroom',W/2,1300);
  const blob=await new Promise(ok=>cv.toBlob(ok,'image/png')),url=cv.toDataURL('image/jpeg',.9);
  const file=new File([blob],'white-wave-fal.png',{type:'image/png'});
  const d=sheet(`<img src="${url}" alt="کارت فال"><p class="mut">برای ذخیره، تصویر را نگه دار.</p><div class="acts"><button type="button" class="btn" id="sendcard">اشتراک تصویر</button><a class="btn" download="white-wave-fal.jpg" href="${url}">دانلود</a></div>`);
  d.querySelector('#sendcard').onclick=async()=>{try{if(!navigator.canShare?.({files:[file]}))throw 0;await navigator.share({files:[file]})}catch(e){if(e?.name!=='AbortError')toast('تصویر را نگه دار و ذخیره کن')}};
}
const voice=()=>window.speechSynthesis&&speechSynthesis.getVoices().find(v=>/^fa/i.test(v.lang));
function stopSpeak(){window.speechSynthesis&&speechSynthesis.cancel()}
function speak(t){if(speechSynthesis.speaking)return stopSpeak();const u=new SpeechSynthesisUtterance(t);u.voice=voice();u.lang='fa-IR';u.rate=.85;speechSynthesis.speak(u)}

function about(){
  view(`<h2>دربارهٔ White Wave</h2><div class="box"><p>فال ادبی فارسی، بخشی از کانال White Wave.</p><p>مالک پروژه: صاحب کانال White Wave<br>طراحی لوگو: صاحب پروژه<br><a href="${CHANNEL}" target="_blank" rel="noopener noreferrer" dir="ltr">${CHANNEL}</a></p></div>
  <div class="box"><p><b>انتخاب تصادفی:</b> با مولد امن مرورگر و بدون سوگیری. هر قطعه در مجموعهٔ انتخابی شانس برابر دارد و تکرار ممکن است.</p></div>
  <div class="box"><p><b>متن و معنی:</b> <a href="https://ganjoor.net" target="_blank" rel="noopener noreferrer">گنجور</a>، مجوز CC BY-NC-SA 4.0. بسیاری از معنی‌ها با هوش مصنوعی تولید شده‌اند. تعبیرها هم با کمک هوش مصنوعی نوشته شده‌اند.</p></div>
  <div class="box"><p><b>نگاره‌ها</b> (موزهٔ متروپولیتن، CC0):</p>${Object.values(ART).map(c=>`<p class="mut"><a href="https://www.metmuseum.org/art/collection/search/${c.id}" target="_blank" rel="noopener noreferrer">${esc(c.fa)}</a></p>`).join('')}</div>
  <div class="box"><p><b>موسیقی:</b> <span class="mut" dir="auto">Morning meditation از Ondrosik، Sheva Desert از Art Flower، Mystical song از Dorfi (بی‌کلام، مجوز CC0 از Free Music Archive؛ کوتاه‌شده).</span></p></div>
  <div class="box"><p><b>حریم خصوصی:</b> بدون حساب کاربری، تبلیغ و ردیابی. فقط تنظیمات روی دستگاه خودت می‌ماند.</p></div>`,'about',true);
}
function settings(){
  const ck=(k,n)=>`<label>${n}<input type="checkbox" data-k="${k}" ${cfg[k]?'checked':''}></label>`;
  const d=sheet(`<label>تم<select data-k="theme"><option value="night">شب ایرانی</option><option value="paper">کاغذ و مرکب</option><option value="teal">فیروزه‌ای</option></select></label>
  ${ck('music','موسیقی پس‌زمینه')}<label>قطعهٔ موسیقی<select data-k="track">${['آرام و مراقبه‌ای','حال‌وهوای کویر','رازآلود'].map((n,i)=>`<option value="${i}" ${+cfg.track===i?'selected':''}>${n}</option>`).join('')}</select></label><label>صدای موسیقی<input type="range" min="0" max="1" step=".05" data-k="vol" value="${cfg.vol}"></label>${ck('fx','صدای ورق و دکمه‌ها')}${ck('calm','کاهش انیمیشن')}
  <label>فال ترکیبی<select data-k="fair"><option value="poem">هر شعر شانس برابر</option><option value="poet">هر شاعر شانس برابر</option></select></label>
  ${!INLINE&&'caches'in window?'<div class="acts"><button type="button" class="btn" id="off">ذخیرهٔ همهٔ شعرها برای آفلاین</button></div>':''}`);
  d.querySelectorAll('select').forEach(s=>s.value=cfg[s.dataset.k]);
  d.oninput=e=>{const t=e.target,k=t.dataset.k;if(!k)return;const val=t.type==='checkbox'?t.checked:t.type==='range'?+t.value:t.value;
    if(k==='music')return setMusic(val);cfg[k]=val;save();apply();if(k==='vol'&&track)track.volume=val;if(k==='track'){cfg.track=+val;save();playMusic()}};
  const off=d.querySelector('#off');if(off)off.onclick=async()=>{off.textContent='در حال ذخیره…';try{for(const p of Object.keys(META.counts)){const r=await fetch(`data/${p}.bin`);if(!r.ok)throw 0;await r.arrayBuffer()}off.textContent='ذخیره شد ✓'}catch{off.textContent='ناموفق؛ دوباره تلاش کن'}};
}
$('#snd').onclick=()=>{unlocked=true;setMusic(!cfg.music)};
$('#back').onclick=()=>{sTap();goHome()};
$('nav').onclick=e=>{const b=e.target.closest('[data-nav]');if(!b)return;sTap();({home:goHome,about,set:settings})[b.dataset.nav]()};
window.speechSynthesis&&speechSynthesis.getVoices();
apply();home();
if(!INLINE&&'serviceWorker'in navigator&&isSecureContext&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
