/* VIA·L — карта рычагов и решение недели (2026-10-02). Основа единого разбора «состояние + жалобы».
   Решение владельца и Марины: человек — один организм, рекомендация на неделю ОДНА («фокус недели»), а не
   по шагу на каждую жалобу. Один рычаг закрывает сразу несколько жалоб, поэтому фокус выбирается по карте:
   какой рычаг покрывает больше всего из отмеченного человеком. Выбирает и решает КОД; ИИ в недельном разборе
   это решение только объясняет. Утверждено на странице docs/COMPLAINT-BLOCK-PROPOSAL.html.

   Откуда связи «рычаг → жалоба»: паттерны базы знаний воркера (P-F1 приливы, P-F5 энергия, P-F7 вес,
   P-F9/P-F10 настроение и туман, P-F12 боли и мышцы, P-F17 сон). Мужской «драйв» (2026-10-09, решение владельца
   и Марины): подъём в одно время, потом силовая — P-M2 (регулярность сна), P-M1 (сон, силовые); «вечер» к драйву
   нарочно не привязан, чтобы при равном счёте первым шёл подъём. Либидо и цикл общих рычагов не имеют — по ним
   остаются карточки complaint-table.js и путь к специалисту (либидо у мужчин — ещё и P-M11, сосудистый сигнал).

   ТЕКСТ ФИКСИРОВАННЫЙ: доз и обещаний нет. Правишь русский — правь все 12 языков; число шагов у рычага
   одинаково во всех языках. В строках только типографские кавычки и апостроф ’.
   Здесь же — отрисовка блока «Фокус недели» (vialFocusHTML): состояние считает страница, модуль только рисует. */
(function(){
  // cover — жалобы, которым рычаг помогает (ключи CMP_ITEMS); metrics — что смотреть «до → после» (_EXP_KEYS).
  // Порядок в списке = приоритет при равном счёте: сначала простое и сильное.
  var LEVERS = [
    { key:'evening', cover:['sleep','hf','energy'], metrics:['sleepHours','deepMin','rhr'],
      t:{ru:'Кофе до 14:00, вечер без алкоголя, ранний ужин',uk:'Кава до 14:00, вечір без алкоголю, рання вечеря',en:'Coffee before 2 pm, no evening alcohol, early dinner',es:'Café antes de las 14:00, noche sin alcohol, cena temprana',de:'Kaffee bis 14 Uhr, abends kein Alkohol, frühes Abendessen',pt:'Café até as 14h, noite sem álcool, jantar cedo',fr:'Café avant 14 h, soirée sans alcool, dîner tôt',pl:'Kawa do 14:00, wieczór bez alkoholu, wczesna kolacja',it:'Caffè entro le 14, sera senza alcol, cena presto',he:'קפה עד 14:00, ערב בלי אלכוהול, ארוחת ערב מוקדמת',ja:'コーヒーは14時まで、夜はお酒なし、夕食は早めに',ko:'커피는 오후 2시까지, 저녁엔 술 없이, 이른 저녁 식사'},
      s:[{ru:'Кофе и крепкий чай — только до 14:00.',uk:'Кава та міцний чай — лише до 14:00.',en:'Coffee and strong tea — only before 2 pm.',es:'Café y té fuerte, solo antes de las 14:00.',de:'Kaffee und starker Tee nur bis 14 Uhr.',pt:'Café e chá forte — só até as 14h.',fr:'Café et thé fort — uniquement avant 14 h.',pl:'Kawa i mocna herbata — tylko do 14:00.',it:'Caffè e tè forte solo entro le 14.',he:'קפה ותה חזק — רק עד 14:00.',ja:'コーヒーと濃いお茶は14時まで。',ko:'커피와 진한 차는 오후 2시까지만.'},
         {ru:'Алкоголь вечером — пауза на неделю.',uk:'Алкоголь увечері — пауза на тиждень.',en:'Evening alcohol — a one-week pause.',es:'Alcohol por la noche: una semana de pausa.',de:'Alkohol am Abend — eine Woche Pause.',pt:'Álcool à noite — uma semana de pausa.',fr:'Alcool le soir — une semaine de pause.',pl:'Alkohol wieczorem — tydzień przerwy.',it:'Alcol la sera — una settimana di pausa.',he:'אלכוהול בערב — הפסקה לשבוע.',ja:'夜のお酒は1週間お休み。',ko:'저녁 술은 일주일 쉬기.'},
         {ru:'Ужин — за три часа до сна.',uk:'Вечеря — за три години до сну.',en:'Dinner three hours before bed.',es:'Cena tres horas antes de dormir.',de:'Abendessen drei Stunden vor dem Schlafen.',pt:'Jantar três horas antes de dormir.',fr:'Dîner trois heures avant le coucher.',pl:'Kolacja trzy godziny przed snem.',it:'Cena tre ore prima di dormire.',he:'ארוחת ערב שלוש שעות לפני השינה.',ja:'夕食は就寝の3時間前までに。',ko:'저녁은 잠들기 3시간 전에.'}] },
    { key:'ba', cover:['mood'], metrics:['stress','energy'],   // 2026-11-24 (§10.5 п.9): поведенческая активация при лёгком снижении настроения — не хуже КПТ (COBRA, Richards 2016 Lancet; Cochrane 2020 BA); NICE NG222 — первая ступень при лёгкой депрессии. Стоит раньше «подъёма»: при одной жалобе «настроение» выигрывает она
      t:{ru:'Настроение: маленькие дела по плану',uk:'Настрій: маленькі справи за планом',en:'Mood: small activities on a plan',es:'Ánimo: pequeñas actividades con plan',de:'Stimmung: kleine Aktivitäten nach Plan',pt:'Humor: pequenas atividades com plano',fr:'Humeur : petites activités planifiées',pl:'Nastrój: małe czynności według planu',it:'Umore: piccole attività in programma',he:'מצב רוח: פעולות קטנות לפי תוכנית',ja:'気分：小さな行動を予定どおりに',ko:'기분: 작은 활동을 계획대로'},
      s:[{ru:'Каждый день — одно маленькое приятное или важное дело в заранее выбранное время.',uk:'Щодня — одна маленька приємна або важлива справа в заздалегідь обраний час.',en:'Every day, one small enjoyable or meaningful activity at a time you chose in advance.',es:'Cada día, una pequeña actividad agradable o importante a una hora elegida de antemano.',de:'Jeden Tag eine kleine angenehme oder wichtige Aktivität zu einer vorher festgelegten Zeit.',pt:'Todo dia, uma pequena atividade agradável ou importante num horário escolhido antes.',fr:'Chaque jour, une petite activité agréable ou importante à une heure choisie à l’avance.',pl:'Codziennie jedna mała przyjemna lub ważna czynność o wcześniej wybranej porze.',it:'Ogni giorno una piccola attività piacevole o importante a un’ora scelta in anticipo.',he:'בכל יום — פעולה קטנה אחת, נעימה או חשובה, בשעה שבחרתם מראש.',ja:'毎日ひとつ、楽しいこと・大切なことを、前もって決めた時間に。',ko:'매일 하나, 즐겁거나 의미 있는 작은 일을 미리 정한 시간에.'},
         {ru:'Делать по плану, даже без настроения: желание часто приходит уже в процессе.',uk:'Робити за планом, навіть без настрою: бажання часто зʼявляється вже в процесі.',en:'Do it as planned, even without the mood for it: motivation often comes once you start.',es:'Hazla según el plan, aunque no tengas ganas: las ganas suelen llegar ya en marcha.',de:'Nach Plan handeln, auch ohne Lust: Die Lust kommt oft erst dabei.',pt:'Faça conforme o plano, mesmo sem vontade: a vontade costuma vir no meio do caminho.',fr:'Faites-la comme prévu, même sans envie : l’envie vient souvent une fois qu’on a commencé.',pl:'Rób według planu, nawet bez nastroju: chęć często przychodzi dopiero w trakcie.',it:'Falla come previsto, anche senza voglia: la voglia spesso arriva strada facendo.',he:'לעשות לפי התוכנית, גם בלי חשק: החשק מגיע לעיתים קרובות תוך כדי.',ja:'気分が乗らなくても予定どおりに。やる気は始めてから出てくることが多いものです。',ko:'기분이 없어도 계획대로 하세요. 의욕은 시작한 뒤에 생기는 경우가 많아요.'},
         {ru:'До и после дела оценить настроение от 0 до 10.',uk:'До і після справи оцінити настрій від 0 до 10.',en:'Rate your mood from 0 to 10 before and after.',es:'Puntúa tu ánimo de 0 a 10 antes y después.',de:'Vorher und nachher die Stimmung von 0 bis 10 bewerten.',pt:'Dê uma nota de 0 a 10 ao seu humor antes e depois.',fr:'Notez votre humeur de 0 à 10 avant et après.',pl:'Przed i po oceń nastrój od 0 do 10.',it:'Dai un voto da 0 a 10 al tuo umore prima e dopo.',he:'לפני ואחרי — לדרג את מצב הרוח מ־0 עד 10.',ja:'行動の前と後に、気分を0〜10で点数にしましょう。',ko:'하기 전과 후에 기분을 0~10점으로 매겨 보세요.'}] },
    { key:'wake', cover:['sleep','energy','mood','fog','drive'], metrics:['sleepHours','energy'],
      t:{ru:'Подъём в одно время и утренний свет',uk:'Підйом в один і той самий час і ранкове світло',en:'Same wake-up time and morning light',es:'Levantarse a la misma hora y luz por la mañana',de:'Feste Aufstehzeit und Morgenlicht',pt:'Acordar no mesmo horário e luz da manhã',fr:'Lever à heure fixe et lumière du matin',pl:'Stała pora wstawania i poranne światło',it:'Sveglia alla stessa ora e luce del mattino',he:'קימה בשעה קבועה ואור בוקר',ja:'同じ時刻に起きて朝の光を浴びる',ko:'같은 시간에 일어나고 아침 햇빛 쬐기'},
      s:[{ru:'Вставать в одно и то же время все семь дней, включая выходные.',uk:'Вставати в один і той самий час усі сім днів, зокрема у вихідні.',en:'Get up at the same time all seven days, weekends included.',es:'Levántate a la misma hora los siete días, también el fin de semana.',de:'An allen sieben Tagen zur gleichen Zeit aufstehen, auch am Wochenende.',pt:'Levantar no mesmo horário nos sete dias, inclusive no fim de semana.',fr:'Se lever à la même heure les sept jours, week-end compris.',pl:'Wstawać o tej samej porze przez wszystkie siedem dni, także w weekend.',it:'Alzarsi alla stessa ora tutti e sette i giorni, weekend compreso.',he:'לקום באותה שעה בכל שבעת הימים, גם בסוף השבוע.',ja:'週末も含め、7日間とも同じ時刻に起きる。',ko:'주말을 포함해 7일 모두 같은 시간에 일어나기.'},
         {ru:'В первый час после подъёма — 10–15 минут дневного света.',uk:'У першу годину після підйому — 10–15 хвилин денного світла.',en:'In the first hour after waking — 10–15 minutes of daylight.',es:'En la primera hora tras levantarte, 10–15 minutos de luz natural.',de:'In der ersten Stunde nach dem Aufstehen 10–15 Minuten Tageslicht.',pt:'Na primeira hora após acordar, 10–15 minutos de luz do dia.',fr:'Dans l’heure qui suit le lever, 10 à 15 minutes de lumière du jour.',pl:'W pierwszej godzinie po wstaniu — 10–15 minut światła dziennego.',it:'Nella prima ora dopo la sveglia, 10–15 minuti di luce naturale.',he:'בשעה הראשונה אחרי הקימה — 10–15 דקות של אור יום.',ja:'起床後1時間以内に、10〜15分ほど日光を浴びる。',ko:'일어난 뒤 한 시간 안에 10–15분 햇빛 쬐기.'}] },
    { key:'strength', cover:['hf','energy','mood','weight','pain','muscle','drive'], metrics:['hf','energy','hrv'],
      t:{ru:'Силовая два раза в неделю',uk:'Силове тренування двічі на тиждень',en:'Strength training twice a week',es:'Fuerza dos veces por semana',de:'Krafttraining zweimal pro Woche',pt:'Treino de força duas vezes por semana',fr:'Renforcement musculaire deux fois par semaine',pl:'Trening siłowy dwa razy w tygodniu',it:'Allenamento di forza due volte a settimana',he:'אימון כוח פעמיים בשבוע',ja:'週2回の筋トレ',ko:'주 2회 근력 운동'},
      s:[{ru:'Две силовые тренировки по 30–40 минут в разные дни.',uk:'Два силові тренування по 30–40 хвилин у різні дні.',en:'Two strength sessions of 30–40 minutes on separate days.',es:'Dos sesiones de fuerza de 30–40 minutos en días distintos.',de:'Zwei Krafteinheiten von 30–40 Minuten an verschiedenen Tagen.',pt:'Dois treinos de força de 30–40 minutos em dias diferentes.',fr:'Deux séances de renforcement musculaire de 30 à 40 minutes, à des jours différents.',pl:'Dwa treningi siłowe po 30–40 minut w różne dni.',it:'Due sedute di forza da 30–40 minuti in giorni diversi.',he:'שני אימוני כוח של 30–40 דקות בימים נפרדים.',ja:'別々の日に、30〜40分の筋トレを2回。',ko:'서로 다른 날에 30–40분 근력 운동 두 번.'},
         {ru:'Основа — приседания, тяги и жимы; без боли.',uk:'Основа — присідання, тяги та жими; без болю.',en:'Build on squats, pulls and presses; stay pain-free.',es:'La base: sentadillas, tracciones y empujes; sin dolor.',de:'Basis: Kniebeugen, Zug- und Drückübungen; schmerzfrei.',pt:'A base: agachamentos, movimentos de puxar e de empurrar; sem dor.',fr:'La base : squats, tirages et poussées ; sans douleur.',pl:'Podstawa to przysiady, przyciągania i wyciskania; bez bólu.',it:'La base: squat, trazioni e spinte; senza dolore.',he:'הבסיס — סקוואטים, משיכות ודחיפות; בלי כאב.',ja:'基本はスクワット、引く動き、押す動き。痛みのない範囲で。',ko:'기본은 스쿼트, 당기기, 밀기 — 통증 없는 범위에서.'}] },
    { key:'protein', cover:['energy','weight','pain','muscle','crave','hair'], metrics:['energy'],
      t:{ru:'Белок в каждый приём, начиная с завтрака',uk:'Білок у кожному прийомі їжі, починаючи зі сніданку',en:'Protein at every meal, starting with breakfast',es:'Proteína en cada comida, empezando por el desayuno',de:'Eiweiß zu jeder Mahlzeit, beginnend mit dem Frühstück',pt:'Proteína em cada refeição, começando pelo café da manhã',fr:'Des protéines à chaque repas, dès le petit-déjeuner',pl:'Białko w każdym posiłku, zaczynając od śniadania',it:'Proteine a ogni pasto, a partire dalla colazione',he:'חלבון בכל ארוחה, החל מארוחת הבוקר',ja:'朝食から、毎食タンパク質を',ko:'아침부터 매 끼니 단백질'},
      s:[{ru:'В каждом приёме пищи — источник белка.',uk:'У кожному прийомі їжі — джерело білка.',en:'A source of protein at every meal.',es:'Una fuente de proteína en cada comida.',de:'Zu jeder Mahlzeit eine Eiweißquelle.',pt:'Uma fonte de proteína em cada refeição.',fr:'Une source de protéines à chaque repas.',pl:'W każdym posiłku źródło białka.',it:'Una fonte di proteine a ogni pasto.',he:'מקור חלבון בכל ארוחה.',ja:'毎食、タンパク質のとれる食品を入れる。',ko:'매 끼니에 단백질 식품 넣기.'},
         {ru:'Начать с завтрака: там белка обычно меньше всего.',uk:'Почати зі сніданку: там білка зазвичай найменше.',en:'Start with breakfast: that is usually where protein is lowest.',es:'Empieza por el desayuno: ahí suele faltar más proteína.',de:'Mit dem Frühstück beginnen: dort ist der Eiweißanteil meist am geringsten.',pt:'Comece pelo café da manhã: é onde costuma faltar mais proteína.',fr:'Commencer par le petit-déjeuner : c’est là que les protéines manquent le plus.',pl:'Zacznij od śniadania: tam białka jest zwykle najmniej.',it:'Inizia dalla colazione: è lì che di solito le proteine mancano di più.',he:'להתחיל מארוחת הבוקר: שם החלבון בדרך כלל הכי חסר.',ja:'まず朝食から。朝はタンパク質が不足しがちです。',ko:'아침부터 시작하기: 보통 아침에 단백질이 가장 부족합니다.'}] },
    { key:'cool', cover:['sleep','hf'], metrics:['sleepHours','hf'],
      t:{ru:'Прохладная спальня',uk:'Прохолодна спальня',en:'A cool bedroom',es:'Dormitorio fresco',de:'Kühles Schlafzimmer',pt:'Quarto fresco',fr:'Chambre fraîche',pl:'Chłodna sypialnia',it:'Camera fresca',he:'חדר שינה קריר',ja:'涼しい寝室',ko:'서늘한 침실'},
      s:[{ru:'Спальня прохладная и тёмная.',uk:'Спальня прохолодна й темна.',en:'Keep the bedroom cool and dark.',es:'Dormitorio fresco y oscuro.',de:'Schlafzimmer kühl und dunkel halten.',pt:'Quarto fresco e escuro.',fr:'Chambre fraîche et sombre.',pl:'Sypialnia chłodna i ciemna.',it:'Camera fresca e buia.',he:'חדר שינה קריר וחשוך.',ja:'寝室は涼しく、暗くする。',ko:'침실은 서늘하고 어둡게.'},
         {ru:'Постель и одежда для сна — из дышащих тканей, слоями.',uk:'Постіль і одяг для сну — із тканин, що дихають, шарами.',en:'Bedding and sleepwear in breathable fabrics, in layers.',es:'Ropa de cama y de dormir de tejidos transpirables, por capas.',de:'Bettwäsche und Schlafkleidung aus atmungsaktiven Stoffen, in Schichten.',pt:'Roupa de cama e de dormir em tecidos respiráveis, em camadas.',fr:'Literie et vêtements de nuit en tissus respirants, en plusieurs couches.',pl:'Pościel i ubranie do snu z oddychających tkanin, warstwami.',it:'Lenzuola e abiti da notte in tessuti traspiranti, a strati.',he:'מצעים ובגדי שינה מבדים נושמים, בשכבות.',ja:'寝具と寝間着は通気性のよい素材を重ねて。',ko:'침구와 잠옷은 통기성 좋은 소재로, 겹쳐서.'}] },
    { key:'hfcbt', cover:['hf'], metrics:['hf'],   // 2026-11-24 (ЧТО-КАК-РЕЗУЛЬТАТ §10.5 п.1): КПТ при приливах — снижает «насколько мешают» (MENOS 2, Ayers 2012; The Menopause Society 2023, уровень I), частоту почти не меняет
      t:{ru:'Спокойнее с приливами: приёмы КПТ',uk:'Спокійніше з припливами: прийоми КПТ',en:'Calmer with hot flashes: CBT techniques',es:'Más calma con los sofocos: técnicas de TCC',de:'Gelassener mit Hitzewallungen: KVT-Techniken',pt:'Mais calma com as ondas de calor: técnicas de TCC',fr:'Plus sereine face aux bouffées : techniques de TCC',pl:'Spokojniej z uderzeniami gorąca: techniki CBT',it:'Più serena con le vampate: tecniche di TCC',he:'רגועה יותר עם גלי חום: טכניקות CBT',ja:'ほてりと穏やかに付き合う：認知行動療法のコツ',ko:'열감을 더 차분하게: 인지행동치료 기법'},
      s:[{ru:'Начался прилив — не бороться: медленный выдох, плечи вниз, пусть волна пройдёт.',uk:'Почався приплив — не боротися: повільний видих, плечі вниз, нехай хвиля мине.',en:'When a hot flash starts, don’t fight it: a slow out-breath, shoulders down, let the wave pass.',es:'Si empieza un sofoco, no luches: espira despacio, baja los hombros y deja pasar la ola.',de:'Beginnt eine Hitzewallung, nicht dagegen ankämpfen: langsam ausatmen, Schultern sinken lassen, die Welle vorbeiziehen lassen.',pt:'Começou uma onda de calor — não lute: expire devagar, ombros para baixo, deixe a onda passar.',fr:'Quand une bouffée commence, ne luttez pas : expirez lentement, épaules relâchées, laissez passer la vague.',pl:'Zaczyna się uderzenie gorąca — nie walcz: powolny wydech, ramiona w dół, niech fala przejdzie.',it:'Quando inizia una vampata, non combatterla: espira lentamente, spalle giù, lascia passare l’onda.',he:'התחיל גל חום — לא להילחם: נשיפה איטית, כתפיים למטה, לתת לגל לעבור.',ja:'ほてりが始まったら、抵抗しない：ゆっくり息を吐き、肩を下げ、波が過ぎるのを待つ。',ko:'열감이 시작되면 맞서지 말고: 천천히 숨을 내쉬고, 어깨를 내리고, 파도가 지나가게 두세요.'},
         {ru:'Заметить мысль «все видят» и заменить спокойной: «мне это заметнее, чем другим».',uk:'Помітити думку «усі бачать» і замінити спокійною: «мені це помітніше, ніж іншим».',en:'Notice the thought “everyone can see” and swap it for a calmer one: “I notice it more than others do.”',es:'Detecta el pensamiento «todos lo ven» y cámbialo por uno más tranquilo: «yo lo noto más que los demás».',de:'Den Gedanken „Alle sehen es“ bemerken und durch einen ruhigeren ersetzen: „Ich bemerke es mehr als die anderen.“',pt:'Perceber o pensamento «todo mundo está vendo» e trocar por um mais calmo: «eu percebo mais do que os outros».',fr:'Repérer la pensée « tout le monde le voit » et la remplacer par une plus calme : « je le remarque plus que les autres ».',pl:'Zauważ myśl „wszyscy widzą” i zamień ją na spokojniejszą: „ja to zauważam bardziej niż inni”.',it:'Nota il pensiero «lo vedono tutti» e sostituiscilo con uno più calmo: «io lo noto più degli altri».',he:'לשים לב למחשבה ״כולם רואים״ ולהחליף אותה ברגועה יותר: ״אני מרגישה את זה יותר מאחרים״.',ja:'「みんなに見られている」という考えに気づき、「自分が思うほど周りは気づいていない」と置き換える。',ko:'‘다들 보고 있어’라는 생각을 알아차리고 ‘남들보다 내가 더 느끼는 거야’로 바꿔 보세요.'},
         {ru:'Ночью после прилива — одеяло в сторону, подушку прохладной стороной и снова ко сну, не глядя на часы.',uk:'Уночі після припливу — ковдру вбік, подушку прохолодним боком і знову до сну, не дивлячись на годинник.',en:'At night after a hot flash: throw off the duvet, turn the pillow to its cool side and go back to sleep without checking the clock.',es:'De noche, tras un sofoco: aparta la manta, gira la almohada por el lado fresco y vuelve a dormir sin mirar la hora.',de:'Nachts nach einer Hitzewallung: Decke zur Seite, Kissen auf die kühle Seite drehen und wieder schlafen, ohne auf die Uhr zu sehen.',pt:'À noite, depois de uma onda de calor: afaste o cobertor, vire o travesseiro para o lado fresco e volte a dormir sem olhar o relógio.',fr:'La nuit après une bouffée : écartez la couette, retournez l’oreiller côté frais et rendormez-vous sans regarder l’heure.',pl:'W nocy po uderzeniu gorąca: kołdra na bok, poduszka chłodną stroną i z powrotem do snu, bez patrzenia na zegar.',it:'Di notte dopo una vampata: via la coperta, gira il cuscino dal lato fresco e torna a dormire senza guardare l’ora.',he:'בלילה אחרי גל חום — להזיז את השמיכה, להפוך את הכרית לצד הקריר ולחזור לישון בלי להסתכל בשעון.',ja:'夜のほてりのあとは、布団をよけ、枕の冷たい面を上にして、時計を見ずにまた眠る。',ko:'밤에 열감이 지나가면 이불을 걷고, 베개를 시원한 면으로 돌리고, 시계를 보지 말고 다시 잠드세요.'}] },
    { key:'crave', cover:['crave'], metrics:['stress','energy'],   // 2026-11-24 (§10.5 п.5): тяга к сладкому — переждать волну, сладкое после еды, не на виду
      t:{ru:'Тяга к сладкому: переждать волну',uk:'Тяга до солодкого: перечекати хвилю',en:'Sugar cravings: ride out the wave',es:'Antojos de dulce: dejar pasar la ola',de:'Heißhunger auf Süßes: die Welle abwarten',pt:'Vontade de doce: deixar a onda passar',fr:'Envies de sucré : laisser passer la vague',pl:'Ochota na słodkie: przeczekać falę',it:'Voglia di dolci: lasciar passare l’onda',he:'חשק למתוק: לתת לגל לעבור',ja:'甘いもの欲：波をやり過ごす',ko:'단것 당김: 파도가 지나가게'},
      s:[{ru:'Тянет к сладкому — пауза 10 минут: стакан воды, пара минут на ногах, потом решить.',uk:'Тягне до солодкого — пауза 10 хвилин: склянка води, кілька хвилин на ногах, потім вирішити.',en:'When you crave something sweet, pause for 10 minutes: a glass of water, a couple of minutes on your feet, then decide.',es:'Si te apetece algo dulce, pausa de 10 minutos: un vaso de agua, un par de minutos de pie y luego decides.',de:'Lust auf Süßes — 10 Minuten Pause: ein Glas Wasser, ein paar Minuten auf den Beinen, dann entscheiden.',pt:'Deu vontade de doce — pausa de 10 minutos: um copo de água, uns minutos de pé, depois decida.',fr:'Envie de sucré : pause de 10 minutes — un verre d’eau, quelques minutes debout, puis décidez.',pl:'Ciągnie do słodkiego — 10 minut przerwy: szklanka wody, parę minut na nogach, potem decyzja.',it:'Voglia di dolce: pausa di 10 minuti — un bicchiere d’acqua, un paio di minuti in piedi, poi decidi.',he:'מתחשק מתוק — הפסקה של 10 דקות: כוס מים, כמה דקות על הרגליים, ואז להחליט.',ja:'甘いものが欲しくなったら10分休憩：水を1杯、数分立って動き、それから決める。',ko:'단것이 당기면 10분 멈춤: 물 한 잔, 몇 분 서서 움직이고, 그다음 결정하기.'},
         {ru:'Сладкое — сразу после еды, а не отдельным перекусом.',uk:'Солодке — одразу після їжі, а не окремим перекусом.',en:'Have sweets right after a meal, not as a separate snack.',es:'El dulce, justo después de comer, no como tentempié aparte.',de:'Süßes direkt nach dem Essen, nicht als eigener Snack.',pt:'Doce logo depois da refeição, não como lanche à parte.',fr:'Le sucré juste après le repas, pas en en-cas à part.',pl:'Słodkie zaraz po posiłku, a nie jako osobna przekąska.',it:'Il dolce subito dopo il pasto, non come spuntino a parte.',he:'מתוק — מיד אחרי הארוחה, לא כנשנוש נפרד.',ja:'甘いものは間食ではなく、食事のすぐあとに。',ko:'단것은 따로 간식으로 말고 식사 직후에.'},
         {ru:'Сладкое не на виду: дома — в закрытом шкафу, на работе — не на столе.',uk:'Солодке не на виду: удома — у зачиненій шафі, на роботі — не на столі.',en:'Keep sweets out of sight: in a closed cupboard at home, off your desk at work.',es:'El dulce, fuera de la vista: en casa en un armario cerrado, en el trabajo fuera de la mesa.',de:'Süßes außer Sicht: zu Hause im geschlossenen Schrank, bei der Arbeit nicht auf dem Tisch.',pt:'Doce longe dos olhos: em casa num armário fechado, no trabalho fora da mesa.',fr:'Le sucré hors de vue : dans un placard fermé à la maison, pas sur le bureau au travail.',pl:'Słodycze poza zasięgiem wzroku: w domu w zamkniętej szafce, w pracy nie na biurku.',it:'I dolci fuori vista: a casa in un armadietto chiuso, al lavoro non sulla scrivania.',he:'מתוקים לא בטווח הראייה: בבית — בארון סגור, בעבודה — לא על השולחן.',ja:'甘いものは見えない場所に：家では閉じた棚に、職場では机の上に置かない。',ko:'단것은 안 보이게: 집에서는 닫힌 찬장에, 직장에서는 책상 위에 두지 않기.'}] },
    { key:'dash', cover:['heart'], metrics:['rhr','stress'],   // 2026-11-24 (§10.5 п.6): DASH — меньше соли, клетчатка, полезные жиры
      t:{ru:'Сердце и давление: меньше соли, больше клетчатки',uk:'Серце і тиск: менше солі, більше клітковини',en:'Heart and blood pressure: less salt, more fibre',es:'Corazón y tensión: menos sal, más fibra',de:'Herz und Blutdruck: weniger Salz, mehr Ballaststoffe',pt:'Coração e pressão: menos sal, mais fibra',fr:'Cœur et tension : moins de sel, plus de fibres',pl:'Serce i ciśnienie: mniej soli, więcej błonnika',it:'Cuore e pressione: meno sale, più fibre',he:'לב ולחץ דם: פחות מלח, יותר סיבים',ja:'心臓と血圧：塩分は少なく、食物繊維は多く',ko:'심장과 혈압: 소금은 적게, 식이섬유는 많이'},
      s:[{ru:'Меньше соли — больше всего её в хлебе, колбасах, сырах и готовой еде.',uk:'Менше солі — найбільше її в хлібі, ковбасах, сирах і готовій їжі.',en:'Less salt — most of it comes from bread, cured meats, cheese and ready meals.',es:'Menos sal: la mayor parte está en el pan, los embutidos, el queso y la comida preparada.',de:'Weniger Salz — das meiste steckt in Brot, Wurst, Käse und Fertiggerichten.',pt:'Menos sal — a maior parte está no pão, nos embutidos, nos queijos e na comida pronta.',fr:'Moins de sel — il vient surtout du pain, de la charcuterie, du fromage et des plats préparés.',pl:'Mniej soli — najwięcej jej w pieczywie, wędlinach, serach i gotowych daniach.',it:'Meno sale — la maggior parte arriva da pane, salumi, formaggi e piatti pronti.',he:'פחות מלח — רובו מגיע מלחם, נקניקים, גבינות ואוכל מוכן.',ja:'塩分を控えめに — 多くはパン、加工肉、チーズ、出来合いの食品から。',ko:'소금은 적게 — 대부분 빵, 가공육, 치즈, 즉석식품에서 와요.'},
         {ru:'Каждый день — овёс или бобовые и 5 горстей овощей и фруктов.',uk:'Щодня — овес або бобові та 5 жмень овочів і фруктів.',en:'Every day: oats or pulses, plus 5 handfuls of vegetables and fruit.',es:'Cada día: avena o legumbres y 5 puñados de verdura y fruta.',de:'Jeden Tag: Hafer oder Hülsenfrüchte und 5 Handvoll Gemüse und Obst.',pt:'Todo dia: aveia ou leguminosas e 5 punhados de vegetais e frutas.',fr:'Chaque jour : avoine ou légumineuses, et 5 poignées de légumes et fruits.',pl:'Codziennie: owies lub strączki i 5 garści warzyw i owoców.',it:'Ogni giorno: avena o legumi e 5 manciate di verdura e frutta.',he:'כל יום — שיבולת שועל או קטניות ו־5 חופנים של ירקות ופירות.',ja:'毎日、オーツ麦か豆類、そして野菜と果物を手のひら5杯分。',ko:'매일 귀리나 콩류, 그리고 채소와 과일 다섯 줌.'},
         {ru:'Оливковое масло и орехи вместо сливочного масла; рыба 2 раза в неделю.',uk:'Оливкова олія й горіхи замість вершкового масла; риба 2 рази на тиждень.',en:'Olive oil and nuts instead of butter; fish twice a week.',es:'Aceite de oliva y frutos secos en lugar de mantequilla; pescado dos veces por semana.',de:'Olivenöl und Nüsse statt Butter; zweimal pro Woche Fisch.',pt:'Azeite e castanhas no lugar da manteiga; peixe duas vezes por semana.',fr:'Huile d’olive et noix au lieu du beurre ; poisson deux fois par semaine.',pl:'Oliwa i orzechy zamiast masła; ryba dwa razy w tygodniu.',it:'Olio d’oliva e frutta secca al posto del burro; pesce due volte a settimana.',he:'שמן זית ואגוזים במקום חמאה; דגים פעמיים בשבוע.',ja:'バターの代わりにオリーブオイルとナッツ、魚を週2回。',ko:'버터 대신 올리브유와 견과류, 생선은 주 2회.'}] },
    { key:'walk', cover:['energy','weight','heart'], metrics:['energy'],
      t:{ru:'Ходьба после еды',uk:'Ходьба після їжі',en:'A walk after meals',es:'Caminar después de comer',de:'Gehen nach dem Essen',pt:'Caminhar após as refeições',fr:'Marcher après les repas',pl:'Spacer po posiłku',it:'Camminare dopo i pasti',he:'הליכה אחרי האוכל',ja:'食後に歩く',ko:'식후 걷기'},
      s:[{ru:'10–15 минут ходьбы после основных приёмов пищи.',uk:'10–15 хвилин ходьби після основних прийомів їжі.',en:'A 10–15 minute walk after main meals.',es:'10–15 minutos de paseo después de las comidas principales.',de:'10–15 Minuten Gehen nach den Hauptmahlzeiten.',pt:'10–15 minutos de caminhada após as refeições principais.',fr:'10 à 15 minutes de marche après les repas principaux.',pl:'10–15 minut spaceru po głównych posiłkach.',it:'10–15 minuti di camminata dopo i pasti principali.',he:'10–15 דקות הליכה אחרי הארוחות העיקריות.',ja:'主な食事のあとに10〜15分歩く。',ko:'주요 식사 후 10–15분 걷기.'}] },
    { key:'breath', cover:['mood'], metrics:['stress','hrv'],   // 2026-10-16: по базе (P-F1/P-F3/P-F9) дыхание приливы НЕ снижает лучше плацебо — оно про тревогу/настроение; было cover:['hf']
      t:{ru:'Медленное дыхание',uk:'Повільне дихання',en:'Slow breathing',es:'Respiración lenta',de:'Langsames Atmen',pt:'Respiração lenta',fr:'Respiration lente',pl:'Powolne oddychanie',it:'Respirazione lenta',he:'נשימה איטית',ja:'ゆっくりした呼吸',ko:'느린 호흡'},
      s:[{ru:'5–10 минут медленного дыхания в день, удобнее вечером.',uk:'5–10 хвилин повільного дихання на день, зручніше ввечері.',en:'5–10 minutes of slow breathing a day, easiest in the evening.',es:'5–10 minutos de respiración lenta al día, mejor por la noche.',de:'5–10 Minuten langsames Atmen pro Tag, am besten abends.',pt:'5–10 minutos de respiração lenta por dia, de preferência à noite.',fr:'5 à 10 minutes de respiration lente par jour, plutôt le soir.',pl:'5–10 minut powolnego oddychania dziennie, najwygodniej wieczorem.',it:'5–10 minuti di respirazione lenta al giorno, meglio la sera.',he:'5–10 דקות של נשימה איטית ביום, הכי נוח בערב.',ja:'1日5〜10分、ゆっくり呼吸する。夜が続けやすい。',ko:'하루 5–10분 느린 호흡, 저녁이 하기 좋습니다.'}] },
    { key:'bed', cover:['sleep'], metrics:['sleepHours'],
      t:{ru:'Кровать только для сна',uk:'Ліжко лише для сну',en:'Bed is for sleep only',es:'La cama, solo para dormir',de:'Das Bett nur zum Schlafen',pt:'A cama só para dormir',fr:'Le lit uniquement pour dormir',pl:'Łóżko tylko do spania',it:'Il letto solo per dormire',he:'המיטה רק לשינה',ja:'ベッドは眠るためだけに',ko:'침대는 잠잘 때만'},
      s:[{ru:'Не лежать без сна: не спится — встать и вернуться, когда клонит в сон.',uk:'Не лежати без сну: не спиться — встати й повернутися, коли хилить на сон.',en:'Don’t lie awake: if sleep doesn’t come, get up and return when you feel sleepy.',es:'No te quedes en la cama sin dormir: si no llega el sueño, levántate y vuelve cuando lo tengas.',de:'Nicht wach liegen bleiben: Kommt der Schlaf nicht, aufstehen und zurückkehren, wenn du schläfrig wirst.',pt:'Não fique na cama sem dormir: se o sono não vem, levante-se e volte quando ele chegar.',fr:'Ne pas rester éveillé au lit : si le sommeil ne vient pas, se lever et revenir quand il arrive.',pl:'Nie leż bez snu: jeśli sen nie przychodzi, wstań i wróć, gdy poczujesz senność.',it:'Non restare a letto senza dormire: se il sonno non arriva, alzati e torna quando ti viene sonno.',he:'לא לשכב ערים: אם השינה לא מגיעה — לקום ולחזור כשמתחילים להירדם.',ja:'眠れないまま横にならない。眠れないときは起きて、眠くなってから戻る。',ko:'잠이 안 올 때 누워 있지 않기: 일어났다가 졸릴 때 다시 눕기.'},
         {ru:'В постели не работать и не листать телефон.',uk:'У ліжку не працювати й не гортати телефон.',en:'No work and no phone scrolling in bed.',es:'En la cama, ni trabajo ni móvil.',de:'Im Bett nicht arbeiten und nicht am Handy scrollen.',pt:'Na cama, nada de trabalho nem de celular.',fr:'Au lit, ni travail ni téléphone.',pl:'W łóżku nie pracuj i nie przeglądaj telefonu.',it:'A letto niente lavoro e niente telefono.',he:'במיטה לא עובדים ולא גוללים בטלפון.',ja:'ベッドでは仕事もスマホもしない。',ko:'침대에서는 일하지 않고 휴대폰도 보지 않기.'}] },
    { key:'order', cover:['weight'], metrics:['energy'],
      t:{ru:'Овощи и белок раньше углеводов',uk:'Овочі та білок перед вуглеводами',en:'Vegetables and protein before carbs',es:'Verduras y proteína antes que los carbohidratos',de:'Gemüse und Eiweiß vor den Kohlenhydraten',pt:'Vegetais e proteína antes dos carboidratos',fr:'Légumes et protéines avant les glucides',pl:'Warzywa i białko przed węglowodanami',it:'Verdure e proteine prima dei carboidrati',he:'ירקות וחלבון לפני הפחמימות',ja:'野菜とタンパク質を炭水化物より先に',ko:'채소와 단백질을 탄수화물보다 먼저'},
      s:[{ru:'Начинать еду с овощей и белка, углеводы — после.',uk:'Починати їжу з овочів і білка, вуглеводи — після.',en:'Start the meal with vegetables and protein; carbs come after.',es:'Empieza la comida por las verduras y la proteína; los carbohidratos, después.',de:'Die Mahlzeit mit Gemüse und Eiweiß beginnen, Kohlenhydrate danach.',pt:'Comece a refeição pelos vegetais e pela proteína; os carboidratos depois.',fr:'Commencer le repas par les légumes et les protéines, les glucides ensuite.',pl:'Zaczynaj posiłek od warzyw i białka, węglowodany na końcu.',it:'Inizia il pasto con verdure e proteine; i carboidrati dopo.',he:'להתחיל את הארוחה בירקות ובחלבון, פחמימות אחר כך.',ja:'食事は野菜とタンパク質から始め、炭水化物はそのあとに。',ko:'식사는 채소와 단백질부터, 탄수화물은 그다음에.'}] }
  ];

  function byKey(k){ for (var i = 0; i < LEVERS.length; i++) if (LEVERS[i].key === k) return LEVERS[i]; return null; }
  function tx(o, lang){ return (o && (o[lang] || o.en || o.ru)) || ''; }
  function arr(a){ return Array.isArray(a) ? a.map(String) : []; }

  // ── ПОДГОНКА ПОД ЧЕЛОВЕКА (решение владельца 2026-10-03) ──────────────────────────────────
  // Жалобы решают, КАКИЕ рычаги вообще годятся; всё остальное, что о человеке известно, решает, какой из них
  // ему подходит. c (собирает страница, _focusCtx): профиль (возраст, ИМТ, активность, белок), состояния и
  // лекарства из карточки, временные ограничения, привычки за 7 дней из дневных проходов, сон/стресс/приливы,
  // давление и анализы. Добавки на выбор не влияют: ни одна из списка не меняет, подходит ли шаг.
  //   veto  — рычаг этому человеку не даём: противопоказан, или менять нечего (уже делает / привычки нет);
  //   bonus — по данным рычаг ему особенно к месту (+1 за признак, не больше +2: жалобы остаются главными);
  //   skip  — номера шагов, которые к нему не относятся (не пьёт — шаг про алкоголь не показываем);
  //   notes — предостережения под шагами из-за лекарств и состояний (тексты NOTE, ×12).
  // Пороги анализов — в канонических единицах «Анализов» (ммоль/л, %, мл/мин).
  // Предостережения под шагами (fit → notes). Фиксированный текст: без доз, без запретов вместо врача.
  // ── Номер помощи по стране (2026-12-16) — к заметке 'phq' и к строке о настроении в «На что обратить внимание».
  // СТРАНА ≠ ЯЗЫК. Порядок: 1) выбор человека в профиле (localStorage vial_country); 2) часовой пояс устройства;
  // 3) регион телефона (ru-ES → ES) — только если пояс не географический (UTC). Пояс раньше региона: регион часто совпадает с языком (ru-RU у живущей в Испании).
  // КАЖДЫЙ номер сверен с официальной страницей 2026-12-16 (список ссылок — VIA-L-Исследование/СВЕРКА-MRS.md):
  //   ES 024 — sanidad.gob.es/linea024 · FR 3114 — info.gouv.fr · DE 0800 111 0 111 TelefonSeelsorge — familienportal.de ·
  //   PL 116 123 — gov.pl · GB 116 123 Samaritans — samaritans.org · US 988 / 911 — samhsa.gov · KR 109 — korea.kr ·
  //   BR 188 CVV — senado.leg.br · IL 1201 ERAN — eran.org.il · 112 — единый номер ЕС (europa.eu).
  // Не подтверждено (IT, PT, UA, JP, RU и прочие) → своего номера нет: в ЕС и в Украине — только 112, иначе общая фраза.
  // Украина: 7333 Lifeline Ukraine есть в официальных списках, но на lifelineukraine.com объявление о приостановке
  // работы (2026-12-16) → не добавляем; перепроверка — tasks/TODO.md. 112 в Украине — единый номер экстренной помощи.
  // Новую страну добавлять ТОЛЬКО после проверки на официальном сайте.
  var NUM = { ES:'024', FR:'3114', DE:'0800 111 0 111', PL:'116 123', GB:'116 123', US:'988 · 911', KR:'109', BR:'188', IL:'1201' };
  var LIST = ['ES','FR','DE','PL','GB','US','KR','BR','IL'];   // страны со сверенным номером — для выбора в профиле
  var N112 = ['UA'];   // вне ЕС, но 112 работает (владелец 2026-12-16)
  var EU = ['AT','BE','BG','CY','CZ','DE','DK','EE','ES','FI','FR','GR','HR','HU','IE','IT','LT','LU','LV','MT','NL','PL','PT','RO','SE','SI','SK'];
  // Часовой пояс → страна. Все пояса каждой страны, включая старые имена-синонимы (Europe/Kiev, Asia/Tel_Aviv, US/*, Brazil/*).
  var TZ = {
    ES:['Europe/Madrid','Atlantic/Canary','Africa/Ceuta'],
    FR:['Europe/Paris'], DE:['Europe/Berlin','Europe/Busingen'], PL:['Europe/Warsaw','Poland'],
    GB:['Europe/London','Europe/Belfast','GB','GB-Eire'],
    US:['America/New_York','America/Chicago','America/Denver','America/Phoenix','America/Los_Angeles','America/Anchorage','America/Adak',
        'America/Detroit','America/Boise','America/Juneau','America/Sitka','America/Yakutat','America/Nome','America/Metlakatla','America/Menominee',
        'America/Indianapolis','America/Fort_Wayne','America/Knox_IN','America/Louisville','America/Atka','America/Shiprock','Navajo','Pacific/Honolulu',
        'EST5EDT','CST6CDT','MST7MDT','PST8PDT'],
    KR:['Asia/Seoul','ROK'],
    BR:['America/Sao_Paulo','America/Bahia','America/Fortaleza','America/Recife','America/Belem','America/Manaus','America/Cuiaba','America/Campo_Grande',
        'America/Porto_Velho','America/Boa_Vista','America/Rio_Branco','America/Noronha','America/Maceio','America/Araguaina','America/Santarem',
        'America/Eirunepe','America/Porto_Acre'],
    IL:['Asia/Jerusalem','Asia/Tel_Aviv','Israel'],
    UA:['Europe/Kyiv','Europe/Kiev','Europe/Uzhgorod','Europe/Zaporozhye','Europe/Simferopol'],
    IT:['Europe/Rome'], PT:['Europe/Lisbon','Atlantic/Madeira','Atlantic/Azores','Portugal'], AT:['Europe/Vienna'], BE:['Europe/Brussels'],
    NL:['Europe/Amsterdam'], LU:['Europe/Luxembourg'], IE:['Europe/Dublin','Eire'], CZ:['Europe/Prague'], SK:['Europe/Bratislava'],
    HU:['Europe/Budapest'], SI:['Europe/Ljubljana'], HR:['Europe/Zagreb'], GR:['Europe/Athens'], BG:['Europe/Sofia'], RO:['Europe/Bucharest'],
    FI:['Europe/Helsinki'], SE:['Europe/Stockholm'], DK:['Europe/Copenhagen'], EE:['Europe/Tallinn'], LV:['Europe/Riga'], LT:['Europe/Vilnius'],
    MT:['Europe/Malta'], CY:['Asia/Nicosia','Europe/Nicosia','Asia/Famagusta']
  };
  var TZPRE = [[/^America\/(Indiana|Kentucky|North_Dakota)\//,'US'], [/^US\//,'US'], [/^Brazil\//,'BR']];   // группы поясов целиком
  function tzCountry(tz){
    for (var c in TZ) if (TZ[c].indexOf(tz) >= 0) return c;
    for (var i = 0; i < TZPRE.length; i++) if (TZPRE[i][0].test(tz)) return TZPRE[i][1];
    return '';
  }
  function autoCountry(){
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var c = tzCountry(tz); if (c) return c;
    // Регион телефона — ТОЛЬКО если пояс ни о чём не говорит (UTC/Etc/пусто). Географический пояс другой страны
    // (Europe/Moscow) — это страна без сверенного номера, а не повод взять регион (en-US в Москве дал бы 988).
    if (tz && !/^(Etc\/|UTC$|GMT$|Universal$|Zulu$)/.test(tz)) return '';
    try { var m = /^[a-z]{2,3}[-_]([A-Z]{2})\b/.exec(navigator.language || ''); if (m) return m[1]; } catch (e) {}
    return '';
  }
  function chosenCountry(){ try { return localStorage.getItem('vial_country') || ''; } catch (e) { return ''; } }
  function country(){ return chosenCountry() || autoCountry(); }   // 'EU' = другая страна ЕС, 'XX' = другая страна
  function crisisNums(){
    var c = country(), n = [];
    if (NUM[c]) n.push(NUM[c]);
    if (c === 'EU' || EU.indexOf(c) >= 0 || N112.indexOf(c) >= 0) n.push('112');
    return n.join(' · ');
  }
  function crisisTel(){ var x = crisisNums(); return x ? ' ☎ ' + x : ''; }
  window.vialCrisisNums = crisisNums;   // разбор: строка о настроении в «На что обратить внимание» + воркер
  window.vialTzCountry = tzCountry;      // для проверки поясов
  // Выбор страны в «Профиль → Изменить профиль» (#prof-country). Названия стран — Intl.DisplayNames на языке приложения.
  var CUI = {
    lbl:{ru:'Страна для номеров помощи',uk:'Країна для номерів допомоги',en:'Country for helpline numbers',es:'País para los teléfonos de ayuda',de:'Land für Hilfe-Telefonnummern',pt:'País para os números de ajuda',fr:'Pays pour les numéros d’aide',pl:'Kraj dla numerów pomocy',it:'Paese per i numeri di aiuto',he:'מדינה למספרי עזרה',ja:'相談窓口の国',ko:'도움 전화번호 국가'},
    auto:{ru:'Автоматически',uk:'Автоматично',en:'Automatic',es:'Automático',de:'Automatisch',pt:'Automático',fr:'Automatique',pl:'Automatycznie',it:'Automatico',he:'אוטומטי',ja:'自動',ko:'자동'},
    none:{ru:'не определена',uk:'не визначено',en:'not detected',es:'no detectado',de:'nicht erkannt',pt:'não detectado',fr:'non détecté',pl:'nie wykryto',it:'non rilevato',he:'לא זוהתה',ja:'未判定',ko:'감지 안 됨'},
    eu:{ru:'Другая страна ЕС',uk:'Інша країна ЄС',en:'Another EU country',es:'Otro país de la UE',de:'Anderes EU-Land',pt:'Outro país da UE',fr:'Autre pays de l’UE',pl:'Inny kraj UE',it:'Altro paese UE',he:'מדינה אחרת באיחוד האירופי',ja:'その他のEU加盟国',ko:'기타 EU 국가'},
    xx:{ru:'Другая страна',uk:'Інша країна',en:'Another country',es:'Otro país',de:'Anderes Land',pt:'Outro país',fr:'Autre pays',pl:'Inny kraj',it:'Altro paese',he:'מדינה אחרת',ja:'その他の国',ko:'기타 국가'}
  };
  function cName(c, lang){
    try { return new Intl.DisplayNames([lang], { type:'region' }).of(c) || c; } catch (e) { return c; }
  }
  function countryUI(lang){
    var el = document.getElementById('prof-country'); if (!el) return;
    lang = lang || 'en';
    var a = autoCountry(), cur = chosenCountry();
    var o = '<option value="">' + esc(tx(CUI.auto, lang) + ' — ' + (a ? cName(a, lang) : tx(CUI.none, lang))) + '</option>'
      + LIST.map(function(c){ return '<option value="' + c + '">' + esc(cName(c, lang) + ' · ' + NUM[c]) + '</option>'; }).join('')
      + '<option value="EU">' + esc(tx(CUI.eu, lang)) + ' · 112</option>'
      + '<option value="XX">' + esc(tx(CUI.xx, lang)) + '</option>';
    el.innerHTML = '<label class="manual-label" for="prof-country-sel">' + esc(tx(CUI.lbl, lang)) + '</label>'
      + '<select id="prof-country-sel" class="manual-input" style="width:100%;text-align:left;letter-spacing:0;text-transform:none;" '
      + 'onchange="try{if(this.value)localStorage.setItem(\'vial_country\',this.value);else localStorage.removeItem(\'vial_country\');}catch(e){}">' + o + '</select>';
    el.querySelector('select').value = cur;
  }
  window.vialCountryUI = countryUI;
  var NOTE = {
    gluc:{ru:'Вы принимаете препараты от диабета: при новой нагрузке сахар может снижаться сильнее обычного. Держите под рукой быстрый перекус, а при слабости или дрожи остановитесь.',
      uk:'Ви приймаєте препарати від діабету: при новому навантаженні цукор може знижуватися сильніше, ніж зазвичай. Тримайте під рукою швидкий перекус, а при слабкості чи тремтінні зупиніться.',
      en:'You take diabetes medication: with new activity your blood sugar can drop more than usual. Keep a quick snack at hand, and stop if you feel weak or shaky.',
      es:'Tomas medicación para la diabetes: con una actividad nueva el azúcar puede bajar más de lo habitual. Ten a mano un tentempié rápido y para si notas debilidad o temblor.',
      de:'Du nimmst Diabetes-Medikamente: Bei neuer Belastung kann der Zucker stärker sinken als sonst. Halte einen schnellen Snack bereit und hör auf, wenn du dich schwach oder zittrig fühlst.',
      pt:'Você toma remédio para diabetes: com uma atividade nova o açúcar pode cair mais que o normal. Tenha um lanche rápido à mão e pare se sentir fraqueza ou tremor.',
      fr:'Vous prenez un traitement du diabète : avec une activité nouvelle, la glycémie peut baisser plus que d’habitude. Gardez une collation rapide à portée de main et arrêtez-vous en cas de faiblesse ou de tremblements.',
      pl:'Przyjmujesz leki na cukrzycę: przy nowym wysiłku cukier może spadać bardziej niż zwykle. Miej pod ręką szybką przekąskę, a przy osłabieniu lub drżeniu przerwij.',
      it:'Prendi farmaci per il diabete: con un’attività nuova la glicemia può scendere più del solito. Tieni a portata di mano uno spuntino rapido e fermati se ti senti debole o tremante.',
      he:'אתם נוטלים תרופות לסוכרת: במאמץ חדש הסוכר עלול לרדת יותר מהרגיל. שמרו בהישג יד חטיף מהיר, ועצרו אם מופיעים חולשה או רעד.',
      ja:'糖尿病の薬を飲んでいる場合、新しい運動で血糖がいつもより下がることがあります。すぐ食べられる軽食を手元に置き、力が抜けたり震えたりしたら中止してください。',
      ko:'당뇨약을 복용 중이라면 새로운 운동으로 혈당이 평소보다 더 떨어질 수 있습니다. 바로 먹을 간식을 곁에 두고, 힘이 빠지거나 떨리면 멈추세요.'},
    blood:{ru:'Вы принимаете препарат, разжижающий кровь: нагрузку повышайте постепенно. После падения или сильного ушиба обратитесь к врачу.',
      uk:'Ви приймаєте препарат, що розріджує кров: навантаження підвищуйте поступово. Після падіння чи сильного удару зверніться до лікаря.',
      en:'You take a blood thinner: increase the load gradually. After a fall or a hard knock, see a doctor.',
      es:'Tomas un anticoagulante: aumenta la carga poco a poco. Tras una caída o un golpe fuerte, consulta a un médico.',
      de:'Du nimmst einen Blutverdünner: Steigere die Belastung allmählich. Nach einem Sturz oder starken Stoß zum Arzt.',
      pt:'Você toma anticoagulante: aumente a carga aos poucos. Depois de uma queda ou pancada forte, procure um médico.',
      fr:'Vous prenez un anticoagulant : augmentez la charge progressivement. Après une chute ou un choc violent, consultez un médecin.',
      pl:'Przyjmujesz lek rozrzedzający krew: obciążenie zwiększaj stopniowo. Po upadku lub silnym uderzeniu zgłoś się do lekarza.',
      it:'Prendi un anticoagulante: aumenta il carico gradualmente. Dopo una caduta o un colpo forte, rivolgiti a un medico.',
      he:'אתם נוטלים תרופה לדילול הדם: העלו את העומס בהדרגה. אחרי נפילה או מכה חזקה פנו לרופא.',
      ja:'血液をサラサラにする薬を飲んでいる場合、負荷は少しずつ上げてください。転倒や強い打撲のあとは医師に相談を。',
      ko:'혈액 희석제를 복용 중이라면 부하를 천천히 늘리세요. 넘어지거나 세게 부딪힌 뒤에는 의사에게 진료를 받으세요.'},
    bp:{ru:'При высоком давлении не задерживайте дыхание на усилии: выдыхайте, когда поднимаете вес. После упражнений на полу вставайте не резко.',
      uk:'При високому тиску не затримуйте дихання на зусиллі: видихайте, коли піднімаєте вагу. Після вправ на підлозі вставайте не різко.',
      en:'With high blood pressure, don’t hold your breath during effort: breathe out as you lift. Get up slowly after floor exercises.',
      es:'Con la tensión alta, no aguantes la respiración en el esfuerzo: exhala al levantar el peso. Tras los ejercicios en el suelo, levántate despacio.',
      de:'Bei hohem Blutdruck nicht die Luft anhalten: beim Heben ausatmen. Nach Übungen am Boden langsam aufstehen.',
      pt:'Com pressão alta, não prenda a respiração no esforço: expire ao levantar o peso. Depois de exercícios no chão, levante-se devagar.',
      fr:'En cas de tension élevée, ne bloquez pas la respiration pendant l’effort : expirez en soulevant. Après les exercices au sol, relevez-vous lentement.',
      pl:'Przy wysokim ciśnieniu nie wstrzymuj oddechu przy wysiłku: wydychaj, gdy podnosisz ciężar. Po ćwiczeniach na podłodze wstawaj powoli.',
      it:'Con la pressione alta non trattenere il respiro durante lo sforzo: espira mentre sollevi. Dopo gli esercizi a terra alzati lentamente.',
      he:'בלחץ דם גבוה אל תעצרו את הנשימה במאמץ: נשפו בזמן ההרמה. אחרי תרגילים על הרצפה קומו לאט.',
      ja:'血圧が高い場合、力を入れるときに息を止めず、持ち上げるときに息を吐きましょう。床での運動のあとはゆっくり立ち上がってください。',
      ko:'혈압이 높다면 힘을 줄 때 숨을 참지 말고, 들어 올릴 때 숨을 내쉬세요. 바닥 운동 후에는 천천히 일어나세요.'},
    osteo:{ru:'При остеопорозе избегайте резких скручиваний и наклонов вперёд с весом. Программу лучше согласовать с врачом или тренером.',
      uk:'При остеопорозі уникайте різких скручувань і нахилів уперед із вагою. Програму краще погодити з лікарем або тренером.',
      en:'With osteoporosis, avoid sharp twists and forward bends with weight. It’s best to agree the programme with your doctor or a trainer.',
      es:'Con osteoporosis, evita giros bruscos e inclinaciones hacia delante con peso. Mejor acordar el plan con tu médico o un entrenador.',
      de:'Bei Osteoporose ruckartige Drehungen und Vorbeugen mit Gewicht vermeiden. Das Programm am besten mit Arzt oder Trainer abstimmen.',
      pt:'Com osteoporose, evite torções bruscas e inclinações para a frente com peso. O ideal é combinar o plano com o médico ou um treinador.',
      fr:'En cas d’ostéoporose, évitez les torsions brusques et les flexions vers l’avant avec charge. Mieux vaut valider le programme avec votre médecin ou un coach.',
      pl:'Przy osteoporozie unikaj gwałtownych skrętów i skłonów w przód z ciężarem. Plan najlepiej uzgodnić z lekarzem lub trenerem.',
      it:'Con l’osteoporosi evita torsioni brusche e piegamenti in avanti con il peso. Meglio concordare il programma con il medico o un allenatore.',
      he:'באוסטאופורוזיס הימנעו מפיתולים חדים ומכפיפות קדימה עם משקל. עדיף לתאם את התוכנית עם רופא או מאמן.',
      ja:'骨粗しょう症がある場合、重りを持っての急なひねりや前かがみは避けてください。内容は医師やトレーナーと相談するのが安心です。',
      ko:'골다공증이 있다면 무게를 든 채 급하게 비틀거나 앞으로 숙이는 동작은 피하세요. 프로그램은 의사나 트레이너와 상의하는 것이 좋습니다.'},
    joint:{ru:'Если упражнение отдаётся болью в суставе или спине, замените его более лёгким или уменьшите вес.',
      uk:'Якщо вправа віддає болем у суглобі чи спині, замініть її легшою або зменште вагу.',
      en:'If an exercise causes pain in a joint or your back, swap it for an easier one or lower the weight.',
      es:'Si un ejercicio te causa dolor en una articulación o en la espalda, cámbialo por otro más fácil o baja el peso.',
      de:'Wenn eine Übung im Gelenk oder Rücken schmerzt, ersetze sie durch eine leichtere oder nimm weniger Gewicht.',
      pt:'Se um exercício causar dor numa articulação ou nas costas, troque por um mais leve ou reduza o peso.',
      fr:'Si un exercice provoque une douleur articulaire ou dorsale, remplacez-le par un plus facile ou allégez la charge.',
      pl:'Jeśli ćwiczenie powoduje ból stawu lub pleców, zamień je na lżejsze albo zmniejsz ciężar.',
      it:'Se un esercizio provoca dolore a un’articolazione o alla schiena, sostituiscilo con uno più facile o riduci il peso.',
      he:'אם תרגיל גורם לכאב במפרק או בגב, החליפו אותו בקל יותר או הקטינו משקל.',
      ja:'関節や腰に痛みが出る運動は、軽いものに替えるか重さを減らしてください。',
      ko:'관절이나 허리에 통증이 생기는 운동은 더 쉬운 동작으로 바꾸거나 무게를 줄이세요.'},
    warf:{ru:'Вы принимаете варфарин: количество зелёных овощей не меняйте резко — от этого зависит действие препарата. Перемены в питании обсудите с врачом.',
      uk:'Ви приймаєте варфарин: кількість зелених овочів не змінюйте різко — від цього залежить дія препарату. Зміни в харчуванні обговоріть із лікарем.',
      en:'You take warfarin: don’t change the amount of green vegetables suddenly — it affects how the medicine works. Discuss changes in your diet with your doctor.',
      es:'Tomas warfarina: no cambies de golpe la cantidad de verduras verdes, porque influye en el efecto del medicamento. Comenta los cambios de dieta con tu médico.',
      de:'Du nimmst Warfarin: Ändere die Menge an grünem Gemüse nicht abrupt — davon hängt die Wirkung des Medikaments ab. Ernährungsänderungen mit dem Arzt besprechen.',
      pt:'Você toma varfarina: não mude de repente a quantidade de verduras verdes — isso afeta a ação do remédio. Converse com o médico sobre mudanças na alimentação.',
      fr:'Vous prenez de la warfarine : ne changez pas brusquement la quantité de légumes verts, cela modifie l’effet du médicament. Parlez des changements d’alimentation à votre médecin.',
      pl:'Przyjmujesz warfarynę: nie zmieniaj gwałtownie ilości zielonych warzyw — od tego zależy działanie leku. Zmiany w diecie omów z lekarzem.',
      it:'Prendi warfarin: non cambiare di colpo la quantità di verdure verdi, perché incide sull’effetto del farmaco. Parla dei cambi di alimentazione con il medico.',
      he:'אתם נוטלים וורפרין: אל תשנו בבת אחת את כמות הירקות הירוקים — זה משפיע על פעולת התרופה. שינויים בתזונה כדאי לתאם עם הרופא.',
      ja:'ワルファリンを飲んでいる場合、緑の野菜の量を急に変えないでください。薬の効き方に影響します。食事の変更は医師と相談を。',
      ko:'와파린을 복용 중이라면 녹색 채소의 양을 갑자기 바꾸지 마세요. 약의 효과에 영향을 줍니다. 식단 변화는 의사와 상의하세요.'},
    phq:{ru:'Ваши ответы о настроении за последние 2 недели — повод обсудить его с врачом или психотерапевтом. Эти шаги — в дополнение, а не вместо. Если появляются мысли причинить себе вред — сразу звоните в экстренную службу.',uk:'Ваші відповіді про настрій за останні 2 тижні — привід обговорити його з лікарем або психотерапевтом. Ці кроки — на доповнення, а не замість. Якщо зʼявляються думки заподіяти собі шкоду — одразу телефонуйте до екстреної служби.',en:'Your answers about mood over the last 2 weeks are a reason to talk to a doctor or therapist. These steps are an addition, not a replacement. If you have thoughts of harming yourself, call emergency services right away.',es:'Tus respuestas sobre el ánimo de las últimas 2 semanas son motivo para hablarlo con un médico o psicoterapeuta. Estos pasos son un complemento, no un sustituto. Si aparecen pensamientos de hacerte daño, llama a emergencias de inmediato.',de:'Deine Antworten zur Stimmung der letzten 2 Wochen sind ein Grund, mit einer Ärztin, einem Arzt oder in der Psychotherapie darüber zu sprechen. Diese Schritte ergänzen das, ersetzen es aber nicht. Wenn Gedanken auftauchen, dir selbst zu schaden, ruf sofort den Notruf an.',pt:'Suas respostas sobre o humor nas últimas 2 semanas são motivo para conversar com um médico ou psicoterapeuta. Estes passos são um complemento, não um substituto. Se surgirem pensamentos de se machucar, ligue para a emergência imediatamente.',fr:'Vos réponses sur l’humeur des 2 dernières semaines sont une raison d’en parler à un médecin ou à un psychothérapeute. Ces étapes complètent, elles ne remplacent pas. Si des pensées de vous faire du mal apparaissent, appelez immédiatement les urgences.',pl:'Twoje odpowiedzi o nastroju z ostatnich 2 tygodni to powód, by porozmawiać z lekarzem lub psychoterapeutą. Te kroki są uzupełnieniem, a nie zastępstwem. Jeśli pojawiają się myśli o zrobieniu sobie krzywdy — od razu dzwoń na numer alarmowy.',it:'Le tue risposte sull’umore delle ultime 2 settimane sono un motivo per parlarne con un medico o uno psicoterapeuta. Questi passi sono un’aggiunta, non un sostituto. Se compaiono pensieri di farti del male, chiama subito i servizi di emergenza.',he:'התשובות שלכם על מצב הרוח בשבועיים האחרונים הן סיבה לדבר על כך עם רופא או פסיכותרפיסט. הצעדים האלה הם תוספת, לא תחליף. אם עולות מחשבות לפגוע בעצמכם — התקשרו מיד לשירותי החירום.',ja:'この2週間の気分についての回答から、医師やカウンセラーに相談することをおすすめします。これらのステップは補助であり、代わりにはなりません。自分を傷つけたい気持ちが出てきたら、すぐに救急に連絡してください。',ko:'지난 2주간의 기분에 대한 답변을 보면 의사나 심리치료사와 상담해 보실 만해요. 이 단계들은 보완일 뿐 대신할 수는 없어요. 스스로를 해치고 싶은 생각이 들면 바로 응급 서비스에 전화하세요.'},
    asthma:{ru:'При астме дышите спокойно, без задержек и напряжения. Если начинается приступ, остановитесь и используйте ваши обычные средства.',
      uk:'При астмі дихайте спокійно, без затримок і напруження. Якщо починається напад, зупиніться й скористайтеся вашими звичними засобами.',
      en:'With asthma, breathe calmly, without holding or straining. If an attack starts, stop and use your usual medication.',
      es:'Con asma, respira con calma, sin retener ni forzar. Si empieza una crisis, para y usa tu medicación habitual.',
      de:'Bei Asthma ruhig atmen, ohne Anhalten und ohne Anstrengung. Beginnt ein Anfall, aufhören und die gewohnten Mittel nehmen.',
      pt:'Com asma, respire com calma, sem prender nem forçar. Se começar uma crise, pare e use seus medicamentos habituais.',
      fr:'En cas d’asthme, respirez calmement, sans retenir ni forcer. Si une crise commence, arrêtez-vous et utilisez votre traitement habituel.',
      pl:'Przy astmie oddychaj spokojnie, bez wstrzymywania i napinania. Jeśli zaczyna się napad, przerwij i użyj swoich zwykłych leków.',
      it:'Con l’asma respira con calma, senza trattenere né forzare. Se inizia una crisi, fermati e usa i tuoi farmaci abituali.',
      he:'באסתמה נשמו ברוגע, בלי עצירות ובלי מאמץ. אם מתחיל התקף — עצרו והשתמשו בתרופות הרגילות שלכם.',
      ja:'ぜんそくがある場合、息を止めたり力んだりせず、落ち着いて呼吸してください。発作が始まったら中止し、いつもの薬を使いましょう。',
      ko:'천식이 있다면 숨을 참거나 무리하지 말고 편하게 호흡하세요. 발작이 시작되면 멈추고 평소 쓰는 약을 사용하세요.'},
    kal:{ru:'Вы принимаете препараты от давления или есть болезнь почек: заменители соли с калием и резкое увеличение калия — только после разговора с врачом.',uk:'Ви приймаєте препарати від тиску або є хвороба нирок: замінники солі з калієм і різке збільшення калію — лише після розмови з лікарем.',en:'You take blood-pressure medicine or have kidney disease: potassium salt substitutes and a sharp rise in potassium only after talking to your doctor.',es:'Tomas medicación para la tensión o tienes enfermedad renal: sustitutos de la sal con potasio y aumentar mucho el potasio, solo tras hablar con tu médico.',de:'Du nimmst Blutdruckmittel oder hast eine Nierenerkrankung: kaliumhaltiger Salzersatz und deutlich mehr Kalium nur nach Rücksprache mit der Ärztin oder dem Arzt.',pt:'Você toma remédio para pressão ou tem doença renal: substitutos do sal com potássio e aumento brusco de potássio só depois de falar com o médico.',fr:'Vous prenez un traitement contre la tension ou avez une maladie rénale : substituts de sel au potassium et forte hausse du potassium seulement après avis médical.',pl:'Przyjmujesz leki na ciśnienie lub masz chorobę nerek: zamienniki soli z potasem i gwałtowne zwiększenie potasu — tylko po rozmowie z lekarzem.',it:'Prendi farmaci per la pressione o hai una malattia renale: sostituti del sale al potassio e un forte aumento di potassio solo dopo averne parlato con il medico.',he:'את נוטלת תרופות ללחץ דם או שיש מחלת כליות: תחליפי מלח עם אשלגן והגדלה חדה של אשלגן — רק אחרי שיחה עם רופא/ה.',ja:'血圧の薬を飲んでいる、または腎臓の病気がある場合：カリウム入りの減塩調味料やカリウムを急に増やすことは、医師に相談してから。',ko:'혈압약을 먹거나 신장 질환이 있다면: 칼륨이 든 소금 대용품이나 칼륨을 갑자기 늘리는 건 의사와 상의한 뒤에만.'},
    night:{ru:'Ночью вставайте не резко: сначала посидите минуту на краю кровати. Свет в коридоре — приглушённый, но достаточный, чтобы не споткнуться.',
      uk:'Уночі вставайте не різко: спершу посидьте хвилину на краю ліжка. Світло в коридорі — приглушене, але достатнє, щоб не спіткнутися.',
      en:'At night, get up slowly: sit on the edge of the bed for a minute first. Keep the hallway light dim but bright enough not to trip.',
      es:'Por la noche, levántate despacio: primero siéntate un minuto en el borde de la cama. Luz del pasillo tenue, pero suficiente para no tropezar.',
      de:'Nachts langsam aufstehen: erst eine Minute auf der Bettkante sitzen. Licht im Flur gedämpft, aber hell genug, um nicht zu stolpern.',
      pt:'À noite, levante-se devagar: primeiro sente-se um minuto na beira da cama. Luz do corredor fraca, mas suficiente para não tropeçar.',
      fr:'La nuit, levez-vous lentement : asseyez-vous d’abord une minute au bord du lit. Lumière du couloir tamisée, mais suffisante pour ne pas trébucher.',
      pl:'W nocy wstawaj powoli: najpierw posiedź minutę na brzegu łóżka. Światło w korytarzu przygaszone, ale wystarczające, żeby się nie potknąć.',
      it:'Di notte alzati lentamente: prima siediti un minuto sul bordo del letto. Luce del corridoio soffusa ma sufficiente per non inciampare.',
      he:'בלילה קומו לאט: קודם שבו דקה על קצה המיטה. אור במסדרון — עמום, אבל מספיק כדי לא למעוד.',
      ja:'夜はゆっくり起き上がり、まずベッドの端に1分ほど座ってください。廊下の明かりは暗めに、でもつまずかない程度に。',
      ko:'밤에는 천천히 일어나 먼저 침대 가장자리에 1분쯤 앉아 계세요. 복도 불은 어둡게, 하지만 걸려 넘어지지 않을 만큼은 켜 두세요.'}
  };
  function has(a, v){ return arr(a).indexOf(v) >= 0; }
  function num(v){ var n = parseFloat(v); return isFinite(n) ? n : null; }
  function fit(L, c){
    var r = { veto: false, bonus: 0, skip: [], notes: [] };
    if (!c) return r;
    var cond = c.conditions, meds = c.cond_meds, h = c.habits || {}, lab = c.labs || {};
    var logged = Number(h.days) || 0;                  // привычки судим только при 3+ днях записей
    var temp = arr(c.cond_temp).filter(function(v){ return v !== 'none_temp'; }).length > 0;   // травма, после операции, острое, обострение
    var age = num(c.age), bmi = num(c.bmi), sys = num(c.bpSys), dia = num(c.bpDia);
    var metab = has(cond, 'prediabetes') || has(cond, 't2d') || has(cond, 'fatty_liver')
             || (num(lab.glucose) >= 5.6) || (num(lab.hba1c) >= 5.7) || (num(lab.tg) >= 1.7);
    var b = 0, add = function(ok){ if (ok) b++; };
    switch (L.key) {
      case 'evening':
        if (logged >= 3) {
          if (!h.alc && !h.cafLate && !h.lateMeal) r.veto = true;     // нечего менять
          if (!h.cafLate) r.skip.push(0);
          if (!h.alc) r.skip.push(1);
          if (!h.lateMeal) r.skip.push(2);
        }
        add(h.alc >= 2); add(h.cafLate >= 2); add(h.lateMeal >= 2);
        break;
      case 'strength':
        if (c.cond_limit === 'yes' || temp || has(cond, 'heart_failure') || has(cond, 'cvd_event')
            || has(cond, 'onco_active') || has(cond, 'pregnancy') || (sys >= 160) || (dia >= 100)) r.veto = true;
        if (h.strength >= 2) r.veto = true;              // уже делает две силовые в неделю
        add(age >= 50); add(has(cond, 'osteoporosis')); add(bmi >= 27 || metab);
        add(c.act_freq === 'none' || c.act_freq === 'low');
        if (has(meds, 'glucose_meds')) r.notes.push('gluc');
        if (has(meds, 'warfarin') || has(meds, 'doac')) r.notes.push('blood');
        if (has(meds, 'bp_meds') || has(cond, 'hypertension')) r.notes.push('bp');
        if (has(cond, 'osteoporosis')) r.notes.push('osteo');
        if (has(cond, 'osteoarthritis') || has(cond, 'back') || has(cond, 'autoimmune_joint')) r.notes.push('joint');
        break;
      case 'protein':
        if (has(cond, 'ckd') || (num(lab.egfr) != null && num(lab.egfr) < 60) || has(cond, 'ed_history')) r.veto = true;
        if (c.protein === 'high') r.veto = true;          // белка и так много
        add(c.protein === 'low' || c.protein === 'vegan'); add(age >= 60 || has(cond, 'osteoporosis')); add(h.strength >= 1);
        break;
      case 'walk':
        if (temp) r.veto = true;
        add(metab); add(bmi >= 27); add(logged >= 3 && h.sedentary * 2 >= logged);
        if (has(meds, 'glucose_meds')) r.notes.push('gluc');
        break;
      case 'dash':
        add(has(cond, 'hypertension') || (sys >= 130) || (dia >= 85)); add((num(lab.ldl) > 3.0) || (num(lab.chol) > 5.2) || has(cond, 'high_chol'));
        if (has(meds, 'bp_meds') || has(cond, 'ckd')) r.notes.push('kal');
        if (has(meds, 'warfarin')) r.notes.push('warf');
        break;
      case 'crave':
        if (has(cond, 'ed_history')) r.veto = true;      // при РПП в анамнезе правила про сладкое не даём — к специалисту
        add((num(h.stress) >= 5) || c.chronic_stress === 'high'); add(bmi >= 27 || metab);
        break;
      case 'order':
        if (has(cond, 'ed_history')) r.veto = true;      // правила про еду при РПП в анамнезе не даём
        add(metab); add(bmi >= 27);
        if (has(meds, 'warfarin')) r.notes.push('warf');
        break;
      case 'ba':
        add(num(c.phq) >= 2); add((num(h.stress) >= 5) || c.chronic_stress === 'high');
        break;
      case 'breath':
        add((num(h.stress) >= 5) || c.chronic_stress === 'high' || c.chronic_stress === 'needs_recovery');
        add(has(cond, 'hypertension') || (sys >= 135));
        if (has(cond, 'asthma')) r.notes.push('asthma');
        break;
      case 'cool':
        add(h.hf >= 3);
        break;
      case 'bed':
        if (has(meds, 'bp_meds') || (age >= 70)) r.notes.push('night');
        break;
    }
    // PHQ-2 (а с вопросами GAD-2 — и тревога) за 2 недели ≥ 3 — к врачу или психологу. 2026-12-16: при ЛЮБОМ шаге
    // недели — раньше только при шаге про настроение, и заметка молчала как раз тогда, когда была нужнее.
    // Не надоедает: _phqLast берёт ответы последних 14 дней — заметка живёт в карточке шага, а не всплывает.
    if (num(c.phq) >= 3 || num(c.gad) >= 3) r.notes.push('phq');
    r.bonus = Math.min(b, 2);
    return r;
  }

  // Сколько весит рычаг для этого человека: главная жалоба — 2, «также беспокоит» — 1.
  // Короткий сон по прибору (меньше 6,5 ч) добавляет балл рычагам сна: состояние тоже участвует в выборе.
  // Дальше — подгонка fit: запрет обнуляет, признаки из данных добавляют (только если жалобы рычаг уже выбрали).
  function score(L, o){
    var main = arr(o.main), also = arr(o.also), s = 0;
    L.cover.forEach(function(c){ if (main.indexOf(c) >= 0) s += 2; else if (also.indexOf(c) >= 0) s += 1; });
    var sh = o.state && Number(o.state.sleepHours);
    if (s > 0 && isFinite(sh) && sh > 0 && sh < 6.5 && L.cover.indexOf('sleep') >= 0) s += 1;
    if (s > 0 && o.ctx) { var f = fit(L, o.ctx); s = f.veto ? 0 : s + f.bonus; }
    return s;
  }

  // Фокус недели. o: {main:[], also:[], tried:[], state:{sleepHours}}. Возвращает ключ рычага или null,
  // когда подходящих рычагов не осталось (всё, что закрывает его жалобы, уже пробовали) → к специалисту.
  function pick(o){
    o = o || {};
    var tried = arr(o.tried), best = null, bestS = 0;
    LEVERS.forEach(function(L){                       // порядок LEVERS = приоритет при равном счёте
      if (tried.indexOf(L.key) >= 0) return;
      var s = score(L, o);
      if (s > bestS) { best = L.key; bestS = s; }
    });
    return best;
  }
  // Сколько подходящих рычагов ещё не пробовали — нужно решению «следующий или к специалисту».
  function left(o){
    o = o || {}; var tried = arr(o.tried);
    return LEVERS.filter(function(L){ return tried.indexOf(L.key) < 0 && score(L, o) > 0; }).length;
  }

  // Решение недели. o: {prev:{жалоба:0–10}, now:{…}, main:[], done:дней с отметкой «получилось», left:число, flag:bool}.
  //   start — сравнивать не с чем (первая оценка);
  //   up    — к специалисту: тревожный признак, жалоба выросла на 2 пункта или рычаги кончились;
  //   keep  — стало легче: главная жалоба снизилась на 2 пункта → закрепляем фокус;
  //   stay  — шаг выполнялся меньше 5 дней из 7 → остаёмся;
  //   next  — делал, но не сдвинулось → следующий рычаг.
  // Пороги (2 пункта из 10; 5 дней из 7) утверждены владельцем и Мариной 2026-10-02.
  function decide(o){
    o = o || {};
    if (o.flag) return 'up';
    var main = arr(o.main), prev = o.prev || {}, now = o.now || {}, cmp = 0, rose = false, fell = false;
    main.forEach(function(k){
      var a = Number(prev[k]), b = Number(now[k]);
      if (prev[k] == null || now[k] == null || !isFinite(a) || !isFinite(b)) return;
      cmp++; if (b - a >= 2) rose = true; if (a - b >= 2) fell = true;
    });
    if (!cmp) return 'start';
    if (rose) return 'up';
    if (fell) return 'keep';
    if ((Number(o.done) || 0) < 5) return 'stay';
    return (Number(o.left) || 0) > 0 ? 'next' : 'up';
  }

  // ── БЛОК «ФОКУС НЕДЕЛИ» НА ЭКРАНЕ «СЕГОДНЯ» ─────────────────────────────────────────────────
  // Отдельный бирюзовый блок между разбором дня и памяткой (решение владельца и Марины 2026-10-02):
  // отметка нужна каждый день, а в свёрнутой главе памятки её не видно. Состояния блока:
  //   base   — жалобы отмечены, оценок ещё нет: просим оценить каждую, после этого стартует фокус;
  //   run    — фокус идёт: шаги, отметка дня, семь точек недели;
  //   score  — неделя прошла: просим оценить жалобы снова;
  //   result — итог недели: состояние «до → после», жалобы «было → стало», решение кода;
  //   up     — рычаги пройдены или стало хуже: дальше специалист.
  // Сюда приходит готовое состояние (считает страница), функция только рисует. Цвета — токены страницы.
  var ACC = '90,196,178';
  var UI = {
    title:{ru:'Фокус недели',uk:'Фокус тижня',en:'Focus of the week',es:'Foco de la semana',de:'Fokus der Woche',pt:'Foco da semana',fr:'Focus de la semaine',pl:'Fokus tygodnia',it:'Focus della settimana',he:'המיקוד של השבוע',ja:'今週のフォーカス',ko:'이번 주 포커스'},
    day:{ru:'день {d} из 7',uk:'день {d} із 7',en:'day {d} of 7',es:'día {d} de 7',de:'Tag {d} von 7',pt:'dia {d} de 7',fr:'jour {d} sur 7',pl:'dzień {d} z 7',it:'giorno {d} di 7',he:'יום {d} מתוך 7',ja:'7日中{d}日目',ko:'7일 중 {d}일째'},
    what:{ru:'Что делаем',uk:'Що робимо',en:'What we’re doing',es:'Qué hacemos',de:'Was wir tun',pt:'O que fazemos',fr:'Ce que l’on fait',pl:'Co robimy',it:'Cosa facciamo',he:'מה עושים',ja:'取り組むこと',ko:'할 일'},
    helps:{ru:'Помогает с:',uk:'Допомагає з:',en:'Helps with:',es:'Ayuda con:',de:'Hilft bei:',pt:'Ajuda com:',fr:'Aide pour :',pl:'Pomaga na:',it:'Aiuta con:',he:'עוזר עם:',ja:'役立つ項目：',ko:'도움이 되는 항목:'},
    did:{ru:'Сегодня получилось',uk:'Сьогодні вдалося',en:'Done today',es:'Hoy lo logré',de:'Heute geschafft',pt:'Hoje consegui',fr:'Fait aujourd’hui',pl:'Dziś się udało',it:'Fatto oggi',he:'היום הצלחתי',ja:'今日はできた',ko:'오늘 했어요'},
    didnt:{ru:'Не вышло',uk:'Не вийшло',en:'Not today',es:'Hoy no',de:'Heute nicht',pt:'Hoje não',fr:'Pas aujourd’hui',pl:'Nie wyszło',it:'Oggi no',he:'לא היום',ja:'今日はできなかった',ko:'오늘은 못 했어요'},
    cards:{ru:'По вашим жалобам',uk:'За вашими скаргами',en:'About what bothers you',es:'Sobre lo que te preocupa',de:'Zu deinen Beschwerden',pt:'Sobre o que incomoda',fr:'Sur ce qui vous gêne',pl:'O tym, co Ci dokucza',it:'Su ciò che ti dà fastidio',he:'על מה שמטריד',ja:'気になることについて',ko:'불편한 점에 대하여'},
    baseQ:{ru:'Чтобы через неделю увидеть изменение, отметьте, насколько каждое беспокоит сейчас: 0 — не беспокоит, 10 — сильно.',uk:'Щоб через тиждень побачити зміну, позначте, наскільки кожне турбує зараз: 0 — не турбує, 10 — сильно.',en:'To see the change in a week, mark how much each one bothers you now: 0 — not at all, 10 — a lot.',es:'Para ver el cambio en una semana, marca cuánto te preocupa cada cosa ahora: 0 — nada, 10 — mucho.',de:'Damit die Veränderung in einer Woche sichtbar wird, markiere, wie sehr dich jeder Punkt jetzt belastet: 0 — gar nicht, 10 — stark.',pt:'Para ver a mudança em uma semana, marque quanto cada item incomoda agora: 0 — nada, 10 — muito.',fr:'Pour voir le changement dans une semaine, indiquez à quel point chaque point vous gêne maintenant : 0 — pas du tout, 10 — beaucoup.',pl:'Aby za tydzień zobaczyć zmianę, zaznacz, jak bardzo każda rzecz dokucza teraz: 0 — wcale, 10 — bardzo.',it:'Per vedere il cambiamento tra una settimana, segna quanto ti dà fastidio ogni punto adesso: 0 — per niente, 10 — molto.',he:'כדי לראות את השינוי בעוד שבוע, סמנו עד כמה כל דבר מטריד עכשיו: 0 — בכלל לא, 10 — מאוד.',ja:'1週間後に変化を見るために、いまそれぞれがどのくらい気になるかを選んでください。0＝気にならない、10＝とても気になる。',ko:'일주일 뒤 변화를 보기 위해, 지금 각각 얼마나 불편한지 표시하세요: 0 — 전혀, 10 — 매우.'},
    weekQ:{ru:'Неделя прошла. Отметьте, насколько каждое беспокоит сейчас: 0 — не беспокоит, 10 — сильно.',uk:'Тиждень минув. Позначте, наскільки кожне турбує зараз: 0 — не турбує, 10 — сильно.',en:'A week has passed. Mark how much each one bothers you now: 0 — not at all, 10 — a lot.',es:'Ha pasado una semana. Marca cuánto te preocupa cada cosa ahora: 0 — nada, 10 — mucho.',de:'Eine Woche ist vorbei. Markiere, wie sehr dich jeder Punkt jetzt belastet: 0 — gar nicht, 10 — stark.',pt:'Passou uma semana. Marque quanto cada item incomoda agora: 0 — nada, 10 — muito.',fr:'Une semaine est passée. Indiquez à quel point chaque point vous gêne maintenant : 0 — pas du tout, 10 — beaucoup.',pl:'Minął tydzień. Zaznacz, jak bardzo każda rzecz dokucza teraz: 0 — wcale, 10 — bardzo.',it:'È passata una settimana. Segna quanto ti dà fastidio ogni punto adesso: 0 — per niente, 10 — molto.',he:'עבר שבוע. סמנו עד כמה כל דבר מטריד עכשיו: 0 — בכלל לא, 10 — מאוד.',ja:'1週間が経ちました。いまそれぞれがどのくらい気になるかを選んでください。0＝気にならない、10＝とても気になる。',ko:'일주일이 지났습니다. 지금 각각 얼마나 불편한지 표시하세요: 0 — 전혀, 10 — 매우.'},
    res:{ru:'Итог недели',uk:'Підсумок тижня',en:'This week’s result',es:'Resultado de la semana',de:'Ergebnis der Woche',pt:'Resultado da semana',fr:'Bilan de la semaine',pl:'Wynik tygodnia',it:'Risultato della settimana',he:'סיכום השבוע',ja:'今週の結果',ko:'이번 주 결과'},
    state:{ru:'Состояние',uk:'Стан',en:'Your state',es:'Estado',de:'Zustand',pt:'Estado',fr:'État',pl:'Stan',it:'Stato',he:'מצב',ja:'状態',ko:'상태'},
    bother:{ru:'Что беспокоит',uk:'Що турбує',en:'What bothers you',es:'Qué te preocupa',de:'Was dich belastet',pt:'O que incomoda',fr:'Ce qui vous gêne',pl:'Co dokucza',it:'Cosa dà fastidio',he:'מה מטריד',ja:'気になること',ko:'불편한 점'},
    kept:{ru:'Шаг выполнен: {k} дн. из {n}',uk:'Крок виконано: {k} дн. із {n}',en:'Step done on {k} of {n} days',es:'Paso cumplido: {k} de {n} días',de:'Schritt umgesetzt: {k} von {n} Tagen',pt:'Passo cumprido: {k} de {n} dias',fr:'Étape réalisée : {k} jours sur {n}',pl:'Krok wykonany: {k} z {n} dni',it:'Passo fatto: {k} giorni su {n}',he:'הצעד בוצע: {k} מתוך {n} ימים',ja:'実行できた日：{n}日中{k}日',ko:'실천한 날: {n}일 중 {k}일'},
    v_keep:{ru:'Стало легче — закрепляем фокус ещё на неделю.',uk:'Стало легше — закріплюємо фокус ще на тиждень.',en:'It got easier — we’re keeping this focus for another week.',es:'Ha mejorado: mantenemos este foco una semana más.',de:'Es ist leichter geworden — wir halten den Fokus eine weitere Woche.',pt:'Ficou mais leve — mantemos este foco por mais uma semana.',fr:'Ça va mieux — on garde ce focus une semaine de plus.',pl:'Jest lżej — utrzymujemy ten fokus jeszcze przez tydzień.',it:'Va meglio — manteniamo questo focus un’altra settimana.',he:'נהיה קל יותר — ממשיכים עם המיקוד הזה עוד שבוע.',ja:'楽になっています — このフォーカスをもう1週間続けます。',ko:'한결 나아졌습니다 — 이 포커스를 한 주 더 이어갑니다.'},
    v_done:{ru:'Стало легче, шаг закрепился — добавляем следующий.',uk:'Стало легше, крок закріпився — додаємо наступний.',en:'It got easier and the step has settled — we’re adding the next one.',es:'Ha mejorado y el paso ya es un hábito: añadimos el siguiente.',de:'Es ist leichter und der Schritt sitzt — wir nehmen den nächsten dazu.',pt:'Ficou mais leve e o passo se firmou — acrescentamos o próximo.',fr:'Ça va mieux et l’étape est installée — on ajoute la suivante.',pl:'Jest lżej, a krok się utrwalił — dodajemy następny.',it:'Va meglio e il passo si è consolidato — aggiungiamo il successivo.',he:'נהיה קל יותר והצעד התבסס — מוסיפים את הבא.',ja:'楽になり、このステップも定着しました — 次のステップを加えます。',ko:'한결 나아졌고 이 단계가 자리 잡았습니다 — 다음 단계를 더합니다.'},
    v_stay:{ru:'Шаг пока не вошёл в привычку — остаёмся на нём ещё неделю.',uk:'Крок поки не став звичкою — залишаємося на ньому ще тиждень.',en:'The step hasn’t become a habit yet — we’re staying with it for another week.',es:'El paso aún no es un hábito: seguimos con él una semana más.',de:'Der Schritt ist noch keine Gewohnheit — wir bleiben eine weitere Woche dabei.',pt:'O passo ainda não virou hábito — ficamos nele por mais uma semana.',fr:'L’étape n’est pas encore une habitude — on y reste une semaine de plus.',pl:'Krok nie wszedł jeszcze w nawyk — zostajemy przy nim kolejny tydzień.',it:'Il passo non è ancora un’abitudine — ci restiamo un’altra settimana.',he:'הצעד עוד לא הפך להרגל — נשארים איתו עוד שבוע.',ja:'このステップはまだ習慣になっていません — もう1週間続けます。',ko:'이 단계가 아직 습관이 되지 않았습니다 — 한 주 더 이어갑니다.'},
    v_next:{ru:'Шаг выполнялся, но оценки не сдвинулись — пробуем следующий.',uk:'Крок виконувався, але оцінки не зрушили — пробуємо наступний.',en:'The step was done, but the scores didn’t move — we’ll try the next one.',es:'El paso se cumplió, pero las valoraciones no cambiaron: probamos el siguiente.',de:'Der Schritt wurde umgesetzt, aber die Bewertungen haben sich nicht verändert — wir probieren den nächsten.',pt:'O passo foi cumprido, mas as avaliações não mudaram — tentamos o próximo.',fr:'L’étape a été réalisée, mais les évaluations n’ont pas bougé — on essaie la suivante.',pl:'Krok był wykonywany, ale oceny się nie zmieniły — próbujemy następnego.',it:'Il passo è stato fatto, ma i punteggi non si sono mossi — proviamo il successivo.',he:'הצעד בוצע, אבל הציונים לא זזו — מנסים את הבא.',ja:'ステップは実行できましたが、評価は変わりませんでした — 次のステップを試します。',ko:'단계를 실천했지만 점수가 움직이지 않았습니다 — 다음 단계를 시도합니다.'},
    rv:{ru:'Разбор со специалистом',uk:'Розбір зі спеціалістом',en:'Specialist review',es:'Revisión con especialista',de:'Auswertung vom Spezialisten',pt:'Análise com especialista',fr:'Analyse par un spécialiste',pl:'Analiza ze specjalistą',it:'Analisi con lo specialista',he:'סקירה עם מומחה',ja:'専門家によるレビュー',ko:'전문가 리뷰'},   // кнопка разового разбора — когда своего специалиста нет
    v_up:{ru:'То, что можно сделать самостоятельно, сделано. Дальше это стоит обсудить со специалистом или врачом.',uk:'Те, що можна зробити самостійно, зроблено. Далі це варто обговорити зі спеціалістом або лікарем.',en:'What can be done on your own has been done. From here, it’s worth discussing with a specialist or a doctor.',es:'Lo que se puede hacer por cuenta propia ya está hecho. A partir de aquí conviene hablarlo con un especialista o con tu médico.',de:'Was sich selbst tun lässt, ist getan. Ab hier lohnt sich das Gespräch mit einer Fachperson oder Ärztin bzw. einem Arzt.',pt:'O que dá para fazer por conta própria já foi feito. Daqui em diante vale conversar com um especialista ou médico.',fr:'Ce qui peut se faire seul a été fait. La suite mérite d’être discutée avec un spécialiste ou un médecin.',pl:'To, co można zrobić samodzielnie, zostało zrobione. Dalej warto omówić to ze specjalistą lub lekarzem.',it:'Ciò che si può fare da soli è stato fatto. Da qui conviene parlarne con uno specialista o un medico.',he:'מה שאפשר לעשות לבד — נעשה. מכאן כדאי לשוחח על כך עם איש מקצוע או רופא/ה.',ja:'ご自身でできることは実行済みです。ここからは専門家や医師に相談する価値があります。',ko:'스스로 할 수 있는 일은 다 했습니다. 이제는 전문가나 의사와 상의해 볼 만합니다.'},
    next:{ru:'Дальше',uk:'Далі',en:'Next',es:'Lo siguiente',de:'Als Nächstes',pt:'A seguir',fr:'Ensuite',pl:'Dalej',it:'Poi',he:'הלאה',ja:'次へ',ko:'다음'},
    go:{ru:'Продолжить',uk:'Продовжити',en:'Continue',es:'Continuar',de:'Weiter',pt:'Continuar',fr:'Continuer',pl:'Kontynuuj',it:'Continua',he:'להמשיך',ja:'続ける',ko:'계속하기'},
    ask:{ru:'Обсудить со специалистом',uk:'Обговорити зі спеціалістом',en:'Discuss with your specialist',es:'Hablarlo con tu especialista',de:'Mit deiner Fachperson besprechen',pt:'Conversar com seu especialista',fr:'En parler à votre spécialiste',pl:'Omów ze specjalistą',it:'Parlane con il tuo specialista',he:'לדבר עם איש המקצוע שלך',ja:'担当の専門家に相談する',ko:'담당 전문가와 상의하기'},
    month:{ru:'Итог месяца от VIA-L',uk:'Підсумок місяця від VIA-L',en:'VIA-L review of the month',es:'Resumen del mes de VIA-L',de:'VIA-L-Auswertung des Monats',pt:'Resumo do mês do VIA-L',fr:'Bilan du mois par VIA-L',pl:'Podsumowanie miesiąca od VIA-L',it:'Bilancio del mese di VIA-L',he:'סיכום החודש של VIA-L',ja:'VIA-Lの今月のまとめ',ko:'VIA-L 월간 정리'},
    monthRows:{ru:'За месяц',uk:'За місяць',en:'Over the month',es:'En el mes',de:'Über den Monat',pt:'No mês',fr:'Sur le mois',pl:'W ciągu miesiąca',it:'Nel mese',he:'במהלך החודש',ja:'この1か月',ko:'한 달 동안'},
    review:{ru:'Разбор недели от VIA-L',uk:'Розбір тижня від VIA-L',en:'VIA-L review of the week',es:'Análisis de la semana de VIA-L',de:'VIA-L-Auswertung der Woche',pt:'Análise da semana do VIA-L',fr:'Analyse de la semaine par VIA-L',pl:'Analiza tygodnia od VIA-L',it:'Analisi della settimana di VIA-L',he:'סקירת השבוע של VIA-L',ja:'VIA-Lの今週のレビュー',ko:'VIA-L 주간 리뷰'}
  };
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  var CAP = 'font-family:var(--font-ui);font-size:var(--fs-cap);font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-bottom:5px;';
  function box(kind, label, body){
    var st = kind === 'do'  ? 'background:rgba(' + ACC + ',.09);border:1px solid rgba(' + ACC + ',.32);'
           : kind === 'res' ? 'background:rgba(226,185,90,.08);border:1px solid rgba(226,185,90,.30);'
           :                  'background:var(--surface);border:1px solid var(--b1);';
    var col = kind === 'do' ? 'rgb(' + ACC + ')' : kind === 'res' ? 'var(--gold-lt)' : 'var(--t3)';
    return '<div style="border-radius:12px;padding:11px 12px;margin-top:10px;' + st + '">'
      + (label ? '<div style="' + CAP + 'color:' + col + ';">' + esc(label) + '</div>' : '') + body + '</div>';
  }
  function line(s){ return '<div style="font-size:var(--fs-body);color:var(--t2);line-height:1.5;padding:2px 0;">' + esc(s) + '</div>'; }
  function pair(name, val, tone){
    return '<div style="display:flex;justify-content:space-between;gap:10px;font-size:var(--fs-body);padding:3px 0;font-variant-numeric:tabular-nums;">'
      + '<span style="color:var(--t2);min-width:0;">' + esc(name) + '</span>'
      + '<span style="font-weight:600;white-space:nowrap;color:' + (tone === 'dn' ? 'var(--ok)' : tone === 'up' ? 'var(--alert)' : 'var(--t1)') + ';">' + esc(val) + '</span></div>';
  }
  // Ряды «оцените 0–10» по каждой жалобе. rows: [{key,title,val,prev}]
  function scoreRows(rows){
    return (rows || []).map(function(r){
      var b = '';
      for (var n = 0; n <= 10; n++) {
        var on = (r.val === n);
        b += '<button type="button" onclick="_cmpScoreBy(\'' + esc(r.key) + '\',' + n + ')" style="flex:1 1 0;min-width:0;max-width:44px;padding:7px 0;border-radius:9px;font-size:var(--fs-cap);font-family:inherit;cursor:pointer;text-align:center;'
          + (on ? 'border:1px solid rgb(' + ACC + ');background:rgb(' + ACC + ');color:#0e1413;font-weight:700;' : 'border:1px solid rgba(' + ACC + ',.36);background:transparent;color:var(--t1);') + '">' + n + '</button>';
      }
      return '<div style="margin-top:10px;"><div style="font-size:var(--fs-body);color:var(--t1);font-weight:600;">' + esc(r.title)
        + (r.prev != null ? ' <span style="font-weight:400;font-size:var(--fs-cap);color:var(--t3);">· ' + esc(r.prev) + '/10</span>' : '') + '</div>'
        + '<div style="display:flex;gap:4px;margin-top:6px;">' + b + '</div></div>';
    }).join('');
  }
  // st: {lang, mode, lever, nextLever, day, wk (неделя подряд на шаге), covers:[названия], marks:[7 × 'yes'|'no'|''], today, scoreRows,
  //      stateRows:[{name,val}], cmpRows:[{title,prev,now}], kept, asked, decision, spec, cards, review:{html,canGen}}
  // Итог месяца — внизу блока в любом состоянии: кнопка, когда пришёл срок, и сам текст в день получения.
  // rows — жалобы «первая оценка за месяц → последняя»: медленные (вес, либидо, мышцы, цикл) видны именно здесь.
  function monthHTML(m, lang){
    if (!m || (!m.canGen && !m.html)) return '';
    var T = function(k){ return tx(UI[k], lang); };
    var rows = (m.rows || []).map(function(r){
      var tone = (r.prev != null && r.now != null) ? (r.now < r.prev ? 'dn' : r.now > r.prev ? 'up' : '') : '';
      return pair(r.title, (r.prev != null ? r.prev + ' → ' : '') + (r.now != null ? r.now : '—'), tone);
    }).join('');
    return '<div style="border-top:1px solid rgba(' + ACC + ',.25);margin-top:14px;padding-top:12px;">'
      + (m.html ? '<div style="' + CAP + 'color:var(--gold-lt);">' + esc(T('month')) + '</div>' + (rows ? box('res', T('monthRows'), rows) : '') + box('more', '', m.html)
                : '<button type="button" id="focusMonthBtn" onclick="_focusMonth()" style="width:100%;padding:9px 10px;border-radius:10px;font-size:var(--fs-body);font-family:inherit;font-weight:600;cursor:pointer;background:transparent;color:var(--t1);border:1px solid rgba(226,185,90,.36);">' + esc(T('month')) + '</button>')
      + '</div>';
  }
  function focusHTML(st){
    st = st || {};
    var h0 = focusMain(st);
    return h0 ? h0 + monthHTML(st.month, st.lang || 'en') : '';
  }
  function focusMain(st){
    var lang = st.lang || 'en', T = function(k){ return tx(UI[k], lang); };
    var L = st.lever ? byKey(st.lever) : null;
    var head = function(title, sub){
      return '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;">'
        + '<div style="font-family:var(--font-ui);font-size:var(--fs-title);font-weight:600;color:rgb(' + ACC + ');">' + esc(title) + '</div>'
        + (sub ? '<div style="font-size:var(--fs-cap);color:var(--t3);white-space:nowrap;">' + esc(sub) + '</div>' : '') + '</div>';
    };
    var cardsLink = st.cards ? '<div onclick="openBpChapter(\'cmp\')" style="margin-top:10px;font-size:var(--fs-body);color:rgb(' + ACC + ');cursor:pointer;">' + esc(T('cards')) + ' ›</div>' : '';
    var askBtn = st.spec ? '<button type="button" class="as-usual" style="display:flex;width:100%;justify-content:center;" onclick="if(window.vialGoSpec)vialGoSpec({chat:1});else location.href=\'./my-specialist.html?chat=1\'">' + esc(T('ask')) + '</button>'
               // Своего специалиста нет, а блок сам говорит «дальше — со специалистом»: предлагаем разовый разбор
               // (docs/SPECIALIST-REVIEW-PLAN.md). Кнопка рисуется только в состоянии «к специалисту» — askBtn там и стоит.
               : st.rv ? '<button type="button" class="as-usual" style="display:flex;width:100%;justify-content:center;" onclick="if(window.vialGoSpec)vialGoSpec({review:1});else location.href=\'./my-specialist.html?review=1\'">' + esc(T('rv')) + '</button>' : '';
    var h = '';
    if (st.mode === 'base' || st.mode === 'score') {
      h = head(T('title')) + '<div style="font-size:var(--fs-body);color:var(--t2);line-height:1.5;margin-top:6px;">' + esc(T(st.mode === 'base' ? 'baseQ' : 'weekQ')) + '</div>'
        + scoreRows(st.scoreRows) + cardsLink;
    } else if (st.mode === 'run' && L) {
      // Шаги, которые к человеку не относятся, не показываем; под шагами — предостережения из fit (st.skip/st.notes).
      var skip = (Array.isArray(st.skip) && st.skip.length < L.s.length) ? st.skip : [];   // все шаги лишние — показываем как есть
      var steps = L.s.filter(function(x, i){ return skip.indexOf(i) < 0; }).map(function(x){ return line(tx(x, lang)); }).join('')
        + (st.notes || []).filter(function(k){ return NOTE[k]; }).map(function(k){
            return '<div style="font-size:var(--fs-cap);color:var(--t2);line-height:1.5;margin-top:8px;padding-left:9px;border-left:2px solid rgba(226,185,90,.55);">' + esc(tx(NOTE[k], lang)) + (k === 'phq' ? crisisTel() : '') + '</div>';
          }).join('');
      var tags = (st.covers && st.covers.length)
        ? '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px;"><span style="font-size:var(--fs-cap);color:var(--t3);">' + esc(T('helps')) + '</span>'
          + st.covers.map(function(c){ return '<span style="font-size:var(--fs-cap);font-weight:600;color:rgb(' + ACC + ');border:1px solid rgba(' + ACC + ',.36);border-radius:999px;padding:2px 9px;">' + esc(c) + '</span>'; }).join('') + '</div>' : '';
      var dots = '<div style="display:flex;gap:6px;margin-top:10px;">' + (st.marks || []).slice(0, 7).map(function(m, i){
        var s = m === 'yes' ? 'background:rgb(' + ACC + ');color:#0e1413;border:1px solid rgb(' + ACC + ');font-weight:700;'
              : m === 'no'  ? 'background:transparent;color:var(--t3);border:1px dashed rgba(255,255,255,.3);'
              :               'background:transparent;color:var(--t3);border:1px solid rgba(' + ACC + ',.36);';
        return '<span style="width:24px;height:24px;border-radius:50%;font-size:11px;display:flex;align-items:center;justify-content:center;' + s + '">' + (i + 1) + '</span>';
      }).join('') + '</div>';
      var B = function(v, label, on){
        return '<button type="button" onclick="_expMark(\'' + v + '\')" style="flex:1;padding:9px 10px;border-radius:10px;font-size:var(--fs-body);font-family:inherit;font-weight:600;cursor:pointer;'
          + (on ? 'background:rgb(' + ACC + ');color:#0e1413;border:1px solid rgb(' + ACC + ');' : 'background:transparent;color:var(--t1);border:1px solid rgba(' + ACC + ',.36);') + '">' + esc(label) + '</button>';
      };
      // Карточка дня (проект «КУРСЫ», courses.js): новая каждый день недели, над шагами.
      var dc = (window.vialCourses && window.vialCourses.card) ? window.vialCourses.card(L.key, st.day || 1, lang, skip, st.wk || 1) : null;
      var dayCard = dc ? box('more', dc.title, '<div style="font-size:var(--fs-body);color:var(--t2);line-height:1.55;">' + esc(dc.body) + '</div>'
        + ((dc.a && window.vialLibrary && vialLibrary.artLink) ? vialLibrary.artLink(dc.a, lang) : '')) : '';   // статья «Основ» к карточке (неделя 2 курса «Сон»)
      h = head(T('title'), T('day').replace('{d}', st.day || 1))
        + '<div style="font-size:var(--fs-body);font-weight:600;color:var(--t1);line-height:1.35;margin-top:6px;">' + esc(tx(L.t, lang)) + '</div>'
        + dayCard
        + box('do', T('what'), steps + tags + dots
            + '<div style="display:flex;gap:8px;margin-top:10px;">' + B('yes', T('did'), st.today === 'yes') + B('no', T('didnt'), st.today === 'no') + '</div>')
        + ((window.vialLibrary && vialLibrary.moreBtn) ? vialLibrary.moreBtn(L.key, lang) : '')   // статья библиотеки по этому шагу (2026-10-17)
        + cardsLink;
    } else if (st.mode === 'result') {
      var verdict = T('v_' + (st.decision || 'stay')) || T('v_stay');
      var cmp = (st.cmpRows || []).map(function(r){
        var tone = (r.prev != null && r.now != null) ? (r.now < r.prev ? 'dn' : r.now > r.prev ? 'up' : '') : '';
        return pair(r.title, (r.prev != null ? r.prev + ' → ' : '') + (r.now != null ? r.now : '—'), tone);
      }).join('');
      var stt = (st.stateRows || []).map(function(r){ return pair(r.name, r.val, ''); }).join('');
      var NL = st.nextLever ? byKey(st.nextLever) : null;
      h = head(T('res'))
        + (L ? '<div style="font-size:var(--fs-body);color:var(--t2);line-height:1.4;margin-top:6px;">' + esc(tx(L.t, lang)) + '</div>' : '')
        + '<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:3px;">' + esc(T('kept').replace('{k}', st.kept || 0).replace('{n}', st.asked || 7)) + '</div>'
        + (stt ? box('more', T('state'), stt) : '')
        + (cmp ? box('res', T('bother'), cmp) : '')
        + box('do', T('next'), '<div style="font-size:var(--fs-body);font-weight:600;color:var(--t1);line-height:1.45;">' + esc(verdict) + '</div>'
            + (NL && st.decision !== 'up' ? line(tx(NL.t, lang)) : ''))
        + (st.review && st.review.html ? box('more', T('review'), st.review.html) : '')
        + '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">'
        + (st.review && st.review.canGen ? '<button type="button" id="focusReviewBtn" onclick="_focusReview()" style="flex:1;padding:9px 10px;border-radius:10px;font-size:var(--fs-body);font-family:inherit;font-weight:600;cursor:pointer;background:transparent;color:var(--t1);border:1px solid rgba(226,185,90,.36);">' + esc(T('review')) + '</button>' : '')
        + (st.decision === 'up' ? '' : '<button type="button" onclick="_focusGo()" style="flex:1;padding:9px 10px;border-radius:10px;font-size:var(--fs-body);font-family:inherit;font-weight:600;cursor:pointer;background:rgb(' + ACC + ');color:#0e1413;border:1px solid rgb(' + ACC + ');">' + esc(T('go')) + '</button>')
        + '</div>'
        // «К специалисту» — тоже решение, и его надо принять: без кнопки итог висел бы в блоке бессрочно.
        + (st.decision === 'up' ? '<div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;">' + askBtn
            + '<button type="button" onclick="_focusGo()" style="padding:9px 10px;border-radius:10px;font-size:var(--fs-body);font-family:inherit;font-weight:600;cursor:pointer;background:transparent;color:var(--t1);border:1px solid rgba(' + ACC + ',.36);">' + esc(st.okLabel || 'OK') + '</button></div>' : '') + cardsLink;
    } else if (st.mode === 'up') {
      // Фокуса нет, но разбор недели человеку по-прежнему положен: просить его больше негде.
      var rv = (st.review && st.review.html) ? box('more', T('review'), st.review.html)
             : (st.review && st.review.canGen) ? '<button type="button" id="focusReviewBtn" onclick="_focusReview()" style="width:100%;margin-top:10px;padding:9px 10px;border-radius:10px;font-size:var(--fs-body);font-family:inherit;font-weight:600;cursor:pointer;background:transparent;color:var(--t1);border:1px solid rgba(226,185,90,.36);">' + esc(T('review')) + '</button>' : '';
      h = head(T('title')) + box('res', '', '<div style="font-size:var(--fs-body);font-weight:600;color:var(--t1);line-height:1.45;">' + esc(T('v_up')) + '</div>')
        + rv + (askBtn ? '<div style="margin-top:10px;">' + askBtn + '</div>' : '') + cardsLink;
    } else return '';
    return h;
  }

  window.vialFocusHTML = focusHTML;
  window.vialFocusAcc = ACC;
  window.vialLevers = {
    keys: function(){ return LEVERS.map(function(L){ return L.key; }); },
    cover: function(k){ var L = byKey(k); return L ? L.cover.slice() : []; },
    metrics: function(k){ var L = byKey(k); return L ? L.metrics.slice() : []; },
    text: function(k, lang){ var L = byKey(k); return L ? { title: tx(L.t, lang), steps: L.s.map(function(x){ return tx(x, lang); }) } : null; },
    fit: function(k, c){ var L = byKey(k); return L ? fit(L, c) : null; },
    pick: pick, left: left, decide: decide
  };
})();
