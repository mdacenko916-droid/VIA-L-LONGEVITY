/* VIA·L / ADAM-L — «Проверки по возрасту» (2026-12-14, ЧТО-КАК-РЕЗУЛЬТАТ §11.7 п.4): календарь профилактических проверок
   по возрасту и полу как «обсудите с врачом», не назначение. Карточка в шаге 3 (#rdScreen). Код, без ИИ и без сети.

   Ориентиры (сроки различаются по странам — это и сказано человеку):
   • маммография 40–74, раз в 2 года — USPSTF 2024 (40–74); Европейская комиссия ECIBC — 45–74;
   • шейка матки 30–65, ВПЧ-тест раз в 5 лет — европейские рекомендации; мазок — раз в 3 года;
   • кишечник 45–75: тест кала на скрытую кровь раз в 2 года (ЕС 50–74) или колоноскопия — USPSTF 2021 (45–75);
   • плотность костей: женщины 65+, раньше (50+) при хрупкости костей у родных или изменении осанки — USPSTF 2025;
   • давление — раз в год с 35/40 (USPSTF 2021); холестерин — с 40, раз в ~5 лет (ESC 2021, оценка риска);
     сахар — 35–70, раз в 3 года (USPSTF 2021, при лишнем весе; ADA — всем с 35);
   • мужчины: ПСА 50–69 — решение вместе с врачом (USPSTF 2018 55–69; EAU — с 50); УЗИ аорты 65–75 — один раз, если курили (USPSTF 2019).
   Дата «последний раз» — отметка человека (месяц) или дата из «Моих анализов» (холестерин/сахар/ПСА), что позже.
   Статус: нет даты → «не отмечено»; срок прошёл → «пора»; иначе «следующая примерно …». Однократная — «сделано».
   «Подготовка к визиту» берёт vialScreen.due() в вопрос врачу. Правишь русский — правь все 12 языков. Иврит — мн. ч. */
(function () {
  var KEY = 'vial_screen';   // { k: 'YYYY-MM' }

  function L() { return (typeof lang !== 'undefined' && lang) ? lang : 'en'; }
  function tr(o) { return (o && (o[L()] || o.en)) || ''; }
  function t(k) { return tr(S[k]); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function prof() { return J('vialp_profile', {}) || {}; }
  function male() { return window.DV_SEX === 'male' || prof().gender === 'male'; }
  function age() { var a = parseInt(prof().age, 10); return isFinite(a) ? a : null; }
  function ym(d) { return String(d || '').slice(0, 7); }
  function addM(y, n) { var p = y.split('-'), m = (+p[0]) * 12 + (+p[1] - 1) + n; return Math.floor(m / 12) + '-' + String(m % 12 + 1).padStart(2, '0'); }
  function nowYM() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function fmtYM(y) { try { var p = y.split('-'); return new Date(+p[0], +p[1] - 1, 15).toLocaleDateString((typeof _locale === 'function') ? _locale() : undefined, { month: 'short', year: 'numeric' }); } catch (e) { return y; } }

  // ── проверки: sex f/m/*, возраст from–to, every — месяцев (0 = однократно), labs — ключи «Моих анализов» ──
  var ITEMS = [
    { k: 'mammo', sex: 'f', from: 40, to: 74, every: 24 },
    { k: 'cervix', sex: 'f', from: 30, to: 65, every: 60 },
    { k: 'colon', sex: '*', from: 45, to: 75, every: 24 },
    { k: 'bone', sex: 'f', from: 50, to: 120, every: 24, when: function (a, P) { var b = P.bone || []; return a >= 65 || b.indexOf('balance_trait') >= 0 || b.indexOf('posture_shift') >= 0; } },
    { k: 'psa', sex: 'm', from: 50, to: 69, every: 24, labs: ['psa'] },
    { k: 'aaa', sex: 'm', from: 65, to: 75, every: 0 },
    { k: 'bp', sex: '*', from: 35, to: 120, every: 12 },
    { k: 'lipids', sex: '*', from: 40, to: 120, every: 60, labs: ['ldl', 'chol', 'hdl', 'tg', 'apob'] },
    { k: 'sugar', sex: '*', from: 35, to: 70, every: 36, labs: ['glucose', 'hba1c'] }
  ];

  // ── строки ×12 (русский — канон) ──
  var S = {
    card_t: {ru:'Проверки по возрасту',uk:'Перевірки за віком',en:'Check-ups for your age',es:'Revisiones según tu edad',de:'Vorsorge für dein Alter',pt:'Exames para a sua idade',fr:'Dépistages selon votre âge',pl:'Badania według wieku',it:'Controlli per la tua età',he:'בדיקות לפי גיל',ja:'年齢に合った検診',ko:'나이에 맞는 검진'},
    sub: {ru:'Ориентиры из европейских и американских рекомендаций. Какие проверки и когда положены именно вам, решает врач: в разных странах сроки отличаются. Отметьте, когда делали, — приложение напомнит.',uk:'Орієнтири з європейських та американських рекомендацій. Які перевірки й коли потрібні саме вам, вирішує лікар: у різних країнах терміни відрізняються. Позначте, коли робили, — застосунок нагадає.',en:'Guidance from European and US recommendations. Which check-ups you need and when is up to your doctor — timing differs between countries. Mark when you last had each one and the app will remind you.',es:'Referencias de recomendaciones europeas y estadounidenses. Qué revisiones te tocan y cuándo lo decide tu médico: los plazos varían según el país. Marca cuándo te las hiciste y la app te lo recordará.',de:'Richtwerte aus europäischen und US-Empfehlungen. Welche Untersuchungen du wann brauchst, entscheidet deine Ärztin oder dein Arzt — die Fristen unterscheiden sich je nach Land. Trag ein, wann du sie zuletzt hattest, dann erinnert dich die App.',pt:'Referências de recomendações europeias e americanas. Quais exames você precisa e quando, quem decide é o médico — os prazos variam entre países. Marque quando fez cada um e o app vai lembrar você.',fr:'Repères issus des recommandations européennes et américaines. Quels examens et à quel moment, c’est votre médecin qui décide : les délais varient selon les pays. Notez quand vous les avez faits, l’application vous le rappellera.',pl:'Wskazówki z zaleceń europejskich i amerykańskich. Jakie badania i kiedy są potrzebne właśnie tobie, decyduje lekarz — terminy różnią się w zależności od kraju. Zaznacz datę ostatniego badania, a aplikacja przypomni.',it:'Riferimenti dalle raccomandazioni europee e statunitensi. Quali controlli ti servono e quando lo decide il medico: i tempi cambiano da paese a paese. Segna quando li hai fatti e l’app te lo ricorderà.',he:'הנחיות מהמלצות אירופיות ואמריקאיות. אילו בדיקות ומתי מתאימות דווקא לכם — מחליט הרופא/ה: המועדים שונים ממדינה למדינה. סמנו מתי עשיתם, והאפליקציה תזכיר.',ja:'欧州と米国の推奨にもとづく目安です。どの検査をいつ受けるかは医師が決めます — 国によって時期が異なります。前回受けた時期を記録すると、アプリがお知らせします。',ko:'유럽과 미국 권고에 따른 기준이에요. 어떤 검진을 언제 받을지는 의사가 정해요 — 나라마다 시기가 달라요. 언제 받았는지 표시하면 앱이 알려 줘요.'},
    n_mammo: {ru:'Маммография',uk:'Мамографія',en:'Mammogram',es:'Mamografía',de:'Mammografie',pt:'Mamografia',fr:'Mammographie',pl:'Mammografia',it:'Mammografia',he:'ממוגרפיה',ja:'マンモグラフィ',ko:'유방촬영술'},
    o_mammo: {ru:'раз в 2 года, примерно с 40–50 до 74 лет',uk:'раз на 2 роки, приблизно з 40–50 до 74 років',en:'every 2 years, roughly from 40–50 to 74',es:'cada 2 años, aproximadamente de los 40–50 a los 74',de:'alle 2 Jahre, etwa von 40–50 bis 74',pt:'a cada 2 anos, mais ou menos dos 40–50 aos 74',fr:'tous les 2 ans, environ de 40–50 à 74 ans',pl:'co 2 lata, mniej więcej od 40–50 do 74 lat',it:'ogni 2 anni, all’incirca dai 40–50 ai 74',he:'פעם בשנתיים, בערך מגיל 40–50 עד 74',ja:'2年に1回、おおむね40〜50歳から74歳まで',ko:'2년마다, 대략 40–50세부터 74세까지'},
    n_cervix: {ru:'Мазок или ВПЧ-тест (шейка матки)',uk:'Мазок або ВПЛ-тест (шийка матки)',en:'Cervical screening (smear or HPV test)',es:'Citología o prueba del VPH (cuello uterino)',de:'Gebärmutterhals: Abstrich oder HPV-Test',pt:'Papanicolau ou teste de HPV (colo do útero)',fr:'Frottis ou test HPV (col de l’utérus)',pl:'Cytologia lub test HPV (szyjka macicy)',it:'Pap test o test HPV (collo dell’utero)',he:'משטח או בדיקת HPV (צוואר הרחם)',ja:'子宮頸がん検診（細胞診またはHPV検査）',ko:'자궁경부 검사 (세포검사 또는 HPV 검사)'},
    o_cervix: {ru:'ВПЧ-тест раз в 5 лет (мазок — раз в 3 года), до 65 лет',uk:'ВПЛ-тест раз на 5 років (мазок — раз на 3 роки), до 65 років',en:'HPV test every 5 years (smear every 3), up to 65',es:'prueba del VPH cada 5 años (citología cada 3), hasta los 65',de:'HPV-Test alle 5 Jahre (Abstrich alle 3), bis 65',pt:'teste de HPV a cada 5 anos (Papanicolau a cada 3), até os 65',fr:'test HPV tous les 5 ans (frottis tous les 3 ans), jusqu’à 65 ans',pl:'test HPV co 5 lat (cytologia co 3), do 65 lat',it:'test HPV ogni 5 anni (Pap test ogni 3), fino ai 65',he:'בדיקת HPV פעם ב־5 שנים (משטח — פעם ב־3), עד גיל 65',ja:'HPV検査は5年ごと（細胞診は3年ごと）、65歳まで',ko:'HPV 검사 5년마다 (세포검사는 3년마다), 65세까지'},
    n_colon: {ru:'Проверка кишечника',uk:'Перевірка кишечника',en:'Bowel screening',es:'Cribado de colon',de:'Darmkrebsvorsorge',pt:'Rastreio do intestino',fr:'Dépistage du côlon',pl:'Badanie jelita grubego',it:'Screening del colon',he:'בדיקת המעי',ja:'大腸がん検診',ko:'대장 검진'},
    o_colon: {ru:'тест кала на скрытую кровь раз в 2 года или колоноскопия, примерно с 45–50 до 75 лет',uk:'тест калу на приховану кров раз на 2 роки або колоноскопія, приблизно з 45–50 до 75 років',en:'stool test for hidden blood every 2 years, or a colonoscopy, roughly from 45–50 to 75',es:'test de sangre oculta en heces cada 2 años o colonoscopia, aproximadamente de los 45–50 a los 75',de:'Stuhltest auf verstecktes Blut alle 2 Jahre oder Darmspiegelung, etwa von 45–50 bis 75',pt:'teste de sangue oculto nas fezes a cada 2 anos ou colonoscopia, mais ou menos dos 45–50 aos 75',fr:'test de sang occulte dans les selles tous les 2 ans ou coloscopie, environ de 45–50 à 75 ans',pl:'test na krew utajoną w kale co 2 lata lub kolonoskopia, mniej więcej od 45–50 do 75 lat',it:'test del sangue occulto nelle feci ogni 2 anni o colonscopia, all’incirca dai 45–50 ai 75',he:'בדיקת דם סמוי בצואה פעם בשנתיים או קולונוסקופיה, בערך מגיל 45–50 עד 75',ja:'便潜血検査を2年ごと、または大腸内視鏡、おおむね45〜50歳から75歳まで',ko:'분변 잠혈 검사 2년마다 또는 대장내시경, 대략 45–50세부터 75세까지'},
    n_bone: {ru:'Плотность костей (денситометрия)',uk:'Щільність кісток (денситометрія)',en:'Bone density scan (DXA)',es:'Densidad ósea (densitometría)',de:'Knochendichtemessung (DXA)',pt:'Densidade óssea (densitometria)',fr:'Densité osseuse (ostéodensitométrie)',pl:'Gęstość kości (densytometria)',it:'Densità ossea (densitometria)',he:'צפיפות עצם (DXA)',ja:'骨密度検査（DXA）',ko:'골밀도 검사 (DXA)'},
    o_bone: {ru:'с 65 лет; раньше — после менопаузы, если есть факторы риска (как хрупкость костей у родных)',uk:'з 65 років; раніше — після менопаузи, якщо є чинники ризику (як крихкість кісток у рідних)',en:'from 65; earlier after menopause if there are risk factors (such as fragile bones in the family)',es:'desde los 65; antes, tras la menopausia, si hay factores de riesgo (como huesos frágiles en la familia)',de:'ab 65; früher nach den Wechseljahren bei Risikofaktoren (etwa brüchige Knochen in der Familie)',pt:'a partir dos 65; antes, após a menopausa, se houver fatores de risco (como ossos frágeis na família)',fr:'dès 65 ans ; plus tôt après la ménopause en cas de facteurs de risque (comme des os fragiles dans la famille)',pl:'od 65 lat; wcześniej po menopauzie, jeśli są czynniki ryzyka (np. kruche kości u bliskich)',it:'dai 65 anni; prima, dopo la menopausa, se ci sono fattori di rischio (come ossa fragili in famiglia)',he:'מגיל 65; מוקדם יותר אחרי גיל המעבר אם יש גורמי סיכון (כמו עצמות שבירות במשפחה)',ja:'65歳から。リスク要因（家族に骨がもろい人がいるなど）があれば閉経後はより早く',ko:'65세부터; 위험 요인(가족 중 뼈가 약한 경우 등)이 있으면 폐경 후 더 일찍'},
    n_psa: {ru:'ПСА (простата)',uk:'ПСА (простата)',en:'PSA (prostate)',es:'PSA (próstata)',de:'PSA (Prostata)',pt:'PSA (próstata)',fr:'PSA (prostate)',pl:'PSA (prostata)',it:'PSA (prostata)',he:'PSA (ערמונית)',ja:'PSA（前立腺）',ko:'PSA (전립선)'},
    o_psa: {ru:'примерно с 50 до 69 лет (с 45 — если у родных был рак простаты); у теста есть плюсы и минусы — решение вместе с врачом',uk:'приблизно з 50 до 69 років (з 45 — якщо в рідних був рак простати); у тесту є плюси й мінуси — рішення разом із лікарем',en:'roughly from 50 to 69 (from 45 if relatives had prostate cancer); the test has pros and cons — decide together with your doctor',es:'aproximadamente de los 50 a los 69 (desde los 45 si hubo cáncer de próstata en la familia); la prueba tiene pros y contras: decídelo con tu médico',de:'etwa von 50 bis 69 (ab 45, wenn Angehörige Prostatakrebs hatten); der Test hat Vor- und Nachteile — gemeinsam mit dem Arzt entscheiden',pt:'mais ou menos dos 50 aos 69 (dos 45 se houve câncer de próstata na família); o teste tem prós e contras — decida com o médico',fr:'environ de 50 à 69 ans (dès 45 si des proches ont eu un cancer de la prostate) ; le test a des avantages et des inconvénients — à décider avec le médecin',pl:'mniej więcej od 50 do 69 lat (od 45, jeśli bliscy chorowali na raka prostaty); test ma plusy i minusy — decyzja razem z lekarzem',it:'all’incirca dai 50 ai 69 anni (dai 45 se in famiglia c’è stato un tumore della prostata); il test ha pro e contro — si decide con il medico',he:'בערך מגיל 50 עד 69 (מגיל 45 אם היה סרטן ערמונית במשפחה); לבדיקה יש יתרונות וחסרונות — מחליטים יחד עם הרופא/ה',ja:'おおむね50〜69歳（家族に前立腺がんの人がいれば45歳から）。検査には利点と欠点があり、医師と一緒に決めます',ko:'대략 50–69세 (가족 중 전립선암이 있었다면 45세부터); 검사에는 장단점이 있어 의사와 함께 결정해요'},
    n_aaa: {ru:'УЗИ брюшной аорты',uk:'УЗД черевної аорти',en:'Abdominal aorta ultrasound',es:'Ecografía de la aorta abdominal',de:'Ultraschall der Bauchaorta',pt:'Ultrassom da aorta abdominal',fr:'Échographie de l’aorte abdominale',pl:'USG aorty brzusznej',it:'Ecografia dell’aorta addominale',he:'אולטרסאונד של אבי העורקים הבטני',ja:'腹部大動脈の超音波検査',ko:'복부 대동맥 초음파'},
    o_aaa: {ru:'один раз в 65–75 лет — если вы когда-либо курили',uk:'один раз у 65–75 років — якщо ви колись курили',en:'once between 65 and 75 — if you have ever smoked',es:'una vez entre los 65 y los 75, si alguna vez has fumado',de:'einmal zwischen 65 und 75 — wenn du je geraucht hast',pt:'uma vez entre os 65 e os 75 — se você já fumou',fr:'une fois entre 65 et 75 ans — si vous avez déjà fumé',pl:'raz w wieku 65–75 lat — jeśli kiedykolwiek paliłeś',it:'una volta tra i 65 e i 75 anni — se hai mai fumato',he:'פעם אחת בגיל 65–75 — אם עישנתם אי פעם',ja:'65〜75歳で1回 — 喫煙歴がある場合',ko:'65–75세에 한 번 — 흡연한 적이 있다면'},
    n_bp: {ru:'Давление',uk:'Тиск',en:'Blood pressure',es:'Tensión arterial',de:'Blutdruck',pt:'Pressão arterial',fr:'Tension artérielle',pl:'Ciśnienie',it:'Pressione',he:'לחץ דם',ja:'血圧',ko:'혈압'},
    o_bp: {ru:'хотя бы раз в год — у врача или дома',uk:'хоча б раз на рік — у лікаря або вдома',en:'at least once a year — at the doctor’s or at home',es:'al menos una vez al año, en consulta o en casa',de:'mindestens einmal im Jahr — in der Praxis oder zu Hause',pt:'pelo menos uma vez por ano — no médico ou em casa',fr:'au moins une fois par an — chez le médecin ou à la maison',pl:'co najmniej raz w roku — u lekarza lub w domu',it:'almeno una volta l’anno — dal medico o a casa',he:'לפחות פעם בשנה — אצל הרופא/ה או בבית',ja:'少なくとも年1回 — 医療機関か自宅で',ko:'최소 1년에 한 번 — 병원이나 집에서'},
    n_lipids: {ru:'Холестерин и риск для сердца',uk:'Холестерин і ризик для серця',en:'Cholesterol and heart risk',es:'Colesterol y riesgo cardiovascular',de:'Cholesterin und Herzrisiko',pt:'Colesterol e risco cardíaco',fr:'Cholestérol et risque cardiaque',pl:'Cholesterol i ryzyko dla serca',it:'Colesterolo e rischio cardiaco',he:'כולסטרול וסיכון ללב',ja:'コレステロールと心臓のリスク',ko:'콜레스테롤과 심장 위험'},
    o_lipids: {ru:'с 40 лет, примерно раз в 5 лет (чаще, если есть отклонения)',uk:'з 40 років, приблизно раз на 5 років (частіше, якщо є відхилення)',en:'from 40, roughly every 5 years (more often if something was off)',es:'desde los 40, aproximadamente cada 5 años (más a menudo si algo salió alterado)',de:'ab 40, etwa alle 5 Jahre (öfter bei Auffälligkeiten)',pt:'a partir dos 40, mais ou menos a cada 5 anos (com mais frequência se algo estiver alterado)',fr:'dès 40 ans, environ tous les 5 ans (plus souvent en cas d’anomalie)',pl:'od 40 lat, mniej więcej co 5 lat (częściej, jeśli są odchylenia)',it:'dai 40 anni, all’incirca ogni 5 anni (più spesso se qualcosa non va)',he:'מגיל 40, בערך פעם ב־5 שנים (לעיתים קרובות יותר אם יש חריגות)',ja:'40歳から、おおむね5年ごと（異常があればより頻繁に）',ko:'40세부터, 대략 5년마다 (이상이 있으면 더 자주)'},
    n_sugar: {ru:'Сахар крови',uk:'Цукор крові',en:'Blood sugar',es:'Glucosa en sangre',de:'Blutzucker',pt:'Glicose no sangue',fr:'Glycémie',pl:'Cukier we krwi',it:'Glicemia',he:'סוכר בדם',ja:'血糖',ko:'혈당'},
    o_sugar: {ru:'с 35 лет, примерно раз в 3 года (особенно при лишнем весе)',uk:'з 35 років, приблизно раз на 3 роки (особливо за зайвої ваги)',en:'from 35, roughly every 3 years (especially with extra weight)',es:'desde los 35, aproximadamente cada 3 años (sobre todo con sobrepeso)',de:'ab 35, etwa alle 3 Jahre (besonders bei Übergewicht)',pt:'a partir dos 35, mais ou menos a cada 3 anos (sobretudo com excesso de peso)',fr:'dès 35 ans, environ tous les 3 ans (surtout en cas de surpoids)',pl:'od 35 lat, mniej więcej co 3 lata (zwłaszcza przy nadwadze)',it:'dai 35 anni, all’incirca ogni 3 anni (soprattutto con sovrappeso)',he:'מגיל 35, בערך פעם ב־3 שנים (במיוחד עם עודף משקל)',ja:'35歳から、おおむね3年ごと（特に体重が多めの場合）',ko:'35세부터, 대략 3년마다 (특히 과체중이라면)'},
    st_none: {ru:'не отмечено',uk:'не позначено',en:'not marked yet',es:'sin marcar',de:'noch nicht eingetragen',pt:'ainda não marcado',fr:'pas encore noté',pl:'nie zaznaczono',it:'non ancora segnato',he:'עוד לא סומן',ja:'未記録',ko:'아직 표시 안 함'},
    st_due: {ru:'пора — последний раз {d}',uk:'час — востаннє {d}',en:'due — last time {d}',es:'toca ya: la última vez {d}',de:'fällig — zuletzt {d}',pt:'está na hora — última vez {d}',fr:'à faire — dernière fois {d}',pl:'już czas — ostatnio {d}',it:'è ora — l’ultima volta {d}',he:'הגיע הזמן — בפעם האחרונה {d}',ja:'時期です — 前回 {d}',ko:'받을 때예요 — 마지막 {d}'},
    st_ok: {ru:'последний раз {d} · следующая примерно {n}',uk:'востаннє {d} · наступна приблизно {n}',en:'last time {d} · next around {n}',es:'la última vez {d} · la próxima hacia {n}',de:'zuletzt {d} · nächste etwa {n}',pt:'última vez {d} · próxima por volta de {n}',fr:'dernière fois {d} · prochaine vers {n}',pl:'ostatnio {d} · następne około {n}',it:'l’ultima volta {d} · la prossima verso {n}',he:'בפעם האחרונה {d} · הבאה בערך {n}',ja:'前回 {d} · 次回の目安 {n}',ko:'마지막 {d} · 다음은 대략 {n}'},
    st_once: {ru:'сделано {d}',uk:'зроблено {d}',en:'done {d}',es:'hecha {d}',de:'erledigt {d}',pt:'feito {d}',fr:'fait {d}',pl:'zrobione {d}',it:'fatto {d}',he:'בוצע {d}',ja:'実施済み {d}',ko:'완료 {d}'},
    mark: {ru:'Отметить, когда делали',uk:'Позначити, коли робили',en:'Mark when you had it',es:'Marcar cuándo la hiciste',de:'Eintragen, wann',pt:'Marcar quando fez',fr:'Noter quand',pl:'Zaznacz, kiedy',it:'Segna quando',he:'לסמן מתי עשיתם',ja:'受けた時期を記録',ko:'받은 시기 표시'},
    save: {ru:'Сохранить',uk:'Зберегти',en:'Save',es:'Guardar',de:'Speichern',pt:'Salvar',fr:'Enregistrer',pl:'Zapisz',it:'Salva',he:'שמירה',ja:'保存',ko:'저장'},
    clear: {ru:'Убрать отметку',uk:'Прибрати позначку',en:'Remove the date',es:'Quitar la fecha',de:'Datum entfernen',pt:'Remover a data',fr:'Retirer la date',pl:'Usuń datę',it:'Rimuovi la data',he:'להסיר את התאריך',ja:'日付を削除',ko:'날짜 지우기'},
    sum_due: {ru:'Пора обсудить с врачом: {n}',uk:'Час обговорити з лікарем: {n}',en:'Time to discuss with your doctor: {n}',es:'Es momento de hablar con tu médico: {n}',de:'Mit dem Arzt besprechen: {n}',pt:'Hora de conversar com o médico: {n}',fr:'À aborder avec votre médecin : {n}',pl:'Czas omówić z lekarzem: {n}',it:'Da parlarne con il medico: {n}',he:'הגיע הזמן לדבר עם הרופא/ה: {n}',ja:'医師に相談する時期：{n}',ko:'의사와 상의할 때: {n}'},
    sum_ok: {ru:'Все отмеченные проверки в срок.',uk:'Усі позначені перевірки вчасно.',en:'All marked check-ups are on time.',es:'Todas las revisiones marcadas están al día.',de:'Alle eingetragenen Untersuchungen sind im Zeitplan.',pt:'Todos os exames marcados estão em dia.',fr:'Tous les examens notés sont à jour.',pl:'Wszystkie zaznaczone badania są w terminie.',it:'Tutti i controlli segnati sono in regola.',he:'כל הבדיקות שסומנו בזמן.',ja:'記録した検診はすべて期限内です。',ko:'표시한 검진은 모두 기한 내예요.'},
    sum_new: {ru:'Отметьте, когда последний раз делали эти проверки, — приложение подскажет, когда обсудить следующую с врачом.',uk:'Позначте, коли востаннє робили ці перевірки, — застосунок підкаже, коли обговорити наступну з лікарем.',en:'Mark when you last had these check-ups and the app will tell you when to discuss the next one with your doctor.',es:'Marca cuándo te hiciste estas revisiones por última vez y la app te indicará cuándo hablar de la siguiente con tu médico.',de:'Trag ein, wann du diese Untersuchungen zuletzt hattest — die App sagt dir, wann du die nächste mit dem Arzt besprechen solltest.',pt:'Marque quando fez esses exames pela última vez e o app vai indicar quando conversar sobre o próximo com o médico.',fr:'Notez quand vous avez fait ces examens pour la dernière fois : l’application vous dira quand parler du suivant avec votre médecin.',pl:'Zaznacz, kiedy ostatnio były te badania, a aplikacja podpowie, kiedy omówić kolejne z lekarzem.',it:'Segna quando hai fatto questi controlli l’ultima volta e l’app ti dirà quando parlare del prossimo con il medico.',he:'סמנו מתי עשיתם את הבדיקות האלה בפעם האחרונה, והאפליקציה תזכיר מתי לדבר על הבאה עם הרופא/ה.',ja:'これらの検診を最後に受けた時期を記録すると、次をいつ医師に相談すればよいかアプリがお知らせします。',ko:'이 검진들을 마지막으로 받은 시기를 표시하면, 다음 검진을 언제 의사와 상의할지 앱이 알려 줘요.'},
    show: {ru:'Показать список',uk:'Показати список',en:'Show the list',es:'Ver la lista',de:'Liste zeigen',pt:'Ver a lista',fr:'Voir la liste',pl:'Pokaż listę',it:'Mostra l’elenco',he:'להציג את הרשימה',ja:'リストを表示',ko:'목록 보기'},
    hide: {ru:'Свернуть',uk:'Згорнути',en:'Collapse',es:'Plegar',de:'Einklappen',pt:'Recolher',fr:'Réduire',pl:'Zwiń',it:'Comprimi',he:'לכווץ',ja:'たたむ',ko:'접기'}
  };

  function marks() { return J(KEY, {}) || {}; }
  function list() {
    var a = age(); if (a == null) return [];
    var m = male(), P = prof();
    return ITEMS.filter(function (it) {
      if (it.sex === 'f' && m) return false;
      if (it.sex === 'm' && !m) return false;
      if (a < it.from || a > it.to) return false;
      return it.when ? it.when(a, P) : true;
    });
  }
  function lastOf(it) {
    var y = marks()[it.k] || '';
    if (it.labs) { try { var lb = (typeof _labsGet === 'function') ? _labsGet() : {}; it.labs.forEach(function (k) { var d = lb[k] && ym(lb[k].d); if (d && /^\d{4}-\d{2}$/.test(d) && d > y) y = d; }); } catch (e) {} }
    return y;
  }
  function status(it) {
    var y = lastOf(it);
    if (!y) return { s: 'none' };
    if (!it.every) return { s: 'once', y: y };
    var nx = addM(y, it.every);
    return nx <= nowYM() ? { s: 'due', y: y } : { s: 'ok', y: y, n: nx };
  }
  function due() { return list().filter(function (it) { var s = status(it).s; return s === 'due' || s === 'none'; }).map(function (it) { return t('n_' + it.k); }); }

  var open = false, editK = '';
  function card() {
    var box = $('rdScreen'); if (!box) return;
    var a = age(), items = list();
    if (a == null || a < (male() ? 40 : 35) || !items.length) { box.innerHTML = ''; return; }
    var dueN = items.filter(function (it) { return status(it).s === 'due'; }).map(function (it) { return t('n_' + it.k); });
    var h = '<div class="sl-card"><div class="sl-h">🩺 ' + esc(t('card_t')) + '</div>'
      + '<div class="sl-lbl">' + esc(dueN.length ? fill(t('sum_due'), { n: dueN.join(', ') }) : items.every(function (it) { return !!lastOf(it); }) ? t('sum_ok') : t('sum_new')) + '</div>';
    if (!open) {
      h += '<button type="button" class="sc-link" onclick="vialScreen.toggle()">' + esc(t('show')) + '</button></div>';
      box.innerHTML = h; return;
    }
    h += '<div class="sl-tx">' + esc(t('sub')) + '</div>';
    items.forEach(function (it) {
      var st = status(it), line = st.s === 'none' ? t('st_none') : st.s === 'due' ? fill(t('st_due'), { d: fmtYM(st.y) }) : st.s === 'once' ? fill(t('st_once'), { d: fmtYM(st.y) }) : fill(t('st_ok'), { d: fmtYM(st.y), n: fmtYM(st.n) });
      h += '<div class="sc-row' + (st.s === 'due' ? ' sc-due' : '') + '"><div class="sc-n">' + esc(t('n_' + it.k)) + '</div>'
        + '<div class="sc-o">' + esc(t('o_' + it.k)) + '</div>'
        + '<div class="sc-s">' + esc(line) + '</div>';
      if (editK === it.k) {
        h += '<div class="sc-ed"><input type="month" id="sc-in" max="' + nowYM() + '" value="' + esc(marks()[it.k] || '') + '">'
          + '<button type="button" class="sc-link" onclick="vialScreen.save(\'' + it.k + '\')">' + esc(t('save')) + '</button>'
          + (marks()[it.k] ? '<button type="button" class="sc-link" onclick="vialScreen.clear(\'' + it.k + '\')">' + esc(t('clear')) + '</button>' : '') + '</div>';
      } else h += '<button type="button" class="sc-link" onclick="vialScreen.edit(\'' + it.k + '\')">' + esc(t('mark')) + '</button>';
      h += '</div>';
    });
    h += '<button type="button" class="sc-link" onclick="vialScreen.toggle()">' + esc(t('hide')) + '</button></div>';
    box.innerHTML = h;
  }

  var css = document.createElement('style');
  css.textContent = '#rdScreen:empty{display:none;}#rdScreen{margin:12px 0;}'
    + '.sc-row{padding:10px 0;border-top:1px solid rgba(255,255,255,.08);}.sc-n{font-weight:600;}.sc-o{opacity:.7;font-size:.92em;margin:2px 0;}'
    + '.sc-s{font-size:.92em;}.sc-due .sc-s{color:var(--gold-lt);}'
    + '.sc-ed{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:6px;}.sc-ed input{font:inherit;padding:6px 8px;border-radius:10px;border:1px solid var(--gold-dim);background:transparent;color:inherit;}'
    + '.sc-link{background:none;border:0;padding:6px 0;color:inherit;opacity:.75;text-decoration:underline;font:inherit;cursor:pointer;}';
  document.head.appendChild(css);

  window.vialScreen = {
    card: card, due: due, name: function (k) { return t('n_' + k); },
    toggle: function () { open = !open; editK = ''; card(); },
    edit: function (k) { editK = k; card(); },
    save: function (k) { var e = $('sc-in'), v = e && e.value; if (v && /^\d{4}-\d{2}$/.test(v) && v <= nowYM()) { var m = marks(); m[k] = v; try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (x) {} } editK = ''; card(); },
    clear: function (k) { var m = marks(); delete m[k]; try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (x) {} editK = ''; card(); }
  };
  card();
})();
