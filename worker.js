const GID='941048814805073981',
RID='1221224270949253210', // Инженер
ORIGIN='https://ofr-engineers.github.io',
APPLY_TO='928192283130605618',
APPLY_ROLE='1532743480840032337',
TTL=108e5, // состав обновляется раз в 3 часа
COOL=864e5, // повторная заявка после отказа: через 24 часа
PEND=3*864e5, // заявка «на рассмотрении» считается устаревшей через 3 дня
ENG=[RID,'1466552688723628296','1466552371201970278'], // кому открыт раздел «Фермы»
ALLOW=[], // сюда можно вручную вписать ID пользователей, например ['123456789012345678'], им доступ открыт всегда

RANKS=[
['1073060765583560746','1','Рекрут'],
['943762013815988265','2','Оруженосец'],
['943762045608820796','3','Рыцарь'],
['1073060652832268328','4','Страж'],
['943762090420752414','5','Фратрес'],
['1073061338059915304','6','Байлиф'],
['941222951943028756','7','Паладин'],
['943763756821921852','8','Интендант'],
['943761971067629598','9','Маршал']],

POS=[['1466552371201970278',0],['1466552688723628296',1]],

// [название, X, Y, Z, стрелка, статус]
FM=[['Фермы вне базы','',[
['Ферма золота (на 2 аккаунта)',528,128,-1168,'↑','Перестройка'],
['Ферма сот',614,128,-975,'↑','Работает'],
['Ферма мёда',641,128,-979,'↑','Работает'],
['Ферма пороха',665,128,-905,'↑','Работает'],
['Ферма визер-роз',618,128,-902,'↑','Работает'],
['Ферма хоглинов / еды',645,128,-665,'↑','Работает'],
['Бартерная с пиглинами',619,128,-655,'↑','Работает'],
['Ферма всполохов',555,62,-550,'↓','Временная'],
['Ферма визер-скелетов',586,53,-606,'↓','Строится'],
['Ферма обсидиана',601,128,-944,'↑','Работает']]],
['Фермы на магистрали','',[
['Ферма бутылочек рейдов',933,128,-801,'','Работает / Строится'],
['Ферма рейдов',912,128,-821,'','Работает'],
['Ферма золота (на 1 аккаунт)',891,128,-821,'','Работает'],
['Трейд-холл',952,128,-811,'','Строится']]],
['Фермы на базе инженеров','',[
['Ферма слизи',5039,130,-7528,'','Временно не работает'],
['Ферма железа',5013,128,-7591,'','Работает'],
['Ферма дерева',4962,136,-7545,'','Работает / требует улучшения'],
['Ферма смолы',4963,143,-7468,'','Работает'],
['Ферма булыжника',5008,142,-7528,'','Работает'],
['Авто-печь',5011,128,-7528,'','Работает'],
['Ферма костной муки №1',5040,129,-7546,'','Не работает'],
['Ферма костной муки №2',4999,91,-7568,'','Работает'],
['Ферма бамбука',5013,94,-7540,'','Работает / требует улучшения'],
['Ферма тростника',4982,94,-7540,'','Работает / требует улучшения'],
['Ферма тыкв',4981,94,-7545,'','Работает']]]],

CORS={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Vary':'Origin','Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'},
json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:CORS}),

dc=async(env,path,method='GET',body)=>{
 const r=await fetch('https://discord.com/api/v10'+path,{method,headers:{Authorization:'Bot '+env.BOT_TOKEN,'Content-Type':'application/json'},body:body&&JSON.stringify(body)});
 if(!r.ok)throw new Error('Discord '+r.status);
 return r.status==204?null:r.json()},

dm=async(env,uid,msg)=>{const c=await dc(env,'/users/@me/channels','POST',{recipient_id:uid});return dc(env,`/channels/${c.id}/messages`,'POST',msg)};

async function buildRoster(env){
 const all=[];let after='0';
 for(;;){
  const p=await dc(env,`/guilds/${GID}/members?limit=1000&after=${after}`);
  all.push(...p);
  if(p.length<1000)break;
  after=p[p.length-1].user.id}
 const m={};
 for(const x of all){
  if(![RID,...POS.map(q=>q[0])].some(i=>x.roles.includes(i)))continue;
  const u=x.user;let r=null,p=null;
  for(const[id,n,name]of RANKS)if(x.roles.includes(id))r=[n,name];
  for(const[id,q]of POS)if(x.roles.includes(id)&&(p===null||q<p))p=q;
  m[u.username.toLowerCase()]={id:u.id,n:x.nick||u.global_name||u.username,j:x.joined_at?Date.parse(x.joined_at):0,
   a:x.avatar?`https://cdn.discordapp.com/guilds/${GID}/users/${u.id}/avatars/${x.avatar}.png?size=64`
    :u.avatar?`https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64`:'',r,p}}
 const d={m,t:Date.now()};
 await env.KV.put('roster',JSON.stringify(d));
 return d}

// фермы: базовый список FM в коде + правки из Discord (/сайт) в KV:
// fs = {название: статус}, fa = [{g: номер группы, f: [название,X,Y,Z,стрелка,статус]}] добавленные, fd = [названия] удалённые
const kvj=async(env,k,d)=>{try{return await env.KV.get(k,{type:'json'})||d}catch{return d}};
async function farmGroups(env){
 const o=await kvj(env,'fs',{}),a=await kvj(env,'fa',[]),d=await kvj(env,'fd',[]),ft=await kvj(env,'ft',{});
 const G=FM.map(([g,n,arr],gi)=>[g,n,[...arr.filter(f=>!d.includes(f[0])).map(f=>({f,src:'b'})),...a.filter(x=>x.g==gi).map(x=>({f:x.f,src:'a'}))]
  .map(e=>({src:e.src,o:e.f[5],f:o[e.f[0]]?[e.f[0],e.f[1],e.f[2],e.f[3],e.f[4],o[e.f[0]]]:e.f}))]);
 return{G,o,a,d,ft}}
async function farmsData(env){const S=await farmGroups(env);return S.G.map(([g,n,arr])=>[g,n,arr.map(e=>[...e.f.slice(0,6),S.ft[e.f[0]]||0])])}

// /farms: доступ по ID пользователя (ALLOW или одобренные в KV) либо по роли из ENG
async function farms(req,env){
 const h=req.headers.get('Authorization')||'';
 if(!h.startsWith('Bearer '))return json({error:'auth'},401);

 const u0=await tokUser(h.slice(7));
 if(!u0)return json({error:'auth'},401);
 const id=u0.id;
 if(ALLOW.includes(id)||await env.KV.get('ok:'+id))return json(await farmsData(env));
 const r=await fetch(`https://discord.com/api/users/@me/guilds/${GID}/member`,{headers:{Authorization:h}});
 if(r.ok){const{roles=[]}=await r.json();if(ENG.some(x=>roles.includes(x)))return json(await farmsData(env))}
 return json({error:'role'},403)}

// /status: статус заявки пользователя (pending / approved / rejected)
async function status(req,env){
 const h=req.headers.get('Authorization')||'';
 if(!h.startsWith('Bearer '))return json({error:'auth'},401);

 const u0=await tokUser(h.slice(7));
 if(!u0)return json({error:'auth'},401);
 const id=u0.id;
 return json({status:await env.KV.get('st:'+id),reason:await env.KV.get('rs:'+id)||''})}

// /apply: заявка с кнопками
async function apply(req,env){
 let b;try{b=await req.json()}catch{return json({error:'Неверный запрос'},400)}
 const mc=String(b.mc||'').replace(/[<>]/g,'').trim().slice(0,32),about=String(b.about||'').replace(/[<>]/g,'').trim().slice(0,800);
 if(!b.token||!mc)return json({error:'Заполни ник в Minecraft'},400);
 const u=await tokUser(b.token);
 if(!u)return json({error:'Сессия Discord истекла. Войди заново.'},401);
 const
 embed={title:'Новая заявка в Инженерный корпус',color:0xa3121f,fields:[
  {name:'Discord',value:`<@${u.id}> (${u.username})`,inline:true},
  {name:'Ник в Minecraft',value:mc,inline:true},
  {name:'О себе',value:about||'—'}],timestamp:new Date().toISOString()},
 components=[{type:1,components:[
  {type:2,style:3,label:'✅ Одобрить',custom_id:'ap:'+u.id},
  {type:2,style:4,label:'❌ Отклонить',custom_id:'rj:'+u.id}]}];
 const st0=await env.KV.get('st:'+u.id),age=Date.now()-(+(await env.KV.get('tm:'+u.id)||0));
 if(st0=='approved'||ALLOW.includes(u.id)||await env.KV.get('ok:'+u.id))return json({error:'У тебя уже есть доступ к разделу «Фермы».'},409);
 if(st0=='pending'&&age<PEND)return json({error:'Заявка уже на рассмотрении. Подожди решения.'},409);
 if(st0=='rejected'&&age<COOL)return json({error:'Повторную заявку можно подать через '+Math.ceil((COOL-age)/36e5)+' ч.'},429);
 let sent=0;
 try{await dm(env,APPLY_TO,{embeds:[embed],components});sent=1}catch{}
 // запасной вариант: вебхук (кнопок в нём нет, роль выдавать вручную)
 if(!sent&&env.WEBHOOK_URL){
  const h=await fetch(env.WEBHOOK_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
   content:`<@${APPLY_TO}> <@&${APPLY_ROLE}>`,allowed_mentions:{users:[APPLY_TO],roles:[APPLY_ROLE]},embeds:[embed]})});
  sent=h.ok}
 if(sent){await env.KV.put('st:'+u.id,'pending');await env.KV.put('tm:'+u.id,String(Date.now()))}
 return sent?json({ok:true}):json({error:'Не удалось отправить заявку'},502)}

// /auth: обмен code на токен (Client Secret хранится только в воркере)
async function auth(req,env){
 let b;try{b=await req.json()}catch{return json({error:'bad'},400)}
 if(!b.code)return json({error:'bad'},400);
 const r=await fetch('https://discord.com/api/v10/oauth2/token',{method:'POST',
  headers:{'Content-Type':'application/x-www-form-urlencoded'},
  body:new URLSearchParams({client_id:'1569455476557750357',client_secret:env.CLIENT_SECRET,
   grant_type:'authorization_code',code:String(b.code),redirect_uri:ORIGIN+'/'})});
 if(!r.ok)return json({error:'auth'},401);
 const t=await r.json();
 if(env.DB)try{const u=await me(t.access_token);if(u)await recLogin(env,u)}catch{}
 return json({token:t.access_token})}

// /interactions: нажатия кнопок
const hex=s=>Uint8Array.from(s.match(/../g),h=>parseInt(h,16));
async function verify(req,env,body){
 const sig=req.headers.get('X-Signature-Ed25519'),ts=req.headers.get('X-Signature-Timestamp');
 if(!sig||!ts)return false;
 const d=new TextEncoder().encode(ts+body);
 for(const a of['Ed25519','NODE-ED25519'])try{
  const k=await crypto.subtle.importKey('raw',hex(env.PUBLIC_KEY),{name:a,namedCurve:a},false,['verify']);
  return await crypto.subtle.verify(a,k,hex(sig),d)}catch{}
 return false}

// ===== Редактор ферм в Discord: команда /сайт (только APPLY_TO) =====
const AID='1569455476557750357',
STAT=['Работает','Не работает','Временно не работает','Перестройка','Строится','Временная','Работает / требует улучшения','Работает / Строится'],
CMD=[{name:'сайт',type:1,description:'Редактор ферм на сайте: статусы, добавление, удаление'},{name:'проект',type:1,description:'Доска проектов на сайте'},{name:'просмотры',type:1,description:'Статистика сайта: просмотры, посетители, кто вошёл'},{name:'бэкап',type:1,description:'Скачать резервную копию данных сайта'}],
clean=s=>String(s||'').replace(/[<>&"'`]/g,'').trim(),
lv=S=>{const rows=[];
 S.G.forEach(([g,n,arr],gi)=>{for(let k=0;k<arr.length;k+=25){if(rows.length>=4)break;
  rows.push({type:1,components:[{type:3,custom_id:'sf:'+gi+'.'+k,placeholder:(g+(arr.length>25?' ('+(k/25+1)+')':'')).slice(0,150),
   options:arr.slice(k,k+25).map((e,j)=>({label:e.f[0].slice(0,100),value:gi+'.'+(k+j),description:String(e.f[5]).slice(0,100)}))}]})}});
 rows.push({type:1,components:[{type:2,style:3,label:'➕ Добавить ферму',custom_id:'sa'}]});
 return{content:'**Редактор ферм сайта**\nВыбери ферму, чтобы изменить статус или удалить её, или добавь новую.',components:rows}},
fv=(S,gi,fi)=>{const f=S.G[gi][2][fi].f;return{content:`**${f[0]}**\nКоординаты: ${f[1]} ${f[2]} ${f[3]}\nСейчас: ${f[5]}\nВыбери новый статус:`,components:[
 {type:1,components:[{type:3,custom_id:'ss:'+gi+'.'+fi,placeholder:'Новый статус',options:[...STAT.map(s=>({label:s,value:s,default:s==f[5]})),{label:'✏️ Свой статус…',value:'__c'}]}]},
 {type:1,components:[{type:2,style:2,label:'← К списку',custom_id:'sb'},{type:2,style:2,label:'↩ Сбросить статус',custom_id:'sr:'+gi+'.'+fi},{type:2,style:4,label:'🗑 Удалить ферму',custom_id:'sd:'+gi+'.'+fi}]}]}};

async function adminUI(i,env){
 const S=await farmGroups(env),id=i.data.custom_id||'',[act,rest]=id.split(':'),
 back={type:1,components:[{type:2,style:1,label:'Изменить ещё',custom_id:'sb'}]},
 put=(k,v)=>env.KV.put(k,JSON.stringify(v));
 if(i.type==2)return{type:4,data:{...lv(S),flags:64}};
 if(act=='sb')return{type:7,data:lv(S)};
 // --- добавление фермы: группа -> окно с полями ---
 if(act=='sa')return{type:7,data:{content:'В какую группу добавить ферму?',components:[
  {type:1,components:[{type:3,custom_id:'sg',placeholder:'Группа',options:FM.map(([g],gi)=>({label:g.slice(0,100),value:String(gi)}))}]},
  {type:1,components:[{type:2,style:2,label:'← К списку',custom_id:'sb'}]}]}};
 if(act=='sg'){const gi=+(i.data.values&&i.data.values[0]);if(!FM[gi])return{type:7,data:lv(S)};
  return{type:9,data:{custom_id:'na:'+gi,title:'Новая ферма',components:[
   {type:1,components:[{type:4,custom_id:'n',label:'Название',style:1,min_length:1,max_length:60,required:true}]},
   {type:1,components:[{type:4,custom_id:'c',label:'Координаты X Y Z',style:1,placeholder:'528 128 -1168',min_length:5,max_length:40,required:true}]},
   {type:1,components:[{type:4,custom_id:'a',label:'Стрелка: ↑ или ↓ (можно пусто)',style:1,max_length:1,required:false}]},
   {type:1,components:[{type:4,custom_id:'s',label:'Статус (по умолчанию «Работает»)',style:1,max_length:60,required:false}]}]}}}
 if(act=='na'){const gi=+rest,v={};
  for(const r of i.data.components||[])for(const c of r.components||[])v[c.custom_id]=c.value;
  const name=clean(v.n).slice(0,60),nums=(String(v.c||'').match(/-?\d+(?:\.\d+)?/g)||[]).map(x=>Math.trunc(+x)),
  ar=['↑','↓'].includes(String(v.a||'').trim())?String(v.a).trim():'',st=clean(v.s).slice(0,60)||'Работает',
  err=m=>({type:4,data:{content:'⚠️ '+m,flags:64}});
  if(!FM[gi])return err('Группа не найдена.');
  if(!name)return err('Нужно название.');
  if(nums.length<3)return err('Координаты: три числа, например `528 128 -1168`.');
  if(S.G.some(g=>g[2].some(e=>e.f[0]==name)))return err('Ферма с таким названием уже есть.');
  await put('fa',[...S.a,{g:gi,f:[name,nums[0],nums[1],nums[2],ar,st]}]);
  await put('ft',{...S.ft,[name]:Date.now()});
  await notify(env,fEmb('🆕',name,[name,nums[0],nums[1],nums[2]],`Добавлена в «${FM[gi][0]}». Статус: **${st}**`,0x3fbf7a));
  return{type:7,data:{content:`✅ Добавлена **${name}** (${nums.slice(0,3).join(' ')}) в «${FM[gi][0]}». Сайт обновится в течение минуты.`,components:[back]}}}
 // --- выбор фермы из списка ---
 if(act=='sf'){const[g,f]=String(i.data.values&&i.data.values[0]).split('.').map(Number);
  return S.G[g]&&S.G[g][2][f]?{type:7,data:fv(S,g,f)}:{type:7,data:lv(S)}}
 const[gi,fi]=String(rest).split('.').map(Number),E=S.G[gi]&&S.G[gi][2][fi];
 if(!E)return{type:7,data:lv(S)};
 const name=E.f[0];
 if(act=='sv')return{type:7,data:fv(S,gi,fi)};
 // --- удаление: подтверждение ---
 if(act=='sd')return{type:7,data:{content:`Удалить ферму **${name}** (${E.f[1]} ${E.f[2]} ${E.f[3]}) с сайта?`,components:[{type:1,components:[
  {type:2,style:4,label:'Да, удалить',custom_id:'sy:'+gi+'.'+fi},{type:2,style:2,label:'Отмена',custom_id:'sv:'+gi+'.'+fi}]}]}};
 if(act=='sy'){const o={...S.o};delete o[name];
  if(E.src=='a')await put('fa',S.a.filter(x=>!(x.g==gi&&x.f[0]==name)));else await put('fd',[...S.d,name]);
  await put('fs',o);
  {const t2={...S.ft};delete t2[name];await put('ft',t2)}
  await notify(env,fEmb('🗑',name,E.f,'Ферма удалена с сайта.',0x8e8e96));
  return{type:7,data:{content:`🗑 **${name}** удалена с сайта.`,components:[back]}}}
 // --- статус ---
 const setSt=async v=>{v=clean(v).slice(0,60);if(!v)return{type:7,data:lv(S)};
  const o={...S.o};if(v==E.o)delete o[name];else o[name]=v;await put('fs',o);await put('ft',{...S.ft,[name]:Date.now()});if(v!=E.f[5])await notify(env,fEmb('🔧',name,E.f,`Статус: **${E.f[5]}** → **${v}**`,sCol(v)));
  return{type:7,data:{content:`✅ **${name}**: ${v}\nНа сайте обновится в течение минуты.`,components:[back]}}};
 if(act=='sr')return setSt(E.o);
 if(act=='ss'){const v=i.data.values&&i.data.values[0];
  if(v=='__c')return{type:9,data:{custom_id:'sm:'+rest,title:'Свой статус фермы',components:[{type:1,components:[{type:4,custom_id:'t',label:name.slice(0,45),style:1,min_length:1,max_length:60,required:true}]}]}};
  return setSt(v)}
 if(act=='sm'){const c=i.data.components&&i.data.components[0]&&i.data.components[0].components&&i.data.components[0].components[0];return setSt(c&&c.value)}
 return{type:7,data:lv(S)}}

// регистрация команды /сайт на сервере (открой /register один раз после деплоя)
async function register(env){
 const r=await fetch(`https://discord.com/api/v10/applications/${AID}/guilds/${GID}/commands`,{method:'PUT',headers:{Authorization:'Bot '+env.BOT_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(CMD)});
 return{status:r.status,body:(await r.text()).slice(0,400)}}

// ===== Доска проектов: команда /проект (только APPLY_TO) =====
const PST={active:'В работе',paused:'На паузе',done:'Завершён'},
pjGet=env=>kvj(env,'pj',[]),
pl=P=>({content:'**Проекты сайта**\nВыбери проект или создай новый.',components:[
 ...(P.length?[{type:1,components:[{type:3,custom_id:'pf',placeholder:'Выбери проект',options:P.slice(0,25).map((p,k)=>({label:p.n.slice(0,100),value:String(k),description:(p.p+'% · '+PST[p.s]+(p.o?' · '+p.o:'')).slice(0,100)}))}]}]:[]),
 {type:1,components:[{type:2,style:3,label:'➕ Новый проект',custom_id:'pa'}]}]}),
pv=(P,k)=>{const p=P[k];return{content:`**${p.n}**\nОтветственный: ${p.o||'—'}\nПрогресс: ${p.p}%\nСтатус: ${PST[p.s]}${p.d?'\n'+p.d:''}`,components:[
 {type:1,components:[{type:3,custom_id:'pp:'+k,placeholder:'Прогресс',options:[0,10,20,30,40,50,60,70,80,90,100].map(v=>({label:v+'%',value:String(v),default:v==p.p}))}]},
 {type:1,components:[{type:3,custom_id:'pt:'+k,placeholder:'Статус',options:Object.entries(PST).map(([v,l])=>({label:l,value:v,default:v==p.s}))}]},
 {type:1,components:[{type:2,style:2,label:'← К списку',custom_id:'pb'},{type:2,style:2,label:'✏️ Изменить',custom_id:'pe:'+k},{type:2,style:4,label:'🗑 Удалить',custom_id:'pd:'+k}]}]}},
pform=(cid,title,p)=>({type:9,data:{custom_id:cid,title,components:[
 {type:1,components:[{type:4,custom_id:'n',label:'Название',style:1,min_length:1,max_length:60,required:true,...(p?{value:p.n}:{})}]},
 {type:1,components:[{type:4,custom_id:'o',label:'Ответственный',style:1,max_length:40,required:false,...(p&&p.o?{value:p.o}:{})}]},
 {type:1,components:[{type:4,custom_id:'d',label:'Описание (необязательно)',style:2,max_length:200,required:false,...(p&&p.d?{value:p.d}:{})}]}]}});

async function projUI(i,env){
 const P=await pjGet(env),cid=i.data.custom_id||'',[act,rest]=cid.split(':'),k=+rest,
 back={type:1,components:[{type:2,style:1,label:'К списку',custom_id:'pb'}]},
 save=Q=>env.KV.put('pj',JSON.stringify(Q)),
 fld=()=>{const v={};for(const r of i.data.components||[])for(const c of r.components||[])v[c.custom_id]=c.value;return{n:clean(v.n).slice(0,60),o:clean(v.o).slice(0,40),d:clean(v.d).slice(0,200)}},
 bad={type:4,data:{content:'⚠️ Нужно название.',flags:64}};
 if(i.type==2)return{type:4,data:{...pl(P),flags:64}};
 if(act=='pb')return{type:7,data:pl(P)};
 if(act=='pa')return pform('pn','Новый проект');
 if(act=='pn'){const f=fld();if(!f.n)return bad;await save([...P,{...f,p:0,s:'active',t:Date.now()}]);return{type:7,data:{content:`✅ Проект **${f.n}** добавлен.`,components:[back]}}}
 if(act=='pf'){const j=+(i.data.values&&i.data.values[0]);return{type:7,data:P[j]?pv(P,j):pl(P)}}
 const p=P[k];
 if(!p)return{type:7,data:pl(P)};
 const upd=async ch=>{P[k]={...p,...ch,t:Date.now()};await save(P);return{type:7,data:pv(P,k)}},
 val=i.data.values&&i.data.values[0];
 if(act=='pv')return{type:7,data:pv(P,k)};
 if(act=='pp'){const v=Math.max(0,Math.min(100,Math.round(+val)||0));return upd({p:v,s:v==100?'done':(p.s=='done'?'active':p.s)})}
 if(act=='pt'){if(!PST[val])return{type:7,data:pv(P,k)};return upd({s:val,p:val=='done'?100:p.p})}
 if(act=='pe')return pform('pm:'+k,'Изменить проект',p);
 if(act=='pm'){const f=fld();if(!f.n)return bad;return upd(f)}
 if(act=='pd')return{type:7,data:{content:`Удалить проект **${p.n}**?`,components:[{type:1,components:[{type:2,style:4,label:'Да, удалить',custom_id:'py:'+k},{type:2,style:2,label:'Отмена',custom_id:'pv:'+k}]}]}};
 if(act=='py'){await save(P.filter((_,j)=>j!=k));return{type:7,data:{content:`🗑 Проект **${p.n}** удалён.`,components:[back]}}}
 return{type:7,data:pl(P)}}

async function interactions(req,env){
 const raw=await req.text();
 if(!await verify(req,env,raw))return new Response('bad signature',{status:401});
 const i=JSON.parse(raw),R=o=>new Response(JSON.stringify(o),{headers:{'Content-Type':'application/json'}});
 if(i.type==1)return R({type:1});
 const who=(i.user||i.member?.user||{}).id;
 if(who!=APPLY_TO)return R({type:4,data:{content:'Нет прав.',flags:64}});
 const cid=i.data.custom_id||'';
 if((i.type==2&&i.data.name=='просмотры')||(i.type==3&&/^vw(:|$)/.test(cid)))return R(await viewsUI(i,env));
 if(i.type==2&&i.data.name=='бэкап')return await backupUI(i,env);
 if(!(i.type==5&&/^rm(:|$)/.test(cid))&&(i.type==2||i.type==5||(i.type==3&&/^(sf|ss|sb|sr|sa|sg|sd|sy|sv|sm|na|p[a-z])(:|$)/.test(cid))))
  return R(await((i.type==2?i.data.name=='проект':/^p[a-z](:|$)/.test(cid))?projUI(i,env):adminUI(i,env)));
 if(i.type!=3&&i.type!=5)return R({type:1});
 const[act,uid]=cid.split(':');
 // «Отклонить» открывает окно для причины
 if(act=='rj')return R({type:9,data:{custom_id:'rm:'+uid,title:'Отклонить заявку',components:[{type:1,components:[{type:4,custom_id:'r',label:'Причина (игрок её увидит)',style:2,required:false,max_length:300}]}]}});
 if(act!='ap'&&act!='rm')return R({type:4,data:{content:'Неизвестное действие.',flags:64}});
 const ok=act=='ap',e=i.message&&i.message.embeds&&i.message.embeds[0];
 if(!e)return R({type:4,data:{content:'Не удалось найти сообщение с заявкой.',flags:64}});
 const rc=ok?'':String((((i.data.components||[])[0]||{}).components||[{}])[0].value||'').trim().slice(0,300);
 let sent=1;
 try{
  await Promise.all([
   ok?env.KV.put('ok:'+uid,'1'):0,
   rc?env.KV.put('rs:'+uid,rc):env.KV.delete('rs:'+uid),
   env.KV.put('st:'+uid,ok?'approved':'rejected'),
   env.KV.put('tm:'+uid,String(Date.now()))]);
 }catch(err){
  return R({type:4,data:{content:'Не удалось сохранить решение: '+err.message,flags:64}})}
 try{await dm(env,uid,{content:ok?'✅ Твоя заявка в Инженерный корпус **одобрена**. Доступ к разделу «Фермы» открыт: зайди на сайт и нажми «Проверить доступ снова».':'❌ Твоя заявка в Инженерный корпус отклонена.'+(rc?'\n**Причина:** '+rc:'')+'\nПовторную заявку можно подать через 24 часа.'})}catch{sent=0}
 e.color=ok?0x3fbf7a:0x5a0a12;
 e.fields=[...e.fields.filter(f=>!['Решение','Причина','Уведомление'].includes(f.name)),{name:'Решение',value:(ok?'✅ Одобрена':'❌ Отклонена')+` · <@${who}>`},...(rc?[{name:'Причина',value:rc}]:[]),{name:'Уведомление',value:sent?'✅ Личное сообщение доставлено':'⚠️ ЛС закрыты — игрок увидит решение на сайте'}];
 return R({type:7,data:{embeds:[e],components:[]}})}

// ===== Защита: проверка токена, лимиты запросов =====
// Токен принимается, только если он выдан НАШЕМУ приложению (иначе токен из чужого приложения подошёл бы для подмены личности)
const TC=new Map(),RLM=new Map();
async function tokUser(t){
 if(!/^[\w.-]{20,64}$/.test(t||''))return null;
 const c=TC.get(t);if(c&&Date.now()-c.t<(c.u?3e5:6e4))return c.u;
 let u=null;
 try{const r=await fetch('https://discord.com/api/v10/oauth2/@me',{headers:{Authorization:'Bearer '+t}});
  if(r.ok){const j=await r.json();if(j.application&&j.application.id==AID&&j.user)u=j.user}}catch{}
 TC.set(t,{u,t:Date.now()});if(TC.size>500)TC.delete(TC.keys().next().value);return u}
function rl(req,key,max,win){
 const k=key+(req.headers.get('CF-Connecting-IP')||'?'),n=Date.now(),e=RLM.get(k);
 if(!e||n>e.r){RLM.set(k,{r:n+win,c:1});if(RLM.size>3000)RLM.delete(RLM.keys().next().value);return true}
 return ++e.c<=max}

// ===== Статистика, отзывы, предложения =====
const me=t=>tokUser(t),
uv=u=>({id:u.id,n:(u.global_name||u.username).slice(0,32),a:u.avatar?`https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64`:''}),
ct=s=>String(s||'').replace(/[<>]/g,'').trim();
let SC=null;
async function stats(env){
 if(SC&&Date.now()-SC.t<45e3)return SC.d;
 const l=await env.KV.list({prefix:'on:',limit:1000}),users=[];
 for(const k of l.keys)if(k.name[3]=='u'&&k.metadata)users.push(k.metadata);
 const d={views:+(await env.KV.get('vw')||0),online:l.keys.length,users:users.slice(0,30),nu:users.length};
 SC={t:Date.now(),d};return d}
async function ping(req,env){
 let b;try{b=await req.json()}catch{return json({error:'bad'},400)}
 if(env.DB)return await pingD(req,env,b);
 const u=b.token?await me(b.token):null;let k;
 if(u)k='on:u:'+u.id;else if(/^[\w-]{6,40}$/.test(b.cid||''))k='on:g:'+b.cid;else return json({error:'bad'},400);
 if(b.hit)await env.KV.put('vw',String(+(await env.KV.get('vw')||0)+1));
 await env.KV.put(k,'1',u?{expirationTtl:150,metadata:uv(u)}:{expirationTtl:150});
 return json({...await stats(env),me:u?{id:u.id,adm:u.id==APPLY_TO}:null})}
async function post(req,env,kind){
 let b;try{b=await req.json()}catch{return json({error:'Неверный запрос'},400)}
 const u=b.token?await me(b.token):null;
 if(!u)return json({error:'Сессия Discord истекла. Нажми «Выйти» и войди заново.'},401);
 const t=ct(b.text).slice(0,kind=='rv'?600:800),r=Math.round(+b.rating);
 if(t.length<10)return json({error:'Напиши хотя бы 10 символов'},400);
 if(kind=='rv'&&!(r>=1&&r<=10))return json({error:'Оценка от 1 до 10'},400);
 if(kind=='sg'){if(await env.KV.get('sc:'+u.id))return json({error:'Подожди минуту'},429);await env.KV.put('sc:'+u.id,'1',{expirationTtl:60})}
 const L=await kvj(env,kind,[]),e={...uv(u),t,ts:Date.now(),i:Date.now().toString(36)+Math.random().toString(36).slice(2,5),...(kind=='rv'?{r}:{})},
 j=kind=='rv'?L.findIndex(x=>x.id==u.id):-1;
 if(j>=0)L[j]=e;else L.unshift(e);
 await env.KV.put(kind,JSON.stringify(L.slice(0,200)));
 if(kind=='sg')try{await dm(env,APPLY_TO,{content:`💡 **Предложение** от <@${u.id}>:\n${t}`})}catch{}
 return json({ok:true,list:L})}
async function del(req,env){
 let b;try{b=await req.json()}catch{return json({error:'bad'},400)}
 const u=b.token?await me(b.token):null;if(!u)return json({error:'auth'},401);
 const k=b.k=='sg'?'sg':'rv',L=await kvj(env,k,[]),e=L.find(x=>x.i==b.i);
 if(!e)return json({error:'Не найдено'},404);
 if(e.id!=u.id&&u.id!=APPLY_TO)return json({error:'Нет прав'},403);
 const N=L.filter(x=>x!==e);await env.KV.put(k,JSON.stringify(N));return json({ok:true,list:N})}

// ===== Галерея (добавлять могут только инженеры) =====
async function eng(token,env){
 const u=token?await me(token):null;if(!u)return null;
 let ok=ALLOW.includes(u.id)||u.id==APPLY_TO;
 if(!ok){const r=await fetch(`https://discord.com/api/users/@me/guilds/${GID}/member`,{headers:{Authorization:'Bearer '+token}});
  if(r.ok){const{roles=[]}=await r.json();ok=ENG.some(x=>roles.includes(x))}}
 return{u,ok}}
async function geng(req,env){
 let b;try{b=await req.json()}catch{return json({error:'bad'},400)}
 const e=await eng(b.token,env);return e?json({eng:e.ok}):json({error:'auth'},401)}
async function gadd(req,env){
 let b;try{b=await req.json()}catch{return json({error:'Неверный запрос'},400)}
 const e=await eng(b.token,env);
 if(!e)return json({error:'Сессия Discord истекла. Войди заново.'},401);
 if(!e.ok)return json({error:'Добавлять фото могут только инженеры'},403);
 let by;try{by=Uint8Array.from(atob(String(b.img||'')),c=>c.charCodeAt(0))}catch{return json({error:'Плохой файл'},400)}
 if(by.length>9e5)return json({error:'Фото слишком большое'},413);
 if(by[0]!=255||by[1]!=216)return json({error:'Нужен JPEG'},400);
 const L=await kvj(env,'gl',[]);
 if(L.filter(x=>x.id==e.u.id).length>=25)return json({error:'Лимит: 25 фото на человека'},429);
 const i=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 await env.KV.put('gp:'+i,by);
 L.unshift({...uv(e.u),i,c:ct(b.cap).slice(0,100),cat:Object.hasOwn(GCAT,String(b.cat))?b.cat:'other',lk:0,ts:Date.now()});
 for(const d of L.splice(300))try{await env.KV.delete('gp:'+d.i)}catch{}
 await env.KV.put('gl',JSON.stringify(L));
 return json({ok:true,list:L})}
async function gdel(req,env){
 let b;try{b=await req.json()}catch{return json({error:'bad'},400)}
 const u=b.token?await me(b.token):null;if(!u)return json({error:'auth'},401);
 const L=await kvj(env,'gl',[]),e=L.find(x=>x.i==b.i);
 if(!e)return json({error:'Не найдено'},404);
 if(e.id!=u.id&&u.id!=APPLY_TO)return json({error:'Нет прав'},403);
 const N=L.filter(x=>x!==e);await env.KV.put('gl',JSON.stringify(N));
 try{await env.KV.delete('gp:'+e.i)}catch{}
 try{const gk=await kvj(env,'gk',{});if(gk[e.i]){delete gk[e.i];await env.KV.put('gk',JSON.stringify(gk))}}catch{}
 return json({ok:true,list:N})}
async function photo(url,env){
 const i=url.searchParams.get('i')||'';if(!/^[a-z0-9]{6,20}$/.test(i))return new Response('bad',{status:400});
 const d=await env.KV.get('gp:'+i,{type:'arrayBuffer'});if(!d)return new Response('not found',{status:404});
 return new Response(d,{headers:{'Content-Type':'image/jpeg','Cache-Control':'public,max-age=86400','X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':'*'}})}

// ===== Точная статистика на D1 (нужна привязка DB; без неё работает старый счётчик на KV) =====
const TZH=3,PGL={home:'Главная',reviews:'Отзывы',suggest:'Предложения',gallery:'Галерея'},
BOT=/bot|crawl|spider|slurp|preview|facebookexternalhit|headless|python|curl|wget|monitor|uptime/i;
let DBOK=0;const UC=new Map();
async function dbInit(env){
 if(DBOK)return;const P=s=>env.DB.prepare(s);
 await env.DB.batch([
  P('CREATE TABLE IF NOT EXISTS visitors(cid TEXT PRIMARY KEY,uid TEXT,name TEXT,avatar TEXT,cc TEXT,t0 INTEGER,t1 INTEGER,views INTEGER DEFAULT 0,sessions INTEGER DEFAULT 0,lp TEXT,lh INTEGER DEFAULT 0)'),
  P('CREATE TABLE IF NOT EXISTS hits(ts INTEGER,cid TEXT,uid TEXT,page TEXT)'),
  P('CREATE INDEX IF NOT EXISTS hits_ts ON hits(ts)'),
  P('CREATE TABLE IF NOT EXISTS users(uid TEXT PRIMARY KEY,name TEXT,avatar TEXT,t0 INTEGER,t1 INTEGER,logins INTEGER DEFAULT 0,views INTEGER DEFAULT 0)'),
  P('CREATE TABLE IF NOT EXISTS stat(k TEXT PRIMARY KEY,v INTEGER)')]);
 DBOK=1}
async function meC(t){const c=UC.get(t);if(c&&Date.now()-c.t<6e5)return c.u;const u=await me(t);if(u){UC.set(t,{u,t:Date.now()});if(UC.size>300)UC.delete(UC.keys().next().value)}return u}
async function statsD(env){
 if(SC&&Date.now()-SC.t<3e4)return SC.d;
 const since=Date.now()-15e4,P=s=>env.DB.prepare(s),
 [v,o,u]=await Promise.all([P("SELECT v FROM stat WHERE k='views'").first(),P('SELECT COUNT(*) n FROM visitors WHERE t1>?').bind(since).first(),
  P('SELECT DISTINCT uid,name,avatar FROM visitors WHERE t1>? AND uid IS NOT NULL LIMIT 30').bind(since).all()]),
 users=(u.results||[]).map(r=>({id:r.uid,n:r.name||'?',a:r.avatar||''})),
 d={views:(v?v.v:0)+ +(await env.KV.get('vw')||0),online:o?o.n:0,users,nu:users.length};
 SC={t:Date.now(),d};return d}
async function pingD(req,env,b){
 await dbInit(env);
 const now=Date.now(),u=b.token?await meC(b.token):null,cid=/^[\w-]{6,40}$/.test(b.cid||'')?b.cid:null;
 if(!cid&&!u)return json({error:'bad'},400);
 const me0=u?{id:u.id,adm:u.id==APPLY_TO}:null;
 if(BOT.test(req.headers.get('User-Agent')||''))return json({...await statsD(env),me:me0});
 const id=cid||'u'+u.id,w=u?uv(u):null,cc=(req.cf&&req.cf.country)||'',page=Object.hasOwn(PGL,String(b.page))?b.page:'home',P=s=>env.DB.prepare(s),
 row=await P('SELECT lp,lh FROM visitors WHERE cid=?').bind(id).first(),
 count=!!b.hit&&!(row&&row.lp==page&&now-row.lh<3e4),ops=[];
 if(!row)ops.push(P('INSERT INTO visitors(cid,uid,name,avatar,cc,t0,t1,views,sessions,lp,lh) VALUES(?,?,?,?,?,?,?,0,0,?,0)').bind(id,null,null,null,cc,now,now,page));
 ops.push(P(`UPDATE visitors SET t1=?,cc=COALESCE(NULLIF(?,''),cc),uid=COALESCE(?,uid),name=COALESCE(?,name),avatar=COALESCE(?,avatar) WHERE cid=?`).bind(now,cc,w?w.id:null,w?w.n:null,w?w.a:null,id));
 if(count){
  ops.push(P('UPDATE visitors SET views=views+1,sessions=sessions+?,lp=?,lh=? WHERE cid=?').bind(b.ses?1:0,page,now,id));
  ops.push(P('INSERT INTO hits(ts,cid,uid,page) VALUES(?,?,?,?)').bind(now,id,w?w.id:null,page));
  ops.push(P("INSERT INTO stat(k,v) VALUES('views',1) ON CONFLICT(k) DO UPDATE SET v=v+1"));
  if(Math.random()<.01){ops.push(P('DELETE FROM hits WHERE ts<?').bind(now-90*864e5));ops.push(P('DELETE FROM visitors WHERE t1<?').bind(now-180*864e5))}}
 if(w)ops.push(P('INSERT INTO users(uid,name,avatar,t0,t1,logins,views) VALUES(?,?,?,?,?,0,?) ON CONFLICT(uid) DO UPDATE SET name=excluded.name,avatar=excluded.avatar,t1=excluded.t1,views=views+excluded.views').bind(w.id,w.n,w.a,now,now,count?1:0));
 await env.DB.batch(ops);
 return json({...await statsD(env),me:me0})}
async function recLogin(env,u){
 await dbInit(env);const w=uv(u),n=Date.now();
 await env.DB.prepare('INSERT INTO users(uid,name,avatar,t0,t1,logins,views) VALUES(?,?,?,?,?,1,0) ON CONFLICT(uid) DO UPDATE SET name=excluded.name,avatar=excluded.avatar,t1=excluded.t1,logins=logins+1').bind(w.id,w.n,w.a,n,n).run()}
// --- команда /просмотры (только APPLY_TO) ---
const dayN=ts=>Math.floor((ts+TZH*36e5)/864e5),sinceDay=n=>(dayN(Date.now())-n)*864e5-TZH*36e5,
flag=c=>/^[A-Z]{2}$/.test(c||'')?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):'🌐';
async function viewsUI(i,env){
 const eph=m=>({type:4,data:{content:m,flags:64}});
 if(!env.DB)return eph('📊 Точная статистика ещё не включена: нужна база D1. Cloudflare → Storage & Databases → D1 → Create. Потом воркер → Settings → Bindings → Add → D1 database, имя переменной `DB`. После этого команда заработает.');
 try{await dbInit(env)}catch(e){return eph('⚠️ Ошибка базы: '+e.message)}
 const cid=i.data.custom_id||'',[,act,arg]=cid.split(':'),upd=i.type==3,now=Date.now(),
 out=(emb,rows)=>({type:upd?7:4,data:{embeds:[emb],components:[{type:1,components:rows}],...(upd?{}:{flags:64})}}),
 Q=(s,...a)=>env.DB.prepare(s).bind(...a),
 B=(l,id,st=2,dis=false)=>({type:2,style:st,label:l,custom_id:id,disabled:dis}),
 home=[B('🔄 Обновить','vw:r'),B('👥 Вошедшие','vw:u:0',1),B('🕒 Последние заходы','vw:h',1)],
 ts=t=>`<t:${Math.floor(t/1000)}:R>`;
 try{
 if(act=='u'){const pg=Math.max(0,+arg||0),[c,l]=await Promise.all([Q('SELECT COUNT(*) n FROM users').first(),Q('SELECT uid,name,logins,views,t0,t1 FROM users ORDER BY t1 DESC LIMIT 10 OFFSET ?',pg*10).all()]),
  pages=Math.max(1,Math.ceil(c.n/10));
  return out({title:'👥 Вошедшие через Discord',color:0xa3121f,description:(l.results.map((r,k)=>`**${pg*10+k+1}.** <@${r.uid}> · ${r.name||'?'}\n┗ входов: **${r.logins}** · просмотров: **${r.views}** · был(а) ${ts(r.t1)} · впервые ${ts(r.t0)}`).join('\n')||'Пока никто не входил.').slice(0,4000),footer:{text:`Страница ${pg+1} из ${pages} · всего: ${c.n}`}},
   [B('◀','vw:u:'+(pg-1),2,pg<=0),B('▶','vw:u:'+(pg+1),2,pg+1>=pages),B('← Сводка','vw:r',1)])}
 if(act=='h'){const l=await Q('SELECT h.ts,h.page,h.uid,v.cc,substr(h.cid,-4) c FROM hits h LEFT JOIN visitors v ON v.cid=h.cid ORDER BY h.ts DESC LIMIT 15').all();
  return out({title:'🕒 Последние заходы',color:0xa3121f,description:(l.results.map(r=>`${ts(r.ts)} · **${PGL[r.page]||r.page}** · ${r.uid?'<@'+r.uid+'>':'гость …'+r.c} ${flag(r.cc)}`).join('\n')||'Заходов пока нет.').slice(0,4000)},[B('← Сводка','vw:r',1)])}
 const D0=sinceDay(0),wk=sinceDay(6),per=(a,b)=>Q('SELECT COUNT(*) v,COUNT(DISTINCT cid) u FROM hits WHERE ts>=? AND ts<?',a,b||9e15).first(),
 [tot,vs,us,on,onu,t,y,w,m,dd,pg,cc]=await Promise.all([
  Q("SELECT v FROM stat WHERE k='views'").first(),
  Q('SELECT COUNT(*) n,COALESCE(SUM(sessions),0) s FROM visitors').first(),
  Q('SELECT COUNT(*) n FROM users').first(),
  Q('SELECT COUNT(*) n FROM visitors WHERE t1>?',now-15e4).first(),
  Q('SELECT DISTINCT uid FROM visitors WHERE t1>? AND uid IS NOT NULL',now-15e4).all(),
  per(D0),per(sinceDay(1),D0),per(wk),per(sinceDay(29)),
  Q('SELECT CAST((ts+?)/86400000 AS INTEGER) d,COUNT(*) v FROM hits WHERE ts>=? GROUP BY d',TZH*36e5,wk).all(),
  Q('SELECT page p,COUNT(*) n FROM hits WHERE ts>=? GROUP BY page ORDER BY n DESC',wk).all(),
  Q('SELECT v.cc c,COUNT(*) n FROM hits h LEFT JOIN visitors v ON v.cid=h.cid WHERE h.ts>=? GROUP BY c ORDER BY n DESC LIMIT 5',wk).all()]),
 legacy=+(await env.KV.get('vw')||0),mp={},base=dayN(now),dn=['вс','пн','вт','ср','чт','пт','сб'],rows=[];let mx=1;
 dd.results.forEach(r=>mp[r.d]=r.v);
 for(let k=6;k>=0;k--){const d=base-k,v=mp[d]||0;mx=Math.max(mx,v);rows.push([d,v])}
 const chart=rows.map(([d,v])=>{const dt=new Date(d*864e5);return `${dn[dt.getUTCDay()]} ${String(dt.getUTCDate()).padStart(2,'0')}.${String(dt.getUTCMonth()+1).padStart(2,'0')} ${'█'.repeat(v?Math.max(1,Math.round(v/mx*14)):0)} ${v}`}).join('\n'),
 L=(x)=>`**${x.v}** просм. · **${x.u}** уник.`,
 fields=[
  {name:'📈 Всего',value:`👁 Просмотров: **${(tot?tot.v:0)+legacy}**${legacy?` (из них ${legacy} со старого счётчика)`:''}\n👤 Уникальных посетителей: **${vs.n}**\n🔑 Вошли через Discord: **${us.n}**\n🧭 Сессий: **${vs.s}**`},
  {name:'🟢 Сейчас онлайн',value:`**${on.n}** (гостей ${Math.max(0,on.n-onu.results.length)}, вошедших ${onu.results.length})${onu.results.length?'\n'+onu.results.slice(0,10).map(r=>'<@'+r.uid+'>').join(' '):''}`},
  {name:'📅 По периодам',value:`Сегодня: ${L(t)}\nВчера: ${L(y)}\n7 дней: ${L(w)}\n30 дней: ${L(m)}`},
  {name:'📊 Последние 7 дней',value:'```\n'+chart+'\n```'},
  {name:'📄 Страницы (7 дн.)',value:(pg.results.map(r=>`${PGL[r.p]||r.p}: **${r.n}**`).join('\n')||'—').slice(0,1000),inline:true},
  {name:'🌍 Страны (7 дн.)',value:(cc.results.map(r=>`${flag(r.c)} ${r.c||'?'}: **${r.n}**`).join('\n')||'—').slice(0,1000),inline:true}];
 return out({title:'📊 Статистика сайта',color:0xa3121f,fields,footer:{text:'Часовой пояс: UTC+'+TZH+' · боты не считаются'},timestamp:new Date().toISOString()},home)
 }catch(e){return eph('⚠️ Не удалось собрать статистику: '+e.message)}}

// ===== Уведомления о фермах, резервная копия, альбомы и лайки =====
const GCAT={farm:'Фермы',build:'Постройки',event:'События',other:'Прочее'};
async function notify(env,embed){
 const body={embeds:[embed],allowed_mentions:{parse:[]}};
 try{
  if(env.NOTIFY_CHANNEL)await dc(env,`/channels/${env.NOTIFY_CHANNEL}/messages`,'POST',body);
  else if(env.FARM_WEBHOOK)await fetch(env.FARM_WEBHOOK,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 }catch{}}
const sCol=t=>/не работает/i.test(t)?0xe0394a:/^работает$/i.test(t)?0x3fbf7a:0xf0b84a,
fEmb=(t,name,f,desc,col)=>({title:t+' '+name,description:desc,color:col,fields:[{name:'Координаты',value:'`'+f[1]+' '+f[2]+' '+f[3]+'`',inline:true}],footer:{text:'Инженерный корпус · фермы'},timestamp:new Date().toISOString()});
async function backupUI(i,env){
 const eph=m=>new Response(JSON.stringify({type:4,data:{content:m,flags:64}}),{headers:{'Content-Type':'application/json'}});
 try{
  const [fs,fa,fd,ft,pj,rv,sg,gl,gk]=await Promise.all(['fs','fa','fd','ft','pj','rv','sg','gl','gk'].map(k=>kvj(env,k,null)));
  const ok=[];let cur;
  do{const l=await env.KV.list({prefix:'ok:',cursor:cur,limit:1000});l.keys.forEach(k=>ok.push(k.name.slice(3)));cur=l.list_complete?null:l.cursor}while(cur);
  let users=null;
  if(env.DB){try{await dbInit(env);users=(await env.DB.prepare('SELECT uid,name,t0,t1,logins,views FROM users').all()).results}catch{}}
  const data={version:1,created:new Date().toISOString(),farms:{statuses:fs,added:fa,deleted:fd,updated:ft},projects:pj,reviews:rv,suggestions:sg,gallery:{photos:gl,likes:gk},farmAccessApproved:ok,users},
  name='ofr-backup-'+new Date().toISOString().slice(0,10)+'.json',n=x=>Array.isArray(x)?x.length:0,
  fd2=new FormData();
  fd2.append('payload_json',JSON.stringify({type:4,data:{content:`💾 **Резервная копия** готова.\nПроекты: ${n(pj)} · отзывы: ${n(rv)} · предложения: ${n(sg)} · фото (список): ${n(gl)} · допущено к фермам: ${ok.length}${users?' · вошедших: '+users.length:''}\nСами фото в файл не входят (хранятся отдельно), только их список.`,flags:64,attachments:[{id:0,filename:name}]}}));
  fd2.append('files[0]',new Blob([JSON.stringify(data,null,1)],{type:'application/json'}),name);
  return new Response(fd2)
 }catch(e){console.error(e);return eph('⚠️ Не удалось собрать копию: '+(e.message||e))}}
async function glikes(req,env){
 let b;try{b=await req.json()}catch{return json({error:'bad'},400)}
 const u=b.token?await me(b.token):null;if(!u)return json({error:'auth'},401);
 const gk=await kvj(env,'gk',{});return json({liked:Object.keys(gk).filter(k=>gk[k].includes(u.id))})}
async function glike(req,env){
 let b;try{b=await req.json()}catch{return json({error:'bad'},400)}
 const u=b.token?await me(b.token):null;if(!u)return json({error:'Войди через Discord'},401);
 const L=await kvj(env,'gl',[]),e=L.find(x=>x.i==b.i);if(!e)return json({error:'Фото не найдено'},404);
 const gk=await kvj(env,'gk',{}),a=gk[e.i]||[],has=a.includes(u.id),n=has?a.filter(x=>x!=u.id):[...a,u.id];
 if(n.length)gk[e.i]=n;else delete gk[e.i];
 e.lk=n.length;
 await env.KV.put('gk',JSON.stringify(gk));await env.KV.put('gl',JSON.stringify(L));
 return json({ok:true,n:e.lk,liked:!has})}

export default{
 async fetch(req,env,ctx){
  const p=new URL(req.url).pathname;
  if(req.method=='OPTIONS')return new Response(null,{headers:CORS});
  if(req.method=='POST'&&p!='/interactions'){
   if(req.headers.get('Origin')!==ORIGIN)return json({error:'forbidden'},403);
   if(!rl(req,p,(p=='/ping'||p=='/glike')?40:15,6e4))return json({error:'Слишком много запросов, подожди минуту'},429)}
  if(p=='/register'){
   if(!rl(req,p,3,6e4))return json({error:'rate'},429);
   if(env.REG_KEY&&new URL(req.url).searchParams.get('k')!==env.REG_KEY)return new Response('forbidden',{status:403})}
  try{
   if(p=='/farms')return await farms(req,env);
   if(p=='/status')return await status(req,env);
   if(p=='/stats')return json(await(env.DB?statsD(env):stats(env)));
   if(p=='/reviews')return json(await kvj(env,'rv',[]));
   if(p=='/suggestions')return json(await kvj(env,'sg',[]));
   if(p=='/ping'&&req.method=='POST')return await ping(req,env);
   if(p=='/review'&&req.method=='POST')return await post(req,env,'rv');
   if(p=='/suggest'&&req.method=='POST')return await post(req,env,'sg');
   if(p=='/del'&&req.method=='POST')return await del(req,env);
   if(p=='/gallery')return json(await kvj(env,'gl',[]));
   if(p=='/photo')return await photo(new URL(req.url),env);
   if(p=='/geng'&&req.method=='POST')return await geng(req,env);
   if(p=='/gadd'&&req.method=='POST')return await gadd(req,env);
   if(p=='/gdel'&&req.method=='POST')return await gdel(req,env);
   if(p=='/glike'&&req.method=='POST')return await glike(req,env);
   if(p=='/glikes'&&req.method=='POST')return await glikes(req,env);
   if(p=='/projects')return json((await pjGet(env)).map(x=>({n:x.n,o:x.o||'',p:x.p,s:x.s,d:x.d||'',t:x.t||0})));
   if(p=='/register'){
    const last=+(await env.KV.get('cmdreg')||0);
    if(Date.now()-last<60000)return json({error:'подожди минуту и обнови страницу'},429);
    await env.KV.put('cmdreg',String(Date.now()));
    return json(await register(env))}
   if(p=='/auth'&&req.method=='POST')return await auth(req,env);
   if(p=='/interactions'&&req.method=='POST')return await interactions(req,env);
   if(p=='/apply'&&req.method=='POST')return await apply(req,env);
   if(p=='/roster'){
    let d=await env.KV.get('roster',{type:'json'});
    if(!d)d=await buildRoster(env);
    else if(Date.now()-d.t>TTL)ctx.waitUntil(buildRoster(env).catch(()=>{}));
    return json(d)}
  }catch(e){console.error(e);return json({error:'Ошибка сервера'},500)}
  return new Response('OFR worker',{headers:{'Content-Type':'text/plain'}})},
 async scheduled(e,env,ctx){ctx.waitUntil(buildRoster(env))}};