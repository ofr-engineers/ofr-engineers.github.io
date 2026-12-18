/* ============================================================
   Рыцарь Ордена Пылающей Розы
   Меч торчит из края экрана → нажми → меч вытаскивается,
   вспышка, и из-за экрана выходит рыцарь → нажми на него → анкета.

   Подключение: ОДНА строка в самом конце index.html:
     <script src="knight.js"></script>
   Старый рыцарь из index.html отключается автоматически,
   его код можно не трогать (или удалить позже).
   ============================================================ */
(()=>{
if(window.__kx)return;window.__kx=1;
const D=document,B=D.body,$=i=>D.getElementById(i);
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 0. отключаем старого рыцаря ---------- */
['knt','ord'].forEach(i=>{const e=$(i);if(e)e.remove()});
{ // старый код пытается «выглянуть» только когда на странице нет #in, пока он есть — он тихо ждёт
  const z=D.createElement('i');z.id='in';z.hidden=true;B.appendChild(z)}

/* ---------- 1. стили ---------- */
const CSS=`
.kxs,.kxk,.kxo,.kxo *,.kxfx{box-sizing:border-box}
/* ===== меч в краю экрана ===== */
.kxs{position:fixed;right:-168px;bottom:84px;z-index:80;width:326px;padding:0;margin:0;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent;
transform-origin:100% 50%;transform:rotate(-8deg) translateX(50px);opacity:0;pointer-events:none;
transition:transform .75s cubic-bezier(.34,1.56,.64,1),opacity .5s,filter .3s;
filter:drop-shadow(0 0 9px #e0394a77) drop-shadow(0 6px 12px #000c)}
.kxs[hidden]{display:none}
.kxs.in{opacity:1;pointer-events:auto;transform:rotate(-8deg)}
.kxs.in:hover,.kxs.in:focus-visible{transform:rotate(-6deg) translateX(-18px);outline:0;filter:drop-shadow(0 0 18px #ff4a58cc) drop-shadow(0 6px 12px #000c)}
.kxs.in:active{transform:rotate(-7deg) translateX(-6px)}
.kxs.gone{opacity:0!important;pointer-events:none;transition:opacity .15s}
.kxs svg{display:block;width:100%;height:auto;overflow:visible}
.kxs .kxg{animation:kxgl 6.5s ease-in-out infinite}
@keyframes kxgl{0%,82%{transform:translateX(0);opacity:0}87%{opacity:.95}100%{transform:translateX(78px);opacity:0}}
.kxs .kxa{animation:kxap 3.2s ease-in-out infinite}
@keyframes kxap{0%,100%{opacity:.55}50%{opacity:1}}
.kxl{position:absolute;right:calc(100% - 2px);top:50%;margin-top:-12px;padding:5px 11px;font:700 11px/1 var(--mf,ui-monospace,Consolas,monospace);letter-spacing:.2em;text-transform:uppercase;white-space:nowrap;color:#fff;background:#1a0b0ef0;border:1px solid #e0394a;
clip-path:polygon(0 0,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,0 100%);padding-right:18px;opacity:0;transform:translateX(10px);transition:opacity .3s,transform .4s cubic-bezier(.22,1,.36,1);pointer-events:none}
.kxs:hover .kxl,.kxs:focus-visible .kxl,.kxs.hint .kxl{opacity:1;transform:none}
.kxs.hint{animation:kxhn 1.1s ease-in-out 3}
@keyframes kxhn{0%,100%{translate:0 0}50%{translate:-14px 0}}

/* ===== рыцарь ===== */
.kxk{position:fixed;right:clamp(6px,1.8vw,30px);bottom:-6px;z-index:81;width:clamp(176px,20vw,292px);padding:0;margin:0;background:none;border:0;cursor:pointer;opacity:0;pointer-events:none;-webkit-tap-highlight-color:transparent;perspective:760px}
.kxk[hidden]{display:none}
.kxk.on{opacity:1;pointer-events:auto}
.kxk:focus-visible{outline:2px solid #ffb02e;outline-offset:4px}
.kxv{display:block;width:100%;height:auto;overflow:visible;position:relative;z-index:2}
.kxk .kxv{filter:drop-shadow(0 12px 16px #000d) drop-shadow(0 0 24px #a3121f77);transition:filter .35s}
.kxk:hover .kxv{filter:drop-shadow(0 12px 16px #000d) drop-shadow(0 0 30px #ff4a58cc)}
.kxk:active .kxv{transform:scale(.99);transform-origin:50% 100%}
.kxv .kxc{transform-box:fill-box;transform-origin:50% 0;animation:kxcs 4.4s ease-in-out infinite}
@keyframes kxcs{0%,100%{transform:skewX(-1.6deg) scaleX(1)}50%{transform:skewX(2.6deg) scaleX(1.015)}}
.kxv .kxpl{transform-box:fill-box;transform-origin:0 100%;animation:kxps 3.1s ease-in-out infinite}
@keyframes kxps{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(4.5deg)}}
.kxv .kxbr{transform-box:fill-box;transform-origin:50% 100%;animation:kxbt 3.6s ease-in-out infinite}
@keyframes kxbt{0%,100%{transform:scale(1,1)}50%{transform:scale(1.004,1.01)}}
.kxv .kxvz{animation:kxvg 2.4s ease-in-out infinite}
@keyframes kxvg{0%,100%{opacity:.72}50%{opacity:1}}
.kxk:hover .kxvz{animation-duration:.8s}
.kxv .kxgm{animation:kxgp 2s ease-in-out infinite}
@keyframes kxgp{0%,100%{opacity:.65}50%{opacity:1}}
.kxv .kxrn{animation:kxgp 2.6s ease-in-out infinite}
.kxr{position:absolute;left:50%;bottom:-7%;width:165%;aspect-ratio:1;margin-left:-82.5%;border-radius:50%;pointer-events:none;z-index:1;transform:rotateX(74deg);
background:radial-gradient(circle,#ff7a1a55 0,#e0394a44 26%,#a3121f22 46%,transparent 66%)}
.kxr:before,.kxr:after{content:"";position:absolute;border-radius:50%}
.kxr:before{inset:8%;border:2px dashed #e0394a;animation:kxsp 26s linear infinite}
.kxr:after{inset:24%;border:1px solid #ffb02eaa;box-shadow:0 0 18px #ff7a1a88,inset 0 0 18px #ff7a1a55;animation:kxsp 14s linear infinite reverse}
@keyframes kxsp{to{transform:rotate(360deg)}}
.kxe{position:absolute;left:0;right:0;bottom:4%;height:92%;pointer-events:none;z-index:3;overflow:visible}
.kxe s{position:absolute;bottom:0;left:var(--x);width:var(--z,4px);height:var(--z,4px);border-radius:50%;background:#ff8a1f;box-shadow:0 0 8px #ff7a1a;opacity:0;animation:kxem var(--d,6s) linear var(--t,0s) infinite}
@keyframes kxem{0%{transform:translate(0,0);opacity:0}12%{opacity:.95}100%{transform:translate(var(--w,20px),-105%);opacity:0}}
.kxb{position:absolute;right:calc(100% - 26px);top:3%;width:196px;padding:12px 14px 12px;text-align:left;font:500 13px/1.5 var(--bf,Comfortaa,system-ui,sans-serif);color:#f1e9ea;background:#150a0dee;border:1px solid #e0394a;
clip-path:polygon(0 0,100% 0,100% calc(100% - 22px),calc(100% - 12px) calc(100% - 12px),calc(100% - 22px) 100%,0 100%);opacity:0;transform:translateX(14px);transition:opacity .45s .8s,transform .55s .8s cubic-bezier(.22,1,.36,1);pointer-events:none;z-index:4}
.kxb:before{content:"// ЗОВ ОРДЕНА";display:block;margin-bottom:5px;font:700 10px var(--mf,monospace);letter-spacing:.22em;color:#f0b90b}
.kxb b{color:#ff8a93;font-weight:700}
.kxk.arr .kxb{opacity:1;transform:none}
@media(max-width:700px){.kxk{width:176px}.kxb{width:150px;font-size:11.5px;right:calc(100% - 14px);padding:10px 11px}.kxs{width:250px;right:-130px;bottom:76px}}

/* ===== вспышка и искры призыва ===== */
.kxfx{position:fixed;z-index:84;pointer-events:none;display:block}

/* ===== окно анкеты ===== */
.kxo{position:fixed;inset:0;z-index:350;display:flex;align-items:center;justify-content:center;padding:3vh 3vw;opacity:0;transition:opacity .35s}
.kxo[hidden]{display:none}.kxo.on{opacity:1}
.kxo .kbg{position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse at 24% 44%,#5a0a12e0,#0a0709f7 68%);backdrop-filter:blur(6px)}
.kxo .kbg:before{content:"";position:absolute;inset:0;background:linear-gradient(#ffffff06 1px,transparent 1px) 0 0/44px 44px,linear-gradient(90deg,#ffffff06 1px,transparent 1px) 0 0/44px 44px}
.kxo .kbg s{position:absolute;bottom:-10px;width:4px;height:4px;border-radius:50%;background:#ff7a1a;box-shadow:0 0 8px #ff7a1a;opacity:0;animation:kxem2 var(--d,7s) linear var(--t,0s) infinite}
@keyframes kxem2{0%{transform:translateY(0);opacity:0}10%{opacity:.9}100%{transform:translateY(-105vh) translateX(34px);opacity:0}}
.kxo .kc{position:relative;display:grid;grid-template-columns:minmax(230px,300px) 1fr;width:min(1060px,100%);max-height:92vh;grid-template-rows:minmax(0,1fr);border:1px solid #5a1a22;background:linear-gradient(165deg,#1d1316,#0f0a0c);
box-shadow:0 0 0 1px #e0394a2e,0 34px 90px #000b,0 0 90px #a3121f3d;transform:translateY(24px) scale(.97);transition:transform .55s cubic-bezier(.22,1,.36,1);overflow:hidden;font-family:var(--bf,Comfortaa,system-ui,sans-serif);color:var(--t,#e9e9ec)}
.kxo.on .kc{transform:none}
.kxo .kc:before{content:"";position:absolute;left:0;right:0;top:0;height:3px;z-index:5;background:linear-gradient(90deg,transparent,#e0394a,#f0b90b,#e0394a,transparent);background-size:200% 100%;animation:kxsh 4s linear infinite}
@keyframes kxsh{to{background-position:-200% 0}}
.kxo .kc,.kxo .kc *{-webkit-user-select:text;user-select:text}
.kxo .kx{position:absolute;top:12px;right:12px;z-index:6;width:36px;height:36px;border-radius:50%;border:1px solid #3a2a2e;background:#0d0b0c;color:#8e8e96;font-size:15px;cursor:pointer;transition:.2s}
.kxo .kx:hover{color:#fff;border-color:#e0394a;transform:rotate(90deg)}
/* левая колонка: портрет рыцаря */
.kxo .kk{position:relative;min-height:0;display:flex;flex-direction:column;gap:14px;padding:28px 24px 22px;border-right:1px solid #3a1a20;overflow:hidden;
background:radial-gradient(ellipse at 50% 16%,#a3121f55,transparent 62%),repeating-linear-gradient(0deg,#ffffff05 0 1px,transparent 1px 4px),#120a0c}
.kxo .kpt{position:relative;aspect-ratio:200/188;border:1px solid #5a1a22;background:radial-gradient(circle at 50% 38%,#e0394a45,transparent 66%),#0b0708;overflow:hidden}
.kxo .kpt .kxv{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
.kxo .kpt:before{content:"";position:absolute;inset:7px;z-index:3;pointer-events:none;
background:linear-gradient(#e0394a,#e0394a) 0 0/16px 2px no-repeat,linear-gradient(#e0394a,#e0394a) 0 0/2px 16px no-repeat,linear-gradient(#e0394a,#e0394a) 100% 0/16px 2px no-repeat,linear-gradient(#e0394a,#e0394a) 100% 0/2px 16px no-repeat,
linear-gradient(#8e8e96,#8e8e96) 0 100%/16px 2px no-repeat,linear-gradient(#8e8e96,#8e8e96) 0 100%/2px 16px no-repeat,linear-gradient(#8e8e96,#8e8e96) 100% 100%/16px 2px no-repeat,linear-gradient(#8e8e96,#8e8e96) 100% 100%/2px 16px no-repeat}
.kxo .kpt:after{content:"";position:absolute;left:0;right:0;height:26%;z-index:3;pointer-events:none;background:linear-gradient(transparent,#ff4a5826,transparent);animation:kxscn 3.6s linear infinite}
@keyframes kxscn{from{top:-26%}to{top:100%}}
.kxo .knm small{display:block;font:11px var(--mf,monospace);letter-spacing:.22em;text-transform:uppercase;color:#f0b90b}
.kxo .knm b{display:block;margin-top:4px;font:800 20px/1.15 var(--hf,'Exo 2',sans-serif);text-transform:uppercase;letter-spacing:.06em;color:#fff}
.kxo .kq{margin:0;padding-left:12px;border-left:2px solid #e0394a;font-size:14px;line-height:1.6;font-style:italic;color:#cdbfc2}
.kxo .kst{display:grid;gap:6px;margin-top:auto;font:11px var(--mf,monospace);letter-spacing:.1em;text-transform:uppercase;color:#8e8e96}
.kxo .kst span{display:flex;gap:9px;align-items:center;padding:6px 10px;background:#ffffff07;border:1px solid #ffffff10}
.kxo .kst i{flex:none;width:7px;height:7px;background:#3fbf7a;box-shadow:0 0 8px #3fbf7a;animation:kxbl 1.6s steps(2) infinite}
.kxo .kst span+span i{background:#f0b90b;box-shadow:0 0 8px #f0b90b;animation:none}
.kxo .kst span+span+span i{background:#e0394a;box-shadow:0 0 8px #e0394a;animation:none}
@keyframes kxbl{50%{opacity:.25}}
/* правая колонка: анкета */
.kxo .km{overflow:auto;padding:32px 38px 28px;scrollbar-width:thin;scrollbar-color:#5a1a22 transparent}
.kxo .kh{margin:0 0 4px;padding-right:40px}
.kxo .kh small{display:block;font:11px var(--mf,monospace);letter-spacing:.22em;text-transform:uppercase;color:#f0b90b}
.kxo .kh h2{margin:4px 0 0;padding:0;border:0;font:800 clamp(22px,3.6vw,32px)/1.15 var(--hf,'Exo 2',sans-serif);text-transform:uppercase;letter-spacing:.06em;color:#fff}
.kxo .ki{font-size:16px;margin:16px 0 0}.kxo .ki b{color:#fff}
.kxo .kl{list-style:none;margin:14px 0 18px;padding:0;display:grid;gap:8px;counter-reset:q}
.kxo .kl li{display:grid;grid-template-columns:44px 1fr;gap:10px;align-items:baseline;padding:10px 14px;background:#ffffff08;border:1px solid #ffffff12;border-left:3px solid #e0394a;font-size:15px;line-height:1.55;opacity:0;transform:translateX(-12px);transition:background .25s,border-color .25s,translate .3s}
.kxo .kl li:hover{background:#e0394a14;border-left-color:#ffb02e;translate:4px 0}
.kxo.on .kl li{animation:kxli .5s cubic-bezier(.22,1,.36,1) forwards;animation-delay:calc(var(--i) * 70ms + 300ms)}
@keyframes kxli{to{opacity:1;transform:none}}
.kxo .kl i{font:700 13px var(--mf,monospace);font-style:normal;color:#f0b90b}
.kxo .kl em{color:#8e8e96;font-style:italic}.kxo .kl a{color:#ff8a8f}
.kxo .kn2{margin:0 0 14px}.kxo .kn2 b{color:#fff}
.kxo .kw{display:flex;gap:10px;align-items:baseline;padding:10px 14px;margin:8px 0;border:1px solid #f0b90b55;background:#f0b90b12;font-size:14px;color:#ffe9b0}
.kxo .kp{margin:14px 0 0;font-size:14px;font-style:italic;color:#8e8e96}.kxo .kp b{color:#d8c6c8;font-weight:600}
.kxo .kcta{margin-top:20px;padding:20px;text-align:center;border:1px solid #e0394a55;background:radial-gradient(ellipse at 50% 0,#a3121f33,transparent 70%)}
.kxo .kcta p{margin:0 0 14px}
.kxo .kcta a.kb2,.kxo .kcta button{display:inline-block;margin:4px;padding:11px 22px;font:700 13px var(--hf,'Exo 2',sans-serif);letter-spacing:.12em;text-transform:uppercase;text-decoration:none;cursor:pointer;border:0;color:#fff;
clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px);transition:transform .3s cubic-bezier(.34,1.56,.64,1),background .25s}
.kxo .kcta a.kb2{background:#a3121f}.kxo .kcta a.kb2:hover{background:#d1303d;transform:translateY(-2px)}
.kxo .kcta button{background:#26262b;box-shadow:inset 0 0 0 1px #3a3a40}.kxo .kcta button:hover{background:#34343a;transform:translateY(-2px)}
.kxo .kcta span{display:block;margin-top:12px;font:12px var(--mf,monospace);color:#8e8e96}
@media(max-width:760px){
.kxo{padding:2vh 2.5vw}
.kxo .kc{grid-template-columns:1fr;grid-template-rows:none;overflow:auto}
.kxo .kk{flex-direction:row;align-items:center;gap:14px;padding:16px;border-right:0;border-bottom:1px solid #3a1a20}
.kxo .kpt{width:118px;flex:none}
.kxo .kq,.kxo .kst{display:none}
.kxo .km{overflow:visible;padding:22px 18px}
.kxo .kl li{grid-template-columns:38px 1fr;padding:10px 11px;font-size:14px}
.kxo .kcta a.kb2,.kxo .kcta button{display:block;margin:8px 0}
}
@media(prefers-reduced-motion:reduce){.kxv *,.kxr:before,.kxr:after,.kxe s,.kxo .kbg s,.kxo .kc:before,.kxo .kpt:after,.kxs .kxg,.kxs .kxa{animation:none!important}.kxo .kl li{opacity:1;transform:none;animation:none!important}.kxo .kc{transition:none;transform:none}}
`;
const st=D.createElement('style');st.textContent=CSS;D.head.appendChild(st);

/* ---------- 2. разметка ---------- */
const DEFS=`
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<linearGradient id="kxSt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa3b2"/><stop offset=".3" stop-color="#f2f5fa"/><stop offset=".58" stop-color="#a2abb9"/><stop offset="1" stop-color="#3b414d"/></linearGradient>
<linearGradient id="kxSd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a7383"/><stop offset="1" stop-color="#242932"/></linearGradient>
<linearGradient id="kxG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".55" stop-color="#d9a232"/><stop offset="1" stop-color="#9a6410"/></linearGradient>
<linearGradient id="kxCl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0394a"/><stop offset=".6" stop-color="#a3121f"/><stop offset="1" stop-color="#5a0a12"/></linearGradient>
<linearGradient id="kxCp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c21f2f"/><stop offset="1" stop-color="#35040a"/></linearGradient>
<linearGradient id="kxLe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2024"/><stop offset="1" stop-color="#1b0a0c"/></linearGradient>
<linearGradient id="kxBd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#aab3c2"/><stop offset=".5" stop-color="#f6f8fc"/><stop offset=".5" stop-color="#8f98a8"/><stop offset="1" stop-color="#4f5767"/></linearGradient>
<radialGradient id="kxAu"><stop offset="0" stop-color="#ff4a58" stop-opacity=".55"/><stop offset="1" stop-color="#ff4a58" stop-opacity="0"/></radialGradient>
<filter id="kxGl" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<symbol id="kxEm" viewBox="0 0 64 64"><path d="M32 3 56 11v21c0 15-10 25-24 30C18 57 8 47 8 32V11z" fill="#5a0a12" stroke="url(#kxG)" stroke-width="3"/><path d="M32 12c4 9 13 11 11 22-1 7-6 11-11 11s-10-4-11-11c-2-10 7-13 11-22z" fill="#ffae2b"/><circle cx="32" cy="38" r="9" fill="#d1303d"/><circle cx="32" cy="38" r="5.5" fill="none" stroke="#5a0a12" stroke-width="1.7"/><circle cx="32" cy="38" r="2.2" fill="#5a0a12"/></symbol>

<g id="kxSword">
 <path d="M-10 56 L10 56 L9 126 L0 152 L-9 126 Z" fill="url(#kxBd)" stroke="#2a2f38" stroke-width="1.5" stroke-linejoin="round"/>
 <path d="M0 60 L0 140" stroke="#6b7384" stroke-width="2"/>
 <g class="kxrn" fill="#ff4a58" filter="url(#kxGl)"><rect x="-1.6" y="70" width="3.2" height="7"/><rect x="-1.6" y="84" width="3.2" height="5"/><rect x="-1.6" y="97" width="3.2" height="7"/><rect x="-1.6" y="111" width="3.2" height="5"/></g>
 <rect x="-4.5" y="6" width="9" height="40" rx="2" fill="url(#kxLe)" stroke="#12080a" stroke-width="1.5"/>
 <path d="M-4.5 15 L4.5 11 M-4.5 23 L4.5 19 M-4.5 31 L4.5 27 M-4.5 39 L4.5 35" stroke="#d9a232" stroke-width="1.4"/>
 <path d="M-44 44 L-30 40 L-10 43 L10 43 L30 40 L44 44 L41 55 L26 58 L11 54 L-11 54 L-26 58 L-41 55 Z" fill="url(#kxG)" stroke="#6b4308" stroke-width="2" stroke-linejoin="round"/><path d="M-36 46 L-14 47 M36 46 L14 47" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/><circle cx="-43" cy="49.5" r="3.4" fill="#e0394a" stroke="#6b4308" stroke-width="1"/><circle cx="43" cy="49.5" r="3.4" fill="#e0394a" stroke="#6b4308" stroke-width="1"/>
 <circle cx="0" cy="48.5" r="5.5" fill="#e0394a" stroke="#6b4308" stroke-width="1.5" class="kxgm" filter="url(#kxGl)"/>
 <circle cx="0" cy="0" r="10.5" fill="url(#kxG)" stroke="#6b4308" stroke-width="2"/>
 <circle cx="0" cy="0" r="4.5" fill="#e0394a" stroke="#6b4308" stroke-width="1" class="kxgm" filter="url(#kxGl)"/>
</g>

<g id="kxPlume">
 <path d="M126 44 C112 4 170 -22 228 28 C198 8 164 16 142 52 Z" fill="url(#kxCl)" stroke="#3a0509" stroke-width="1.8" stroke-linejoin="round"/>
 <path d="M130 42 C124 14 166 -6 208 18 C176 14 152 30 140 50 Z" fill="#ff4a58" opacity=".35"/>
 <path d="M134 38 C140 20 172 6 216 26" stroke="#ffb3ba" stroke-opacity=".55" stroke-width="1.6" fill="none"/>
 <path d="M130 48 C142 32 170 26 200 38" stroke="#3a0509" stroke-opacity=".5" stroke-width="2" fill="none"/>
</g>

<g id="kxHelm">
 <path d="M102 60 C80 56 66 40 64 14 C80 32 92 36 106 38 Z" fill="url(#kxG)" stroke="#6b4308" stroke-width="2" stroke-linejoin="round"/>
 <path d="M158 60 C180 56 194 40 196 14 C180 32 168 36 154 38 Z" fill="url(#kxG)" stroke="#6b4308" stroke-width="2" stroke-linejoin="round"/>
 <path d="M97 64 C95 30 165 30 163 64 L163 94 C163 105 149 112 130 112 C111 112 97 105 97 94 Z" fill="url(#kxSt)" stroke="#14171c" stroke-width="2.4" stroke-linejoin="round"/>
 <path d="M130 33 L130 66" stroke="#fff" stroke-opacity=".7" stroke-width="3"/><path d="M133 33 L133 66" stroke="#14171c" stroke-opacity=".35" stroke-width="2"/>
 <path d="M97 62 C112 55 148 55 163 62 L163 69 C148 62 112 62 97 69 Z" fill="url(#kxG)" stroke="#6b4308" stroke-width="1.8"/>
 <path d="M101 69 L159 69 L157 83 L103 83 Z" fill="#0b0608" stroke="#14171c" stroke-width="1.5"/>
 <path d="M104 87 C106 101 154 101 156 87 L152 100 C146 108 114 108 108 100 Z" fill="url(#kxSd)" stroke="#14171c" stroke-width="1.5"/>
 <path d="M116 91 L116 104 M123 91 L123 106 M137 91 L137 106 M144 91 L144 104" stroke="#14171c" stroke-width="2.2" stroke-linecap="round"/>
 <path d="M130 83 L130 108" stroke="#14171c" stroke-opacity=".5" stroke-width="2"/>
 <path d="M105 44 C102 66 104 90 112 102" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.2"/>
 <path d="M158 48 C162 68 160 92 150 106" fill="none" stroke="#ff4a58" stroke-opacity=".55" stroke-width="2.2"/>
</g>
<g id="kxVisor">
 <path d="M104 72 L127 74 L125 80 L105 78 Z" fill="#ffb02e" filter="url(#kxGl)"/>
 <path d="M156 72 L133 74 L135 80 L155 78 Z" fill="#ffb02e" filter="url(#kxGl)"/>
 <path d="M107 75 L124 76.2 M153 75 L136 76.2" stroke="#fff4c4" stroke-width="1.6"/>
</g>

<g id="kxLeg">
 <path d="M90 204 L118 204 L117 260 L92 260 Z" fill="url(#kxSt)" stroke="#14171c" stroke-width="2.2" stroke-linejoin="round"/>
 <path d="M92 220 L117 220 M92 238 L117 238" stroke="#14171c" stroke-opacity=".35" stroke-width="1.5"/>
 <path d="M91 276 L117 276 L114 336 L95 336 Z" fill="url(#kxSt)" stroke="#14171c" stroke-width="2.2" stroke-linejoin="round"/>
 <path d="M104 280 L104 332" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
 <path d="M90 261 L76 266 L90 272 Z" fill="url(#kxG)" stroke="#6b4308" stroke-width="1.5" stroke-linejoin="round"/>
 <circle cx="104" cy="267" r="14" fill="url(#kxG)" stroke="#6b4308" stroke-width="2"/>
 <circle cx="104" cy="267" r="6" fill="url(#kxSt)" stroke="#6b4308" stroke-width="1.2"/>
 <path d="M84 336 L118 336 L128 348 L128 354 L78 354 Z" fill="url(#kxSd)" stroke="#14171c" stroke-width="2.2" stroke-linejoin="round"/>
 <path d="M94 341 L118 341" stroke="#ffe27a" stroke-opacity=".7" stroke-width="1.6"/>
</g>

<g id="kxArm">
 <path d="M70 114 L100 120 L94 168 L64 160 Z" fill="url(#kxSt)" stroke="#14171c" stroke-width="2.2" stroke-linejoin="round"/>
 <path d="M72 130 L96 134 M70 148 L94 152" stroke="#14171c" stroke-opacity=".4" stroke-width="1.8"/>
 <path d="M69 181 L83 163 L125 197 L111 215 Z" fill="url(#kxSt)" stroke="#14171c" stroke-width="2.2" stroke-linejoin="round"/>
 <path d="M82 171 L118 201" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
 <path d="M66 178 L52 193 L73 185 Z" fill="url(#kxG)" stroke="#6b4308" stroke-width="1.5" stroke-linejoin="round"/>
 <circle cx="76" cy="171" r="11.5" fill="url(#kxG)" stroke="#6b4308" stroke-width="2"/>
 <path d="M108 198 C108 192 118 192 124 196 L138 200 C142 204 140 214 134 216 L116 219 C108 219 104 213 106 207 Z" fill="url(#kxSd)" stroke="#14171c" stroke-width="2" stroke-linejoin="round"/>
 <path d="M118 201 L120 215 M125 202 L126 216 M132 204 L132 216" stroke="#14171c" stroke-opacity=".6" stroke-width="1.5"/>
 <path d="M109 200 C114 196 122 196 126 199" stroke="#ffe27a" stroke-width="2" fill="none"/>
</g>

<g id="kxPld">
 <path d="M44 128 C40 94 96 80 108 112 L100 138 C84 130 60 132 44 128 Z" fill="url(#kxSt)" stroke="#14171c" stroke-width="2.2" stroke-linejoin="round"/>
 <path d="M50 137 C66 143 88 143 102 147 L98 160 C80 158 62 156 52 150 Z" fill="url(#kxSd)" stroke="#14171c" stroke-width="2" stroke-linejoin="round"/>
 <path d="M44 128 C60 134 84 132 100 138" stroke="url(#kxG)" stroke-width="4.5" fill="none" stroke-linecap="round"/>
 <path d="M58 98 L50 68 L74 92 Z" fill="url(#kxG)" stroke="#6b4308" stroke-width="1.6" stroke-linejoin="round"/>
 <path d="M78 90 L78 62 L94 90 Z" fill="url(#kxG)" stroke="#6b4308" stroke-width="1.6" stroke-linejoin="round"/>
 <path d="M60 104 C66 94 80 90 94 97" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" fill="none"/>
</g>
</defs></svg>`;

const KNIGHT=`<svg class="kxv" viewBox="0 -24 260 394" aria-hidden="true">
<ellipse cx="130" cy="352" rx="78" ry="10" fill="#000" opacity=".55"/>
<g class="kxc">
 <path d="M86 112 L174 112 C212 150 236 258 216 352 C196 336 176 348 154 336 C138 350 120 336 104 346 C84 336 70 346 46 352 C38 256 56 152 86 112 Z" fill="url(#kxCp)" stroke="#2a0407" stroke-width="2" stroke-linejoin="round"/>
 <path d="M98 124 C88 210 92 290 98 340 M130 120 C130 200 128 280 130 338 M164 124 C176 210 176 290 168 342" stroke="#2a0407" stroke-width="3" fill="none" opacity=".45"/>
 <path d="M60 160 C50 230 54 300 58 346" stroke="#ff4a58" stroke-width="2" fill="none" opacity=".28"/>
</g>
<g class="kxbr">
 <g class="kxpl"><use href="#kxPlume"/></g>
 <use href="#kxLeg"/><use href="#kxLeg" transform="translate(260 0) scale(-1 1)"/>
 <path d="M88 202 L172 202 L182 238 C164 248 148 248 130 246 C112 248 96 248 78 238 Z" fill="url(#kxSt)" stroke="#14171c" stroke-width="2.2" stroke-linejoin="round"/>
 <path d="M84 221 C110 229 150 229 176 221" stroke="#14171c" stroke-opacity=".45" stroke-width="2" fill="none"/>
 <path d="M78 238 C96 248 112 248 130 246 C148 248 164 248 182 238" stroke="url(#kxG)" stroke-width="3.5" fill="none"/>
 <path d="M84 110 C78 144 86 176 92 196 L168 196 C174 176 182 144 176 110 C160 102 100 102 84 110 Z" fill="url(#kxSt)" stroke="#14171c" stroke-width="2.2" stroke-linejoin="round"/>
 <path d="M130 106 L130 192" stroke="#fff" stroke-opacity=".5" stroke-width="2.5"/>
 <path d="M92 152 C110 160 150 160 168 152 M94 172 C112 180 148 180 166 172" stroke="#14171c" stroke-opacity=".45" stroke-width="2" fill="none"/>
 <path d="M84 110 C100 102 160 102 176 110" fill="none" stroke="url(#kxG)" stroke-width="4"/>
 <path d="M174 116 C180 144 172 176 166 194" stroke="#ff4a58" stroke-opacity=".5" stroke-width="2.2" fill="none"/>
 <use href="#kxEm" x="112" y="120" width="36" height="36"/>
 <path d="M116 204 L144 204 L148 266 L130 280 L112 266 Z" fill="url(#kxCl)" stroke="#3a0509" stroke-width="2" stroke-linejoin="round"/>
 <path d="M118 262 L130 274 L142 262" stroke="url(#kxG)" stroke-width="2.5" fill="none"/>
 <rect x="90" y="190" width="80" height="14" rx="2" fill="url(#kxLe)" stroke="#12080a" stroke-width="1.5"/>
 <rect x="120" y="187" width="20" height="19" rx="3" fill="url(#kxG)" stroke="#6b4308" stroke-width="1.8"/>
 <circle cx="130" cy="196.5" r="3.6" fill="#e0394a" class="kxgm" filter="url(#kxGl)"/>
 <use href="#kxSword" transform="translate(130 194)"/>
 <use href="#kxArm"/><use href="#kxArm" transform="translate(260 5) scale(-1 1)"/>
 <use href="#kxPld"/><use href="#kxPld" transform="translate(260 0) scale(-1 1)"/>
 <path d="M100 98 L160 98 L168 121 L92 121 Z" fill="url(#kxSd)" stroke="#14171c" stroke-width="2" stroke-linejoin="round"/>
 <path d="M95 110 L165 110" stroke="url(#kxG)" stroke-width="3"/>
 <use href="#kxHelm"/><use href="#kxVisor" class="kxvz"/>
</g>
</svg>`;

const SWORD=`<svg viewBox="0 0 230 90" aria-hidden="true">
<ellipse cx="62" cy="45" rx="70" ry="42" fill="url(#kxAu)" class="kxa"/>
<g transform="translate(26 45) rotate(-90)"><use href="#kxSword"/></g>
<rect class="kxg" x="84" y="39" width="7" height="12" fill="#fff" filter="url(#kxGl)" opacity="0"/>
</svg>`;

const Q=[
['[1]','Ваш возраст и никнейм в Minecraft: <em>(минимум 15 лет)</em>'],
['[2]','Что вам больше всего нравится в <em>Minecraft</em> (копать, строить, исследовать новые локации):'],
['[3]','Ваш средний онлайн в сутки (в часах):'],
['[4]','Как давно вы играете в <em>Minecraft</em>?'],
['[5]','Расскажите о себе! <em>(минимум 20 слов)</em>'],
['[6]','В чём вы особенно хороши в <em>Minecraft</em>?'],
['[7]','Чем вы можете быть полезны Ордену?'],
['[8]','Почему мы должны принять именно вас? <em>(ваши отличительные качества)</em>'],
['[9]','Как вы узнали об Ордене? <em>(кто дал ссылку, где нашли информацию и т. д.)</em>'],
['[10]','Ваша специализация <em>(можно выбрать на <a href="https://diter5.github.io/Orden-Flaming-Rose/" target="_blank" rel="noopener noreferrer">сайте Ордена</a>)</em>']];
const EMB=[[6,7,0],[15,9,2],[27,8,4],[38,10,1],[49,7.5,3],[58,9.5,5],[69,8.5,.5],[79,10,2.5],[88,7,4.5],[95,9,1.5]].map(([l,d,t])=>`<s style="left:${l}%;--d:${d}s;--t:${t}s"></s>`).join('');
const KE=[[8,5,0,6,18],[22,4,1.6,7,-14],[38,3,.8,5.5,24],[56,5,2.4,6.5,-20],[70,4,.4,7.5,16],[84,3,3.1,6,-12],[14,3,3.8,5,10],[92,4,1.2,6.8,-18]].map(([x,z,t,d,w])=>`<s style="--x:${x}%;--z:${z}px;--t:${t}s;--d:${d}s;--w:${w}px"></s>`).join('');

const root=D.createElement('div');root.id='kxroot';
root.innerHTML=DEFS+`
<button class="kxs" id="kxs" type="button" hidden aria-label="Меч, воткнутый в край экрана. Нажми, чтобы вытащить его и призвать рыцаря Ордена">${SWORD}<span class="kxl">Вытащить меч</span></button>
<button class="kxk" id="kxk" type="button" hidden aria-label="Рыцарь Ордена Пылающей Розы: открыть анкету для вступления">
<span class="kxr"></span><span class="kxb">Ты вытащил меч — и я здесь. <b>Нажми на меня</b>, и я расскажу, как вступить в Орден Пылающей Розы.</span>${KNIGHT}<span class="kxe">${KE}</span></button>
<div class="kxo" id="kxo" hidden role="dialog" aria-modal="true" aria-labelledby="kxt"><div class="kbg">${EMB}</div>
<div class="kc"><button class="kx" id="kxx" type="button" aria-label="Закрыть">✕</button>
<aside class="kk"><div class="kpt" id="kxp"></div>
<div class="knm"><small>// Страж врат</small><b>Рыцарь Пылающей Розы</b></div>
<p class="kq">«Ворота Ордена открыты не для всех. Ответь на десять вопросов, и я доложу о тебе магистру.»</p>
<div class="kst"><span><i></i>Порог: открыт</span><span><i></i>Возраст: от 15 лет</span><span><i></i>Собеседование: магистр</span></div></aside>
<section class="km"><div class="kh"><small>Орден Пылающей Розы</small><h2 id="kxt">Анкета для вступления</h2></div>
<p class="ki">Для вступления в Орден вам необходимо <b>заполнить анкету</b>:</p>
<ol class="kl">${Q.map(([n,t],i)=>`<li style="--i:${i}"><i>${n}</i><span>${t}</span></li>`).join('')}</ol>
<p class="kn2">После одобрения анкеты вы будете приглашены <b>на личное собеседование с магистром</b>.</p>
<div class="kw"><span>⚠️</span><b>Несерьёзные («рофл») анкеты — тайм-аут на 1 день.</b></div>
<div class="kw"><span>⚠️</span><b>Заполняйте анкету внимательно, не спеша, соблюдая все пункты и вдумываясь в каждый вопрос.</b></div>
<p class="kp">📜 <b>P.S. Высший состав Ордена не обязан объяснять причины возможного отказа.</b></p>
<div class="kcta"><p>Заявку можно оставить здесь:</p><a class="kb2" href="https://discord.gg/AJgYrsgRQ" target="_blank" rel="noopener noreferrer">Подать заявку в Discord</a><button id="kxcp" type="button">Скопировать анкету</button><span>https://discord.gg/AJgYrsgRQ</span></div>
</section></div></div>`;
B.appendChild(root);

/* ---------- 3. логика ---------- */
const sw=$('kxs'),kn=$('kxk'),od=$('kxo'),ox=$('kxx');
{ // портрет в окне анкеты: тот же рыцарь, обрезанный до бюста
  const b=kn.querySelector('svg').cloneNode(true);b.setAttribute('viewBox','34 -26 192 182');$('kxp').appendChild(b)}
let state=0,open=0,byeT=0,hintT=0;
const rnd=(a,b)=>a+Math.random()*(b-a);
const A=()=>{try{return typeof ac!='undefined'?ac:null}catch(e){return null}};
const live=()=>{try{const a=A();return !!(a&&!(typeof mu!='undefined'&&mu)&&a.state=='running')}catch(e){return false}};
const nz=d=>{const a=A(),n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;return s};
const sfx=k=>{try{if(!live())return;const a=A(),t=a.currentTime,out=a.destination;
if(k=='draw'){const s=nz(.7),f=a.createBiquadFilter(),g=a.createGain();f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(5200,t+.5);
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.08);g.gain.exponentialRampToValueAtTime(.001,t+.65);s.connect(f);f.connect(g);g.connect(out);s.start(t);
[1760,2637,3520].forEach((fr,i)=>{const o=a.createOscillator(),h=a.createGain();o.type='sine';o.frequency.value=fr;h.gain.setValueAtTime(0,t+.05);h.gain.linearRampToValueAtTime(.05/(i+1),t+.06);h.gain.exponentialRampToValueAtTime(.0001,t+1.1+i*.15);o.connect(h);h.connect(out);o.start(t+.05);o.stop(t+1.5)})}
else if(k=='boom'){const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(38,t+.5);
g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.45,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(g);g.connect(out);o.start(t);o.stop(t+.65);
const s=nz(.3),f=a.createBiquadFilter(),h=a.createGain();f.type='lowpass';f.frequency.value=420;h.gain.setValueAtTime(.3,t);h.gain.exponentialRampToValueAtTime(.001,t+.28);s.connect(f);f.connect(h);h.connect(out);s.start(t);
[880,1320].forEach((fr,i)=>{const o2=a.createOscillator(),h2=a.createGain(),d=.12+i*.08;o2.type='triangle';o2.frequency.value=fr;h2.gain.setValueAtTime(0,t+d);h2.gain.linearRampToValueAtTime(.08,t+d+.005);h2.gain.exponentialRampToValueAtTime(.0001,t+d+.5);o2.connect(h2);h2.connect(out);o2.start(t+d);o2.stop(t+d+.55)})}
else if(k=='out'){const s=nz(.6),f=a.createBiquadFilter(),g=a.createGain();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(260,t+.5);
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.17,t+.08);g.gain.exponentialRampToValueAtTime(.001,t+.55);s.connect(f);f.connect(g);g.connect(out);s.start(t)}
}catch(e){}};

const mk=css=>{const e=D.createElement('u');e.className='kxfx';e.style.cssText=css;B.appendChild(e);return e};
const burst=(x,y)=>{
  const f=mk(`left:${x-130}px;top:${y-130}px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffd27a 16%,#e0394a99 40%,transparent 70%)`),
  w=mk(`left:${x-60}px;top:${y-60}px;width:120px;height:120px;border-radius:50%;border:2px solid #ff4a58;box-shadow:0 0 16px #ff4a58`),
  w2=mk(`left:${x-60}px;top:${y-60}px;width:120px;height:120px;border-radius:50%;border:1px solid #ffb02e`);
  const done=e=>{e.remove()};
  if(RM||!f.animate){[f,w,w2].forEach(done);return}
  f.animate([{transform:'scale(.2)',opacity:1},{transform:'scale(1.5)',opacity:0}],{duration:760,easing:'ease-out'}).onfinish=()=>done(f);
  w.animate([{transform:'scale(.3)',opacity:.95},{transform:'scale(3.4)',opacity:0}],{duration:850,easing:'cubic-bezier(.2,.7,.2,1)'}).onfinish=()=>done(w);
  w2.animate([{transform:'scale(.2)',opacity:.9},{transform:'scale(2.4)',opacity:0}],{duration:650,delay:120,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'}).onfinish=()=>done(w2);
  const C=['#ff7a1a','#ffd166','#e0394a','#fff','#ff4a58'];
  for(let i=0;i<28;i++){const a=Math.PI/2+rnd(-.2,Math.PI+.2),d=rnd(70,260),z=rnd(3,6),c=C[i%C.length],
    e=mk(`left:${x}px;top:${y}px;width:${z}px;height:${z}px;border-radius:50%;background:${c};box-shadow:0 0 10px ${c}`);
    e.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d*.8+rnd(10,70)}px) scale(.15)`,opacity:0}],{duration:rnd(600,1100),easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>done(e)}
};
const org=()=>{const r=sw.getBoundingClientRect();return[innerWidth-18,r.top+r.height/2]};

const summon=()=>{
  if(state||open)return;state=1;clearTimeout(hintT);clearTimeout(byeT);sw.classList.remove('hint');
  const[x,y]=org();sfx('draw');
  if(!RM&&sw.animate)sw.animate([{translate:'0 0'},{translate:'-9px 2px'},{translate:'5px -2px'},{translate:'-12px 3px'},{translate:'-4px 0'},{translate:'0 0'}],{duration:380});
  setTimeout(()=>{
    sw.classList.add('gone');burst(x,y);sfx('boom');
    kn.getAnimations&&kn.getAnimations().forEach(a=>a.cancel());
    kn.hidden=false;void kn.offsetWidth;kn.classList.add('on');
    if(!RM&&kn.animate)kn.animate([{transform:'translateX(118%)',opacity:0,filter:'brightness(3.6)'},{transform:'translateX(-5%)',opacity:1,filter:'brightness(1.7)',offset:.62},{transform:'translateX(0)',opacity:1,filter:'brightness(1)'}],{duration:980,easing:'cubic-bezier(.22,.9,.3,1)'});
    kn.classList.add('arr');byeT=setTimeout(leave,17e3);
  },RM?0:400);
};
const hideKnight=cb=>{
  kn.classList.remove('arr');
  const fin=()=>{kn.classList.remove('on');kn.hidden=true;cb&&cb()};
  if(!RM&&kn.animate){sfx('out');kn.animate([{transform:'translateX(0)',opacity:1},{transform:'translateX(118%)',opacity:0}],{duration:650,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'}).onfinish=fin}else fin()};
const pulse=()=>{if(!RM&&sw.animate)sw.animate([{filter:'drop-shadow(0 0 30px #fff) brightness(2.4)'},{filter:'drop-shadow(0 0 9px #e0394a77) brightness(1)'}],{duration:700,easing:'ease-out'})};
const scheduleHint=first=>{clearTimeout(hintT);hintT=setTimeout(()=>{
  if(!state&&!open&&!D.hidden&&sw.classList.contains('in')){sw.classList.add('hint');setTimeout(()=>sw.classList.remove('hint'),3600)}scheduleHint()},first?rnd(16e3,22e3):rnd(50e3,85e3))};
const leave=()=>{if(state!=1)return;state=0;clearTimeout(byeT);hideKnight(()=>{if(!open){sw.classList.remove('gone');pulse()}});scheduleHint()};
const openO=()=>{if(open)return;open=1;clearTimeout(byeT);clearTimeout(hintT);
  if(state==1){state=0;hideKnight()}
  sw.classList.add('gone');od.hidden=false;void od.offsetWidth;od.classList.add('on');B.style.overflow='hidden';ox.focus({preventScroll:true});sfx('out')};
const closeO=()=>{if(!open)return;open=0;od.classList.remove('on');setTimeout(()=>{if(!open)od.hidden=true},350);B.style.overflow='';
  state=0;sw.classList.remove('gone');pulse();scheduleHint()};
sw.onclick=summon;
kn.onclick=openO;
kn.addEventListener('pointerenter',()=>clearTimeout(byeT));
kn.addEventListener('pointerleave',()=>{if(state==1){clearTimeout(byeT);byeT=setTimeout(leave,7e3)}});
ox.onclick=closeO;od.querySelector('.kbg').onclick=closeO;od.addEventListener('click',e=>{if(e.target==od)closeO()});
addEventListener('keydown',e=>{if(e.key=='Escape')closeO()});
$('kxcp').onclick=()=>{const t=[...od.querySelectorAll('.kl li')].map(li=>li.querySelector('i').textContent+' '+li.querySelector('span').textContent.trim()).join('\n'),
done=()=>{try{toast('Анкета скопирована')}catch(e){}},old=()=>{const a=D.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';B.appendChild(a);a.select();try{D.execCommand('copy');done()}catch(e){}a.remove()};
if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(t).then(done,old);else old()};
addEventListener('ofr-knight',summon);

/* ---------- 4. меч появляется, когда закончилась заставка ---------- */
const ready=setInterval(()=>{if(D.documentElement.classList.contains('pre'))return;clearInterval(ready);
  sw.hidden=false;void sw.offsetWidth;setTimeout(()=>sw.classList.add('in'),700);scheduleHint(true)},300);
})();
