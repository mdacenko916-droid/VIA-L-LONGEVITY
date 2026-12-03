/* VIA·L — «Моя терапия» (МГТ), 2026-12-03, слово владельца: «помогаем ли мы женщине в просчёте и слежении».
   «Мои приёмы» напоминают выпить таблетку; здесь — помогает ли терапия:
     • дата начала → сравнение «до / сейчас» по ЕЁ ЖЕ данным (vialp_daily): приливы, сон, энергия, ВСР, пульс;
       первое сравнение — через 4 недели, затем 8 и 12 (на приливы МГТ обычно действует в первые недели,
       полный эффект оценивают к 3 месяцам);
     • дневник того, что замечает на терапии (выделения, грудь, отёки, голова, настроение, тошнота);
     • контрольный визит: по умолчанию через 3 месяца от начала, затем раз в год (NICE NG23 «Menopause»);
       кровянистые выделения после первых 3 месяцев — сказать врачу сразу, не ждать визита (там же);
     • листок для врача: «Поделиться» + блок в «Подготовке к визиту» (doctor-visit.js).
   Ничего не назначаем, доз и препаратов не советуем — только её цифры и вопрос к врачу.
   Хранение: localStorage vialp_therapy = {start, visit, fx:{'ГГГГ-ММ-ДД':['bleed',…]}, seen:{}} — только на устройстве.
   Только VIA-L (женщины): ADAM-L этот файл не грузит. Пользуется глобальными L, _esc, openSheet, renderCard. */
(function () {
  var K = 'vialp_therapy', DAY = 86400000;
  var TX = {
    title: { ru: 'Моя терапия', uk: 'Моя терапія', en: 'My therapy', es: 'Mi terapia', de: 'Meine Therapie', pt: 'A minha terapia', fr: 'Ma thérapie', pl: 'Moja terapia', it: 'La mia terapia', he: 'הטיפול שלי', ja: 'わたしの治療', ko: '나의 치료' },
    intro: { ru: 'Если вы на гормональной терапии (МГТ), укажите дату начала — приложение само покажет, что изменилось через 4, 8 и 12 недель, по вашим же данным. Препарат и дозу выбирает только врач.', uk: 'Якщо ви на гормональній терапії (МГТ), вкажіть дату початку — застосунок сам покаже, що змінилося через 4, 8 і 12 тижнів, за вашими ж даними. Препарат і дозу обирає лише лікар.', en: 'If you are on hormone therapy (MHT), add the start date — the app will show what changed after 4, 8 and 12 weeks, using your own data. Only your doctor chooses the medicine and dose.', es: 'Si sigues terapia hormonal (THM), indica la fecha de inicio: la app te mostrará qué cambió a las 4, 8 y 12 semanas con tus propios datos. El fármaco y la dosis los decide solo tu médico.', de: 'Wenn du eine Hormontherapie (MHT) machst, trag das Startdatum ein — die App zeigt nach 4, 8 und 12 Wochen, was sich verändert hat, mit deinen eigenen Daten. Präparat und Dosis bestimmt nur deine Ärztin oder dein Arzt.', pt: 'Se faz terapia hormonal (TH), indique a data de início — a app mostra o que mudou às 4, 8 e 12 semanas, com os seus próprios dados. O medicamento e a dose são decididos só pelo médico.', fr: 'Si vous suivez un traitement hormonal (THM), indiquez la date de début : l’app montrera ce qui a changé à 4, 8 et 12 semaines, avec vos propres données. Seul votre médecin choisit le médicament et la dose.', pl: 'Jeśli stosujesz terapię hormonalną (MHT), podaj datę rozpoczęcia — aplikacja pokaże, co się zmieniło po 4, 8 i 12 tygodniach, na Twoich własnych danych. Lek i dawkę wybiera tylko lekarz.', it: 'Se segui una terapia ormonale (TOS), indica la data di inizio: l’app mostrerà cosa è cambiato dopo 4, 8 e 12 settimane, con i tuoi dati. Farmaco e dose li sceglie solo il medico.', he: 'אם את בטיפול הורמונלי (MHT), הזיני את תאריך ההתחלה — האפליקציה תראה מה השתנה אחרי 4, 8 ו־12 שבועות, לפי הנתונים שלך. את התרופה והמינון בוחר רק הרופא.', ja: 'ホルモン療法（MHT）中なら開始日を入力してください。4・8・12週後に何が変わったかを、あなた自身のデータで表示します。薬と量を決めるのは医師だけです。', ko: '호르몬 요법(MHT) 중이라면 시작일을 입력하세요. 4·8·12주 후 무엇이 달라졌는지 내 데이터로 보여 드립니다. 약과 용량은 의사만 정합니다.' },
    start: { ru: 'Начало терапии', uk: 'Початок терапії', en: 'Therapy start', es: 'Inicio de la terapia', de: 'Therapiebeginn', pt: 'Início da terapia', fr: 'Début du traitement', pl: 'Początek terapii', it: 'Inizio della terapia', he: 'תחילת הטיפול', ja: '治療開始日', ko: '치료 시작일' },
    visit: { ru: 'Контрольный визит к врачу', uk: 'Контрольний візит до лікаря', en: 'Follow-up visit', es: 'Visita de control', de: 'Kontrolltermin', pt: 'Consulta de controlo', fr: 'Visite de contrôle', pl: 'Wizyta kontrolna', it: 'Visita di controllo', he: 'ביקור מעקב אצל הרופא', ja: '経過確認の受診', ko: '추적 진료' },
    visit_hint: { ru: 'Обычно — через 3 месяца после начала, затем раз в год.', uk: 'Зазвичай — через 3 місяці після початку, потім раз на рік.', en: 'Usually 3 months after starting, then once a year.', es: 'Normalmente a los 3 meses de empezar y luego una vez al año.', de: 'Meist 3 Monate nach Beginn, danach einmal im Jahr.', pt: 'Normalmente 3 meses após o início e depois uma vez por ano.', fr: 'En général 3 mois après le début, puis une fois par an.', pl: 'Zwykle 3 miesiące po rozpoczęciu, potem raz w roku.', it: 'Di solito 3 mesi dopo l’inizio, poi una volta all’anno.', he: 'בדרך כלל 3 חודשים אחרי ההתחלה, ואחר כך פעם בשנה.', ja: '通常は開始3か月後、その後は年1回です。', ko: '보통 시작 3개월 후, 이후 1년에 한 번입니다.' },
    visit_past: { ru: 'Визит прошёл — поставьте дату следующего (обычно через год).', uk: 'Візит минув — поставте дату наступного (зазвичай через рік).', en: 'That visit has passed — set the next one (usually in a year).', es: 'Esa visita ya pasó: pon la fecha de la siguiente (normalmente en un año).', de: 'Der Termin ist vorbei — trag den nächsten ein (meist in einem Jahr).', pt: 'A consulta já passou — marque a próxima (normalmente daqui a um ano).', fr: 'Cette visite est passée — indiquez la suivante (en général dans un an).', pl: 'Wizyta minęła — ustaw datę następnej (zwykle za rok).', it: 'La visita è passata: imposta la prossima (di solito tra un anno).', he: 'הביקור עבר — קבעי את הבא (בדרך כלל בעוד שנה).', ja: '受診日が過ぎました。次回の日付を入れてください（通常1年後）。', ko: '진료일이 지났어요. 다음 날짜를 정하세요(보통 1년 후).' },
    week: { ru: 'Неделя терапии: {n}', uk: 'Тиждень терапії: {n}', en: 'Therapy week {n}', es: 'Semana de terapia: {n}', de: 'Therapiewoche {n}', pt: 'Semana de terapia: {n}', fr: 'Semaine de traitement : {n}', pl: 'Tydzień terapii: {n}', it: 'Settimana di terapia: {n}', he: 'שבוע טיפול: {n}', ja: '治療{n}週目', ko: '치료 {n}주차' },
    wait: { ru: 'Первое сравнение «до и сейчас» — {d}, через 4 недели терапии.', uk: 'Перше порівняння «до і зараз» — {d}, через 4 тижні терапії.', en: 'Your first “before and now” comparison: {d}, after 4 weeks of therapy.', es: 'Primera comparación «antes y ahora»: {d}, tras 4 semanas de terapia.', de: 'Erster Vergleich „vorher und jetzt“: {d}, nach 4 Wochen Therapie.', pt: 'Primeira comparação «antes e agora»: {d}, após 4 semanas de terapia.', fr: 'Première comparaison « avant et maintenant » : {d}, après 4 semaines de traitement.', pl: 'Pierwsze porównanie „przed i teraz”: {d}, po 4 tygodniach terapii.', it: 'Primo confronto «prima e ora»: {d}, dopo 4 settimane di terapia.', he: 'ההשוואה הראשונה «לפני ועכשיו»: {d}, אחרי 4 שבועות טיפול.', ja: '最初の「開始前と今」の比較：{d}（治療4週後）', ko: '첫 «이전과 지금» 비교: {d}, 치료 4주 후' },
    nobase: { ru: 'Для сравнения нужны хотя бы 5 дней записей за 4 недели до начала и за последние 2 недели. Пока данных мало — проходите день, и цифры появятся.', uk: 'Для порівняння потрібні хоча б 5 днів записів за 4 тижні до початку і за останні 2 тижні. Поки даних мало — проходьте день, і цифри з’являться.', en: 'The comparison needs at least 5 days of entries in the 4 weeks before starting and in the last 2 weeks. Keep doing your daily check-in and the numbers will appear.', es: 'Para comparar hacen falta al menos 5 días de registros en las 4 semanas previas y en las últimas 2. Sigue con tu registro diario y aparecerán.', de: 'Für den Vergleich braucht es mindestens 5 Tage Einträge in den 4 Wochen vor Beginn und in den letzten 2 Wochen. Mach weiter deinen Tagescheck, dann erscheinen die Zahlen.', pt: 'A comparação precisa de pelo menos 5 dias de registos nas 4 semanas antes do início e nas últimas 2. Continue o registo diário e os números aparecem.', fr: 'Il faut au moins 5 jours de saisie dans les 4 semaines avant le début et dans les 2 dernières. Continuez le bilan du jour et les chiffres apparaîtront.', pl: 'Do porównania potrzeba co najmniej 5 dni wpisów w 4 tygodniach przed rozpoczęciem i w ostatnich 2. Rób codzienny wpis, a liczby się pojawią.', it: 'Servono almeno 5 giorni di registrazioni nelle 4 settimane prima dell’inizio e nelle ultime 2. Continua il check-in quotidiano e i numeri compariranno.', he: 'להשוואה צריך לפחות 5 ימי רישום ב־4 השבועות שלפני ההתחלה ובשבועיים האחרונים. המשיכי ברישום היומי והמספרים יופיעו.', ja: '比較には、開始前4週間と直近2週間にそれぞれ5日以上の記録が必要です。毎日の記録を続けると数字が出ます。', ko: '비교하려면 시작 전 4주와 최근 2주에 각각 최소 5일의 기록이 필요해요. 매일 기록을 이어가면 숫자가 나타납니다.' },
    cmp_h: { ru: 'До и сейчас', uk: 'До і зараз', en: 'Before and now', es: 'Antes y ahora', de: 'Vorher und jetzt', pt: 'Antes e agora', fr: 'Avant et maintenant', pl: 'Przed i teraz', it: 'Prima e ora', he: 'לפני ועכשיו', ja: '開始前と今', ko: '이전과 지금' },
    c_before: { ru: '4 нед. до начала', uk: '4 тиж. до початку', en: '4 wk before', es: '4 sem. antes', de: '4 Wo. davor', pt: '4 sem. antes', fr: '4 sem. avant', pl: '4 tyg. przed', it: '4 sett. prima', he: '4 שב׳ לפני', ja: '開始前4週', ko: '시작 전 4주' },
    c_now: { ru: 'последние 2 нед.', uk: 'останні 2 тиж.', en: 'last 2 wk', es: 'últimas 2 sem.', de: 'letzte 2 Wo.', pt: 'últimas 2 sem.', fr: '2 dern. sem.', pl: 'ostatnie 2 tyg.', it: 'ultime 2 sett.', he: 'שבועיים אחרונים', ja: '直近2週', ko: '최근 2주' },
    m_hf: { ru: 'Приливы в день (≈)', uk: 'Припливи на день (≈)', en: 'Hot flashes a day (≈)', es: 'Sofocos al día (≈)', de: 'Hitzewallungen pro Tag (≈)', pt: 'Ondas de calor por dia (≈)', fr: 'Bouffées par jour (≈)', pl: 'Uderzenia gorąca dziennie (≈)', it: 'Vampate al giorno (≈)', he: 'גלי חום ביום (≈)', ja: '1日のホットフラッシュ（≈）', ko: '하루 안면홍조(≈)' },
    m_hfd: { ru: 'Дни с приливами', uk: 'Дні з припливами', en: 'Days with hot flashes', es: 'Días con sofocos', de: 'Tage mit Hitzewallungen', pt: 'Dias com ondas de calor', fr: 'Jours avec bouffées', pl: 'Dni z uderzeniami gorąca', it: 'Giorni con vampate', he: 'ימים עם גלי חום', ja: 'ホットフラッシュのあった日', ko: '안면홍조가 있던 날' },
    m_wake: { ru: 'Ночные пробуждения от жара', uk: 'Нічні пробудження від жару', en: 'Night wake-ups from heat', es: 'Despertares nocturnos por calor', de: 'Nächtliches Aufwachen durch Hitze', pt: 'Despertares noturnos por calor', fr: 'Réveils nocturnes dus à la chaleur', pl: 'Nocne wybudzenia z gorąca', it: 'Risvegli notturni per il caldo', he: 'התעוררויות לילה מחום', ja: '暑さによる夜間覚醒', ko: '열감으로 깬 밤' },
    m_sleep: { ru: 'Сон', uk: 'Сон', en: 'Sleep', es: 'Sueño', de: 'Schlaf', pt: 'Sono', fr: 'Sommeil', pl: 'Sen', it: 'Sonno', he: 'שינה', ja: '睡眠', ko: '수면' },
    m_energy: { ru: 'Энергия', uk: 'Енергія', en: 'Energy', es: 'Energía', de: 'Energie', pt: 'Energia', fr: 'Énergie', pl: 'Energia', it: 'Energia', he: 'אנרגיה', ja: 'エネルギー', ko: '에너지' },
    m_hrv: { ru: 'ВСР', uk: 'ВСР', en: 'HRV', es: 'VFC', de: 'HRV', pt: 'VFC', fr: 'VFC', pl: 'HRV', it: 'HRV', he: 'HRV', ja: 'HRV', ko: 'HRV' },
    m_rhr: { ru: 'Пульс покоя', uk: 'Пульс спокою', en: 'Resting heart rate', es: 'Pulso en reposo', de: 'Ruhepuls', pt: 'Frequência em repouso', fr: 'Pouls au repos', pl: 'Tętno spoczynkowe', it: 'Battito a riposo', he: 'דופק במנוחה', ja: '安静時心拍', ko: '안정 시 심박' },
    u_h: { ru: 'ч', uk: 'год', en: 'h', es: 'h', de: 'Std.', pt: 'h', fr: 'h', pl: 'godz.', it: 'h', he: 'ש׳', ja: '時間', ko: '시간' },
    u_d: { ru: 'дн.', uk: 'дн.', en: 'd', es: 'd', de: 'T.', pt: 'd', fr: 'j', pl: 'dni', it: 'gg', he: 'ימים', ja: '日', ko: '일' },
    honest: { ru: 'Это ваши цифры, а не доказательство действия препарата: на них влияют сезон, стресс и сон. Покажите их врачу — решение о терапии принимает он.', uk: 'Це ваші цифри, а не доказ дії препарату: на них впливають сезон, стрес і сон. Покажіть їх лікарю — рішення про терапію ухвалює він.', en: 'These are your numbers, not proof of what the medicine does: season, stress and sleep affect them too. Show them to your doctor — therapy decisions are theirs.', es: 'Son tus cifras, no una prueba del efecto del fármaco: también influyen la estación, el estrés y el sueño. Enséñaselas a tu médico, que es quien decide la terapia.', de: 'Das sind deine Zahlen, kein Beweis für die Wirkung des Präparats: Jahreszeit, Stress und Schlaf wirken mit. Zeig sie deiner Ärztin oder deinem Arzt — über die Therapie entscheiden sie.', pt: 'São os seus números, não uma prova do efeito do medicamento: a estação, o stress e o sono também influenciam. Mostre-os ao médico — é ele quem decide a terapia.', fr: 'Ce sont vos chiffres, pas la preuve de l’effet du médicament : la saison, le stress et le sommeil comptent aussi. Montrez-les à votre médecin — c’est lui qui décide du traitement.', pl: 'To Twoje liczby, a nie dowód działania leku: wpływają na nie też pora roku, stres i sen. Pokaż je lekarzowi — to on decyduje o terapii.', it: 'Sono i tuoi numeri, non una prova dell’effetto del farmaco: contano anche stagione, stress e sonno. Mostrali al medico: è lui a decidere la terapia.', he: 'אלה המספרים שלך, לא הוכחה להשפעת התרופה: גם עונה, מתח ושינה משפיעים. הראי אותם לרופא — ההחלטה על הטיפול שלו.', ja: 'これはあなたの数字であり、薬の効果の証明ではありません。季節・ストレス・睡眠も影響します。医師に見せてください。治療の判断は医師が行います。', ko: '이것은 내 숫자일 뿐 약 효과의 증거는 아니에요. 계절·스트레스·수면도 영향을 줍니다. 의사에게 보여 주세요. 치료 결정은 의사가 합니다.' },
    fx_h: { ru: 'Что заметили сегодня', uk: 'Що помітили сьогодні', en: 'Noticed today', es: 'Qué notaste hoy', de: 'Heute bemerkt', pt: 'O que notou hoje', fr: 'Remarqué aujourd’hui', pl: 'Co zauważyłaś dziś', it: 'Cosa hai notato oggi', he: 'מה שמת לב היום', ja: '今日気づいたこと', ko: '오늘 느낀 것' },
    fx_sum: { ru: 'За последние 4 недели', uk: 'За останні 4 тижні', en: 'Last 4 weeks', es: 'Últimas 4 semanas', de: 'Letzte 4 Wochen', pt: 'Últimas 4 semanas', fr: '4 dernières semaines', pl: 'Ostatnie 4 tygodnie', it: 'Ultime 4 settimane', he: '4 השבועות האחרונים', ja: '直近4週間', ko: '최근 4주' },
    fx_none: { ru: 'ничего не отмечено', uk: 'нічого не позначено', en: 'nothing noted', es: 'nada anotado', de: 'nichts notiert', pt: 'nada anotado', fr: 'rien de noté', pl: 'nic nie zaznaczono', it: 'nulla annotato', he: 'לא סומן דבר', ja: '記録なし', ko: '기록 없음' },
    bleed: { ru: 'Кровянистые выделения', uk: 'Кров’янисті виділення', en: 'Spotting or bleeding', es: 'Manchado o sangrado', de: 'Schmier- oder Blutung', pt: 'Sangramento ou spotting', fr: 'Saignements ou spotting', pl: 'Plamienie lub krwawienie', it: 'Perdite o sanguinamento', he: 'דימום או הכתמה', ja: '不正出血・おりものに血', ko: '부정 출혈·점상 출혈' },
    breast: { ru: 'Нагрубание груди', uk: 'Нагрубання грудей', en: 'Breast tenderness', es: 'Sensibilidad en el pecho', de: 'Spannen in der Brust', pt: 'Sensibilidade mamária', fr: 'Seins sensibles', pl: 'Tkliwość piersi', it: 'Seno dolente', he: 'רגישות בשדיים', ja: '胸の張り', ko: '유방 압통' },
    bloat: { ru: 'Вздутие, отёки', uk: 'Здуття, набряки', en: 'Bloating, swelling', es: 'Hinchazón, retención', de: 'Blähungen, Wassereinlagerung', pt: 'Inchaço, retenção', fr: 'Ballonnements, gonflement', pl: 'Wzdęcia, obrzęki', it: 'Gonfiore, ritenzione', he: 'נפיחות, בצקות', ja: 'お腹の張り・むくみ', ko: '복부 팽만·부종' },
    head: { ru: 'Головная боль', uk: 'Головний біль', en: 'Headache', es: 'Dolor de cabeza', de: 'Kopfschmerzen', pt: 'Dor de cabeça', fr: 'Mal de tête', pl: 'Ból głowy', it: 'Mal di testa', he: 'כאב ראש', ja: '頭痛', ko: '두통' },
    mood: { ru: 'Перепады настроения', uk: 'Перепади настрою', en: 'Mood swings', es: 'Cambios de humor', de: 'Stimmungsschwankungen', pt: 'Alterações de humor', fr: 'Sautes d’humeur', pl: 'Wahania nastroju', it: 'Sbalzi d’umore', he: 'מצבי רוח משתנים', ja: '気分の波', ko: '기분 변화' },
    nausea: { ru: 'Тошнота', uk: 'Нудота', en: 'Nausea', es: 'Náuseas', de: 'Übelkeit', pt: 'Náusea', fr: 'Nausées', pl: 'Nudności', it: 'Nausea', he: 'בחילה', ja: '吐き気', ko: '메스꺼움' },
    bleed_warn: { ru: 'Кровянистые выделения после первых 3 месяцев терапии — скажите врачу сейчас, не дожидаясь планового визита.', uk: 'Кров’янисті виділення після перших 3 місяців терапії — скажіть лікарю зараз, не чекаючи планового візиту.', en: 'Spotting or bleeding after the first 3 months of therapy — tell your doctor now, don’t wait for the planned visit.', es: 'Manchado o sangrado después de los 3 primeros meses de terapia: díselo a tu médico ya, sin esperar a la visita prevista.', de: 'Blutungen nach den ersten 3 Therapiemonaten — sag es deiner Ärztin oder deinem Arzt jetzt, nicht erst beim geplanten Termin.', pt: 'Sangramento após os primeiros 3 meses de terapia — diga ao médico já, sem esperar pela consulta marcada.', fr: 'Des saignements après les 3 premiers mois de traitement : parlez-en à votre médecin maintenant, sans attendre la visite prévue.', pl: 'Plamienie lub krwawienie po pierwszych 3 miesiącach terapii — powiedz lekarzowi teraz, nie czekaj na planową wizytę.', it: 'Perdite o sanguinamento dopo i primi 3 mesi di terapia: dillo al medico ora, senza aspettare la visita prevista.', he: 'דימום אחרי 3 החודשים הראשונים של הטיפול — ספרי לרופא עכשיו, בלי לחכות לביקור המתוכנן.', ja: '治療開始3か月以降の出血は、予定の受診を待たずに今すぐ医師に伝えてください。', ko: '치료 3개월 이후의 출혈은 예정된 진료를 기다리지 말고 지금 의사에게 알리세요.' },
    share: { ru: 'Поделиться с врачом', uk: 'Поділитися з лікарем', en: 'Share with your doctor', es: 'Compartir con tu médico', de: 'Mit Ärztin/Arzt teilen', pt: 'Partilhar com o médico', fr: 'Partager avec le médecin', pl: 'Udostępnij lekarzowi', it: 'Condividi con il medico', he: 'שיתוף עם הרופא', ja: '医師と共有', ko: '의사와 공유' },
    copied: { ru: 'Скопировано', uk: 'Скопійовано', en: 'Copied', es: 'Copiado', de: 'Kopiert', pt: 'Copiado', fr: 'Copié', pl: 'Skopiowano', it: 'Copiato', he: 'הועתק', ja: 'コピーしました', ko: '복사됨' },
    n_visit: { ru: 'Завтра контрольный визит к врачу по терапии. Листок с вашими цифрами — в VIA·L', uk: 'Завтра контрольний візит до лікаря щодо терапії. Листок із вашими цифрами — у VIA·L', en: 'Your therapy follow-up visit is tomorrow. Your numbers for the doctor are in VIA·L', es: 'Mañana tienes la visita de control de la terapia. Tus cifras para el médico están en VIA·L', de: 'Morgen ist dein Kontrolltermin zur Therapie. Deine Zahlen für die Ärztin/den Arzt sind in VIA·L', pt: 'Amanhã é a consulta de controlo da terapia. Os seus números para o médico estão na VIA·L', fr: 'Demain, visite de contrôle du traitement. Vos chiffres pour le médecin sont dans VIA·L', pl: 'Jutro wizyta kontrolna w sprawie terapii. Twoje liczby dla lekarza są w VIA·L', it: 'Domani c’è la visita di controllo della terapia. I tuoi numeri per il medico sono in VIA·L', he: 'מחר ביקור מעקב על הטיפול. המספרים שלך לרופא נמצאים ב־VIA·L', ja: '明日は治療の経過確認の受診日です。医師に見せる数字は VIA·L に', ko: '내일은 치료 추적 진료일이에요. 의사에게 보여 줄 숫자는 VIA·L에' },
    n_mile: { ru: '{n} недель терапии — посмотрите, что изменилось. Откройте VIA·L', uk: '{n} тижнів терапії — подивіться, що змінилося. Відкрийте VIA·L', en: '{n} weeks of therapy — see what has changed. Open VIA·L', es: '{n} semanas de terapia: mira qué ha cambiado. Abre VIA·L', de: '{n} Wochen Therapie — sieh, was sich verändert hat. Öffne VIA·L', pt: '{n} semanas de terapia — veja o que mudou. Abra a VIA·L', fr: '{n} semaines de traitement — voyez ce qui a changé. Ouvrez VIA·L', pl: '{n} tygodni terapii — zobacz, co się zmieniło. Otwórz VIA·L', it: '{n} settimane di terapia: guarda cosa è cambiato. Apri VIA·L', he: '{n} שבועות טיפול — ראי מה השתנה. פתחי את VIA·L', ja: '治療{n}週 — 何が変わったか見てみましょう。VIA·L を開く', ko: '치료 {n}주 — 무엇이 달라졌는지 보세요. VIA·L 열기' },
    t_mile: { ru: '{n} недель терапии — сравнение «до и сейчас» готово.', uk: '{n} тижнів терапії — порівняння «до і зараз» готове.', en: '{n} weeks of therapy — your “before and now” comparison is ready.', es: '{n} semanas de terapia: la comparación «antes y ahora» está lista.', de: '{n} Wochen Therapie — dein Vergleich „vorher und jetzt“ ist fertig.', pt: '{n} semanas de terapia — a comparação «antes e agora» está pronta.', fr: '{n} semaines de traitement — la comparaison « avant et maintenant » est prête.', pl: '{n} tygodni terapii — porównanie „przed i teraz” jest gotowe.', it: '{n} settimane di terapia: il confronto «prima e ora» è pronto.', he: '{n} שבועות טיפול — ההשוואה «לפני ועכשיו» מוכנה.', ja: '治療{n}週 —「開始前と今」の比較ができました。', ko: '치료 {n}주 — «이전과 지금» 비교가 준비됐어요.' },
    t_visit: { ru: 'Контрольный визит {d} — откройте «Моя терапия», там листок для врача.', uk: 'Контрольний візит {d} — відкрийте «Моя терапія», там листок для лікаря.', en: 'Follow-up visit on {d} — open My therapy for the page to show your doctor.', es: 'Visita de control el {d}: abre Mi terapia, ahí está la hoja para el médico.', de: 'Kontrolltermin am {d} — öffne „Meine Therapie“, dort ist das Blatt für die Ärztin/den Arzt.', pt: 'Consulta de controlo a {d} — abra A minha terapia, lá está a folha para o médico.', fr: 'Visite de contrôle le {d} — ouvrez Ma thérapie pour la fiche du médecin.', pl: 'Wizyta kontrolna {d} — otwórz „Moja terapia”, tam jest kartka dla lekarza.', it: 'Visita di controllo il {d}: apri La mia terapia, lì c’è il foglio per il medico.', he: 'ביקור מעקב ב־{d} — פתחי את «הטיפול שלי», שם הדף לרופא.', ja: '経過確認の受診 {d} —「わたしの治療」に医師用のページがあります。', ko: '추적 진료 {d} — «나의 치료»에 의사용 페이지가 있어요.' },
    doc_h: { ru: 'Гормональная терапия', uk: 'Гормональна терапія', en: 'Hormone therapy', es: 'Terapia hormonal', de: 'Hormontherapie', pt: 'Terapia hormonal', fr: 'Traitement hormonal', pl: 'Terapia hormonalna', it: 'Terapia ormonale', he: 'טיפול הורמונלי', ja: 'ホルモン療法', ko: '호르몬 요법' },
    doc_since: { ru: 'с {d}, неделя {n}', uk: 'з {d}, тиждень {n}', en: 'since {d}, week {n}', es: 'desde el {d}, semana {n}', de: 'seit {d}, Woche {n}', pt: 'desde {d}, semana {n}', fr: 'depuis le {d}, semaine {n}', pl: 'od {d}, tydzień {n}', it: 'dal {d}, settimana {n}', he: 'מאז {d}, שבוע {n}', ja: '{d}から、{n}週目', ko: '{d}부터, {n}주차' },
    meds: { ru: 'Что принимаю', uk: 'Що приймаю', en: 'What I take', es: 'Qué tomo', de: 'Was ich nehme', pt: 'O que tomo', fr: 'Ce que je prends', pl: 'Co przyjmuję', it: 'Cosa prendo', he: 'מה אני נוטלת', ja: '服用中のもの', ko: '복용 중' },
    cdays: { ru: 'дни цикла {a}–{b}', uk: 'дні циклу {a}–{b}', en: 'cycle days {a}–{b}', es: 'días {a}–{b} del ciclo', de: 'Zyklustage {a}–{b}', pt: 'dias {a}–{b} do ciclo', fr: 'jours {a}–{b} du cycle', pl: 'dni cyklu {a}–{b}', it: 'giorni {a}–{b} del ciclo', he: 'ימי מחזור {a}–{b}', ja: '周期{a}〜{b}日目', ko: '주기 {a}~{b}일째' },
  };
  var FX = ['bleed', 'breast', 'bloat', 'head', 'mood', 'nausea'];
  var HF = { none: 0, low: 1.5, mid: 4, high: 8, veryhigh: 12 };   // середина вариантов ответа «сколько приливов»
  function T(k) { return L(TX[k]); }
  function E(s) { return _esc(s); }
  function ymd(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addD(ds, n) { var d = new Date(ds + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function diffD(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / DAY); }
  function fmt(ds) { try { return new Date(ds + 'T00:00:00').toLocaleDateString(typeof _locale === 'function' ? _locale() : undefined, { day: 'numeric', month: 'long' }); } catch (e) { return ds; } }
  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function get() { var o = J(K, {}); if (!o || typeof o !== 'object') o = {}; o.fx = o.fx || {}; o.seen = o.seen || {}; return o; }
  function save(o) {
    var keys = Object.keys(o.fx).sort(); keys.slice(0, -400).forEach(function (k) { delete o.fx[k]; });   // дневник — ≈ год
    try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {}
  }

  // Видна, если отмечены эстроген/прогестерон (или старая галочка «Гормональная поддержка (МГТ)»), либо уже есть дата.
  function relevant() {
    var P = J('vialp_profile', {}) || {}, o = get();
    if (P.gender === 'male') return false;
    var meds = Array.isArray(P.meds) ? P.meds : [], sup = Array.isArray(P.supplements) ? P.supplements : [];
    return !!o.start || meds.indexOf('estrogen') >= 0 || meds.indexOf('progesterone') >= 0 || sup.indexOf('hrt') >= 0;
  }
  function hormItems() {
    try { return (_ikGet().items || []).filter(function (it) { return /^(estrogen|progesterone|hrt)$/.test(it.key || '') || /эстр|естр|estr|oestr|östr|прогест|progest|утрож|дюфаст|duphast|utroges|фемост|femost|дивигел|divigel|овестин|ovestin/i.test(it.name || ''); }); }
    catch (e) { return []; }
  }
  // Дата начала: своя → иначе самая ранняя «С» у эстрогена/прогестерона в «Моих приёмах».
  function startOf(o) {
    if (o.start) return o.start;
    var s = hormItems().map(function (it) { return it.start; }).filter(Boolean).sort()[0];
    return s || '';
  }
  function visitOf(o, st) { return o.visit || (st ? addD(st, 91) : ''); }

  // ── сравнение «до / сейчас» ──
  function daily() { var a = J('vialp_daily', []); return Array.isArray(a) ? a : []; }
  function avg(list, f, min) {
    var v = list.map(f).filter(function (x) { return x != null && !isNaN(x); });
    return v.length >= (min || 5) ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null;
  }
  function compare(st) {
    var today = ymd(), arr = daily();
    var pre = arr.filter(function (r) { return r && r.day && r.day < st && r.day >= addD(st, -28); });
    var now = arr.filter(function (r) { return r && r.day && r.day > addD(today, -14) && r.day <= today && r.day >= st; });
    var num = function (k) { return function (r) { var x = r[k]; return (x == null || x === '' || isNaN(x) || +x <= 0) ? null : +x; }; };
    var hfN = function (r) { return r.hf_count && HF[r.hf_count] != null ? HF[r.hf_count] : null; };
    var pct = function (f) { return function (list) { var v = list.map(f).filter(function (x) { return x != null; }); return v.length >= 5 ? Math.round(100 * v.filter(Boolean).length / v.length) : null; }; };
    var rows = [
      { k: 'm_hf', a: avg(pre, hfN), b: avg(now, hfN), dec: 1, u: '', good: -1 },
      { k: 'm_hfd', a: pct(function (r) { return r.hf_count ? (r.hf_count !== 'none') : null; })(pre), b: pct(function (r) { return r.hf_count ? (r.hf_count !== 'none') : null; })(now), dec: 0, u: '%', good: -1 },
      { k: 'm_wake', a: pct(function (r) { return r.hf_wake === 'yes' || r.hf_wake === 'no' ? r.hf_wake === 'yes' : null; })(pre), b: pct(function (r) { return r.hf_wake === 'yes' || r.hf_wake === 'no' ? r.hf_wake === 'yes' : null; })(now), dec: 0, u: '%', good: -1 },
      { k: 'm_sleep', a: avg(pre, num('sleepHours')), b: avg(now, num('sleepHours')), dec: 1, u: ' ' + T('u_h'), good: 1 },
      { k: 'm_energy', a: avg(pre, num('energy')), b: avg(now, num('energy')), dec: 1, u: '/10', good: 1 },
      { k: 'm_hrv', a: avg(pre, num('hrv')), b: avg(now, num('hrv')), dec: 0, u: ' ms', good: 1 },
      { k: 'm_rhr', a: avg(pre, num('rhr')), b: avg(now, num('rhr')), dec: 0, u: '', good: -1 },
    ].filter(function (r) { return r.a != null && r.b != null; });
    return rows;
  }
  function fnum(x, dec) { return (Math.round(x * Math.pow(10, dec)) / Math.pow(10, dec)).toString().replace('.', (typeof lang !== 'undefined' && /^(en|he|ja|ko)$/.test(lang)) ? '.' : ','); }
  function arrow(r) { var d = r.b - r.a; if (Math.abs(d) < Math.max(Math.abs(r.a) * 0.05, r.dec ? 0.15 : 1)) return '<span style="color:var(--t3);">≈</span>';
    var better = (d > 0 ? 1 : -1) === r.good; return '<span style="color:' + (better ? '#5AC4B2' : '#F59E9E') + ';">' + (d > 0 ? '↑' : '↓') + '</span>'; }

  // ── дневник «что заметили» ──
  function fxSum(o) {
    var from = addD(ymd(), -27), cnt = {};
    Object.keys(o.fx).forEach(function (d) { if (d >= from) (o.fx[d] || []).forEach(function (c) { cnt[c] = (cnt[c] || 0) + 1; }); });
    return FX.filter(function (c) { return cnt[c]; }).map(function (c) { return { c: c, n: cnt[c] }; });
  }
  function bleedLate(o, st) {
    if (!st || diffD(st, ymd()) < 91) return false;
    var from = addD(ymd(), -27);
    return Object.keys(o.fx).some(function (d) { return d >= from && d >= addD(st, 91) && (o.fx[d] || []).indexOf('bleed') >= 0; });
  }

  var CH = 'min-height:36px;padding:0 12px;border-radius:18px;font-family:inherit;font-size:var(--fs-cap);cursor:pointer;';
  function inner(ctx) {
    var o = get(), st = startOf(o), vis = visitOf(o, st), today = ymd(), h = '';
    h += '<div style="font-size:var(--fs-cap);color:var(--t2);line-height:1.6;">' + E(T('intro')) + '</div>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 12px;margin-top:10px;align-items:end;">'
      + '<div style="min-width:0;"><div style="font-size:var(--fs-cap);color:var(--t3);margin-bottom:4px;">' + E(T('start')) + '</div>'
      + '<input type="date" class="manual-input" style="width:100%;min-width:0;box-sizing:border-box;" value="' + E(st) + '" max="' + today + '" onchange="vialTherapy.set(\'start\',this.value,\'' + ctx + '\')"></div>'
      + '<div style="min-width:0;"><div style="font-size:var(--fs-cap);color:var(--t3);margin-bottom:4px;">' + E(T('visit')) + '</div>'
      + '<input type="date" class="manual-input" style="width:100%;min-width:0;box-sizing:border-box;" value="' + E(vis) + '" onchange="vialTherapy.set(\'visit\',this.value,\'' + ctx + '\')"></div></div>';
    h += '<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:4px;line-height:1.45;">' + E(vis && vis < today ? T('visit_past') : T('visit_hint')) + '</div>';
    if (!st) return h;
    var days = diffD(st, today);
    if (days >= 0) h += '<div style="margin-top:12px;font-size:var(--fs-body);color:#F9A8D4;font-weight:600;">🌸 ' + E(T('week').replace('{n}', Math.floor(days / 7) + 1)) + '</div>';
    // сравнение
    if (days < 28) h += '<div style="font-size:var(--fs-cap);color:var(--t2);margin-top:6px;line-height:1.5;">' + E(T('wait').replace('{d}', fmt(addD(st, 28)))) + '</div>';
    else {
      var rows = compare(st);
      h += '<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:12px;text-transform:uppercase;letter-spacing:.5px;">' + E(T('cmp_h')) + '</div>';
      if (!rows.length) h += '<div style="font-size:var(--fs-cap);color:var(--t2);margin-top:6px;line-height:1.5;">' + E(T('nobase')) + '</div>';
      else {
        h += '<div style="display:grid;grid-template-columns:1fr auto auto auto;gap:6px 12px;margin-top:6px;font-size:var(--fs-cap);align-items:baseline;">'
          + '<span></span><span style="color:var(--t3);">' + E(T('c_before')) + '</span><span style="color:var(--t3);">' + E(T('c_now')) + '</span><span></span>';
        rows.forEach(function (r) {
          h += '<span style="color:var(--t1);">' + E(T(r.k)) + '</span><span style="color:var(--t2);">' + E(fnum(r.a, r.dec) + r.u) + '</span>'
            + '<span style="color:var(--t1);font-weight:600;">' + E(fnum(r.b, r.dec) + r.u) + '</span>' + arrow(r);
        });
        h += '</div><div style="font-size:var(--fs-cap);color:var(--t3);margin-top:8px;line-height:1.5;">' + E(T('honest')) + '</div>';
      }
    }
    // дневник
    var on = o.fx[today] || [];
    h += '<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:14px;margin-bottom:6px;">' + E(T('fx_h')) + '</div><div style="display:flex;flex-wrap:wrap;gap:6px;">'
      + FX.map(function (c) { var a = on.indexOf(c) >= 0;
        return '<button type="button" onclick="vialTherapy.fx(\'' + c + '\',\'' + ctx + '\')" aria-pressed="' + a + '" style="' + CH
          + (a ? 'border:1px solid #F472B6;background:rgba(244,114,182,.18);color:var(--t1);font-weight:600;' : 'border:1px solid rgba(244,114,182,.35);background:rgba(244,114,182,.05);color:var(--t2);') + '">' + E(T(c)) + '</button>'; }).join('') + '</div>';
    var sum = fxSum(o);
    h += '<div style="font-size:var(--fs-cap);color:var(--t2);margin-top:8px;line-height:1.5;">' + E(T('fx_sum')) + ': '
      + E(sum.length ? sum.map(function (x) { return T(x.c) + ' — ' + x.n + ' ' + T('u_d'); }).join(', ') : T('fx_none')) + '</div>';
    if (bleedLate(o, st)) h += '<div style="margin-top:8px;padding:10px 12px;border-radius:12px;border:1px solid rgba(245,158,158,.5);background:rgba(245,158,158,.08);font-size:var(--fs-cap);color:var(--t1);line-height:1.5;">⚠️ ' + E(T('bleed_warn')) + '</div>';
    h += '<button type="button" onclick="vialTherapy.share()" style="display:block;width:100%;margin-top:14px;padding:12px;border-radius:12px;border:1px solid rgba(226,185,90,.45);background:rgba(226,185,90,.10);color:var(--gold-lt);font-family:inherit;font-size:var(--fs-body);cursor:pointer;">' + E(T('share')) + '</button>';
    return h;
  }

  // Листок для врача — текстом (и блоком в «Подготовке к визиту»).
  function docLines() {
    var o = get(), st = startOf(o); if (!st) return [];
    var days = diffD(st, ymd()); if (days < 0) return [];
    var out = [T('doc_h') + ': ' + T('doc_since').replace('{d}', fmt(st)).replace('{n}', Math.floor(days / 7) + 1)];
    var its = hormItems();
    if (its.length) out.push(T('meds') + ': ' + its.map(function (it) { return it.name + (it.dose ? ' ' + it.dose : '') + (it.cs > 0 && it.ce > 0 ? ' (' + T('cdays').replace('{a}', it.cs).replace('{b}', it.ce) + ')' : ''); }).join('; '));
    if (days >= 28) compare(st).forEach(function (r) { out.push(T(r.k) + ': ' + fnum(r.a, r.dec) + r.u + ' → ' + fnum(r.b, r.dec) + r.u + ' (' + T('c_before') + ' → ' + T('c_now') + ')'); });
    var sum = fxSum(o);
    out.push(T('fx_sum') + ': ' + (sum.length ? sum.map(function (x) { return T(x.c) + ' — ' + x.n + ' ' + T('u_d'); }).join(', ') : T('fx_none')));
    return out;
  }

  // Плашка на «Сегодня»: веха 4/8/12 недель (7 дней) или визит в ближайшие 7 дней.
  function notice() {
    try {
      if (!relevant()) return '';
      var o = get(), st = startOf(o); if (!st) return '';
      var today = ymd(), days = diffD(st, today), vis = visitOf(o, st), msg = '';
      [4, 8, 12].forEach(function (w) { if (days >= w * 7 && days < w * 7 + 7) msg = T('t_mile').replace('{n}', w); });
      if (vis && vis >= today && diffD(today, vis) <= 7) msg = T('t_visit').replace('{d}', fmt(vis));
      if (!msg && days >= 0 && days < 120) msg = T('week').replace('{n}', Math.floor(days / 7) + 1);
      if (!msg) return '';
      return '<div onclick="vialTherapy.open()" style="cursor:pointer;margin:6px 0 10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(244,114,182,.45);background:rgba(244,114,182,.08);color:var(--t1);font-size:var(--fs-cap);line-height:1.55;">🌸 <b>' + E(T('title')) + '</b> · ' + E(msg) + ' ›</div>';
    } catch (e) { return ''; }
  }

  // Уведомления (через расписание «Моих приёмов», id 3100+): вехи 4/8/12 недель и канун визита, в 10:00.
  function schedule() {
    var out = [];
    try {
      if (!relevant()) return out;
      var o = get(), st = startOf(o); if (!st) return out;
      var now = new Date(), at = function (ds) { var d = new Date(ds + 'T10:00:00'); return d > now && d - now < 30 * DAY ? d.getTime() : 0; };
      [4, 8, 12].forEach(function (w, i) { var t = at(addD(st, w * 7)); if (t) out.push({ id: 3100 + i, at: t, t: '', kind: 'therapy', title: 'VIA·L', body: T('n_mile').replace('{n}', w) }); });
      var vis = visitOf(o, st), tv = vis ? at(addD(vis, -1)) : 0;
      if (tv) out.push({ id: 3110, at: tv, t: '', kind: 'therapy', title: 'VIA·L', body: T('n_visit') });
    } catch (e) {}
    return out;
  }

  function rerender(ctx) {
    if (ctx === 'sheet') window.vialTherapy.open();
    else if (typeof renderCard === 'function') renderCard();
    try { if (typeof _rdIntake === 'function') _rdIntake(); } catch (e) {}
  }
  window.vialTherapy = {
    relevant: relevant, notice: notice, schedule: schedule, docLines: docLines,
    title: function () { return T('title'); },
    // Содержимое для профиля (вкладка «Добавки и препараты», под «Моими приёмами»).
    inner: function () { return relevant() ? '<div id="th-prof">' + inner('prof') + '</div>' : ''; },
    open: function () {
      if (typeof openSheet === 'function') openSheet('<i class="ph ph-flower-lotus" style="color:#F472B6;"></i>', T('title'), '<div id="th-sheet">' + inner('sheet') + '</div>');
    },
    set: function (f, v, ctx) {
      var o = get();
      if (f === 'start' || f === 'visit') o[f] = /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : '';
      save(o); try { if (typeof _ikArm === 'function') _ikArm(); } catch (e) {}
      rerender(ctx);
    },
    fx: function (c, ctx) {
      if (FX.indexOf(c) < 0) return;
      var o = get(), d = ymd(), a = o.fx[d] || [], i = a.indexOf(c);
      if (i >= 0) a.splice(i, 1); else a.push(c);
      if (a.length) o.fx[d] = a; else delete o.fx[d];
      save(o); rerender(ctx);
    },
    share: async function () {
      var text = [T('title')].concat(docLines()).concat(['', T('honest')]).join('\n');
      try { if (navigator.share) { await navigator.share({ text: text }); return; } } catch (e) { return; }
      try { await navigator.clipboard.writeText(text); alert(T('copied')); } catch (e) { prompt('', text); }
    },
  };
})();
