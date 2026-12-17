/* VIA·L — «Подготовка к визиту» (2026-11-06, решение владельца: «это должен быть акцент»).
   Золотая карточка-акцент над шагами «Сегодня», когда есть повод показаться врачу:
   жалоба пери/менопаузы держится 6+ недель, приливы 8+ дней из 28, цикл стал нерегулярным
   или давление в среднем ≥140/90. Внутри — бесплатная консультация специалиста VIA·L «к кому идти», «что сказать» от первого лица из её же
   отметок, её цифры за 4 недели, вопросы врачу, что взять с собой.
   Собирает КОД, без ИИ и без сети. Рамка: адресат + её данные + вопросы. Ни диагноза («у вас
   перименопауза»), ни назначения («вам нужна гормональная терапия»), ни препаратов.
   «Уже была у врача» прячет карточку на 90 дней. VIA-L — женщины 35+. ADAM-L (window.DV_SEX='male') — мужчины 40+:
   жалобы андропаузы, вопросы про тестостерон. «К кому идти» приложение не пишет: это бесплатная консультация специалиста VIA·L (воронка, 2026-11-07). В VIA-L мужчинам карточки нет.
   Рисует блок #rd-doctor перед шагом 1; зовётся из renderFocusUI (страница).
   Правишь русский — правь все 12 языков. В строках только типографские кавычки и апостроф ’. */
(function () {
  var K_HIDE = 'vialp_dv_hide', HIDE_DAYS = 90, DAY = 86400000;
  var CMP_KEYS = ['hf', 'sleep', 'mood', 'cycle', 'libido', 'fog'];   // жалобы, с которыми идут к гинекологу в 35+
  var CMP_KEYS_M = ['energy', 'sleep', 'mood', 'fog', 'libido', 'drive', 'muscle'];   // ADAM-L: андропауза 40+

  var S = {
    badge:{ru:'Пора к врачу',uk:'Час до лікаря',en:'Time to see a doctor',es:'Momento de ir al médico',de:'Zeit für einen Arztbesuch',pt:'Hora de ir ao médico',fr:'Le moment de consulter',pl:'Czas na wizytę u lekarza',it:'È il momento del medico',he:'הגיע הזמן לרופא',ja:'受診のタイミングです',ko:'진료받을 때예요'},
    title:{ru:'Подготовка к визиту',uk:'Підготовка до візиту',en:'Getting ready for your appointment',es:'Prepara tu consulta',de:'Vorbereitung auf den Arzttermin',pt:'Preparação para a consulta',fr:'Préparer votre rendez-vous',pl:'Przygotowanie do wizyty',it:'Prepararsi alla visita',he:'הכנה לביקור אצל הרופא',ja:'受診の準備',ko:'진료 준비'},
    why_long:{ru:'То, что вас беспокоит, держится больше месяца.',uk:'Те, що вас турбує, триває понад місяць.',en:'What’s been bothering you has lasted more than a month.',es:'Lo que te preocupa dura ya más de un mes.',de:'Was Sie belastet, hält schon über einen Monat an.',pt:'O que incomoda você já dura mais de um mês.',fr:'Ce qui vous gêne dure depuis plus d’un mois.',pl:'To, co Cię niepokoi, trwa już ponad miesiąc.',it:'Ciò che ti disturba dura da più di un mese.',he:'מה שמטריד אתכם נמשך כבר יותר מחודש.',ja:'気になる症状が1か月以上続いています。',ko:'불편한 증상이 한 달 넘게 이어지고 있어요.'},
    why_hf:{ru:'Приливы были в {n} из последних 28 дней.',uk:'Припливи були в {n} з останніх 28 днів.',en:'You had hot flashes on {n} of the last 28 days.',es:'Has tenido sofocos {n} de los últimos 28 días.',de:'Hitzewallungen an {n} der letzten 28 Tage.',pt:'Você teve ondas de calor em {n} dos últimos 28 dias.',fr:'Des bouffées de chaleur {n} jours sur les 28 derniers.',pl:'Uderzenia gorąca w {n} z ostatnich 28 dni.',it:'Vampate in {n} degli ultimi 28 giorni.',he:'גלי חום ב־{n} מתוך 28 הימים האחרונים.',ja:'直近28日のうち{n}日にホットフラッシュがありました。',ko:'최근 28일 중 {n}일 안면홍조가 있었어요.'},
    why_cyc:{ru:'Цикл стал нерегулярным.',uk:'Цикл став нерегулярним.',en:'Your cycle has become irregular.',es:'Tu ciclo se ha vuelto irregular.',de:'Ihr Zyklus ist unregelmäßig geworden.',pt:'Seu ciclo ficou irregular.',fr:'Votre cycle est devenu irrégulier.',pl:'Cykl stał się nieregularny.',it:'Il ciclo è diventato irregolare.',he:'המחזור הפך ללא סדיר.',ja:'月経周期が不規則になっています。',ko:'생리 주기가 불규칙해졌어요.'},
    why_bp:{ru:'Давление в среднем {v} — выше домашнего ориентира 140/90.',uk:'Тиск у середньому {v} — вище домашнього орієнтира 140/90.',en:'Your average blood pressure is {v}, above the home reference of 140/90.',es:'Tu presión media es {v}, por encima de la referencia doméstica de 140/90.',de:'Ihr Blutdruck liegt im Schnitt bei {v}, über dem häuslichen Richtwert 140/90.',pt:'Sua pressão média é {v}, acima da referência doméstica de 140/90.',fr:'Votre tension moyenne est de {v}, au-dessus du repère à domicile de 140/90.',pl:'Średnie ciśnienie to {v} — powyżej domowego punktu odniesienia 140/90.',it:'La pressione media è {v}, sopra il riferimento domestico di 140/90.',he:'לחץ הדם הממוצע {v} — מעל טווח הייחוס הביתי 140/90.',ja:'血圧の平均は{v}で、家庭での目安140/90を上回っています。',ko:'평균 혈압이 {v}로 가정 기준치 140/90보다 높아요.'},
    // Настроение за 2 недели (2026-12-16): PHQ-2 (позже и GAD-2) ≥ 3 — без цифр, без слова «депрессия», без диагноза.
    why_mood:{ru:'Ваши ответы о настроении за последние 2 недели — повод поговорить с врачом или психологом.',uk:'Ваші відповіді про настрій за останні 2 тижні — привід поговорити з лікарем або психологом.',en:'Your answers about mood over the last 2 weeks are a reason to talk to a doctor or psychologist.',es:'Tus respuestas sobre el ánimo de las últimas 2 semanas son motivo para hablar con un médico o psicólogo.',de:'Ihre Antworten zur Stimmung der letzten 2 Wochen sind ein Grund, mit einer Ärztin, einem Arzt oder in der Psychotherapie zu sprechen.',pt:'Suas respostas sobre o humor nas últimas 2 semanas são motivo para conversar com um médico ou psicólogo.',fr:'Vos réponses sur l’humeur des 2 dernières semaines sont une raison d’en parler à un médecin ou à un psychologue.',pl:'Twoje odpowiedzi o nastroju z ostatnich 2 tygodni to powód, by porozmawiać z lekarzem lub psychologiem.',it:'Le tue risposte sull’umore delle ultime 2 settimane sono un motivo per parlarne con un medico o uno psicologo.',he:'התשובות שלך על מצב הרוח בשבועיים האחרונים הן סיבה לדבר עם רופא או פסיכולוג.',ja:'この2週間の気分についての回答から、医師や心理士に相談することをおすすめします。',ko:'지난 2주간의 기분에 대한 답변을 보면 의사나 심리 전문가와 이야기해 보시길 권합니다.'},
    q_mood:{ru:'Последние 2 недели мне трудно с настроением — что можно сделать и к кому обратиться? Могу показать свои ответы в приложении.',uk:'Останні 2 тижні мені важко з настроєм — що можна зробити і до кого звернутися? Можу показати свої відповіді в застосунку.',en:'For the last 2 weeks my mood has been hard — what can be done, and who should I see? I can show my answers in the app.',es:'Las últimas 2 semanas me cuesta con el ánimo: ¿qué se puede hacer y a quién acudir? Puedo enseñar mis respuestas en la app.',de:'In den letzten 2 Wochen fällt mir meine Stimmung schwer — was kann man tun, und an wen kann ich mich wenden? Ich kann meine Antworten in der App zeigen.',pt:'Nas últimas 2 semanas tenho tido dificuldade com o humor — o que pode ser feito e a quem devo recorrer? Posso mostrar minhas respostas no app.',fr:'Ces 2 dernières semaines, mon humeur est difficile — que peut-on faire et vers qui me tourner\u00a0? Je peux montrer mes réponses dans l’application.',pl:'Od 2 tygodni trudno mi z nastrojem — co można zrobić i do kogo się zwrócić? Mogę pokazać swoje odpowiedzi w aplikacji.',it:'Nelle ultime 2 settimane faccio fatica con l’umore: cosa si può fare e a chi posso rivolgermi? Posso mostrare le mie risposte nell’app.',he:'בשבועיים האחרונים קשה לי עם מצב הרוח — מה אפשר לעשות ולמי לפנות? אפשר להראות את התשובות שלי באפליקציה.',ja:'この2週間、気分がすぐれません。何ができますか、どこに相談すればよいですか？アプリの回答をお見せできます。',ko:'지난 2주 동안 기분이 힘들었어요. 무엇을 할 수 있고 누구에게 가야 할까요? 앱에 기록한 답변을 보여드릴 수 있어요.'},
    // Мочеполовые вопросы раз в 2 недели (2026-12-17): сухость или мочевой пузырь «заметно/сильно» два раза подряд. Без диагнозов.
    why_ug:{"ru": "Два раза подряд вы отметили заметную сухость или симптомы со стороны мочевого пузыря — это стоит обсудить с гинекологом.", "uk": "Двічі поспіль ви позначили помітну сухість або симптоми з боку сечового міхура — це варто обговорити з гінекологом.", "en": "Twice in a row you marked noticeable dryness or bladder symptoms — worth discussing with a gynaecologist.", "es": "Dos veces seguidas marcaste sequedad o síntomas de vejiga notables: vale la pena comentarlo con un ginecólogo.", "de": "Zweimal hintereinander haben Sie deutliche Trockenheit oder Blasenbeschwerden angegeben — das lohnt sich, gynäkologisch zu besprechen.", "pt": "Duas vezes seguidas assinalou secura ou sintomas da bexiga notórios — vale a pena falar sobre isso com o ginecologista.", "fr": "Deux fois de suite, vous avez indiqué une sécheresse ou des symptômes urinaires nets — cela vaut la peine d’en parler à un gynécologue.", "pl": "Dwa razy z rzędu zaznaczono wyraźną suchość lub objawy ze strony pęcherza — warto omówić to z ginekologiem.", "it": "Due volte di seguito hai indicato secchezza o sintomi alla vescica evidenti: vale la pena parlarne con il ginecologo.", "he": "פעמיים ברציפות סימנת יובש או תסמינים בשלפוחית במידה מורגשת — כדאי לדבר על כך עם רופא/ת נשים.", "ja": "2回続けて、はっきりした乾燥や膀胱の症状を記録しました。婦人科で相談する価値があります。", "ko": "두 번 연속으로 뚜렷한 건조감이나 방광 증상을 표시했습니다 — 산부인과에서 상의해 볼 만합니다."},
    q_ug:{"ru": "Последние недели меня беспокоят сухость или мочевой пузырь — что можно с этим сделать?", "uk": "Останні тижні мене турбують сухість або сечовий міхур — що можна з цим зробити?", "en": "For the last few weeks I’ve been bothered by dryness or bladder symptoms — what can be done about it?", "es": "Las últimas semanas me molestan la sequedad o la vejiga: ¿qué se puede hacer?", "de": "Seit einigen Wochen machen mir Trockenheit oder die Blase zu schaffen — was kann man dagegen tun?", "pt": "Nas últimas semanas incomodam-me a secura ou a bexiga — o que se pode fazer?", "fr": "Depuis quelques semaines, la sécheresse ou la vessie me gênent — que peut-on faire ?", "pl": "Od kilku tygodni dokucza mi suchość lub pęcherz — co można z tym zrobić?", "it": "Nelle ultime settimane mi danno fastidio la secchezza o la vescica: cosa si può fare?", "he": "בשבועות האחרונים מטרידים אותי יובש או השלפוחית — מה אפשר לעשות?", "ja": "ここ数週間、乾燥や膀胱の症状が気になっています。どうすればよいでしょうか？", "ko": "최근 몇 주 동안 건조감이나 방광 증상이 신경 쓰입니다 — 어떻게 하면 좋을까요?"},
    open:{ru:'Открыть карточку',uk:'Відкрити картку',en:'Open the card',es:'Abrir la tarjeta',de:'Karte öffnen',pt:'Abrir o cartão',fr:'Ouvrir la fiche',pl:'Otwórz kartę',it:'Apri la scheda',he:'לפתוח את הכרטיס',ja:'カードを開く',ko:'카드 열기'},
    dismiss:{ru:'Уже была у врача',uk:'Уже була в лікаря',en:'I’ve already seen a doctor',es:'Ya he ido al médico',de:'Ich war schon beim Arzt',pt:'Já fui ao médico',fr:'J’ai déjà consulté',pl:'Byłam już u lekarza',it:'Sono già stata dal medico',he:'כבר הייתי אצל רופא',ja:'もう受診しました',ko:'이미 진료받았어요'},
    h_say:{ru:'Что сказать',uk:'Що сказати',en:'What to say',es:'Qué contar',de:'Was Sie sagen können',pt:'O que dizer',fr:'Quoi dire',pl:'Co powiedzieć',it:'Cosa dire',he:'מה לומר',ja:'伝えること',ko:'말할 내용'},
    h_data:{ru:'Мои данные · 4 недели',uk:'Мої дані · 4 тижні',en:'My data · 4 weeks',es:'Mis datos · 4 semanas',de:'Meine Daten · 4 Wochen',pt:'Meus dados · 4 semanas',fr:'Mes données · 4 semaines',pl:'Moje dane · 4 tygodnie',it:'I miei dati · 4 settimane',he:'הנתונים שלי · 4 שבועות',ja:'私のデータ・4週間',ko:'내 데이터 · 4주'},
    h_data_sub:{ru:'Среднее; рядом — изменение к 4 неделям до этого.',uk:'Середнє; поруч — зміна щодо 4 тижнів до цього.',en:'Averages; next to them, the change from the 4 weeks before.',es:'Medias; al lado, el cambio respecto a las 4 semanas anteriores.',de:'Durchschnitt; daneben die Veränderung zu den 4 Wochen davor.',pt:'Médias; ao lado, a mudança em relação às 4 semanas anteriores.',fr:'Moyennes ; à côté, l’écart avec les 4 semaines précédentes.',pl:'Średnie; obok — zmiana względem 4 wcześniejszych tygodni.',it:'Medie; accanto, la variazione rispetto alle 4 settimane prima.',he:'ממוצעים; לידם — השינוי לעומת 4 השבועות שלפני.',ja:'平均値。横はその前の4週間との差です。',ko:'평균값이며, 옆은 그 전 4주와 비교한 변화예요.'},
    h_labs:{ru:'Мои анализы',uk:'Мої аналізи',en:'My lab results',es:'Mis análisis',de:'Meine Laborwerte',pt:'Meus exames',fr:'Mes analyses',pl:'Moje badania',it:'I miei esami',he:'הבדיקות שלי',ja:'私の検査結果',ko:'내 검사 결과'},
    h_labs_sub:{ru:'Как вписаны в приложение; дата — день сдачи.',uk:'Як вписані в застосунок; дата — день здачі.',en:'As entered in the app; the date is when the test was taken.',es:'Tal como se anotaron en la app; la fecha es la del análisis.',de:'Wie in der App eingetragen; das Datum ist der Tag der Blutabnahme.',pt:'Como registrados no app; a data é a do exame.',fr:'Tels que saisis dans l’app ; la date est celle du prélèvement.',pl:'Tak jak wpisane w aplikacji; data — dzień pobrania.',it:'Come inseriti nell’app; la data è quella del prelievo.',he:'כפי שהוזנו באפליקציה; התאריך — יום הבדיקה.',ja:'アプリに入力した値です。日付は検査日です。',ko:'앱에 입력한 값이며, 날짜는 검사한 날이에요.'},
    // ── ADAM-L (мужчины 40+, 2026-11-06) ──
    q_m2:{ru:'Стоит ли мне проверить тестостерон — и в какое время его сдавать?',uk:'Чи варто мені перевірити тестостерон — і в який час його здавати?',en:'Should I have my testosterone checked — and at what time of day?',es:'¿Debería medirme la testosterona? ¿A qué hora conviene hacerse el análisis?',de:'Sollte ich meinen Testosteronwert bestimmen lassen — und zu welcher Tageszeit?',pt:'Devo verificar a testosterona — e a que horas fazer o exame?',fr:'Dois-je faire doser ma testostérone — et à quelle heure ?',pl:'Czy powinienem sprawdzić testosteron — i o jakiej porze go badać?',it:'Dovrei controllare il testosterone? E a che ora fare il prelievo?',he:'האם כדאי לי לבדוק טסטוסטרון — ובאיזו שעה ביום?',ja:'テストステロンを測ったほうがよいですか？検査は何時ごろがよいですか？',ko:'테스토스테론을 검사해 봐야 할까요? 하루 중 언제 검사하면 좋을까요?'},
    q_m4:{ru:'Если тестостерон окажется низким — какие есть варианты и их за и против в моём случае?',uk:'Якщо тестостерон виявиться низьким — які є варіанти та їхні за і проти в моєму випадку?',en:'If my testosterone turns out low, what are the options and their pros and cons in my case?',es:'Si la testosterona sale baja, ¿qué opciones hay y qué pros y contras tienen en mi caso?',de:'Falls der Testosteronwert niedrig ist: Welche Möglichkeiten gibt es, und was spricht in meinem Fall dafür und dagegen?',pt:'Se a testosterona estiver baixa, quais são as opções e os prós e contras no meu caso?',fr:'Si ma testostérone est basse, quelles sont les options et leurs pour et contre dans mon cas ?',pl:'Jeśli testosteron okaże się niski — jakie są możliwości i ich za i przeciw w moim przypadku?',it:'Se il testosterone risulta basso, quali opzioni ci sono e con quali pro e contro nel mio caso?',he:'אם הטסטוסטרון יתברר כנמוך — מה האפשרויות ומה היתרונות והחסרונות במקרה שלי?',ja:'テストステロンが低かった場合、どんな選択肢があり、私の場合の利点と欠点は？',ko:'테스토스테론이 낮게 나오면 어떤 방법이 있고, 제 경우 장단점은 무엇인가요?'},
    q_screen:{ru:'Какие проверки по возрасту мне стоит сделать сейчас — например: {x}?',uk:'Які перевірки за віком мені варто зробити зараз — наприклад: {x}?',en:'Which age-related check-ups should I have now — for example: {x}?',es:'¿Qué revisiones según mi edad debería hacerme ahora? Por ejemplo: {x}.',de:'Welche Vorsorgeuntersuchungen für mein Alter sollte ich jetzt machen — zum Beispiel: {x}?',pt:'Quais exames para a minha idade devo fazer agora — por exemplo: {x}?',fr:'Quels dépistages liés à mon âge devrais-je faire maintenant — par exemple : {x} ?',pl:'Jakie badania według wieku warto mi teraz zrobić — na przykład: {x}?',it:'Quali controlli per la mia età dovrei fare ora — per esempio: {x}?',he:'אילו בדיקות לפי גיל כדאי לי לעשות עכשיו — למשל: {x}?',ja:'今受けたほうがよい年齢に応じた検診はどれですか — たとえば：{x}',ko:'지금 나이에 맞게 받아야 할 검진은 무엇인가요 — 예를 들어: {x}?'},
    h_ask:{ru:'Спросите врача',uk:'Запитайте лікаря',en:'Ask your doctor',es:'Pregunta en la consulta',de:'Fragen Sie nach',pt:'Pergunte ao médico',fr:'Demandez au médecin',pl:'Zapytaj lekarza',it:'Chiedi al medico',he:'שאלו את הרופא/ה',ja:'医師への質問',ko:'의사에게 물어보세요'},
    h_take:{ru:'Возьмите с собой',uk:'Візьміть із собою',en:'Bring with you',es:'Lleva contigo',de:'Nehmen Sie mit',pt:'Leve com você',fr:'À apporter',pl:'Zabierz ze sobą',it:'Porta con te',he:'קחו איתכם',ja:'持っていくもの',ko:'챙겨 갈 것'},
    say_age:{ru:'Мне {a}.',uk:'Мені {a}.',en:'I’m {a}.',es:'Tengo {a} años.',de:'Ich bin {a}.',pt:'Tenho {a} anos.',fr:'J’ai {a} ans.',pl:'Mam {a} lat.',it:'Ho {a} anni.',he:'אני בת {a}.',ja:'{a}歳です。',ko:'{a}세예요.'},
    say_cmp:{ru:'Больше всего беспокоит: {x}.',uk:'Найбільше турбує: {x}.',en:'What bothers me most: {x}.',es:'Lo que más me preocupa: {x}.',de:'Am meisten belastet mich: {x}.',pt:'O que mais me incomoda: {x}.',fr:'Ce qui me gêne le plus : {x}.',pl:'Najbardziej niepokoi mnie: {x}.',it:'Ciò che mi disturba di più: {x}.',he:'מה שהכי מטריד אותי: {x}.',ja:'いちばん気になるのは{x}です。',ko:'가장 불편한 점: {x}.'},
    say_since:{ru:'Отмечаю это с {d}.',uk:'Помічаю це з {d}.',en:'I’ve noticed it since {d}.',es:'Lo noto desde el {d}.',de:'Ich bemerke das seit dem {d}.',pt:'Percebo isso desde {d}.',fr:'Je le remarque depuis le {d}.',pl:'Zauważam to od {d}.',it:'Lo noto dal {d}.',he:'אני שמה לב לזה מאז {d}.',ja:'{d}から気づいています。',ko:'{d}부터 느끼고 있어요.'},
    why_cycsig:{ru:'По отметкам цикла есть то, о чём стоит сказать врачу.',uk:'За позначками циклу є те, про що варто сказати лікарю.',en:'Your cycle marks show something worth telling a doctor.',es:'Tus marcas del ciclo muestran algo que conviene decirle al médico.',de:'Ihre Zykluseinträge zeigen etwas, das Sie der Ärztin oder dem Arzt sagen sollten.',pt:'As marcações do ciclo mostram algo que vale contar ao médico.',fr:'Vos repères de cycle montrent quelque chose à signaler au médecin.',pl:'Zapisy cyklu pokazują coś, o czym warto powiedzieć lekarzowi.',it:'I segni del ciclo mostrano qualcosa da dire al medico.',he:'בסימוני המחזור יש משהו שכדאי לספר עליו לרופא.',ja:'周期の記録に、医師に伝えたほうがよいことがあります。',ko:'주기 기록에 의사에게 알릴 만한 것이 있습니다.'},
    say_cyc_rng:{ru:'Цикл стал нерегулярным: от {a} до {b} дней.',uk:'Цикл став нерегулярним: від {a} до {b} днів.',en:'My cycle has become irregular: from {a} to {b} days.',es:'Mi ciclo se ha vuelto irregular: de {a} a {b} días.',de:'Mein Zyklus ist unregelmäßig geworden: {a} bis {b} Tage.',pt:'Meu ciclo ficou irregular: de {a} a {b} dias.',fr:'Mon cycle est devenu irrégulier : de {a} à {b} jours.',pl:'Cykl stał się nieregularny: od {a} do {b} dni.',it:'Il ciclo è diventato irregolare: da {a} a {b} giorni.',he:'המחזור שלי הפך ללא סדיר: בין {a} ל־{b} ימים.',ja:'周期が不規則になりました（{a}〜{b}日）。',ko:'주기가 불규칙해졌어요: {a}~{b}일.'},
    say_cyc:{ru:'Цикл стал нерегулярным.',uk:'Цикл став нерегулярним.',en:'My cycle has become irregular.',es:'Mi ciclo se ha vuelto irregular.',de:'Mein Zyklus ist unregelmäßig geworden.',pt:'Meu ciclo ficou irregular.',fr:'Mon cycle est devenu irrégulier.',pl:'Mój cykl stał się nieregularny.',it:'Il mio ciclo è diventato irregolare.',he:'המחזור שלי הפך ללא סדיר.',ja:'周期が不規則になりました。',ko:'주기가 불규칙해졌어요.'},
    say_nocyc_d:{ru:'Месячных больше нет, последние были {d}.',uk:'Місячних більше немає, останні були {d}.',en:'My periods have stopped; the last one was on {d}.',es:'Ya no tengo la regla; la última fue el {d}.',de:'Meine Periode ist ausgeblieben; die letzte war am {d}.',pt:'Minha menstruação parou; a última foi em {d}.',fr:'Je n’ai plus de règles ; les dernières remontent au {d}.',pl:'Nie mam już miesiączki; ostatnia była {d}.',it:'Non ho più il ciclo; l’ultimo è stato il {d}.',he:'אין לי יותר וסת; האחרונה הייתה ב־{d}.',ja:'月経はもうありません。最後は{d}でした。',ko:'생리가 끊겼어요. 마지막은 {d}이었어요.'},
    say_nocyc:{ru:'Месячных больше нет.',uk:'Місячних більше немає.',en:'My periods have stopped.',es:'Ya no tengo la regla.',de:'Meine Periode ist ausgeblieben.',pt:'Minha menstruação parou.',fr:'Je n’ai plus de règles.',pl:'Nie mam już miesiączki.',it:'Non ho più il ciclo.',he:'אין לי יותר וסת.',ja:'月経はもうありません。',ko:'생리가 끊겼어요.'},
    say_hf:{ru:'Приливы были в {n} из последних 28 дней.',uk:'Припливи були в {n} з останніх 28 днів.',en:'I’ve had hot flashes on {n} of the last 28 days.',es:'He tenido sofocos {n} de los últimos 28 días.',de:'Ich hatte an {n} der letzten 28 Tage Hitzewallungen.',pt:'Tive ondas de calor em {n} dos últimos 28 dias.',fr:'J’ai eu des bouffées de chaleur {n} jours sur les 28 derniers.',pl:'Uderzenia gorąca miałam w {n} z ostatnich 28 dni.',it:'Ho avuto vampate in {n} degli ultimi 28 giorni.',he:'היו לי גלי חום ב־{n} מתוך 28 הימים האחרונים.',ja:'直近28日のうち{n}日にホットフラッシュがありました。',ko:'최근 28일 중 {n}일 안면홍조가 있었어요.'},
    say_hf_f:{ru:'Обычно {f} за день.',uk:'Зазвичай {f} за день.',en:'Usually {f} a day.',es:'Normalmente {f} al día.',de:'Meist {f} am Tag.',pt:'Normalmente {f} por dia.',fr:'En général {f} par jour.',pl:'Zwykle {f} dziennie.',it:'Di solito {f} al giorno.',he:'בדרך כלל {f} ביום.',ja:'たいてい1日{f}回です。',ko:'보통 하루 {f}번이에요.'},
    say_sleep:{ru:'Сплю в среднем {h} — на {m} мин меньше, чем месяцем раньше.',uk:'Сплю в середньому {h} — на {m} хв менше, ніж місяцем раніше.',en:'I sleep {h} on average — {m} min less than a month earlier.',es:'Duermo de media {h}, {m} min menos que un mes antes.',de:'Ich schlafe im Schnitt {h} — {m} Min weniger als einen Monat davor.',pt:'Durmo em média {h} — {m} min a menos que um mês antes.',fr:'Je dors en moyenne {h}, soit {m} min de moins qu’un mois plus tôt.',pl:'Śpię średnio {h} — o {m} min krócej niż miesiąc wcześniej.',it:'Dormo in media {h}, {m} min in meno di un mese prima.',he:'אני ישנה בממוצע {h} — {m} דק׳ פחות מחודש קודם.',ja:'平均睡眠は{h}で、1か月前より{m}分短くなっています。',ko:'평균 {h} 자는데, 한 달 전보다 {m}분 줄었어요.'},
    d_sleep:{ru:'Сон',uk:'Сон',en:'Sleep',es:'Sueño',de:'Schlaf',pt:'Sono',fr:'Sommeil',pl:'Sen',it:'Sonno',he:'שינה',ja:'睡眠',ko:'수면'},
    d_rhr:{ru:'Пульс покоя',uk:'Пульс спокою',en:'Resting heart rate',es:'Pulso en reposo',de:'Ruhepuls',pt:'Frequência em repouso',fr:'Fréquence au repos',pl:'Tętno spoczynkowe',it:'Frequenza a riposo',he:'דופק במנוחה',ja:'安静時心拍数',ko:'안정 시 심박수'},
    d_hrv:{ru:'Вариабельность пульса',uk:'Варіабельність пульсу',en:'Heart rate variability',es:'Variabilidad cardiaca',de:'Herzfrequenzvariabilität',pt:'Variabilidade cardíaca',fr:'Variabilité cardiaque',pl:'Zmienność rytmu serca',it:'Variabilità cardiaca',he:'שונות קצב הלב',ja:'心拍変動',ko:'심박 변이도'},
    d_hf:{ru:'Дни с приливами',uk:'Дні з припливами',en:'Days with hot flashes',es:'Días con sofocos',de:'Tage mit Hitzewallungen',pt:'Dias com ondas de calor',fr:'Jours avec bouffées',pl:'Dni z uderzeniami gorąca',it:'Giorni con vampate',he:'ימים עם גלי חום',ja:'ホットフラッシュの日数',ko:'안면홍조가 있던 날'},
    d_bp:{ru:'Давление, среднее',uk:'Тиск, середній',en:'Blood pressure, average',es:'Presión, media',de:'Blutdruck, Schnitt',pt:'Pressão, média',fr:'Tension, moyenne',pl:'Ciśnienie, średnie',it:'Pressione, media',he:'לחץ דם, ממוצע',ja:'血圧（平均）',ko:'혈압(평균)'},
    u_h:{ru:'ч',uk:'год',en:'h',es:'h',de:'Std',pt:'h',fr:'h',pl:'godz.',it:'h',he:'ש׳',ja:'時間',ko:'시간'},
    u_min:{ru:'мин',uk:'хв',en:'min',es:'min',de:'Min',pt:'min',fr:'min',pl:'min',it:'min',he:'דק׳',ja:'分',ko:'분'},
    u_ms:{ru:'мс',uk:'мс',en:'ms',es:'ms',de:'ms',pt:'ms',fr:'ms',pl:'ms',it:'ms',he:'מ״ש',ja:'ms',ko:'ms'},
    lead_sp:{ru:'К кому идти — бесплатно подскажет специалист VIA·L. А что сказать на приёме и что спросить, мы уже собрали.',uk:'До кого йти — безкоштовно підкаже спеціаліст VIA·L. А що сказати на прийомі й що запитати, ми вже зібрали.',en:'A VIA·L specialist will tell you for free which doctor to see. We’ve already put together what to say and what to ask.',es:'Un especialista de VIA·L te dirá gratis a qué médico acudir. Ya hemos preparado qué contar en la consulta y qué preguntar.',de:'Zu welchem Arzt Sie gehen sollten, sagt Ihnen ein VIA·L-Spezialist kostenlos. Was Sie dort sagen und fragen können, haben wir schon zusammengestellt.',pt:'Um especialista VIA·L diz gratuitamente a que médico ir. O que dizer na consulta e o que perguntar, nós já reunimos.',fr:'Un spécialiste VIA·L vous dit gratuitement quel médecin consulter. Ce qu’il faut dire et demander, nous l’avons déjà préparé.',pl:'Do jakiego lekarza iść — bezpłatnie podpowie specjalista VIA·L. Co powiedzieć na wizycie i o co zapytać, już zebraliśmy.',it:'Da quale medico andare te lo dice gratis uno specialista VIA·L. Cosa dire alla visita e cosa chiedere l’abbiamo già preparato.',he:'לאיזה רופא לפנות — מומחה VIA·L יגיד לכם בחינם. מה לומר בביקור ומה לשאול — כבר אספנו.',ja:'どの医師にかかればよいかは、VIA·Lの専門家が無料でお伝えします。受診時に伝えることと質問は、すでにまとめました。',ko:'어느 진료과로 가면 좋을지 VIA·L 전문가가 무료로 알려 드려요. 진료 때 말할 내용과 질문은 이미 정리해 두었어요.'},
    sp_card:{ru:'Бесплатная консультация: к кому идти →',uk:'Безкоштовна консультація: до кого йти →',en:'Free consultation: which doctor to see →',es:'Consulta gratuita: a qué médico ir →',de:'Kostenlose Beratung: zu welchem Arzt →',pt:'Consulta gratuita: a que médico ir →',fr:'Consultation gratuite : quel médecin voir →',pl:'Bezpłatna konsultacja: do jakiego lekarza →',it:'Consulenza gratuita: da quale medico andare →',he:'ייעוץ חינם: לאיזה רופא לפנות ←',ja:'無料相談：どの医師にかかるか →',ko:'무료 상담: 어느 진료과로 갈지 →'},
    sp_who_t:{ru:'К кому идти — подскажет специалист VIA·L',uk:'До кого йти — підкаже спеціаліст VIA·L',en:'Which doctor to see — ask a VIA·L specialist',es:'A qué médico ir: te lo dice un especialista de VIA·L',de:'Zu welchem Arzt — fragen Sie einen VIA·L-Spezialisten',pt:'A que médico ir — um especialista VIA·L orienta',fr:'Quel médecin consulter — un spécialiste VIA·L vous oriente',pl:'Do jakiego lekarza — podpowie specjalista VIA·L',it:'Da quale medico andare — te lo dice uno specialista VIA·L',he:'לאיזה רופא לפנות — מומחה VIA·L יכוון',ja:'どの医師にかかるか — VIA·Lの専門家がご案内',ko:'어느 진료과로 갈지 — VIA·L 전문가가 안내해요'},
    sp_who_s:{ru:'Бесплатная консультация: специалист разберёт ваши данные и скажет, к какому врачу и с чем идти там, где вы живёте.',uk:'Безкоштовна консультація: спеціаліст розбере ваші дані й скаже, до якого лікаря і з чим іти там, де ви живете.',en:'A free consultation: the specialist will go through your data and tell you which doctor to see, and with what, where you live.',es:'Consulta gratuita: el especialista revisará tus datos y te dirá a qué médico ir y con qué, allí donde vives.',de:'Kostenlose Beratung: Der Spezialist geht Ihre Daten durch und sagt Ihnen, zu welchem Arzt Sie dort, wo Sie leben, mit welchem Anliegen gehen.',pt:'Consulta gratuita: o especialista analisa seus dados e diz a que médico ir, e com o quê, onde você mora.',fr:'Consultation gratuite : le spécialiste passe vos données en revue et vous dit quel médecin consulter, et pour quoi, là où vous vivez.',pl:'Bezpłatna konsultacja: specjalista przejrzy Twoje dane i powie, do jakiego lekarza i z czym iść tam, gdzie mieszkasz.',it:'Consulenza gratuita: lo specialista esamina i tuoi dati e ti dice da quale medico andare, e con cosa, dove vivi.',he:'ייעוץ חינם: המומחה יעבור על הנתונים שלכם ויגיד לאיזה רופא ועם מה לפנות במקום שבו אתם גרים.',ja:'無料相談：専門家があなたのデータを確認し、お住まいの地域でどの医師に何を相談すればよいかをお伝えします。',ko:'무료 상담: 전문가가 데이터를 살펴보고, 사시는 곳에서 어느 진료과에 무엇을 가지고 가면 좋을지 알려 드려요.'},
    sp_book:{ru:'Записаться бесплатно',uk:'Записатися безкоштовно',en:'Book for free',es:'Reservar gratis',de:'Kostenlos buchen',pt:'Agendar grátis',fr:'Réserver gratuitement',pl:'Zapisz się bezpłatnie',it:'Prenota gratis',he:'לקבוע בחינם',ja:'無料で予約する',ko:'무료로 예약하기'},
    sp_linked:{ru:'Спросите вашего специалиста VIA·L, к кому идти и с чем.',uk:'Запитайте свого спеціаліста VIA·L, до кого йти і з чим.',en:'Ask your VIA·L specialist which doctor to see and with what.',es:'Pregunta a tu especialista de VIA·L a qué médico ir y con qué.',de:'Fragen Sie Ihren VIA·L-Spezialisten, zu welchem Arzt Sie mit welchem Anliegen gehen sollten.',pt:'Pergunte ao seu especialista VIA·L a que médico ir e com o quê.',fr:'Demandez à votre spécialiste VIA·L quel médecin consulter et pour quoi.',pl:'Zapytaj swojego specjalistę VIA·L, do jakiego lekarza i z czym iść.',it:'Chiedi al tuo specialista VIA·L da quale medico andare e con cosa.',he:'שאלו את המומחה שלכם ב־VIA·L לאיזה רופא ועם מה לפנות.',ja:'担当のVIA·Lの専門家に、どの医師に何を相談すればよいか聞いてみてください。',ko:'담당 VIA·L 전문가에게 어느 진료과에 무엇을 가지고 갈지 물어보세요.'},
    sp_write:{ru:'Написать специалисту',uk:'Написати спеціалісту',en:'Message your specialist',es:'Escribir a tu especialista',de:'Spezialisten anschreiben',pt:'Escrever ao especialista',fr:'Écrire à votre spécialiste',pl:'Napisz do specjalisty',it:'Scrivi allo specialista',he:'לכתוב למומחה',ja:'専門家にメッセージ',ko:'전문가에게 메시지'},
    q1:{ru:'С чем могут быть связаны эти изменения?',uk:'З чим можуть бути пов’язані ці зміни?',en:'What could be behind these changes?',es:'¿Con qué pueden estar relacionados estos cambios?',de:'Womit können diese Veränderungen zusammenhängen?',pt:'Com o que essas mudanças podem estar relacionadas?',fr:'À quoi ces changements peuvent-ils être liés ?',pl:'Z czym mogą być związane te zmiany?',it:'A cosa possono essere legati questi cambiamenti?',he:'במה השינויים האלה יכולים להיות קשורים?',ja:'これらの変化は何と関係している可能性がありますか？',ko:'이런 변화는 무엇과 관련이 있을까요?'},
    q2:{ru:'Подходит ли мне гормональная терапия — какие за и против в моём случае?',uk:'Чи підходить мені гормональна терапія — які за і проти в моєму випадку?',en:'Is hormone therapy an option for me — what are the pros and cons in my case?',es:'¿La terapia hormonal es una opción para mí? ¿Qué pros y contras tiene en mi caso?',de:'Kommt eine Hormontherapie für mich infrage — was spricht in meinem Fall dafür und dagegen?',pt:'A terapia hormonal é uma opção para mim — quais os prós e contras no meu caso?',fr:'Le traitement hormonal est-il envisageable pour moi — quels sont les pour et les contre dans mon cas ?',pl:'Czy terapia hormonalna jest dla mnie — jakie są za i przeciw w moim przypadku?',it:'La terapia ormonale è un’opzione per me? Quali pro e contro nel mio caso?',he:'האם טיפול הורמונלי מתאים לי — מה היתרונות והחסרונות במקרה שלי?',ja:'ホルモン療法は私に合いますか？私の場合の利点と欠点は？',ko:'호르몬 치료가 저에게 맞을까요? 제 경우 장단점은 무엇인가요?'},
    q3:{ru:'Какие анализы мне стоит сдать?',uk:'Які аналізи мені варто здати?',en:'Which tests should I have?',es:'¿Qué análisis debería hacerme?',de:'Welche Untersuchungen sollte ich machen lassen?',pt:'Quais exames devo fazer?',fr:'Quels examens devrais-je faire ?',pl:'Jakie badania powinnam zrobić?',it:'Quali esami dovrei fare?',he:'אילו בדיקות כדאי לי לעשות?',ja:'どんな検査を受けるとよいですか？',ko:'어떤 검사를 받아야 할까요?'},
    q4:{ru:'Что может помочь, если гормональная терапия мне не подходит?',uk:'Що може допомогти, якщо гормональна терапія мені не підходить?',en:'What could help if hormone therapy isn’t right for me?',es:'¿Qué puede ayudarme si la terapia hormonal no es para mí?',de:'Was kann helfen, wenn eine Hormontherapie für mich nicht passt?',pt:'O que pode ajudar se a terapia hormonal não for adequada para mim?',fr:'Qu’est-ce qui peut aider si le traitement hormonal ne me convient pas ?',pl:'Co może pomóc, jeśli terapia hormonalna nie jest dla mnie?',it:'Cosa può aiutare se la terapia ormonale non fa per me?',he:'מה יכול לעזור אם טיפול הורמונלי לא מתאים לי?',ja:'ホルモン療法が合わない場合、何が役立ちますか？',ko:'호르몬 치료가 맞지 않으면 무엇이 도움이 될까요?'},
    q_bp:{ru:'Что мне делать с давлением?',uk:'Що мені робити з тиском?',en:'What should I do about my blood pressure?',es:'¿Qué debo hacer con mi presión?',de:'Was sollte ich wegen meines Blutdrucks tun?',pt:'O que devo fazer com a minha pressão?',fr:'Que dois-je faire pour ma tension ?',pl:'Co powinnam zrobić z ciśnieniem?',it:'Cosa devo fare per la pressione?',he:'מה עליי לעשות עם לחץ הדם?',ja:'血圧についてどうすればよいですか？',ko:'혈압은 어떻게 해야 할까요?'},
    take_meds:{ru:'Список лекарств и добавок:',uk:'Список ліків і добавок:',en:'Your list of medicines and supplements:',es:'La lista de medicamentos y suplementos:',de:'Ihre Liste der Medikamente und Nahrungsergänzungen:',pt:'A lista de remédios e suplementos:',fr:'La liste de vos médicaments et compléments :',pl:'Listę leków i suplementów:',it:'L’elenco di farmaci e integratori:',he:'רשימת התרופות והתוספים:',ja:'薬とサプリメントのリスト：',ko:'복용 중인 약과 영양제 목록:'},
    take_meds0:{ru:'Список лекарств и добавок, которые принимаете.',uk:'Список ліків і добавок, які приймаєте.',en:'A list of the medicines and supplements you take.',es:'La lista de medicamentos y suplementos que tomas.',de:'Eine Liste der Medikamente und Nahrungsergänzungen, die Sie nehmen.',pt:'A lista de remédios e suplementos que você toma.',fr:'La liste des médicaments et compléments que vous prenez.',pl:'Listę leków i suplementów, które przyjmujesz.',it:'L’elenco di farmaci e integratori che prendi.',he:'רשימה של התרופות והתוספים שאתם נוטלים.',ja:'服用中の薬とサプリメントのリスト。',ko:'복용 중인 약과 영양제 목록.'},
    take_cyc:{ru:'Даты начала последних месячных:',uk:'Дати початку останніх місячних:',en:'Start dates of your recent periods:',es:'Fechas de inicio de tus últimas reglas:',de:'Beginn Ihrer letzten Perioden:',pt:'Datas de início das últimas menstruações:',fr:'Dates de début de vos dernières règles :',pl:'Daty początku ostatnich miesiączek:',it:'Date di inizio degli ultimi cicli:',he:'תאריכי תחילת הווסתות האחרונות:',ja:'最近の月経開始日：',ko:'최근 생리 시작일:'},
    take_cyc0:{ru:'Даты последних месячных.',uk:'Дати останніх місячних.',en:'The dates of your recent periods.',es:'Las fechas de tus últimas reglas.',de:'Die Daten Ihrer letzten Perioden.',pt:'As datas das últimas menstruações.',fr:'Les dates de vos dernières règles.',pl:'Daty ostatnich miesiączek.',it:'Le date degli ultimi cicli.',he:'התאריכים של הווסתות האחרונות.',ja:'最近の月経の日付。',ko:'최근 생리 날짜.'},
    take_bp:{ru:'Свои записи давления — или тонометр.',uk:'Свої записи тиску — або тонометр.',en:'Your blood pressure log — or your monitor.',es:'Tus registros de presión, o el tensiómetro.',de:'Ihre Blutdruckwerte — oder das Messgerät.',pt:'Seus registros de pressão — ou o aparelho.',fr:'Vos relevés de tension, ou votre tensiomètre.',pl:'Swoje zapisy ciśnienia — albo ciśnieniomierz.',it:'I tuoi valori di pressione, o il misuratore.',he:'רישומי לחץ הדם שלכם — או את המכשיר.',ja:'血圧の記録、または血圧計。',ko:'혈압 기록이나 혈압계.'},
    show:{ru:'Показать врачу',uk:'Показати лікарю',en:'Show the doctor',es:'Enseñar en consulta',de:'Ärztin/Arzt zeigen',pt:'Mostrar ao médico',fr:'Montrer au médecin',pl:'Pokaż lekarzowi',it:'Mostra al medico',he:'להראות לרופא/ה',ja:'医師に見せる',ko:'의사에게 보여 주기'},
    show_off:{ru:'Обычный размер',uk:'Звичайний розмір',en:'Normal size',es:'Tamaño normal',de:'Normale Größe',pt:'Tamanho normal',fr:'Taille normale',pl:'Zwykły rozmiar',it:'Dimensione normale',he:'גודל רגיל',ja:'通常サイズ',ko:'기본 크기'},
    share:{ru:'Поделиться',uk:'Поділитися',en:'Share',es:'Compartir',de:'Teilen',pt:'Compartilhar',fr:'Partager',pl:'Udostępnij',it:'Condividi',he:'שיתוף',ja:'共有',ko:'공유'},
    copied:{ru:'Текст скопирован — вставьте его в сообщение или заметки.',uk:'Текст скопійовано — вставте його в повідомлення чи нотатки.',en:'Text copied — paste it into a message or your notes.',es:'Texto copiado: pégalo en un mensaje o en tus notas.',de:'Text kopiert — fügen Sie ihn in eine Nachricht oder Notiz ein.',pt:'Texto copiado — cole numa mensagem ou nas suas notas.',fr:'Texte copié — collez-le dans un message ou vos notes.',pl:'Tekst skopiowany — wklej go do wiadomości lub notatek.',it:'Testo copiato: incollalo in un messaggio o nelle note.',he:'הטקסט הועתק — הדביקו אותו בהודעה או בפתקים.',ja:'テキストをコピーしました。メッセージやメモに貼り付けてください。',ko:'텍스트를 복사했어요. 메시지나 메모에 붙여 넣으세요.'},
    note:{ru:'Это не диагноз — ваши данные и вопросы для разговора с врачом.',uk:'Це не діагноз — ваші дані й запитання для розмови з лікарем.',en:'This isn’t a diagnosis — it’s your data and questions for a conversation with your doctor.',es:'No es un diagnóstico: son tus datos y preguntas para hablar con tu médico.',de:'Das ist keine Diagnose — es sind Ihre Daten und Fragen für das Gespräch in der Praxis.',pt:'Isto não é um diagnóstico — são seus dados e perguntas para conversar com o médico.',fr:'Ce n’est pas un diagnostic : ce sont vos données et vos questions pour en parler avec votre médecin.',pl:'To nie diagnoza — to Twoje dane i pytania do rozmowy z lekarzem.',it:'Non è una diagnosi: sono i tuoi dati e le domande per parlarne con il medico.',he:'זו לא אבחנה — אלה הנתונים שלכם ושאלות לשיחה עם הרופא/ה.',ja:'これは診断ではありません。医師と話すためのあなたのデータと質問です。',ko:'진단이 아니에요. 의사와 이야기할 내 데이터와 질문이에요.'}
  };
  // Мужские формы там, где фраза от первого лица зависит от рода (ru/uk/pl/it/he); остальное общее.
  var MALE = {
    dismiss:{ru:'Уже был у врача',uk:'Уже був у лікаря',pl:'Byłem już u lekarza',it:'Sono già stato dal medico'},
    say_age:{he:'אני בן {a}.'},
    say_since:{he:'אני שם לב לזה מאז {d}.'},
    say_sleep:{he:'אני ישן בממוצע {h} — {m} דק׳ פחות מחודש קודם.'},
    q3:{pl:'Jakie badania powinienem zrobić?'},
    q_bp:{pl:'Co powinienem zrobić z ciśnieniem?'}
  };
  var QUO = { ru:['«','»'], uk:['«','»'], es:['«','»'], fr:['« ',' »'], pt:['“','”'], it:['«','»'], pl:['„','”'], de:['„','“'], en:['“','”'], he:['״','״'], ja:['「','」'], ko:['“','”'] };
  var HF_F = { low:'1–2', mid:'3–5', high:'6–10', veryhigh:'10+' };

  function lg() { return (typeof lang !== 'undefined' && lang) || 'en'; }
  var _male = false;   // ставит collect(): ADAM-L → мужские формы
  function T(k) { var m = _male && MALE[k] && MALE[k][lg()]; if (m) return m; var o = S[k]; return o ? (o[lg()] || o.en) : k; }
  function SP() { return lg() === 'ja' ? '' : ' '; }               // японский пишет фразы без пробелов
  function END() { return lg() === 'ja' ? '。' : '.'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]; }); }
  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function fmtDate(ymd) {
    try { var d = new Date(ymd + 'T12:00:00'); if (isNaN(d)) return ymd;
      var o = { day:'numeric', month:'long' }; if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';   // год — только если не текущий (ru «2026 г.» давал «г..» в конце фразы)
      return d.toLocaleDateString(lg() === 'uk' ? 'uk-UA' : lg(), o).replace(/\.$/, ''); } catch (e) { return ymd; }
  }
  function fmtH(h) { var m = Math.round(h * 60), hh = Math.floor(m / 60), mm = m % 60; return hh + ' ' + T('u_h') + ' ' + (mm < 10 ? '0' : '') + mm + ' ' + T('u_min'); }

  // ── что знаем о ней: всё с устройства, без сети ──
  function collect() {
    var P = J('vialp_profile', {}) || {};
    var male = P.gender === 'male' || (typeof getRadio === 'function' && getRadio('gender') === 'male');
    if (male && window.DV_SEX !== 'male') return null;   // VIA-L: мужчинам карточку не показываем (решение — только по ADAM-L)
    _male = male;
    var age = parseInt(P.age) || 0;
    if (age && age < (male ? 40 : 35)) return null;
    var arr = J('vialp_daily', []) || [], now = Date.now();
    var cur = arr.filter(function (r) { return r && r.ts && now - r.ts < 28 * DAY; });
    var prev = arr.filter(function (r) { return r && r.ts && now - r.ts >= 28 * DAY && now - r.ts < 56 * DAY; });
    var avg = function (list, k, min) { var v = list.map(function (r) { return r[k]; }).filter(function (x) { return x != null && x !== '' && !isNaN(x) && +x > 0; });
      return v.length >= (min || 5) ? v.reduce(function (a, b) { return a + (+b); }, 0) / v.length : null; };
    var hfDays = cur.filter(function (r) { return (r.hf_count && r.hf_count !== 'none') || r.hf_wake === 'yes'; }).length;   // «Да» на ночное пробуждение с прибора — тоже день с приливом (2026-11-12)
    var hfMode = (function () { var c = {}, best = null, n = 0; cur.forEach(function (r) { var x = r.hf_count; if (!x || x === 'none') return; c[x] = (c[x] || 0) + 1; if (c[x] > n) { n = c[x]; best = x; } }); return best; })();
    var bpS = avg(cur, 'bp_sys', 3), bpD = avg(cur, 'bp_dia', 3);
    // цикл: длины по журналу начал (последние 5 промежутков)
    var st = (J('vialp_cycle_starts', []) || []).filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); }).sort();
    var gaps = []; for (var i = 1; i < st.length; i++) { var g = Math.round((new Date(st[i]) - new Date(st[i - 1])) / DAY); if (g >= 15 && g <= 120) gaps.push(g); }
    gaps = gaps.slice(-5);
    var cs = (typeof getRadio === 'function' && getRadio('cycle_status')) || P.cycle_status || '';
    var spread = gaps.length >= 3 ? Math.max.apply(null, gaps) - Math.min.apply(null, gaps) : 0;
    var c = P.complaint || null, cItems = (c && Array.isArray(c.items)) ? c.items : [], KEYS = male ? CMP_KEYS_M : CMP_KEYS;
    var moodTs = 0;   // когда пришли ответы с сигналом о настроении (для «Уже была у врача»)
    var cDays = (c && /^\d{4}-\d{2}-\d{2}$/.test(c.since || '')) ? Math.floor((now - new Date(c.since + 'T00:00:00')) / DAY) : 0;
    return {
      P:P, age:age, cs:cs, gaps:gaps, starts:st,
      cItems:cItems, cSince:(c && c.since) || '', cRel:cItems.filter(function (k) { return KEYS.indexOf(k) >= 0; }),
      long:cDays >= 42 && cItems.some(function (k) { return KEYS.indexOf(k) >= 0; }),
      male:male,
      sig:(!male && window.vialCycles) ? (function () { try { return vialCycles.say(); } catch (e) { return []; } })() : [],   // сигналы цикла (cycles.js, 2026-12-14)
      hfDays:male ? 0 : hfDays, hfMode:hfMode,
      irr:!male && (cs === 'irregular' || spread >= 7),
      bp:(bpS != null && bpD != null && (bpS >= 140 || bpD >= 90)) ? Math.round(bpS) + '/' + Math.round(bpD) : '',
      bpAvg:(bpS != null && bpD != null) ? Math.round(bpS) + '/' + Math.round(bpD) : '',
      sleep:[avg(cur, 'sleepHours'), avg(prev, 'sleepHours')],
      rhr:[avg(cur, 'rhr'), avg(prev, 'rhr')],
      hrv:[avg(cur, 'hrv'), avg(prev, 'hrv')],
      // Настроение (2026-12-16): последние ответы PHQ-2 за 14 дней ≥ 3 (GAD-2 — поля gad_1/gad_2, когда появятся).
      mood:(function () {
        var since = now - 14 * DAY, last = function (x, y) {
          var a = arr.filter(function (r) { return r && (r.ts || 0) >= since && r[x] != null && r[x] !== '' && r[y] != null && r[y] !== ''; })
                     .sort(function (p, q) { return (q.ts || 0) - (p.ts || 0); });
          if (a.length && (+a[0][x]) + (+a[0][y]) >= 3) moodTs = Math.max(moodTs, a[0].ts || 0);
          return a.length ? (+a[0][x]) + (+a[0][y]) : 0; };
        return last('phq_int', 'phq_down') >= 3 || last('gad_1', 'gad_2') >= 3; })(),
      moodTs:moodTs,
      // Сухость или мочевой пузырь ≥ 2 («заметно/сильно») в ДВУХ последних ответах подряд (за 45 дней).
      // «Не хочу отвечать» (ug_skip) — не ответ: его не считаем ни за, ни против.
      ug:!male && ['dry', 'bladder'].some(function (k) {
        var a = arr.filter(function (r) { return r && (r.ts || 0) >= now - 45 * DAY && r.ug && typeof r.ug === 'object' && r.ug[k] != null; })
                   .sort(function (p, q) { return (q.ts || 0) - (p.ts || 0); });
        return a.length >= 2 && +a[0].ug[k] >= 2 && +a[1].ug[k] >= 2; })
    };
  }
  function reasons(d) {
    var r = [];
    if (d.long) r.push(T('why_long'));
    if (d.hfDays >= 8) r.push(T('why_hf').replace('{n}', d.hfDays));
    if (d.irr && d.cs !== 'absent') r.push(T('why_cyc'));
    if (d.sig && d.sig.length) r.push(T('why_cycsig'));
    if (d.bp) r.push(T('why_bp').replace('{v}', d.bp));
    if (d.mood) r.push(T('why_mood'));
    if (d.ug) r.push(T('why_ug'));
    return r;
  }
  function gynNeeded(d) { return d.ug || d.long || d.hfDays >= 8 || (d.irr && d.cs !== 'absent') || !!(d.sig && d.sig.length); }   // «есть повод к профильному» (у мужчин — к урологу)
  // ── куда идти (2026-11-07, слово владельца): в госсистеме любой страны к профильному врачу направляет семейный,
  // частно в любой стране можно сразу к любому специалисту. Поэтому всегда семейный врач + строка «частно — напрямую»;
  // таблиц стран нет (было по часовому поясу — снято).
  function hidden() { var t = +J(K_HIDE, 0) || 0; return t && Date.now() - t < HIDE_DAYS * DAY; }

  // ── «что сказать» от первого лица ──
  function sayLines(d) {
    var s = [];
    if (d.age) s.push(T('say_age').replace('{a}', d.age));
    if (d.cRel.length) {
      var lbl = d.cRel.map(function (k) { return typeof _cmpLbl === 'function' ? _cmpLbl(k) : k; });
      var x = lbl.join(', '); if (['ru','uk','en','es','pt','fr','it','pl'].indexOf(lg()) >= 0) x = x.toLowerCase();   // de — существительные с заглавной; he/ja/ko — регистра нет
      s.push(T('say_cmp').replace('{x}', x) + (d.cSince ? SP() + T('say_since').replace('{d}', fmtDate(d.cSince)) : ''));
    }
    if (d.male) {}
    else if (d.cs === 'absent') s.push(d.P.lastperiod ? T('say_nocyc_d').replace('{d}', fmtDate(d.P.lastperiod)) : T('say_nocyc'));
    else if (d.irr) s.push(d.gaps.length >= 3 ? T('say_cyc_rng').replace('{a}', Math.min.apply(null, d.gaps)).replace('{b}', Math.max.apply(null, d.gaps)) : T('say_cyc'));
    if (d.sig && d.sig.length) s = s.concat(d.sig);   // кровотечение после года без месячных / короткие циклы / обильные (cycles.js)
    if (d.hfDays) s.push(T('say_hf').replace('{n}', d.hfDays) + (HF_F[d.hfMode] ? SP() + T('say_hf_f').replace('{f}', HF_F[d.hfMode]) : ''));
    if (d.sleep[0] && d.sleep[1] && d.sleep[1] - d.sleep[0] >= 1 / 3) s.push(T('say_sleep').replace('{h}', fmtH(d.sleep[0])).replace('{m}', Math.round((d.sleep[1] - d.sleep[0]) * 60)));
    return s;
  }
  function dataRows(d) {
    var rows = [], sg = function (x) { return (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(x); };
    if (d.sleep[0]) rows.push([T('d_sleep'), fmtH(d.sleep[0]), d.sleep[1] ? sg(Math.round((d.sleep[0] - d.sleep[1]) * 60)) + ' ' + T('u_min') : '']);
    if (d.rhr[0]) rows.push([T('d_rhr'), String(Math.round(d.rhr[0])), d.rhr[1] ? sg(Math.round(d.rhr[0] - d.rhr[1])) : '']);
    if (d.hrv[0]) rows.push([T('d_hrv'), Math.round(d.hrv[0]) + ' ' + T('u_ms'), d.hrv[1] ? sg(Math.round((d.hrv[0] / d.hrv[1] - 1) * 100)) + '%' : '']);
    if (d.hfDays) rows.push([T('d_hf'), d.hfDays + ' / 28', '']);
    if (d.bpAvg) rows.push([T('d_bp'), d.bpAvg, '']);
    return rows;
  }
  // Анализы, вписанные в приложение (vialp_labs: {k:{v,u,raw,d}}) — как на бланке: число, единица, дата.
  function labRows() {
    var a = J('vialp_labs', {}) || {}, defs = (typeof LAB_DEFS !== 'undefined' && LAB_DEFS) || [], out = [];
    defs.forEach(function (df) { var x = a[df.k]; if (!x || x.raw == null || isNaN(x.raw)) return;
      out.push([ (df.n && (df.n[lg()] || df.n.en)) || df.k, String(x.raw).replace('.', (lg() === 'en' || lg() === 'ja' || lg() === 'ko' || lg() === 'he') ? '.' : ',') + ' ' + (x.u || df.c || ''), x.d ? fmtDate(x.d) : '' ]); });
    return out.slice(0, 25);
  }
  function questions(d) {
    var q = [];
    if (gynNeeded(d)) { if (d.male) q.push(T('q1'), T('q_m2'), T('q3'), T('q_m4')); else q.push(T('q1'), T('q2'), T('q3'), T('q4')); }
    else q.push(T('q3'));
    if (d.bp) q.push(T('q_bp'));
    if (d.mood) q.push(T('q_mood'));
    if (d.ug) q.push(T('q_ug'));
    try { var sd = window.vialScreen ? vialScreen.due() : []; if (sd.length) q.push(T('q_screen').replace('{x}', sd.join(', '))); } catch (e) {}   // «Проверки по возрасту» (screen.js, 2026-12-14)
    return q;
  }
  function takeLines(d) {
    var t = [], meds = [];
    try { if (typeof _ikActiveOn === 'function') meds = _ikActiveOn().map(function (it) { return String((typeof _ikName === 'function' ? _ikName(it) : it.name) || '').trim(); }).filter(Boolean); } catch (e) {}
    meds = meds.filter(function (m, i) { return meds.indexOf(m) === i; }).slice(0, 15);
    t.push(meds.length ? T('take_meds') + ' ' + meds.join(lg() === 'ja' ? '、' : ', ') + END() : T('take_meds0'));
    if (!d.male && d.cs !== 'absent') t.push(d.starts.length ? T('take_cyc') + ' ' + d.starts.slice(-4).map(fmtDate).join(lg() === 'ja' ? '、' : '; ') + END() : T('take_cyc0'));
    if (d.bp) t.push(T('take_bp'));
    return t;
  }

  // ── стиль: золотой акцент; сплошная золотая кнопка — только здесь (решение владельца 2026-11-06) ──
  function css() {
    if (document.getElementById('dv-css')) return;
    var s = document.createElement('style'); s.id = 'dv-css';
    s.textContent =
      '#rd-doctor{margin:0 0 14px;border:1.5px solid var(--gold-lt);box-shadow:0 0 0 4px rgba(238,175,84,.08),0 0 40px rgba(238,175,84,.18),0 12px 40px rgba(0,0,0,.5);}'
    + '#rd-doctor::before{content:"";position:absolute;top:-60px;left:-60px;width:280px;height:280px;border-radius:50%;pointer-events:none;filter:blur(55px);opacity:.32;background:radial-gradient(circle,#e2b95a,transparent 70%);}'
    + '#rd-doctor>*{position:relative;}'
    + '.dv-badge{display:inline-flex;align-items:center;gap:6px;font-size:var(--fs-cap);font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#F3C066;background:linear-gradient(180deg,rgba(238,175,84,.14),rgba(200,140,52,.06));border:1px solid rgba(238,175,84,.5);padding:7px 14px;border-radius:50px;margin-bottom:12px;}'
    + '.dv-title{font-family:"Playfair Display",serif;font-weight:400;font-size:var(--fs-hero);color:var(--t1);line-height:1.2;margin:0 0 10px;}'
    + '.dv-lead{font-size:var(--fs-body);line-height:1.55;color:var(--t2);margin:0;}'
    + '.dv-solid{display:block;width:100%;margin-top:16px;padding:15px 18px;border:none;border-radius:14px;cursor:pointer;font-family:var(--font-ui);font-size:var(--fs-cap);font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#10131A;background:linear-gradient(180deg,#EEAF54,#C68C34);box-shadow:0 8px 24px rgba(198,140,52,.35);}'
    + '.dv-solid:active{transform:scale(.98);}'
    + '.dv-ghost{display:block;width:100%;margin-top:8px;padding:10px;background:none;border:none;cursor:pointer;font-family:var(--font-ui);font-size:var(--fs-cap);color:var(--t3);text-decoration:underline;text-underline-offset:3px;}'
    + '.dv-who{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:rgba(238,175,84,.08);border:1px solid rgba(238,175,84,.3);margin:4px 0 8px;}'
    + '.dv-who b{font-size:var(--fs-title);color:var(--t1);font-weight:500;display:block;}'
    + '.dv-ico{width:38px;height:38px;border-radius:50%;border:1px solid var(--gold-lt);display:flex;align-items:center;justify-content:center;color:var(--gold-lt);font-size:20px;flex:none;}'
    + '.dv-small{font-size:var(--fs-cap);color:var(--t3);line-height:1.45;}'
    + '.dv-ghost.dv-spec{color:var(--gold-lt);text-decoration:none;font-size:var(--fs-body);margin-top:10px;}'
    + '.dv-sec{margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08);}'
    + '.dv-h{font-family:"Playfair Display",serif;font-size:var(--fs-title);color:var(--gold-lt);margin:0 0 8px;}'
    + '.dv-quote{border-left:2px solid var(--gold-lt);padding:2px 0 2px 12px;font-style:italic;font-size:var(--fs-body);line-height:1.6;color:var(--t1);}'
    + '.dv-tbl{width:100%;border-collapse:collapse;font-size:var(--fs-body);}'
    + '.dv-tbl td{padding:7px 0;border-bottom:1px solid rgba(255,255,255,.07);vertical-align:top;}'
    + '.dv-tbl td:nth-child(2){text-align:right;color:var(--t1);white-space:nowrap;padding-left:8px;}'
    + '.dv-tbl td:nth-child(3){text-align:right;color:var(--gold-lt);font-size:var(--fs-cap);white-space:nowrap;padding-left:8px;width:1%;}'
    + '.dv-ol{padding-left:20px;margin:0;font-size:var(--fs-body);line-height:1.5;color:var(--t1);}.dv-ol li{margin-bottom:6px;}'
    + '.dv-row{display:flex;gap:10px;margin-top:18px;}.dv-row .dv-solid{margin-top:0;flex:1;}'
    + '.dv-out{flex:1;padding:15px 14px;border-radius:14px;cursor:pointer;font-family:var(--font-ui);font-size:var(--fs-cap);letter-spacing:.12em;text-transform:uppercase;color:var(--gold-lt);background:#1E2335;border:1px solid rgba(238,175,84,.55);}'
    + '#dv-sheet.dv-big .dv-quote,#dv-sheet.dv-big .dv-ol,#dv-sheet.dv-big .dv-tbl{font-size:21px;line-height:1.55;}'
    + '#dv-sheet.dv-big .dv-h{font-size:22px;}';
    document.head.appendChild(s);
  }

  // ── специалист VIA·L (2026-11-07, слово владельца: «с менопаузой и андропаузой в первую очередь занимается специалист
  // в приложении», дальше — гинеколог/эндокринолог из каталога). Знакомство бесплатное, расчёт — мимо приложения.
  // Есть связка → «написать специалисту»; нет → каталог, нужные специальности первыми.
  function specLinked() { try { var l = JSON.parse(localStorage.getItem('vial_spec_link') || 'null'); return !!(l && l.code && !l.closed); } catch (e) { return false; } }
  function goSpec(male) {
    try { if (typeof closeCircModal === 'function') closeCircModal(); } catch (e) {}
    if (typeof window.vialGoSpec !== 'function') return;
    if (specLinked()) vialGoSpec({ chat: 1 });
    else vialGoSpec({ catalog: 1, prefer: male ? ['multidisciplinary', 'nutritionist', 'endocrinologist', 'urologist', 'andrologist'] : ['multidisciplinary', 'nutritionist', 'gynecologist', 'endocrinologist'] });
  }
  function cardHTML(d) {
    var r = reasons(d);
    return '<div class="dv-badge">✦ ' + esc(T('badge')) + '</div>'
      + '<h2 class="dv-title">' + esc(T('title')) + '</h2>'
      + '<p class="dv-lead">' + esc(r.join(SP()) + SP() + T('lead_sp')) + '</p>'
      + '<button type="button" class="dv-solid" onclick="vialDoctor.open()">' + esc(T('open')) + '</button>'
      + ('<button type="button" class="dv-ghost dv-spec" onclick="vialDoctor.spec()">' + esc(specLinked() ? T('sp_write') + (lg() === 'he' ? '\u00a0←' : '\u00a0→') : T('sp_card')) + '</button>')
      + '<button type="button" class="dv-ghost" onclick="vialDoctor.hide()">' + esc(T('dismiss')) + '</button>';
  }
  function sheetHTML(d) {
    // «К кому идти» больше не пишет приложение (слово владельца 2026-11-07): это вопрос бесплатной консультации
    // специалиста VIA·L — и вход в воронку. Есть связка — «спросите вашего специалиста» + переписка.
    var lk = specLinked(), h = '<div id="dv-sheet">';
    h += '<div class="dv-who"><div class="dv-ico"><i class="ph ph-chat-circle-text"></i></div><div><b>' + esc(T(lk ? 'sp_write' : 'sp_who_t')) + '</b>'
      + '<div class="dv-small">' + esc(T(lk ? 'sp_linked' : 'sp_who_s')) + '</div></div></div>';
    h += '<button type="button" class="dv-solid" style="margin:2px 0 4px;" onclick="vialDoctor.spec()">' + esc(T(lk ? 'sp_write' : 'sp_book')) + (lg() === 'he' ? '\u00a0←' : '\u00a0→') + '</button>';
    var say = sayLines(d), q = QUO[lg()] || QUO.en;
    if (say.length) h += '<div class="dv-sec"><div class="dv-h">' + esc(T('h_say')) + '</div><div class="dv-quote">' + esc(q[0] + say.join(SP()) + q[1]) + '</div></div>';
    var rows = dataRows(d);
    if (rows.length) h += '<div class="dv-sec"><div class="dv-h">' + esc(T('h_data')) + '</div><table class="dv-tbl">'
      + rows.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td>' + esc(x[2]) + '</td></tr>'; }).join('')
      + '</table><div class="dv-small" style="margin-top:6px;">' + esc(T('h_data_sub')) + '</div></div>';
    var labs = labRows();
    if (labs.length) h += '<div class="dv-sec"><div class="dv-h">' + esc(T('h_labs')) + '</div><table class="dv-tbl">'
      + labs.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td>' + esc(x[2]) + '</td></tr>'; }).join('')
      + '</table><div class="dv-small" style="margin-top:6px;">' + esc(T('h_labs_sub')) + '</div></div>';
    // «Моя терапия» (therapy.js, только VIA-L): МГТ с какого числа, что принимает, до/после, что замечает.
    var th = thLines();
    if (th.length) h += '<div class="dv-sec"><div class="dv-h">🌸 ' + esc(window.vialTherapy.title()) + '</div><ul class="dv-ol" style="list-style:disc;">'
      + th.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="dv-sec"><div class="dv-h">' + esc(T('h_ask')) + '</div><ol class="dv-ol">'
      + questions(d).map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol></div>';
    h += '<div class="dv-sec"><div class="dv-h">' + esc(T('h_take')) + '</div><ul class="dv-ol" style="list-style:disc;">'
      + takeLines(d).map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="dv-row"><button type="button" class="dv-solid" id="dv-showbtn" onclick="vialDoctor.big()">' + esc(T('show')) + '</button>'
      + '<button type="button" class="dv-out" onclick="vialDoctor.share()">' + esc(T('share')) + '</button></div>';
    h += '<div class="dv-small" style="text-align:center;margin-top:12px;">' + esc(T('note')) + '</div></div>';
    return h;
  }
  function thLines() { try { return (window.vialTherapy && vialTherapy.relevant()) ? vialTherapy.docLines() : []; } catch (e) { return []; } }
  function plainText(d) {
    var out = [T('title')];
    var say = sayLines(d); if (say.length) out.push('', T('h_say') + ':', say.join(SP()));
    var rows = dataRows(d); if (rows.length) { out.push('', T('h_data') + ':'); rows.forEach(function (x) { out.push('• ' + x[0] + ': ' + x[1] + (x[2] ? ' (' + x[2] + ')' : '')); }); }
    var labs = labRows(); if (labs.length) { out.push('', T('h_labs') + ':'); labs.forEach(function (x) { out.push('• ' + x[0] + ': ' + x[1] + (x[2] ? ' (' + x[2] + ')' : '')); }); }
    var th = thLines(); if (th.length) { out.push('', window.vialTherapy.title() + ':'); th.forEach(function (x) { out.push('• ' + x); }); }
    out.push('', T('h_ask') + ':'); questions(d).forEach(function (q, i) { out.push((i + 1) + '. ' + q); });
    out.push('', T('h_take') + ':'); takeLines(d).forEach(function (q) { out.push('• ' + q); });
    out.push('', T('note'));
    return out.join('\n');
  }

  window.vialDoctor = {
    // Есть ли сейчас повод к врачу (без учёта «Уже была у врача»): страница по нему включает предложение
    // разбора со специалистом ПОД разбором дня (_reviewReason). В саму карточку продажу не ставим —
    // медицинский вывод не должен заканчиваться покупкой (правило ревью, см. _reviewReason).
    spec: function () { var d = collect(); goSpec(!!(d && d.male)); },
    active: function () { try { var d = collect(); return !!(d && reasons(d).length); } catch (e) { return false; } },
    // activeKey — день на экране: карточка только на сегодняшнем, не в истории
    render: function (activeKey) {
      var rd = document.querySelector('#stepResult > .rd'); if (!rd) return;
      var box = document.getElementById('rd-doctor');
      var today = (typeof _dayKey === 'function') ? _dayKey() : '';
      var d = (!activeKey || activeKey === today) ? collect() : null;
      // «Уже была у врача» прячет карточку на 90 дней — но свежий сигнал о настроении (ответы НОВЕЕ нажатия)
      // карточку возвращает: визит мог быть по другому поводу. Остальные причины молчат до конца срока. 2026-12-16
      if (d && hidden()) { if (d.mood && d.moodTs > (+J(K_HIDE, 0) || 0)) { d.long = false; d.hfDays = 0; d.irr = false; d.sig = []; d.bp = ''; d.ug = false; } else d = null; }
      if (!d || !reasons(d).length) { if (box) { box.style.display = 'none'; box.innerHTML = ''; } return; }
      css();
      if (!box) {
        box = document.createElement('div'); box.id = 'rd-doctor'; box.className = 'rd-card';
        var s1 = document.getElementById('rdStep1'); rd.insertBefore(box, s1 || rd.firstChild);
      }
      box.innerHTML = cardHTML(d); box.style.display = 'block';
    },
    open: function () {
      var d = collect(); if (!d) return; css();
      if (typeof openSheet === 'function') openSheet('<i class="ph ph-stethoscope"></i>', T('title'), sheetHTML(d));
    },
    big: function () {
      var s = document.getElementById('dv-sheet'), b = document.getElementById('dv-showbtn'); if (!s) return;
      var on = s.classList.toggle('dv-big'); if (b) b.textContent = T(on ? 'show_off' : 'show');
    },
    share: async function () {
      var d = collect(); if (!d) return; var text = plainText(d);
      try { if (navigator.share) { await navigator.share({ text:text }); return; } } catch (e) { return; }
      try { await navigator.clipboard.writeText(text); alert(T('copied')); } catch (e) { prompt('', text); }
    },
    hide: function () {
      try { localStorage.setItem(K_HIDE, JSON.stringify(Date.now())); } catch (e) {}
      var box = document.getElementById('rd-doctor'); if (box) { box.style.display = 'none'; box.innerHTML = ''; }
    }
  };
})();
