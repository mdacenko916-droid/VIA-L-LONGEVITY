/* VIA·L / ADAM-L — «Скорость восстановления» (2026-12-14, ЧТО-КАК-РЕЗУЛЬТАТ §11.7 п.3, идея §11.2.1).
   Карточка в шаге 4 «Почему у меня так» (#rdRecov). Только по данным прибора (ВСР), без ИИ, всё на устройстве.

   Запись дня D в vialp_daily: alc='yes' = алкоголь за последние сутки (вечер накануне), hrv = ВСР прошедшей ночи.
   Личная норма — медиана ВСР по дням БЕЗ алкоголя за последние 60 записей (нужно ≥14), разброс — MAD;
   «в норме» = ВСР ≥ медиана − max(1.5×MAD, 7% медианы) — тот же коридор, что _pNorm страницы.
   Эпизод: день с alc='yes' и ВСР. Падение = (норма − ВСР этой ночи)/норма. Ночей до нормы = сколько следующих
   записей подряд (без нового алкоголя) ВСР ниже коридора; 0 = заметного падения не было; ≥4 → «4+».
   Если до возврата снова был алкоголь или нет данных — эпизод в «ночи» не идёт (падение считается).
   Показ: ≥2 эпизода с ВСР за последние 120 дней. ≥4 эпизода — «раньше → теперь» (первая половина против второй).
   Тон — не запрет, а личный факт. Правишь русский — правь все 12 языков. Иврит — мн. ч. (אתם). */
(function () {
  var MAXN = 4, WIN = 120;

  function L() { return (typeof lang !== 'undefined' && lang) ? lang : 'en'; }
  function tr(o) { return (o && (o[L()] || o.en)) || ''; }
  function t(k) { return tr(S[k]); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1).replace('.', L() === 'en' || L() === 'ja' || L() === 'ko' || L() === 'he' ? '.' : ','); }
  function med(a) { var s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }
  function daily() { try { return JSON.parse(localStorage.getItem('vialp_daily') || '[]') || []; } catch (e) { return []; } }
  function hv(r) { var v = parseFloat(r && r.hrv); return isFinite(v) && v > 0 ? v : null; }
  function dd(a, b) { return Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 864e5); }

  function analyse() {
    var a = daily().filter(function (r) { return r && r.day; }).sort(function (x, y) { return x.day < y.day ? -1 : 1; });   // старые → новые
    if (!a.length) return null;
    var last = a[a.length - 1].day;
    a = a.filter(function (r) { return dd(r.day, last) < WIN; });
    var clean = a.filter(function (r) { return r.alc !== 'yes' && hv(r) != null; }).slice(-60).map(hv);
    if (clean.length < 14) return null;
    var base = med(clean), mad = med(clean.map(function (x) { return Math.abs(x - base); }));
    var lo = base - Math.max(1.5 * mad, 0.07 * base);
    var eps = [];
    for (var i = 0; i < a.length; i++) {
      var r = a[i]; if (r.alc !== 'yes' || hv(r) == null) continue;
      var e = { day: r.day, drop: (base - hv(r)) / base, n: null };
      if (hv(r) >= lo) e.n = 0;
      else {
        for (var j = i + 1, k = 1; j < a.length && k <= MAXN; j++, k++) {
          var q = a[j];
          if (dd(a[j - 1].day, q.day) > 1 || q.alc === 'yes' || hv(q) == null) break;   // пропуск дня / новый алкоголь / нет данных — эпизод без «ночей»
          if (hv(q) >= lo) { e.n = k; break; }
          if (k === MAXN) e.n = MAXN;   // не вернулась за 4 ночи — «4+»
        }
      }
      eps.push(e);
    }
    if (eps.length < 2) return null;
    var mean = function (x) { return x.reduce(function (p, v) { return p + v; }, 0) / x.length; };
    var ns = eps.filter(function (e) { return e.n != null; });
    var out = { cnt: eps.length, drop: mean(eps.map(function (e) { return e.drop; })), nights: ns.length ? mean(ns.map(function (e) { return e.n; })) : null, nn: ns.length };
    if (ns.length >= 4) {
      var h = Math.floor(ns.length / 2);
      out.was = mean(ns.slice(0, h).map(function (e) { return e.n; }));
      out.now = mean(ns.slice(ns.length - h).map(function (e) { return e.n; }));
    }
    return out;
  }

  // ── строки ×12 (русский — канон) ──
  var S = {
    card_t: {ru:'Как быстро вы восстанавливаетесь',uk:'Як швидко ви відновлюєтеся',en:'How quickly you recover',es:'Qué tan rápido te recuperas',de:'Wie schnell du dich erholst',pt:'Com que rapidez você se recupera',fr:'À quelle vitesse vous récupérez',pl:'Jak szybko się regenerujesz',it:'Quanto in fretta ti riprendi',he:'כמה מהר אתם מתאוששים',ja:'あなたの回復の速さ',ko:'얼마나 빨리 회복하나요'},
    drop: {ru:'После вечера с алкоголем ваша ВСР в среднем на {p}% ниже вашей обычной нормы (случаев: {c}).',uk:'Після вечора з алкоголем ваша ВСР у середньому на {p}% нижча за вашу звичну норму (випадків: {c}).',en:'After an evening with alcohol, your HRV is on average {p}% below your usual level (times: {c}).',es:'Después de una noche con alcohol, tu VFC queda de media un {p}% por debajo de tu nivel habitual (veces: {c}).',de:'Nach einem Abend mit Alkohol liegt deine HRV im Schnitt {p}% unter deinem üblichen Wert (Anzahl: {c}).',pt:'Depois de uma noite com álcool, sua VFC fica em média {p}% abaixo do seu nível habitual (vezes: {c}).',fr:'Après une soirée avec de l’alcool, votre VFC est en moyenne {p} % sous votre niveau habituel (fois : {c}).',pl:'Po wieczorze z alkoholem twoje HRV jest średnio o {p}% niższe niż zwykle (razy: {c}).',it:'Dopo una serata con alcol, la tua HRV è in media del {p}% sotto il tuo livello abituale (volte: {c}).',he:'אחרי ערב עם אלכוהול ה־HRV שלכם נמוך בממוצע ב־{p}% מהרמה הרגילה שלכם (פעמים: {c}).',ja:'お酒を飲んだ夜のあと、HRVはふだんより平均{p}%低くなっています（回数：{c}）。',ko:'술을 마신 저녁 이후 HRV가 평소보다 평균 {p}% 낮아요 (횟수: {c}).'},
    nodrop: {ru:'После вечера с алкоголем прибор пока не видит заметного падения вашей ВСР (случаев: {c}). Но на сон и приливы алкоголь может влиять и без этого.',uk:'Після вечора з алкоголем прилад поки не бачить помітного падіння вашої ВСР (випадків: {c}). Але на сон і припливи алкоголь може впливати й без цього.',en:'After an evening with alcohol, your device doesn’t yet show a noticeable HRV drop (times: {c}). Alcohol can still affect sleep and hot flashes without it.',es:'Después de una noche con alcohol, el dispositivo aún no ve una caída notable de tu VFC (veces: {c}). Aun así, el alcohol puede afectar al sueño y a los sofocos.',de:'Nach einem Abend mit Alkohol zeigt dein Gerät bisher keinen deutlichen HRV-Abfall (Anzahl: {c}). Auf Schlaf und Hitzewallungen kann Alkohol trotzdem wirken.',pt:'Depois de uma noite com álcool, o aparelho ainda não mostra queda notável da sua VFC (vezes: {c}). Mesmo assim, o álcool pode afetar o sono e as ondas de calor.',fr:'Après une soirée avec de l’alcool, votre appareil ne montre pas encore de baisse nette de la VFC (fois : {c}). L’alcool peut tout de même jouer sur le sommeil et les bouffées de chaleur.',pl:'Po wieczorze z alkoholem urządzenie na razie nie widzi wyraźnego spadku HRV (razy: {c}). Alkohol może jednak wpływać na sen i uderzenia gorąca.',it:'Dopo una serata con alcol, il dispositivo per ora non vede un calo evidente della tua HRV (volte: {c}). L’alcol può comunque influire su sonno e vampate.',he:'אחרי ערב עם אלכוהול המכשיר עדיין לא רואה ירידה ניכרת ב־HRV שלכם (פעמים: {c}). ובכל זאת אלכוהול יכול להשפיע על השינה ועל גלי החום.',ja:'お酒を飲んだ夜のあと、HRVのはっきりした低下はまだ見られません（回数：{c}）。ただし、睡眠やほてりには影響することがあります。',ko:'술을 마신 저녁 이후 아직 HRV의 뚜렷한 하락은 보이지 않아요 (횟수: {c}). 그래도 술은 수면과 열감에 영향을 줄 수 있어요.'},
    nights: {ru:'Ночей до вашей нормы: в среднем {n}.',uk:'Ночей до вашої норми: у середньому {n}.',en:'Nights back to your usual level: {n} on average.',es:'Noches hasta volver a tu nivel: {n} de media.',de:'Nächte zurück zu deinem üblichen Wert: im Schnitt {n}.',pt:'Noites até voltar ao seu nível: {n} em média.',fr:'Nuits pour revenir à votre niveau : {n} en moyenne.',pl:'Noce do powrotu do normy: średnio {n}.',it:'Notti per tornare al tuo livello: {n} in media.',he:'לילות עד החזרה לרמה הרגילה: {n} בממוצע.',ja:'ふだんの値に戻るまで：平均{n}晩。',ko:'평소 수준으로 돌아오기까지: 평균 {n}일 밤.'},
    trend: {ru:'Раньше — {a}, теперь — {b}.',uk:'Раніше — {a}, тепер — {b}.',en:'Before: {a}, now: {b}.',es:'Antes: {a}; ahora: {b}.',de:'Früher: {a}, jetzt: {b}.',pt:'Antes: {a}; agora: {b}.',fr:'Avant : {a}, maintenant : {b}.',pl:'Wcześniej: {a}, teraz: {b}.',it:'Prima: {a}, ora: {b}.',he:'קודם: {a}, עכשיו: {b}.',ja:'以前：{a}、いま：{b}。',ko:'예전: {a}, 지금: {b}.'},
    why: {ru:'Как быстро тело возвращается к своей норме после нагрузки — один из признаков его запаса прочности. С возрастом это обычно занимает больше времени, а сон, движение и меньше алкоголя помогают восстанавливаться быстрее. Это не запрет, а ваш личный факт.',uk:'Як швидко тіло повертається до своєї норми після навантаження — одна з ознак його запасу міцності. З віком це зазвичай триває довше, а сон, рух і менше алкоголю допомагають відновлюватися швидше. Це не заборона, а ваш особистий факт.',en:'How quickly your body returns to its usual level after a strain is one sign of its reserve. With age this usually takes longer, while sleep, movement and less alcohol help you recover faster. This isn’t a ban — it’s a personal fact about you.',es:'Lo rápido que el cuerpo vuelve a su nivel tras un esfuerzo es una señal de su reserva. Con la edad suele tardar más, y el sueño, el movimiento y menos alcohol ayudan a recuperarse antes. No es una prohibición, sino un dato personal tuyo.',de:'Wie schnell der Körper nach einer Belastung zu seinem üblichen Wert zurückkehrt, ist ein Zeichen seiner Reserve. Mit dem Alter dauert das meist länger — Schlaf, Bewegung und weniger Alkohol helfen, schneller zu erholen. Das ist kein Verbot, sondern eine persönliche Tatsache über dich.',pt:'A rapidez com que o corpo volta ao seu nível depois de um esforço é um sinal da sua reserva. Com a idade isso costuma demorar mais, e sono, movimento e menos álcool ajudam a recuperar mais rápido. Não é uma proibição, e sim um dado pessoal seu.',fr:'La vitesse à laquelle le corps revient à son niveau après un effort est un signe de sa réserve. Avec l’âge, cela prend souvent plus de temps, et le sommeil, le mouvement et moins d’alcool aident à récupérer plus vite. Ce n’est pas une interdiction, mais un fait personnel.',pl:'To, jak szybko ciało wraca do swojej normy po obciążeniu, jest jednym ze znaków jego rezerwy. Z wiekiem zwykle trwa to dłużej, a sen, ruch i mniej alkoholu pomagają regenerować się szybciej. To nie zakaz, tylko twój osobisty fakt.',it:'Quanto in fretta il corpo torna al suo livello dopo uno sforzo è un segno della sua riserva. Con l’età di solito ci vuole di più, e sonno, movimento e meno alcol aiutano a riprendersi prima. Non è un divieto, ma un dato personale tuo.',he:'כמה מהר הגוף חוזר לרמה הרגילה שלו אחרי עומס — זה אחד הסימנים לעתודה שלו. עם הגיל זה בדרך כלל לוקח יותר זמן, ושינה, תנועה ופחות אלכוהול עוזרים להתאושש מהר יותר. זה לא איסור, אלא עובדה אישית שלכם.',ja:'負担のあと、体がどれだけ早くふだんの状態に戻るかは、体の余力を示すサインのひとつです。年齢とともに時間がかかりやすくなりますが、睡眠・運動・お酒を控えることで回復は早まります。これは禁止ではなく、あなた自身の事実です。',ko:'부담 후 몸이 얼마나 빨리 평소 상태로 돌아오는지는 몸의 여력을 보여 주는 신호 중 하나예요. 나이가 들수록 보통 더 오래 걸리고, 수면·움직임·술 줄이기가 더 빨리 회복하도록 도와줘요. 금지가 아니라 나에 대한 사실이에요.'}
  };

  function nfmt(x) { return x >= MAXN ? MAXN + '+' : f1(x).replace(/[.,]0$/, ''); }
  function card() {
    var box = $('rdRecov'); if (!box) return;
    var r = null; try { r = analyse(); } catch (e) { r = null; }
    if (!r) { box.innerHTML = ''; return; }
    var pct = Math.round(r.drop * 100);
    var h = '<div class="sl-card"><div class="sl-h">🔄 ' + esc(t('card_t')) + '</div>';
    if (pct < 5) h += '<div class="sl-tx">' + esc(fill(t('nodrop'), { c: r.cnt })) + '</div>';
    else {
      h += '<div class="sl-tx">' + esc(fill(t('drop'), { p: pct, c: r.cnt })) + '</div>';
      if (r.nights != null) h += '<div class="sl-lbl">' + esc(fill(t('nights'), { n: nfmt(r.nights) })) + '</div>';
      if (r.was != null) h += '<div class="sl-tx">' + esc(fill(t('trend'), { a: nfmt(r.was), b: nfmt(r.now) })) + '</div>';
    }
    h += '<div class="sl-note">' + esc(t('why')) + '</div></div>';
    box.innerHTML = h;
  }

  var css = document.createElement('style');
  css.textContent = '#rdRecov:empty{display:none;}#rdRecov{margin:12px 0;}';
  document.head.appendChild(css);
  window.vialRecov = { card: card, analyse: analyse };
  card();
})();
