/* VIA·L — вкладка «Специалист» (2026-10-16). Один код для двух мест:
   • внутри приложения (interpreter-via-l.html → #specPanel): вкладка открывается без перезагрузки страницы.
     Раньше это была отдельная страница, и каждый переход туда/обратно заново грузил всё приложение — мерцало;
   • отдельная страница my-specialist.html (ссылки с лендинга, science.html, research-consent.html, старые
     пуши) — тонкая оболочка над этим же файлом.
   Разметка и стили живут в теневом DOM хоста: стили приложения (.card, .btn, светлые поля ввода с !important)
   сюда не протекают, а наши — наружу; id внутри не пересекаются с id приложения. Обработчики в разметке —
   через window.vialSp. Тексты ×12 — без изменений, перенесены из my-specialist.html как были.

   vialSp.mount(host, {standalone, home, onHome, scroller, want:{chat,review}, lang}) — один раз;
   vialSp.open({chat, review}) — показ вкладки (сброс на главный экран вкладки + свежие данные);
   vialSp.hide() — уход с вкладки (закрыть переписку, остановить опрос и запись);
   vialSp.setLang(l). */
(function(){
var CSS = `
.wrap>.card{opacity:0;transition:opacity .22s ease;animation:spShowSafe 0s 1.5s forwards;}   /* страховка: что бы ни упало — через 1,5 с видно */
@keyframes spShowSafe{to{opacity:1;}}
.wrap>.card.ready{opacity:1;}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:host{
  /* Типографический канон — общий с приложением (docs/TYPOGRAPHY-CANON.md, 2026-08-24).
     Аудитория 40+: ниже --fs-cap не опускаться. На телефоне вся шкала на ступень выше,
     --fs-body = 17px (системный размер body в iOS). */
  --fs-cap:   13px;
  --fs-body:  15px;
  --fs-title: 18px;
  --fs-hero:  24px;

  /* Светлая тема витрины (бренд-крем) */
  --bg:#F5F3EF; --surface:rgba(0,0,0,.035); --surface-2:#ffffff;
  --gold:#C49A3C; --gold-lt:#E2B95A; --gold-dim:rgba(196,154,60,.22); --gold-txt:#8a6a1c;
  --t1:#1a1712; --t2:#4a453c; --t3:#8a8272;
  --ok:#2e7d54; --ok-dim:rgba(46,125,84,.10); --alert:#c0392b;
  --b1:rgba(0,0,0,.10); --b2:rgba(160,120,32,.42);
}
:host([data-lang="ja"]){font-family:'Noto Sans JP',sans-serif}
:host([data-lang="ko"]){font-family:'Noto Sans KR',sans-serif}
:host{display:block;
  font-family:'DM Sans',sans-serif;font-weight:300;color:var(--t1);
  -webkit-font-smoothing:antialiased;
}
/* Отступы — на внутреннем слое: правило «* {padding:0}» документа (и приложения, и оболочки) бьёт по самому хосту
   сильнее, чем :host изнутри, и отступы пропадали. */
.sp-page{position:relative;padding:calc(14px + env(safe-area-inset-top,0px)) 18px calc(16px + env(safe-area-inset-bottom,0px));}   /* вырез/индикатор дома: без этого шапка с ✕ уезжала под статус-бар */
.wrap{max-width:480px;margin:0 auto}
.topline{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
/* Тот же бренд-жетон, что ✕ на тёмных экранах приложения (тёмная подложка + золотая рамка):
   белый кружок с бледной обводкой читался на бежевом как чужой системный элемент. */
.back{
  width:34px;height:34px;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;
  background:#151a24;border:1px solid rgba(226,185,90,.55);color:#EEC77A;
  border-radius:50%;font-size:var(--fs-title);line-height:1;cursor:pointer;text-decoration:none;
  box-shadow:0 2px 10px rgba(0,0,0,.28);transition:box-shadow .2s,border-color .2s,transform .12s;
}
.back:hover{border-color:rgba(226,185,90,.85);box-shadow:0 0 16px rgba(226,185,90,.35)}
.back:active{transform:scale(.9)}
.card{
  background:linear-gradient(160deg,#ffffff 0%,#fdfbf6 60%,#faf6ec 100%);border:1px solid rgba(160,120,32,.28);border-radius:20px;
  padding:20px 20px;box-shadow:0 8px 30px rgba(120,90,30,.10);
}
.card{position:relative;}
.card,.speccard{background:rgba(6,9,18,.42)!important;border:1px solid rgba(226,185,90,.22)!important;box-shadow:none!important;   /* единый стиль блоков — как «Мой прогресс» (2026-10-10) */
  border-radius:16px!important;
  --t1:#fff;--t2:rgba(255,255,255,.86);--t3:rgba(255,255,255,.62);--surface-2:rgba(255,255,255,.06);--b1:rgba(255,255,255,.14);--b2:rgba(226,185,90,.55);--gold-txt:#EEAF54;--ok:#4ECCA3;color:var(--t1);}
.card .msg.in,.card .chatbar,.card .photomenu,.card .chatrow textarea,.card .codebox,.speccard .sc-photo-ph,#quizPrompt{background:rgba(255,255,255,.07)!important;color:var(--t1);}
.card .chatbar textarea{color:var(--t1);}
/* Шапки каталога и подбора стоят ВНЕ карточек: после тёмного стиля 10-10 текст в них остался тёмным на тёмном фоне
   (живой экран владельца 2026-10-15) — даём им те же светлые цвета, что и карточкам. */
.dk-head{--t1:#fff;--t2:rgba(255,255,255,.86);--t3:rgba(255,255,255,.62);--b1:rgba(255,255,255,.14);--gold-txt:#EEAF54;color:var(--t1);}
.codewrap{margin-top:16px;border:1px solid var(--b1);border-radius:16px;padding:0 14px;}
.codewrap>summary{list-style:none;display:flex;align-items:center;gap:10px;cursor:pointer;padding:13px 0;}
.codewrap>summary::-webkit-details-marker{display:none}
.codewrap>summary>span:first-child{flex:1;display:flex;flex-direction:column;gap:2px;font-size:var(--fs-body);color:var(--t1);}
.codewrap>summary small{font-size:var(--fs-cap);color:var(--t3);}
.codewrap .cw-ch{color:var(--gold-lt);font-size:22px;transition:transform .2s;}
.codewrap[open] .cw-ch{transform:rotate(90deg);}
.codewrap[open]{padding-bottom:14px;}
.eyebrow{font-size:var(--fs-cap);letter-spacing:4px;text-transform:uppercase;color:var(--gold-txt);margin-bottom:5px;text-align:center}
h1{font-family:'Playfair Display',serif;font-weight:400;font-size:23px;text-align:center;margin-bottom:6px}
.intro{font-size:var(--fs-body);color:var(--t2);line-height:1.5;text-align:center;margin-bottom:12px}
label.fld{display:block;margin-bottom:9px}
label.fld .lbl{display:block;font-size:var(--fs-cap);letter-spacing:1.5px;text-transform:uppercase;color:var(--gold-txt);font-weight:600;margin-bottom:6px}
label.fld .opt{text-transform:none;letter-spacing:0;color:var(--t3)}
input.in{
  width:100%;background:var(--surface-2);border:1px solid var(--b1);border-radius:12px;
  color:var(--t1);font-family:inherit;font-size:var(--fs-title);font-weight:300;padding:10px 14px;
}
input.in::placeholder{color:var(--t3)}
input.in:focus{outline:none;border-color:var(--b2);box-shadow:0 0 0 3px var(--gold-dim)}
input.in.err{border-color:var(--alert)}
#code{text-transform:uppercase;letter-spacing:2px}
.specfound{
  display:none;margin:-8px 0 18px;padding:11px 14px;border-radius:12px;
  background:var(--ok-dim);border:1px solid rgba(78,204,163,.3);font-size:var(--fs-body);color:var(--t1);
}
.specfound b{color:var(--ok);font-weight:500}
.consent{display:flex;gap:11px;align-items:flex-start;margin-bottom:12px;cursor:pointer}
.consent input{margin-top:3px;width:17px;height:17px;flex-shrink:0;accent-color:var(--gold)}
.consent span{font-size:var(--fs-cap);color:var(--t2);line-height:1.65}
.btn{
  width:100%;background:linear-gradient(135deg,var(--gold),var(--gold-lt));
  color:#1a1408;border:none;border-radius:12px;font-family:inherit;font-size:var(--fs-title);
  font-weight:500;letter-spacing:.5px;padding:13px;cursor:pointer;transition:transform .15s,opacity .15s;
}
.btn:hover{transform:translateY(-1px)}
.btn:active{transform:scale(.98)}
.btn:disabled{opacity:.55;cursor:default;transform:none}
.btn.ghost{background:none;border:1px solid var(--b1);color:var(--t2);margin-top:12px}
.formerr{display:none;font-size:var(--fs-cap);color:var(--alert);text-align:center;margin-top:14px}
.formerr.show{display:block}
/* Разовый разбор со специалистом (docs/SPECIALIST-REVIEW-PLAN.md) */
.rvh{font-size:var(--fs-cap);letter-spacing:1.5px;text-transform:uppercase;color:var(--gold-txt);font-weight:600;margin:14px 0 6px;text-align:start}
/* отступ и выравнивание — логические: в иврите маркеры справа */
.rvl{margin:0 0 4px;padding-inline-start:20px;text-align:start;font-size:var(--fs-body);color:var(--t2);line-height:1.55}
.rvl li{margin-bottom:6px}
#reviewView .card .fld:first-of-type{margin-top:16px}
.rvstate{display:none;margin-top:14px;padding:11px 14px;border-radius:12px;background:var(--surface-2);border:1px solid var(--b1);font-size:var(--fs-body);color:var(--t1);line-height:1.5;text-align:start}
.rvstate.late{border-color:var(--alert)}
/* success / connected */
#done{display:none;text-align:center}
.tick{width:58px;height:58px;border-radius:50%;background:var(--ok-dim);border:1px solid rgba(78,204,163,.35);
  display:flex;align-items:center;justify-content:center;font-size:28px;color:var(--ok);margin:0 auto 20px}
.codebox{
  margin:22px 0 6px;padding:16px;border-radius:14px;background:#fbf7ee;border:1px solid var(--b2);
  font-family:'Playfair Display',serif;font-size:26px;letter-spacing:4px;color:var(--gold-txt);
}
.codehint{font-size:var(--fs-cap);color:var(--t3);line-height:1.6;margin-bottom:26px}
.unlink{background:none;border:none;color:var(--t3);font-family:inherit;font-size:var(--fs-cap);
  text-decoration:underline;cursor:pointer;margin-top:18px}
.unlink:hover{color:var(--alert)}
/* Каталог специалистов */
#chatView{display:none}
.chatlog{display:flex;flex-direction:column;gap:9px;margin:14px 0 16px;max-height:58vh;overflow-y:auto;padding-right:2px}
.msg{max-width:84%;padding:10px 13px;border-radius:14px;font-size:var(--fs-body);line-height:1.5;white-space:pre-wrap;word-wrap:break-word}
.msg.out{align-self:flex-start;background:rgba(226,185,90,.12);border:1px solid rgba(226,185,90,.35);color:var(--t1)}
.msg.in{align-self:flex-end;background:#fff;border:1px solid var(--b1);color:var(--t1)}
.msg .who{display:block;font-size:var(--fs-cap);color:var(--t3);margin-bottom:3px}
.chatrow{display:flex;gap:8px;align-items:flex-end}
/* Панель ввода как в мессенджере (просьба владельца 2026-09-25): поле на всю ширину и растёт с текстом,
   слева фото, справа микрофон; когда есть текст — вместо микрофона «отправить». */
.chatbar{display:flex;align-items:flex-end;gap:4px;background:#fff;border:1px solid var(--b1);border-radius:24px;padding:4px;box-shadow:0 2px 10px rgba(120,90,30,.06)}
.chatbar textarea{flex:1;min-width:0;border:none;outline:none;resize:none;background:transparent;font-family:inherit;font-size:var(--fs-body);line-height:1.4;padding:10px 6px;max-height:132px;color:var(--t1)}
.cb-btn{flex:0 0 40px;width:40px;height:40px;border-radius:50%;border:none;display:flex;align-items:center;justify-content:center;background:transparent;color:var(--gold-txt);cursor:pointer;padding:0;margin:0}
.cb-btn svg{width:22px;height:22px}
.cb-send{background:linear-gradient(135deg,var(--gold-lt),var(--gold));color:#fff}
.cb-btn.rec{background:#c0392b;color:#fff}
.photomenu{display:none;flex-direction:column;gap:2px;background:#fff;border:1px solid var(--b1);border-radius:14px;box-shadow:0 8px 24px rgba(120,90,30,.18);padding:4px;margin:0 0 8px;width:max-content}
.photomenu.show{display:flex}
.photomenu button{border:none;background:none;text-align:left;padding:12px 16px;font-size:var(--fs-body);font-family:inherit;color:var(--t1);cursor:pointer;border-radius:10px}
.photomenu button:active{background:var(--gold-dim)}
.chatrec{display:none;align-items:center;gap:8px;font-size:var(--fs-cap);color:#c0392b;margin:0 0 8px 6px}
.chatrec .dot{width:9px;height:9px;border-radius:50%;background:#c0392b;animation:recpulse 1s infinite}
@keyframes recpulse{50%{opacity:.25}}
/* Переписка на весь экран, как в мессенджере (просьба владельца 2026-09-25): раньше она жила внутри
   прокручиваемой страницы — заголовок уезжал, лента крутилась отдельно (прокрутка в прокрутке), поле ввода
   пряталось. Теперь #chatView закреплён между верхом экрана и нижним меню (или клавиатурой — _chatFit),
   лента растягивается и крутится одна, поле ввода всегда видно. */
#chatView.fixed{position:fixed;left:0;right:0;top:0;bottom:0;z-index:150;display:flex;flex-direction:column;
  background:linear-gradient(180deg,#242c39 0%,#1b2029 60%,#181e28 100%);padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px;max-width:480px;margin:0 auto;box-sizing:border-box}
#chatView.fixed .catback{flex:0 0 auto;margin:0 0 6px}
#chatView.fixed .card{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;margin:0;padding:12px 12px 10px}
#chatView.fixed .card .eyebrow,#chatView.fixed #chatTitle{display:none}
#chatView.fixed #chatWho{flex:0 0 auto;margin:0 0 8px;font-weight:600;color:var(--t1)}
#chatView.fixed .chatlog{flex:1 1 auto;min-height:0;max-height:none;margin:0 0 10px;overscroll-behavior:contain}
#chatView.fixed .chatbar,#chatView.fixed .chatrec,#chatView.fixed .formerr{flex:0 0 auto}
.msg img{display:block;max-width:220px;width:100%;border-radius:10px;margin-top:2px}
.msg audio{display:block;width:230px;max-width:100%;margin-top:2px}
.msg .rccard{display:block;white-space:normal}
.msg .rccard b{display:block;font-weight:600}
.msg .rccard span{display:block;font-size:var(--fs-cap);color:var(--t3);margin:2px 0 8px}
.msg .rccard button{background:#234E4B;color:#fff;border:none;border-radius:20px;padding:8px 18px;font-size:var(--fs-body);font-family:inherit;cursor:pointer}
.chatrow textarea{flex:1;min-height:44px;max-height:120px;resize:vertical;border:1px solid var(--b1);border-radius:12px;padding:11px 12px;font-family:inherit;font-size:var(--fs-body);background:#fff;color:var(--t1)}
.chatbadge{display:inline-block;min-width:19px;padding:0 5px;margin-left:7px;border-radius:50px;background:var(--alert);color:#fff;font-size:var(--fs-cap);line-height:19px;text-align:center}
.catback{background:none;border:none;color:#EEAF54;font-family:inherit;font-size:var(--fs-body);font-weight:600;cursor:pointer;padding:6px 0;}
.cchip{font-size:var(--fs-cap);padding:7px 14px;border-radius:50px;border:1px solid var(--b1);background:#fff;color:var(--t2);cursor:pointer;white-space:nowrap;}
.cchip.active{background:linear-gradient(135deg,var(--gold),var(--gold-lt));color:#1a1408;border-color:transparent;font-weight:500;}
.catlang{appearance:none;-webkit-appearance:none;border:1px solid var(--b1);background-color:#fff;color:var(--t1);border-radius:10px;padding:9px 38px 9px 14px;font-family:inherit;font-size:var(--fs-body);min-width:180px;max-width:100%;cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8' fill='none' stroke='%238a6a1c' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center;background-size:12px;}
.speccard{background:#fff;border:1px solid rgba(160,120,32,.22);border-radius:16px;padding:14px;margin-bottom:12px;box-shadow:0 4px 16px rgba(120,90,30,.07);}
.speccard .sc-photo{width:40%;max-width:170px;aspect-ratio:3/4;height:auto;border-radius:14px;object-fit:cover;object-position:center 15%;flex:none;background:#2A2D33;cursor:zoom-in;}   /* 2026-10-27: крупное фото на графите, по нажатию — целиком (концепт владельца) */
.speccard .sc-photo-ph{width:40%;max-width:170px;aspect-ratio:3/4;height:auto;border-radius:14px;flex:none;background:#f2ead9;display:flex;align-items:center;justify-content:center;color:var(--gold-txt);font-size:20px;font-weight:600;}
.seeall{display:inline-flex;align-items:center;gap:6px;background:none;border:none;color:var(--gold-txt);font-family:inherit;font-size:var(--fs-body);font-weight:600;cursor:pointer;padding:4px 0;}
/* Карусель специалистов на экране входа */
.car-wrap{position:relative;}
.car-track{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;}
.car-track::-webkit-scrollbar{display:none;}
.car-slide{flex:0 0 88%;scroll-snap-align:center;}
.car-slide .speccard{margin-bottom:0;}
.car-slide:only-child{flex-basis:100%;}   /* один специалист — карточка на всю ширину, без пустоты справа */
.seeall{white-space:nowrap;}
.seeall-btn{display:flex;justify-content:center;width:100%;box-sizing:border-box;margin-top:12px;padding:13px 14px;border:1px solid rgba(226,185,90,.55);border-radius:14px;background:rgba(226,185,90,.07);}
.car-arrow{position:absolute;top:42px;width:30px;height:30px;border-radius:50%;border:1px solid var(--b1);background:rgba(255,255,255,.92);color:var(--gold-txt);font-size:18px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(120,90,30,.15);z-index:2;}
.car-prev{left:-6px;} .car-next{right:-6px;}
@media (max-width:599px){
  :host{ --fs-cap:14px; --fs-body:17px; --fs-title:20px; --fs-hero:26px; }
}
.wrap{padding-bottom:calc(78px + env(safe-area-inset-bottom,0px));}

/* карточка специалиста внутри общей карточки — внутренний блок */
.card .speccard{background:rgba(255,255,255,.03)!important;border-color:rgba(226,185,90,.14)!important;}
.vh-i{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;border:1px solid rgba(138,106,31,.6);background:none;color:#8A6A1F;font:italic 600 15px Georgia,serif;cursor:pointer;flex-shrink:0;vertical-align:middle;margin-inline-start:8px;}
`;
var MARKUP = `<div class="sp-page">
<div class="wrap">
  <div class="topline">
    <!-- Закрытие: пробуем плавный history.back(); если через 250мс страница не сменилась (в webview Capacitor
         back молча не срабатывал — кнопка «зависала»), жёстко уходим в приложение. href — запасной путь. 2026-07-21. -->
    <!-- ✕ убран 2026-08-25: страница стала вкладкой приложения, выход — через нижнюю навигацию. -->
    <span></span>
  </div>

  <div class="card">
    <!-- ── FORM ─────────────────────────────── -->
    <div id="form">
      <button type="button" class="vh-i" aria-label="?" onclick="if(window.vialHelp)vialHelp.open('guide')" style="position:absolute;top:16px;right:16px;border-color:rgba(226,185,90,.6);color:#EEAF54;">i</button>
      <div class="eyebrow" onclick="vialSp._rvDiagTap()">VIA·L</div>
      <div id="rvDiag" style="display:none;font-size:11px;color:var(--t3);text-align:center;word-break:break-word;margin-bottom:6px;"></div>
      <h1 data-t="title">My guide</h1>
      <p class="intro" data-t="sub_spec"></p>
      <!-- Разовый разбор со специалистом (docs/SPECIALIST-REVIEW-PLAN.md). Виден только в приложении,
           когда стор отдал товар; цена — из стора, в тексте её нет. -->
      <div class="speccard" id="rvTeaser" style="display:none;margin-top:14px;text-align:start;">
        <div style="font-weight:600;color:var(--t1);margin-bottom:4px;" data-t="rv_t"></div>
        <div style="font-size:var(--fs-cap);color:var(--t2);line-height:1.5;margin-bottom:12px;" data-t="rv_s"></div>
        <button type="button" class="btn" onclick="vialSp.openReview()"><span data-t="rv_more"></span> · <span id="rvTeaserPrice"></span></button>
      </div>
      <!-- Рекомендации на 3 месяца (2026-11-02): второй разовый товар, показывается по тем же правилам. -->
      <div class="speccard" id="plTeaser" style="display:none;margin-top:10px;text-align:start;">
        <div style="font-weight:600;color:var(--t1);margin-bottom:4px;" data-t="pl_t"></div>
        <div style="font-size:var(--fs-cap);color:var(--t2);line-height:1.5;margin-bottom:12px;" data-t="pl_s"></div>
        <button type="button" class="btn" onclick="vialSp.openReview('plan')"><span data-t="rv_more"></span> · <span id="plTeaserPrice"></span></button>
      </div>

      <!-- Нет кода → витрина наставников (public=1) + запись на 15-мин знакомство -->
      <div id="noCode" style="display:none;margin-top:10px;border-top:1px solid var(--b1);padding-top:12px;">
        
        <div id="showcase"></div>
        <!-- Фолбэк (пустая витрина): знакомство с основателем, uk/ru -->
        <a class="btn" id="bookIntro" href="https://cal.com/marynaviael/%D0%B1%D0%B5%D1%81%D0%BF%D0%BB%D0%B0%D1%82%D0%BD%D0%B0%D1%8F-%D0%BA%D0%BE%D0%BD%D1%81%D1%83%D0%BB%D1%8C%D1%82%D0%B0%D1%86%D0%B8%D1%8F" target="_blank" rel="noopener" style="display:none;align-items:center;justify-content:center;gap:8px;text-decoration:none;text-align:center;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg><span data-t="nocode_book">Записаться на знакомство (15 мин) →</span></a>
      </div>
      <!-- Подключение по коду — строкой внизу (план структуры §9, 2026-10-10): у покупателя из стора кода нет,
           и поле ввода первым экраном читалось как «не для меня». Раскрывается по нажатию. -->
      <details class="codewrap" id="codeWrap">
        <summary><span><span data-t="code_q">Уже на сопровождении у специалиста?</span><small data-t="code_q_s">Подключитесь по его коду</small></span><span class="cw-ch">›</span></summary>
        <p class="intro" data-t="intro">Enter your guide's code — they will see that you've connected and contact you by email about a consultation.</p>

        <label class="fld">
          <span class="lbl" data-t="code_label">Guide code</span>
          <input class="in" id="code" autocomplete="off" maxlength="20" placeholder="AB12CD">
        </label>
        <div class="specfound" id="specfound"></div>

        <label class="fld">
          <span class="lbl" data-t="email_label">Your email</span>
          <input class="in" id="email" type="email" autocomplete="email" placeholder="you@email.com">
        </label>

        <label class="fld">
          <span class="lbl"><span data-t="name_label">Your name</span> <span class="opt" data-t="name_opt">(optional)</span></span>
          <input class="in" id="name" autocomplete="name" maxlength="80">
        </label>

        <label class="consent">
          <input type="checkbox" id="consent" aria-label="Consent">
          <span id="consentText"></span>
        </label>

        <button type="button" class="btn" id="connectBtn" onclick="vialSp.connect()" data-t="connect">Connect</button>
        <div class="formerr" id="formerr"></div>

      </details>
    </div>

    <!-- ── DONE / CONNECTED ─────────────────── -->
    <div id="done">
      <div class="tick">✓</div>
      <h1 id="doneTitle" data-t="ok_title">You're connected</h1>
      <p class="intro" id="doneDesc" style="margin-bottom:0"></p>
      <div class="codebox" id="doneCode" style="display:none"></div>
      <p class="codehint" id="codeHint" style="display:none" data-t="code_hint">Save this code — it's the number of your connection to your guide.</p>
      <!-- Разовый разбор: срок ответа, продление, просрочка с путём возврата. Приходит с перепиской. -->
      <div class="rvstate" id="rvState"><span id="rvStateText"></span>
        <button type="button" class="btn ghost" id="rvRefundBtn" onclick="vialSp.refundReview()" style="display:none;margin-top:10px;" data-t="rv_refund_btn"></button>
        <button type="button" class="btn" id="rvAgainBtn" onclick="vialSp.openAgain()" style="display:none;margin-top:10px;"></button>
      </div>
      <!-- Обмен данными включается той же галочкой согласия при подключении, а здесь им можно
           управлять дальше: пауза не должна стоить человеку связи и переписки. 2026-09-24. -->
      <label id="shareRow" style="display:flex;align-items:flex-start;gap:10px;margin-top:20px;text-align:left;cursor:pointer;">
        <input type="checkbox" id="shareBox" onchange="vialSp.toggleShare(this.checked)" style="margin-top:3px;flex-shrink:0;">
        <span>
          <span data-t="share_t" style="font-weight:600;">My guide sees my daily data</span>
          <span id="shareNote" data-t="share_note" style="display:block;font-size:.86em;color:#7a7266;line-height:1.5;margin-top:3px;"></span>
        </span>
      </label>
      <button type="button" class="btn" id="chatBtn" onclick="vialSp.openChat()" style="margin-top:20px;"><span data-t="chat_open">Message</span><span id="chatBadge" class="chatbadge" style="display:none">0</span></button>
      <a class="btn ghost" id="openIp" href="#" style="display:block;text-decoration:none;text-align:center;" data-t="open_ip">Open the app →</a>
      <button type="button" class="unlink" id="unlinkBtn" onclick="vialSp.unlink()" data-t="unlink">Withdraw consent and disconnect</button>
    </div>
  </div>

  <!-- ── ПЕРЕПИСКА со специалистом (по коду карточки; ответы приходят на языке клиента) ── -->
  <div id="chatView">
    <button type="button" class="catback" onclick="vialSp.closeChat()" id="chatBackBtn">← Назад</button>
    <div class="card">
      <div class="eyebrow" style="text-align:center;">VIA·L</div>
      <h1 id="chatTitle" style="margin-bottom:4px;" data-t="chat_title">Messages</h1>
      <p class="intro" id="chatWho" style="margin-bottom:10px;"></p>
      <div class="chatlog" id="chatLog"></div>
      <div class="chatrec" id="chatRec"><span class="dot"></span><span id="chatRecText"></span></div>
      <!-- Android: встроенный браузер на input без capture открывает только галерею, камеры нет. Поэтому
           на Android своё меню «Камера / Галерея»; камера — отдельный input с capture. iOS показывает оба
           варианта системным меню сам — там меню не нужно. 2026-09-26. -->
      <input type="file" accept="image/*" capture="environment" id="chatCamInput" onchange="vialSp.pickPhoto(this)" style="display:none">
      <div class="photomenu" id="photoMenu">
        <button type="button" onclick="vialSp._photoPick(true)" id="pmCam">📷 Camera</button>
        <button type="button" onclick="vialSp._photoPick(false)" id="pmGal">🖼 Gallery</button>
      </div>
      <p class="intro" id="chatClosed" style="display:none;text-align:start;margin:0 0 6px;" data-t="rv_chat_closed"></p>
      <div class="chatbar">
        <label class="cb-btn" id="chatPhotoBtn" aria-label="Photo" onclick="return vialSp._photoTap(event)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>
          <input type="file" accept="image/*" onchange="vialSp.pickPhoto(this)" style="display:none">
        </label>
        <textarea id="chatText" rows="1" data-t-ph="chat_ph" placeholder="Your message" oninput="vialSp._chatSync()"></textarea>
        <button type="button" class="cb-btn" id="chatMic" onclick="vialSp.toggleVoice()" aria-label="Voice">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>
        </button>
        <button type="button" class="cb-btn cb-send" id="chatSend" onclick="vialSp.sendMsg()" aria-label="Send" style="display:none">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>
        </button>
      </div>
      <p class="formerr" id="chaterr"></p>
    </div>
  </div>

  <!-- ── РАЗБОР СО СПЕЦИАЛИСТОМ: что входит + покупка (docs/SPECIALIST-REVIEW-PLAN.md §1.1) ── -->
  <div id="reviewView" style="display:none;">
    <button type="button" class="catback" onclick="vialSp.closeReview()" id="rvBackBtn">← Назад</button>
    <div class="card">
      <div class="eyebrow">VIA·L</div>
      <!-- Заголовок и списки — по виду покупки (разбор / рекомендации на 3 месяца), заполняет _rvTexts. -->
      <h1 id="rvH"></h1>
      <p class="intro" id="rvSub"></p>
      <div class="rvh" data-t="rv_get_h"></div>
      <ul class="rvl" id="rvGet"></ul>
      <div class="rvh" data-t="rv_how_h"></div>
      <ol class="rvl" id="rvHow"></ol>
      <div class="rvh" data-t="rv_imp_h"></div>
      <ul class="rvl" id="rvImp"></ul>
      <label class="fld">
        <span class="lbl" data-t="email_label">Your email</span>
        <input class="in" id="rvEmail" type="email" autocomplete="email" placeholder="you@email.com">
      </label>
      <label class="fld">
        <span class="lbl"><span data-t="name_label">Your name</span> <span class="opt" data-t="name_opt">(optional)</span></span>
        <input class="in" id="rvName" autocomplete="name" maxlength="80">
      </label>
      <label class="consent">
        <input type="checkbox" id="rvConsent" aria-label="Consent">
        <span data-t="rv_consent"></span>
      </label>
      <button type="button" class="btn" id="rvPayBtn" onclick="vialSp.buyReview()"></button>
      <div class="formerr" id="rvErr"></div>
    </div>
  </div>

  <!-- ── КАТАЛОГ «Специалисты VIA·L» (фильтры направление+язык) ── -->
  <div id="catalogView" style="display:none;">
    <button type="button" class="catback" onclick="vialSp.closeCatalog()" id="catBackBtn">← Назад</button>
    <div class="dk-head" style="text-align:center;margin:2px 0 14px;">
      <div class="eyebrow">VIA·L</div>
      <h1 id="catTitle" style="margin-bottom:4px;">Специалисты VIA·L</h1>
      <p class="intro" id="catSub" style="margin-bottom:4px;">Выберите специалиста, который подходит именно вам</p>
      <p id="catIndep" style="font-size:var(--fs-cap);color:var(--t2);line-height:1.5;text-align:left;border:1px solid rgba(255,255,255,.10);border-radius:10px;padding:9px 11px;margin-top:10px;">Независимые специалисты, использующие платформу VIA·L</p>
    </div>
    <div id="catChips" style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px;"></div>
    <div style="margin-bottom:14px;"><select id="catLangSel" class="catlang" onchange="vialSp._catLangChanged()"></select></div>
    <div id="catMatchNote" style="display:none;font-size:var(--fs-cap);color:var(--gold-txt);font-weight:600;margin-bottom:10px;"></div>
    <div id="catList"></div>
    <!-- Приглашение пройти опрос-подбор -->
    <div id="quizPrompt" class="speccard" style="margin-top:6px;text-align:center;background:#fbf7ee;">
      <div id="quizPromptT" style="font-weight:600;color:var(--t1);margin-bottom:4px;">Не знаете, кого выбрать?</div>
      <div id="quizPromptS" style="font-size:var(--fs-cap);color:var(--t2);line-height:1.5;margin-bottom:12px;">Пройдите короткий опрос, и мы подберём специалиста под ваш запрос.</div>
      <button type="button" class="btn" onclick="vialSp.openQuiz()" id="quizBtn" style="max-width:260px;margin:0 auto;">Пройти опрос</button>
    </div>
  </div>

  <!-- ── ОПРОС-ПОДБОР (фаза 2) ── -->
  <div id="quizView" style="display:none;">
    <button type="button" class="catback" onclick="vialSp.closeQuiz()" id="quizBackBtn">← Назад</button>
    <div class="dk-head" style="text-align:center;margin:2px 0 16px;">
      <div class="eyebrow">VIA·L</div>
      <h1 id="quizTitle" style="margin-bottom:4px;">Подбор специалиста</h1>
    </div>
    <div class="card" style="padding:18px;">
      <div class="lbl" id="quizQ1" style="display:block;font-size:var(--fs-cap);letter-spacing:1.5px;text-transform:uppercase;color:var(--gold-txt);font-weight:600;margin-bottom:10px;">С чем вам нужна помощь?</div>
      <div id="quizNeeds" style="display:flex;flex-direction:column;gap:8px;"></div>
      <div class="lbl" id="quizQ2" style="display:block;font-size:var(--fs-cap);letter-spacing:1.5px;text-transform:uppercase;color:var(--gold-txt);font-weight:600;margin:18px 0 8px;">Язык общения</div>
      <select id="quizLang" class="catlang" style="width:100%;"></select>
      <button type="button" class="btn" onclick="vialSp.submitQuiz()" id="quizSubmit" style="margin-top:18px;">Подобрать специалиста</button>
    </div>
  </div>
</div>
</div>
`;
var ROOT = null, HOST = null, OPTS = {}, WANT = {};
function $id(i){ return ROOT ? ROOT.getElementById(i) : null; }
function _top(){ try{ if(OPTS.scroller) OPTS.scroller.scrollTop = 0; else window.scrollTo(0,0); }catch(e){} }

const WORKER='https://interpreter.viaelcom.workers.dev';
const LINK_KEY='vial_spec_link';   // {code, name}

const LANG_NAMES={en:'English',es:'Español',uk:'Українська',ru:'Русский',de:'Deutsch',pt:'Português',fr:'Français',pl:'Polski',it:'Italiano',he:'עברית',ja:'日本語',ko:'한국어'}   /* порядок = основное меню приложения (английский первым); меню строится по Object.keys */;

// {spec} в consent_with → имя специалиста; {name} в ok_desc → имя специалиста.
const T={"ru":{"nav_today":"Сегодня","nav_approach":"Наш подход","nav_path":"Мой путь","nav_guide":"Мой наставник","nav_card":"Мой профиль","back":"← Назад","title":"Специалист","intro":"Введите код вашего наставника — он увидит, что вы подключились, и свяжется с вами по email для консультации.","code_label":"Код наставника","email_label":"Ваш email","name_label":"Ваше имя","name_opt":"(необязательно)","spec_prefix":"Вы подключитесь к","connect":"Подключиться","connecting":"Подключение…","consent_with":"Я даю согласие на обработку моих данных наставником {spec} для велнес-сопровождения и поддержки образа жизни (GDPR).","consent_generic":"Я даю согласие на обработку моих данных моим наставником для велнес-сопровождения и поддержки образа жизни (GDPR).","err_code":"Введите код наставника","err_email":"Введите корректный email","err_consent":"Отметьте согласие на обработку данных","err_notfound":"Наставник с таким кодом не найден","err_net":"Ошибка соединения. Попробуйте ещё раз.","ok_title":"Готово — вы подключены","ok_desc":"Наставник {name} увидит ваше подключение и свяжется с вами по email для консультации.","linked_to":"Вы подключены к наставнику {name}.","code_hint":"Сохраните этот код — это номер вашего подключения к наставнику.","open_ip":"Открыть приложение →","unlink":"Отозвать согласие и отключиться","unlink_confirm":"Отключиться от наставника? Новые разборы перестанут к нему поступать.","unlinking":"Отключение…","unlinked":"Вы отключены от наставника.","nocode_q":"Нет кода наставника?","nocode_book":"Записаться на бесплатную консультацию →","share_t":"Специалист видит мои данные дня","share_note":"Показатели дня, самочувствие и разбор. Можно выключить в любой момент — связь и переписка останутся.","chat_open":"Написать","chat_title":"Переписка","chat_ph":"Ваше сообщение","chat_send":"Отправить","chat_empty":"Здесь будет переписка с вашим наставником. Можете написать первым — он увидит сообщение и ответит.","chat_sending":"Отправляем…","chat_you":"вы","chat_photo":"Фото","chat_rec":"нажмите ■, чтобы отправить","chat_mic_denied":"Нет доступа к микрофону. Разрешите его для VIA·L в настройках телефона.","chat_cam":"Камера","chat_gallery":"Галерея"},"uk":{"nav_today":"Сьогодні","nav_approach":"Наш підхід","nav_path":"Мій шлях","nav_guide":"Мій наставник","nav_card":"Мій профіль","back":"← Назад","title":"Спеціаліст","intro":"Введіть код вашого наставника — він побачить, що ви підключилися, і зв’яжеться з вами електронною поштою для консультації.","code_label":"Код наставника","email_label":"Ваш email","name_label":"Ваше ім'я","name_opt":"(необов’язково)","spec_prefix":"Ви підключитеся до","connect":"Підключитися","connecting":"Підключення…","consent_with":"Я даю згоду на обробку моїх даних наставником {spec} для велнес-супроводу та підтримки способу життя (GDPR).","consent_generic":"Я даю згоду на обробку моїх даних моїм наставником для велнес-супроводу та підтримки способу життя (GDPR).","err_code":"Введіть код наставника","err_email":"Введіть коректний email","err_consent":"Позначте згоду на обробку даних","err_notfound":"Наставника з таким кодом не знайдено","err_net":"Помилка з'єднання. Спробуйте ще раз.","ok_title":"Готово — вас підключено","ok_desc":"Наставник {name} побачить ваше підключення і зв’яжеться з вами електронною поштою для консультації.","linked_to":"Ви підключені до наставника {name}.","code_hint":"Збережіть цей код — це номер вашого підключення до наставника.","open_ip":"Відкрити застосунок →","unlink":"Відкликати згоду та відключитися","unlink_confirm":"Відключитися від наставника? Нові розбори перестануть до нього надходити.","unlinking":"Відключення…","unlinked":"Вас відключено від наставника.","nocode_q":"Немає коду наставника?","nocode_book":"Записатися на безкоштовну консультацію →","share_t":"Спеціаліст бачить мої дані дня","share_note":"Показники дня, самопочуття та розбір. Можна вимкнути будь-коли — зв’язок і переписка залишаться.","chat_open":"Написати","chat_title":"Переписка","chat_ph":"Ваше повідомлення","chat_send":"Надіслати","chat_empty":"Тут буде переписка з вашим наставником. Можете написати першим — він побачить повідомлення й відповість.","chat_sending":"Надсилаємо…","chat_you":"ви","chat_photo":"Фото","chat_rec":"натисніть ■, щоб надіслати","chat_mic_denied":"Немає доступу до мікрофона. Дозвольте його для VIA·L у налаштуваннях телефона.","chat_cam":"Камера","chat_gallery":"Галерея"},"en":{"nav_today":"Today","nav_approach":"Our approach","nav_path":"My path","nav_guide":"My guide","nav_card":"My Profile","back":"← Back","title":"Specialist","intro":"Enter your guide's code — they will see that you've connected and contact you by email about a consultation.","code_label":"Guide code","email_label":"Your email","name_label":"Your name","name_opt":"(optional)","spec_prefix":"You'll connect to","connect":"Connect","connecting":"Connecting…","consent_with":"I consent to the processing of my data by {spec} for wellness guidance and lifestyle support (GDPR).","consent_generic":"I consent to the processing of my data by my guide for wellness guidance and lifestyle support (GDPR).","err_code":"Enter the guide code","err_email":"Enter a valid email","err_consent":"Please tick the data‑processing consent","err_notfound":"No guide found for this code","err_net":"Connection error. Please try again.","ok_title":"You're connected","ok_desc":"{name} will see your connection and contact you by email about a consultation.","linked_to":"You're connected to {name}.","code_hint":"Save this code — it's the number of your connection to your guide.","open_ip":"Open the app →","unlink":"Withdraw consent and disconnect","unlink_confirm":"Disconnect from your guide? New readings will stop reaching them.","unlinking":"Disconnecting…","unlinked":"You've been disconnected.","nocode_q":"No guide code?","nocode_book":"Book a free consultation →","share_t":"My guide sees my daily data","share_note":"Your daily readings, how you feel and the analysis. You can switch it off any time — the link and the chat stay.","chat_open":"Message","chat_title":"Messages","chat_ph":"Your message","chat_send":"Send","chat_empty":"This is where your conversation with your guide will be. You can write first — they will see it and reply.","chat_sending":"Sending…","chat_you":"you","chat_photo":"Photo","chat_rec":"tap ■ to send","chat_mic_denied":"No microphone access. Allow it for VIA·L in your phone settings.","chat_cam":"Camera","chat_gallery":"Gallery"},"es":{"nav_today":"Hoy","nav_approach":"Enfoque","nav_path":"Mi camino","nav_guide":"Mi guía","nav_card":"Mi perfil","back":"← Atrás","title":"Especialista","intro":"Introduce el código de tu guía: verá que te has conectado y te escribirá por correo para una consulta.","code_label":"Código del guía","email_label":"Tu email","name_label":"Tu nombre","name_opt":"(opcional)","spec_prefix":"Te conectarás con","connect":"Conectar","connecting":"Conectando…","consent_with":"Doy mi consentimiento para el tratamiento de mis datos por {spec} para orientación de bienestar y apoyo al estilo de vida (RGPD).","consent_generic":"Doy mi consentimiento para el tratamiento de mis datos por mi guía para orientación de bienestar y apoyo al estilo de vida (RGPD).","err_code":"Introduce el código del guía","err_email":"Introduce un email válido","err_consent":"Marca el consentimiento de tratamiento de datos","err_notfound":"No se encontró ningún guía con ese código","err_net":"Error de conexión. Inténtalo de nuevo.","ok_title":"Conectado","ok_desc":"{name} verá tu conexión y te escribirá por correo para una consulta.","linked_to":"Estás conectado con {name}.","code_hint":"Guarda este código: es el número de tu conexión con tu guía.","open_ip":"Abrir la aplicación →","unlink":"Retirar consentimiento y desconectar","unlink_confirm":"¿Desconectar de tu guía? Las nuevas lecturas dejarán de llegarle.","unlinking":"Desconectando…","unlinked":"Has sido desconectado.","share_t":"Mi guía ve mis datos del día","share_note":"Tus datos del día, cómo te sientes y el análisis. Puedes desactivarlo cuando quieras: la conexión y el chat se mantienen.","chat_open":"Escribir","chat_title":"Mensajes","chat_ph":"Tu mensaje","chat_send":"Enviar","chat_empty":"Aquí estará tu conversación con tu guía. Puedes escribir primero: lo verá y te responderá.","chat_sending":"Enviando…","chat_you":"tú","chat_photo":"Foto","chat_rec":"toca ■ para enviar","chat_mic_denied":"Sin acceso al micrófono. Permítelo para VIA·L en los ajustes del teléfono.","chat_cam":"Cámara","chat_gallery":"Galería"},"de":{"nav_today":"Heute","nav_approach":"Ansatz","nav_path":"Mein Weg","nav_guide":"Mein Begleiter","nav_card":"Mein Profil","back":"← Zurück","title":"Spezialist","intro":"Gib den Code deines Begleiters ein — er sieht, dass du dich verbunden hast, und meldet sich per E-Mail für eine Beratung.","code_label":"Begleiter‑Code","email_label":"Deine E‑Mail","name_label":"Dein Name","name_opt":"(optional)","spec_prefix":"Du verbindest dich mit","connect":"Verbinden","connecting":"Verbinde…","consent_with":"Ich willige in die Verarbeitung meiner Daten durch {spec} zur Wellness-Begleitung und Lifestyle-Unterstützung ein (DSGVO).","consent_generic":"Ich willige in die Verarbeitung meiner Daten durch meinen Begleiter zur Wellness-Begleitung und Lifestyle-Unterstützung ein (DSGVO).","err_code":"Gib den Begleiter‑Code ein","err_email":"Gib eine gültige E‑Mail ein","err_consent":"Bitte bestätige die Einwilligung zur Datenverarbeitung","err_notfound":"Kein Begleiter für diesen Code gefunden","err_net":"Verbindungsfehler. Bitte erneut versuchen.","ok_title":"Verbunden","ok_desc":"{name} sieht deine Verbindung und meldet sich per E-Mail für eine Beratung.","linked_to":"Du bist mit {name} verbunden.","code_hint":"Speichere diesen Code — er ist die Nummer deiner Verbindung zu deinem Begleiter.","open_ip":"App öffnen →","unlink":"Einwilligung widerrufen und trennen","unlink_confirm":"Verbindung zum Begleiter trennen? Neue Werte erreichen ihn dann nicht mehr.","unlinking":"Trenne…","unlinked":"Du wurdest getrennt.","share_t":"Mein Begleiter sieht meine Tagesdaten","share_note":"Deine Tageswerte, dein Befinden und die Auswertung. Du kannst es jederzeit ausschalten — Verbindung und Chat bleiben.","chat_open":"Schreiben","chat_title":"Nachrichten","chat_ph":"Deine Nachricht","chat_send":"Senden","chat_empty":"Hier entsteht dein Gespräch mit deinem Begleiter. Du kannst zuerst schreiben — er sieht es und antwortet.","chat_sending":"Senden…","chat_you":"du","chat_photo":"Foto","chat_rec":"tippe auf ■ zum Senden","chat_mic_denied":"Kein Mikrofonzugriff. Erlaube ihn für VIA·L in den Telefoneinstellungen.","chat_cam":"Kamera","chat_gallery":"Galerie"},"pt":{"nav_today":"Hoje","nav_approach":"Abordagem","nav_path":"Meu caminho","nav_guide":"Meu guia","nav_card":"Meu perfil","back":"← Voltar","title":"Especialista","intro":"Insira o código do seu guia — ele verá que se ligou e contactá-lo-á por email para uma consulta.","code_label":"Código do guia","email_label":"O seu email","name_label":"O seu nome","name_opt":"(opcional)","spec_prefix":"Vai ligar‑se a","connect":"Ligar","connecting":"A ligar…","consent_with":"Dou o meu consentimento para o tratamento dos meus dados por {spec} para orientação de bem-estar e apoio ao estilo de vida (RGPD).","consent_generic":"Dou o meu consentimento para o tratamento dos meus dados pelo meu guia para orientação de bem-estar e apoio ao estilo de vida (RGPD).","err_code":"Insira o código do guia","err_email":"Insira um email válido","err_consent":"Assinale o consentimento de tratamento de dados","err_notfound":"Nenhum guia encontrado para este código","err_net":"Erro de ligação. Tente novamente.","ok_title":"Ligado","ok_desc":"{name} verá a sua ligação e contactá-lo-á por email para uma consulta.","linked_to":"Está ligado a {name}.","code_hint":"Guarde este código — é o número da sua ligação ao seu guia.","open_ip":"Abrir o aplicativo →","unlink":"Retirar consentimento e desligar","unlink_confirm":"Desligar do seu guia? As novas leituras deixarão de chegar a ele.","unlinking":"A desligar…","unlinked":"Foi desligado.","share_t":"O meu guia vê os meus dados do dia","share_note":"Os seus dados do dia, como se sente e a análise. Pode desligar quando quiser — a ligação e o chat mantêm-se.","chat_open":"Escrever","chat_title":"Mensagens","chat_ph":"A sua mensagem","chat_send":"Enviar","chat_empty":"Aqui ficará a sua conversa com o seu guia. Pode escrever primeiro — ele verá e responderá.","chat_sending":"A enviar…","chat_you":"você","chat_photo":"Foto","chat_rec":"toque em ■ para enviar","chat_mic_denied":"Sem acesso ao microfone. Permita-o para a VIA·L nas definições do telefone.","chat_cam":"Câmara","chat_gallery":"Galeria"},"fr":{"nav_today":"Aujourd'hui","nav_approach":"Approche","nav_path":"Mon parcours","nav_guide":"Mon guide","nav_card":"Mon profil","back":"← Retour","title":"Spécialiste","intro":"Saisissez le code de votre guide — il verra que vous êtes connecté et vous contactera par e-mail pour une consultation.","code_label":"Code du guide","email_label":"Votre email","name_label":"Votre nom","name_opt":"(facultatif)","spec_prefix":"Vous allez vous connecter à","connect":"Se connecter","connecting":"Connexion…","consent_with":"Je consens au traitement de mes données par {spec} pour un accompagnement bien-être et un soutien au mode de vie (RGPD).","consent_generic":"Je consens au traitement de mes données par mon guide pour un accompagnement bien-être et un soutien au mode de vie (RGPD).","err_code":"Saisissez le code du guide","err_email":"Saisissez un email valide","err_consent":"Cochez le consentement au traitement des données","err_notfound":"Aucun guide trouvé pour ce code","err_net":"Erreur de connexion. Réessayez.","ok_title":"Connecté","ok_desc":"{name} verra votre connexion et vous contactera par e-mail pour une consultation.","linked_to":"Vous êtes connecté à {name}.","code_hint":"Conservez ce code — c’est le numéro de votre connexion à votre guide.","open_ip":"Ouvrir l’application →","unlink":"Retirer le consentement et se déconnecter","unlink_confirm":"Se déconnecter de votre guide ? Les nouveaux relevés cesseront de lui parvenir.","unlinking":"Déconnexion…","unlinked":"Vous avez été déconnecté.","share_t":"Mon guide voit mes données du jour","share_note":"Vos relevés du jour, votre ressenti et l’analyse. Vous pouvez le désactiver à tout moment — le lien et la messagerie restent.","chat_open":"Écrire","chat_title":"Messages","chat_ph":"Votre message","chat_send":"Envoyer","chat_empty":"Votre conversation avec votre guide apparaîtra ici. Vous pouvez écrire en premier : il le verra et répondra.","chat_sending":"Envoi…","chat_you":"vous","chat_photo":"Photo","chat_rec":"touchez ■ pour envoyer","chat_mic_denied":"Pas d’accès au micro. Autorisez-le pour VIA·L dans les réglages du téléphone.","chat_cam":"Appareil photo","chat_gallery":"Galerie"},"pl":{"nav_today":"Dziś","nav_approach":"Podejście","nav_path":"Moja droga","nav_guide":"Mój przewodnik","nav_card":"Mój profil","back":"← Wstecz","title":"Specjalista","intro":"Wpisz kod swojego przewodnika — zobaczy, że nawiązano połączenie, i skontaktuje się z Tobą mailowo w sprawie konsultacji.","code_label":"Kod przewodnika","email_label":"Twój email","name_label":"Twoje imię","name_opt":"(opcjonalnie)","spec_prefix":"Połączysz się z","connect":"Połącz","connecting":"Łączenie…","consent_with":"Wyrażam zgodę na przetwarzanie moich danych przez {spec} w celu wsparcia wellness i stylu życia (RODO).","consent_generic":"Wyrażam zgodę na przetwarzanie moich danych przez mojego przewodnika w celu wsparcia wellness i stylu życia (RODO).","err_code":"Wpisz kod przewodnika","err_email":"Wpisz poprawny email","err_consent":"Zaznacz zgodę na przetwarzanie danych","err_notfound":"Nie znaleziono przewodnika dla tego kodu","err_net":"Błąd połączenia. Spróbuj ponownie.","ok_title":"Połączono","ok_desc":"{name} zobaczy Twoje połączenie i skontaktuje się z Tobą mailowo w sprawie konsultacji.","linked_to":"Jesteś połączony z {name}.","code_hint":"Zapisz ten kod — to numer Twojego połączenia z przewodnikiem.","open_ip":"Otwórz aplikację →","unlink":"Cofnij zgodę i rozłącz","unlink_confirm":"Rozłączyć się z przewodnikiem? Nowe odczyty przestaną do niego docierać.","unlinking":"Rozłączanie…","unlinked":"Zostałeś rozłączony.","share_t":"Mój przewodnik widzi moje dane dnia","share_note":"Twoje dzienne pomiary, samopoczucie i analiza. Możesz wyłączyć w każdej chwili — połączenie i czat zostają.","chat_open":"Napisz","chat_title":"Wiadomości","chat_ph":"Twoja wiadomość","chat_send":"Wyślij","chat_empty":"Tu będzie rozmowa z Twoim przewodnikiem. Możesz napisać pierwszy — zobaczy wiadomość i odpowie.","chat_sending":"Wysyłanie…","chat_you":"Ty","chat_photo":"Zdjęcie","chat_rec":"dotknij ■, aby wysłać","chat_mic_denied":"Brak dostępu do mikrofonu. Zezwól na niego dla VIA·L w ustawieniach telefonu.","chat_cam":"Aparat","chat_gallery":"Galeria"},"it":{"nav_today":"Oggi","nav_approach":"Approccio","nav_path":"Il mio percorso","nav_guide":"La mia guida","nav_card":"Il mio profilo","back":"← Indietro","title":"Specialista","intro":"Inserisci il codice della tua guida — vedrà che ti sei collegato e ti contatterà via email per una consulenza.","code_label":"Codice della guida","email_label":"La tua email","name_label":"Il tuo nome","name_opt":"(facoltativo)","spec_prefix":"Ti collegherai a","connect":"Collega","connecting":"Collegamento…","consent_with":"Acconsento al trattamento dei miei dati da parte di {spec} per supporto al benessere e allo stile di vita (GDPR).","consent_generic":"Acconsento al trattamento dei miei dati da parte della mia guida per supporto al benessere e allo stile di vita (GDPR).","err_code":"Inserisci il codice della guida","err_email":"Inserisci un’email valida","err_consent":"Spunta il consenso al trattamento dei dati","err_notfound":"Nessuna guida trovata per questo codice","err_net":"Errore di connessione. Riprova.","ok_title":"Collegato","ok_desc":"{name} vedrà il tuo collegamento e ti contatterà via email per una consulenza.","linked_to":"Sei collegato a {name}.","code_hint":"Conserva questo codice — è il numero del tuo collegamento alla tua guida.","open_ip":"Apri l’app →","unlink":"Revoca il consenso e disconnetti","unlink_confirm":"Disconnettersi dalla guida? Le nuove letture smetteranno di raggiungerla.","unlinking":"Disconnessione…","unlinked":"Sei stato disconnesso.","share_t":"La mia guida vede i miei dati del giorno","share_note":"I tuoi dati del giorno, come ti senti e l’analisi. Puoi disattivarlo quando vuoi: il collegamento e la chat restano.","chat_open":"Scrivi","chat_title":"Messaggi","chat_ph":"Il tuo messaggio","chat_send":"Invia","chat_empty":"Qui apparirà la conversazione con la tua guida. Puoi scrivere per primo: la vedrà e risponderà.","chat_sending":"Invio…","chat_you":"tu","chat_photo":"Foto","chat_rec":"tocca ■ per inviare","chat_mic_denied":"Nessun accesso al microfono. Consentilo per VIA·L nelle impostazioni del telefono.","chat_cam":"Fotocamera","chat_gallery":"Galleria"},"he":{"nav_today":"היום","nav_approach":"הגישה שלנו","nav_path":"הדרך שלי","nav_guide":"המלווה שלי","nav_card":"הפרופיל שלי","back":"→ חזרה","title":"מומחה","intro":"הזינו את קוד המלווה שלכם — הוא יראה שהתחברתם ויפנה אליכם בדוא\"ל לגבי ייעוץ.","code_label":"קוד המלווה","email_label":"האימייל שלכם","name_label":"השם שלכם","name_opt":"(לא חובה)","spec_prefix":"תתחברו אל","connect":"להתחבר","connecting":"מתחבר…","consent_with":"אני מסכים/ה לעיבוד הנתונים שלי על ידי {spec} לצורך ליווי וולנס ותמיכה באורח חיים (GDPR).","consent_generic":"אני מסכים/ה לעיבוד הנתונים שלי על ידי המלווה שלי לצורך ליווי וולנס ותמיכה באורח חיים (GDPR).","err_code":"הזינו את קוד המלווה","err_email":"הזינו אימייל תקין","err_consent":"סמנו את ההסכמה לעיבוד נתונים","err_notfound":"לא נמצא מלווה לקוד הזה","err_net":"שגיאת חיבור. נסו שוב.","ok_title":"מחוברים","ok_desc":"{name} יראה/תראה את החיבור שלכם וייצור/תיצור איתכם קשר בדוא\"ל לגבי ייעוץ.","linked_to":"אתם מחוברים אל {name}.","code_hint":"שמרו את הקוד הזה — זה מספר החיבור שלכם למלווה.","open_ip":"לפתוח את האפליקציה →","unlink":"לבטל הסכמה ולהתנתק","unlink_confirm":"להתנתק מהמלווה? נתונים חדשים יפסיקו להגיע אליו.","unlinking":"מתנתק…","unlinked":"התנתקתם.","share_t":"המלווה שלי רואה את נתוני היום שלי","share_note":"הנתונים היומיים, ההרגשה והניתוח. אפשר לכבות בכל רגע — החיבור והשיחה יישארו.","chat_open":"לכתוב","chat_title":"הודעות","chat_ph":"ההודעה שלכם","chat_send":"לשלוח","chat_empty":"כאן תתנהל השיחה עם המלווה שלכם. אתם יכולים לכתוב ראשונים — הוא יראה ויענה.","chat_sending":"שולח…","chat_you":"אתם","chat_photo":"תמונה","chat_rec":"הקישו ■ כדי לשלוח","chat_mic_denied":"אין גישה למיקרופון. אפשרו אותה ל-VIA·L בהגדרות הטלפון.","chat_cam":"מצלמה","chat_gallery":"גלריה"},"ja":{"nav_today":"今日","nav_approach":"アプローチ","nav_path":"私の歩み","nav_guide":"マイガイド","nav_card":"マイプロフィール","back":"← 戻る","title":"専門家","intro":"ガイドのコードを入力してください。接続したことがガイドに伝わり、相談のためにメールで連絡があります。","code_label":"ガイドコード","email_label":"メールアドレス","name_label":"お名前","name_opt":"（任意）","spec_prefix":"接続先","connect":"接続する","connecting":"接続中…","consent_with":"ウェルネスサポートとライフスタイル支援のため、{spec} による私のデータの処理に同意します（GDPR）。","consent_generic":"ウェルネスサポートとライフスタイル支援のため、担当ガイドによる私のデータの処理に同意します（GDPR）。","err_code":"ガイドコードを入力してください","err_email":"有効なメールアドレスを入力してください","err_consent":"データ処理への同意にチェックしてください","err_notfound":"このコードのガイドが見つかりません","err_net":"接続エラー。もう一度お試しください。","ok_title":"接続しました","ok_desc":"{name} にあなたの接続が伝わり、相談のためにメールで連絡があります。","linked_to":"{name} に接続しています。","code_hint":"このコードを保存してください — ガイドとの接続番号です。","open_ip":"アプリを開く →","unlink":"同意を撤回して切断","unlink_confirm":"ガイドとの接続を切断しますか？新しいデータは届かなくなります。","unlinking":"切断中…","unlinked":"切断しました。","share_t":"担当ガイドが私の日々のデータを見る","share_note":"その日の数値、体調、分析です。いつでもオフにできます。接続とチャットは残ります。","chat_open":"メッセージ","chat_title":"メッセージ","chat_ph":"メッセージ","chat_send":"送信","chat_empty":"ここに担当ガイドとのやり取りが表示されます。先に書いても大丈夫です。相手が見て返信します。","chat_sending":"送信中…","chat_you":"あなた","chat_photo":"写真","chat_rec":"■をタップして送信","chat_mic_denied":"マイクにアクセスできません。電話の設定でVIA·Lにマイクを許可してください。","chat_cam":"カメラ","chat_gallery":"ギャラリー"},"ko":{"nav_today":"오늘","nav_approach":"접근 방식","nav_path":"나의 여정","nav_guide":"나의 가이드","nav_card":"내 프로필","back":"← 뒤로","title":"전문가","intro":"가이드 코드를 입력하세요. 연결된 사실이 가이드에게 전달되고, 상담을 위해 이메일로 연락드립니다.","code_label":"가이드 코드","email_label":"이메일","name_label":"이름","name_opt":"(선택)","spec_prefix":"연결 대상","connect":"연결하기","connecting":"연결 중…","consent_with":"웰니스 가이드와 라이프스타일 지원을 위해 {spec} 의 내 데이터 처리에 동의합니다 (GDPR).","consent_generic":"웰니스 가이드와 라이프스타일 지원을 위해 담당 가이드의 내 데이터 처리에 동의합니다 (GDPR).","err_code":"가이드 코드를 입력하세요","err_email":"올바른 이메일을 입력하세요","err_consent":"데이터 처리 동의에 체크하세요","err_notfound":"해당 코드의 가이드를 찾을 수 없습니다","err_net":"연결 오류. 다시 시도하세요.","ok_title":"연결되었습니다","ok_desc":"{name} 님이 연결을 확인하고 상담을 위해 이메일로 연락드립니다.","linked_to":"{name} 님과 연결되어 있습니다.","code_hint":"이 코드를 저장하세요 — 가이드와의 연결 번호입니다.","open_ip":"앱 열기 →","unlink":"동의 철회 및 연결 해제","unlink_confirm":"가이드와의 연결을 해제할까요? 새 측정값이 더 이상 전달되지 않습니다.","unlinking":"연결 해제 중…","unlinked":"연결이 해제되었습니다.","share_t":"가이드가 내 하루 데이터를 봅니다","share_note":"하루 수치, 몸 상태, 분석입니다. 언제든 끌 수 있고 연결과 대화는 그대로 유지됩니다.","chat_open":"메시지","chat_title":"메시지","chat_ph":"메시지 입력","chat_send":"보내기","chat_empty":"여기에 가이드와의 대화가 표시됩니다. 먼저 보내도 괜찮습니다. 확인 후 답장이 옵니다.","chat_sending":"보내는 중…","chat_you":"나","chat_photo":"사진","chat_rec":"■를 눌러 보내기","chat_mic_denied":"마이크에 접근할 수 없습니다. 휴대폰 설정에서 VIA·L의 마이크를 허용하세요.","chat_cam":"카메라","chat_gallery":"갤러리"}};

// nocode_q/nocode_book были только в ru/uk/en → допишем в остальные 9 (иначе блок витрины не переводится)
(function(){
  const SUP={
    es:{nocode_q:"¿No tienes código de guía?",nocode_book:"Reservar una consulta gratuita →"},
    de:{nocode_q:"Kein Begleiter-Code?",nocode_book:"Kostenlose Beratung buchen →"},
    pt:{nocode_q:"Sem código de guia?",nocode_book:"Agendar uma consulta gratuita →"},
    fr:{nocode_q:"Pas de code guide ?",nocode_book:"Réserver une consultation gratuite →"},
    pl:{nocode_q:"Nie masz kodu przewodnika?",nocode_book:"Umów bezpłatną konsultację →"},
    it:{nocode_q:"Nessun codice guida?",nocode_book:"Prenota una consulenza gratuita →"},
    he:{nocode_q:"אין קוד מלווה?",nocode_book:"לקבוע ייעוץ חינם →"},
    ja:{nocode_q:"ガイドコードがありませんか？",nocode_book:"無料相談を予約 →"},
    ko:{nocode_q:"가이드 코드가 없으신가요?",nocode_book:"무료 상담 예약하기 →"}
  };
  Object.keys(SUP).forEach(l=>{ if(T[l]){ T[l].nocode_q=SUP[l].nocode_q; T[l].nocode_book=SUP[l].nocode_book; } });
})();
// A4/A6 (2026-08-03): бейдж «проверено» и раскрытие подробностей специалиста.
// Клиент должен иметь возможность убедиться сам, а не верить площадке на слово: номер
// регистрации публичен и проверяется в открытом реестре за минуту.
(function(){
  const V={
    ru:{badge:'Данные проверены платформой',since:'проверено',more:'Подробнее о специалисте',less:'Свернуть',edu:'Образование и квалификация',reg:'Регистрация',site:'Сайт',city:'Город',juris:'Страна и статус',law:'Право страны специалиста; если вы в ЕС — обязательные нормы защиты потребителя вашей страны сохраняются',check:'Номер регистрации можно проверить в открытом реестре'},
    uk:{badge:'Дані перевірені платформою',since:'перевірено',more:'Докладніше про спеціаліста',less:'Згорнути',edu:'Освіта та кваліфікація',reg:'Реєстрація',site:'Сайт',city:'Місто',juris:'Країна і статус',law:"Право країни спеціаліста; якщо ви в ЄС — обов'язкові норми захисту споживача вашої країни зберігаються",check:'Номер реєстрації можна перевірити у відкритому реєстрі'},
    en:{badge:'Details verified by the platform',since:'verified',more:'More about the specialist',less:'Hide',edu:'Education and qualification',reg:'Registration',site:'Website',city:'City',juris:'Country and status',law:"The specialist's country law applies; if you are in the EU, the mandatory consumer protections of your country still apply",check:'The registration number can be checked in the public register'},
    es:{badge:'Datos verificados por la plataforma',since:'verificado',more:'Más sobre el especialista',less:'Ocultar',edu:'Formación y cualificación',reg:'Registro',site:'Web',city:'Ciudad',juris:'País y estatus',law:'Se aplica la ley del país del especialista; si reside en la UE, se mantienen las normas imperativas de consumo de su país',check:'El número de registro se puede comprobar en el registro público'},
    de:{badge:'Angaben von der Plattform geprüft',since:'geprüft',more:'Mehr über den Spezialisten',less:'Ausblenden',edu:'Ausbildung und Qualifikation',reg:'Registrierung',site:'Website',city:'Stadt',juris:'Land und Status',law:'Es gilt das Recht des Landes des Spezialisten; in der EU bleiben die zwingenden Verbraucherschutzregeln Ihres Landes bestehen',check:'Die Registriernummer ist im öffentlichen Register prüfbar'},
    pt:{badge:'Dados verificados pela plataforma',since:'verificado',more:'Mais sobre o especialista',less:'Ocultar',edu:'Formação e qualificação',reg:'Registro',site:'Site',city:'Cidade',juris:'País e estatuto',law:'Aplica-se a lei do país do especialista; na UE, mantêm-se as normas imperativas de consumo do seu país',check:'O número de registro pode ser verificado no registro público'},
    fr:{badge:'Informations vérifiées par la plateforme',since:'vérifié',more:'En savoir plus sur le spécialiste',less:'Masquer',edu:'Formation et qualification',reg:'Enregistrement',site:'Site',city:'Ville',juris:'Pays et statut',law:"Le droit du pays du spécialiste s'applique ; dans l'UE, les règles impératives de protection des consommateurs de votre pays sont maintenues",check:'Le numéro d’enregistrement est vérifiable au registre public'},
    pl:{badge:'Dane zweryfikowane przez platformę',since:'zweryfikowano',more:'Więcej o specjaliście',less:'Zwiń',edu:'Wykształcenie i kwalifikacje',reg:'Rejestracja',site:'Strona',city:'Miasto',juris:'Kraj i status',law:'Stosuje się prawo kraju specjalisty; w UE zachowane są bezwzględne przepisy konsumenckie Twojego kraju',check:'Numer rejestracji można sprawdzić w rejestrze publicznym'},
    it:{badge:'Dati verificati dalla piattaforma',since:'verificato',more:'Altro sullo specialista',less:'Chiudi',edu:'Formazione e qualifica',reg:'Registrazione',site:'Sito',city:'Città',juris:'Paese e stato',law:"Si applica la legge del paese dello specialista; nell'UE restano le norme imperative di tutela del consumatore del tuo paese",check:'Il numero di registrazione è verificabile nel registro pubblico'},
    he:{badge:'הפרטים אומתו על ידי הפלטפורמה',since:'אומת',more:'עוד על המומחה',less:'סגור',edu:'השכלה והסמכה',reg:'רישום',site:'אתר',city:'עיר',juris:'מדינה ומעמד',law:'חל דין מדינת המומחה; אם אתם באיחוד האירופי, הגנות הצרכן הכופות במדינתכם נשמרות',check:'ניתן לבדוק את מספר הרישום במרשם הציבורי'},
    ja:{badge:'情報はプラットフォームが確認済み',since:'確認日',more:'専門家の詳細',less:'閉じる',edu:'学歴・資格',reg:'登録',site:'ウェブサイト',city:'都市',juris:'国と法的形態',law:'専門家の国の法が適用されます。EU在住の場合はお住まいの国の強行的な消費者保護が維持されます',check:'登録番号は公開登録簿で確認できます'},
    ko:{badge:'플랫폼이 확인한 정보',since:'확인일',more:'전문가 상세 정보',less:'접기',edu:'학력 및 자격',reg:'등록',site:'웹사이트',city:'도시',juris:'국가 및 지위',law:'전문가 국가의 법이 적용됩니다. EU 거주자라면 거주국의 강행 소비자 보호 규정이 유지됩니다',check:'등록번호는 공개 등록부에서 확인할 수 있습니다'}
  };
  Object.keys(V).forEach(l=>{ if(T[l]){ Object.keys(V[l]).forEach(k=>{ T[l]['ver_'+k]=V[l][k]; }); } });
})();
const _CN={UA:'Україна',ES:'España',PL:'Polska',DE:'Deutschland',PT:'Portugal',IT:'Italia',FR:'France',
  NL:'Nederland',BE:'België',AT:'Österreich',IE:'Ireland',CZ:'Česko',RO:'România',BG:'България',GR:'Ελλάδα',
  LT:'Lietuva',LV:'Latvija',EE:'Eesti',GB:'United Kingdom',CH:'Schweiz',US:'United States',CA:'Canada',
  IL:'ישראל',AE:'UAE'};
function _countryName(c){ return _CN[c] || (c==='OTHER' ? '' : c); }
function _toggleSpecMore(id){
  const box=$id('specMore_'+id), btn=$id('specMoreBtn_'+id);
  if(!box) return;
  const open = box.style.display==='none';
  box.style.display = open ? 'block' : 'none';
  if(btn) btn.textContent = (open?tr('ver_less'):tr('ver_more')) + (open?' ▴':' ▾');
}


// A1 (2026-08-03): оговорка об ответственности. Клиент должен ДО оплаты понимать, с кем он в
// договоре и куда идут деньги. Специалисты — не работники VIA-L, платёж идёт напрямую им,
// платформа денег не держит и вернуть не может.
(function(){
  const D={
    ru:{who:'Сопровождение оказывает {name}; ответственность за консультации несёт специалист. VIA-L предоставляет программу и стороной договора не является.',pay:'Оплата идёт напрямую специалисту: платформа деньги не принимает, не хранит и не возвращает.'},
    uk:{who:'Супровід надає {name}; відповідальність за консультації несе фахівець. VIA-L надає програму і стороною договору не є.',pay:'Оплата йде напряму спеціалісту: платформа гроші не приймає, не зберігає й не повертає.'},
    en:{who:'Guidance is provided by {name}, who is responsible for the consultations. VIA-L provides the software and is not a party to your agreement.',pay:'Payment goes directly to the specialist: the platform does not receive, hold or refund it.'},
    es:{who:'El acompañamiento lo presta {name}, responsable de las consultas. VIA-L proporciona el software y no es parte del contrato.',pay:'El pago va directamente al especialista: la plataforma no lo recibe, ni lo retiene, ni lo reembolsa.'},
    de:{who:'Die Begleitung erbringt {name} und verantwortet die Beratungen. VIA-L stellt die Software bereit und ist nicht Vertragspartei.',pay:'Die Zahlung geht direkt an den Spezialisten: Die Plattform nimmt sie nicht entgegen, verwahrt sie nicht und erstattet sie nicht.'},
    pt:{who:'O acompanhamento é prestado por {name}, responsável pelas consultas. A VIA-L fornece o software e não é parte do contrato.',pay:'O pagamento vai diretamente ao especialista: a plataforma não o recebe, não o retém nem o reembolsa.'},
    fr:{who:'Le suivi est assuré par {name}, responsable des consultations. VIA-L fournit le logiciel et n’est pas partie au contrat.',pay:'Le paiement va directement au spécialiste : la plateforme ne le reçoit pas, ne le conserve pas et ne le rembourse pas.'},
    pl:{who:'Opiekę zapewnia {name} i odpowiada za konsultacje. VIA-L dostarcza oprogramowanie i nie jest stroną umowy.',pay:'Płatność trafia bezpośrednio do specjalisty: platforma jej nie przyjmuje, nie przechowuje i nie zwraca.'},
    it:{who:'Il percorso è erogato da {name}, responsabile delle consulenze. VIA-L fornisce il software e non è parte del contratto.',pay:'Il pagamento va direttamente allo specialista: la piattaforma non lo riceve, non lo trattiene e non lo rimborsa.'},
    he:{who:'הליווי ניתן על ידי {name}; האחריות על הייעוץ היא של המומחה. VIA-L מספקת את התוכנה ואינה צד להסכם.',pay:'התשלום עובר ישירות למומחה: הפלטפורמה אינה מקבלת, מחזיקה או מחזירה אותו.'},
    ja:{who:'サポートは{name}が提供し、相談内容の責任も同氏が負います。VIA-Lはソフトウェアを提供するのみで、契約の当事者ではありません。',pay:'お支払いは専門家へ直接行われます。プラットフォームは受領・保管・返金を行いません。'},
    ko:{who:'케어는 {name}이(가) 제공하며 상담에 대한 책임은 전문가에게 있습니다. VIA-L은 소프트웨어를 제공할 뿐 계약 당사자가 아닙니다.',pay:'결제는 전문가에게 직접 전달됩니다. 플랫폼은 이를 수령·보관·환불하지 않습니다.'}
  };
  Object.keys(D).forEach(l=>{ if(T[l]){ T[l].resp_who=D[l].who; T[l].resp_pay=D[l].pay; } });
})();
(function(){
  const P={
    ru:{ins:'Профессиональная страховка ответственности',ins_yes:'есть'},
    uk:{ins:'Професійна страховка відповідальності',ins_yes:'є'},
    en:{ins:'Professional indemnity insurance',ins_yes:'yes'},
    es:{ins:'Seguro de responsabilidad profesional',ins_yes:'sí'},
    de:{ins:'Berufshaftpflichtversicherung',ins_yes:'ja'},
    pt:{ins:'Seguro de responsabilidade profissional',ins_yes:'sim'},
    fr:{ins:'Assurance responsabilité professionnelle',ins_yes:'oui'},
    pl:{ins:'Ubezpieczenie odpowiedzialności zawodowej',ins_yes:'tak'},
    it:{ins:'Assicurazione di responsabilità professionale',ins_yes:'sì'},
    he:{ins:'ביטוח אחריות מקצועית',ins_yes:'קיים'},
    ja:{ins:'職業賠償責任保険',ins_yes:'あり'},
    ko:{ins:'전문가 배상책임보험',ins_yes:'있음'},
  };
  Object.keys(P).forEach(l=>{ if(T[l]){ T[l].ver_ins=P[l].ins; T[l].ver_ins_yes=P[l].ins_yes; } });
})();
// США: сопровождение за деньги не предлагаем. Причина не в Apple, а в законах штатов —
// консультирование по питанию без местной лицензии в ряде штатов правонарушение. Кнопки оплаты
// теперь нет нигде, поэтому здесь остался только сайт специалиста: в США его не показываем.
// Определяем по часовому поясу устройства: язык страну не показывает, а IP-геолокации у нас нет.
const _US_TZ = /^(America\/(New_York|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Detroit|Indiana|Kentucky|Boise|Juneau|Menominee|Metlakatla|Nome|Sitka|Yakutat|North_Dakota)|Pacific\/Honolulu)/;
function _isUS(){
  try{ return _US_TZ.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); }catch(e){ return false; }
}
// Открыта ли страница на самом сайте via-l.com (веб + PWA). В нативной сборке адрес другой
// (capacitor://localhost), поэтому проверка fail-closed: всё, что похоже на канал продажи мимо
// Apple IAP (Guideline 3.1.1), в приложении не рисуется. Сейчас на этом висит только сайт
// специалиста — сама кнопка оплаты удалена, см. specCard.
function _isWebSite(){
  try{ return /(^|\.)via-l\.com$/i.test(location.hostname || ''); }catch(e){ return false; }
}

// Вторая дверь к специалисту: клиенту, который уже решил, 15-минутное знакомство не нужно.
// Ключи заводим отдельным блоком — не трогаем гигантский литерал T выше.
(function(){
  const B={
    ru:{start_now:'Начать сопровождение →',        start_after_intro:'Сопровождение начинается после бесплатной консультации'},
    uk:{start_now:'Почати супровід →',        start_after_intro:'Супровід починається після безкоштовної консультації'},
    en:{start_now:'Start guidance →',        start_after_intro:'Guidance starts after the free consultation'},
    es:{start_now:'Empezar acompañamiento →',start_after_intro:'El acompañamiento empieza tras la consulta gratuita'},
    de:{start_now:'Begleitung starten →',    start_after_intro:'Die Begleitung beginnt nach der kostenlosen Beratung'},
    pt:{start_now:'Começar acompanhamento →',start_after_intro:'O acompanhamento começa após a consulta gratuita'},
    fr:{start_now:'Commencer le suivi →',    start_after_intro:'Le suivi commence après la consultation gratuite'},
    pl:{start_now:'Rozpocznij opiekę →',start_after_intro:'Opieka zaczyna się po bezpłatnej konsultacji'},
    it:{start_now:'Inizia il percorso →',    start_after_intro:'Il percorso inizia dopo la consulenza gratuita'},
    he:{start_now:'להתחיל ליווי →',           start_after_intro:'הליווי מתחיל אחרי הייעוץ החינמי'},
    ja:{start_now:'サポートを始める →',        start_after_intro:'サポートは無料相談の後に始まります'},
    ko:{start_now:'케어 시작하기 →',           start_after_intro:'케어는 무료 상담 후에 시작됩니다'}
  };
  Object.keys(B).forEach(l=>{ if(T[l]) Object.assign(T[l], B[l]); });
})();

// Разовый разбор со специалистом — тексты экрана покупки и состояния заказа (русский — канон,
// вычитан специалистом 2026-10-02; docs/SPECIALIST-REVIEW-PLAN.md §1.1). Отдельным блоком, как выше.
(function(){
  const R={
    ru:{"rv_t":"Разбор со специалистом","rv_s":"Специалист изучит ваши данные и письменно ответит, что делать именно вам.","rv_more":"Подробнее","rv_get_h":"Что вы получите","rv_get1":"Письменный разбор вашей ситуации: что, судя по вашим данным и жалобам, происходит и с чего начать.","rv_get2":"Личный план: питание, режим, добавки — с дозировками и временем приёма. План появится в «Моих приёмах».","rv_get3":"Какие анализы стоит сдать и на что в них смотреть. Если анализы уже есть — пришлите фото, специалист их учтёт.","rv_get4":"7 дней на уточняющие вопросы после разбора.","rv_how_h":"Как это проходит","rv_how1":"После оплаты специалист видит ваши показатели, жалобы и разборы из приложения.","rv_how2":"Вы можете написать, что беспокоит больше всего, и приложить анализы.","rv_how3":"В течение 48 часов вы получите разбор в переписке.","rv_imp_h":"Важно","rv_imp1":"Общение только письменное, в приложении. Звонков нет.","rv_imp2":"Специалист — не врач: он не ставит диагнозы и не назначает лекарства. При тревожных признаках он скажет, к какому врачу обратиться.","rv_imp3":"Если ответа не будет в срок, вы сможете вернуть деньги через магазин приложений.","rv_consent":"Я согласен(на), что специалист VIA·L увидит мои показатели, жалобы, разборы из приложения и нашу переписку — чтобы подготовить разбор (GDPR).","rv_pay":"Оплатить · {price}","rv_busy":"Оформляем…","rv_retry":"Повторить","rv_err_pay":"Покупка не прошла. Деньги не списаны.","rv_err_claim":"Оплата прошла, но оформить разбор пока не удалось. Нажмите «Повторить» — платить второй раз не нужно.","rv_err_taken":"Эта почта уже подключена к другому специалисту. Укажите другую и нажмите «Повторить» — платить второй раз не нужно.","rv_paid_t":"Разбор оплачен","rv_paid_d":"Напишите специалисту, что беспокоит больше всего, и приложите анализы, если они есть.","rv_st_open":"Специалист ответит до {d}.","rv_st_ext":"Специалист не успел ответить в срок — приносим извинения. Новый срок: до {d}.","rv_st_over":"Специалист не ответил в срок. Приносим извинения.","rv_refund_ios":"Вернуть оплату можно через Apple.","rv_refund_and":"Напишите на support@via-l.com — мы вернём оплату.","rv_refund_btn":"Вернуть оплату","rv_st_done":"Разбор выдан. Уточняющие вопросы — до {c}."},
    uk:{"rv_t":"Розбір зі спеціалістом","rv_s":"Спеціаліст вивчить ваші дані та письмово відповість, що робити саме вам.","rv_more":"Докладніше","rv_get_h":"Що ви отримаєте","rv_get1":"Письмовий розбір вашої ситуації: що, судячи з ваших даних і скарг, відбувається і з чого почати.","rv_get2":"Особистий план: харчування, режим, добавки — з дозуваннями та часом прийому. План з’явиться в «Моїх прийомах».","rv_get3":"Які аналізи варто здати і на що в них дивитися. Якщо аналізи вже є — надішліть фото, спеціаліст їх урахує.","rv_get4":"7 днів на уточнювальні запитання після розбору.","rv_how_h":"Як це відбувається","rv_how1":"Після оплати спеціаліст бачить ваші показники, скарги та розбори із застосунку.","rv_how2":"Ви можете написати, що турбує найбільше, і додати аналізи.","rv_how3":"Протягом 48 годин ви отримаєте розбір у переписці.","rv_imp_h":"Важливо","rv_imp1":"Спілкування лише письмове, у застосунку. Дзвінків немає.","rv_imp2":"Спеціаліст — не лікар: він не ставить діагнози і не призначає ліки. За тривожних ознак він скаже, до якого лікаря звернутися.","rv_imp3":"Якщо відповіді не буде вчасно, ви зможете повернути гроші через магазин застосунків.","rv_consent":"Я погоджуюся, що спеціаліст VIA·L побачить мої показники, скарги, розбори із застосунку та нашу переписку — щоб підготувати розбір (GDPR).","rv_pay":"Оплатити · {price}","rv_busy":"Оформлюємо…","rv_retry":"Повторити","rv_err_pay":"Покупка не відбулася. Гроші не списано.","rv_err_claim":"Оплата пройшла, але оформити розбір поки не вдалося. Натисніть «Повторити» — платити вдруге не потрібно.","rv_err_taken":"Цю пошту вже підключено до іншого спеціаліста. Вкажіть іншу й натисніть «Повторити» — платити вдруге не потрібно.","rv_paid_t":"Розбір оплачено","rv_paid_d":"Напишіть спеціалісту, що турбує найбільше, і додайте аналізи, якщо вони є.","rv_st_open":"Спеціаліст відповість до {d}.","rv_st_ext":"Спеціаліст не встиг відповісти вчасно — перепрошуємо. Новий термін: до {d}.","rv_st_over":"Спеціаліст не відповів у строк. Перепрошуємо.","rv_refund_ios":"Повернути оплату можна через Apple.","rv_refund_and":"Напишіть на support@via-l.com — ми повернемо оплату.","rv_refund_btn":"Повернути оплату","rv_st_done":"Розбір видано. Уточнювальні запитання — до {c}."},
    en:{"rv_t":"Specialist review","rv_s":"A specialist will study your data and tell you in writing what to do in your case.","rv_more":"Learn more","rv_get_h":"What you get","rv_get1":"A written review of your situation: what your data and complaints suggest is going on, and where to start.","rv_get2":"A personal plan: nutrition, routine, supplements — with dosages and timing. The plan appears in “My intake schedule”.","rv_get3":"Which lab tests are worth doing and what to look at. If you already have results, send a photo and the specialist will take them into account.","rv_get4":"7 days for follow-up questions after the review.","rv_how_h":"How it works","rv_how1":"After payment the specialist sees your metrics, complaints and summaries from the app.","rv_how2":"You can write what bothers you most and attach your lab results.","rv_how3":"Within 48 hours you receive the review in the chat.","rv_imp_h":"Good to know","rv_imp1":"Communication is written only, inside the app. There are no calls.","rv_imp2":"The specialist is not a doctor: they do not diagnose or prescribe medication. If something looks worrying, they will tell you which doctor to see.","rv_imp3":"If there is no reply in time, you can get a refund through the app store.","rv_consent":"I agree that a VIA·L specialist will see my metrics, complaints, app summaries and our chat in order to prepare the review (GDPR).","rv_pay":"Pay · {price}","rv_busy":"Processing…","rv_retry":"Try again","rv_err_pay":"The purchase did not go through. You were not charged.","rv_err_claim":"The payment went through, but the review could not be set up yet. Tap “Try again” — you will not be charged twice.","rv_err_taken":"This email is already connected to another specialist. Enter a different one and tap “Try again” — you will not be charged twice.","rv_paid_t":"Review paid","rv_paid_d":"Write to the specialist what bothers you most and attach your lab results if you have them.","rv_st_open":"The specialist will reply by {d}.","rv_st_ext":"The specialist did not manage to reply in time — we apologise. New deadline: {d}.","rv_st_over":"The specialist did not reply in time. We apologise.","rv_refund_ios":"You can get a refund through Apple.","rv_refund_and":"Write to support@via-l.com and we will refund your payment.","rv_refund_btn":"Get a refund","rv_st_done":"Review delivered. Follow-up questions until {c}."},
    es:{"rv_t":"Revisión con especialista","rv_s":"Un especialista estudiará tus datos y te dirá por escrito qué hacer en tu caso.","rv_more":"Más información","rv_get_h":"Qué recibes","rv_get1":"Una revisión escrita de tu situación: qué indican tus datos y molestias, y por dónde empezar.","rv_get2":"Un plan personal: alimentación, rutina, suplementos — con dosis y horarios. El plan aparecerá en «Mis tomas».","rv_get3":"Qué análisis conviene hacer y en qué fijarse. Si ya tienes análisis, envía una foto y el especialista los tendrá en cuenta.","rv_get4":"7 días para preguntas de seguimiento después de la revisión.","rv_how_h":"Cómo funciona","rv_how1":"Tras el pago, el especialista ve tus métricas, molestias y resúmenes de la app.","rv_how2":"Puedes escribir qué te preocupa más y adjuntar tus análisis.","rv_how3":"En un plazo de 48 horas recibirás la revisión en el chat.","rv_imp_h":"Importante","rv_imp1":"La comunicación es solo por escrito, dentro de la app. No hay llamadas.","rv_imp2":"El especialista no es médico: no diagnostica ni receta medicamentos. Ante señales de alarma te dirá a qué médico acudir.","rv_imp3":"Si no hay respuesta a tiempo, podrás recuperar tu dinero a través de la tienda de aplicaciones.","rv_consent":"Acepto que un especialista de VIA·L vea mis métricas, molestias, resúmenes de la app y nuestro chat para preparar la revisión (RGPD).","rv_pay":"Pagar · {price}","rv_busy":"Procesando…","rv_retry":"Reintentar","rv_err_pay":"La compra no se completó. No se te ha cobrado.","rv_err_claim":"El pago se realizó, pero aún no se pudo tramitar la revisión. Pulsa «Reintentar» — no se te cobrará dos veces.","rv_err_taken":"Este correo ya está conectado con otro especialista. Indica otro y pulsa «Reintentar» — no se te cobrará dos veces.","rv_paid_t":"Revisión pagada","rv_paid_d":"Escribe al especialista qué te preocupa más y adjunta tus análisis si los tienes.","rv_st_open":"El especialista responderá antes del {d}.","rv_st_ext":"El especialista no llegó a responder a tiempo — te pedimos disculpas. Nuevo plazo: {d}.","rv_st_over":"El especialista no respondió a tiempo. Te pedimos disculpas.","rv_refund_ios":"Puedes recuperar el pago a través de Apple.","rv_refund_and":"Escribe a support@via-l.com y te devolveremos el pago.","rv_refund_btn":"Recuperar el pago","rv_st_done":"Revisión entregada. Preguntas de seguimiento hasta el {c}."},
    de:{"rv_t":"Auswertung vom Spezialisten","rv_s":"Ein Spezialist sieht sich Ihre Daten an und antwortet schriftlich, was Sie konkret tun können.","rv_more":"Mehr erfahren","rv_get_h":"Was Sie erhalten","rv_get1":"Eine schriftliche Auswertung Ihrer Situation: was Ihre Daten und Beschwerden nahelegen und womit Sie beginnen.","rv_get2":"Ein persönlicher Plan: Ernährung, Tagesablauf, Nahrungsergänzung — mit Dosierung und Einnahmezeit. Der Plan erscheint in «Meine Einnahmen».","rv_get3":"Welche Laborwerte sinnvoll sind und worauf zu achten ist. Wenn Sie schon Ergebnisse haben, schicken Sie ein Foto — der Spezialist berücksichtigt sie.","rv_get4":"7 Tage für Rückfragen nach der Auswertung.","rv_how_h":"So läuft es ab","rv_how1":"Nach der Zahlung sieht der Spezialist Ihre Werte, Beschwerden und Auswertungen aus der App.","rv_how2":"Sie können schreiben, was Sie am meisten belastet, und Laborwerte anhängen.","rv_how3":"Innerhalb von 48 Stunden erhalten Sie die Auswertung im Chat.","rv_imp_h":"Wichtig","rv_imp1":"Die Kommunikation erfolgt nur schriftlich, in der App. Es gibt keine Anrufe.","rv_imp2":"Der Spezialist ist kein Arzt: Er stellt keine Diagnosen und verschreibt keine Medikamente. Bei Warnzeichen sagt er Ihnen, an welchen Arzt Sie sich wenden sollten.","rv_imp3":"Kommt keine Antwort innerhalb der Frist, können Sie Ihr Geld über den App-Store zurückerhalten.","rv_consent":"Ich bin einverstanden, dass ein VIA·L-Spezialist meine Werte, Beschwerden, App-Auswertungen und unseren Chat sieht, um die Auswertung zu erstellen (DSGVO).","rv_pay":"Bezahlen · {price}","rv_busy":"Wird verarbeitet…","rv_retry":"Erneut versuchen","rv_err_pay":"Der Kauf wurde nicht abgeschlossen. Es wurde nichts abgebucht.","rv_err_claim":"Die Zahlung ist erfolgt, aber die Auswertung konnte noch nicht eingerichtet werden. Tippen Sie auf «Erneut versuchen» — Sie zahlen nicht doppelt.","rv_err_taken":"Diese E-Mail ist bereits mit einem anderen Spezialisten verbunden. Geben Sie eine andere an und tippen Sie auf «Erneut versuchen» — Sie zahlen nicht doppelt.","rv_paid_t":"Auswertung bezahlt","rv_paid_d":"Schreiben Sie dem Spezialisten, was Sie am meisten belastet, und hängen Sie Laborwerte an, falls vorhanden.","rv_st_open":"Der Spezialist antwortet bis {d}.","rv_st_ext":"Der Spezialist hat es nicht rechtzeitig geschafft — wir bitten um Entschuldigung. Neue Frist: {d}.","rv_st_over":"Der Spezialist hat nicht fristgerecht geantwortet. Wir bitten um Entschuldigung.","rv_refund_ios":"Sie können die Zahlung über Apple zurückerhalten.","rv_refund_and":"Schreiben Sie an support@via-l.com — wir erstatten die Zahlung.","rv_refund_btn":"Zahlung zurückerhalten","rv_st_done":"Auswertung übergeben. Rückfragen bis {c}."},
    pt:{"rv_t":"Análise com especialista","rv_s":"Um especialista vai estudar seus dados e responder por escrito o que fazer no seu caso.","rv_more":"Saiba mais","rv_get_h":"O que você recebe","rv_get1":"Uma análise escrita da sua situação: o que seus dados e queixas indicam e por onde começar.","rv_get2":"Um plano pessoal: alimentação, rotina, suplementos — com doses e horários. O plano aparece em «Minhas tomas».","rv_get3":"Quais exames vale a pena fazer e o que observar neles. Se já tiver exames, envie uma foto e o especialista vai considerá-los.","rv_get4":"7 dias para perguntas de seguimento após a análise.","rv_how_h":"Como funciona","rv_how1":"Após o pagamento, o especialista vê seus indicadores, queixas e resumos do aplicativo.","rv_how2":"Você pode escrever o que mais incomoda e anexar exames.","rv_how3":"Em até 48 horas você recebe a análise no chat.","rv_imp_h":"Importante","rv_imp1":"A comunicação é apenas por escrito, dentro do aplicativo. Não há chamadas.","rv_imp2":"O especialista não é médico: não faz diagnósticos nem prescreve medicamentos. Diante de sinais de alerta, ele dirá qual médico procurar.","rv_imp3":"Se não houver resposta no prazo, você poderá ser reembolsado pela loja de aplicativos.","rv_consent":"Concordo que um especialista VIA·L veja meus indicadores, queixas, resumos do aplicativo e nosso chat para preparar a análise (RGPD).","rv_pay":"Pagar · {price}","rv_busy":"Processando…","rv_retry":"Tentar de novo","rv_err_pay":"A compra não foi concluída. Nada foi cobrado.","rv_err_claim":"O pagamento foi feito, mas ainda não foi possível registrar a análise. Toque em «Tentar de novo» — você não será cobrado duas vezes.","rv_err_taken":"Este e-mail já está conectado a outro especialista. Informe outro e toque em «Tentar de novo» — você não será cobrado duas vezes.","rv_paid_t":"Análise paga","rv_paid_d":"Escreva ao especialista o que mais incomoda e anexe seus exames, se tiver.","rv_st_open":"O especialista responderá até {d}.","rv_st_ext":"O especialista não conseguiu responder a tempo — pedimos desculpas. Novo prazo: {d}.","rv_st_over":"O especialista não respondeu no prazo. Pedimos desculpas.","rv_refund_ios":"Você pode pedir o reembolso pela Apple.","rv_refund_and":"Escreva para support@via-l.com e devolveremos o pagamento.","rv_refund_btn":"Pedir reembolso","rv_st_done":"Análise entregue. Perguntas de seguimento até {c}."},
    fr:{"rv_t":"Analyse par un spécialiste","rv_s":"Un spécialiste étudie vos données et vous répond par écrit quoi faire dans votre cas.","rv_more":"En savoir plus","rv_get_h":"Ce que vous recevez","rv_get1":"Une analyse écrite de votre situation : ce que vos données et vos plaintes indiquent, et par où commencer.","rv_get2":"Un plan personnel : alimentation, rythme, compléments — avec dosages et horaires. Le plan apparaît dans « Mes prises ».","rv_get3":"Quelles analyses faire et quoi y regarder. Si vous avez déjà des résultats, envoyez une photo : le spécialiste en tiendra compte.","rv_get4":"7 jours pour poser des questions complémentaires après l’analyse.","rv_how_h":"Comment ça se passe","rv_how1":"Après le paiement, le spécialiste voit vos indicateurs, vos plaintes et vos synthèses de l’application.","rv_how2":"Vous pouvez écrire ce qui vous gêne le plus et joindre vos analyses.","rv_how3":"Sous 48 heures, vous recevez l’analyse dans la messagerie.","rv_imp_h":"Important","rv_imp1":"Les échanges se font uniquement par écrit, dans l’application. Il n’y a pas d’appels.","rv_imp2":"Le spécialiste n’est pas médecin : il ne pose pas de diagnostic et ne prescrit pas de médicaments. En cas de signes inquiétants, il vous dira quel médecin consulter.","rv_imp3":"Sans réponse dans le délai, vous pourrez être remboursé via la boutique d’applications.","rv_consent":"J’accepte qu’un spécialiste VIA·L voie mes indicateurs, mes plaintes, mes synthèses de l’application et nos échanges pour préparer l’analyse (RGPD).","rv_pay":"Payer · {price}","rv_busy":"Traitement…","rv_retry":"Réessayer","rv_err_pay":"L’achat n’a pas abouti. Vous n’avez pas été débité.","rv_err_claim":"Le paiement est passé, mais l’analyse n’a pas encore pu être enregistrée. Touchez « Réessayer » — vous ne paierez pas deux fois.","rv_err_taken":"Cet e-mail est déjà relié à un autre spécialiste. Indiquez-en un autre et touchez « Réessayer » — vous ne paierez pas deux fois.","rv_paid_t":"Analyse payée","rv_paid_d":"Écrivez au spécialiste ce qui vous gêne le plus et joignez vos analyses si vous en avez.","rv_st_open":"Le spécialiste répondra avant le {d}.","rv_st_ext":"Le spécialiste n’a pas pu répondre à temps — toutes nos excuses. Nouveau délai : {d}.","rv_st_over":"Le spécialiste n’a pas répondu dans le délai. Toutes nos excuses.","rv_refund_ios":"Vous pouvez être remboursé via Apple.","rv_refund_and":"Écrivez à support@via-l.com et nous vous rembourserons.","rv_refund_btn":"Être remboursé","rv_st_done":"Analyse remise. Questions complémentaires jusqu’au {c}."},
    pl:{"rv_t":"Analiza ze specjalistą","rv_s":"Specjalista przeanalizuje Twoje dane i odpowie pisemnie, co robić w Twoim przypadku.","rv_more":"Dowiedz się więcej","rv_get_h":"Co otrzymasz","rv_get1":"Pisemną analizę Twojej sytuacji: co wynika z Twoich danych i dolegliwości i od czego zacząć.","rv_get2":"Osobisty plan: odżywianie, rytm dnia, suplementy — z dawkami i porami przyjmowania. Plan pojawi się w sekcji „Moje przyjmowanie”.","rv_get3":"Jakie badania warto zrobić i na co w nich patrzeć. Jeśli masz już wyniki — wyślij zdjęcie, specjalista je uwzględni.","rv_get4":"7 dni na pytania uzupełniające po analizie.","rv_how_h":"Jak to przebiega","rv_how1":"Po opłaceniu specjalista widzi Twoje wskaźniki, dolegliwości i podsumowania z aplikacji.","rv_how2":"Możesz napisać, co niepokoi Cię najbardziej, i dołączyć wyniki badań.","rv_how3":"W ciągu 48 godzin otrzymasz analizę w wiadomościach.","rv_imp_h":"Ważne","rv_imp1":"Kontakt wyłącznie pisemny, w aplikacji. Nie ma rozmów telefonicznych.","rv_imp2":"Specjalista nie jest lekarzem: nie stawia diagnoz i nie przepisuje leków. Przy niepokojących objawach powie, do jakiego lekarza się zgłosić.","rv_imp3":"Jeśli odpowiedź nie przyjdzie w terminie, możesz odzyskać pieniądze przez sklep z aplikacjami.","rv_consent":"Zgadzam się, aby specjalista VIA·L zobaczył moje wskaźniki, dolegliwości, podsumowania z aplikacji i naszą korespondencję w celu przygotowania analizy (RODO).","rv_pay":"Zapłać · {price}","rv_busy":"Przetwarzanie…","rv_retry":"Spróbuj ponownie","rv_err_pay":"Zakup nie doszedł do skutku. Nie pobrano opłaty.","rv_err_claim":"Płatność przeszła, ale analizy nie udało się jeszcze zarejestrować. Dotknij „Spróbuj ponownie” — nie zapłacisz drugi raz.","rv_err_taken":"Ten e-mail jest już połączony z innym specjalistą. Podaj inny i dotknij „Spróbuj ponownie” — nie zapłacisz drugi raz.","rv_paid_t":"Analiza opłacona","rv_paid_d":"Napisz specjaliście, co niepokoi Cię najbardziej, i dołącz wyniki badań, jeśli je masz.","rv_st_open":"Specjalista odpowie do {d}.","rv_st_ext":"Specjalista nie zdążył odpowiedzieć w terminie — przepraszamy. Nowy termin: {d}.","rv_st_over":"Specjalista nie odpowiedział w terminie. Przepraszamy.","rv_refund_ios":"Zwrot możesz uzyskać przez Apple.","rv_refund_and":"Napisz na support@via-l.com — zwrócimy płatność.","rv_refund_btn":"Odzyskaj płatność","rv_st_done":"Analiza przekazana. Pytania uzupełniające do {c}."},
    it:{"rv_t":"Analisi con lo specialista","rv_s":"Uno specialista studierà i tuoi dati e ti risponderà per iscritto cosa fare nel tuo caso.","rv_more":"Scopri di più","rv_get_h":"Cosa ricevi","rv_get1":"Un’analisi scritta della tua situazione: cosa indicano i tuoi dati e i tuoi disturbi e da dove iniziare.","rv_get2":"Un piano personale: alimentazione, ritmi, integratori — con dosaggi e orari. Il piano compare in «Le mie assunzioni».","rv_get3":"Quali esami conviene fare e cosa guardare. Se hai già degli esami, invia una foto: lo specialista ne terrà conto.","rv_get4":"7 giorni per domande di approfondimento dopo l’analisi.","rv_how_h":"Come funziona","rv_how1":"Dopo il pagamento lo specialista vede i tuoi indicatori, i disturbi e i riepiloghi dell’app.","rv_how2":"Puoi scrivere cosa ti preoccupa di più e allegare gli esami.","rv_how3":"Entro 48 ore ricevi l’analisi nella chat.","rv_imp_h":"Importante","rv_imp1":"La comunicazione è solo scritta, nell’app. Non ci sono chiamate.","rv_imp2":"Lo specialista non è un medico: non fa diagnosi e non prescrive farmaci. In presenza di segnali d’allarme ti dirà a quale medico rivolgerti.","rv_imp3":"Se la risposta non arriva nei tempi, potrai essere rimborsato tramite lo store.","rv_consent":"Acconsento che uno specialista VIA·L veda i miei indicatori, i disturbi, i riepiloghi dell’app e la nostra chat per preparare l’analisi (GDPR).","rv_pay":"Paga · {price}","rv_busy":"Elaborazione…","rv_retry":"Riprova","rv_err_pay":"L’acquisto non è andato a buon fine. Non ti è stato addebitato nulla.","rv_err_claim":"Il pagamento è riuscito, ma non è stato ancora possibile registrare l’analisi. Tocca «Riprova» — non pagherai due volte.","rv_err_taken":"Questa e-mail è già collegata a un altro specialista. Indicane un’altra e tocca «Riprova» — non pagherai due volte.","rv_paid_t":"Analisi pagata","rv_paid_d":"Scrivi allo specialista cosa ti preoccupa di più e allega gli esami, se li hai.","rv_st_open":"Lo specialista risponderà entro il {d}.","rv_st_ext":"Lo specialista non è riuscito a rispondere in tempo — ci scusiamo. Nuova scadenza: {d}.","rv_st_over":"Lo specialista non ha risposto nei tempi. Ci scusiamo.","rv_refund_ios":"Puoi ottenere il rimborso tramite Apple.","rv_refund_and":"Scrivi a support@via-l.com e ti rimborseremo.","rv_refund_btn":"Ottieni il rimborso","rv_st_done":"Analisi consegnata. Domande di approfondimento fino al {c}."},
    he:{"rv_t":"סקירה עם מומחה","rv_s":"מומחה יעיין בנתונים שלכם ויענה בכתב מה כדאי לעשות במקרה שלכם.","rv_more":"פרטים נוספים","rv_get_h":"מה מקבלים","rv_get1":"סקירה כתובה של המצב שלכם: מה עולה מהנתונים ומהתלונות שלכם, ומאיפה להתחיל.","rv_get2":"תוכנית אישית: תזונה, שגרה, תוספים — עם מינונים ושעות נטילה. התוכנית תופיע ב״לוח הנטילה שלי״.","rv_get3":"אילו בדיקות כדאי לעשות ועל מה להסתכל בהן. אם כבר יש בדיקות — שלחו תמונה, והמומחה יתחשב בהן.","rv_get4":"7 ימים לשאלות הבהרה אחרי הסקירה.","rv_how_h":"איך זה עובד","rv_how1":"אחרי התשלום המומחה רואה את המדדים, התלונות והסיכומים שלכם מהאפליקציה.","rv_how2":"אפשר לכתוב מה הכי מטריד ולצרף בדיקות.","rv_how3":"תוך 48 שעות תתקבל הסקירה בהתכתבות.","rv_imp_h":"חשוב לדעת","rv_imp1":"התקשורת בכתב בלבד, בתוך האפליקציה. אין שיחות.","rv_imp2":"המומחה אינו רופא: הוא אינו מאבחן ואינו רושם תרופות. אם יש סימנים מדאיגים, הוא יאמר לאיזה רופא לפנות.","rv_imp3":"אם לא תתקבל תשובה בזמן, אפשר יהיה לקבל החזר דרך חנות האפליקציות.","rv_consent":"אני מסכים/ה שמומחה VIA·L יראה את המדדים, התלונות, הסיכומים מהאפליקציה וההתכתבות שלנו כדי להכין את הסקירה (GDPR).","rv_pay":"לתשלום · {price}","rv_busy":"מעבדים…","rv_retry":"לנסות שוב","rv_err_pay":"הרכישה לא הושלמה. לא בוצע חיוב.","rv_err_claim":"התשלום עבר, אך עדיין לא הצלחנו לרשום את הסקירה. לחצו על ״לנסות שוב״ — לא תחויבו פעמיים.","rv_err_taken":"האימייל הזה כבר מחובר למומחה אחר. הזינו אימייל אחר ולחצו על ״לנסות שוב״ — לא תחויבו פעמיים.","rv_paid_t":"הסקירה שולמה","rv_paid_d":"כתבו למומחה מה הכי מטריד וצרפו בדיקות, אם יש.","rv_st_open":"המומחה ישיב עד {d}.","rv_st_ext":"המומחה לא הספיק להשיב בזמן — אנו מתנצלים. מועד חדש: {d}.","rv_st_over":"המומחה לא השיב בזמן. אנו מתנצלים.","rv_refund_ios":"אפשר לקבל החזר דרך Apple.","rv_refund_and":"כתבו ל-support@via-l.com ונחזיר את התשלום.","rv_refund_btn":"לקבל החזר","rv_st_done":"הסקירה נמסרה. שאלות הבהרה עד {c}."},
    ja:{"rv_t":"専門家によるレビュー","rv_s":"専門家があなたのデータを確認し、あなたの場合に何をすればよいかを文章でお答えします。","rv_more":"詳しく見る","rv_get_h":"受け取れるもの","rv_get1":"あなたの状況についての書面レビュー：データと不調から何が読み取れるか、何から始めるか。","rv_get2":"個別プラン：食事、生活リズム、サプリメント — 用量と摂取時間つき。プランは「服用スケジュール」に表示されます。","rv_get3":"受けたほうがよい検査と、その見方。すでに検査結果があれば写真を送ってください。専門家が考慮します。","rv_get4":"レビュー後7日間、追加の質問ができます。","rv_how_h":"進め方","rv_how1":"お支払い後、専門家がアプリ内のあなたの指標・不調・サマリーを確認します。","rv_how2":"一番気になることを書き、検査結果を添付できます。","rv_how3":"48時間以内にチャットでレビューが届きます。","rv_imp_h":"大切なこと","rv_imp1":"やり取りはアプリ内の文章のみです。通話はありません。","rv_imp2":"専門家は医師ではありません。診断や薬の処方は行いません。気になる兆候があれば、どの医師に相談すべきかをお伝えします。","rv_imp3":"期限内に回答がない場合、アプリストア経由で返金を受けられます。","rv_consent":"レビュー作成のため、VIA·Lの専門家が私の指標・不調・アプリのサマリー・チャット内容を見ることに同意します（GDPR）。","rv_pay":"支払う · {price}","rv_busy":"処理中…","rv_retry":"もう一度試す","rv_err_pay":"購入は完了しませんでした。請求は発生していません。","rv_err_claim":"お支払いは完了しましたが、レビューの登録がまだできていません。「もう一度試す」を押してください。二重に請求されることはありません。","rv_err_taken":"このメールアドレスは別の専門家にすでに接続されています。別のアドレスを入力して「もう一度試す」を押してください。二重に請求されることはありません。","rv_paid_t":"レビューのお支払い完了","rv_paid_d":"一番気になることを専門家に書き、検査結果があれば添付してください。","rv_st_open":"専門家は{d}までに回答します。","rv_st_ext":"専門家が期限内に回答できませんでした。申し訳ありません。新しい期限：{d}。","rv_st_over":"専門家は期限内に回答しませんでした。申し訳ありません。","rv_refund_ios":"Apple経由で返金を受けられます。","rv_refund_and":"support@via-l.com までご連絡ください。返金いたします。","rv_refund_btn":"返金を受ける","rv_st_done":"レビューを提出しました。追加の質問は{c}まで。"},
    ko:{"rv_t":"전문가 리뷰","rv_s":"전문가가 데이터를 살펴보고 회원님의 경우 무엇을 하면 좋을지 글로 답해 드립니다.","rv_more":"자세히 보기","rv_get_h":"받게 되는 것","rv_get1":"상황에 대한 서면 리뷰: 데이터와 불편 증상이 무엇을 말해 주는지, 무엇부터 시작할지.","rv_get2":"개인 플랜: 식사, 생활 리듬, 보충제 — 용량과 복용 시간 포함. 플랜은 ‘내 복용 일정’에 표시됩니다.","rv_get3":"어떤 검사를 받으면 좋은지, 무엇을 봐야 하는지. 이미 검사 결과가 있다면 사진을 보내 주세요. 전문가가 반영합니다.","rv_get4":"리뷰 후 7일 동안 추가 질문을 할 수 있습니다.","rv_how_h":"진행 방식","rv_how1":"결제 후 전문가가 앱의 지표, 불편 증상, 요약을 확인합니다.","rv_how2":"가장 신경 쓰이는 점을 적고 검사 결과를 첨부할 수 있습니다.","rv_how3":"48시간 이내에 채팅으로 리뷰를 받습니다.","rv_imp_h":"알아 두세요","rv_imp1":"소통은 앱 안에서 글로만 이루어집니다. 통화는 없습니다.","rv_imp2":"전문가는 의사가 아닙니다. 진단하거나 약을 처방하지 않습니다. 우려되는 징후가 있으면 어떤 의사를 찾아가야 하는지 알려 드립니다.","rv_imp3":"기한 내 답변이 없으면 앱 스토어를 통해 환불받을 수 있습니다.","rv_consent":"리뷰 준비를 위해 VIA·L 전문가가 내 지표, 불편 증상, 앱 요약, 채팅 내용을 보는 것에 동의합니다(GDPR).","rv_pay":"결제 · {price}","rv_busy":"처리 중…","rv_retry":"다시 시도","rv_err_pay":"구매가 완료되지 않았습니다. 요금이 청구되지 않았습니다.","rv_err_claim":"결제는 완료되었지만 리뷰를 아직 등록하지 못했습니다. ‘다시 시도’를 눌러 주세요. 두 번 청구되지 않습니다.","rv_err_taken":"이 이메일은 이미 다른 전문가와 연결되어 있습니다. 다른 이메일을 입력하고 ‘다시 시도’를 눌러 주세요. 두 번 청구되지 않습니다.","rv_paid_t":"리뷰 결제 완료","rv_paid_d":"가장 신경 쓰이는 점을 전문가에게 적고, 검사 결과가 있으면 첨부해 주세요.","rv_st_open":"전문가가 {d}까지 답변합니다.","rv_st_ext":"전문가가 기한 내에 답변하지 못했습니다. 죄송합니다. 새 기한: {d}.","rv_st_over":"전문가가 기한 내에 답변하지 않았습니다. 죄송합니다.","rv_refund_ios":"Apple을 통해 환불받을 수 있습니다.","rv_refund_and":"support@via-l.com 으로 연락해 주시면 환불해 드립니다.","rv_refund_btn":"환불받기","rv_st_done":"리뷰가 전달되었습니다. 추가 질문은 {c}까지."}
  };
  Object.keys(R).forEach(l=>{ if(T[l]) Object.assign(T[l], R[l]); });
  // Закрытие окна вопросов (7 дней от выдачи разбора) — добавлено тем же днём.
  const C={
    ru:{"rv_st_closed":"Окно вопросов закрыто. Переписка сохранена — её можно перечитать.","rv_again":"Новый разбор · {price}","rv_chat_closed":"Окно вопросов закрыто. Если специалист ещё отвечает на ваш последний вопрос, ответ появится здесь."},
    uk:{"rv_st_closed":"Вікно запитань закрито. Переписку збережено — її можна перечитати.","rv_again":"Новий розбір · {price}","rv_chat_closed":"Вікно запитань закрито. Якщо спеціаліст іще відповідає на ваше останнє запитання, відповідь з’явиться тут."},
    en:{"rv_st_closed":"The question window is closed. Your chat is saved — you can reread it.","rv_again":"New review · {price}","rv_chat_closed":"The question window is closed. If the specialist is still answering your last question, the reply will appear here."},
    es:{"rv_st_closed":"El plazo de preguntas ha terminado. La conversación se conserva: puedes releerla.","rv_again":"Nueva revisión · {price}","rv_chat_closed":"El plazo de preguntas ha terminado. Si el especialista aún está respondiendo a tu última pregunta, la respuesta aparecerá aquí."},
    de:{"rv_st_closed":"Das Fragefenster ist geschlossen. Der Chat bleibt gespeichert — Sie können ihn nachlesen.","rv_again":"Neue Auswertung · {price}","rv_chat_closed":"Das Fragefenster ist geschlossen. Falls der Spezialist noch auf Ihre letzte Frage antwortet, erscheint die Antwort hier."},
    pt:{"rv_st_closed":"O prazo de perguntas terminou. A conversa fica guardada — você pode relê-la.","rv_again":"Nova análise · {price}","rv_chat_closed":"O prazo de perguntas terminou. Se o especialista ainda estiver respondendo à sua última pergunta, a resposta aparecerá aqui."},
    fr:{"rv_st_closed":"La période de questions est terminée. Vos échanges sont conservés : vous pouvez les relire.","rv_again":"Nouvelle analyse · {price}","rv_chat_closed":"La période de questions est terminée. Si le spécialiste répond encore à votre dernière question, la réponse apparaîtra ici."},
    pl:{"rv_st_closed":"Okno pytań zostało zamknięte. Rozmowa jest zapisana — możesz do niej wrócić.","rv_again":"Nowa analiza · {price}","rv_chat_closed":"Okno pytań zostało zamknięte. Jeśli specjalista odpowiada jeszcze na Twoje ostatnie pytanie, odpowiedź pojawi się tutaj."},
    it:{"rv_st_closed":"Il periodo per le domande è terminato. La chat resta salvata: puoi rileggerla.","rv_again":"Nuova analisi · {price}","rv_chat_closed":"Il periodo per le domande è terminato. Se lo specialista sta ancora rispondendo alla tua ultima domanda, la risposta comparirà qui."},
    he:{"rv_st_closed":"חלון השאלות נסגר. ההתכתבות נשמרה — אפשר לקרוא אותה שוב.","rv_again":"סקירה חדשה · {price}","rv_chat_closed":"חלון השאלות נסגר. אם המומחה עדיין משיב על השאלה האחרונה שלכם, התשובה תופיע כאן."},
    ja:{"rv_st_closed":"質問期間は終了しました。チャットは保存されており、読み返せます。","rv_again":"新しいレビュー · {price}","rv_chat_closed":"質問期間は終了しました。専門家が最後の質問にまだ回答中の場合、回答はここに表示されます。"},
    ko:{"rv_st_closed":"질문 기간이 종료되었습니다. 채팅은 저장되어 있어 다시 읽을 수 있습니다.","rv_again":"새 리뷰 · {price}","rv_chat_closed":"질문 기간이 종료되었습니다. 전문가가 마지막 질문에 아직 답변 중이라면 답변이 여기에 표시됩니다."}
  };
  Object.keys(C).forEach(l=>{ if(T[l]) Object.assign(T[l], C[l]); });
  // Кто отвечает на разбор: без личного имени (решение владельца 2026-10-02) — клиент специалиста не выбирал.
  const N={"ru":"Специалист VIA·L","uk":"Спеціаліст VIA·L","en":"VIA·L specialist","es":"Especialista de VIA·L","de":"VIA·L-Spezialist","pt":"Especialista VIA·L","fr":"Spécialiste VIA·L","pl":"Specjalista VIA·L","it":"Specialista VIA·L","he":"מומחה VIA·L","ja":"VIA·Lの専門家","ko":"VIA·L 전문가"};
  Object.keys(N).forEach(l=>{ if(T[l]) T[l].rv_spec=N[l]; });
  // «Рекомендации на 3 месяца» (решение владельца 2026-11-02, русский — канон). Разовые: человек дальше
  // действует сам, без сопровождения. uk/ru — одна онлайн-встреча (pl_how3m/pl_imp1m), остальные — письменно.
  const P={"ru":{"pl_t":"Рекомендации на 3 месяца","pl_s":"Специалист полностью разберёт вашу ситуацию и составит план на три месяца, по которому вы будете действовать сами.","pl_get1":"Полный разбор: история здоровья, анализы, образ жизни, жалобы и показатели из приложения.","pl_get2":"Подробный разбор дневника питания: чего не хватает, что мешает, что поменять в первую очередь.","pl_get3":"Рекомендации на 3 месяца по питанию, тренировкам, сну и образу жизни — каждая опирается на научные исследования.","pl_get4":"Добавки — с дозировками и временем приёма. План появится в «Моих приёмах».","pl_get5":"Какие анализы сдать сейчас и когда пересдать, чтобы увидеть результат.","pl_how2":"Напишите в переписке о своём здоровье: что беспокоит, какие были болезни, какие лекарства и добавки принимаете. Приложите фото анализов и дневник питания за 3–7 дней.","pl_how3m":"В течение 48 часов специалист пришлёт в переписке ссылку для записи на онлайн-встречу. На встрече вы получите рекомендации.","pl_how3w":"В течение 48 часов вы получите рекомендации в переписке.","pl_imp1m":"Одна онлайн-встреча по видеосвязи. Уточняющие вопросы — письменно, в приложении.","pl_imp4":"Это разовые рекомендации: дальше вы действуете по плану сами, без сопровождения специалиста.","pl_paid_t":"Рекомендации оплачены","pl_paid_d":"Напишите специалисту о своём здоровье и приложите анализы и дневник питания за 3–7 дней.","pl_st_done":"Рекомендации выданы. Уточняющие вопросы — до {c}.","pl_again":"Новые рекомендации · {price}"},"uk":{"pl_t":"Рекомендації на 3 місяці","pl_s":"Спеціаліст повністю розбере вашу ситуацію і складе план на три місяці, за яким ви діятимете самостійно.","pl_get1":"Повний розбір: історія здоров’я, аналізи, спосіб життя, скарги та показники із застосунку.","pl_get2":"Детальний розбір щоденника харчування: чого бракує, що заважає, що змінити насамперед.","pl_get3":"Рекомендації на 3 місяці щодо харчування, тренувань, сну та способу життя — кожна спирається на наукові дослідження.","pl_get4":"Добавки — з дозуваннями та часом прийому. План з’явиться в «Моїх прийомах».","pl_get5":"Які аналізи здати зараз і коли перездати, щоб побачити результат.","pl_how2":"Напишіть у листуванні про своє здоров’я: що турбує, які були хвороби, які ліки та добавки приймаєте. Додайте фото аналізів і щоденник харчування за 3–7 днів.","pl_how3m":"Протягом 48 годин спеціаліст надішле в листуванні посилання для запису на онлайн-зустріч. На зустрічі ви отримаєте рекомендації.","pl_how3w":"Протягом 48 годин ви отримаєте рекомендації в листуванні.","pl_imp1m":"Одна онлайн-зустріч у відеозв’язку. Уточнювальні запитання — письмово, у застосунку.","pl_imp4":"Це разові рекомендації: далі ви дієте за планом самостійно, без супроводу спеціаліста.","pl_paid_t":"Рекомендації оплачено","pl_paid_d":"Напишіть спеціалісту про своє здоров’я і додайте аналізи та щоденник харчування за 3–7 днів.","pl_st_done":"Рекомендації видано. Уточнювальні запитання — до {c}.","pl_again":"Нові рекомендації · {price}"},"en":{"pl_t":"3-month recommendations","pl_s":"A specialist will review your whole situation and draw up a three-month plan for you to follow on your own.","pl_get1":"A full review: health history, lab results, lifestyle, complaints and metrics from the app.","pl_get2":"A detailed review of your food diary: what is missing, what gets in the way, what to change first.","pl_get3":"Recommendations for 3 months on nutrition, exercise, sleep and lifestyle — each one based on scientific research.","pl_get4":"Supplements — with dosages and timing. The plan appears in “My intake schedule”.","pl_get5":"Which lab tests to do now and when to repeat them to see the result.","pl_how2":"Write in the chat about your health: what bothers you, past illnesses, which medications and supplements you take. Attach photos of your lab results and a food diary for 3–7 days.","pl_how3m":"Within 48 hours the specialist will send you a link in the chat to book an online meeting. You will receive the recommendations at the meeting.","pl_how3w":"Within 48 hours you receive the recommendations in the chat.","pl_imp1m":"One online video meeting. Follow-up questions in writing, inside the app.","pl_imp4":"These are one-off recommendations: after that you follow the plan on your own, without ongoing support from the specialist.","pl_paid_t":"Recommendations paid","pl_paid_d":"Write to the specialist about your health and attach your lab results and a food diary for 3–7 days.","pl_st_done":"Recommendations delivered. Follow-up questions until {c}.","pl_again":"New recommendations · {price}"},"es":{"pl_t":"Recomendaciones para 3 meses","pl_s":"Un especialista analizará toda tu situación y preparará un plan de tres meses para que lo sigas por tu cuenta.","pl_get1":"Un análisis completo: historial de salud, analíticas, estilo de vida, molestias y datos de la app.","pl_get2":"Un análisis detallado de tu diario de alimentación: qué falta, qué estorba y qué cambiar primero.","pl_get3":"Recomendaciones para 3 meses sobre alimentación, ejercicio, sueño y estilo de vida, cada una basada en estudios científicos.","pl_get4":"Suplementos, con dosis y horarios. El plan aparecerá en «Mis tomas».","pl_get5":"Qué analíticas hacer ahora y cuándo repetirlas para ver el resultado.","pl_how2":"Escribe en el chat sobre tu salud: qué te molesta, enfermedades previas, qué medicamentos y suplementos tomas. Adjunta fotos de tus analíticas y un diario de alimentación de 3–7 días.","pl_how3m":"En 48 horas el especialista te enviará por el chat un enlace para reservar una reunión en línea. En la reunión recibirás las recomendaciones.","pl_how3w":"En 48 horas recibirás las recomendaciones en el chat.","pl_imp1m":"Una reunión en línea por videollamada. Las preguntas de seguimiento, por escrito en la app.","pl_imp4":"Son recomendaciones puntuales: después sigues el plan por tu cuenta, sin acompañamiento del especialista.","pl_paid_t":"Recomendaciones pagadas","pl_paid_d":"Escribe al especialista sobre tu salud y adjunta tus analíticas y un diario de alimentación de 3–7 días.","pl_st_done":"Recomendaciones entregadas. Preguntas de seguimiento hasta el {c}.","pl_again":"Nuevas recomendaciones · {price}"},"de":{"pl_t":"Empfehlungen für 3 Monate","pl_s":"Ein Spezialist wertet Ihre gesamte Situation aus und erstellt einen Dreimonatsplan, den Sie selbstständig umsetzen.","pl_get1":"Eine vollständige Auswertung: Gesundheitsgeschichte, Laborwerte, Lebensstil, Beschwerden und Werte aus der App.","pl_get2":"Eine ausführliche Auswertung Ihres Ernährungstagebuchs: was fehlt, was stört, was zuerst zu ändern ist.","pl_get3":"Empfehlungen für 3 Monate zu Ernährung, Training, Schlaf und Lebensstil — jede gestützt auf wissenschaftliche Studien.","pl_get4":"Nahrungsergänzung — mit Dosierung und Einnahmezeit. Der Plan erscheint in «Meine Einnahmen».","pl_get5":"Welche Laborwerte Sie jetzt bestimmen lassen und wann wiederholen sollten, um das Ergebnis zu sehen.","pl_how2":"Schreiben Sie im Chat über Ihre Gesundheit: was Sie belastet, frühere Erkrankungen, welche Medikamente und Nahrungsergänzungen Sie nehmen. Hängen Sie Fotos Ihrer Laborwerte und ein Ernährungstagebuch über 3–7 Tage an.","pl_how3m":"Innerhalb von 48 Stunden sendet Ihnen der Spezialist im Chat einen Link zur Buchung eines Online-Termins. Im Termin erhalten Sie die Empfehlungen.","pl_how3w":"Innerhalb von 48 Stunden erhalten Sie die Empfehlungen im Chat.","pl_imp1m":"Ein Online-Termin per Video. Rückfragen schriftlich, in der App.","pl_imp4":"Es sind einmalige Empfehlungen: Danach setzen Sie den Plan selbstständig um, ohne Begleitung durch den Spezialisten.","pl_paid_t":"Empfehlungen bezahlt","pl_paid_d":"Schreiben Sie dem Spezialisten über Ihre Gesundheit und hängen Sie Laborwerte und ein Ernährungstagebuch über 3–7 Tage an.","pl_st_done":"Empfehlungen übergeben. Rückfragen bis {c}.","pl_again":"Neue Empfehlungen · {price}"},"pt":{"pl_t":"Recomendações para 3 meses","pl_s":"Um especialista vai analisar toda a sua situação e preparar um plano de três meses para você seguir por conta própria.","pl_get1":"Uma análise completa: histórico de saúde, exames, estilo de vida, queixas e dados do app.","pl_get2":"Uma análise detalhada do seu diário alimentar: o que falta, o que atrapalha, o que mudar primeiro.","pl_get3":"Recomendações para 3 meses sobre alimentação, treino, sono e estilo de vida — cada uma baseada em estudos científicos.","pl_get4":"Suplementos — com doses e horários. O plano aparece em «Minhas tomas».","pl_get5":"Quais exames fazer agora e quando repetir para ver o resultado.","pl_how2":"Escreva no chat sobre a sua saúde: o que incomoda, doenças anteriores, quais medicamentos e suplementos toma. Anexe fotos dos exames e um diário alimentar de 3–7 dias.","pl_how3m":"Em até 48 horas o especialista enviará no chat um link para agendar um encontro online. No encontro você receberá as recomendações.","pl_how3w":"Em até 48 horas você recebe as recomendações no chat.","pl_imp1m":"Um encontro online por vídeo. Perguntas de seguimento por escrito, no app.","pl_imp4":"São recomendações avulsas: depois você segue o plano por conta própria, sem acompanhamento do especialista.","pl_paid_t":"Recomendações pagas","pl_paid_d":"Escreva ao especialista sobre a sua saúde e anexe os exames e um diário alimentar de 3–7 dias.","pl_st_done":"Recomendações entregues. Perguntas de seguimento até {c}.","pl_again":"Novas recomendações · {price}"},"fr":{"pl_t":"Recommandations pour 3 mois","pl_s":"Un spécialiste analyse l’ensemble de votre situation et établit un plan de trois mois que vous suivez par vous-même.","pl_get1":"Une analyse complète : antécédents de santé, bilans, mode de vie, plaintes et données de l’app.","pl_get2":"Une analyse détaillée de votre journal alimentaire : ce qui manque, ce qui gêne, ce qu’il faut changer en premier.","pl_get3":"Des recommandations pour 3 mois sur l’alimentation, l’entraînement, le sommeil et le mode de vie — chacune fondée sur des études scientifiques.","pl_get4":"Compléments — avec dosages et horaires. Le plan apparaît dans « Mes prises ».","pl_get5":"Quels bilans faire maintenant et quand les refaire pour voir le résultat.","pl_how2":"Écrivez dans la messagerie au sujet de votre santé : ce qui vous gêne, vos maladies passées, les médicaments et compléments que vous prenez. Joignez des photos de vos bilans et un journal alimentaire sur 3 à 7 jours.","pl_how3m":"Sous 48 heures, le spécialiste vous envoie dans la messagerie un lien pour réserver un rendez-vous en ligne. Vous recevrez les recommandations lors du rendez-vous.","pl_how3w":"Sous 48 heures, vous recevez les recommandations dans la messagerie.","pl_imp1m":"Un rendez-vous en ligne en visio. Questions complémentaires par écrit, dans l’app.","pl_imp4":"Ce sont des recommandations ponctuelles : ensuite, vous suivez le plan par vous-même, sans accompagnement du spécialiste.","pl_paid_t":"Recommandations payées","pl_paid_d":"Écrivez au spécialiste au sujet de votre santé et joignez vos bilans et un journal alimentaire sur 3 à 7 jours.","pl_st_done":"Recommandations remises. Questions complémentaires jusqu’au {c}.","pl_again":"Nouvelles recommandations · {price}"},"pl":{"pl_t":"Zalecenia na 3 miesiące","pl_s":"Specjalista przeanalizuje całą Twoją sytuację i przygotuje plan na trzy miesiące, który zrealizujesz samodzielnie.","pl_get1":"Pełna analiza: historia zdrowia, wyniki badań, styl życia, dolegliwości i dane z aplikacji.","pl_get2":"Szczegółowa analiza dzienniczka żywieniowego: czego brakuje, co przeszkadza, co zmienić w pierwszej kolejności.","pl_get3":"Zalecenia na 3 miesiące dotyczące żywienia, treningu, snu i stylu życia — każde oparte na badaniach naukowych.","pl_get4":"Suplementy — z dawkami i porami przyjmowania. Plan pojawi się w sekcji „Moje przyjmowanie”.","pl_get5":"Jakie badania zrobić teraz i kiedy je powtórzyć, aby zobaczyć efekt.","pl_how2":"Napisz w czacie o swoim zdrowiu: co Cię niepokoi, przebyte choroby, jakie leki i suplementy przyjmujesz. Dołącz zdjęcia wyników badań i dzienniczek żywieniowy z 3–7 dni.","pl_how3m":"W ciągu 48 godzin specjalista wyśle w czacie link do zapisu na spotkanie online. Zalecenia otrzymasz na spotkaniu.","pl_how3w":"W ciągu 48 godzin otrzymasz zalecenia w czacie.","pl_imp1m":"Jedno spotkanie online przez wideo. Pytania uzupełniające — pisemnie, w aplikacji.","pl_imp4":"To jednorazowe zalecenia: dalej realizujesz plan samodzielnie, bez opieki specjalisty.","pl_paid_t":"Zalecenia opłacone","pl_paid_d":"Napisz specjaliście o swoim zdrowiu i dołącz wyniki badań oraz dzienniczek żywieniowy z 3–7 dni.","pl_st_done":"Zalecenia przekazane. Pytania uzupełniające do {c}.","pl_again":"Nowe zalecenia · {price}"},"it":{"pl_t":"Raccomandazioni per 3 mesi","pl_s":"Uno specialista analizzerà tutta la tua situazione e preparerà un piano di tre mesi da seguire in autonomia.","pl_get1":"Un’analisi completa: storia clinica, esami, stile di vita, disturbi e dati dell’app.","pl_get2":"Un’analisi dettagliata del tuo diario alimentare: cosa manca, cosa ostacola, cosa cambiare per primo.","pl_get3":"Raccomandazioni per 3 mesi su alimentazione, allenamento, sonno e stile di vita — ognuna basata su studi scientifici.","pl_get4":"Integratori — con dosaggi e orari. Il piano compare in «Le mie assunzioni».","pl_get5":"Quali esami fare ora e quando ripeterli per vedere il risultato.","pl_how2":"Scrivi in chat della tua salute: cosa ti disturba, malattie passate, quali farmaci e integratori prendi. Allega le foto degli esami e un diario alimentare di 3–7 giorni.","pl_how3m":"Entro 48 ore lo specialista ti invierà in chat un link per prenotare un incontro online. All’incontro riceverai le raccomandazioni.","pl_how3w":"Entro 48 ore ricevi le raccomandazioni in chat.","pl_imp1m":"Un incontro online in videochiamata. Domande di approfondimento per iscritto, nell’app.","pl_imp4":"Sono raccomandazioni una tantum: poi segui il piano in autonomia, senza l’accompagnamento dello specialista.","pl_paid_t":"Raccomandazioni pagate","pl_paid_d":"Scrivi allo specialista della tua salute e allega gli esami e un diario alimentare di 3–7 giorni.","pl_st_done":"Raccomandazioni consegnate. Domande di approfondimento fino al {c}.","pl_again":"Nuove raccomandazioni · {price}"},"he":{"pl_t":"המלצות ל-3 חודשים","pl_s":"מומחה יסקור את כל המצב שלכם ויכין תוכנית לשלושה חודשים שתבצעו בעצמכם.","pl_get1":"סקירה מלאה: היסטוריה רפואית, בדיקות, אורח חיים, תלונות ונתונים מהאפליקציה.","pl_get2":"סקירה מפורטת של יומן התזונה: מה חסר, מה מפריע, מה לשנות קודם.","pl_get3":"המלצות ל-3 חודשים על תזונה, אימונים, שינה ואורח חיים — כל אחת מבוססת על מחקרים מדעיים.","pl_get4":"תוספים — עם מינונים ושעות נטילה. התוכנית תופיע ב״לוח הנטילה שלי״.","pl_get5":"אילו בדיקות לעשות עכשיו ומתי לחזור עליהן כדי לראות תוצאה.","pl_how2":"כתבו בצ׳אט על הבריאות שלכם: מה מטריד, מחלות בעבר, אילו תרופות ותוספים אתם נוטלים. צרפו צילומי בדיקות ויומן תזונה של 3–7 ימים.","pl_how3m":"תוך 48 שעות המומחה ישלח בצ׳אט קישור לקביעת פגישה מקוונת. את ההמלצות תקבלו בפגישה.","pl_how3w":"תוך 48 שעות תקבלו את ההמלצות בצ׳אט.","pl_imp1m":"פגישה מקוונת אחת בווידאו. שאלות הבהרה — בכתב, באפליקציה.","pl_imp4":"אלה המלצות חד-פעמיות: לאחר מכן אתם פועלים לפי התוכנית בעצמכם, ללא ליווי של המומחה.","pl_paid_t":"ההמלצות שולמו","pl_paid_d":"כתבו למומחה על הבריאות שלכם וצרפו בדיקות ויומן תזונה של 3–7 ימים.","pl_st_done":"ההמלצות נמסרו. שאלות הבהרה עד {c}.","pl_again":"המלצות חדשות · {price}"},"ja":{"pl_t":"3か月のレコメンデーション","pl_s":"専門家があなたの状況を総合的に分析し、ご自身で実践する3か月のプランを作成します。","pl_get1":"総合的な分析：健康歴、検査結果、生活習慣、気になる症状、アプリのデータ。","pl_get2":"食事日記の詳しい分析：足りないもの、妨げになっているもの、最初に変えること。","pl_get3":"食事、運動、睡眠、生活習慣についての3か月のレコメンデーション — すべて科学的研究に基づきます。","pl_get4":"サプリメント — 用量と摂取時間つき。プランは「服用スケジュール」に表示されます。","pl_get5":"今受けるべき検査と、結果を確かめるための再検査の時期。","pl_how2":"チャットで健康状態について書いてください：気になること、既往歴、服用中の薬やサプリメント。検査結果の写真と3〜7日分の食事日記を添付してください。","pl_how3m":"48時間以内に、専門家がチャットでオンライン面談の予約リンクを送ります。レコメンデーションは面談でお伝えします。","pl_how3w":"48時間以内にチャットでレコメンデーションを受け取れます。","pl_imp1m":"ビデオ通話によるオンライン面談1回。追加の質問はアプリ内で文章にて。","pl_imp4":"これは1回限りのレコメンデーションです。その後はご自身でプランを実践し、専門家による継続的なサポートはありません。","pl_paid_t":"レコメンデーションのお支払い完了","pl_paid_d":"健康状態について専門家に書き、検査結果と3〜7日分の食事日記を添付してください。","pl_st_done":"レコメンデーションをお渡ししました。追加の質問は{c}まで。","pl_again":"新しいレコメンデーション · {price}"},"ko":{"pl_t":"3개월 권장 플랜","pl_s":"전문가가 상황 전체를 분석하고 스스로 실천할 3개월 플랜을 만들어 드립니다.","pl_get1":"전체 분석: 건강 이력, 검사 결과, 생활 습관, 불편 증상, 앱 데이터.","pl_get2":"식사 일기 상세 분석: 무엇이 부족한지, 무엇이 방해되는지, 무엇부터 바꿀지.","pl_get3":"식사, 운동, 수면, 생활 습관에 대한 3개월 권장 사항 — 모두 과학 연구에 근거합니다.","pl_get4":"보충제 — 용량과 복용 시간 포함. 플랜은 ‘내 복용 일정’에 표시됩니다.","pl_get5":"지금 받아야 할 검사와 결과를 확인하기 위한 재검사 시기.","pl_how2":"채팅에 건강 상태를 적어 주세요: 불편한 점, 과거 질환, 복용 중인 약과 보충제. 검사 결과 사진과 3–7일 식사 일기를 첨부해 주세요.","pl_how3m":"48시간 이내에 전문가가 채팅으로 온라인 상담 예약 링크를 보내 드립니다. 권장 사항은 상담에서 받게 됩니다.","pl_how3w":"48시간 이내에 채팅으로 권장 사항을 받게 됩니다.","pl_imp1m":"영상 통화로 진행하는 온라인 상담 1회. 추가 질문은 앱에서 글로.","pl_imp4":"1회성 권장 사항입니다: 이후에는 전문가의 지속적인 케어 없이 스스로 플랜을 실천합니다.","pl_paid_t":"권장 플랜 결제 완료","pl_paid_d":"전문가에게 건강 상태를 적고 검사 결과와 3–7일 식사 일기를 첨부해 주세요.","pl_st_done":"권장 사항을 전달했습니다. 추가 질문은 {c}까지.","pl_again":"새 권장 플랜 · {price}"}};
  Object.keys(P).forEach(l=>{ if(T[l]) Object.assign(T[l], P[l]); });
})();

let lang='en';
let specName='';   // подтверждённое имя специалиста по коду (для consent + успеха)

function tr(k){return (T[lang]&&T[lang][k]!==undefined)?T[lang][k]:(T.en[k]!==undefined?T.en[k]:k);}

(function(){var X={"sub_spec": {"ru": "Когда нужен человек, а не только приложение", "uk": "Коли потрібна людина, а не лише застосунок", "en": "When you need a person, not just an app", "es": "Cuando necesitas a una persona, no solo una app", "de": "Wenn du einen Menschen brauchst, nicht nur eine App", "pt": "Quando você precisa de uma pessoa, não só de um app", "fr": "Quand il vous faut une personne, pas seulement une app", "pl": "Gdy potrzebny jest człowiek, a nie tylko aplikacja", "it": "Quando serve una persona, non solo un’app", "he": "כשצריך אדם, לא רק אפליקציה", "ja": "アプリだけでなく、人の助けが必要なときに", "ko": "앱만이 아니라 사람이 필요할 때"}, "code_q": {"ru": "Уже на сопровождении у специалиста?", "uk": "Вже на супроводі у фахівця?", "en": "Already working with a specialist?", "es": "¿Ya trabajas con un especialista?", "de": "Schon bei einer Fachperson in Begleitung?", "pt": "Já acompanha com um especialista?", "fr": "Déjà suivi(e) par un spécialiste ?", "pl": "Już współpracujesz ze specjalistą?", "it": "Sei già seguito da uno specialista?", "he": "כבר מלווים אצל מומחה?", "ja": "すでに専門家の指導を受けていますか？", "ko": "이미 전문가와 함께하고 있나요?"}, "code_q_s": {"ru": "Подключитесь по его коду", "uk": "Підключіться за його кодом", "en": "Connect with their code", "es": "Conéctate con su código", "de": "Mit ihrem Code verbinden", "pt": "Conecte-se com o código", "fr": "Connectez-vous avec son code", "pl": "Połącz się jego kodem", "it": "Collegati con il suo codice", "he": "התחברו עם הקוד", "ja": "コードで接続", "ko": "코드로 연결하기"}, "pick_spec": {"ru": "Выберите специалиста", "uk": "Оберіть фахівця", "en": "Choose a specialist", "es": "Elige un especialista", "de": "Wähle eine Fachperson", "pt": "Escolha um especialista", "fr": "Choisissez un spécialiste", "pl": "Wybierz specjalistę", "it": "Scegli uno specialista", "he": "בחרו מומחה", "ja": "専門家を選ぶ", "ko": "전문가 선택"}};Object.keys(X).forEach(function(k){Object.keys(X[k]).forEach(function(l){ if(T[l]) T[l][k]=X[k][l]; });});})();
function setLang(l){
  if(!T[l]) l='en';
  var _was=lang;
  lang=l;
  try{localStorage.setItem('vial_lang',l);}catch(e){}
  try{ if(window.vialBottomNav) vialBottomNav.setLang(l); }catch(e){}   // нижняя строка — bottom-nav.js
  if(OPTS.standalone){ document.documentElement.setAttribute('data-lang',l); document.documentElement.lang=l; }   // во вкладке <html> ведёт приложение
  HOST.setAttribute('data-lang',l); HOST.dir = (l==='he') ? 'rtl' : 'ltr';   // шрифт ja/ko и направление иврита — на хосте
  ROOT.querySelectorAll('[data-t]').forEach(el=>{const k=el.getAttribute('data-t');if(T[l][k]!==undefined)el.textContent=T[l][k];});
  ROOT.querySelectorAll('[data-t-ph]').forEach(el=>{const k=el.getAttribute('data-t-ph');if(T[l][k]!==undefined)el.placeholder=T[l][k];});   // поле ввода переписки
  // блок «нет кода → витрина» виден всем языкам; фолбэк-ссылка основателя — только ru/uk и только если витрина пуста
  var nc=$id('noCode');if(nc)nc.style.display='block';
  if(typeof _showcaseList!=='undefined' && _showcaseList){ renderShowcase(); if(typeof _catalogOpen==='function' && _catalogOpen()) refreshCatalogTexts(); else if(typeof _quizOpen==='function' && _quizOpen()) refreshQuizTexts(); } else updateShowcaseFallback();
  // описание специалиста переводит сервер — под новый язык нужен новый запрос (при первом вызове списка ещё нет)
  if(_was!==l && typeof _showcaseList!=='undefined' && _showcaseList) loadShowcase();
  renderConsent();
  if(typeof _rvTexts==='function') _rvTexts();   // цена и кнопка разбора — подстановка, не data-t
  // если экран «подключено» уже виден — обновим тексты с подстановкой имени
  if($id('done').style.display==='block') refreshDone();
}

function renderConsent(){
  const el=$id('consentText');
  el.textContent = specName ? tr('consent_with').replace('{spec}',specName) : tr('consent_generic');
}

// Язык-пикер страницы (скрыт с 2026-10-11, язык — только «Профиль › Настройки») убран при переносе 2026-10-16.

// ── предпросмотр специалиста по коду ──
let previewTimer=null;
let codeEl=null;   // поле кода — после mount()
function _bindCode(){
codeEl=$id('code');
codeEl.addEventListener('input',()=>{
  specName='';
  $id('specfound').style.display='none';
  renderConsent();
  clearTimeout(previewTimer);
  const v=codeEl.value.trim().toUpperCase().replace(/\s+/g,'');
  if(v.length<4) return;
  previewTimer=setTimeout(()=>previewSpecialist(v),400);
});
codeEl.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$id('email').focus();}});
}

async function previewSpecialist(ref){
  try{
    const r=await fetch(WORKER+'/specialist-by-ref?ref='+encodeURIComponent(ref));
    const d=await r.json();
    if(d&&d.ok&&d.name){
      specName=d.name;
      const box=$id('specfound');
      box.innerHTML=tr('spec_prefix')+' <b>'+esc(d.name)+'</b>';
      box.style.display='block';
      renderConsent();
    }
  }catch(e){/* тихо: подтверждение всё равно на /connect */}
}

function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function validEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);}
function showErr(msg){const el=$id('formerr');el.textContent=msg;el.classList.add('show');}

async function connect(){
  const code=codeEl.value.trim().toUpperCase().replace(/\s+/g,'');
  const email=$id('email').value.trim();
  const name=$id('name').value.trim();
  const consent=$id('consent').checked;
  const err=$id('formerr');err.classList.remove('show');
  ['code','email'].forEach(id=>$id(id).classList.remove('err'));

  if(!code){showErr(tr('err_code'));$id('code').classList.add('err');return;}
  if(!validEmail(email)){showErr(tr('err_email'));$id('email').classList.add('err');return;}
  if(!consent){showErr(tr('err_consent'));return;}

  const btn=$id('connectBtn');
  btn.disabled=true;btn.textContent=tr('connecting');
  try{
    const r=await fetch(WORKER+'/specialist/connect',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({ref_code:code,email,name,consent:true})
    });
    const d=await r.json();
    if(!r.ok||!d.ok){
      btn.disabled=false;btn.textContent=tr('connect');
      showErr(d.error==='specialist_not_found'?tr('err_notfound'):tr('err_net'));
      return;
    }
    const link={code:d.code||'',name:d.specialist_name||specName||'',spec_id:d.specialist_id||null,sharing:true};
    try{localStorage.setItem(LINK_KEY,JSON.stringify(link));}catch(e){}
    showDone(link,true);
  }catch(e){
    btn.disabled=false;btn.textContent=tr('connect');
    showErr(tr('err_net'));
  }
}

function showDone(link,fresh){
  specName=link.name||specName;
  $id('form').style.display='none';
  const done=$id('done');done.style.display='block';
  // свежее подключение показывает код доступа; повторный визит — только статус
  const showCode=fresh&&link.code&&!link.review;   // после покупки разбора код не нужен: вводить его некуда, связка уже есть
  const cb=$id('doneCode'),ch=$id('codeHint');
  if(showCode){cb.textContent=link.code;cb.style.display='block';ch.style.display='block';}
  else{cb.style.display='none';ch.style.display='none';}
  window._link=link;window._fresh=fresh;
  refreshDone();
  // Подключён к наставнику — просим разрешение на пуши «наставник ответил» (свежее подключение) или тихо обновляем токен.
  if(window.vialPushRegister) window.vialPushRegister(!!fresh);
}

function refreshDone(){
  const link=window._link||{};const nm=link.name||tr('spec_prefix');
  // После покупки разбора — свои слова: «свяжется по email» здесь неправда, ответ придёт в переписку.
  const _rv = window._fresh && link.review;
  const _pl=!!link.plan;
  $id('doneTitle').textContent= _rv ? tr(_pl?'pl_paid_t':'rv_paid_t') : link.review ? tr(_pl?'pl_t':'rv_t') : window._fresh ? tr('ok_title') : tr('linked_to').replace('{name}',link.name||'');
  $id('doneDesc').textContent= _rv ? tr(_pl?'pl_paid_d':'rv_paid_d') : window._fresh
    ? tr('ok_desc').replace('{name}',link.name||'')
    : '';
  _rvState();
  $id('unlinkBtn').textContent=tr('unlink');
  const sb=$id('shareBox');
  if(sb) sb.checked = link.sharing !== false;   // подключились с согласием → обмен включён
  if(link.code){ _renderBadge(); _loadThread(); }   // счётчик непрочитанных ответов специалиста
}

// Вернулись в приложение — проверяем, не ответил ли специалист (своего пуша у приложения нет).
document.addEventListener('visibilitychange',function(){
  if(document.visibilityState==='visible' && window._link && window._link.code) _loadThread();
});

// Пауза обмена: связь и переписка остаются, новые разборы специалисту не уходят.
async function toggleShare(on){
  const link=window._link||{}; if(!link.code) return;
  const sb=$id('shareBox');
  try{
    const r=await fetch(WORKER+'/specialist/sharing',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({code:link.code,on:!!on})});
    const d=await r.json();
    if(!r.ok||!d.ok) throw 0;
    link.sharing=!!on; window._link=link;
    try{localStorage.setItem(LINK_KEY,JSON.stringify(link));}catch(e){}
  }catch(e){
    if(sb) sb.checked = link.sharing !== false;   // не сохранилось — возвращаем галочку как было
    showErr(tr('err_net'));
  }
}

// ── ПЕРЕПИСКА со специалистом ────────────────────────────────────────────────────────────
// Труба готовая: GET /expert/thread?code=&lang= отдаёт сообщения (ответы специалиста уже
// переведены на язык клиента), POST /expert/message кладёт сообщение клиента и пингует
// специалисту в его топик. Своего пуша у приложения нет — считаем непрочитанные и показываем
// счётчик на кнопке. docs/APP-SPECIALIST-LINK-PLAN.md §3.4. 2026-09-24.
const SEEN_KEY='vial_spec_seen';   // сколько ответов специалиста человек уже видел
let _chatMsgs=[], _chatTimer=null;

function _seenGet(){ try{ return parseInt(localStorage.getItem(SEEN_KEY),10)||0; }catch(e){ return 0; } }
function _seenSet(n){ try{ localStorage.setItem(SEEN_KEY,String(n)); }catch(e){} }
function _outCount(msgs){ return (msgs||[]).filter(m=>m.dir==='out').length; }

function _renderBadge(){
  const b=$id('chatBadge'); if(!b) return;
  const unread=Math.max(0,_outCount(_chatMsgs)-_seenGet());
  b.textContent=String(unread);
  b.style.display = unread>0 ? 'inline-block' : 'none';
}

async function _loadThread(){
  const link=window._link||{}; if(!link.code) return;
  try{
    const r=await fetch(WORKER+'/expert/thread?code='+encodeURIComponent(link.code)+'&lang='+encodeURIComponent(lang));
    const d=await r.json();
    if(d&&d.ok&&Array.isArray(d.messages)){ _chatMsgs=d.messages; window._review=d.review||null; _rvMarkClosed(); _rvState(); _renderBadge(); if(_chatOpen()) _renderChat(); }
  }catch(e){}
}

function _chatOpen(){ const v=$id('chatView'); return !!v && v.style.display!=='none' && v.classList.contains('fixed'); }

function _renderChat(){
  const box=$id('chatLog'); if(!box) return;
  const link=window._link||{};
  if(!_chatMsgs.length){
    box.innerHTML='<p class="intro" style="text-align:left;margin:0;">'+esc(tr('chat_empty'))+'</p>';
  } else {
    box.innerHTML=_chatMsgs.map((m,i)=>{
      const who = m.dir==='out' ? (_specDisp(link)||tr('spec_prefix')) : tr('chat_you');
      // Лист «Персональные рекомендации» из кабинета — карточкой, открывается целиком (2026-12-18).
      if(m.type==='recs' && m.recs){
        const cnt=(m.recs.sections||[]).reduce((a,s)=>a+((s.items||[]).length),0);
        return '<div class="msg out"><span class="who">'+esc(who)+' · '+esc(m.date||'')+'</span><span class="rccard"><b>📋 '+esc((m.recs.L&&m.recs.L.title)||'')+'</b><span>'+cnt+' · '+esc(_rcT('items'))+'</span><button type="button" onclick="vialSp._openRecs('+i+')">'+esc(_rcT('open'))+'</button></span></div>';
      }
      // Фото — картинкой, голосовое — плеером (раньше были значки-ссылки, открывавшие файл в браузере).
      const media = m.url ? (m.type==='image'
          ? '<a href="'+esc(m.url)+'" target="_blank" rel="noopener"><img src="'+esc(m.url)+'" alt="" onload="vialSp._chatStick()"></a>'
          : '<audio controls preload="metadata" src="'+esc(m.url)+'"></audio>') : '';
      const body = (m.text ? esc(m.text).replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)»]/g, u=>'<a href="'+u+'" target="_blank" rel="noopener">'+u+'</a>') : '') + media;   // ссылки кликабельны (анкета от специалиста)
      return '<div class="msg '+(m.dir==='out'?'out':'in')+'"><span class="who">'+esc(who)+' · '+esc(m.date||'')+'</span>'+body+'</div>';
    }).join('');
  }
  // Окно вопросов разового разбора закрыто: читать можно, писать — нет.
  const _cl=!!(window._review&&window._review.status==='closed');
  const _bar=ROOT.querySelector('#chatView .chatbar'); if(_bar) _bar.style.display=_cl?'none':'';
  const _cn=$id('chatClosed'); if(_cn) _cn.style.display=_cl?'block':'none';
  _chatStick();
  _seenSet(_outCount(_chatMsgs));   // открыл переписку — ответы прочитаны
  _renderBadge();
}

// Лента внизу — если человек не отмотал её вверх читать старое.
let _chatAtEnd=true;
function _chatStick(){ const b=$id('chatLog'); if(b&&_chatAtEnd) b.scrollTop=b.scrollHeight; }
// Низ окна переписки: над нижним меню, а при открытой клавиатуре — прямо над ней. В WebView приложения
// экран под клавиатуру не сжимается, сжимается только visualViewport — по нему и считаем.
function _chatFit(){
  const v=$id('chatView'); if(!v||!v.classList.contains('fixed')) return;
  const nav=document.getElementById('bottombar')||document.querySelector('.bottom-nav');
  const navh=nav?nav.offsetHeight:0, vv=window.visualViewport;
  const kb=vv?Math.max(0,window.innerHeight-vv.height-vv.offsetTop):0;
  v.style.bottom=(kb>80?kb:navh)+'px';
  v.style.top=(vv?vv.offsetTop:0)+'px';
  _chatStick();
}
if(window.visualViewport){ visualViewport.addEventListener('resize',_chatFit); visualViewport.addEventListener('scroll',_chatFit); }
window.addEventListener('resize',_chatFit);
function openChat(){
  if(window.vialPushRegister) window.vialPushRegister(true);   // открыл переписку — самое понятное место спросить про пуши
  $id('done').style.display='none';
  const cv=$id('chatView'); cv.style.display='flex'; cv.classList.add('fixed');
  document.body.classList.add('chat-open');
  const lg=$id('chatLog');
  if(lg&&!lg._scrollHook){ lg._scrollHook=1; lg.addEventListener('scroll',function(){ _chatAtEnd=(lg.scrollHeight-lg.scrollTop-lg.clientHeight)<40; }); }
  _chatAtEnd=true; setTimeout(_chatFit,0);
  const link=window._link||{};
  const who=$id('chatWho'); if(who) who.textContent=_specDisp(link);
  const bk=$id('chatBackBtn'); if(bk) bk.textContent=tr('back');
  _renderChat();
  _loadThread();
  if(_chatTimer) clearInterval(_chatTimer);
  _chatTimer=setInterval(_loadThread, 20000);   // пока экран открыт — подтягиваем ответы
}

function closeChat(){
  if(_chatTimer){ clearInterval(_chatTimer); _chatTimer=null; }
  const cv=$id('chatView'); cv.style.display='none'; cv.classList.remove('fixed');
  cv.style.top=''; cv.style.bottom='';
  document.body.classList.remove('chat-open');
  $id('done').style.display='block';
  _renderBadge();
}

// Фото и голос в переписку: файл уходит в R2 (маршрут проверяет карточку по коду), затем
// сообщение с type/url. Голос — по просьбе владельца 2026-09-25: разрешение микрофона добавлено
// в Info.plist (iOS) и манифест (Android); запись до 2 минут.
async function _uploadSend(file, kind){
  const link=window._link||{}; if(!link.code) return;
  const err=$id('chaterr'); err.classList.remove('show');
  try{
    const up=await fetch(WORKER+'/chat/upload?code='+encodeURIComponent(link.code)+'&kind='+kind,
      {method:'POST',headers:file.type?{'Content-Type':file.type}:{},body:file});
    const d=await up.json();
    if(!d||!d.ok||!d.url) throw 0;
    const r=await fetch(WORKER+'/expert/message',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({code:link.code,text:'',type:d.type,url:d.url})});
    const j=await r.json(); if(!j||!j.ok) throw 0;
    _chatMsgs.push({dir:'in',date:new Date().toISOString().slice(0,10),text:'',type:d.type,url:d.url});
    _renderChat();
  }catch(e){ err.textContent=tr('err_net'); err.classList.add('show'); }
}
function _isAndroidApp(){ try{ return !!(window.Capacitor&&window.Capacitor.getPlatform&&window.Capacitor.getPlatform()==='android'); }catch(e){ return false; } }
// Нажали на камеру в панели ввода: на Android — меню «Камера / Галерея», иначе — системный выбор как был.
function _photoTap(ev){
  if(!_isAndroidApp()) return true;
  ev.preventDefault();
  const m=$id('photoMenu'); if(!m) return false;
  $id('pmCam').textContent='📷 '+tr('chat_cam');
  $id('pmGal').textContent='🖼 '+tr('chat_gallery');
  m.classList.toggle('show');
  return false;
}
function _photoPick(cam){
  const m=$id('photoMenu'); if(m) m.classList.remove('show');
  if(cam){ const c=$id('chatCamInput'); if(c) c.click(); }
  else { const g=ROOT.querySelector('#chatPhotoBtn input[type=file]'); if(g) g.click(); }
}
async function pickPhoto(inp){
  const f=inp.files&&inp.files[0]; inp.value=''; if(f) _uploadSend(f,'image');
}
// Микрофон виден, пока поле пустое; появился текст — вместо него «отправить». Поле растёт до 5 строк.
function _chatSync(){
  const ta=$id('chatText'), mic=$id('chatMic'), snd=$id('chatSend');
  if(!ta||!mic||!snd) return;
  ta.style.height='auto'; ta.style.height=Math.min(ta.scrollHeight,132)+'px';
  const has=!!ta.value.trim(), rec=!!(_rec&&_rec.state==='recording');
  mic.style.display = has&&!rec ? 'none' : 'flex';
  snd.style.display = has&&!rec ? 'flex' : 'none';
  mic.classList.toggle('rec',rec);
  mic.innerHTML = rec
    ? '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
}
let _rec=null,_recChunks=[],_recT0=0,_recTick=null,_recDiscard=false;
function _recShow(on){
  const box=$id('chatRec'), t=$id('chatRecText'); if(!box||!t) return;
  if(_recTick){ clearInterval(_recTick); _recTick=null; }
  box.style.display = on ? 'flex' : 'none';
  if(!on) return;
  const draw=()=>{ const sec=Math.floor((Date.now()-_recT0)/1000);
    t.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' · '+tr('chat_rec');
    if(sec>=120 && _rec && _rec.state==='recording') _rec.stop(); };   // потолок 2 минуты
  draw(); _recTick=setInterval(draw,500);
}
// Запись в WAV через Web Audio (16 кГц, моно, 16 бит) — для устройств, которые не умеют писать audio/mp4
// (Android). Их webm/opus iPhone в браузере не проигрывает: живой случай 2026-09-26 — голосовое клиента с
// Android у специалиста на iPhone крутило значок загрузки вечно. WAV проигрывают все. ~1,9 МБ в минуту.
function _wavRecorder(stream){
  const AC=window.AudioContext||window.webkitAudioContext; const ctx=new AC();
  const src=ctx.createMediaStreamSource(stream), proc=ctx.createScriptProcessor(4096,1,1), chunks=[];
  proc.onaudioprocess=function(e){ chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
  src.connect(proc); proc.connect(ctx.destination);
  return { stop:function(){ try{ proc.disconnect(); src.disconnect(); }catch(_){} const r=ctx.sampleRate; try{ ctx.close(); }catch(_){} return _encodeWav(chunks, r, 16000); } };
}
function _encodeWav(chunks, inRate, outRate){
  let len=0; chunks.forEach(function(c){ len+=c.length; });
  const all=new Float32Array(len); let o=0; chunks.forEach(function(c){ all.set(c,o); o+=c.length; });
  const ratio=inRate/outRate, n=Math.floor(len/ratio), buf=new ArrayBuffer(44+n*2), v=new DataView(buf);
  const w=function(p,s){ for(let i=0;i<s.length;i++) v.setUint8(p+i,s.charCodeAt(i)); };
  w(0,'RIFF'); v.setUint32(4,36+n*2,true); w(8,'WAVE'); w(12,'fmt '); v.setUint32(16,16,true); v.setUint16(20,1,true);
  v.setUint16(22,1,true); v.setUint32(24,outRate,true); v.setUint32(28,outRate*2,true); v.setUint16(32,2,true);
  v.setUint16(34,16,true); w(36,'data'); v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){   // понижение частоты усреднением — без хрипа от простого прореживания
    const a=Math.floor(i*ratio), b=Math.min(len,Math.floor((i+1)*ratio)); let s=0;
    for(let j=a;j<b;j++) s+=all[j]; s=Math.max(-1,Math.min(1,s/((b-a)||1)));
    v.setInt16(44+i*2, s<0?s*0x8000:s*0x7FFF, true);
  }
  return new Blob([buf],{type:'audio/wav'});
}
function _canRecMp4(){ try{ return !!(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported('audio/mp4')); }catch(_){ return false; } }
async function toggleVoice(){
  if(_rec && _rec.state==='recording'){ _rec.stop(); return; }
  const err=$id('chaterr'); err.classList.remove('show');
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!(window.MediaRecorder||window.AudioContext||window.webkitAudioContext)){
    err.textContent=tr('chat_mic_denied'); err.classList.add('show'); return;
  }
  let stream=null;
  try{ stream=await navigator.mediaDevices.getUserMedia({audio:true}); }
  catch(e){ err.textContent=tr('chat_mic_denied'); err.classList.add('show'); return; }
  // Android (нет записи в audio/mp4) — WAV: его webm iPhone не проигрывает. Объект с тем же state/stop,
  // что у MediaRecorder, чтобы остальная логика (кнопка, таймер, потолок 2 минуты) не менялась.
  if(!_canRecMp4()){
    const wr=_wavRecorder(stream);
    _rec={ state:'recording', stop:function(){
      if(this.state!=='recording') return; this.state='inactive';
      const blob=wr.stop(), long=Date.now()-_recT0;
      try{ stream.getTracks().forEach(t=>t.stop()); }catch(_){}
      _rec=null; _recShow(false); _chatSync();
      if(_recDiscard){ _recDiscard=false; return; }
      if(long<700||blob.size<3000) return;
      _uploadSend(blob,'audio');
    } };
    _recT0=Date.now(); _recShow(true); _chatSync(); return;
  }
  // iPhone пишет AAC (audio/mp4) — компактно и проигрывается везде.
  const pick=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  _recChunks=[]; _rec = pick ? new MediaRecorder(stream,{mimeType:pick}) : new MediaRecorder(stream);
  _rec.ondataavailable=e=>{ if(e.data&&e.data.size) _recChunks.push(e.data); };
  _rec.onstop=async ()=>{
    try{ stream.getTracks().forEach(t=>t.stop()); }catch(_){}
    const type=(_rec&&_rec.mimeType)||pick||'audio/webm', long=Date.now()-_recT0;
    const blob=new Blob(_recChunks,{type:type.split(';')[0]});
    _rec=null; _recShow(false); _chatSync();
    if(_recDiscard){ _recDiscard=false; return; }
    if(long<700||blob.size<800) return;   // случайное касание — не отправляем пустышку
    await _uploadSend(blob,'audio');
  };
  _rec.start(); _recT0=Date.now(); _recShow(true); _chatSync();
}

async function sendMsg(){
  const link=window._link||{}; if(!link.code) return;
  const ta=$id('chatText'); const text=(ta.value||'').trim();
  const err=$id('chaterr'); err.classList.remove('show');
  if(!text) return;
  const btn=$id('chatSend');
  btn.disabled=true;
  try{
    const r=await fetch(WORKER+'/expert/message',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({code:link.code,text})});
    const d=await r.json();
    if(d&&d.error==='review_closed'){ window._review=Object.assign({},window._review,{status:'closed'}); _rvMarkClosed(); _renderChat(); btn.disabled=false; return; }
    if(!r.ok||!d.ok) throw 0;
    ta.value=''; _chatSync();
    _chatMsgs.push({dir:'in',date:new Date().toISOString().slice(0,10),text});   // сразу на экран, не ждём опроса
    _renderChat();
  }catch(e){
    err.textContent=tr('err_net'); err.classList.add('show');
  }
  btn.disabled=false;
}

async function unlink(){
  const link=window._link||{};
  if(!link.code){return;}
  if(!confirm(tr('unlink_confirm')))return;
  const btn=$id('unlinkBtn');btn.textContent=tr('unlinking');
  try{
    await fetch(WORKER+'/specialist/unlink',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:link.code})});
  }catch(e){/* всё равно очищаем локально */}
  try{localStorage.removeItem(LINK_KEY);}catch(e){}
  // вернуть к форме
  $id('done').style.display='none';
  $id('form').style.display='block';
  $id('connectBtn').disabled=false;
  $id('connectBtn').textContent=tr('connect');
  ['code','email','name'].forEach(id=>$id(id).value='');
  $id('consent').checked=false;
  specName='';$id('specfound').style.display='none';
  renderConsent();
  alert(tr('unlinked'));
}

// ── витрина наставников (public=1) ──
// Локализация специальности (как в кабинете); фолбэк — сырое значение.
const SPEC_LBL={
  multidisciplinary:{ru:"Мультидисциплинарный специалист",uk:"Мультидисциплінарний спеціаліст",en:"Multidisciplinary specialist",es:"Especialista multidisciplinar",de:"Multidisziplinäre Fachkraft",pt:"Especialista multidisciplinar",fr:"Spécialiste pluridisciplinaire",pl:"Specjalista multidyscyplinarny",it:"Specialista multidisciplinare",he:"מומחית רב־תחומית",ja:"多分野専門家",ko:"다학제 전문가"},
  nutritionist:{ru:"Нутрициолог",uk:"Нутриціолог",en:"Nutritionist",es:"Nutricionista",de:"Ernährungsberater",pt:"Nutricionista",fr:"Nutritionniste",pl:"Dietetyk",it:"Nutrizionista",he:"תזונאי",ja:"栄養士",ko:"영양사"},
  gynecologist:{ru:"Гинеколог",uk:"Гінеколог",en:"Gynecologist",es:"Ginecólogo",de:"Gynäkologe",pt:"Ginecologista",fr:"Gynécologue",pl:"Ginekolog",it:"Ginecologo",he:"גינקולוג",ja:"婦人科医",ko:"산부인과 의사"},
  endocrinologist:{ru:"Эндокринолог",uk:"Ендокринолог",en:"Endocrinologist",es:"Endocrinólogo",de:"Endokrinologe",pt:"Endocrinologista",fr:"Endocrinologue",pl:"Endokrynolog",it:"Endocrinologo",he:"אנדוקרינולוג",ja:"内分泌科医",ko:"내분비내과 의사"}
};
function specLabel(sp){ const m=SPEC_LBL[sp]; return m ? (m[lang]||m.en) : (sp||''); }
// Направления (фильтр каталога) + UI-строки каталога
const CAT_LBL={
  nutrition:{ru:"Нутрициология",uk:"Нутриціологія",en:"Nutrition",es:"Nutrición",de:"Ernährung",pt:"Nutrição",fr:"Nutrition",pl:"Dietetyka",it:"Nutrizione",he:"תזונה",ja:"栄養",ko:"영양"},
  psychology:{ru:"Психология",uk:"Психологія",en:"Psychology",es:"Psicología",de:"Psychologie",pt:"Psicologia",fr:"Psychologie",pl:"Psychologia",it:"Psicologia",he:"פסיכולוגיה",ja:"心理学",ko:"심리학"},
  fitness:{ru:"Фитнес",uk:"Фітнес",en:"Fitness",es:"Fitness",de:"Fitness",pt:"Fitness",fr:"Fitness",pl:"Fitness",it:"Fitness",he:"כושר",ja:"フィットネス",ko:"피트니스"},
  medical:{ru:"Медицина",uk:"Медицина",en:"Medical",es:"Medicina",de:"Medizin",pt:"Medicina",fr:"Médecine",pl:"Medycyna",it:"Medicina",he:"רפואה",ja:"医療",ko:"의료"}
};
const CAT_UI={
  title:{ru:"Найти специалиста",uk:"Знайти спеціаліста",en:"Find a specialist",es:"Encontrar un especialista",de:"Spezialisten finden",pt:"Encontrar um especialista",fr:"Trouver un spécialiste",pl:"Znajdź specjalistę",it:"Trova uno specialista",he:"מצאו מומחה",ja:"専門家を探す",ko:"전문가 찾기"},
  sub:{ru:"Выберите специалиста, который подходит именно вам",uk:"Оберіть спеціаліста, який підходить саме вам",en:"Choose the specialist who's right for you",es:"Elige el especialista ideal para ti",de:"Wähle den passenden Spezialisten",pt:"Escolha o especialista ideal para você",fr:"Choisissez le spécialiste qui vous convient",pl:"Wybierz specjalistę dla siebie",it:"Scegli lo specialista giusto per te",he:"בחרו את המומחה המתאים לכם",ja:"あなたに合う専門家を選んでください",ko:"당신에게 맞는 전문가를 선택하세요"},
  seeall:{ru:"Смотреть всех",uk:"Дивитися всіх",en:"See all",es:"Ver todos",de:"Alle ansehen",pt:"Ver todos",fr:"Voir tout",pl:"Zobacz wszystkich",it:"Vedi tutti",he:"לראות הכל",ja:"すべて見る",ko:"전체 보기"},
  back:{ru:"← Назад",uk:"← Назад",en:"← Back",es:"← Atrás",de:"← Zurück",pt:"← Voltar",fr:"← Retour",pl:"← Wstecz",it:"← Indietro",he:"→ חזרה",ja:"← 戻る",ko:"← 뒤로"},
  all:{ru:"Все направления",uk:"Всі напрямки",en:"All fields",es:"Todas las áreas",de:"Alle Fachgebiete",pt:"Todas as áreas",fr:"Tous les domaines",pl:"Wszystkie dziedziny",it:"Tutti gli ambiti",he:"כל התחומים",ja:"すべての分野",ko:"모든 분야"},
  langAll:{ru:"Все языки",uk:"Всі мови",en:"All languages",es:"Todos los idiomas",de:"Alle Sprachen",pt:"Todos os idiomas",fr:"Toutes les langues",pl:"Wszystkie języki",it:"Tutte le lingue",he:"כל השפות",ja:"すべての言語",ko:"모든 언어"},
  empty:{ru:"Пока никого нет",uk:"Поки нікого немає",en:"No specialists yet",es:"Aún no hay especialistas",de:"Noch keine Spezialisten",pt:"Ainda não há especialistas",fr:"Aucun spécialiste pour l'instant",pl:"Brak specjalistów",it:"Ancora nessuno specialista",he:"אין עדיין מומחים",ja:"まだ専門家がいません",ko:"아직 전문가가 없습니다"},
  indep:{ru:'Специалисты на витрине — независимые подрядчики, а не сотрудники VIA·L. Платформа предоставляет программу и каталог: она не участвует в сопровождении, не гарантирует результат и не отвечает за действия специалистов.',uk:'Спеціалісти на вітрині — незалежні підрядники, а не працівники VIA·L. Платформа надає програму й каталог: вона не бере участі в супроводі, не гарантує результат і не відповідає за дії спеціалістів.',en:"The specialists listed here are independent contractors, not VIA·L employees. The platform provides the software and the catalogue: it takes no part in the guidance, guarantees no outcome and is not responsible for the specialists' actions.",es:'Los especialistas del catálogo son contratistas independientes, no empleados de VIA·L. La plataforma proporciona el software y el catálogo: no participa en el acompañamiento, no garantiza resultados ni responde por las actuaciones de los especialistas.',de:'Die gelisteten Spezialisten sind unabhängige Auftragnehmer und keine Mitarbeiter von VIA·L. Die Plattform stellt Software und Katalog bereit: Sie ist an der Begleitung nicht beteiligt, garantiert kein Ergebnis und haftet nicht für das Handeln der Spezialisten.',pt:'Os especialistas do catálogo são prestadores independentes, não funcionários da VIA·L. A plataforma fornece o software e o catálogo: não participa do acompanhamento, não garante resultados nem responde pelos atos dos especialistas.',fr:"Les spécialistes référencés sont des prestataires indépendants et non des employés de VIA·L. La plateforme fournit le logiciel et le catalogue : elle ne participe pas au suivi, ne garantit aucun résultat et n'est pas responsable des actes des spécialistes.",pl:'Specjaliści w katalogu są niezależnymi wykonawcami, a nie pracownikami VIA·L. Platforma udostępnia oprogramowanie i katalog: nie uczestniczy w opiece, nie gwarantuje wyniku i nie odpowiada za działania specjalistów.',it:'Gli specialisti in vetrina sono professionisti indipendenti, non dipendenti di VIA·L. La piattaforma fornisce il software e il catalogo: non partecipa al percorso, non garantisce risultati e non risponde delle azioni degli specialisti.',he:'המומחים ברשימה הם קבלנים עצמאיים ואינם עובדי VIA·L. הפלטפורמה מספקת את התוכנה ואת הקטלוג: היא אינה שותפה לליווי, אינה מתחייבת לתוצאה ואינה אחראית למעשי המומחים.',ja:'掲載されている専門家は独立した事業者であり、VIA·Lの従業員ではありません。プラットフォームはソフトウェアとカタログを提供するのみで、サポートには関与せず、結果を保証せず、専門家の行為について責任を負いません。',ko:'목록의 전문가는 독립 계약자이며 VIA·L 직원이 아닙니다. 플랫폼은 소프트웨어와 목록을 제공할 뿐 케어에 관여하지 않으며 결과를 보장하지 않고 전문가의 행위에 책임을 지지 않습니다.'},
  quizPromptT:{ru:"Не знаете, кого выбрать?",uk:"Не знаєте, кого обрати?",en:"Not sure who to choose?",es:"¿No sabes a quién elegir?",de:"Unsicher, wen wählen?",pt:"Não sabe quem escolher?",fr:"Vous ne savez pas qui choisir ?",pl:"Nie wiesz, kogo wybrać?",it:"Non sai chi scegliere?",he:"לא בטוחים את מי לבחור?",ja:"誰を選べばいいか迷っていますか？",ko:"누구를 선택할지 모르겠나요?"},
  quizPromptS:{ru:"Пройдите короткий опрос, и мы подберём специалиста под ваш запрос.",uk:"Пройдіть коротке опитування, і ми підберемо спеціаліста під ваш запит.",en:"Take a short quiz and we'll match a specialist to your needs.",es:"Haz un breve cuestionario y te recomendaremos un especialista.",de:"Mach ein kurzes Quiz und wir finden den passenden Spezialisten.",pt:"Faça um breve questionário e indicaremos um especialista.",fr:"Répondez à un court questionnaire et nous vous proposerons un spécialiste.",pl:"Wypełnij krótką ankietę, a dobierzemy specjalistę.",it:"Fai un breve quiz e ti proporremo uno specialista.",he:"ענו על שאלון קצר ונתאים לכם מומחה.",ja:"簡単なアンケートに答えると、専門家をご提案します。",ko:"간단한 설문에 답하면 전문가를 추천해 드립니다."},
  quizBtn:{ru:"Пройти опрос",uk:"Пройти опитування",en:"Take the quiz",es:"Hacer el cuestionario",de:"Quiz starten",pt:"Fazer o questionário",fr:"Répondre au questionnaire",pl:"Wypełnij ankietę",it:"Fai il quiz",he:"למילוי השאלון",ja:"アンケートに答える",ko:"설문 시작"},
  quizTitle:{ru:"Подбор специалиста",uk:"Підбір спеціаліста",en:"Find your match",es:"Encuentra tu especialista",de:"Passenden Spezialisten finden",pt:"Encontre seu especialista",fr:"Trouvez votre spécialiste",pl:"Dobór specjalisty",it:"Trova il tuo specialista",he:"מציאת ההתאמה",ja:"専門家マッチング",ko:"전문가 매칭"},
  quizQ1:{ru:"С чем вам нужна помощь?",uk:"З чим вам потрібна допомога?",en:"What do you need help with?",es:"¿En qué necesitas ayuda?",de:"Wobei brauchst du Hilfe?",pt:"Com o que precisa de ajuda?",fr:"En quoi avez-vous besoin d'aide ?",pl:"W czym potrzebujesz pomocy?",it:"In cosa hai bisogno di aiuto?",he:"במה תרצו עזרה?",ja:"何についてサポートが必要ですか？",ko:"어떤 도움이 필요하신가요?"},
  quizQ2:{ru:"Язык общения",uk:"Мова спілкування",en:"Preferred language",es:"Idioma preferido",de:"Bevorzugte Sprache",pt:"Idioma preferido",fr:"Langue préférée",pl:"Preferowany język",it:"Lingua preferita",he:"שפת התקשורת",ja:"希望する言語",ko:"선호 언어"},
  quizSubmit:{ru:"Подобрать специалиста",uk:"Підібрати спеціаліста",en:"Find specialists",es:"Buscar especialistas",de:"Spezialisten finden",pt:"Buscar especialistas",fr:"Trouver des spécialistes",pl:"Znajdź specjalistów",it:"Trova specialisti",he:"מצאו מומחים",ja:"専門家を探す",ko:"전문가 찾기"},
  matched:{ru:"✨ Подобрано под ваш запрос",uk:"✨ Підібрано під ваш запит",en:"✨ Matched to your needs",es:"✨ Según tu perfil",de:"✨ Passend zu dir",pt:"✨ De acordo com você",fr:"✨ Selon votre profil",pl:"✨ Dopasowane do Ciebie",it:"✨ In base alle tue esigenze",he:"✨ מותאם לצרכים שלכם",ja:"✨ あなたに合わせて",ko:"✨ 당신에게 맞춤"},
  langAny:{ru:"Любой язык",uk:"Будь-яка мова",en:"Any language",es:"Cualquier idioma",de:"Beliebige Sprache",pt:"Qualquer idioma",fr:"Toutes les langues",pl:"Dowolny język",it:"Qualsiasi lingua",he:"כל שפה",ja:"指定なし",ko:"모든 언어"}
};
const QUIZ_NEEDS=[
  {cat:'nutrition',lbl:{ru:"Питание, вес и метаболизм",uk:"Харчування, вага та метаболізм",en:"Nutrition, weight & metabolism",es:"Nutrición, peso y metabolismo",de:"Ernährung, Gewicht & Stoffwechsel",pt:"Nutrição, peso e metabolismo",fr:"Nutrition, poids et métabolisme",pl:"Odżywianie, waga i metabolizm",it:"Nutrizione, peso e metabolismo",he:"תזונה, משקל ומטבוליזם",ja:"栄養・体重・代謝",ko:"영양, 체중, 대사"}},
  {cat:'psychology',lbl:{ru:"Эмоции, стресс и тревога",uk:"Емоції, стрес і тривога",en:"Emotions, stress & anxiety",es:"Emociones, estrés y ansiedad",de:"Emotionen, Stress & Angst",pt:"Emoções, estresse e ansiedade",fr:"Émotions, stress et anxiété",pl:"Emocje, stres i lęk",it:"Emozioni, stress e ansia",he:"רגשות, לחץ וחרדה",ja:"感情・ストレス・不安",ko:"감정, 스트레스, 불안"}},
  {cat:'fitness',lbl:{ru:"Форма и тренировки",uk:"Форма і тренування",en:"Fitness & training",es:"Forma física y entrenamiento",de:"Fitness & Training",pt:"Forma física e treino",fr:"Forme et entraînement",pl:"Forma i treningi",it:"Forma e allenamento",he:"כושר ואימונים",ja:"体づくり・トレーニング",ko:"체형과 운동"}},
  {cat:'medical',lbl:{ru:"Гормоны и здоровье",uk:"Гормони і здоров'я",en:"Hormones & health",es:"Hormonas y salud",de:"Hormone & Gesundheit",pt:"Hormônios e saúde",fr:"Hormones et santé",pl:"Hormony i zdrowie",it:"Ormoni e salute",he:"הורמונים ובריאות",ja:"ホルモン・健康",ko:"호르몬과 건강"}},
  {cat:'all',lbl:{ru:"Пока не знаю",uk:"Поки не знаю",en:"Not sure yet",es:"Aún no lo sé",de:"Noch unsicher",pt:"Ainda não sei",fr:"Je ne sais pas encore",pl:"Jeszcze nie wiem",it:"Non lo so ancora",he:"עוד לא יודע/ת",ja:"まだわからない",ko:"아직 모르겠어요"}}
];
function catL(k){ const m=CAT_UI[k]; return m?(m[lang]||m.en):k; }
function catLabel(c){ const m=CAT_LBL[c]; return m?(m[lang]||m.en):(c||''); }

let _showcaseEmpty = true;
let _showcaseList = null;   // кэш списка → перерисовка при смене языка без повторного запроса
let _catFilter='all', _catLang='all', _chosenIdx=null, _catPrefer=null;   // _catPrefer — специальности первыми («Подготовка к визиту», 2026-11-07)   // выбранный из каталога → показ в нижнем блоке
function updateShowcaseFallback(){
  const fb = $id('bookIntro');
  if(fb) fb.style.display = (_showcaseEmpty && (lang==='ru'||lang==='uk')) ? 'flex' : 'none';
}
async function loadShowcase(){
  try{
    const r = await fetch(WORKER+'/specialists/public?lang='+encodeURIComponent(lang));   // bio переводит сервер под этот язык
    const d = await r.json();
    _showcaseList = (d && d.ok && Array.isArray(d.specialists)) ? d.specialists : [];
    try{ localStorage.setItem('vial_showcase_cache', JSON.stringify({lang:lang, list:_showcaseList})); }catch(e){}
  }catch(e){ if(!_showcaseList) _showcaseList = []; }
  renderShowcase();
  if(_catalogOpen()) renderCatalog();   // каталог открыт — свежий список сразу в нём
}
// Пришли из «Подготовки к визиту» (doctor-visit.js): сразу каталог, нужные специальности первыми.
// Пустая витрина — остаёмся на главном экране вкладки (там знакомство с основателем).
function _applyWant(){
  if(!WANT.catalog) return;
  const go=()=>{ if(!WANT.catalog || !(_showcaseList&&_showcaseList.length)) return;
    WANT.catalog=0; _catFilter='all'; _catLang='all'; openCatalog(); _catPrefer=WANT.prefer||null; renderCatalog();
    const note=$id('catMatchNote'); if(note){ note.textContent=catL('matched'); note.style.display='block'; } };
  if(_showcaseList && _showcaseList.length) go(); else loadShowcase().then(go, function(){});
}
// Общая карточка специалиста (teaser + каталог). В каталоге карточка кликабельна → выбор в нижний блок.
function specCard(s, idx, inCatalog){
  const langs=(s.langs||'').split(',').map(x=>x.trim().toUpperCase()).filter(Boolean).join(' · ');
  const photo = s.photo ? `<img class="sc-photo" src="${esc(s.photo)}" alt="" loading="lazy" onclick="event.stopPropagation();vialSp._photoZoom(this.src)">`
    : `<div class="sc-photo-ph">${esc((s.name||'?').trim().charAt(0).toUpperCase())}</div>`;
  const cal = s.cal_url?esc(s.cal_url):'';
  const _bs='display:flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;margin-top:12px;font-size:var(--fs-body);padding:10px 12px;';
  // Две двери к специалисту: знакомство (15 мин) и сразу ведение — не всем нужен созвон.
  // Оплата уходит на чекаут САМОГО специалиста: платёжных данных мы не собираем и не храним,
  // ссылка в карточке нигде не показана текстом — только как адрес кнопки.
  const btnBook = cal ? `<a class="btn" href="${cal}" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="${_bs}"><span>${esc(tr('nocode_book'))}</span></a>` : '';
  // Единственная дверь к специалисту — бесплатное 15-минутное знакомство. Кнопка оплаты ведения
  // удалена совсем (решение владельца 2026-08-25): VIA-L идёт в App Store, а платный канал мимо
  // Apple IAP там запрещён (Guideline 3.1.1). Дальше о деньгах человек договаривается со
  // специалистом на знакомстве — платформа в расчёте не участвует.
  const btn = btnBook + (cal ? `<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:8px;text-align:center;">${esc(tr('start_after_intro'))}</div>` : '');
  // Оговорка об ответственности — рядом с кнопкой оплаты, а не в подвале: человек должен
  // прочитать это ДО того, как заплатит, иначе она не выполняет своей функции.
  // Галочка акцепта — НАД кнопкой оплаты: условия принимаются до платежа, а не после.
  // A4: бейдж проверки — рядом с именем, чтобы читался сразу, а не после прокрутки.
  const badge = s.verified_at
    ? `<div style="display:inline-flex;align-items:center;gap:5px;font-size:var(--fs-cap);color:#4ECCA3;border:1px solid rgba(78,204,163,.35);border-radius:999px;padding:2px 8px;margin-top:4px;">✓ ${esc(tr('ver_badge'))} · ${esc((function(d){ try{ var x=new Date(d); if(isNaN(x)) return d; return x.toLocaleDateString({ru:'ru-RU',uk:'uk-UA',en:'en-GB',es:'es-ES',de:'de-DE',pt:'pt-BR',fr:'fr-FR',pl:'pl-PL',it:'it-IT',he:'he-IL',ja:'ja-JP',ko:'ko-KR'}[lang]||'en-GB',{month:'long',year:'numeric'}); }catch(e){ return d; } })(s.verified_at))}</div>`
    : '';
  // E1: страна специалиста определяет применимое право в его договоре с клиентом,
  // поэтому она стоит в карточке рядом с проверкой, а не прячется в тексте оферты.
  // A6: подробности по второму клику — карточка остаётся компактной, но данные доступны.
  const rows = [
    s.education  ? [tr('ver_edu'),  esc(s.education)] : null,
    s.reg_number ? [tr('ver_reg'),  esc(s.reg_number) + ' <span style="color:var(--t3);">— ' + esc(tr('ver_check')) + '</span>'] : null,
    s.city       ? [tr('ver_city'), esc(s.city)] : null,
    s.insurance  ? [tr('ver_ins'), esc(tr('ver_ins_yes'))] : null,
    s.country    ? [tr('ver_juris'), esc(_countryName(s.country)) + (s.legal_form ? ' · ' + esc(s.legal_form) : '')
                    + '<div style="color:var(--t3);font-size:var(--fs-cap);line-height:1.45;margin-top:2px;">' + esc(tr('ver_law')) + '</div>'] : null,
    (s.website && !_isUS() && _isWebSite()) ? [tr('ver_site'), '<a href="' + esc(s.website) + '" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:var(--gold-txt);">' + esc(s.website.replace(/^https?:\/\//,'')) + '</a>'] : null,
  ].filter(Boolean);
  const more = rows.length ? (
      '<button id="specMoreBtn_' + (s.id||0) + '" onclick="event.stopPropagation();vialSp._toggleSpecMore(' + (s.id||0) + ')" '
    + 'style="background:none;border:none;color:var(--gold-txt);font-size:var(--fs-cap);padding:6px 0 0;cursor:pointer;">' + esc(tr('ver_more')) + ' ▾</button>'
    + '<div id="specMore_' + (s.id||0) + '" style="display:none;margin-top:6px;border-top:1px solid rgba(255,255,255,.07);padding-top:8px;">'
    + rows.map(r=>'<div style="font-size:var(--fs-cap);color:var(--t2);line-height:1.5;margin-bottom:4px;"><span style="color:var(--t3);">' + esc(r[0]) + ':</span> ' + r[1] + '</div>').join('')
    + '</div>') : '';
  const resp = '<div style="font-size:var(--fs-cap);color:var(--t3);line-height:1.5;margin-top:10px;border-top:1px solid rgba(255,255,255,.07);padding-top:8px;">'
    + esc(tr('resp_who').replace('{name}', s.name||'')) + ' ' + esc(tr('resp_pay')) + '</div>';
  const clickAttr = inCatalog ? ` onclick="vialSp._pickSpecialist(${idx})" style="cursor:pointer;"` : '';
  return `<div class="speccard"${clickAttr}>
    <div style="display:flex;gap:14px;align-items:flex-start;">
      ${photo}
      <div style="flex:1;min-width:0;padding-top:4px;">
        <div style="font-weight:600;color:var(--t1);font-size:var(--fs-title);line-height:1.25;">${esc(s.name||'')}</div>
        ${s.specialty?`<div style="font-size:var(--fs-body);color:var(--gold-txt);margin-top:4px;">${esc(specLabel(s.specialty))}</div>`:''}
        ${langs?`<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:6px;">${langs}</div>`:''}
      </div>
    </div>
    ${badge}
    ${s.bio?`<div style="font-size:var(--fs-body);color:var(--t2);margin-top:8px;line-height:1.5;">${esc(s.bio)}</div>`:''}
    ${more}
    ${btn}
    ${resp}
  </div>`;
}
// Фото специалиста целиком — поверх страницы (вне shadow DOM), закрытие по нажатию в любом месте.
// ── Лист «Персональные рекомендации» (2026-12-18) ──
// Специалист собирает его в кабинете (cabinet/index.html, вкладка «Рекомендации»); здесь — тот же вид, что
// у PDF из кабинета: CSS и разметка ниже — копия RC_SHEET_CSS / rcSheetHtml оттуда, менять в обоих местах.
// Свой теневой DOM у окна: стили приложения (.card, !important) внутрь не протекают.
const _RC_T={
  open:{ru:"Открыть",uk:"Відкрити",en:"Open",es:"Abrir",de:"Öffnen",pt:"Abrir",fr:"Ouvrir",pl:"Otwórz",it:"Apri",he:"פתיחה",ja:"開く",ko:"열기"},
  items:{ru:"пунктов",uk:"пунктів",en:"items",es:"puntos",de:"Punkte",pt:"pontos",fr:"points",pl:"punktów",it:"punti",he:"סעיפים",ja:"項目",ko:"항목"},
  close:{ru:"Закрыть",uk:"Закрити",en:"Close",es:"Cerrar",de:"Schließen",pt:"Fechar",fr:"Fermer",pl:"Zamknij",it:"Chiudi",he:"סגירה",ja:"閉じる",ko:"닫기"}
};
function _rcT(k){ const e=_RC_T[k]||{}; return e[lang]||e.en||k; }
const _RC_LOC={ru:'ru-RU',uk:'uk-UA',en:'en-US',es:'es-ES',de:'de-DE',pt:'pt-BR',fr:'fr-FR',pl:'pl-PL',it:'it-IT',he:'he-IL',ja:'ja-JP',ko:'ko-KR'};
const _RC_CSS = `*{box-sizing:border-box}
.rcs{font-family:-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#222;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.rcs .hd{background:#234E4B;color:#fff;padding:34px 44px 28px;display:flex;justify-content:space-between;align-items:flex-start;gap:20px;border-bottom:6px solid #C4963C}
.rcs .logo{font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:44px;line-height:1;white-space:nowrap}
.rcs .logo small{display:block;font-family:Arial,sans-serif;font-weight:400;font-size:12px;letter-spacing:6px;color:#C4963C;margin-top:12px}
.rcs .ttl{text-align:end;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25}
.rcs .tag{font-family:Arial,sans-serif;font-size:12px;color:#C4963C;margin-top:14px}
.rcs main{padding:22px 44px 6px}
.rcs .cl{font-size:12px;color:#C4963C;letter-spacing:.5px;text-transform:uppercase}
.rcs .nm{font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:30px;color:#234E4B;margin:2px 0 2px}
.rcs .dt{font-size:12px;color:#7d8784}
.rcs h2{font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:700;color:#234E4B;margin:22px 0 8px;padding-bottom:4px;border-bottom:1.5px solid #C4963C;break-after:avoid;page-break-after:avoid}
.rcs .it{display:flex;gap:14px;align-items:flex-start;background:#E6EEEB;border-inline-start:3px solid #C4963C;padding:14px 18px 14px 14px;margin-bottom:6px;break-inside:avoid;page-break-inside:avoid;font-size:14.5px;line-height:1.55}
.rcs .no{flex:0 0 30px;height:30px;border-radius:50%;background:#234E4B;color:#fff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;margin-top:1px}
.rcs .tx{white-space:pre-line;min-width:0;overflow-wrap:anywhere}
.rcs .nt{color:#7d8784;margin-top:2px}
.rcs .ft{border-top:1px solid #C4963C;margin:26px 44px 0;padding:8px 0 22px;font-size:11.5px;color:#6b7572}
.rcs .ft .d{font-size:10.5px;margin-top:4px}
@media (max-width:600px){.rcs .hd{padding:22px 18px 18px}.rcs .logo{font-size:32px}.rcs .logo small{font-size:10px;letter-spacing:4px}.rcs .ttl{font-size:18px}.rcs main{padding:16px 14px 4px}.rcs .nm{font-size:24px}.rcs .it{padding:12px 12px 12px 10px;gap:10px;font-size:15px}.rcs .no{flex-basis:26px;height:26px;font-size:13px}.rcs .ft{margin:20px 14px 0}}`;
function _rcFmt(s){ return esc(s||'').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>'); }
function _rcSheetHtml(p){
  const L=p.L||{}; let n=0;
  let dt=p.date||''; try{ dt=new Date(p.date+'T12:00:00').toLocaleDateString(_RC_LOC[p.lang]||'en-US',{day:'numeric',month:'long',year:'numeric'}); }catch(e){}
  const body=(p.sections||[]).map(s=>'<h2>'+esc(s.title||'')+'</h2>'+(s.items||[]).map(it=>{ n++; return '<div class="it"><span class="no">'+n+'</span><div class="tx">'+(it.h?'<b>'+_rcFmt(it.h)+'</b> ':'')+_rcFmt(it.t)+(it.n?'<div class="nt">'+_rcFmt(it.n)+'</div>':'')+'</div></div>'; }).join('')).join('');
  const foot=[p.spec,'VIA-L Longevity','via-l.com'].filter(Boolean).map(x=>esc(x)).join(' · ');
  return '<div class="rcs" dir="'+(p.lang==='he'?'rtl':'ltr')+'"><div class="hd"><div class="logo">VIA–L<small>LONGEVITY</small></div><div class="ttl">'+esc(L.title||'')+'<div class="tag">'+esc(L.tag||'')+'</div></div></div>'
    +'<main>'+(p.client?'<div class="cl">'+esc(L.client||'')+'</div><div class="nm">'+esc(p.client)+'</div>':'')+'<div class="dt">'+esc(dt)+'</div>'+body+'</main>'
    +'<div class="ft">'+foot+'<div class="d">'+esc(L.disc||'')+'</div></div></div>';
}
function _openRecs(i){
  const m=_chatMsgs[i]; if(!m||!m.recs) return;
  const o=document.createElement('div');
  o.setAttribute('style','position:fixed;inset:0;z-index:2147483000;background:#fff;');
  const sh=o.attachShadow({mode:'open'});
  sh.innerHTML='<style>'+_RC_CSS+'.wrap{position:absolute;inset:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-bottom:env(safe-area-inset-bottom,0px)}'
    +'.x{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));inset-inline-end:12px;z-index:2;background:rgba(20,40,38,.85);color:#fff;border:1px solid rgba(196,150,60,.6);border-radius:20px;padding:8px 16px;font-size:15px;font-family:inherit;cursor:pointer}'
    +'.rcs .hd{padding-top:calc(54px + env(safe-area-inset-top,0px))}</style>'
    +'<button type="button" class="x">'+esc(_rcT('close'))+' ×</button><div class="wrap">'+_rcSheetHtml(m.recs)+'</div>';
  sh.querySelector('.x').onclick=function(){ o.remove(); };
  document.body.appendChild(o);
}
function _photoZoom(src){
  if(!src) return;
  const o=document.createElement('div');
  o.setAttribute('style','position:fixed;inset:0;z-index:2147483000;background:rgba(8,10,14,.94);display:flex;align-items:center;justify-content:center;padding:calc(20px + env(safe-area-inset-top,0px)) 16px calc(20px + env(safe-area-inset-bottom,0px));box-sizing:border-box;cursor:zoom-out;');
  o.innerHTML='<img alt="" style="max-width:100%;max-height:100%;border-radius:16px;object-fit:contain;box-shadow:0 10px 40px rgba(0,0,0,.6);">'
    +'<button type="button" aria-label="close" style="position:absolute;top:calc(14px + env(safe-area-inset-top,0px));right:14px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(226,185,90,.5);background:rgba(20,24,32,.8);color:#E2B95A;font-size:22px;line-height:1;cursor:pointer;">×</button>';
  o.querySelector('img').src=src;
  o.onclick=function(){ o.remove(); };
  document.body.appendChild(o);
}
function _pickSpecialist(i){
  _chosenIdx=i; closeCatalog(); renderShowcase();
  try{ $id('showcase').scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){}
}
function _carScroll(dir){ const tr=$id('carTrack'); if(!tr)return; tr.scrollBy({left:dir*tr.clientWidth*0.85, behavior:'smooth'}); }
// Teaser на экране входа: заголовок + «Смотреть всех» + 1 карточка
function renderShowcase(){
  const box = $id('showcase'); if(!box) return;
  const list = _showcaseList || [];
  _showcaseEmpty = list.length === 0;
  if(_showcaseEmpty){ box.innerHTML=''; updateShowcaseFallback(); return; }
  const header = `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px;">
      <div style="font-weight:600;color:var(--t1);">${esc(catL('title'))}</div>
    </div>`;
  const slides = list.map(s=>`<div class="car-slide">${specCard(s)}</div>`).join('');
  const arrows = list.length>1
    ? `<button type="button" class="car-arrow car-prev" onclick="vialSp._carScroll(-1)" aria-label="prev">‹</button><button type="button" class="car-arrow car-next" onclick="vialSp._carScroll(1)" aria-label="next">›</button>` : '';
  // Вход в витрину (каталог с подбором) — отдельной кнопкой под карточкой: в строке заголовка не помещался и рвал его на две строки,
  // а без него терялось, куда нажимать (владелец 2026-10-28).
  const seeAll = `<button type="button" class="seeall seeall-btn" onclick="vialSp.openCatalog()">${esc(catL('seeall'))} (${list.length}) →</button>`;
  box.innerHTML = header + `<div class="car-wrap"><div class="car-track" id="carTrack">${slides}</div>${arrows}</div>` + seeAll;
  updateShowcaseFallback();
  // подскролл к выбранному из каталога
  if(_chosenIdx!=null){ const tr=$id('carTrack'); const sl=tr&&tr.children[_chosenIdx]; if(sl){ try{ sl.scrollIntoView({inline:'center',block:'nearest'}); }catch(e){} } }
}
// ── Каталог ──
function _catCats(){ const set=new Set(); (_showcaseList||[]).forEach(s=>{ if(s.category)set.add(s.category); }); return [...set]; }
function _catLangs(){ const set=new Set(); (_showcaseList||[]).forEach(s=>(s.langs||'').split(',').forEach(l=>{l=l.trim().toLowerCase(); if(l)set.add(l);})); return [...set]; }
function buildCatChips(){
  const el=$id('catChips'); if(!el)return;
  const cats=['all'].concat(_catCats());
  el.innerHTML=cats.map(c=>`<button type="button" class="cchip${_catFilter===c?' active':''}" onclick="vialSp.setCatFilter('${c}')">${esc(c==='all'?catL('all'):catLabel(c))}</button>`).join('');
}
function setCatFilter(c){ _catFilter=c; _hideMatchNote(); buildCatChips(); renderCatalog(); }
const ALL12=['uk','ru','en','es','de','pt','fr','pl','it','he','ja','ko'];   // все 12 языков платформы
function _langOptions(sel){ return `<option value="all">${esc(catL(sel==='quiz'?'langAny':'langAll'))}</option>`+ALL12.map(l=>`<option value="${l}">${esc(LANG_NAMES[l]||l.toUpperCase())}</option>`).join(''); }
function buildCatLangSel(){
  const sel=$id('catLangSel'); if(!sel)return;
  sel.innerHTML=_langOptions('cat');
  sel.value=_catLang;
}
function renderCatalog(){
  const listEl=$id('catList'); if(!listEl)return;
  const sel=$id('catLangSel'); if(sel)_catLang=sel.value;
  const items=(_showcaseList||[]).map((s,i)=>({s,i})).filter(({s})=>{
    if(_catFilter!=='all' && s.category!==_catFilter) return false;
    if(_catLang!=='all'){ const ls=(s.langs||'').toLowerCase().split(',').map(x=>x.trim()); if(!ls.includes(_catLang)) return false; }
    return true;
  });
  if(_catPrefer && _catPrefer.length){   // нужные специальности первыми, внутри — говорящие на языке клиента
    const rk=s=>{ const sp=String(s.specialty||'').toLowerCase(); let i=_catPrefer.findIndex(p=>sp.indexOf(p)>=0); if(i<0)i=99;
      const ls=(s.langs||'').toLowerCase().split(',').map(x=>x.trim()); return i*2+(ls.includes(lang)?0:1); };
    items.sort((a,b)=>rk(a.s)-rk(b.s) || a.i-b.i);
  }
  listEl.innerHTML = items.length ? items.map(({s,i})=>specCard(s,i,true)).join('') : `<div style="text-align:center;color:var(--t3);font-size:var(--fs-body);padding:20px 0;">${esc(catL('empty'))}</div>`;
}
function refreshCatalogTexts(){
  $id('catTitle').textContent=catL('title');
  $id('catSub').textContent=catL('sub');
  var _ci=$id('catIndep'); if(_ci)_ci.textContent=catL('indep');
  $id('catBackBtn').textContent=catL('back');
  refreshQuizTexts();
  buildCatChips(); buildCatLangSel(); renderCatalog();
}
function openCatalog(){
  const card=ROOT.querySelector('.card'); if(card)card.style.display='none';
  $id('catalogView').style.display='block';
  _hideMatchNote();
  refreshCatalogTexts();
  try{ _top(); }catch(e){}
}
function closeCatalog(){
  _catPrefer=null;
  $id('catalogView').style.display='none';
  const card=ROOT.querySelector('.card'); if(card)card.style.display='';
}
function _catalogOpen(){ const cv=$id('catalogView'); return cv && cv.style.display==='block'; }
function _quizOpen(){ const q=$id('quizView'); return q && q.style.display==='block'; }
// ── Опрос-подбор (фаза 2) ──
let _quizNeed='all';
function renderQuizNeeds(){
  const el=$id('quizNeeds'); if(!el)return;
  el.innerHTML=QUIZ_NEEDS.map(n=>`<button type="button" class="cchip${_quizNeed===n.cat?' active':''}" style="text-align:left;padding:11px 14px;font-size:var(--fs-body);" onclick="vialSp._setQuizNeed('${n.cat}')">${esc(n.lbl[lang]||n.lbl.en)}</button>`).join('');
}
function _setQuizNeed(c){ _quizNeed=c; renderQuizNeeds(); }
function refreshQuizTexts(){
  const q=id=>$id(id);
  if(q('quizPromptT'))q('quizPromptT').textContent=catL('quizPromptT');
  if(q('quizPromptS'))q('quizPromptS').textContent=catL('quizPromptS');
  if(q('quizBtn'))q('quizBtn').textContent=catL('quizBtn');
  if(q('quizTitle'))q('quizTitle').textContent=catL('quizTitle');
  if(q('quizQ1'))q('quizQ1').textContent=catL('quizQ1');
  if(q('quizQ2'))q('quizQ2').textContent=catL('quizQ2');
  if(q('quizSubmit'))q('quizSubmit').textContent=catL('quizSubmit');
  if(q('quizBackBtn'))q('quizBackBtn').textContent=catL('back');
  renderQuizNeeds();
  const sel=q('quizLang');
  if(sel){ const cur=sel.value||''; sel.innerHTML=_langOptions('quiz'); sel.value = cur || lang; }
}
function openQuiz(){
  $id('catalogView').style.display='none';
  $id('quizView').style.display='block';
  _quizNeed='all';
  refreshQuizTexts();
  const sel=$id('quizLang'); if(sel){ sel.value=lang; }
  try{ _top(); }catch(e){}
}
function closeQuiz(){
  $id('quizView').style.display='none';
  $id('catalogView').style.display='block';
  try{ _top(); }catch(e){}
}
function submitQuiz(){
  _catFilter=_quizNeed;
  const sel=$id('quizLang'); _catLang = sel?sel.value:'all';
  $id('quizView').style.display='none';
  $id('catalogView').style.display='block';
  buildCatChips(); buildCatLangSel();
  const note=$id('catMatchNote'); if(note){ note.textContent=catL('matched'); note.style.display='block'; }
  renderCatalog();
  try{ _top(); }catch(e){}
}
function _hideMatchNote(){ const n=$id('catMatchNote'); if(n)n.style.display='none'; }
function _catLangChanged(){ _hideMatchNote(); renderCatalog(); }

// ── РАЗОВЫЙ РАЗБОР СО СПЕЦИАЛИСТОМ (docs/SPECIALIST-REVIEW-PLAN.md) ─────────────────────────
// Письменный разбор разовой встроенной покупкой. Порядок: почта и согласие ДО оплаты → покупка в
// сторе → сервер сверяет чек (/review/claim) и подключает к дежурному специалисту → дальше обычная
// связка (LINK_KEY): переписка, данные дня, «Мои приёмы». Между оплатой и ответом сервера может
// оборваться сеть, поэтому оплаченная заявка лежит в REVIEW_PENDING и доводится при следующем
// открытии — платить второй раз человек не должен ни при каком сбое.
const REVIEW_PENDING='vial_review_pending';   // {rc_user, platform, email, name, ts, kind}
// Вид покупки: 'review' — разбор €50; 'plan' — «Рекомендации на 3 месяца» €150 (2026-11-02). Порядок у обоих один.
let _rvProduct=null, _plProduct=null, _rvKind='review', _rvBusy=false;
function _rvProd(kind){ return kind==='plan' ? _plProduct : _rvProduct; }
// uk/ru — рекомендации на онлайн-встрече, остальные языки — письменно (воркер решает так же, по языку покупки)
function _plMeet(){ return lang==='uk'||lang==='ru'; }
// Связка/заказ — рекомендации на 3 месяца (а не разбор)
function _rvIsPlan(){ return !!((window._review&&window._review.kind==='plan') || (window._link&&window._link.plan)); }
function _rvPending(){
  try{
    const p=JSON.parse(localStorage.getItem(REVIEW_PENDING)||'null');
    if(p && Date.now()-(p.ts||0) > 30*86400000){ localStorage.removeItem(REVIEW_PENDING); return null; }   // месяц не оформилась — отпускаем экран
    return p;
  }catch(e){ return null; }
}
// Связка есть и действует. Закрытая (окно вопросов разбора истекло) связкой для покупки не считается:
// человек может купить следующий разбор.
// Имя собеседника в переписке: у связки по коду — имя специалиста, которого человек выбрал сам;
// у разового разбора — «Специалист VIA·L».
function _specDisp(link){ link=link||{}; return link.review ? tr('rv_spec') : (link.name||''); }
function _rvLinked(){ try{ const l=JSON.parse(localStorage.getItem(LINK_KEY)||'null'); return !!(l&&l.code&&!l.closed); }catch(e){ return false; } }
// Сервер сообщил, что разбор закрыт → запоминаем в связке: обмен данными выключен, главный экран
// перестаёт считать человека ведомым и снова может предложить разбор.
function _rvMarkClosed(){
  const r=window._review, link=window._link;
  if(!r||r.status!=='closed'||!link||!link.code||link.closed) return;
  link.closed=true; link.sharing=false; window._link=link;
  try{ localStorage.setItem(LINK_KEY,JSON.stringify(link)); }catch(e){}
  initReview();   // подтянуть цену для кнопки «Новый разбор»
}
function _rvErr(msg){ const el=$id('rvErr'); if(!el) return; el.textContent=msg||''; el.classList.toggle('show',!!msg); }
function _rvTexts(){
  const pp=k=>{ const x=_rvProd(k); return (x&&x.priceString)||''; };
  const tp=$id('rvTeaserPrice'); if(tp) tp.textContent=pp('review');
  const pt=$id('plTeaserPrice'); if(pt) pt.textContent=pp('plan');
  const agk=_rvIsPlan()?'plan':'review';
  const ag=$id('rvAgainBtn'); if(ag) ag.textContent=tr(agk==='plan'?'pl_again':'rv_again').replace('{price}',pp(agk));
  // экран «что входит» — по виду покупки
  const pl=_rvKind==='plan', li=keys=>keys.map(k=>'<li>'+esc(tr(k))+'</li>').join('');
  const h=$id('rvH'); if(h) h.textContent=tr(pl?'pl_t':'rv_t');
  const sb=$id('rvSub'); if(sb) sb.textContent=tr(pl?'pl_s':'rv_s');
  const g=$id('rvGet'); if(g) g.innerHTML=li(pl?['pl_get1','pl_get2','pl_get3','pl_get4','pl_get5','rv_get4']:['rv_get1','rv_get2','rv_get3','rv_get4']);
  const hw=$id('rvHow'); if(hw) hw.innerHTML=li(pl?['rv_how1','pl_how2',_plMeet()?'pl_how3m':'pl_how3w']:['rv_how1','rv_how2','rv_how3']);
  const im=$id('rvImp'); if(im) im.innerHTML=li(pl?[_plMeet()?'pl_imp1m':'rv_imp1','pl_imp4','rv_imp2','rv_imp3']:['rv_imp1','rv_imp2','rv_imp3']);
  const b=$id('rvPayBtn');
  if(b) b.textContent = _rvBusy ? tr('rv_busy') : _rvPending() ? tr('rv_retry') : tr('rv_pay').replace('{price}',pp(_rvKind));
  const bk=$id('rvBackBtn'); if(bk) bk.textContent=tr('back');
}
function _rvDate(iso){
  const d=new Date(iso); if(isNaN(d)) return iso||'';
  const o = String(iso).length>10 ? {day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'} : {day:'numeric',month:'long'};
  try{ return d.toLocaleString(lang,o); }catch(e){ return d.toLocaleString([],o); }
}
// Состояние заказа на экране «подключено»: срок → продление → просрочка с возвратом → выдан.
function _rvState(){
  const box=$id('rvState'); if(!box) return;
  const r=window._review;
  if(!r){ box.style.display='none'; return; }
  const over = r.status==='overdue', done = r.status==='answered', closed = r.status==='closed';
  const ios = (window.iapPlatform&&iapPlatform())==='ios';
  // закрыт: обмен данными выключен на сервере, переключатель больше ничего не делает — убираем его
  const sr=$id('shareRow'); if(sr) sr.style.display=closed?'none':'flex';
  const _pl=_rvIsPlan();
  $id('rvAgainBtn').style.display=(closed&&_rvProd(_pl?'plan':'review'))?'block':'none';
  // Закрыт — человек уже не «подключён»: заголовок и кнопка переписки называют вещи как есть.
  if(closed) $id('doneTitle').textContent=tr(_pl?'pl_t':'rv_t');
  const cbt=ROOT.querySelector('#chatBtn [data-t]'); if(cbt) cbt.textContent=tr(closed?'chat_title':'chat_open');
  let txt = closed ? tr('rv_st_closed')
          : done ? (r.closes_at ? tr(_pl?'pl_st_done':'rv_st_done').replace('{c}',_rvDate(r.closes_at)) : '')
          : over ? tr('rv_st_over')+' '+tr(ios?'rv_refund_ios':'rv_refund_and')
          : tr(r.extended?'rv_st_ext':'rv_st_open').replace('{d}',_rvDate(r.due_at));
  $id('rvStateText').textContent=txt;
  $id('rvRefundBtn').style.display = (over&&ios) ? 'block' : 'none';
  box.classList.toggle('late', over || (!done && !closed && !!r.extended));
  box.style.display = txt ? 'block' : 'none';
}
async function refundReview(){
  const ok = window.iapRefundReview ? await iapRefundReview(_rvIsPlan()?'plan':'review') : false;
  if(!ok){ try{ window.open('https://reportaproblem.apple.com','_blank'); }catch(e){} }
}
function openReview(kind){
  const p0=_rvPending();
  _rvKind = p0 ? (p0.kind==='plan'?'plan':'review') : (kind==='plan'?'plan':'review');   // оплаченная заявка — её вид
  const card=ROOT.querySelector('.card'); if(card)card.style.display='none';
  $id('reviewView').style.display='block';
  // что человек уже ввёл в форме кода — не заставляем набирать второй раз
  const e=$id('rvEmail'), n=$id('rvName'), p=_rvPending();
  const lk=window._link||{};   // после закрытого разбора — та же почта, что в прошлый раз
  if(!e.value) e.value=(p&&p.email)||lk.email||$id('email').value.trim();
  if(!n.value) n.value=(p&&p.name)||$id('name').value.trim();
  if(p) $id('rvConsent').checked=true;   // согласие уже давалось перед оплатой
  _rvErr(''); _rvTexts();
  try{ _top(); }catch(x){}
}
// «Новый разбор» / «Новые рекомендации» после закрытого заказа — того же вида
function openAgain(){ openReview(_rvIsPlan()?'plan':'review'); }
function closeReview(){
  $id('reviewView').style.display='none';
  const card=ROOT.querySelector('.card'); if(card)card.style.display='';
}
async function buyReview(){
  if(_rvBusy) return;
  const email=$id('rvEmail').value.trim();
  const name=$id('rvName').value.trim();
  $id('rvEmail').classList.remove('err'); _rvErr('');
  if(!validEmail(email)){ _rvErr(tr('err_email')); $id('rvEmail').classList.add('err'); return; }
  if(!$id('rvConsent').checked){ _rvErr(tr('err_consent')); return; }
  const btn=$id('rvPayBtn');
  _rvBusy=true; btn.disabled=true; _rvTexts();
  try{
    let p=_rvPending();
    if(!p){
      // Оплата. Заявку сохраняем сразу после успешной покупки и ДО запроса к серверу.
      const res=await iapBuyReview(_rvProd(_rvKind));
      if(!res||!res.ok){ if(!(res&&res.cancelled)) _rvErr(tr('rv_err_pay')); return; }
      p={ rc_user:res.rcUser||'', platform:iapPlatform(), email, name, ts:Date.now(), kind:_rvKind };
    } else { p.email=email; p.name=name; }   // повтор: почту можно было исправить
    if(!p.rc_user) p.rc_user=await iapAppUserId();
    try{ localStorage.setItem(REVIEW_PENDING,JSON.stringify(p)); }catch(e){}
    await _rvClaim(p);
  } finally { _rvBusy=false; btn.disabled=false; _rvTexts(); }
}
// Предъявить оплаченную покупку серверу. true — разбор оформлен и связка сохранена.
async function _rvClaim(p, again){
  let d=null, st=0;
  try{
    const r=await fetch(WORKER+'/review/claim',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({rc_user:p.rc_user,platform:p.platform,email:p.email,name:p.name,lang:lang,consent:true,kind:p.kind==='plan'?'plan':'review'})});
    st=r.status; d=await r.json();
  }catch(e){}
  if(d&&d.ok&&d.code){
    try{ localStorage.removeItem(REVIEW_PENDING); }catch(e){}
    const link={code:d.code,name:'',spec_id:d.specialist_id||null,sharing:true,review:true,email:p.email||''};   // имя не храним: в разборе собеседник — «Специалист VIA·L»
    if(p.kind==='plan') link.plan=true;
    try{ localStorage.setItem(LINK_KEY,JSON.stringify(link)); }catch(e){}
    window._review={status:'open',due_at:d.due_at||'',extended:0,closes_at:d.closes_at||''};
    if(p.kind==='plan') window._review.kind='plan';
    $id('reviewView').style.display='none';
    const card=ROOT.querySelector('.card'); if(card)card.style.display='';
    showDone(link,true);
    try{ _top(); }catch(x){}
    return true;
  }
  // Заявку НЕ снимаем ни при какой ошибке: она появляется только после успешной покупки, и даже ответ
  // «покупки нет» (402) может быть задержкой между стором и RevenueCat — снять заявку значило бы
  // оставить человека без разбора за его же деньги. Сразу после оплаты один раз переспрашиваем.
  if(st===402 && !again && Date.now()-(p.ts||0) < 120000){ await new Promise(r=>setTimeout(r,4000)); return _rvClaim(p,true); }
  _rvErr(tr(d&&d.error==='has_specialist' ? 'rv_err_taken' : 'rv_err_claim'));
  return false;
}
// Показать блок разбора: только в приложении, без связки, вне США (см. _isUS — та же причина, что
// у платного ведения), и только если стор отдал товар. Оплаченная, но не оформленная заявка
// доводится сразу — экран открывается сам с кнопкой «Повторить».
// Диагностика «почему нет блока разбора» — пять касаний по надписи VIA·L над формой. С телефона иначе
// не видно, что ответил стор: блок молча не рисуется и при старой сборке, и при пустом ответе StoreKit.
let _rvTaps=0, _rvWhy='не запускалась';
function _rvDiagTap(){
  if(++_rvTaps < 5) return; _rvTaps=0;
  const el=$id('rvDiag'); if(!el) return;
  let plat=''; try{ plat=(window.iapPlatform&&iapPlatform())||''; }catch(e){}
  el.textContent='review: '+_rvWhy+' · iap='+(!!(window.iapAvailable&&iapAvailable()))+' · '+plat+' · store: '+(window._iapReviewDiag||'—')+' · tz='+(function(){ try{ return Intl.DateTimeFormat().resolvedOptions().timeZone; }catch(e){ return '?'; } })();
  el.style.display='block';
}
let _rvInit=false;
async function initReview(){
  _rvWhy = _rvLinked() ? 'есть связка' : !(window.iapAvailable&&iapAvailable()) ? 'нет моста покупок' : _isUS() ? 'США' : 'запрос товара…';
  if(_rvInit || _rvLinked() || !window.iapAvailable || !iapAvailable() || _isUS()) return;
  _rvInit=true;
  try{
  const p=_rvPending();
  [_rvProduct,_plProduct]=await Promise.all([iapReviewProduct(), iapReviewProduct('plan').catch(()=>null)]);
  if(!_rvProduct && !_plProduct && !p){ _rvWhy='стор не отдал товар'; return; }
  if(_rvLinked()) return;                       // подключились, пока ждали стор
  _rvWhy='блок показан';
  $id('rvTeaser').style.display=_rvProduct?'block':'none';
  $id('plTeaser').style.display=_plProduct?'block':'none';
  _rvTexts(); _rvState();                       // после закрытого разбора — кнопка «Новый разбор» на экране связки
  if(!p && WANT.review){ WANT.review=false; openReview(); }   // пришли по кнопке с главного экрана
  if(!p && WANT.plan){ WANT.plan=false; openReview('plan'); }
  if(p){ openReview(); _rvBusy=true; $id('rvPayBtn').disabled=true; _rvTexts();
         try{ await _rvClaim(p); } finally { _rvBusy=false; $id('rvPayBtn').disabled=false; _rvTexts(); } }
  } finally { _rvInit=false; }
}

// ── init (бывший старт страницы; теперь — из mount()) ──
function _init(){
_bindCode();
// photo-меню Android закрывается касанием мимо него (слушаем внутри блока: снаружи события приходят уже с хостом вместо цели)
ROOT.addEventListener('click',function(e){ const m=$id('photoMenu');
  if(m&&m.classList.contains('show')&&!e.target.closest('#photoMenu')&&!e.target.closest('#chatPhotoBtn')) m.classList.remove('show'); });
setLang((function(){try{if(OPTS.lang)return OPTS.lang;return localStorage.getItem('vial_lang')||'en';}catch(e){return 'en';}})());
// уже подключён?
(function(){
  let link=null;try{link=JSON.parse(localStorage.getItem(LINK_KEY)||'null');}catch(e){}
  if(link&&link.code){
    showDone(link,false);
    // Пришли из «Памятки дня» по главе «Специалист ответил» или из пуша — открываем сразу переписку.
    if(WANT.chat) openChat();
  }
})();
// Витрина из прошлого раза — сразу, без перестройки экрана; свежий список подменит её тем же видом.
try{ const c=JSON.parse(localStorage.getItem('vial_showcase_cache')||'null'); if(c && c.lang===lang && Array.isArray(c.list)){ _showcaseList=c.list; renderShowcase(); } }catch(e){}
(function(){
  const card=ROOT.querySelector('.wrap>.card'), show=function(){ if(card) card.classList.add('ready'); };
  Promise.race([
    Promise.allSettled([_showcaseList ? Promise.resolve() : loadShowcase(), initReview()]),   // витрина наставников + разовый разбор
    new Promise(function(r){ setTimeout(r, 900); })
  ]).then(show, show);
  if(_showcaseList) loadShowcase();   // обновить кэш в фоне
})();
_applyWant();
}

// ── Подключение ──────────────────────────────────────────────────────────────
function mount(host, opts){
  if(ROOT || !host || !host.attachShadow) return false;
  HOST = host; OPTS = opts || {}; WANT = Object.assign({}, OPTS.want || {});
  ROOT = host.attachShadow({mode:'open'});
  ROOT.innerHTML = '<style>' + CSS + '</style>' + MARKUP;
  const oi = $id('openIp');   // «Открыть приложение →»: на отдельной странице — ссылка, во вкладке — переход на «Сегодня»
  if(oi){
    if(OPTS.onHome) oi.addEventListener('click', function(e){ e.preventDefault(); OPTS.onHome(); });
    else oi.href = OPTS.home || './interpreter-via-l.html';
  }
  _init();
  return true;
}
// Показ вкладки. Раньше каждый заход = новая загрузка страницы, поэтому вкладка всегда открывалась
// с главного экрана и со свежими данными — повторяем это без перезагрузки.
function open(want){
  if(!ROOT) return;
  WANT = Object.assign({}, want || {});
  if(_chatOpen()) closeChat();
  ['catalogView','quizView','reviewView'].forEach(function(id){ const v=$id(id); if(v) v.style.display='none'; });
  const card = ROOT.querySelector('.wrap>.card'); if(card) card.style.display='';
  let link=null; try{ link=JSON.parse(localStorage.getItem(LINK_KEY)||'null'); }catch(e){}
  if(link && link.code){
    if(!window._link || window._link.code !== link.code) showDone(link,false);
    else refreshDone();   // счётчик непрочитанных + переписка
  }
  _top();
  loadShowcase();
  initReview();         // разбор: товар из стора, ?review=1 → сразу экран покупки
  if(WANT.chat && window._link && window._link.code) openChat();
  _applyWant();
}
// Уход с вкладки. Раньше страница выгружалась целиком: переписка закрывалась, опрос и запись голоса умирали.
function hide(){
  if(!ROOT) return;
  if(_rec && _rec.state==='recording'){ _recDiscard=true; try{ _rec.stop(); }catch(e){} }
  if(_chatOpen()) closeChat();
}

window.vialSp = {
  mount: mount, open: open, hide: hide,
  setLang: function(l){ if(!ROOT){ lang = T[l] ? l : 'en'; return; } if(l !== lang) setLang(l); },
  lang: function(){ return lang; },
  // обработчики из разметки
  openReview: openReview, openAgain: openAgain, connect: connect, refundReview: refundReview, toggleShare: toggleShare,
  openChat: openChat, unlink: unlink, closeChat: closeChat, pickPhoto: pickPhoto, _photoPick: _photoPick,
  _photoTap: _photoTap, _chatSync: _chatSync, toggleVoice: toggleVoice, sendMsg: sendMsg,
  closeReview: closeReview, buyReview: buyReview, closeCatalog: closeCatalog, _catLangChanged: _catLangChanged,
  openQuiz: openQuiz, closeQuiz: closeQuiz, submitQuiz: submitQuiz, _rvDiagTap: _rvDiagTap,
  _chatStick: _chatStick, _openRecs: _openRecs, _toggleSpecMore: _toggleSpecMore, _pickSpecialist: _pickSpecialist, _photoZoom: _photoZoom,
  openCatalog: openCatalog, _carScroll: _carScroll, setCatFilter: setCatFilter, _setQuizNeed: _setQuizNeed
};
})();
