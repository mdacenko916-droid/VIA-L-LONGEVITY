/* VIA·L — «Как меняются ваши циклы» (2026-12-14, трек «Исследование», идея 2 — доказанная часть в продукт).
   Карточка в шаге 1 разбора (#rdCycles), под плашкой фазы. Код, без ИИ, на устройстве. Только VIA-L (женщины): ADAM-L файл не грузит.

   Данные: журнал начал цикла vialp_cycle_starts (до 12 дат, _cycLogStart) + profile.lastperiod.
   Показываем столбиками длины последних ≤10 циклов и одну фразу «так часто бывает…» — без прогноза, процентов и «ваша стадия — …».
   Один выпавший цикл (две разницы подряд в разные стороны) — один случай. После промежутка ≥365 дней фраз о переходе нет.
   Пауза 60–364 дня (между отметками или сейчас) — сначала один вопрос «не было или не отмечали?» (vial_cyc_gaps {'нач|кон' или 'нач|open': real|miss});
   до ответа «не было» фразы о поздней части нет; «не отмечала» — промежуток не цикл (столбик «?», без сравнений).
   Пауза ≥60 дней сейчас без контрацепции/МГТ/операции — строка «если беременность возможна — сделайте тест».
   Год без месячных сейчас — «так обычно определяют наступление менопаузы» (не «поздняя часть»).
   Опора — STRAW+10 (Harlow 2012, J Clin Endocrinol Metab, PMID 22344196):
     • ранняя часть перехода — СТОЙКАЯ разница ≥7 дней между соседними циклами: повтор в пределах 10 циклов (≥2 раза), одна пара — не признак;
     • поздняя часть — перерыв ≥60 дней;
     • признаки стадий — только с 40 лет (моложе — нейтрально «покажите врачу»).
   Меньше 3 длин (4 отметок) — «Отмечайте начало цикла…».
   Контрацепция (meds: cycle_factor), МГТ (supplements: hrt), операция (meno_surgical) — карточку НЕ прячем, а показываем с пояснением,
   фраз о стадии не даём.
   Сигналы врачу (уходят и в «Подготовку к визиту», doctor-visit.js → vialCycles.say()):
     • кровотечение после ≥12 месяцев без месячных (промежуток ≥365 дней, закончившийся за последний год; на МГТ — это задача therapy.js);
     • 2+ цикла подряд короче 21 дня (не на контрацепции/МГТ);
     • очень обильные/долгие месячные (анкета: heavy_period = yes).
   • кровь вне месячных (кнопка в «Цикл сегодня» → vialp_spot; за 120 дней, кроме дней 0–7 от начала цикла; при cycle_status=absent — любая).
   Правишь русский — правь все 12 языков. Иврит — мн. ч. */
(function () {
  var DAY = 864e5, MAXN = 10;

  function L() { return (typeof lang !== 'undefined' && lang) ? lang : 'en'; }
  function tr(o) { return (o && (o[L()] || o.en)) || ''; }
  function t(k) { return tr(S[k]); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function dd(a, b) { return Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / DAY); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function radio(n) { try { return (typeof getRadio === 'function' && getRadio(n)) || ''; } catch (e) { return ''; } }

  function analyse() {
    var P = J('vialp_profile', {}) || {};
    if (window.DV_SEX === 'male' || P.gender === 'male' || radio('gender') === 'male') return null;
    var st = (J('vialp_cycle_starts', []) || []).filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); });
    var lp = P.lastperiod;
    if (/^\d{4}-\d{2}-\d{2}$/.test(lp || '') && !st.some(function (d) { return Math.abs(dd(d, lp)) < 15; })) st.push(lp);
    st.sort();
    var lens = [];
    for (var i = 1; i < st.length; i++) lens.push({ n: dd(st[i - 1], st[i]), start: st[i - 1], end: st[i] });
    lens = lens.slice(-MAXN);
    var now = today(), last = st.length ? st[st.length - 1] : '', since = last ? dd(last, now) : null;
    var meds = P.meds || [], sup = P.supplements || [];
    var ctx = P.meno_surgical === 'yes' ? 'surg' : sup.indexOf('hrt') >= 0 ? 'hrt' : meds.indexOf('cycle_factor') >= 0 ? 'contra' : '';
    var cs = radio('cycle_status') || P.cycle_status || '';
    var age = parseInt(P.age) || 0;

    // Пауза 60–364 дня может быть пропущенной отметкой, а не пропуском месячных — спрашиваем один раз (vial_cyc_gaps).
    // Ответ «не отмечала» — этот промежуток не цикл: не столбик-длина, не признак, не сравнение с соседями.
    var GA = J('vial_cyc_gaps', {}) || {}, pend = null, gap = false;
    lens.forEach(function (x) {
      x.key = x.start + '|' + x.end;
      if (x.n >= 60 && x.n < 365) { x.ans = GA[x.key] || ''; if (x.ans === 'real') gap = true; else if (!x.ans && !pend) pend = { key: x.key, a: x.start, b: x.end }; }
    });
    var openGap = since != null && since >= 60 && since < 365 && cs !== 'absent' && ctx !== 'surg';
    var openAns = openGap ? (GA[last + '|open'] || '') : '';
    if (openGap && !ctx) { if (openAns === 'real') gap = true; else if (!openAns && !pend) pend = { key: last + '|open', a: last, b: '' }; }
    var ok = lens.filter(function (x) { return x.ans !== 'miss'; });

    // признаки (только по естественному циклу)
    var jumps = 0, pat = '';
    // один выпавший цикл (28 → 37 → 30) даёт две разницы подряд в разные стороны — это ОДИН случай, не повтор;
    // соседи через «не отмечала» не сравниваются
    for (var j = 1; j < lens.length; j++) {
      if (lens[j].n >= 60 || lens[j - 1].n >= 60) continue;   // перерыв — отдельный признак (или «не отмечала»), не «разница соседних»
      var dj = lens[j].n - lens[j - 1].n; if (Math.abs(dj) < 7) continue;
      jumps++;
      if (j + 1 < lens.length && lens[j + 1].n < 60) { var dn = lens[j + 1].n - lens[j].n; if (Math.abs(dn) >= 7 && (dn > 0) !== (dj > 0)) j++; }
    }
    var post = lens.some(function (x) { return x.n >= 365; });   // был год без месячных — о переходе уже не говорим
    if (!ctx && !post && ok.length >= 3) {
      if (age && age < 40) pat = (jumps >= 2 || gap) ? 'p_var' : jumps === 1 ? 'p_one' : 'p_even';
      else pat = gap ? 'p_gap' : jumps >= 2 ? 'p_early' : jumps === 1 ? 'p_one' : 'p_even';
    }
    // год без месячных — это уже определение менопаузы (STRAW+10), не «поздняя часть перехода»
    var meno = !ctx && since != null && since >= 365;
    if (pend && !gap) pat = '';   // сначала ответ на вопрос «не было или не отмечали?», потом вывод
    if (meno) { pat = 'p_meno'; pend = null; }
    // пауза ≥60 дней сейчас, без контрацепции/МГТ/операции — беременность ещё возможна: мягкая строка про тест
    var preg = !ctx && openGap && openAns !== 'miss';

    // сигналы врачу
    var sig = [];
    if (ctx !== 'hrt' && lens.some(function (x) { return x.n >= 365 && dd(x.end, now) <= 365; })) sig.push('pmb');
    if (!ctx) {
      var run = 0, best = 0, shortList = [];
      ok.slice(-6).forEach(function (x) { if (x.n < 21) { run++; shortList.push(x.n); } else run = 0; if (run > best) best = run; });
      if (best >= 2) sig.push('short');
    }
    if (P.heavy_period === 'yes') sig.push('heavy');
    // кровь вне месячных (кнопка в «Цикл сегодня», vialp_spot): за 120 дней, кроме дней 0–7 от отмеченного начала цикла
    var spots = (J('vialp_spot', []) || []).filter(function (d) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || dd(d, now) > 120) return false;
      return !st.some(function (x) { var k = dd(x, d); return k >= 0 && k <= 7; });
    });
    if (spots.length) sig.unshift('spot');

    return { lens: lens, ok: ok.length, since: since, starts: st.length, ctx: ctx, cs: cs, pat: pat, sig: sig, spots: spots, shorts: (shortList || []), pend: pend, preg: preg, meno: meno };
  }

  // ── строки ×12 (русский — канон) ──
  var S = {
    card_t: {ru:'Как меняются ваши циклы',uk:'Як змінюються ваші цикли',en:'How your cycles are changing',es:'Cómo cambian tus ciclos',de:'Wie sich Ihre Zyklen verändern',pt:'Como os seus ciclos estão mudando',fr:'Comment vos cycles évoluent',pl:'Jak zmieniają się Twoje cykle',it:'Come cambiano i tuoi cicli',he:'איך המחזורים שלכם משתנים',ja:'あなたの周期の変化',ko:'주기가 어떻게 바뀌고 있는지'},
    lbl: {ru:'Длина последних циклов, дней',uk:'Тривалість останніх циклів, днів',en:'Length of your recent cycles, days',es:'Duración de tus últimos ciclos, días',de:'Länge Ihrer letzten Zyklen, Tage',pt:'Duração dos seus últimos ciclos, dias',fr:'Durée de vos derniers cycles, jours',pl:'Długość ostatnich cykli, dni',it:'Durata degli ultimi cicli, giorni',he:'אורך המחזורים האחרונים, ימים',ja:'最近の周期の長さ（日）',ko:'최근 주기 길이(일)'},
    now: {ru:'Сейчас: {n}-й день цикла.',uk:'Зараз: {n}-й день циклу.',en:'Now: day {n} of your cycle.',es:'Ahora: día {n} del ciclo.',de:'Jetzt: Tag {n} des Zyklus.',pt:'Agora: dia {n} do ciclo.',fr:'Aujourd’hui : jour {n} du cycle.',pl:'Teraz: {n}. dzień cyklu.',it:'Ora: giorno {n} del ciclo.',he:'עכשיו: יום {n} במחזור.',ja:'現在：周期の{n}日目。',ko:'현재: 주기 {n}일째.'},
    wait: {ru:'Отмечайте начало цикла — через пару месяцев здесь появится картина.',uk:'Позначайте початок циклу — за кілька місяців тут з’явиться картина.',en:'Keep marking the start of your period — in a couple of months the picture will appear here.',es:'Sigue marcando el inicio del ciclo: en un par de meses aquí aparecerá el panorama.',de:'Markieren Sie weiter den Beginn Ihres Zyklus — in ein paar Monaten erscheint hier das Bild.',pt:'Continue marcando o início do ciclo — em alguns meses o quadro vai aparecer aqui.',fr:'Continuez à noter le début de vos règles — dans quelques mois, le tableau apparaîtra ici.',pl:'Zaznaczaj początek cyklu — za kilka miesięcy pojawi się tu obraz.',it:'Continua a segnare l’inizio del ciclo: tra un paio di mesi qui apparirà il quadro.',he:'המשיכו לסמן את תחילת המחזור — בעוד חודשיים בערך תופיע כאן התמונה.',ja:'生理の開始日を記録し続けてください。2〜3か月でここに全体像が表示されます。',ko:'생리 시작일을 계속 기록해 주세요. 두어 달 뒤 여기에 흐름이 보입니다.'},
    wait_n: {ru:'Отмечено начал цикла: {n} из 4.',uk:'Позначено початків циклу: {n} з 4.',en:'Period starts marked: {n} of 4.',es:'Inicios de ciclo marcados: {n} de 4.',de:'Markierte Zyklusbeginne: {n} von 4.',pt:'Inícios de ciclo marcados: {n} de 4.',fr:'Débuts de cycle notés : {n} sur 4.',pl:'Zaznaczone początki cyklu: {n} z 4.',it:'Inizi del ciclo segnati: {n} su 4.',he:'תחילות מחזור שסומנו: {n} מתוך 4.',ja:'記録した周期の開始：4回中{n}回。',ko:'기록한 주기 시작: 4번 중 {n}번.'},
    p_even: {ru:'Циклы ровные: соседние отличаются меньше чем на 7 дней.',uk:'Цикли рівні: сусідні відрізняються менш ніж на 7 днів.',en:'Your cycles are steady: neighbouring cycles differ by less than 7 days.',es:'Tus ciclos son regulares: los consecutivos se diferencian en menos de 7 días.',de:'Ihre Zyklen sind gleichmäßig: benachbarte unterscheiden sich um weniger als 7 Tage.',pt:'Os seus ciclos estão estáveis: ciclos seguidos diferem menos de 7 dias.',fr:'Vos cycles sont réguliers : deux cycles voisins diffèrent de moins de 7 jours.',pl:'Cykle są równe: sąsiednie różnią się o mniej niż 7 dni.',it:'I tuoi cicli sono regolari: quelli vicini differiscono di meno di 7 giorni.',he:'המחזורים יציבים: מחזורים סמוכים שונים בפחות מ־7 ימים.',ja:'周期は安定しています。隣り合う周期の差は7日未満です。',ko:'주기가 고릅니다. 이웃한 주기 차이가 7일 미만입니다.'},
    p_one: {ru:'Один раз длина изменилась на 7 дней и больше. Один такой случай ещё ни о чём не говорит — так бывает от стресса, болезни, поездок.',uk:'Один раз тривалість змінилася на 7 днів і більше. Один такий випадок ще ні про що не говорить — так буває від стресу, хвороби, поїздок.',en:'Once, the length changed by 7 days or more. A single change like this doesn’t mean much on its own — stress, illness or travel can do it.',es:'Una vez la duración cambió 7 días o más. Un solo caso así no dice nada por sí mismo: pasa con el estrés, una enfermedad o un viaje.',de:'Einmal hat sich die Länge um 7 Tage oder mehr verändert. Ein einzelner Fall sagt noch nichts — das kommt bei Stress, Krankheit oder Reisen vor.',pt:'Uma vez a duração mudou 7 dias ou mais. Um único caso assim não diz nada por si só — acontece com estresse, doença ou viagens.',fr:'Une fois, la durée a changé de 7 jours ou plus. Un seul cas ne veut encore rien dire : le stress, une maladie ou un voyage peuvent le provoquer.',pl:'Raz długość zmieniła się o 7 dni lub więcej. Jeden taki przypadek jeszcze o niczym nie świadczy — zdarza się przy stresie, chorobie, podróży.',it:'Una volta la durata è cambiata di 7 giorni o più. Un solo caso non dice ancora nulla: succede con stress, malattia o viaggi.',he:'פעם אחת האורך השתנה ב־7 ימים או יותר. מקרה אחד כזה עדיין לא אומר דבר — זה קורה בגלל מתח, מחלה או נסיעות.',ja:'一度だけ周期の長さが7日以上変わりました。一度だけなら特に意味はありません。ストレス、体調不良、旅行などでも起こります。',ko:'한 번 주기 길이가 7일 이상 바뀌었습니다. 한 번만으로는 별 의미가 없습니다 — 스트레스, 질병, 여행으로도 생깁니다.'},
    p_early: {ru:'Длина циклов уже несколько раз менялась на 7 дней и больше. Так часто бывает в начале перехода к менопаузе.',uk:'Тривалість циклів уже кілька разів змінювалася на 7 днів і більше. Так часто буває на початку переходу до менопаузи.',en:'Your cycle length has changed by 7 days or more several times. This often happens at the start of the transition to menopause.',es:'La duración de tus ciclos ya ha cambiado 7 días o más varias veces. Esto suele pasar al inicio de la transición a la menopausia.',de:'Die Zykluslänge hat sich schon mehrmals um 7 Tage oder mehr verändert. Das ist häufig zu Beginn des Übergangs in die Menopause.',pt:'A duração dos ciclos já mudou 7 dias ou mais várias vezes. Isso costuma acontecer no início da transição para a menopausa.',fr:'La durée de vos cycles a déjà changé plusieurs fois de 7 jours ou plus. C’est fréquent au début de la transition vers la ménopause.',pl:'Długość cykli już kilka razy zmieniła się o 7 dni lub więcej. Tak często bywa na początku przejścia do menopauzy.',it:'La durata dei cicli è già cambiata più volte di 7 giorni o più. Succede spesso all’inizio della transizione verso la menopausa.',he:'אורך המחזורים כבר השתנה כמה פעמים ב־7 ימים או יותר. זה קורה לעיתים קרובות בתחילת המעבר לגיל המעבר.',ja:'周期の長さがすでに何度か7日以上変わっています。閉経への移行が始まる頃によく見られることです。',ko:'주기 길이가 이미 여러 번 7일 이상 바뀌었습니다. 폐경으로 넘어가는 초기에 흔히 나타나는 모습입니다.'},
    p_gap: {ru:'Был перерыв между месячными 60 дней и больше. Так часто бывает на более поздней части перехода к менопаузе.',uk:'Була перерва між місячними 60 днів і більше. Так часто буває на пізнішій частині переходу до менопаузи.',en:'There was a gap of 60 days or more between periods. This often happens in the later part of the transition to menopause.',es:'Hubo una pausa de 60 días o más entre reglas. Esto suele pasar en la parte más avanzada de la transición a la menopausia.',de:'Zwischen zwei Perioden lagen 60 Tage oder mehr. Das ist häufig im späteren Teil des Übergangs in die Menopause.',pt:'Houve um intervalo de 60 dias ou mais entre menstruações. Isso costuma acontecer na fase mais avançada da transição para a menopausa.',fr:'Il y a eu un intervalle de 60 jours ou plus entre deux règles. C’est fréquent dans la partie plus tardive de la transition vers la ménopause.',pl:'Była przerwa między miesiączkami 60 dni lub dłuższa. Tak często bywa w późniejszej części przejścia do menopauzy.',it:'C’è stata una pausa di 60 giorni o più tra le mestruazioni. Succede spesso nella parte più avanzata della transizione verso la menopausa.',he:'היה פער של 60 ימים או יותר בין וסת לווסת. זה קורה לעיתים קרובות בחלק המאוחר יותר של המעבר לגיל המעבר.',ja:'生理と生理の間が60日以上空いたことがあります。閉経への移行の後半によく見られることです。',ko:'생리 사이 간격이 60일 이상이었던 적이 있습니다. 폐경으로 넘어가는 후반부에 흔히 나타나는 모습입니다.'},
    p_var: {ru:'Длина циклов заметно меняется. Эту картину полезно показать врачу.',uk:'Тривалість циклів помітно змінюється. Цю картину корисно показати лікарю.',en:'Your cycle length changes noticeably. It’s worth showing this picture to a doctor.',es:'La duración de tus ciclos cambia de forma notable. Vale la pena enseñarle este panorama a tu médico.',de:'Ihre Zykluslänge schwankt deutlich. Es lohnt sich, dieses Bild einer Ärztin oder einem Arzt zu zeigen.',pt:'A duração dos ciclos muda bastante. Vale a pena mostrar este quadro ao médico.',fr:'La durée de vos cycles varie nettement. Il est utile de montrer ce tableau à un médecin.',pl:'Długość cykli wyraźnie się zmienia. Warto pokazać ten obraz lekarzowi.',it:'La durata dei cicli cambia in modo evidente. È utile mostrare questo quadro al medico.',he:'אורך המחזורים משתנה באופן בולט. כדאי להראות את התמונה הזו לרופא.',ja:'周期の長さがはっきり変動しています。この記録を医師に見せるとよいでしょう。',ko:'주기 길이가 눈에 띄게 바뀝니다. 이 기록을 의사에게 보여 주는 것이 좋습니다.'},
    ctx_contra: {ru:'Вы отметили гормональную контрацепцию. Кровотечения на ней задаёт препарат, поэтому по ним нельзя судить, как меняется ваш собственный цикл. Отметки сохраняются — пригодятся, если прекратите приём.',uk:'Ви позначили гормональну контрацепцію. Кровотечі на ній задає препарат, тому за ними не можна судити, як змінюється ваш власний цикл. Позначки зберігаються — знадобляться, якщо припините прийом.',en:'You noted hormonal contraception. On it, bleeding is set by the medication, so it can’t show how your own cycle is changing. Your marks are kept — they’ll be useful if you stop.',es:'Indicaste anticoncepción hormonal. Con ella, los sangrados los marca el fármaco, así que no muestran cómo cambia tu propio ciclo. Las marcas se guardan: servirán si la dejas.',de:'Sie haben hormonelle Verhütung angegeben. Die Blutungen bestimmt dabei das Präparat, deshalb zeigen sie nicht, wie sich Ihr eigener Zyklus verändert. Ihre Einträge bleiben gespeichert — nützlich, falls Sie absetzen.',pt:'Você indicou contracepção hormonal. Com ela, os sangramentos são definidos pelo medicamento, por isso não mostram como o seu próprio ciclo está mudando. As marcações ficam guardadas — serão úteis se parar.',fr:'Vous avez indiqué une contraception hormonale. Les saignements sont alors réglés par le médicament : ils ne montrent pas l’évolution de votre propre cycle. Vos repères sont conservés — utiles si vous arrêtez.',pl:'Zaznaczono antykoncepcję hormonalną. Krwawienia wyznacza wtedy lek, więc nie pokazują, jak zmienia się Twój własny cykl. Zapisy zostają — przydadzą się po odstawieniu.',it:'Hai indicato una contraccezione ormonale. Con essa i sanguinamenti li regola il farmaco, quindi non mostrano come cambia il tuo ciclo. I segni restano salvati: serviranno se smetti.',he:'סימנתם אמצעי מניעה הורמונלי. בזמן השימוש הדימומים נקבעים על ידי התכשיר, ולכן הם לא מראים איך המחזור שלכם עצמו משתנה. הסימונים נשמרים — הם יועילו אם תפסיקו.',ja:'ホルモン避妊薬の使用が記録されています。服用中の出血は薬によって決まるため、ご自身の周期の変化はわかりません。記録は保存され、服用をやめたときに役立ちます。',ko:'호르몬 피임을 한다고 표시하셨습니다. 이때 출혈은 약이 정하므로 본래 주기의 변화를 알 수 없습니다. 기록은 저장되며 복용을 멈추면 도움이 됩니다.'},
    ctx_hrt: {ru:'Вы отметили гормональную терапию (МГТ). На ней ритм кровотечений во многом задаёт схема приёма, поэтому по нему нельзя судить о вашем собственном цикле. Кровянистые выделения после первых 3 месяцев терапии — повод сказать врачу.',uk:'Ви позначили гормональну терапію (МГТ). На ній ритм кровотеч багато в чому задає схема прийому, тому за ним не можна судити про ваш власний цикл. Кров’янисті виділення після перших 3 місяців терапії — привід сказати лікарю.',en:'You noted hormone therapy (HRT). On it, the bleeding pattern is largely set by the regimen, so it can’t show how your own cycle is changing. Spotting or bleeding after the first 3 months of therapy is a reason to tell your doctor.',es:'Indicaste terapia hormonal (THM). Con ella, el ritmo de los sangrados depende sobre todo de la pauta, así que no muestra cómo es tu propio ciclo. Un sangrado o manchado después de los primeros 3 meses es motivo para decírselo a tu médico.',de:'Sie haben eine Hormontherapie (HRT) angegeben. Dabei bestimmt vor allem das Einnahmeschema den Blutungsrhythmus — er zeigt also nicht Ihren eigenen Zyklus. Blutungen oder Schmierblutungen nach den ersten 3 Monaten sind ein Grund, es der Ärztin oder dem Arzt zu sagen.',pt:'Você indicou terapia hormonal (TH). Nela, o ritmo dos sangramentos depende muito do esquema, por isso não mostra como é o seu próprio ciclo. Sangramento ou escape após os primeiros 3 meses de terapia é motivo para avisar o médico.',fr:'Vous avez indiqué un traitement hormonal (THM). Le rythme des saignements dépend alors surtout du schéma de prise : il ne montre pas votre propre cycle. Des saignements ou spottings après les 3 premiers mois sont une raison d’en parler au médecin.',pl:'Zaznaczono terapię hormonalną (HTZ). Rytm krwawień wyznacza wtedy głównie schemat przyjmowania, więc nie pokazuje on Twojego własnego cyklu. Plamienie lub krwawienie po pierwszych 3 miesiącach terapii to powód, by powiedzieć lekarzowi.',it:'Hai indicato una terapia ormonale (TOS). Con essa il ritmo dei sanguinamenti dipende soprattutto dallo schema, quindi non mostra il tuo ciclo. Perdite o sanguinamenti dopo i primi 3 mesi di terapia sono un motivo per dirlo al medico.',he:'סימנתם טיפול הורמונלי. בזמן הטיפול קצב הדימומים נקבע בעיקר לפי אופן הנטילה, ולכן הוא אינו מלמד על המחזור שלכם עצמו. הכתמה או דימום אחרי 3 החודשים הראשונים של הטיפול — סיבה לספר לרופא.',ja:'ホルモン療法（HRT）が記録されています。療法中の出血のリズムは主に服用方法で決まるため、ご自身の周期の変化はわかりません。開始から3か月を過ぎての出血・不正出血は医師に伝えてください。',ko:'호르몬 요법(HRT)을 한다고 표시하셨습니다. 요법 중 출혈 리듬은 주로 복용 방식이 정하므로 본래 주기를 보여 주지 않습니다. 요법 시작 3개월 이후의 출혈이나 점상 출혈은 의사에게 알릴 이유입니다.'},
    ctx_surg: {ru:'Вы отметили операцию. После неё по длине циклов нельзя судить о переходе к менопаузе, поэтому выводов здесь не делаем. Если появилось кровотечение — сообщите врачу.',uk:'Ви позначили операцію. Після неї за тривалістю циклів не можна судити про перехід до менопаузи, тому висновків тут не робимо. Якщо з’явилася кровотеча — повідомте лікаря.',en:'You noted surgery. After it, cycle length can’t show the transition to menopause, so we draw no conclusions here. If any bleeding appears, tell your doctor.',es:'Indicaste una operación. Después de ella, la duración de los ciclos no permite valorar la transición a la menopausia, así que aquí no sacamos conclusiones. Si aparece un sangrado, díselo a tu médico.',de:'Sie haben eine Operation angegeben. Danach lässt die Zykluslänge keinen Schluss auf den Übergang in die Menopause zu — hier ziehen wir daher keine Schlüsse. Bei einer Blutung sagen Sie es bitte der Ärztin oder dem Arzt.',pt:'Você indicou uma cirurgia. Depois dela, a duração dos ciclos não permite avaliar a transição para a menopausa, por isso aqui não tiramos conclusões. Se surgir sangramento, avise o médico.',fr:'Vous avez indiqué une opération. Après celle-ci, la durée des cycles ne permet pas de juger la transition vers la ménopause : nous ne tirons donc pas de conclusion ici. En cas de saignement, parlez-en au médecin.',pl:'Zaznaczono operację. Po niej długość cykli nie mówi o przejściu do menopauzy, więc nie wyciągamy tu wniosków. Jeśli pojawi się krwawienie — powiedz lekarzowi.',it:'Hai indicato un intervento. Dopo di esso la durata dei cicli non permette di valutare la transizione verso la menopausa, quindi qui non traiamo conclusioni. Se compare un sanguinamento, dillo al medico.',he:'סימנתם ניתוח. אחריו אורך המחזורים לא מלמד על המעבר לגיל המעבר, ולכן איננו מסיקים כאן מסקנות. אם מופיע דימום — ספרו לרופא.',ja:'手術が記録されています。手術後は周期の長さから閉経への移行を判断できないため、ここでは結論を出しません。出血があれば医師に伝えてください。',ko:'수술을 받았다고 표시하셨습니다. 수술 후에는 주기 길이로 폐경 이행을 판단할 수 없어 여기서는 결론을 내리지 않습니다. 출혈이 생기면 의사에게 알려 주세요.'},
    q_gap: {ru:'Между {a} и {b} месячных не было — или вы просто не отмечали?',uk:'Між {a} і {b} місячних не було — чи ви просто не позначали?',en:'Between {a} and {b} — did you have no periods, or just not mark them?',es:'Entre el {a} y el {b}, ¿no tuviste la regla o simplemente no la marcaste?',de:'Zwischen {a} und {b} — hatten Sie keine Periode, oder haben Sie sie nur nicht eingetragen?',pt:'Entre {a} e {b}, não houve menstruação ou você só não marcou?',fr:'Entre le {a} et le {b}, n’avez-vous pas eu de règles, ou simplement pas noté ?',pl:'Między {a} a {b} nie było miesiączki — czy po prostu nie została zaznaczona?',it:'Tra il {a} e il {b} non hai avuto le mestruazioni, o semplicemente non le hai segnate?',he:'בין {a} ל־{b} לא הייתה וסת — או שפשוט לא סימנתם?',ja:'{a}から{b}の間、生理はなかったのですか？それとも記録していなかっただけですか？',ko:'{a}부터 {b}까지 생리가 없었나요, 아니면 기록하지 않으셨나요?'},
    q_open: {ru:'С {a} месячных не было — или вы просто не отмечали?',uk:'З {a} місячних не було — чи ви просто не позначали?',en:'Since {a} — have you had no periods, or just not marked them?',es:'Desde el {a}, ¿no has tenido la regla o simplemente no la has marcado?',de:'Seit {a} — hatten Sie keine Periode, oder haben Sie sie nur nicht eingetragen?',pt:'Desde {a}, não houve menstruação ou você só não marcou?',fr:'Depuis le {a}, n’avez-vous pas eu de règles, ou simplement pas noté ?',pl:'Od {a} nie było miesiączki — czy po prostu nie została zaznaczona?',it:'Dal {a} non hai avuto le mestruazioni, o semplicemente non le hai segnate?',he:'מאז {a} לא הייתה וסת — או שפשוט לא סימנתם?',ja:'{a}以降、生理はないのですか？それとも記録していないだけですか？',ko:'{a} 이후 생리가 없었나요, 아니면 기록하지 않으셨나요?'},
    a_real: {ru:'Не было',uk:'Не було',en:'No periods',es:'No tuve',de:'Keine Periode',pt:'Não houve',fr:'Pas de règles',pl:'Nie było',it:'Non le ho avute',he:'לא הייתה',ja:'なかった',ko:'없었어요'},
    a_miss: {ru:'Не отмечала',uk:'Не позначала',en:'Didn’t mark',es:'No la marqué',de:'Nicht eingetragen',pt:'Não marquei',fr:'Pas noté',pl:'Nie zaznaczałam',it:'Non le ho segnate',he:'לא סימנתי',ja:'記録していない',ko:'기록 안 했어요'},
    preg: {ru:'Если беременность возможна — сделайте тест.',uk:'Якщо вагітність можлива — зробіть тест.',en:'If pregnancy is possible, take a test.',es:'Si es posible un embarazo, hazte un test.',de:'Wenn eine Schwangerschaft möglich ist, machen Sie einen Test.',pt:'Se a gravidez for possível, faça um teste.',fr:'Si une grossesse est possible, faites un test.',pl:'Jeśli ciąża jest możliwa — zrób test.',it:'Se una gravidanza è possibile, fai un test.',he:'אם הריון אפשרי — עשו בדיקה.',ja:'妊娠の可能性があれば、検査薬で確認してください。',ko:'임신 가능성이 있다면 테스트를 해 보세요.'},
    p_meno: {ru:'Прошёл год без месячных — так обычно определяют наступление менопаузы.',uk:'Минув рік без місячних — так зазвичай визначають настання менопаузи.',en:'A full year without periods — this is how the onset of menopause is usually defined.',es:'Ha pasado un año sin regla: así se suele definir la llegada de la menopausia.',de:'Ein Jahr ohne Periode — so wird der Eintritt der Menopause üblicherweise bestimmt.',pt:'Passou um ano sem menstruação — é assim que se costuma definir a chegada da menopausa.',fr:'Une année sans règles : c’est ainsi qu’on définit habituellement l’arrivée de la ménopause.',pl:'Minął rok bez miesiączki — tak zwykle określa się nadejście menopauzy.',it:'È passato un anno senza mestruazioni: così di solito si definisce l’arrivo della menopausa.',he:'עברה שנה בלי וסת — כך בדרך כלל מגדירים את הגעת גיל המעבר (מנופאוזה).',ja:'生理のない状態が1年続きました。一般的に、これをもって閉経とします。',ko:'생리 없이 1년이 지났습니다 — 보통 이것으로 폐경을 정의합니다.'},
    src_meno: {ru:'По шкале STRAW+10 (Harlow, 2012): менопауза — 12 месяцев без месячных. Кровотечение после этого — повод сразу сказать врачу.',uk:'За шкалою STRAW+10 (Harlow, 2012): менопауза — 12 місяців без місячних. Кровотеча після цього — привід одразу сказати лікарю.',en:'STRAW+10 scale (Harlow, 2012): menopause = 12 months without periods. Any bleeding after that is a reason to tell your doctor right away.',es:'Escala STRAW+10 (Harlow, 2012): menopausia = 12 meses sin regla. Un sangrado después es motivo para decírselo enseguida al médico.',de:'STRAW+10-Skala (Harlow, 2012): Menopause = 12 Monate ohne Periode. Eine Blutung danach ist ein Grund, es sofort der Ärztin oder dem Arzt zu sagen.',pt:'Escala STRAW+10 (Harlow, 2012): menopausa = 12 meses sem menstruação. Sangramento depois disso é motivo para avisar o médico logo.',fr:'Échelle STRAW+10 (Harlow, 2012) : ménopause = 12 mois sans règles. Un saignement ensuite est une raison d’en parler tout de suite au médecin.',pl:'Skala STRAW+10 (Harlow, 2012): menopauza = 12 miesięcy bez miesiączki. Krwawienie po tym to powód, by od razu powiedzieć lekarzowi.',it:'Scala STRAW+10 (Harlow, 2012): menopausa = 12 mesi senza mestruazioni. Un sanguinamento dopo è un motivo per dirlo subito al medico.',he:'לפי סולם STRAW+10 (Harlow, 2012): מנופאוזה — 12 חודשים בלי וסת. דימום אחרי זה — סיבה לספר מיד לרופא.',ja:'STRAW+10（Harlow, 2012）：閉経＝生理のない状態が12か月。その後の出血はすぐ医師に伝えてください。',ko:'STRAW+10 척도(Harlow, 2012): 폐경 = 생리 없는 12개월. 그 뒤의 출혈은 바로 의사에게 알릴 이유입니다.'},
    doc_h: {ru:'Сказать врачу',uk:'Сказати лікарю',en:'Tell your doctor',es:'Para decírselo al médico',de:'Der Ärztin / dem Arzt sagen',pt:'Dizer ao médico',fr:'À dire au médecin',pl:'Powiedz lekarzowi',it:'Da dire al medico',he:'לספר לרופא',ja:'医師に伝えること',ko:'의사에게 알릴 것'},
    d_pmb: {ru:'Кровотечение после 12 месяцев без месячных. Об этом нужно сказать врачу, не дожидаясь планового визита.',uk:'Кровотеча після 12 місяців без місячних. Про це треба сказати лікарю, не чекаючи планового візиту.',en:'Bleeding after 12 months without periods. Tell your doctor about it without waiting for a routine visit.',es:'Sangrado después de 12 meses sin regla. Hay que decírselo al médico sin esperar a la revisión programada.',de:'Blutung nach 12 Monaten ohne Periode. Das sollten Sie der Ärztin oder dem Arzt sagen, ohne auf den Routinetermin zu warten.',pt:'Sangramento após 12 meses sem menstruação. É preciso avisar o médico sem esperar a consulta de rotina.',fr:'Saignement après 12 mois sans règles. Il faut en parler au médecin sans attendre la visite de routine.',pl:'Krwawienie po 12 miesiącach bez miesiączki. Trzeba powiedzieć o tym lekarzowi, nie czekając na planową wizytę.',it:'Sanguinamento dopo 12 mesi senza mestruazioni. Va detto al medico senza aspettare la visita di routine.',he:'דימום אחרי 12 חודשים בלי וסת. צריך לספר על כך לרופא בלי לחכות לביקור השגרתי.',ja:'生理がない状態が12か月続いた後の出血。定期受診を待たずに医師に伝えてください。',ko:'12개월 동안 생리가 없다가 생긴 출혈. 정기 진료를 기다리지 말고 의사에게 알려야 합니다.'},
    d_spot: {ru:'Вы отмечали кровь вне месячных.',uk:'Ви позначали кров поза місячними.',en:'You marked bleeding outside your period.',es:'Marcaste sangrado fuera de la regla.',de:'Sie haben Blutungen außerhalb der Periode eingetragen.',pt:'Você marcou sangramento fora da menstruação.',fr:'Vous avez noté des saignements en dehors des règles.',pl:'Zaznaczono krwawienie poza miesiączką.',it:'Hai segnato sanguinamenti fuori dal ciclo.',he:'סימנתם דימום מחוץ לווסת.',ja:'生理以外の出血が記録されています。',ko:'생리 외 출혈을 기록하셨습니다.'},
    s_spot: {ru:'У меня была кровь вне месячных: {d}.',uk:'У мене була кров поза місячними: {d}.',en:'I had bleeding outside my period: {d}.',es:'Tuve sangrado fuera de la regla: {d}.',de:'Ich hatte Blutungen außerhalb der Periode: {d}.',pt:'Tive sangramento fora da menstruação: {d}.',fr:'J’ai eu des saignements en dehors des règles : {d}.',pl:'Miałam krwawienie poza miesiączką: {d}.',it:'Ho avuto sanguinamenti fuori dal ciclo: {d}.',he:'היה לי דימום מחוץ לווסת: {d}.',ja:'生理以外の出血がありました：{d}。',ko:'생리 외 출혈이 있었습니다: {d}.'},
    d_short: {ru:'Несколько циклов подряд короче 21 дня.',uk:'Кілька циклів поспіль коротші за 21 день.',en:'Several cycles in a row shorter than 21 days.',es:'Varios ciclos seguidos de menos de 21 días.',de:'Mehrere Zyklen hintereinander kürzer als 21 Tage.',pt:'Vários ciclos seguidos com menos de 21 dias.',fr:'Plusieurs cycles de suite de moins de 21 jours.',pl:'Kilka cykli z rzędu krótszych niż 21 dni.',it:'Diversi cicli di fila più brevi di 21 giorni.',he:'כמה מחזורים ברצף קצרים מ־21 ימים.',ja:'21日より短い周期が数回続いています。',ko:'21일보다 짧은 주기가 여러 번 연속되었습니다.'},
    d_heavy: {ru:'Вы отметили очень обильные или долгие месячные.',uk:'Ви позначили дуже рясні або тривалі місячні.',en:'You noted very heavy or long periods.',es:'Indicaste reglas muy abundantes o largas.',de:'Sie haben sehr starke oder lange Blutungen angegeben.',pt:'Você indicou menstruações muito intensas ou longas.',fr:'Vous avez indiqué des règles très abondantes ou longues.',pl:'Zaznaczono bardzo obfite lub długie miesiączki.',it:'Hai indicato mestruazioni molto abbondanti o lunghe.',he:'סימנתם וסת כבדה מאוד או ממושכת.',ja:'とても多い、または長く続く生理が記録されています。',ko:'생리량이 매우 많거나 오래간다고 표시하셨습니다.'},
    doc_tail: {ru:'Эти пункты уже есть в «Подготовке к визиту».',uk:'Ці пункти вже є в «Підготовці до візиту».',en:'These points are already in “Preparing for your visit”.',es:'Estos puntos ya están en «Preparar la consulta».',de:'Diese Punkte stehen bereits in „Vorbereitung auf den Termin“.',pt:'Estes pontos já estão em “Preparar a consulta”.',fr:'Ces points figurent déjà dans « Préparer la consultation ».',pl:'Te punkty są już w „Przygotowaniu do wizyty”.',it:'Questi punti sono già in «Prepararsi alla visita».',he:'הנקודות האלה כבר נמצאות ב״הכנה לביקור״.',ja:'これらは「受診の準備」にも入っています。',ko:'이 항목은 이미 ‘진료 준비’에 들어 있습니다.'},
    src: {ru:'Признаки — по шкале STRAW+10 (Harlow, 2012): стойкая разница соседних циклов в 7+ дней и перерыв 60+ дней. Это ориентир, не диагноз.',uk:'Ознаки — за шкалою STRAW+10 (Harlow, 2012): стійка різниця сусідніх циклів у 7+ днів і перерва 60+ днів. Це орієнтир, не діагноз.',en:'Signs follow the STRAW+10 scale (Harlow, 2012): a persistent 7+ day difference between neighbouring cycles and a gap of 60+ days. A guide, not a diagnosis.',es:'Las señales siguen la escala STRAW+10 (Harlow, 2012): una diferencia persistente de 7+ días entre ciclos consecutivos y una pausa de 60+ días. Es una orientación, no un diagnóstico.',de:'Die Zeichen folgen der STRAW+10-Skala (Harlow, 2012): ein anhaltender Unterschied von 7+ Tagen zwischen benachbarten Zyklen und eine Pause von 60+ Tagen. Eine Orientierung, keine Diagnose.',pt:'Os sinais seguem a escala STRAW+10 (Harlow, 2012): diferença persistente de 7+ dias entre ciclos seguidos e intervalo de 60+ dias. É uma orientação, não um diagnóstico.',fr:'Les signes suivent l’échelle STRAW+10 (Harlow, 2012) : un écart persistant de 7 jours ou plus entre cycles voisins et un intervalle de 60 jours ou plus. Un repère, pas un diagnostic.',pl:'Oznaki według skali STRAW+10 (Harlow, 2012): utrzymująca się różnica 7+ dni między sąsiednimi cyklami i przerwa 60+ dni. To wskazówka, nie diagnoza.',it:'I segnali seguono la scala STRAW+10 (Harlow, 2012): una differenza persistente di 7+ giorni tra cicli vicini e una pausa di 60+ giorni. Un orientamento, non una diagnosi.',he:'הסימנים לפי סולם STRAW+10 (Harlow, 2012): הבדל עקבי של 7+ ימים בין מחזורים סמוכים ופער של 60+ ימים. זה כיוון, לא אבחנה.',ja:'目安はSTRAW+10（Harlow, 2012）：隣り合う周期の7日以上の差が続くこと、60日以上の間隔。診断ではなく目安です。',ko:'기준은 STRAW+10 척도(Harlow, 2012)입니다: 이웃한 주기 간 7일 이상 차이가 반복되는 것과 60일 이상의 간격. 진단이 아니라 참고입니다.'},
    // «Подготовка к визиту» (doctor-visit.js) — от первого лица
    s_pmb: {ru:'После 12 месяцев без месячных у меня было кровотечение ({d}).',uk:'Після 12 місяців без місячних у мене була кровотеча ({d}).',en:'After 12 months without periods I had bleeding ({d}).',es:'Después de 12 meses sin regla tuve un sangrado ({d}).',de:'Nach 12 Monaten ohne Periode hatte ich eine Blutung ({d}).',pt:'Depois de 12 meses sem menstruação tive um sangramento ({d}).',fr:'Après 12 mois sans règles, j’ai eu un saignement ({d}).',pl:'Po 12 miesiącach bez miesiączki wystąpiło krwawienie ({d}).',it:'Dopo 12 mesi senza mestruazioni ho avuto un sanguinamento ({d}).',he:'אחרי 12 חודשים בלי וסת היה לי דימום ({d}).',ja:'生理がない状態が12か月続いた後に出血がありました（{d}）。',ko:'12개월 동안 생리가 없다가 출혈이 있었습니다({d}).'},
    s_short: {ru:'Несколько циклов подряд у меня короче 21 дня: {x} дней.',uk:'Кілька циклів поспіль у мене коротші за 21 день: {x} днів.',en:'Several of my cycles in a row were shorter than 21 days: {x} days.',es:'Varios ciclos seguidos me han durado menos de 21 días: {x} días.',de:'Mehrere meiner Zyklen hintereinander waren kürzer als 21 Tage: {x} Tage.',pt:'Vários ciclos seguidos meus tiveram menos de 21 dias: {x} dias.',fr:'Plusieurs de mes cycles de suite ont duré moins de 21 jours : {x} jours.',pl:'Kilka cykli z rzędu było krótszych niż 21 dni: {x} dni.',it:'Diversi miei cicli di fila sono stati più brevi di 21 giorni: {x} giorni.',he:'כמה מחזורים ברצף היו אצלי קצרים מ־21 ימים: {x} ימים.',ja:'21日より短い周期が数回続いています：{x}日。',ko:'21일보다 짧은 주기가 여러 번 연속되었습니다: {x}일.'},
    s_heavy: {ru:'У меня очень обильные или долгие месячные.',uk:'У мене дуже рясні або тривалі місячні.',en:'My periods are very heavy or long.',es:'Tengo reglas muy abundantes o largas.',de:'Meine Blutungen sind sehr stark oder lang.',pt:'Minhas menstruações são muito intensas ou longas.',fr:'Mes règles sont très abondantes ou longues.',pl:'Mam bardzo obfite lub długie miesiączki.',it:'Ho mestruazioni molto abbondanti o lunghe.',he:'הווסת שלי כבדה מאוד או ממושכת.',ja:'生理の量がとても多い、または長く続きます。',ko:'생리량이 매우 많거나 오래갑니다.'}
  };

  function bars(lens) {
    var mx = Math.max.apply(null, lens.map(function (x) { return Math.min(x.n, 90); }).concat([35]));
    return '<div class="cy-bars">' + lens.map(function (x) {
      var h = Math.max(14, Math.round(Math.min(x.n, 90) / mx * 100)), cls = x.ans === 'miss' ? ' cy-miss' : x.n >= 60 ? ' cy-long' : x.n < 21 ? ' cy-short' : '';
      return '<div class="cy-col"><div class="cy-bar' + cls + '" style="height:' + h + '%"></div><div class="cy-n">' + (x.ans === 'miss' ? '?' : x.n) + '</div></div>';
    }).join('') + '</div>';
  }

  function card() {
    var box = $('rdCycles'); if (!box) return;
    var r = null; try { r = analyse(); } catch (e) { r = null; }
    if (!r || (r.cs === 'absent' && !r.ctx && r.lens.length < 3 && !r.sig.length && !r.meno)) { box.innerHTML = ''; return; }
    var h = '<div class="sl-card"><div class="sl-h">🌙 ' + esc(t('card_t')) + '</div>';
    if (r.ctx) h += '<div class="sl-note">' + esc(t('ctx_' + r.ctx)) + '</div>';
    if (r.lens.length >= 3) {
      h += '<div class="sl-lbl">' + esc(t('lbl')) + '</div>' + bars(r.lens);
      if (r.since != null && r.since < 60 && r.cs !== 'absent') h += '<div class="sl-lbl">' + esc(fill(t('now'), { n: r.since + 1 })) + '</div>';
    }
    if (r.pat) h += '<div class="sl-tx">' + esc(t(r.pat)) + '</div>';
    else if (r.ok < 3 && !r.meno && r.cs !== 'absent' && (!r.ctx || r.ctx === 'contra')) h += '<div class="sl-tx">' + esc(t('wait')) + '</div><div class="sl-lbl">' + esc(fill(t('wait_n'), { n: Math.min(r.starts, 4) })) + '</div>';
    if (r.pend) {   // один вопрос: не было месячных или не отмечали?
      var q = r.pend.b ? fill(t('q_gap'), { a: fmt(r.pend.a), b: fmt(r.pend.b) }) : fill(t('q_open'), { a: fmt(r.pend.a) });
      h += '<div class="cy-q"><div class="sl-tx">' + esc(q) + '</div>'
        + '<div class="sl-two"><button class="sl-btn" onclick="vialCycles.gap(\'' + r.pend.key + '\',\'real\')">' + esc(t('a_real')) + '</button>'
        + '<button class="sl-btn" onclick="vialCycles.gap(\'' + r.pend.key + '\',\'miss\')">' + esc(t('a_miss')) + '</button></div></div>';
    }
    if (r.preg) h += '<div class="sl-note">' + esc(t('preg')) + '</div>';
    if (r.sig.length) {
      h += '<div class="cy-doc"><b>' + esc(t('doc_h')) + '</b>';
      r.sig.forEach(function (k) { h += '<div>• ' + esc(t('d_' + k)) + '</div>'; });
      h += '<div class="sl-lbl">' + esc(t('doc_tail')) + '</div></div>';
    }
    if (r.pat && r.pat !== 'p_even' && r.pat !== 'p_var') h += '<div class="sl-lbl">' + esc(t(r.pat === 'p_meno' ? 'src_meno' : 'src')) + '</div>';
    box.innerHTML = h + '</div>';
  }

  function fmt(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString(L(), { day: 'numeric', month: 'long' }); } catch (e) { return d; } }
  function gap(key, ans) {
    var o = J('vial_cyc_gaps', {}) || {}; o[key] = ans;
    try { localStorage.setItem('vial_cyc_gaps', JSON.stringify(o)); } catch (e) {}
    card();
  }

  // строки для «Подготовки к визиту» — от первого лица, на текущем языке
  function say() {
    var r = null; try { r = analyse(); } catch (e) { r = null; }
    if (!r) return [];
    return r.sig.map(function (k) {
      if (k === 'pmb') { var x = r.lens.filter(function (l) { return l.n >= 365; }).pop(); var ds = ''; try { ds = x ? new Date(x.end + 'T12:00:00').toLocaleDateString(L(), { day: 'numeric', month: 'long', year: 'numeric' }) : ''; } catch (e) { ds = x ? x.end : ''; } return fill(t('s_pmb'), { d: ds }); }
      if (k === 'spot') return fill(t('s_spot'), { d: r.spots.map(fmt).join(', ') });
      if (k === 'short') return fill(t('s_short'), { x: r.shorts.join(', ') });
      return t('s_heavy');
    });
  }

  var css = document.createElement('style');
  css.textContent = '#rdCycles:empty{display:none;}#rdCycles{margin:12px 0;}'
    + '.cy-bars{display:flex;align-items:flex-end;gap:6px;height:96px;margin:8px 0 4px;}'
    + '.cy-col{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0;}'
    + '.cy-bar{width:100%;max-width:26px;border-radius:5px 5px 2px 2px;background:var(--gold,#C68C34);opacity:.85;}'
    + '.cy-bar.cy-long{opacity:.45;}.cy-bar.cy-miss{opacity:.18;}.cy-q{margin-top:10px;}.cy-q .sl-two{margin-top:8px;}.cy-bar.cy-short{background:#c96a5a;}'
    + '.cy-n{font-size:11px;color:var(--t2,rgba(255,255,255,.7));margin-top:3px;}'
    + '.cy-doc{margin-top:10px;padding:10px 12px;border-radius:10px;border:1px solid rgba(201,106,90,.45);background:rgba(201,106,90,.08);font-size:var(--fs-cap,13px);line-height:1.5;}'
    + '.cy-doc b{display:block;margin-bottom:4px;}';
  document.head.appendChild(css);
  window.vialCycles = { card: card, analyse: analyse, say: say, gap: gap };
  card();
})();
