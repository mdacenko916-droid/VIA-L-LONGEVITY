/* VIA·L / ADAM-L — «Ритм сна» (2026-12-14, ЧТО-КАК-РЕЗУЛЬТАТ §11.7 п.5): регулярность отхода ко сну и подъёма.
   Карточка в шаге 5 «Мой вечерний ритуал» (#rdSleepReg), над блоком «Сон». Код, без ИИ, на устройстве.

   Зачем: в UK Biobank (Windred 2024, Sleep, PMID 37738616) регулярность сна предсказывала риск сильнее, чем его длительность.
   Данные — запись дня vialp_daily: swin {on,off} (окно сна с прибора: HealthKit — healthkit-bridge.js → _sleepWinSave)
   с 2026-12-24 и Health Connect (нативный плагин, нужна сборка) и Oura (воркер /oura/metrics → sleep_win), или дневник сна sl {bed, rise} (sleep.js).
   Берём последние 21 день, нужно ≥7 ночей. Отход ко сну до 12:00 считаем «после полуночи» (+24 ч).
   Разброс — стандартное отклонение в минутах. Пороги рабочие (не из руководства), по большему из двух разбросов: ±30 мин — ровно
   (как якорь КПТ-И «подъём в одно время ±30 мин»), 30–60 — можно ровнее, >60 — ритм скачет → шаг «Подъём в одно время».
   Правишь русский — правь все 12 языков. Иврит — мн. ч. */
(function () {
  var WIN = 21, MIN_N = 7;

  function L() { return (typeof lang !== 'undefined' && lang) ? lang : 'en'; }
  function tr(o) { return (o && (o[L()] || o.en)) || ''; }
  function t(k) { return tr(S[k]); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function mins(hm) { var m = /^(\d{1,2}):(\d{2})$/.exec(String(hm || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function hm(x) { x = ((Math.round(x) % 1440) + 1440) % 1440; return Math.floor(x / 60) + ':' + ('0' + (x % 60)).slice(-2); }
  function dd(a, b) { return Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 864e5); }
  function stat(v) { var m = v.reduce(function (a, b) { return a + b; }, 0) / v.length; var sd = Math.sqrt(v.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / v.length); return { m: m, sd: sd }; }

  function analyse() {
    var a = []; try { a = JSON.parse(localStorage.getItem('vialp_daily') || '[]') || []; } catch (e) {}
    a = a.filter(function (r) { return r && r.day; });
    if (!a.length) return null;
    var last = a.reduce(function (m, r) { return r.day > m ? r.day : m; }, '');
    var on = [], off = [];
    a.forEach(function (r) {
      if (dd(r.day, last) >= WIN) return;
      var b = null, w = null;
      if (r.swin) { b = mins(r.swin.on); w = mins(r.swin.off); }
      if ((b == null || w == null) && r.sl) { b = mins(r.sl.bed); w = mins(r.sl.rise); }
      if (b == null || w == null) return;
      if (b < 720) b += 1440;   // уснул(а) после полуночи
      if (w < 180 || w > 900) return;   // подъём вне 3:00–15:00 — сменная работа/ошибка, не считаем
      on.push(b); off.push(w);
    });
    if (on.length < MIN_N) return null;
    return { n: on.length, on: stat(on), off: stat(off) };
  }

  // ── строки ×12 (русский — канон) ──
  var S = {
    card_t: {ru:'Ритм сна',uk:'Ритм сну',en:'Sleep rhythm',es:'Ritmo de sueño',de:'Schlafrhythmus',pt:'Ritmo do sono',fr:'Rythme de sommeil',pl:'Rytm snu',it:'Ritmo del sonno',he:'קצב השינה',ja:'睡眠のリズム',ko:'수면 리듬'},
    on: {ru:'Засыпаете обычно около {t} — разброс ±{s} мин.',uk:'Засинаєте зазвичай близько {t} — розкид ±{s} хв.',en:'You usually fall asleep around {t} — give or take {s} min.',es:'Sueles dormirte hacia las {t}, con una variación de ±{s} min.',de:'Du schläfst meist gegen {t} ein — Schwankung ±{s} Min.',pt:'Você costuma adormecer por volta das {t} — variação de ±{s} min.',fr:'Vous vous endormez en général vers {t} — à ±{s} min près.',pl:'Zwykle zasypiasz około {t} — rozrzut ±{s} min.',it:'Di solito ti addormenti verso le {t} — con uno scarto di ±{s} min.',he:'בדרך כלל נרדמים בסביבות {t} — פיזור של ±{s} דק׳.',ja:'ふだんの入眠は{t}ごろ — ばらつき±{s}分。',ko:'보통 {t}쯤 잠들어요 — 편차 ±{s}분.'},
    off: {ru:'Просыпаетесь около {t} — разброс ±{s} мин.',uk:'Прокидаєтеся близько {t} — розкид ±{s} хв.',en:'You wake up around {t} — give or take {s} min.',es:'Te despiertas hacia las {t}, con una variación de ±{s} min.',de:'Du wachst gegen {t} auf — Schwankung ±{s} Min.',pt:'Você acorda por volta das {t} — variação de ±{s} min.',fr:'Vous vous réveillez vers {t} — à ±{s} min près.',pl:'Budzisz się około {t} — rozrzut ±{s} min.',it:'Ti svegli verso le {t} — con uno scarto di ±{s} min.',he:'מתעוררים בסביבות {t} — פיזור של ±{s} דק׳.',ja:'起床は{t}ごろ — ばらつき±{s}分。',ko:'{t}쯤 일어나요 — 편차 ±{s}분.'},
    base: {ru:'По последним {n} ночам.',uk:'За останніми {n} ночами.',en:'Based on your last {n} nights.',es:'Según tus últimas {n} noches.',de:'Nach deinen letzten {n} Nächten.',pt:'Com base nas suas últimas {n} noites.',fr:'D’après vos {n} dernières nuits.',pl:'Na podstawie ostatnich {n} nocy.',it:'In base alle tue ultime {n} notti.',he:'לפי {n} הלילות האחרונים.',ja:'直近{n}晩のデータより。',ko:'최근 {n}일 밤 기준.'},
    v_ok: {ru:'Ритм ровный — это одна из самых полезных привычек для сна и самочувствия. Так держать.',uk:'Ритм рівний — це одна з найкорисніших звичок для сну й самопочуття. Так тримати.',en:'Your rhythm is steady — one of the most helpful habits for sleep and wellbeing. Keep it up.',es:'Tu ritmo es estable: uno de los hábitos más útiles para el sueño y el bienestar. Sigue así.',de:'Dein Rhythmus ist gleichmäßig — eine der hilfreichsten Gewohnheiten für Schlaf und Wohlbefinden. Weiter so.',pt:'Seu ritmo está regular — um dos hábitos mais úteis para o sono e o bem-estar. Continue assim.',fr:'Votre rythme est régulier — l’une des habitudes les plus utiles pour le sommeil et le bien-être. Continuez ainsi.',pl:'Rytm jest równy — to jeden z najbardziej pomocnych nawyków dla snu i samopoczucia. Tak trzymaj.',it:'Il tuo ritmo è regolare — una delle abitudini più utili per sonno e benessere. Continua così.',he:'הקצב יציב — זה אחד ההרגלים המועילים ביותר לשינה ולתחושה הכללית. המשיכו כך.',ja:'リズムは安定しています — 睡眠と体調にとって最も役立つ習慣のひとつです。この調子で。',ko:'리듬이 일정해요 — 수면과 컨디션에 가장 도움이 되는 습관 중 하나예요. 계속 이렇게.'},
    v_mid: {ru:'Ритм можно сделать ровнее: попробуйте вставать в одно и то же время ±30 минут — и в выходные тоже.',uk:'Ритм можна зробити рівнішим: спробуйте вставати в один і той самий час ±30 хвилин — і у вихідні теж.',en:'Your rhythm could be steadier: try getting up at the same time, within 30 minutes — weekends too.',es:'Tu ritmo puede ser más estable: intenta levantarte a la misma hora, ±30 minutos, también el fin de semana.',de:'Dein Rhythmus könnte gleichmäßiger sein: Versuch, zur selben Zeit ±30 Minuten aufzustehen — auch am Wochenende.',pt:'Seu ritmo pode ficar mais regular: tente levantar no mesmo horário, ±30 minutos — também nos fins de semana.',fr:'Votre rythme pourrait être plus régulier : essayez de vous lever à la même heure, à 30 minutes près — le week-end aussi.',pl:'Rytm może być równiejszy: spróbuj wstawać o tej samej porze ±30 minut — także w weekendy.',it:'Il ritmo può essere più regolare: prova ad alzarti alla stessa ora, ±30 minuti — anche nel fine settimana.',he:'אפשר לייצב את הקצב: נסו לקום באותה שעה ±30 דקות — גם בסופי שבוע.',ja:'リズムはもう少し整えられます：毎日同じ時刻（±30分）に起きてみましょう — 週末も。',ko:'리듬을 더 일정하게 할 수 있어요: 같은 시간 ±30분에 일어나 보세요 — 주말에도.'},
    v_bad: {ru:'Ритм заметно скачет. Самый простой шаг — подъём в одно и то же время ±30 минут каждый день: тело быстрее настраивает сон само. Его можно взять в «Фокусе недели».',uk:'Ритм помітно скаче. Найпростіший крок — підйом в один і той самий час ±30 хвилин щодня: тіло швидше налаштовує сон саме. Його можна взяти у «Фокусі тижня».',en:'Your rhythm jumps around quite a bit. The simplest step is getting up at the same time every day, within 30 minutes — your body then tunes your sleep by itself. You can take it in “Focus of the week”.',es:'Tu ritmo varía bastante. El paso más sencillo es levantarte a la misma hora cada día, ±30 minutos: el cuerpo ajusta el sueño solo. Puedes elegirlo en «Foco de la semana».',de:'Dein Rhythmus schwankt deutlich. Der einfachste Schritt: jeden Tag zur selben Zeit ±30 Minuten aufstehen — dann stellt der Körper den Schlaf selbst ein. Du findest ihn im „Fokus der Woche“.',pt:'Seu ritmo varia bastante. O passo mais simples é levantar no mesmo horário todos os dias, ±30 minutos — o corpo ajusta o sono sozinho. Você pode escolhê-lo no «Foco da semana».',fr:'Votre rythme varie nettement. L’étape la plus simple : vous lever chaque jour à la même heure, à 30 minutes près — le corps règle alors le sommeil tout seul. Vous pouvez la choisir dans « Focus de la semaine ».',pl:'Rytm wyraźnie skacze. Najprostszy krok to wstawanie codziennie o tej samej porze ±30 minut — ciało samo szybciej ustawia sen. Możesz go wybrać w „Fokusie tygodnia”.',it:'Il ritmo cambia parecchio. Il passo più semplice è alzarsi ogni giorno alla stessa ora, ±30 minuti: il corpo regola il sonno da solo. Puoi sceglierlo nel «Focus della settimana».',he:'הקצב קופץ לא מעט. הצעד הפשוט ביותר — לקום כל יום באותה שעה ±30 דקות: הגוף מכוונן את השינה בעצמו. אפשר לבחור בו ב״מיקוד השבוע״.',ja:'リズムがかなりばらついています。いちばん簡単なのは、毎日同じ時刻（±30分）に起きること — 体が自然に睡眠を整えます。「今週のフォーカス」で選べます。',ko:'리듬이 꽤 들쭉날쭉해요. 가장 쉬운 단계는 매일 같은 시간 ±30분에 일어나는 것 — 몸이 스스로 수면을 맞춰요. ‘이번 주 포커스’에서 고를 수 있어요.'},
    why: {ru:'Почему это важно: в большом исследовании UK Biobank (Windred, 2024) регулярность сна была связана со здоровьем сильнее, чем его длительность.',uk:'Чому це важливо: у великому дослідженні UK Biobank (Windred, 2024) регулярність сну була повʼязана зі здоровʼям сильніше, ніж його тривалість.',en:'Why it matters: in the large UK Biobank study (Windred, 2024), sleep regularity was linked to health more strongly than sleep duration.',es:'Por qué importa: en el gran estudio UK Biobank (Windred, 2024), la regularidad del sueño se relacionó con la salud más que su duración.',de:'Warum das wichtig ist: In der großen UK-Biobank-Studie (Windred, 2024) hing Schlafregelmäßigkeit stärker mit der Gesundheit zusammen als die Schlafdauer.',pt:'Por que importa: no grande estudo UK Biobank (Windred, 2024), a regularidade do sono esteve mais ligada à saúde do que a sua duração.',fr:'Pourquoi c’est important : dans la grande étude UK Biobank (Windred, 2024), la régularité du sommeil était plus liée à la santé que sa durée.',pl:'Dlaczego to ważne: w dużym badaniu UK Biobank (Windred, 2024) regularność snu była silniej związana ze zdrowiem niż jego długość.',it:'Perché conta: nel grande studio UK Biobank (Windred, 2024) la regolarità del sonno era legata alla salute più della sua durata.',he:'למה זה חשוב: במחקר הגדול UK Biobank ‏(Windred, 2024) סדירות השינה הייתה קשורה לבריאות יותר מאורך השינה.',ja:'大切な理由：大規模研究UK Biobank（Windred、2024）では、睡眠の規則性は睡眠時間よりも健康と強く関連していました。',ko:'왜 중요할까요: 대규모 UK Biobank 연구(Windred, 2024)에서 수면의 규칙성은 수면 시간보다 건강과 더 강하게 연관됐어요.'}
  };

  function card() {
    var box = $('rdSleepReg'); if (!box) return;
    var r = null; try { r = analyse(); } catch (e) { r = null; }
    if (!r) { box.innerHTML = ''; return; }
    var sw = Math.round(r.off.sd), so = Math.round(r.on.sd), worst = Math.max(sw, so);
    var v = worst <= 30 ? 'v_ok' : worst <= 60 ? 'v_mid' : 'v_bad';
    box.innerHTML = '<div class="sl-card"><div class="sl-h">🕰 ' + esc(t('card_t')) + '</div>'
      + '<div class="sl-tx">' + esc(fill(t('on'), { t: hm(r.on.m), s: so })) + '</div>'
      + '<div class="sl-tx">' + esc(fill(t('off'), { t: hm(r.off.m), s: sw })) + '</div>'
      + '<div class="sl-lbl">' + esc(fill(t('base'), { n: r.n })) + '</div>'
      + '<div class="sl-note">' + esc(t(v)) + '</div>'
      + '<div class="sl-note">' + esc(t('why')) + '</div></div>';
  }

  var css = document.createElement('style');
  css.textContent = '#rdSleepReg:empty{display:none;}#rdSleepReg{margin:12px 0;}';
  document.head.appendChild(css);
  window.vialSleepReg = { card: card, analyse: analyse };
  card();
})();
