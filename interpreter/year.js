/* VIA·L / ADAM-L — «Мой год» (2026-12-14, ЧТО-КАК-РЕЗУЛЬТАТ §11.7 п.6): годовой итог поверх итога 90 дней.
   Блок #yearReport под «3 месяца с VIA-L» (экран «Мой прогресс»). Собирает КОД, без ИИ и без сети — всё на устройстве.

   Окно — 365 дней до сегодня. Открывается, когда первая запись старше 330 дней и в окне ≥120 дней с отметками;
   при истории ≥90 дней до этого — строка «откроется через N дней», иначе блок скрыт.
   Разделы (только где есть данные):
   • тело — первые 30 дней окна против последних 30 (ВСР, пульс покоя, сон, VO₂max, энергия; ≥5 значений в каждом);
   • сила и баланс — первый и последний тест года (ftest.js, vial_ftest);
   • талия и вес — первая и последняя запись года (wplan.js, vial_wplan);
   • восстановление после алкоголя — «раньше → теперь» (recover.js);
   • шаги, которые закрепились (vialp_exp_log, outcome keep);
   • проверки по возрасту, отмеченные за год (screen.js, vial_screen);
   • в фокусе на следующий год — что ухудшилось + проверки, которые пора обсудить с врачом.
   Скачивание — текстом через _dlReport страницы, как остальные итоги. Правишь русский — правь все 12 языков. */
(function () {
  var DAY = 864e5;

  function L() { return (typeof lang !== 'undefined' && lang) ? lang : 'en'; }
  function tr(o) { return (o && (o[L()] || o.en)) || ''; }
  function t(k) { return tr(S[k]); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function today() { try { return (typeof _dayKey === 'function') ? _dayKey() : new Date().toISOString().slice(0, 10); } catch (e) { return ''; } }
  function dd(a, b) { return Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / DAY); }
  function dec() { return (L() === 'en' || L() === 'ja' || L() === 'ko' || L() === 'he') ? '.' : ','; }
  function f1(x) { return (Math.round(x * 10) / 10).toString().replace('.', dec()); }

  // ── строки ×12 (русский — канон) ──
  var S = {
    title: {ru:'Мой год с VIA-L',uk:'Мій рік із VIA-L',en:'My year with VIA-L',es:'Mi año con VIA-L',de:'Mein Jahr mit VIA-L',pt:'Meu ano com VIA-L',fr:'Mon année avec VIA-L',pl:'Mój rok z VIA-L',it:'Il mio anno con VIA-L',he:'השנה שלי עם VIA-L',ja:'VIA-Lとの1年',ko:'VIA-L과 함께한 1년'},
    sub: {ru:'итог 12 месяцев · {n} дней с отметками · собрано на вашем телефоне',uk:'підсумок 12 місяців · {n} днів із позначками · зібрано на вашому телефоні',en:'12-month summary · {n} days logged · put together on your phone',es:'resumen de 12 meses · {n} días registrados · elaborado en tu teléfono',de:'12-Monats-Bilanz · {n} Tage eingetragen · auf deinem Handy erstellt',pt:'resumo de 12 meses · {n} dias registrados · feito no seu telefone',fr:'bilan sur 12 mois · {n} jours notés · préparé sur votre téléphone',pl:'podsumowanie 12 miesięcy · {n} dni z wpisami · przygotowane na twoim telefonie',it:'bilancio di 12 mesi · {n} giorni registrati · preparato sul tuo telefono',he:'סיכום 12 חודשים · {n} ימים עם רישום · נאסף בטלפון שלכם',ja:'12か月のまとめ · 記録した日 {n}日 · あなたのスマホで作成',ko:'12개월 요약 · 기록한 날 {n}일 · 내 휴대폰에서 작성'},
    soon: {ru:'«Мой год» откроется через {n} дн.: годовой итог — что изменилось за 12 месяцев.',uk:'«Мій рік» відкриється через {n} дн.: річний підсумок — що змінилося за 12 місяців.',en:'“My year” opens in {n} days: a yearly summary of what changed over 12 months.',es:'«Mi año» se abre en {n} días: un resumen anual de lo que cambió en 12 meses.',de:'„Mein Jahr“ öffnet sich in {n} Tagen: eine Jahresbilanz, was sich in 12 Monaten verändert hat.',pt:'«Meu ano» abre em {n} dias: um resumo anual do que mudou em 12 meses.',fr:'« Mon année » s’ouvre dans {n} jours : un bilan annuel de ce qui a changé en 12 mois.',pl:'„Mój rok” otworzy się za {n} dni: roczne podsumowanie tego, co zmieniło się w 12 miesięcy.',it:'«Il mio anno» si apre tra {n} giorni: un bilancio annuale di cosa è cambiato in 12 mesi.',he:'״השנה שלי״ תיפתח בעוד {n} ימים: סיכום שנתי של מה שהשתנה ב־12 חודשים.',ja:'「私の1年」はあと{n}日で開きます：12か月で何が変わったかの年間まとめです。',ko:'‘나의 1년’은 {n}일 후에 열려요: 12개월 동안 무엇이 달라졌는지 연간 요약이에요.'},
    s_body: {ru:'Тело: первый месяц → последний',uk:'Тіло: перший місяць → останній',en:'Body: first month → last',es:'Cuerpo: primer mes → último',de:'Körper: erster Monat → letzter',pt:'Corpo: primeiro mês → último',fr:'Corps : premier mois → dernier',pl:'Ciało: pierwszy miesiąc → ostatni',it:'Corpo: primo mese → ultimo',he:'הגוף: החודש הראשון ← האחרון',ja:'からだ：最初の月 → 最後の月',ko:'몸: 첫 달 → 마지막 달'},
    s_str: {ru:'Сила и баланс',uk:'Сила й баланс',en:'Strength and balance',es:'Fuerza y equilibrio',de:'Kraft und Gleichgewicht',pt:'Força e equilíbrio',fr:'Force et équilibre',pl:'Siła i równowaga',it:'Forza ed equilibrio',he:'כוח ושיווי משקל',ja:'筋力とバランス',ko:'근력과 균형'},
    s_waist: {ru:'Талия и вес',uk:'Талія і вага',en:'Waist and weight',es:'Cintura y peso',de:'Taille und Gewicht',pt:'Cintura e peso',fr:'Tour de taille et poids',pl:'Talia i waga',it:'Girovita e peso',he:'מותניים ומשקל',ja:'ウエストと体重',ko:'허리둘레와 체중'},
    s_rec: {ru:'Восстановление после алкоголя, ночей до нормы',uk:'Відновлення після алкоголю, ночей до норми',en:'Recovery after alcohol, nights back to normal',es:'Recuperación tras el alcohol, noches hasta tu nivel',de:'Erholung nach Alkohol, Nächte bis zum Normalwert',pt:'Recuperação após álcool, noites até o normal',fr:'Récupération après l’alcool, nuits pour revenir à la normale',pl:'Regeneracja po alkoholu, noce do normy',it:'Recupero dopo l’alcol, notti per tornare alla norma',he:'התאוששות אחרי אלכוהול, לילות עד לרמה הרגילה',ja:'お酒のあとの回復、ふだんに戻るまでの夜',ko:'술 이후 회복, 평소로 돌아오기까지 밤'},
    s_keep: {ru:'Шаги, которые закрепились',uk:'Кроки, що закріпилися',en:'Steps that stuck',es:'Pasos que se quedaron',de:'Schritte, die geblieben sind',pt:'Passos que ficaram',fr:'Étapes adoptées',pl:'Kroki, które zostały',it:'Passi che sono rimasti',he:'צעדים שנשארו',ja:'定着したステップ',ko:'자리 잡은 단계'},
    s_scr: {ru:'Проверки за год',uk:'Перевірки за рік',en:'Check-ups this year',es:'Revisiones del año',de:'Vorsorge in diesem Jahr',pt:'Exames do ano',fr:'Dépistages de l’année',pl:'Badania w tym roku',it:'Controlli dell’anno',he:'בדיקות השנה',ja:'この1年の検診',ko:'올해 받은 검진'},
    s_focus: {ru:'В фокусе на следующий год',uk:'У фокусі на наступний рік',en:'Focus for the year ahead',es:'En el foco para el próximo año',de:'Im Fokus fürs nächste Jahr',pt:'Em foco para o próximo ano',fr:'À suivre l’an prochain',pl:'W centrum uwagi na kolejny rok',it:'In primo piano per il prossimo anno',he:'במיקוד לשנה הבאה',ja:'来年のフォーカス',ko:'내년의 포커스'},
    f_worse: {ru:'понаблюдать: {x}',uk:'поспостерігати: {x}',en:'keep an eye on: {x}',es:'vigilar: {x}',de:'im Blick behalten: {x}',pt:'acompanhar: {x}',fr:'à surveiller : {x}',pl:'obserwować: {x}',it:'da tenere d’occhio: {x}',he:'לשים לב: {x}',ja:'様子を見る：{x}',ko:'지켜볼 것: {x}'},
    f_scr: {ru:'обсудить с врачом: {x}',uk:'обговорити з лікарем: {x}',en:'discuss with your doctor: {x}',es:'hablar con tu médico: {x}',de:'mit dem Arzt besprechen: {x}',pt:'conversar com o médico: {x}',fr:'à voir avec votre médecin : {x}',pl:'omówić z lekarzem: {x}',it:'parlarne con il medico: {x}',he:'לשוחח עם הרופא/ה: {x}',ja:'医師に相談：{x}',ko:'의사와 상의: {x}'},
    f_none: {ru:'За год ничего не ухудшилось — продолжайте в том же ритме.',uk:'За рік нічого не погіршилося — продовжуйте в тому ж ритмі.',en:'Nothing got worse this year — keep the same rhythm.',es:'Nada empeoró este año: sigue al mismo ritmo.',de:'In diesem Jahr hat sich nichts verschlechtert — mach im gleichen Rhythmus weiter.',pt:'Nada piorou este ano — continue no mesmo ritmo.',fr:'Rien ne s’est dégradé cette année — gardez le même rythme.',pl:'W tym roku nic się nie pogorszyło — kontynuuj w tym samym rytmie.',it:'Quest’anno nulla è peggiorato — continua con lo stesso ritmo.',he:'השנה שום דבר לא החמיר — המשיכו באותו קצב.',ja:'この1年で悪くなったものはありません — 同じペースで続けましょう。',ko:'올해 나빠진 것은 없어요 — 같은 리듬으로 이어가세요.'},
    chair: {ru:'5 вставаний',uk:'5 вставань',en:'5 chair stands',es:'5 levantadas',de:'5× Aufstehen',pt:'5 levantadas',fr:'5 levers',pl:'5 wstań',it:'5 alzate',he:'5 קימות',ja:'5回立ち上がり',ko:'5회 일어서기'},
    bal: {ru:'на одной ноге',uk:'на одній нозі',en:'one leg',es:'sobre una pierna',de:'auf einem Bein',pt:'num pé só',fr:'sur une jambe',pl:'na jednej nodze',it:'su una gamba',he:'על רגל אחת',ja:'片脚立ち',ko:'한 발 서기'},
    hands: {ru:'с руками',uk:'з руками',en:'with hands',es:'con manos',de:'mit Händen',pt:'com as mãos',fr:'avec les mains',pl:'z rękami',it:'con le mani',he:'בעזרת ידיים',ja:'手を使って',ko:'손 사용'},
    sec: {ru:'с',uk:'с',en:'s',es:'s',de:'s',pt:'s',fr:'s',pl:'s',it:'s',he:'שנ׳',ja:'秒',ko:'초'},
    kg: {ru:'кг',uk:'кг',en:'kg',es:'kg',de:'kg',pt:'kg',fr:'kg',pl:'kg',it:'kg',he:'ק״ג',ja:'kg',ko:'kg'},
    cm: {ru:'см',uk:'см',en:'cm',es:'cm',de:'cm',pt:'cm',fr:'cm',pl:'cm',it:'cm',he:'ס״מ',ja:'cm',ko:'cm'},
    open: {ru:'Открыть итог',uk:'Відкрити підсумок',en:'Open the summary',es:'Abrir el resumen',de:'Bilanz öffnen',pt:'Abrir o resumo',fr:'Ouvrir le bilan',pl:'Otwórz podsumowanie',it:'Apri il bilancio',he:'לפתוח את הסיכום',ja:'まとめを開く',ko:'요약 열기'},
    close: {ru:'Свернуть',uk:'Згорнути',en:'Collapse',es:'Plegar',de:'Einklappen',pt:'Recolher',fr:'Réduire',pl:'Zwiń',it:'Comprimi',he:'לכווץ',ja:'たたむ',ko:'접기'},
    dl: {ru:'Скачать',uk:'Завантажити',en:'Download',es:'Descargar',de:'Herunterladen',pt:'Baixar',fr:'Télécharger',pl:'Pobierz',it:'Scarica',he:'הורדה',ja:'ダウンロード',ko:'다운로드'},
    m_hrv: {ru:'ВСР',uk:'ВСР',en:'HRV',es:'VFC',de:'HRV',pt:'VFC',fr:'VFC',pl:'HRV',it:'HRV',he:'HRV',ja:'HRV',ko:'HRV'},
    m_rhr: {ru:'Пульс покоя',uk:'Пульс спокою',en:'Resting heart rate',es:'Pulso en reposo',de:'Ruhepuls',pt:'Pulso em repouso',fr:'Pouls au repos',pl:'Tętno spoczynkowe',it:'Battito a riposo',he:'דופק במנוחה',ja:'安静時心拍',ko:'안정 시 심박'},
    m_sleepHours: {ru:'Сон, ч',uk:'Сон, год',en:'Sleep, h',es:'Sueño, h',de:'Schlaf, Std.',pt:'Sono, h',fr:'Sommeil, h',pl:'Sen, godz.',it:'Sonno, h',he:'שינה, שעות',ja:'睡眠（時間）',ko:'수면, 시간'},
    m_vo2: {ru:'Выносливость (VO₂max)',uk:'Витривалість (VO₂max)',en:'Fitness (VO₂max)',es:'Forma aeróbica (VO₂max)',de:'Ausdauer (VO₂max)',pt:'Condicionamento (VO₂max)',fr:'Endurance (VO₂max)',pl:'Wydolność (VO₂max)',it:'Resistenza (VO₂max)',he:'כושר אירובי (VO₂max)',ja:'持久力（VO₂max）',ko:'지구력 (VO₂max)'},
    m_energy: {ru:'Энергия, из 10',uk:'Енергія, з 10',en:'Energy, out of 10',es:'Energía, de 10',de:'Energie, von 10',pt:'Energia, de 10',fr:'Énergie, sur 10',pl:'Energia, na 10',it:'Energia, su 10',he:'אנרגיה, מתוך 10',ja:'エネルギー（10点中）',ko:'에너지, 10점 중'}
  };
  var MET = [['hrv', 1, 0], ['rhr', -1, 0], ['sleepHours', 1, 1], ['vo2', 1, 1], ['energy', 1, 1]];   // ключ, полярность, знаков

  function build() {
    var end = today(); if (!end) return null;
    var daily = J('vialp_daily', []).filter(function (r) { return r && r.day && r.day <= end; });
    if (!daily.length) return null;
    var first = daily.reduce(function (m, r) { return r.day < m ? r.day : m; }, end);
    var age = dd(first, end), win = daily.filter(function (r) { return dd(r.day, end) < 365; });
    var days = {}; win.forEach(function (r) { days[r.day] = 1; });
    var nDays = Object.keys(days).length;
    if (age < 330 || nDays < 120) return { soon: age >= 90 ? Math.max(1, 330 - age) : 0 };
    var out = { n: nDays, body: [], worse: [] };
    var early = win.filter(function (r) { return dd(r.day, end) >= 335; }), late = win.filter(function (r) { return dd(r.day, end) < 30; });
    var avg = function (arr, k) { var v = arr.map(function (r) { return parseFloat(r[k]); }).filter(function (x) { return isFinite(x) && x > 0; }); return v.length >= 5 ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null; };
    MET.forEach(function (m) {
      var a = avg(early, m[0]), b = avg(late, m[0]); if (a == null || b == null) return;
      var pct = (b - a) / a * 100, dir = Math.abs(pct) < 3 ? 0 : (pct * m[1] > 0 ? 1 : -1);
      out.body.push({ k: m[0], a: a, b: b, n: m[2], dir: dir });
      if (dir < 0) out.worse.push(t('m_' + m[0]).split(',')[0]);   // без единиц: «Энергия», не «Энергия, из 10»
    });
    // сила и баланс
    var ft = (J('vial_ftest', {}) || {}).m || [];
    ft = ft.filter(function (x) { return x && x.d && dd(x.d, end) < 365; });
    if (ft.length >= 2) out.ft = [ft[0], ft[ft.length - 1]];
    // талия и вес
    var wp = (J('vial_wplan', {}) || {}).m || [];
    wp = wp.filter(function (x) { return x && x.d && dd(x.d, end) < 365; });
    if (wp.length >= 2) out.wp = [wp[0], wp[wp.length - 1]];
    // восстановление
    try { var rc = window.vialRecov && vialRecov.analyse(); if (rc && rc.was != null) out.rec = rc; } catch (e) {}
    // закрепившиеся шаги
    var V = window.vialLevers, now = Date.now();
    out.keep = J('vialp_exp_log', []).filter(function (x) { return x && x.outcome === 'keep' && x.ts && now - x.ts < 365 * DAY; })
      .map(function (x) { var tx = (V && x.lever && V.text) ? V.text(x.lever, L()) : null; return (tx && tx.title) || x.what || ''; })
      .filter(function (s, i, a) { return s && a.indexOf(s) === i; });
    // проверки за год (отметки месяцем)
    var sm = J('vial_screen', {}) || {}, y1 = (function () { var d = new Date(); return (d.getFullYear() - 1) + '-' + ('0' + (d.getMonth() + 1)).slice(-2); })();
    out.scr = Object.keys(sm).filter(function (k) { return sm[k] && sm[k] >= y1; });
    try { out.due = window.vialScreen ? vialScreen.due() : []; } catch (e) { out.due = []; }
    return out;
  }

  function fmtM(k, v, n) { try { if (typeof _GMETA !== 'undefined' && _GMETA[k] && _GMETA[k].f) return _GMETA[k].f(v); } catch (e) {} return n ? f1(v) : String(Math.round(v)); }
  function lines(r) {   // [заголовок, [строки]] — общий источник для экрана и файла
    var secs = [];
    if (r.body.length) secs.push([t('s_body'), r.body.map(function (m) { return t('m_' + m.k) + ': ' + fmtM(m.k, m.a, m.n) + ' → ' + fmtM(m.k, m.b, m.n) + (m.dir > 0 ? ' ↑' : m.dir < 0 ? ' ↓' : ''); })]);
    if (r.ft) {
      var a = r.ft[0], b = r.ft[1], ch = function (x) { return x.h ? t('hands') : f1(x.c) + ' ' + t('sec'); };
      secs.push([t('s_str'), [t('chair') + ': ' + ch(a) + ' → ' + ch(b), t('bal') + ': ' + f1(a.b) + ' → ' + f1(b.b) + ' ' + t('sec')]]);
    }
    if (r.wp) {
      var w0 = r.wp[0], w1 = r.wp[1], ls = [];
      if (w0.c && w1.c) ls.push(f1(w0.c) + ' → ' + f1(w1.c) + ' ' + t('cm'));
      if (w0.w && w1.w) ls.push(f1(w0.w) + ' → ' + f1(w1.w) + ' ' + t('kg'));
      if (ls.length) secs.push([t('s_waist'), ls]);
    }
    if (r.rec) secs.push([t('s_rec'), [f1(r.rec.was) + ' → ' + f1(r.rec.now)]]);
    if (r.keep.length) secs.push([t('s_keep'), r.keep]);
    if (r.scr.length) secs.push([t('s_scr'), r.scr.map(function (k) { return (window.vialScreen && vialScreen.name) ? vialScreen.name(k) : k; })]);
    var f = [];
    if (r.worse.length) f.push(fill(t('f_worse'), { x: r.worse.join(', ') }));
    if (r.due.length) f.push(fill(t('f_scr'), { x: r.due.join(', ') }));
    secs.push([t('s_focus'), f.length ? f : [t('f_none')]]);
    return secs;
  }

  var open = false;
  function render() {
    var box = $('yearReport'); if (!box) return;
    var r = null; try { r = build(); } catch (e) { r = null; }
    if (!r || (!r.n && !r.soon)) { box.innerHTML = ''; return; }
    var h = '<div class="yr-card"><div class="yr-t">✦ ' + esc(t('title')) + '</div>';
    if (!r.n) { box.innerHTML = h + '<div class="yr-s">⏳ ' + esc(fill(t('soon'), { n: r.soon })) + '</div></div>'; return; }
    h += '<div class="yr-s">' + esc(fill(t('sub'), { n: r.n })) + '</div>';
    if (open) lines(r).forEach(function (s) { h += '<div class="yr-h">' + esc(s[0]) + '</div>' + s[1].map(function (x) { return '<div class="yr-l">' + esc(x) + '</div>'; }).join(''); });
    h += '<div class="yr-row"><button type="button" class="yr-b" onclick="vialYear.toggle()">' + esc(open ? t('close') : t('open')) + '</button>'
      + '<button type="button" class="yr-b2" onclick="vialYear.dl()">⬇ ' + esc(t('dl')) + '</button></div></div>';
    box.innerHTML = h;
  }

  var css = document.createElement('style');
  css.textContent = '#yearReport:empty{display:none;}'
    + '.yr-card{background:linear-gradient(145deg,#161A22,#10141C);border:1px solid var(--gold-dim);border-radius:16px;padding:16px 18px;margin-top:12px;}'
    + '.yr-t{font-family:\'Playfair Display\',serif;font-size:var(--fs-title);color:var(--t1);}.yr-s{font-size:var(--fs-cap);color:var(--t3);margin:2px 0 12px;}'
    + '.yr-h{font-weight:600;color:var(--gold-lt);margin:12px 0 4px;font-size:var(--fs-body);}.yr-l{font-size:var(--fs-body);color:var(--t2);margin:2px 0;}'
    + '.yr-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;}'
    + '.yr-b{background:var(--gold);color:#10141C;border:none;border-radius:9px;padding:8px 14px;font-size:var(--fs-cap);font-weight:600;cursor:pointer;}'
    + '.yr-b2{background:transparent;color:var(--gold);border:1px solid var(--gold-dim);border-radius:9px;padding:7px 13px;font-size:var(--fs-cap);cursor:pointer;}';
  document.head.appendChild(css);

  window.vialYear = {
    render: render, build: build,
    toggle: function () { open = !open; render(); },
    dl: function () {
      var r = build(); if (!r || !r.n || typeof _dlReport !== 'function') return;
      var txt = [fill(t('sub'), { n: r.n }), ''].concat(lines(r).map(function (s) { return s[0] + '\n' + s[1].map(function (x) { return '• ' + x; }).join('\n') + '\n'; })).join('\n');
      _dlReport(txt, { title: t('title') }, today(), 'year');
    }
  };
  render();
})();
