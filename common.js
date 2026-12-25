/* OFR: общий код страниц (статистика, реклама, отзывы, предложения, галерея) */
(()=>{
const API='https://ofr-apply.diteryxlayer.workers.dev',CID='1569455476557750357',SITE='https://diter5.github.io/Orden-Flaming-Rose/',DC='https://discord.gg/hZ3uYpgQv',
PGN=document.body.dataset.pg||'',$=i=>document.getElementById(i),q=x=>document.querySelectorAll(x),
esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),
ago=t=>{if(!t)return'';const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'только что':m<60?m+' мин назад':m<1440?Math.round(m/60)+' ч назад':Math.round(m/1440)+' дн назад'},
SH='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><rect width="8" height="8" fill="#3a3a40"/><rect x="2" y="2" width="4" height="4" fill="#c28a62"/></svg>'),
tk=()=>{try{return sessionStorage.tk||''}catch(e){return''}},
rnd=(a,b)=>a+Math.random()*(b-a),
toast=m=>{let t=$('ts');if(!t){t=document.createElement('div');t.id='ts';document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),1800)},
er=x=>toast(typeof x=='string'?x:'Ошибка'),
J=(u,b)=>fetch(API+u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:tk(),...b})}).then(r=>r.json().then(d=>r.ok?d:Promise.reject(d.error||'Ошибка'))),
G=u=>fetch(API+u).then(r=>r.json()),
au=()=>{try{sessionStorage.ret=location.pathname+location.search}catch(e){}location='https://discord.com/oauth2/authorize?client_id='+CID+'&redirect_uri='+encodeURIComponent(location.origin+'/')+'&response_type=code&scope=identify%20guilds.members.read&state='+(()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);const s=[...a].map(x=>x.toString(16).padStart(2,'0')).join('');try{sessionStorage.st0=s}catch(e){}return s})()},
mine=e=>ME&&(ME.id==e.id||ME.adm),
hooks=[];
let ME=null,hit=1,ses=1;try{ses=sessionStorage.ses?0:1}catch(e){}
// ---------- оболочка подстраниц ----------
if(PGN){
 const HD=document.querySelector('header'),hp=()=>{document.body.style.paddingTop=HD.offsetHeight+'px'};new ResizeObserver(hp).observe(HD);hp();
 const lo=$('login');if(lo){let u='';try{u=JSON.parse(localStorage.ofr||'{}').u||''}catch(e){}if(!tk())u='';lo.textContent=u?'Выйти ('+u+')':'Войти';lo.onclick=()=>{if(u){try{localStorage.ofr='{}';sessionStorage.clear()}catch(e){}location.reload()}else au()}}
 // искры
 const c=$('fx'),x=c.getContext('2d');
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){let w,h,P=[];const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};rs();addEventListener('resize',rs);
  for(let i=0;i<45;i++)P.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.4+.3,v:Math.random()*.25+.05,a:Math.random()*.4+.1,d:Math.random()<.25});
  (function f(){x.clearRect(0,0,w,h);P.forEach(p=>{p.y-=p.v;if(p.y<-5){p.y=h+5;p.x=Math.random()*w}x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fillStyle=p.d?`rgba(186,186,186,${p.a})`:`rgba(200,200,210,${p.a*.6})`;x.fill()});requestAnimationFrame(f)})()}
 // кольцо от клика
 const ck=$('ck'),cx=ck.getContext('2d');let rg=[];const rk=()=>{ck.width=innerWidth;ck.height=innerHeight};rk();addEventListener('resize',rk);
 const an=()=>{cx.clearRect(0,0,ck.width,ck.height);rg=rg.filter(o=>(o.r+=1.8)<45);rg.forEach(o=>{cx.globalAlpha=1-o.r/45;cx.beginPath();cx.arc(o.x,o.y,o.r,0,7);cx.lineWidth=2;cx.strokeStyle='rgba(184,184,184,.9)';cx.stroke()});if(rg.length)requestAnimationFrame(an)};
 addEventListener('click',e=>{rg.push({x:e.clientX,y:e.clientY,r:2});if(rg.length==1)requestAnimationFrame(an)});
}
// ---------- статистика ----------
const st=d=>{const b=$('stb');if(b)b.innerHTML=`<span>👁 <b>${d.views}</b> просмотров</span><span>● <b>${d.online}</b> сейчас на сайте</span><span>Вошли через Discord: <b>${d.nu}</b></span><span class=sav>${d.users.map(u=>`<img class=sa src="${esc(u.a||SH)}" title="${esc(u.n)}" alt="">`).join('')}${d.nu>d.users.length?'<i>+'+(d.nu-d.users.length)+'</i>':''}</span>`;
 const f=$('stf');if(f)f.innerHTML=`👁 ${d.views} · онлайн ${d.online} (вошли: ${d.nu})`},
cid=(()=>{const r=()=>'g'+Math.random().toString(36).slice(2,12);try{return localStorage.cid||(localStorage.cid=r())}catch(e){return r()}})(),
ping=()=>{if(document.hidden)return;fetch(API+'/ping',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cid,token:tk()||undefined,hit,ses,page:PGN||'home'})}).then(r=>r.json()).then(d=>{if(d.views==null)return;
 if(hit){hit=0;ses=0;try{sessionStorage.ses='1'}catch(e){}}const o=ME&&ME.id;ME=d.me;st(d);if((ME&&ME.id)!=o)hooks.forEach(f=>f())}).catch(()=>{})};
// ---------- отзывы и предложения ----------
const up=i=>`style="--d:${Math.min(i*.05,.5)}s"`,
login=w=>`<div class="gt c rf up"><p class=s>Чтобы ${w}, войди через Discord.</p><button class=b data-login>Войти через Discord</button></div>`;
if(PGN=='reviews'||PGN=='suggest'){
 const rv=PGN=='reviews',k=rv?'rv':'sg',box=$(rv?'rvb':'sgb');let L=[],rate=0;
 const card=(e,i)=>`<div class="c rc up" ${up(i)}><div class=rh><img class=sa src="${esc(e.a||SH)}" alt=""><div><h3>${esc(e.n)}</h3><small>${ago(e.ts)}</small></div>${rv?`<b class=rs>${e.r}<small>/10</small></b>`:''}</div><p>${esc(e.t)}</p>${mine(e)?`<button class="b o rdl" data-i="${esc(e.i)}">Удалить</button>`:''}</div>`,
 draw=()=>{const m=rv&&ME&&L.find(x=>x.id==ME.id),avg=L.length&&rv?(L.reduce((a,x)=>a+x.r,0)/L.length).toFixed(1):'—';if(m&&!rate)rate=m.r;
  box.innerHTML=(rv?`<p class=s>Средняя оценка: <b class=rs>${avg}</b> · отзывов: ${L.length}</p>`:'')+
  (tk()&&ME?`<div class="gt c rf up">${rv?'<div class=rate>'+Array.from({length:10},(_,i)=>`<button type=button data-r=${i+1} class="${rate==i+1?'on':''}">${i+1}</button>`).join('')+'</div>':''}<textarea id=tx maxlength=${rv?600:800} placeholder="${rv?'Что думаешь о сайте?':'Что добавить или улучшить?'}">${m?esc(m.t):''}</textarea><button class=b data-send>${rv?(m?'Обновить отзыв':'Опубликовать отзыв'):'Отправить предложение'}</button></div>`:login(rv?'оставить отзыв':'отправить предложение'))+
  `<div class=g>${L.length?L.map(card).join(''):'<p class=s>Пока пусто, будь первым.</p>'}</div>`};
 G(rv?'/reviews':'/suggestions').then(l=>{L=l;draw()}).catch(()=>{box.innerHTML='<p class=s>Не удалось загрузить. Попробуй позже.</p>'});
 hooks.push(draw);
 box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.r){rate=+b.dataset.r;box.querySelectorAll('.rate button').forEach(x=>x.classList.toggle('on',x==b));return}
  if(b.dataset.login!=null)return au();
  if(b.dataset.send!=null){if(rv&&!rate)return toast('Выбери оценку от 1 до 10');b.disabled=1;
   try{const d=await J(rv?'/review':'/suggest',{text:$('tx').value,rating:rate});L=d.list;toast(rv?'Отзыв опубликован':'Предложение отправлено');draw()}catch(x){er(x);b.disabled=0}return}
  if(b.classList.contains('rdl')){if(!confirm('Удалить?'))return;try{const d=await J('/del',{k,i:b.dataset.i});L=d.list;draw()}catch(x){er(x)}}})}
// ---------- галерея ----------
if(PGN=='gallery'){
 const box=$('glb'),CAT={farm:'Фермы',build:'Постройки',event:'События',other:'Прочее'};
 box.innerHTML='<div id=glf></div><div id=gla></div>';
 let GL=[],ENG=null,LK=new Set(),cat='all',sort='new',au0='';
 {const m=/^#u=(\d+)$/.exec(location.hash);if(m)au0=m[1]}
 const form=()=>{$('glf').innerHTML=!tk()?login('добавлять фото (нужна роль «Инженер»)'):(!ME||ENG===null)?'':ENG?`<div class="gt c rf up"><p class=s>Добавь фото в галерею клана</p><div class=gup><input id=gfl type=file accept="image/*"><input id=gcp type=text maxlength=100 placeholder="Подпись (необязательно)"><select id=gct aria-label="Альбом">${Object.entries(CAT).map(([k,v])=>`<option value=${k}>${v}</option>`).join('')}</select><button class=b data-gup>Добавить фото</button></div></div>`:`<div class="gt c rf up"><p class=s>Добавлять фото могут только участники с ролью «Инженер».</p></div>`},
 grid=()=>{let L=GL.filter(p=>(cat=='all'||(p.cat||'other')==cat)&&(!au0||p.id==au0));
  if(sort=='top')L=[...L].sort((a,b)=>(b.lk||0)-(a.lk||0)||b.ts-a.ts);
  const cnt=k=>GL.filter(p=>(!au0||p.id==au0)&&(k=='all'||(p.cat||'other')==k)).length,who=au0&&GL.find(p=>p.id==au0);
  $('gla').innerHTML=`<div class=gtb><div class=ch>${['all',...Object.keys(CAT)].map(k=>`<button data-cat=${k} class="${cat==k?'on':''}">${k=='all'?'Все':CAT[k]} ${cnt(k)}</button>`).join('')}</div><div class=ch><button data-sort=new class="${sort=='new'?'on':''}">Новые</button><button data-sort=top class="${sort=='top'?'on':''}">Популярные</button></div></div>`+
  (au0?`<div class=ch style="margin:0 0 14px"><button data-clr class=on>Автор: ${who?esc(who.n):'—'} ✕</button></div>`:'')+
  (L.length?`<div class=gg>${L.map((p,i)=>`<figure class="gp up" ${up(i)} data-c="${esc(p.c||'')}"><img loading=lazy src="${API}/photo?i=${esc(p.i)}" alt="${esc(p.c||'Фото')}"><span class=gtag>${esc(CAT[p.cat]||'Прочее')}</span><figcaption>${p.c?`<span>${esc(p.c)}</span>`:''}<small><img class=sa src="${esc(p.a||SH)}" alt="">${esc(p.n)} · ${ago(p.ts)}</small><button class="gl${LK.has(p.i)?' on':''}" data-like="${esc(p.i)}" title="Нравится">♥ <b>${p.lk||0}</b></button></figcaption>${mine(p)?`<button class="b o gdl" data-i="${esc(p.i)}">Удалить</button>`:''}</figure>`).join('')}</div>`:'<p class=s>Здесь пока нет фото.</p>')},
 geng=()=>{if(tk()&&ME&&ENG===null)J('/geng',{}).then(d=>{ENG=!!d.eng;form()}).catch(()=>{})},
 likes=()=>{if(tk()&&ME)J('/glikes',{}).then(d=>{LK=new Set(d.liked);grid()}).catch(()=>{})},
 shrink=(f,qf)=>new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej('Не удалось обработать фото'),'image/jpeg',qf)};im.onerror=()=>rej('Это не картинка');im.src=u}),
 b64=bl=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.readAsDataURL(bl)}),
 lb=f=>{const d=document.createElement('div');d.id='lb';d.innerHTML=`<div><img src="${esc(f.querySelector('img').src)}" alt=""><p>${esc(f.dataset.c||'')}</p></div>`;d.onclick=()=>d.remove();document.body.appendChild(d)};
 form();grid();
 G('/gallery').then(l=>{GL=l;form();grid()}).catch(()=>{$('gla').innerHTML='<p class=s>Не удалось загрузить галерею.</p>'});
 hooks.push(()=>{form();geng();likes()});
 addEventListener('keydown',e=>{if(e.key=='Escape'){const l=$('lb');if(l)l.remove()}});
 box.addEventListener('click',async e=>{const b=e.target.closest('button,.gp>img');if(!b)return;
  if(b.tagName=='IMG')return lb(b.closest('.gp'));
  if(b.dataset.login!=null)return au();
  if(b.dataset.cat){cat=b.dataset.cat;return grid()}
  if(b.dataset.sort){sort=b.dataset.sort;return grid()}
  if(b.dataset.clr!=null){au0='';try{history.replaceState(0,'',location.pathname)}catch(x){}return grid()}
  if(b.dataset.like){if(!tk()||!ME)return toast('Войди через Discord, чтобы ставить лайки');b.disabled=true;
   try{const id=b.dataset.like,d=await J('/glike',{i:id}),p=GL.find(x=>x.i==id);if(p)p.lk=d.n;if(d.liked)LK.add(id);else LK.delete(id);b.classList.toggle('on',d.liked);b.querySelector('b').textContent=d.n}catch(x){er(x)}b.disabled=false;return}
  if(b.dataset.gup!=null){const f=$('gfl').files[0];if(!f)return toast('Выбери фото');b.disabled=1;b.textContent='Загружаю…';
   try{let bl=await shrink(f,.82);if(bl.size>85e4)bl=await shrink(f,.6);if(bl.size>85e4)throw'Фото слишком большое';
    const d=await J('/gadd',{img:await b64(bl),cap:$('gcp').value,cat:$('gct').value});GL=d.list;toast('Фото добавлено');form();grid()}catch(x){er(x);b.disabled=0;b.textContent='Добавить фото'}return}
  if(b.classList.contains('gdl')){if(!confirm('Удалить фото?'))return;try{const d=await J('/gdel',{i:b.dataset.i});GL=d.list;grid()}catch(x){er(x)}}})}
// ---------- реклама ОФР ----------
{const rm=matchMedia('(prefers-reduced-motion:reduce)').matches,a=document.createElement('div');
a.id='ad';a.hidden=true;
a.innerHTML=`<div class=adc><svg viewBox="0 0 64 64" aria-hidden=true><use href=#knEm /></svg><span class=adt><b>Orden Flaming Rose</b><small>Орден Пылающей Розы · вступай в клан</small></span><a class=b href="${SITE}" target=_blank rel="noopener noreferrer">Сайт ОФР</a><a class="b o" href="${DC}" target=_blank rel="noopener noreferrer">Discord</a><button class=adx type=button aria-label="Скрыть рекламу">✕</button></div>`;
document.body.appendChild(a);
let t=0,gone=0;try{gone=sessionStorage.adx=='1'}catch(e){}
const end=()=>{clearTimeout(t);a.hidden=true;a.classList.remove('go','still');if(!gone)t=setTimeout(fly,rnd(70e3,130e3))},
fly=()=>{clearTimeout(t);if(gone)return;const md=$('md');if(document.hidden||(md&&!md.hidden)||$('lb')){t=setTimeout(fly,15e3);return}
 a.hidden=false;a.classList.remove('go','still');void a.offsetWidth;if(rm){a.classList.add('still');t=setTimeout(end,9e3)}else a.classList.add('go')};
a.addEventListener('animationend',e=>{if(e.animationName=='adfly')end()});
a.querySelector('.adx').onclick=()=>{gone=1;try{sessionStorage.adx='1'}catch(e){}end()};
addEventListener('ofr-ad',fly);
t=setTimeout(fly,rnd(20e3,35e3))}
// ---------- запуск ----------
ping();setInterval(ping,12e4);document.addEventListener('visibilitychange',ping);
{let n=0;const w=setInterval(()=>{if(ME||++n>8)return clearInterval(w);if(tk())ping()},1500)}
})();
