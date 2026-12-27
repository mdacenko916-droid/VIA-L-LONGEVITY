/* VIA·L — «Интимный комфорт»: сухость и повторные циститы (2026-12-27). Карточка в шаге 3 «Что делать сегодня» (#rdGsm).
   Только женщины (в ADAM-L не подключается). Видна по отметкам профиля (gsm):
     hydration_shift «Вагинальная сухость», comfort_need «Дискомфорт при близости» → блок «Сухость и дискомфорт»
     с оценкой 0–10 на старте и на 4/8/12-й неделе («было → стало»);
     pelvic_sensory «Частые циститы / жжение» → блок «Если циститы повторяются».
   Опора: NAMS 2020 (Menopause, PMID 32852449) — увлажняющие средства и лубриканты — первый шаг при лёгких симптомах,
   местная терапия — при выраженных (решает врач); Hooton 2018 (JAMA Intern Med, PMID 30285042) — +1,5 л воды в день:
   1,7 против 3,2 цистита за год; Cochrane 2023 (Williams, PMID 37947276) — клюквенные продукты: RR 0,70.
   Рамка для сторов: без доз, без названий препаратов, лечение — у врача. Хранение vial_gsmcare: { start, sc:[{w,v,d}] }.
   Правишь русский — правь все 12 языков. */
(function () {
  var KEY = 'vial_gsmcare';

  function L() { return (typeof lang !== 'undefined' && lang) ? lang : 'en'; }
  function tr(o) { return (o && (o[L()] || o.en)) || ''; }
  function t(k) { return tr(S[k]); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function put(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function prof() { try { return JSON.parse(localStorage.getItem('vialp_profile') || '{}') || {}; } catch (e) { return {}; } }
  function gsm() { var g = prof().gsm; return Array.isArray(g) ? g : []; }
  function male() { return String(prof().gender || '') === 'male'; }
  function dry() { var g = gsm(); return g.indexOf('hydration_shift') >= 0 || g.indexOf('comfort_need') >= 0; }
  function uti() { return gsm().indexOf('pelvic_sensory') >= 0; }
  function dayKey() { try { return (typeof _dayKey === 'function') ? _dayKey() : new Date().toISOString().slice(0, 10); } catch (e) { return ''; } }
  function week() { var s = get(); return s.start ? Math.min(12, Math.floor((Date.now() - s.start) / (7 * 86400000)) + 1) : 1; }
  // оценка: базовая сразу, потом раз на контрольную точку 4/8/12
  function scoreDue() {
    var s = get(), sc = s.sc || [];
    if (!sc.length) return 0;
    var w = week(), cp = w >= 12 ? 12 : w >= 8 ? 8 : w >= 4 ? 4 : 0;
    if (!cp) return -1;
    return sc.some(function (x) { return x.w >= cp; }) ? -1 : cp;
  }

  // ── строки ×12 (русский — канон) ──
  var S = {
    card_t: {ru:'Интимный комфорт',uk:'Інтимний комфорт',en:'Intimate comfort',es:'Confort íntimo',de:'Intimes Wohlbefinden',pt:'Conforto íntimo',fr:'Confort intime',pl:'Komfort intymny',it:'Comfort intimo',he:'נוחות אינטימית',ja:'デリケートゾーンの快適さ',ko:'여성 건강의 편안함'},
    dry_t: {ru:'Сухость и дискомфорт',uk:'Сухість і дискомфорт',en:'Dryness and discomfort',es:'Sequedad y molestias',de:'Trockenheit und Beschwerden',pt:'Secura e desconforto',fr:'Sécheresse et inconfort',pl:'Suchość i dyskomfort',it:'Secchezza e fastidio',he:'יובש ואי־נוחות',ja:'乾燥と不快感',ko:'건조함과 불편감'},
    dry_1: {ru:'Первый шаг без гормонов — увлажняющее средство для интимной зоны 2–3 раза в неделю, регулярно, а не только перед близостью. Оно работает как крем для кожи: держит влагу постоянно.',
      uk:'Перший крок без гормонів — зволожувальний засіб для інтимної зони 2–3 рази на тиждень, регулярно, а не лише перед близькістю. Він працює як крем для шкіри: тримає вологу постійно.',
      en:'The first step without hormones is an intimate moisturiser 2–3 times a week — regularly, not only before sex. It works like a skin cream: it keeps moisture in all the time.',
      es:'El primer paso sin hormonas es un hidratante para la zona íntima 2–3 veces por semana, de forma regular y no solo antes de las relaciones. Funciona como una crema para la piel: mantiene la humedad todo el tiempo.',
      de:'Der erste Schritt ohne Hormone ist eine Feuchtigkeitscreme für den Intimbereich 2–3-mal pro Woche — regelmäßig, nicht nur vor dem Sex. Sie wirkt wie eine Hautcreme: Sie hält die Feuchtigkeit ständig.',
      pt:'O primeiro passo sem hormônios é um hidratante para a região íntima 2–3 vezes por semana, com regularidade, e não só antes da relação. Funciona como um creme para a pele: mantém a umidade o tempo todo.',
      fr:'Le premier pas sans hormones est un hydratant intime 2 à 3 fois par semaine, régulièrement, et pas seulement avant les rapports. Il agit comme une crème pour la peau : il garde l’hydratation en continu.',
      pl:'Pierwszy krok bez hormonów to środek nawilżający do miejsc intymnych 2–3 razy w tygodniu, regularnie, a nie tylko przed zbliżeniem. Działa jak krem do skóry: stale utrzymuje wilgoć.',
      it:'Il primo passo senza ormoni è un idratante per la zona intima 2–3 volte a settimana, con regolarità e non solo prima dei rapporti. Funziona come una crema per la pelle: mantiene l’idratazione sempre.',
      he:'הצעד הראשון בלי הורמונים — תכשיר לחות לאזור האינטימי 2–3 פעמים בשבוע, באופן קבוע ולא רק לפני קיום יחסים. הוא פועל כמו קרם לעור: שומר על לחות כל הזמן.',
      ja:'ホルモンを使わない最初の一歩は、デリケートゾーン用の保湿剤を週2〜3回、性交の前だけでなく定期的に使うことです。肌のクリームと同じように、うるおいを保ち続けます。',
      ko:'호르몬 없이 할 수 있는 첫 단계는 여성 청결 부위용 보습제를 주 2–3회, 관계 전에만이 아니라 꾸준히 쓰는 거예요. 피부 크림처럼 늘 촉촉함을 지켜 줘요.'},
    dry_2: {ru:'Перед близостью — лубрикант на водной или силиконовой основе. Это не то же самое: лубрикант нужен на момент близости, увлажняющее средство — на каждый день.',
      uk:'Перед близькістю — лубрикант на водній або силіконовій основі. Це не те саме: лубрикант потрібен на момент близькості, зволожувальний засіб — на кожен день.',
      en:'Before sex, use a water- or silicone-based lubricant. They are different things: a lubricant is for the moment of sex, a moisturiser is for every day.',
      es:'Antes de las relaciones, un lubricante a base de agua o silicona. No es lo mismo: el lubricante es para ese momento; el hidratante, para el día a día.',
      de:'Vor dem Sex ein Gleitmittel auf Wasser- oder Silikonbasis. Das ist nicht dasselbe: Gleitmittel ist für den Moment, die Feuchtigkeitscreme für jeden Tag.',
      pt:'Antes da relação, um lubrificante à base de água ou silicone. Não é a mesma coisa: o lubrificante é para o momento, o hidratante é para o dia a dia.',
      fr:'Avant un rapport, un lubrifiant à base d’eau ou de silicone. Ce n’est pas pareil : le lubrifiant sert au moment du rapport, l’hydratant au quotidien.',
      pl:'Przed zbliżeniem — lubrykant na bazie wody lub silikonu. To nie to samo: lubrykant jest na chwilę zbliżenia, środek nawilżający — na co dzień.',
      it:'Prima dei rapporti, un lubrificante a base d’acqua o di silicone. Non è la stessa cosa: il lubrificante serve in quel momento, l’idratante ogni giorno.',
      he:'לפני קיום יחסים — חומר סיכה על בסיס מים או סיליקון. זה לא אותו דבר: חומר סיכה נועד לרגע עצמו, ותכשיר לחות — לכל יום.',
      ja:'性交の前には、水性またはシリコン系の潤滑剤を。これは別物です。潤滑剤はその時のため、保湿剤は毎日のためのものです。',
      ko:'관계 전에는 수용성이나 실리콘 윤활제를 쓰세요. 둘은 달라요: 윤활제는 그 순간을 위한 것, 보습제는 매일을 위한 거예요.'},
    dry_3: {ru:'Для подмывания — тёплая вода, без мыла, спринцеваний и ароматизированных средств: они сушат ещё сильнее.',
      uk:'Для підмивання — тепла вода, без мила, спринцювань і ароматизованих засобів: вони сушать ще сильніше.',
      en:'Wash with warm water only — no soap, douching or scented products: they dry things out even more.',
      es:'Para la higiene, agua tibia, sin jabón, duchas vaginales ni productos perfumados: resecan aún más.',
      de:'Zum Waschen nur warmes Wasser — keine Seife, keine Spülungen, keine parfümierten Produkte: Sie trocknen noch mehr aus.',
      pt:'Para a higiene, água morna, sem sabonete, duchas vaginais ou produtos perfumados: eles ressecam ainda mais.',
      fr:'Pour la toilette, de l’eau tiède, sans savon, douche vaginale ni produits parfumés : ils assèchent encore plus.',
      pl:'Do mycia — ciepła woda, bez mydła, irygacji i środków zapachowych: one jeszcze bardziej wysuszają.',
      it:'Per l’igiene, acqua tiepida, senza sapone, lavande o prodotti profumati: seccano ancora di più.',
      he:'לרחצה — מים פושרים בלבד, בלי סבון, שטיפות ותכשירים מבושמים: הם מייבשים עוד יותר.',
      ja:'洗うときはぬるま湯だけで。石けん、ビデ洗浄、香り付きの製品は乾燥をさらに強めます。',
      ko:'씻을 때는 미지근한 물만 쓰세요. 비누, 질 세정, 향이 있는 제품은 더 건조하게 만들어요.'},
    dry_src: {ru:'Откуда это: Североамериканское общество по менопаузе (2020) называет увлажняющие средства и лубриканты первым шагом при лёгких симптомах. Если за 12 недель не стало лучше или сухость сильная — обсудите с гинекологом местную терапию: при выраженной сухости она помогает сильнее всего. Выбирает её врач.',
      uk:'Звідки це: Північноамериканське товариство з менопаузи (2020) називає зволожувальні засоби й лубриканти першим кроком при легких симптомах. Якщо за 12 тижнів не стало краще або сухість сильна — обговоріть із гінекологом місцеву терапію: при вираженій сухості вона допомагає найбільше. Обирає її лікар.',
      en:'Where this comes from: the North American Menopause Society (2020) names moisturisers and lubricants as the first step for mild symptoms. If things are no better after 12 weeks, or the dryness is strong, ask a gynaecologist about local treatment: for marked dryness it helps most. The doctor chooses it.',
      es:'De dónde sale esto: la Sociedad Norteamericana de Menopausia (2020) considera los hidratantes y lubricantes el primer paso con síntomas leves. Si en 12 semanas no mejora o la sequedad es intensa, consulta con el ginecólogo un tratamiento local: con sequedad marcada es lo que más ayuda. Lo elige el médico.',
      de:'Woher das kommt: Die Nordamerikanische Menopause-Gesellschaft (2020) nennt Feuchtigkeitscremes und Gleitmittel den ersten Schritt bei leichten Beschwerden. Wird es in 12 Wochen nicht besser oder ist die Trockenheit stark, sprich mit der Gynäkologin oder dem Gynäkologen über eine lokale Behandlung: Bei deutlicher Trockenheit hilft sie am meisten. Die Wahl trifft die Ärztin oder der Arzt.',
      pt:'De onde vem isso: a Sociedade Norte-Americana de Menopausa (2020) considera hidratantes e lubrificantes o primeiro passo em sintomas leves. Se em 12 semanas não melhorar ou a secura for forte, converse com o ginecologista sobre um tratamento local: na secura acentuada é o que mais ajuda. Quem escolhe é o médico.',
      fr:'D’où cela vient : la Société nord-américaine de la ménopause (2020) fait des hydratants et lubrifiants le premier pas en cas de symptômes légers. Si rien ne s’améliore en 12 semaines ou si la sécheresse est forte, parlez au gynécologue d’un traitement local : en cas de sécheresse marquée, c’est ce qui aide le plus. C’est le médecin qui le choisit.',
      pl:'Skąd to wiadomo: Północnoamerykańskie Towarzystwo Menopauzy (2020) uznaje środki nawilżające i lubrykanty za pierwszy krok przy łagodnych objawach. Jeśli po 12 tygodniach nie jest lepiej albo suchość jest silna — porozmawiaj z ginekologiem o leczeniu miejscowym: przy nasilonej suchości pomaga najbardziej. Wybiera je lekarz.',
      it:'Da dove viene: la Società nordamericana della menopausa (2020) indica idratanti e lubrificanti come primo passo con sintomi lievi. Se in 12 settimane non va meglio o la secchezza è forte, parla con il ginecologo di una terapia locale: con secchezza marcata è ciò che aiuta di più. La sceglie il medico.',
      he:'מאיפה זה: האגודה הצפון־אמריקאית לגיל המעבר (2020) מגדירה תכשירי לחות וחומרי סיכה כצעד ראשון בתסמינים קלים. אם אחרי 12 שבועות אין שיפור או שהיובש חזק — שוחחי עם רופא/ת נשים על טיפול מקומי: ביובש משמעותי הוא עוזר הכי הרבה. את הטיפול בוחר/ת הרופא/ה.',
      ja:'根拠：北米閉経学会（2020）は、症状が軽いときの最初の一歩として保湿剤と潤滑剤を挙げています。12週たっても良くならない、または乾燥が強い場合は、婦人科で局所治療について相談しましょう。乾燥が強いときに最も効果があります。治療は医師が選びます。',
      ko:'근거: 북미폐경학회(2020)는 증상이 가벼울 때 첫 단계로 보습제와 윤활제를 권해요. 12주가 지나도 나아지지 않거나 건조함이 심하면 산부인과에서 국소 치료를 상담하세요. 건조함이 심할 때 가장 도움이 돼요. 치료는 의사가 정해요.'},
    dry_q: {ru:'Насколько беспокоят сухость и дискомфорт сейчас? 0 — не беспокоят, 10 — сильно.',uk:'Наскільки турбують сухість і дискомфорт зараз? 0 — не турбують, 10 — сильно.',en:'How much do dryness and discomfort bother you now? 0 — not at all, 10 — a lot.',es:'¿Cuánto te molestan ahora la sequedad y las molestias? 0 — nada, 10 — mucho.',de:'Wie sehr stören dich Trockenheit und Beschwerden gerade? 0 — gar nicht, 10 — sehr.',pt:'Quanto a secura e o desconforto incomodam agora? 0 — nada, 10 — muito.',fr:'À quel point la sécheresse et l’inconfort vous gênent-ils maintenant ? 0 — pas du tout, 10 — beaucoup.',pl:'Jak bardzo przeszkadzają teraz suchość i dyskomfort? 0 — wcale, 10 — bardzo.',it:'Quanto ti danno fastidio adesso secchezza e fastidio? 0 — per niente, 10 — molto.',he:'כמה מפריעים לך עכשיו היובש ואי־הנוחות? 0 — בכלל לא, 10 — מאוד.',ja:'乾燥と不快感は今どのくらい気になりますか？ 0 — 気にならない、10 — とても気になる。',ko:'건조함과 불편감이 지금 얼마나 불편한가요? 0 — 전혀, 10 — 매우.'},
    dry_due: {ru:'Неделя {n}: отметьте, как сейчас — так будет видно, помогает ли.',uk:'Тиждень {n}: позначте, як зараз — так буде видно, чи допомагає.',en:'Week {n}: mark how things are now — that shows whether it is helping.',es:'Semana {n}: marca cómo estás ahora; así se verá si ayuda.',de:'Woche {n}: Markiere, wie es jetzt ist — so siehst du, ob es hilft.',pt:'Semana {n}: marque como está agora — assim dá para ver se está ajudando.',fr:'Semaine {n} : indiquez où vous en êtes — on verra si cela aide.',pl:'Tydzień {n}: zaznacz, jak jest teraz — tak zobaczysz, czy pomaga.',it:'Settimana {n}: segna come va adesso — così si vede se aiuta.',he:'שבוע {n}: סמני איך עכשיו — כך יראו אם זה עוזר.',ja:'{n}週目：今の状態を記録しましょう。効果があるかが分かります。',ko:'{n}주차: 지금 상태를 표시하세요 — 도움이 되는지 보여요.'},
    dry_res: {ru:'Сухость и дискомфорт: было {a} → стало {b}',uk:'Сухість і дискомфорт: було {a} → стало {b}',en:'Dryness and discomfort: before {a} → now {b}',es:'Sequedad y molestias: antes {a} → ahora {b}',de:'Trockenheit und Beschwerden: vorher {a} → jetzt {b}',pt:'Secura e desconforto: antes {a} → agora {b}',fr:'Sécheresse et inconfort : avant {a} → maintenant {b}',pl:'Suchość i dyskomfort: było {a} → jest {b}',it:'Secchezza e fastidio: prima {a} → ora {b}',he:'יובש ואי־נוחות: לפני {a} → עכשיו {b}',ja:'乾燥と不快感：以前 {a} → 今 {b}',ko:'건조함과 불편감: 이전 {a} → 지금 {b}'},
    week: {ru:'Неделя {n} из 12',uk:'Тиждень {n} з 12',en:'Week {n} of 12',es:'Semana {n} de 12',de:'Woche {n} von 12',pt:'Semana {n} de 12',fr:'Semaine {n} sur 12',pl:'Tydzień {n} z 12',it:'Settimana {n} di 12',he:'שבוע {n} מתוך 12',ja:'12週中{n}週目',ko:'12주 중 {n}주차'},
    uti_t: {ru:'Если циститы повторяются',uk:'Якщо цистити повторюються',en:'If cystitis keeps coming back',es:'Si la cistitis se repite',de:'Wenn Blasenentzündungen wiederkommen',pt:'Se a cistite se repete',fr:'Si les cystites reviennent',pl:'Jeśli zapalenia pęcherza wracają',it:'Se la cistite si ripete',he:'אם דלקות בשלפוחית חוזרות',ja:'膀胱炎をくり返すなら',ko:'방광염이 자꾸 재발한다면'},
    uti_1: {ru:'Пейте больше воды — примерно на 1,5 л в день больше обычного. В испытании (Hooton, 2018) у женщин, которые так делали, циститов за год стало почти вдвое меньше: 1,7 против 3,2.',
      uk:'Пийте більше води — приблизно на 1,5 л на день більше, ніж зазвичай. У дослідженні (Hooton, 2018) у жінок, які так робили, циститів за рік стало майже вдвічі менше: 1,7 проти 3,2.',
      en:'Drink more water — about 1.5 litres a day more than usual. In a trial (Hooton, 2018), women who did this had almost half as many episodes a year: 1.7 vs 3.2.',
      es:'Bebe más agua: unos 1,5 litros al día más de lo habitual. En un ensayo (Hooton, 2018), las mujeres que lo hicieron tuvieron casi la mitad de cistitis al año: 1,7 frente a 3,2.',
      de:'Trink mehr Wasser — etwa 1,5 Liter am Tag mehr als sonst. In einer Studie (Hooton, 2018) hatten Frauen, die das taten, im Jahr fast nur halb so viele Entzündungen: 1,7 gegenüber 3,2.',
      pt:'Beba mais água — cerca de 1,5 litro por dia a mais que o habitual. Num estudo (Hooton, 2018), as mulheres que fizeram isso tiveram quase metade das cistites no ano: 1,7 contra 3,2.',
      fr:'Buvez plus d’eau — environ 1,5 litre de plus par jour que d’habitude. Dans un essai (Hooton, 2018), les femmes qui l’ont fait ont eu presque deux fois moins de cystites par an : 1,7 contre 3,2.',
      pl:'Pij więcej wody — około 1,5 litra dziennie więcej niż zwykle. W badaniu (Hooton, 2018) kobiety, które tak robiły, miały w ciągu roku prawie o połowę mniej zapaleń: 1,7 wobec 3,2.',
      it:'Bevi più acqua: circa 1,5 litri al giorno in più del solito. In uno studio (Hooton, 2018) le donne che lo hanno fatto hanno avuto quasi la metà delle cistiti in un anno: 1,7 contro 3,2.',
      he:'שתי יותר מים — בערך 1.5 ליטר ביום יותר מהרגיל. במחקר (Hooton, 2018) לנשים שעשו זאת היו בשנה כמעט חצי מהדלקות: 1.7 לעומת 3.2.',
      ja:'水をいつもより1日約1.5リットル多く飲みましょう。試験（Hooton, 2018）では、そうした女性の膀胱炎は1年でほぼ半分になりました（1.7回対3.2回）。',
      ko:'평소보다 하루에 물을 약 1.5리터 더 마시세요. 연구(Hooton, 2018)에서 이렇게 한 여성은 1년 동안 방광염이 거의 절반으로 줄었어요: 1.7회 대 3.2회.'},
    uti_2: {ru:'Клюквенные продукты: в обзоре Cochrane 2023 они снижали риск повторного цистита примерно на треть. Какую форму выбрать, обсудите со специалистом.',
      uk:'Журавлинні продукти: в огляді Cochrane 2023 вони знижували ризик повторного циститу приблизно на третину. Яку форму обрати, обговоріть зі спеціалістом.',
      en:'Cranberry products: in a 2023 Cochrane review they lowered the risk of another episode by about a third. Ask a specialist which form to choose.',
      es:'Productos de arándano rojo: en una revisión Cochrane de 2023 redujeron el riesgo de otra cistitis en torno a un tercio. Qué forma elegir, coméntalo con un especialista.',
      de:'Cranberry-Produkte: In einem Cochrane-Review von 2023 senkten sie das Risiko einer erneuten Entzündung um etwa ein Drittel. Welche Form passt, besprich mit einer Fachperson.',
      pt:'Produtos de cranberry: numa revisão Cochrane de 2023 reduziram o risco de nova cistite em cerca de um terço. Qual forma escolher, converse com um especialista.',
      fr:'Les produits à la canneberge : dans une revue Cochrane de 2023, ils ont réduit d’environ un tiers le risque de nouvelle cystite. Quelle forme choisir : parlez-en à un spécialiste.',
      pl:'Produkty z żurawiny: w przeglądzie Cochrane z 2023 roku zmniejszały ryzyko kolejnego zapalenia mniej więcej o jedną trzecią. Jaką formę wybrać, omów ze specjalistą.',
      it:'Prodotti al mirtillo rosso: in una revisione Cochrane del 2023 hanno ridotto di circa un terzo il rischio di un’altra cistite. Quale forma scegliere, parlane con uno specialista.',
      he:'מוצרי חמוציות: בסקירת Cochrane מ־2023 הם הפחיתו את הסיכון לדלקת נוספת בכשליש. איזו צורה לבחור — כדאי לברר עם איש/אשת מקצוע.',
      ja:'クランベリー製品：2023年のコクラン・レビューでは、再発のリスクが約3分の1下がりました。どの形を選ぶかは専門家に相談しましょう。',
      ko:'크랜베리 제품: 2023년 코크란 리뷰에서 재발 위험을 약 3분의 1 낮췄어요. 어떤 형태를 고를지는 전문가와 상의하세요.'},
    uti_3: {ru:'После менопаузы повторные циститы часто связаны с сухостью слизистой. Гинеколог может предложить местную терапию — она снижает риск.',
      uk:'Після менопаузи повторні цистити часто повʼязані із сухістю слизової. Гінеколог може запропонувати місцеву терапію — вона знижує ризик.',
      en:'After menopause, repeat cystitis is often linked to dryness of the tissues. A gynaecologist may offer local treatment — it lowers the risk.',
      es:'Después de la menopausia, la cistitis repetida suele estar ligada a la sequedad de la mucosa. El ginecólogo puede proponer un tratamiento local, que reduce el riesgo.',
      de:'Nach der Menopause hängen wiederkehrende Blasenentzündungen oft mit trockener Schleimhaut zusammen. Die Gynäkologin oder der Gynäkologe kann eine lokale Behandlung anbieten — sie senkt das Risiko.',
      pt:'Depois da menopausa, a cistite repetida costuma estar ligada à secura da mucosa. O ginecologista pode propor um tratamento local, que reduz o risco.',
      fr:'Après la ménopause, les cystites à répétition sont souvent liées à la sécheresse des muqueuses. Le gynécologue peut proposer un traitement local — il réduit le risque.',
      pl:'Po menopauzie nawracające zapalenia pęcherza często wiążą się z suchością śluzówki. Ginekolog może zaproponować leczenie miejscowe — zmniejsza ono ryzyko.',
      it:'Dopo la menopausa, la cistite ricorrente è spesso legata alla secchezza della mucosa. Il ginecologo può proporre una terapia locale, che riduce il rischio.',
      he:'אחרי גיל המעבר, דלקות חוזרות קשורות לעיתים קרובות ליובש של הרירית. רופא/ת נשים יכולים להציע טיפול מקומי — הוא מפחית את הסיכון.',
      ja:'閉経後にくり返す膀胱炎は、粘膜の乾燥と関係していることがよくあります。婦人科で局所治療を勧められることがあり、再発のリスクを下げます。',
      ko:'폐경 후 반복되는 방광염은 점막 건조와 관련된 경우가 많아요. 산부인과에서 국소 치료를 권할 수 있고, 위험을 낮춰 줘요.'},
    doc_t: {ru:'Когда к врачу',uk:'Коли до лікаря',en:'When to see a doctor',es:'Cuándo ir al médico',de:'Wann zur Ärztin oder zum Arzt',pt:'Quando procurar o médico',fr:'Quand consulter',pl:'Kiedy do lekarza',it:'Quando andare dal medico',he:'מתי לפנות לרופא/ה',ja:'受診したほうがよいとき',ko:'병원에 가야 할 때'},
    uti_doc: {ru:'• температура, боль в пояснице или боку, кровь в моче — к врачу сегодня;\n• циститы 2 раза за полгода или 3 раза за год — повод обследоваться;\n• при беременности — с любым циститом к врачу.',
      uk:'• температура, біль у попереку чи боці, кров у сечі — до лікаря сьогодні;\n• цистити 2 рази за пів року або 3 рази за рік — привід обстежитися;\n• під час вагітності — з будь-яким циститом до лікаря.',
      en:'• fever, pain in the lower back or side, blood in the urine — see a doctor today;\n• cystitis twice in 6 months or 3 times in a year — a reason to get checked;\n• during pregnancy — see a doctor with any cystitis.',
      es:'• fiebre, dolor en la zona lumbar o en el costado, sangre en la orina: al médico hoy;\n• cistitis 2 veces en 6 meses o 3 en un año: motivo para hacerse un estudio;\n• en el embarazo: al médico con cualquier cistitis.',
      de:'• Fieber, Schmerzen im unteren Rücken oder in der Flanke, Blut im Urin — heute zur Ärztin oder zum Arzt;\n• 2 Entzündungen in 6 Monaten oder 3 in einem Jahr — ein Grund für eine Untersuchung;\n• in der Schwangerschaft — mit jeder Blasenentzündung zur Ärztin oder zum Arzt.',
      pt:'• febre, dor na lombar ou no lado, sangue na urina — ao médico hoje;\n• cistite 2 vezes em 6 meses ou 3 em um ano — motivo para investigar;\n• na gravidez — ao médico com qualquer cistite.',
      fr:'• fièvre, douleur dans le bas du dos ou sur le côté, sang dans les urines — consultez aujourd’hui ;\n• 2 cystites en 6 mois ou 3 en un an — une raison de faire un bilan ;\n• pendant la grossesse — consultez pour toute cystite.',
      pl:'• gorączka, ból w krzyżu lub w boku, krew w moczu — do lekarza dziś;\n• zapalenie 2 razy w pół roku albo 3 razy w roku — powód, by się przebadać;\n• w ciąży — z każdym zapaleniem do lekarza.',
      it:'• febbre, dolore lombare o al fianco, sangue nelle urine — dal medico oggi;\n• cistite 2 volte in 6 mesi o 3 in un anno — motivo per fare accertamenti;\n• in gravidanza — dal medico per qualsiasi cistite.',
      he:'• חום, כאב בגב התחתון או בצד, דם בשתן — לרופא/ה היום;\n• דלקת פעמיים בחצי שנה או 3 פעמים בשנה — סיבה להיבדק;\n• בהריון — עם כל דלקת לרופא/ה.',
      ja:'• 発熱、腰やわき腹の痛み、血尿 — 今日受診を；\n• 半年に2回、または1年に3回の膀胱炎 — 検査を受けるきっかけです；\n• 妊娠中 — 膀胱炎はすべて受診を。',
      ko:'• 열, 허리나 옆구리 통증, 혈뇨 — 오늘 병원에 가세요;\n• 6개월에 2번 또는 1년에 3번 방광염 — 검사를 받아 볼 이유예요;\n• 임신 중 — 방광염이면 무엇이든 병원에 가세요.'},
    dry_doc: {ru:'• кровянистые выделения после менопаузы, боль, новые высыпания или язвочки — к гинекологу, не откладывая;\n• за 12 недель не стало лучше — обсудите местную терапию с гинекологом.',
      uk:'• кровʼянисті виділення після менопаузи, біль, нові висипання чи виразочки — до гінеколога, не відкладаючи;\n• за 12 тижнів не стало краще — обговоріть місцеву терапію з гінекологом.',
      en:'• bleeding or spotting after menopause, pain, new rashes or sores — see a gynaecologist without delay;\n• no better after 12 weeks — ask a gynaecologist about local treatment.',
      es:'• sangrado o manchado después de la menopausia, dolor, erupciones o llagas nuevas: al ginecólogo sin esperar;\n• sin mejoría en 12 semanas: consulta un tratamiento local con el ginecólogo.',
      de:'• Blutungen oder Schmierblutungen nach der Menopause, Schmerzen, neuer Ausschlag oder wunde Stellen — ohne Aufschub zur Gynäkologin oder zum Gynäkologen;\n• nach 12 Wochen keine Besserung — lokale Behandlung gynäkologisch besprechen.',
      pt:'• sangramento ou escape depois da menopausa, dor, novas erupções ou feridas — ao ginecologista sem demora;\n• sem melhora em 12 semanas — converse com o ginecologista sobre tratamento local.',
      fr:'• saignements ou pertes de sang après la ménopause, douleur, nouvelles éruptions ou petites plaies — consultez un gynécologue sans attendre ;\n• pas de mieux en 12 semaines — parlez d’un traitement local au gynécologue.',
      pl:'• krwawienie lub plamienie po menopauzie, ból, nowe wysypki lub ranki — do ginekologa bez zwłoki;\n• po 12 tygodniach bez poprawy — omów z ginekologiem leczenie miejscowe.',
      it:'• sanguinamento o perdite dopo la menopausa, dolore, nuove eruzioni o piaghe — dal ginecologo senza rimandare;\n• nessun miglioramento in 12 settimane — parla con il ginecologo di una terapia locale.',
      he:'• דימום או הכתמה אחרי גיל המעבר, כאב, פריחה או פצעים חדשים — לרופא/ת נשים בלי לדחות;\n• אין שיפור אחרי 12 שבועות — שוחחי עם רופא/ת נשים על טיפול מקומי.',
      ja:'• 閉経後の出血や少量の出血、痛み、新しい発疹やただれ — 先延ばしにせず婦人科へ；\n• 12週たっても良くならない — 婦人科で局所治療を相談。',
      ko:'• 폐경 후 출혈이나 갈색 분비물, 통증, 새로운 발진이나 상처 — 미루지 말고 산부인과로;\n• 12주가 지나도 나아지지 않음 — 산부인과에서 국소 치료를 상담하세요.'}
  };

  // ── карточка ──
  function card() {
    var box = $('rdGsm'); if (!box) return;
    if (male() || !(dry() || uti())) { box.innerHTML = ''; return; }
    var h = '<div class="sl-card"><div class="sl-h">🌿 ' + esc(t('card_t')) + '</div>';
    if (dry()) {
      var s = get(), w = week(), due = scoreDue(), sc = s.sc || [];
      h += '<div class="sl-lbl">' + esc(t('dry_t')) + '</div>'
        + '<div class="sl-tx">' + esc(t('dry_1')) + '</div>'
        + '<div class="sl-tx">' + esc(t('dry_2')) + '</div>'
        + '<div class="sl-tx">' + esc(t('dry_3')) + '</div>';
      if (due >= 0) {
        h += '<div class="sl-lbl">' + esc(due ? t('dry_due').replace('{n}', due) : t('dry_q')) + '</div>'
          + (due ? '<div class="sl-tx">' + esc(t('dry_q')) + '</div>' : '')
          + '<div class="gc-sc">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
            return '<button type="button" class="sl-pill" onclick="vialGsm.score(' + n + ')">' + n + '</button>'; }).join('') + '</div>';
      }
      if (sc.length >= 2) h += '<div class="sl-lbl">' + esc(t('dry_res').replace('{a}', sc[0].v).replace('{b}', sc[sc.length - 1].v)) + '</div>';
      if (s.start) h += '<div class="sl-lbl">' + esc(t('week').replace('{n}', w)) + '</div>';
      h += '<div class="sl-note">' + esc(t('dry_src')) + '</div>'
        + '<div class="sl-lbl">' + esc(t('doc_t')) + '</div><div class="sl-note gc-pre">' + esc(t('dry_doc')) + '</div>';
    }
    if (uti()) {
      h += '<div class="sl-lbl">' + esc(t('uti_t')) + '</div>'
        + '<div class="sl-tx">' + esc(t('uti_1')) + '</div>'
        + '<div class="sl-tx">' + esc(t('uti_2')) + '</div>'
        + '<div class="sl-tx">' + esc(t('uti_3')) + '</div>'
        + '<div class="sl-lbl">' + esc(t('doc_t')) + '</div><div class="sl-note gc-pre">' + esc(t('uti_doc')) + '</div>';
    }
    box.innerHTML = h + '</div>';
  }

  var css = document.createElement('style');
  css.textContent = '#rdGsm:empty{display:none;}#rdGsm{margin:12px 0;}'
    + '.gc-sc{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px;}.gc-sc .sl-pill{flex:0 0 auto;min-width:40px;}'
    + '.gc-pre{white-space:pre-wrap;}';
  document.head.appendChild(css);

  window.vialGsm = {
    card: card,
    score: function (n) { var s = get(); if (!s.start) s.start = Date.now(); s.sc = (s.sc || []).concat([{ w: (s.sc && s.sc.length) ? week() : 0, v: n, d: dayKey() }]).slice(-12); put(s); card(); },
    state: function () { var s = get(); return { dry: !male() && dry(), uti: !male() && uti(), week: s.start ? week() : 0, sc: s.sc || [] }; }
  };
  card();
})();
