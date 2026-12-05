/* VIA·L — «Мои приёмы»: расписание добавок и препаратов с напоминаниями (2026-09-18).
   ОДИН файл на обе страницы (interpreter-via-l.html и interpreter-via-l-expert.html) — нарочно:
   EXPERT начинался клоном VIA-L и потом расходился с ним (см. память «дрейф клона»).
   Страница до подключения задаёт window.IK_CFG = { prefix, arm(list) }:
     prefix — префикс localStorage ('vialp' у VIA-L, 'viae' у EXPERT);
     arm    — как ставить напоминания: VIA-L — локальные уведомления (notify-bridge.js),
              EXPERT — пуш с сервера (PWA не умеет будить себя сама).
   Пользуется глобальными функциями страницы: L, _esc, openSheet, renderCard.

   Откуда берётся список: галочки «Добавки и препараты» в профиле + своё, вписанное клиентом
   (supp_other / meds_other) + добавленное вручную здесь. Время подставляется по правилам приёма
   (те же, что у воркера в _dayPlanSupps) и меняется клиентом. ДОЗ ЗДЕСЬ НЕТ и не будет: доза —
   решение врача или специалиста, приложение ведёт только время и сроки.

   ⚠️ Текст напоминания виден на заблокированном экране — никаких названий, только время. */
(function () {
  var CFG = function () { return window.IK_CFG || { prefix: 'vialp' }; };
  var KEY = function () { return CFG().prefix + '_intake'; };
  var PROF = function () { return CFG().prefix + '_profile'; };

  // Время по умолчанию и короткая подсказка — по правилам приёма (KB_SUPPLEMENTS / _dayPlanSupps).
  var RULES = {
    iron: { t: '07:00', tip: 'fast_iron' },
    energy_factor: { t: '06:30', tip: 'fast_thyroid' },
    vitd: { t: '13:00', tip: 'fat_meal' },
    omega3: { t: '13:00', tip: 'fat_meal' },
    magnesium: { t: '21:30', tip: 'evening' },
    zinc: { t: '11:00', tip: 'between' },
    b_complex: { t: '08:00', tip: 'breakfast' },
    collagen: { t: '08:00', tip: 'breakfast' },
    probiotics: { t: '08:00', tip: 'breakfast' },
    adaptogens: { t: '08:00', tip: 'breakfast' },
    hrt: { t: '08:00', tip: 'prescribed' },
    emotion_factor: { t: '08:00', tip: 'prescribed' },
    cycle_factor: { t: '08:00', tip: 'prescribed' },
    estrogen: { t: '08:00', tip: 'prescribed' },
    progesterone: { t: '21:30', tip: 'prescribed' },
  };
  var SUP_IDS = ['sup1', 'sup2', 'sup3', 'sup4', 'sup5', 'sup6', 'sup7', 'sup8', 'sup9', 'sup10'];
  var MED_IDS = ['med2', 'med3', 'med4', 'med6', 'med7'];   // med6 эстроген, med7 прогестерон (2026-12-03)

  var TX = {
    m_bf: { ru: 'Завтрак', uk: 'Сніданок', en: 'Breakfast', es: 'Desayuno', de: 'Frühstück', pt: 'Café da manhã', fr: 'Petit-déj.', pl: 'Śniadanie', it: 'Colazione', he: 'בוקר', ja: '朝食', ko: '아침' },
    m_ln: { ru: 'Обед', uk: 'Обід', en: 'Lunch', es: 'Comida', de: 'Mittagessen', pt: 'Almoço', fr: 'Déjeuner', pl: 'Obiad', it: 'Pranzo', he: 'צהריים', ja: '昼食', ko: '점심' },
    m_dn: { ru: 'Ужин', uk: 'Вечеря', en: 'Dinner', es: 'Cena', de: 'Abendessen', pt: 'Jantar', fr: 'Dîner', pl: 'Kolacja', it: 'Cena', he: 'ערב', ja: '夕食', ko: '저녁' },
    r_before: { ru: 'До', uk: 'До', en: 'Before', es: 'Antes', de: 'Vorher', pt: 'Antes', fr: 'Avant', pl: 'Przed', it: 'Prima', he: 'לפני', ja: '食前', ko: '전' },
    r_with: { ru: 'Во время', uk: 'Під час', en: 'With', es: 'Durante', de: 'Dabei', pt: 'Durante', fr: 'Pendant', pl: 'W trakcie', it: 'Durante', he: 'במהלך', ja: '食事中', ko: '식사 중' },
    r_after: { ru: 'После', uk: 'Після', en: 'After', es: 'Después', de: 'Danach', pt: 'Depois', fr: 'Après', pl: 'Po', it: 'Dopo', he: 'אחרי', ja: '食後', ko: '후' },
    when_hint: { ru: 'Привяжите к еде — напоминание сдвинется вместе с вашим временем еды (Профиль › Настройки).', uk: 'Прив’яжіть до їжі — нагадування зсунеться разом із вашим часом їжі (Профіль › Налаштування).', en: 'Link it to a meal — the reminder moves with your meal time (Profile › Settings).', es: 'Vincúlalo a una comida: el recordatorio se mueve con tu horario (Perfil › Ajustes).', de: 'An eine Mahlzeit koppeln — die Erinnerung wandert mit deiner Essenszeit (Profil › Einstellungen).', pt: 'Vincule a uma refeição — o lembrete acompanha seu horário (Perfil › Configurações).', fr: 'Liez-le à un repas — le rappel suit votre heure de repas (Profil › Réglages).', pl: 'Powiąż z posiłkiem — przypomnienie przesunie się z porą posiłku (Profil › Ustawienia).', it: 'Collegalo a un pasto: il promemoria segue l’orario dei pasti (Profilo › Impostazioni).', he: 'קשרו לארוחה — התזכורת תזוז יחד עם שעת הארוחה (פרופיל › הגדרות).', ja: '食事に合わせると、食事時間に合わせて通知も動きます（プロフィール › 設定）。', ko: '식사에 연결하면 식사 시간에 맞춰 알림이 움직여요 (프로필 › 설정).' },
    when: { ru: 'Когда', uk: 'Коли', en: 'When', es: 'Cuándo', de: 'Wann', pt: 'Quando', fr: 'Quand', pl: 'Kiedy', it: 'Quando', he: 'מתי', ja: 'タイミング', ko: '언제' },
    w_clock: { ru: 'По часам', uk: 'За годинником', en: 'By the clock', es: 'A una hora fija', de: 'Nach Uhrzeit', pt: 'Em horário fixo', fr: 'À heure fixe', pl: 'O stałej godzinie', it: 'A orario fisso', he: 'לפי שעה', ja: '時刻で', ko: '시간 지정' },
    bf_before: { ru: 'До завтрака', uk: 'До сніданку', en: 'Before breakfast', es: 'Antes del desayuno', de: 'Vor dem Frühstück', pt: 'Antes do café da manhã', fr: 'Avant le petit-déjeuner', pl: 'Przed śniadaniem', it: 'Prima di colazione', he: 'לפני ארוחת הבוקר', ja: '朝食前', ko: '아침 식사 전' },
    bf_with: { ru: 'Во время завтрака', uk: 'Під час сніданку', en: 'With breakfast', es: 'Con el desayuno', de: 'Zum Frühstück', pt: 'Com o café da manhã', fr: 'Pendant le petit-déjeuner', pl: 'Do śniadania', it: 'A colazione', he: 'עם ארוחת הבוקר', ja: '朝食と一緒に', ko: '아침 식사와 함께' },
    bf_after: { ru: 'После завтрака', uk: 'Після сніданку', en: 'After breakfast', es: 'Después del desayuno', de: 'Nach dem Frühstück', pt: 'Depois do café da manhã', fr: 'Après le petit-déjeuner', pl: 'Po śniadaniu', it: 'Dopo colazione', he: 'אחרי ארוחת הבוקר', ja: '朝食後', ko: '아침 식사 후' },
    ln_before: { ru: 'До обеда', uk: 'До обіду', en: 'Before lunch', es: 'Antes de la comida', de: 'Vor dem Mittagessen', pt: 'Antes do almoço', fr: 'Avant le déjeuner', pl: 'Przed obiadem', it: 'Prima di pranzo', he: 'לפני ארוחת הצהריים', ja: '昼食前', ko: '점심 식사 전' },
    ln_with: { ru: 'Во время обеда', uk: 'Під час обіду', en: 'With lunch', es: 'Con la comida', de: 'Zum Mittagessen', pt: 'Com o almoço', fr: 'Pendant le déjeuner', pl: 'Do obiadu', it: 'A pranzo', he: 'עם ארוחת הצהריים', ja: '昼食と一緒に', ko: '점심 식사와 함께' },
    ln_after: { ru: 'После обеда', uk: 'Після обіду', en: 'After lunch', es: 'Después de la comida', de: 'Nach dem Mittagessen', pt: 'Depois do almoço', fr: 'Après le déjeuner', pl: 'Po obiedzie', it: 'Dopo pranzo', he: 'אחרי ארוחת הצהריים', ja: '昼食後', ko: '점심 식사 후' },
    dn_before: { ru: 'До ужина', uk: 'До вечері', en: 'Before dinner', es: 'Antes de la cena', de: 'Vor dem Abendessen', pt: 'Antes do jantar', fr: 'Avant le dîner', pl: 'Przed kolacją', it: 'Prima di cena', he: 'לפני ארוחת הערב', ja: '夕食前', ko: '저녁 식사 전' },
    dn_with: { ru: 'Во время ужина', uk: 'Під час вечері', en: 'With dinner', es: 'Con la cena', de: 'Zum Abendessen', pt: 'Com o jantar', fr: 'Pendant le dîner', pl: 'Do kolacji', it: 'A cena', he: 'עם ארוחת הערב', ja: '夕食と一緒に', ko: '저녁 식사와 함께' },
    dn_after: { ru: 'После ужина', uk: 'Після вечері', en: 'After dinner', es: 'Después de la cena', de: 'Nach dem Abendessen', pt: 'Depois do jantar', fr: 'Après le dîner', pl: 'Po kolacji', it: 'Dopo cena', he: 'אחרי ארוחת הערב', ja: '夕食後', ko: '저녁 식사 후' },
    title: { ru: 'Мои приёмы', uk: 'Мої прийоми', en: 'My intake schedule', es: 'Mis tomas', de: 'Meine Einnahmen', pt: 'Minhas tomas', fr: 'Mes prises', pl: 'Moje przyjmowanie', it: 'Le mie assunzioni', he: 'לוח הנטילה שלי', ja: '服用スケジュール', ko: '내 복용 일정' },
    intro: { ru: 'Добавки и препараты, которые вы отметили или вписали. Время подобрано по правилам приёма — поменяйте, если врач или специалист назначил иначе. Даты нужны, если это курс или назначение.', uk: 'Добавки й препарати, які ви позначили або вписали. Час підібрано за правилами прийому — змініть, якщо лікар чи спеціаліст призначив інакше. Дати потрібні, якщо це курс або призначення.', en: 'Supplements and medications you ticked or added. Times follow common intake rules — change them if your doctor or specialist said otherwise. Add dates if it is a course or a prescription.', es: 'Suplementos y medicamentos que marcaste o añadiste. La hora sigue las reglas habituales de toma — cámbiala si tu médico o especialista indicó otra. Añade fechas si es un tratamiento o una pauta.', de: 'Präparate, die du angekreuzt oder eingetragen hast. Die Uhrzeit folgt üblichen Einnahmeregeln — ändere sie, wenn Ärztin, Arzt oder Fachperson es anders verordnet haben. Daten eintragen, wenn es eine Kur oder Verordnung ist.', pt: 'Suplementos e medicamentos que marcou ou adicionou. O horário segue as regras habituais de toma — altere se o médico ou especialista indicou outro. Datas, se for um tratamento ou prescrição.', fr: 'Compléments et médicaments cochés ou ajoutés. L’heure suit les règles de prise habituelles — modifiez-la si votre médecin ou spécialiste a prescrit autrement. Ajoutez des dates s’il s’agit d’une cure ou d’une prescription.', pl: 'Suplementy i leki, które zaznaczono lub wpisano. Godzina według typowych zasad przyjmowania — zmień, jeśli lekarz lub specjalista zalecił inaczej. Daty, jeśli to kuracja lub zalecenie.', it: 'Integratori e farmaci che hai selezionato o aggiunto. L’orario segue le regole di assunzione abituali — cambialo se medico o specialista hanno indicato altro. Aggiungi le date se è un ciclo o una prescrizione.', he: 'תוספים ותרופות שסימנתם או הוספתם. השעה נקבעה לפי כללי נטילה מקובלים — שנו אותה אם הרופא או המומחה הורו אחרת. הוסיפו תאריכים אם מדובר בקורס או במרשם.', ja: 'チェックまたは入力したサプリと薬です。時刻は一般的な服用ルールに沿っています。医師や専門家の指示が違う場合は変更してください。期間のある服用や処方なら日付を入れてください。', ko: '선택하거나 입력한 보충제와 약입니다. 시간은 일반적인 복용 원칙에 따라 정했습니다. 의사나 전문가의 지시가 다르면 바꿔 주세요. 기간이 있는 복용이나 처방이라면 날짜를 넣어 주세요.' },
    empty: { ru: 'Пока пусто. Отметьте добавки или препараты в разделе «Добавки и препараты» — или добавьте своё ниже.', uk: 'Поки порожньо. Позначте добавки чи препарати в розділі «Добавки й препарати» — або додайте своє нижче.', en: 'Nothing here yet. Tick supplements or medications in “Supplements and medications” — or add your own below.', es: 'Aún está vacío. Marca suplementos o medicamentos en «Suplementos y medicamentos» o añade los tuyos abajo.', de: 'Noch leer. Kreuze Präparate unter „Nahrungsergänzung und Präparate“ an — oder trage unten eigene ein.', pt: 'Ainda vazio. Marque suplementos ou medicamentos em «Suplementos e medicamentos» — ou adicione abaixo.', fr: 'Rien pour l’instant. Cochez des compléments ou médicaments dans « Compléments et médicaments » — ou ajoutez les vôtres ci-dessous.', pl: 'Na razie pusto. Zaznacz suplementy lub leki w sekcji „Suplementy i leki” — albo dodaj własne poniżej.', it: 'Ancora vuoto. Seleziona integratori o farmaci in «Integratori e farmaci» — oppure aggiungi i tuoi qui sotto.', he: 'עדיין ריק. סמנו תוספים או תרופות בחלק «תוספים ותרופות» — או הוסיפו משלכם למטה.', ja: 'まだ何もありません。「サプリと薬」でチェックするか、下から追加してください。', ko: '아직 비어 있습니다. «보충제와 약»에서 선택하거나 아래에서 직접 추가하세요.' },
    time: { ru: 'Время', uk: 'Час', en: 'Time', es: 'Hora', de: 'Uhrzeit', pt: 'Hora', fr: 'Heure', pl: 'Godzina', it: 'Ora', he: 'שעה', ja: '時刻', ko: '시간' },
    from: { ru: 'С', uk: 'З', en: 'From', es: 'Desde', de: 'Ab', pt: 'De', fr: 'Du', pl: 'Od', it: 'Dal', he: 'מ־', ja: '開始', ko: '시작' },
    to: { ru: 'По', uk: 'По', en: 'Until', es: 'Hasta', de: 'Bis', pt: 'Até', fr: 'Au', pl: 'Do', it: 'Al', he: 'עד', ja: '終了', ko: '종료' },
    open_end: { ru: 'пусто — бессрочно', uk: 'порожньо — безстроково', en: 'empty — no end date', es: 'vacío — sin fecha de fin', de: 'leer — unbefristet', pt: 'vazio — sem data de fim', fr: 'vide — sans date de fin', pl: 'puste — bez końca', it: 'vuoto — senza fine', he: 'ריק — ללא תאריך סיום', ja: '空欄＝終了日なし', ko: '비우면 종료일 없음' },
    remind: { ru: 'Напоминать', uk: 'Нагадувати', en: 'Remind me', es: 'Recordar', de: 'Erinnern', pt: 'Lembrar', fr: 'Me rappeler', pl: 'Przypominaj', it: 'Ricordamelo', he: 'להזכיר', ja: '通知する', ko: '알림' },
    del: { ru: 'Убрать', uk: 'Прибрати', en: 'Remove', es: 'Quitar', de: 'Entfernen', pt: 'Remover', fr: 'Retirer', pl: 'Usuń', it: 'Rimuovi', he: 'להסיר', ja: '削除', ko: '삭제' },
    add_ph: { ru: 'Название добавки или препарата', uk: 'Назва добавки чи препарату', en: 'Supplement or medication name', es: 'Nombre del suplemento o medicamento', de: 'Name des Präparats', pt: 'Nome do suplemento ou medicamento', fr: 'Nom du complément ou médicament', pl: 'Nazwa suplementu lub leku', it: 'Nome dell’integratore o farmaco', he: 'שם התוסף או התרופה', ja: 'サプリ・薬の名前', ko: '보충제 또는 약 이름' },
    add: { ru: '+ Добавить', uk: '+ Додати', en: '+ Add', es: '+ Añadir', de: '+ Hinzufügen', pt: '+ Adicionar', fr: '+ Ajouter', pl: '+ Dodaj', it: '+ Aggiungi', he: '+ הוספה', ja: '+ 追加', ko: '+ 추가' },
    master: { ru: 'Напоминания о приёме', uk: 'Нагадування про прийом', en: 'Intake reminders', es: 'Recordatorios de toma', de: 'Einnahme-Erinnerungen', pt: 'Lembretes de toma', fr: 'Rappels de prise', pl: 'Przypomnienia o przyjmowaniu', it: 'Promemoria di assunzione', he: 'תזכורות נטילה', ja: '服用の通知', ko: '복용 알림' },
    lock: { ru: 'На заблокированном экране — только время, без названий.', uk: 'На заблокованому екрані — лише час, без назв.', en: 'The lock screen shows only the time, never the names.', es: 'En la pantalla bloqueada solo se ve la hora, sin nombres.', de: 'Auf dem Sperrbildschirm steht nur die Uhrzeit, keine Namen.', pt: 'No ecrã bloqueado aparece só a hora, sem nomes.', fr: 'L’écran verrouillé n’affiche que l’heure, jamais les noms.', pl: 'Na ekranie blokady tylko godzina, bez nazw.', it: 'Sulla schermata di blocco solo l’ora, senza nomi.', he: 'במסך הנעול מוצגת רק השעה, בלי שמות.', ja: 'ロック画面には時刻だけを表示し、名前は出しません。', ko: '잠금 화면에는 이름 없이 시간만 표시됩니다.' },
    at_title: { ru: 'Приём в {t}', uk: 'Прийом о {t}', en: 'Your {t} intake', es: 'Tu toma de las {t}', de: 'Einnahme um {t}', pt: 'A sua toma das {t}', fr: 'Votre prise de {t}', pl: 'Przyjęcie o {t}', it: 'Assunzione delle {t}', he: 'הנטילה ב־{t}', ja: '{t} の服用', ko: '{t} 복용' },
    all_list: { ru: 'Весь список приёмов', uk: 'Весь список прийомів', en: 'See the whole schedule', es: 'Ver todas las tomas', de: 'Ganzen Plan ansehen', pt: 'Ver todas as tomas', fr: 'Voir toutes les prises', pl: 'Cała lista przyjmowania', it: 'Vedi tutte le assunzioni', he: 'כל לוח הנטילה', ja: '服用スケジュール全体', ko: '전체 복용 일정' },
    chapter: { ru: 'Приём сегодня', uk: 'Прийом сьогодні', en: 'Today’s intake', es: 'Tomas de hoy', de: 'Heutige Einnahme', pt: 'Tomas de hoje', fr: 'Prises du jour', pl: 'Dzisiejsze przyjmowanie', it: 'Assunzioni di oggi', he: 'נטילה היום', ja: '今日の服用', ko: '오늘의 복용' },
    teaser: { ru: 'Что и когда принять', uk: 'Що і коли прийняти', en: 'What to take and when', es: 'Qué tomar y cuándo', de: 'Was wann einnehmen', pt: 'O que tomar e quando', fr: 'Quoi prendre et quand', pl: 'Co i kiedy przyjąć', it: 'Cosa prendere e quando', he: 'מה ליטול ומתי', ja: '何をいつ飲むか', ko: '무엇을 언제 복용할지' },
    edit: { ru: 'Изменить время и сроки — «Мой профиль» → «Мои приёмы».', uk: 'Змінити час і терміни — «Мій профіль» → «Мої прийоми».', en: 'Change times and dates in My profile → My intake schedule.', es: 'Cambia horas y fechas en Mi perfil → Mis tomas.', de: 'Uhrzeiten und Daten änderst du unter Mein Profil → Meine Einnahmen.', pt: 'Altere horários e datas em Meu perfil → Minhas tomas.', fr: 'Modifiez heures et dates dans Mon profil → Mes prises.', pl: 'Godziny i daty zmienisz w Mój profil → Moje przyjmowanie.', it: 'Cambia orari e date in Il mio profilo → Le mie assunzioni.', he: 'שינוי שעות ותאריכים — «הפרופיל שלי» ← «לוח הנטילה שלי».', ja: '時刻や期間は「マイプロフィール」→「服用スケジュール」で変更できます。', ko: '시간과 기간은 «내 프로필» → «내 복용 일정»에서 바꿀 수 있습니다.' },
    offer_t: { ru: 'Напоминать о приёме?', uk: 'Нагадувати про прийом?', en: 'Remind you to take them?', es: '¿Te recordamos las tomas?', de: 'An die Einnahme erinnern?', pt: 'Lembrar das tomas?', fr: 'Vous rappeler les prises ?', pl: 'Przypominać o przyjmowaniu?', it: 'Ricordarti le assunzioni?', he: 'להזכיר לכם על הנטילה?', ja: '服用時刻に通知しますか？', ko: '복용 시간을 알려 드릴까요?' },
    offer_b: { ru: 'Пришлём короткое напоминание в указанное время. На заблокированном экране названий не будет — только время. Время и сроки можно поменять в профиле.', uk: 'Надішлемо коротке нагадування у вказаний час. На заблокованому екрані назв не буде — лише час. Час і терміни можна змінити в профілі.', en: 'We’ll send a short reminder at each time. The lock screen shows only the time, never the names. You can change times and dates in your profile.', es: 'Te enviaremos un recordatorio corto a cada hora. En la pantalla bloqueada solo se verá la hora, sin nombres. Puedes cambiar horas y fechas en tu perfil.', de: 'Wir senden zu jeder Uhrzeit eine kurze Erinnerung. Auf dem Sperrbildschirm steht nur die Uhrzeit, keine Namen. Uhrzeiten und Daten änderst du im Profil.', pt: 'Enviaremos um lembrete curto a cada hora. No ecrã bloqueado aparece só a hora, sem nomes. Pode alterar horários e datas no perfil.', fr: 'Nous enverrons un court rappel à chaque heure. L’écran verrouillé n’affiche que l’heure, jamais les noms. Heures et dates se modifient dans le profil.', pl: 'Wyślemy krótkie przypomnienie o każdej godzinie. Na ekranie blokady tylko godzina, bez nazw. Godziny i daty zmienisz w profilu.', it: 'Invieremo un breve promemoria a ogni orario. Sulla schermata di blocco solo l’ora, senza nomi. Orari e date si cambiano nel profilo.', he: 'נשלח תזכורת קצרה בכל שעה שנקבעה. במסך הנעול תופיע רק השעה, בלי שמות. אפשר לשנות שעות ותאריכים בפרופיל.', ja: '指定の時刻に短い通知を送ります。ロック画面には時刻だけで名前は出ません。時刻と期間はプロフィールで変更できます。', ko: '정해진 시간에 짧은 알림을 보냅니다. 잠금 화면에는 이름 없이 시간만 표시됩니다. 시간과 기간은 프로필에서 바꿀 수 있습니다.' },
    yes: { ru: 'Да, напоминать', uk: 'Так, нагадувати', en: 'Yes, remind me', es: 'Sí, recuérdame', de: 'Ja, erinnern', pt: 'Sim, lembrar', fr: 'Oui, me rappeler', pl: 'Tak, przypominaj', it: 'Sì, ricordamelo', he: 'כן, להזכיר', ja: 'はい、通知する', ko: '네, 알려 주세요' },
    no: { ru: 'Не нужно', uk: 'Не потрібно', en: 'No, thanks', es: 'No, gracias', de: 'Nein, danke', pt: 'Não, obrigado', fr: 'Non merci', pl: 'Nie, dziękuję', it: 'No, grazie', he: 'לא, תודה', ja: '不要', ko: '괜찮아요' },
    push: { ru: 'Ваш приём в {t} — откройте VIA·L', uk: 'Ваш прийом о {t} — відкрийте VIA·L', en: 'Your {t} intake — open VIA·L', es: 'Tu toma de las {t} — abre VIA·L', de: 'Deine Einnahme um {t} — öffne VIA·L', pt: 'A sua toma das {t} — abra a VIA·L', fr: 'Votre prise de {t} — ouvrez VIA·L', pl: 'Twoje przyjęcie o {t} — otwórz VIA·L', it: 'La tua assunzione delle {t} — apri VIA·L', he: 'הנטילה שלכם ב־{t} — פתחו את VIA·L', ja: '{t} の服用 — VIA·L を開く', ko: '{t} 복용 — VIA·L 열기' },
    step_l: { ru: 'Когда вы их принимаете', uk: 'Коли ви їх приймаєте', en: 'When you take them', es: 'Cuándo los tomas', de: 'Wann du sie einnimmst', pt: 'Quando os toma', fr: 'Quand vous les prenez', pl: 'Kiedy je przyjmujesz', it: 'Quando li prendi', he: 'מתי אתם נוטלים אותם', ja: '服用のタイミング', ko: '언제 복용하나요' },
    step_q: { ru: 'Время подставлено по правилам приёма — поменяйте под себя. Напоминания, сроки курса и отключение — в «Мой профиль» → «Мои приёмы».', uk: 'Час підставлено за правилами прийому — змініть під себе. Нагадування, терміни курсу й вимкнення — у «Мій профіль» → «Мої прийоми».', en: 'Times follow common intake rules — adjust them to your routine. Reminders, course dates and switching off are in My profile → My intake schedule.', es: 'La hora sigue las reglas habituales — ajústala a tu rutina. Recordatorios, fechas y desactivar: Mi perfil → Mis tomas.', de: 'Die Uhrzeit folgt üblichen Regeln — pass sie an deinen Alltag an. Erinnerungen, Kurdauer und Abschalten: Mein Profil → Meine Einnahmen.', pt: 'O horário segue as regras habituais — ajuste à sua rotina. Lembretes, datas e desligar: Meu perfil → Minhas tomas.', fr: 'L’heure suit les règles habituelles — adaptez-la à votre rythme. Rappels, dates de cure et désactivation : Mon profil → Mes prises.', pl: 'Godzina według typowych zasad — dopasuj do swojego dnia. Przypomnienia, daty i wyłączanie: Mój profil → Moje przyjmowanie.', it: 'L’orario segue le regole abituali — adattalo alla tua giornata. Promemoria, date e disattivazione: Il mio profilo → Le mie assunzioni.', he: 'השעה נקבעה לפי כללי נטילה מקובלים — התאימו אותה לשגרה שלכם. תזכורות, תאריכי קורס וכיבוי — ב«הפרופיל שלי» ← «לוח הנטילה שלי».', ja: '時刻は一般的な服用ルールに沿っています。生活に合わせて変更してください。通知・期間・オフは「マイプロフィール」→「服用スケジュール」で。', ko: '시간은 일반적인 복용 원칙에 따랐습니다. 생활에 맞게 바꿔 주세요. 알림·기간·끄기는 «내 프로필» → «내 복용 일정»에서.' },
    done_btn: { ru: 'Принято', uk: 'Прийнято', en: 'Taken', es: 'Tomado', de: 'Eingenommen', pt: 'Tomado', fr: 'Pris', pl: 'Przyjęte', it: 'Preso', he: 'נלקח', ja: '服用済み', ko: '복용함' },
    mark_btn: { ru: 'Отметить', uk: 'Позначити', en: 'Mark', es: 'Marcar', de: 'Abhaken', pt: 'Marcar', fr: 'Cocher', pl: 'Odhacz', it: 'Segna', he: 'לסמן', ja: '記録する', ko: '체크' },
    all_btn: { ru: 'Отметить всё как принятое', uk: 'Позначити все як прийняте', en: 'Mark all as taken', es: 'Marcar todo como tomado', de: 'Alles als eingenommen markieren', pt: 'Marcar tudo como tomado', fr: 'Tout marquer comme pris', pl: 'Oznacz wszystko jako przyjęte', it: 'Segna tutto come preso', he: 'לסמן הכול כנלקח', ja: 'すべて服用済みにする', ko: '모두 복용함으로 표시' },
    count: { ru: 'Принято {n} из {m}', uk: 'Прийнято {n} з {m}', en: '{n} of {m} taken', es: '{n} de {m} tomados', de: '{n} von {m} eingenommen', pt: '{n} de {m} tomados', fr: '{n} sur {m} pris', pl: 'Przyjęte: {n} z {m}', it: '{n} su {m} presi', he: 'נלקחו {n} מתוך {m}', ja: '{m}件中{n}件服用済み', ko: '{m}개 중 {n}개 복용' },
    cyc_days: { ru: 'Дни цикла', uk: 'Дні циклу', en: 'Cycle days', es: 'Días del ciclo', de: 'Zyklustage', pt: 'Dias do ciclo', fr: 'Jours du cycle', pl: 'Dni cyklu', it: 'Giorni del ciclo', he: 'ימי המחזור', ja: '周期の日', ko: '주기 일차' },
    cyc_hint: { ru: 'Пусто — каждый день. Например, прогестерон с 15-го по 28-й день.', uk: 'Порожньо — щодня. Наприклад, прогестерон з 15-го по 28-й день.', en: 'Empty — every day. For example, progesterone on days 15–28.', es: 'Vacío — todos los días. Por ejemplo, progesterona del día 15 al 28.', de: 'Leer — jeden Tag. Zum Beispiel Progesteron an Tag 15–28.', pt: 'Vazio — todos os dias. Por exemplo, progesterona do dia 15 ao 28.', fr: 'Vide — tous les jours. Par exemple, progestérone du 15e au 28e jour.', pl: 'Puste — codziennie. Na przykład progesteron od 15. do 28. dnia.', it: 'Vuoto — ogni giorno. Ad esempio, progesterone dal 15° al 28° giorno.', he: 'ריק — כל יום. למשל, פרוגסטרון בימים 15–28.', ja: '空欄＝毎日。例：プロゲステロンは15〜28日目。', ko: '비우면 매일. 예: 프로게스테론 15~28일째.' },
    cyc_need: { ru: 'Чтобы напоминать по дням цикла, укажите в профиле дату начала последних месячных и длину цикла.', uk: 'Щоб нагадувати за днями циклу, вкажіть у профілі дату початку останніх місячних і довжину циклу.', en: 'To remind you by cycle day, add the start date of your last period and your cycle length in your profile.', es: 'Para recordarte por días del ciclo, añade en tu perfil la fecha de inicio de tu última regla y la duración del ciclo.', de: 'Für Erinnerungen nach Zyklustag trage im Profil den Beginn deiner letzten Periode und die Zykluslänge ein.', pt: 'Para lembrar pelos dias do ciclo, indique no perfil a data de início da última menstruação e a duração do ciclo.', fr: 'Pour un rappel selon le jour du cycle, indiquez dans le profil le début de vos dernières règles et la durée du cycle.', pl: 'Aby przypominać według dni cyklu, podaj w profilu datę początku ostatniej miesiączki i długość cyklu.', it: 'Per ricordarti in base al giorno del ciclo, inserisci nel profilo l’inizio dell’ultimo ciclo e la sua durata.', he: 'כדי לקבל תזכורת לפי ימי המחזור, הוסיפו בפרופיל את תאריך תחילת הווסת האחרונה ואת אורך המחזור.', ja: '周期の日で通知するには、プロフィールに前回の生理開始日と周期の長さを入力してください。', ko: '주기 일차로 알림을 받으려면 프로필에 마지막 생리 시작일과 주기 길이를 입력하세요.' },
    cyc_on: { ru: 'Сегодня {d}-й день цикла — приём сегодня есть.', uk: 'Сьогодні {d}-й день циклу — прийом сьогодні є.', en: 'Today is cycle day {d} — take it today.', es: 'Hoy es el día {d} del ciclo — hoy toca.', de: 'Heute ist Zyklustag {d} — heute einnehmen.', pt: 'Hoje é o dia {d} do ciclo — hoje toma.', fr: 'Aujourd’hui, jour {d} du cycle — prise aujourd’hui.', pl: 'Dziś {d}. dzień cyklu — dziś przyjmujesz.', it: 'Oggi è il giorno {d} del ciclo — oggi si prende.', he: 'היום יום {d} במחזור — נוטלים היום.', ja: '今日は周期{d}日目。今日は服用日です。', ko: '오늘은 주기 {d}일째 — 오늘 복용합니다.' },
    cyc_off: { ru: 'Сегодня {d}-й день цикла — сегодня приёма нет.', uk: 'Сьогодні {d}-й день циклу — сьогодні прийому немає.', en: 'Today is cycle day {d} — not today.', es: 'Hoy es el día {d} del ciclo — hoy no toca.', de: 'Heute ist Zyklustag {d} — heute nicht.', pt: 'Hoje é o dia {d} do ciclo — hoje não.', fr: 'Aujourd’hui, jour {d} du cycle — pas de prise.', pl: 'Dziś {d}. dzień cyklu — dziś bez przyjmowania.', it: 'Oggi è il giorno {d} del ciclo — oggi no.', he: 'היום יום {d} במחזור — לא היום.', ja: '今日は周期{d}日目。今日は服用しません。', ko: '오늘은 주기 {d}일째 — 오늘은 복용하지 않습니다.' },
    st_today: { ru: 'Сегодня вы начинаете приём: {n}.', uk: 'Сьогодні ви починаєте прийом: {n}.', en: 'Today you start taking: {n}.', es: 'Hoy empiezas a tomar: {n}.', de: 'Heute beginnst du mit: {n}.', pt: 'Hoje começa a tomar: {n}.', fr: 'Aujourd’hui, vous commencez : {n}.', pl: 'Dziś zaczynasz przyjmować: {n}.', it: 'Oggi inizi a prendere: {n}.', he: 'היום מתחילים ליטול: {n}.', ja: '今日から服用開始：{n}', ko: '오늘부터 복용 시작: {n}' },
    st_tom: { ru: 'Завтра у вас начинается приём: {n}. Проверьте, есть ли он у вас; если нет — купите.', uk: 'Завтра у вас починається прийом: {n}. Перевірте, чи є він у вас; якщо ні — купіть.', en: 'Tomorrow you start taking: {n}. Check you have it at home; if not, buy it.', es: 'Mañana empiezas a tomar: {n}. Comprueba que lo tienes; si no, cómpralo.', de: 'Morgen beginnst du mit: {n}. Prüfe, ob du es zu Hause hast; wenn nicht, kauf es.', pt: 'Amanhã começa a tomar: {n}. Verifique se o tem em casa; se não, compre.', fr: 'Demain, vous commencez : {n}. Vérifiez que vous l’avez ; sinon, achetez-le.', pl: 'Jutro zaczynasz przyjmować: {n}. Sprawdź, czy masz go w domu; jeśli nie — kup.', it: 'Domani inizi a prendere: {n}. Controlla di averlo in casa; se no, compralo.', he: 'מחר מתחילים ליטול: {n}. בדקו שיש לכם בבית; אם לא — קנו.', ja: '明日から服用開始：{n}。手元にあるか確認し、なければ購入してください。', ko: '내일부터 복용 시작: {n}. 집에 있는지 확인하고, 없으면 구입하세요.' },
    // Уведомления по дням цикла — С НАЗВАНИЕМ (решение владельца 2026-12-03: «в уведомлении было написано
    // «прогестерон»»). Это исключение из правила «на заблокированном экране без названий» — только для них.
    push_start: { ru: 'Сегодня вы начинаете приём: {n} ({t})', uk: 'Сьогодні ви починаєте прийом: {n} ({t})', en: 'Today you start taking: {n} ({t})', es: 'Hoy empiezas a tomar: {n} ({t})', de: 'Heute beginnst du mit: {n} ({t})', pt: 'Hoje começa a tomar: {n} ({t})', fr: 'Aujourd’hui, vous commencez : {n} ({t})', pl: 'Dziś zaczynasz przyjmować: {n} ({t})', it: 'Oggi inizi a prendere: {n} ({t})', he: 'היום מתחילים ליטול: {n} ({t})', ja: '今日から服用開始：{n}（{t}）', ko: '오늘부터 복용 시작: {n} ({t})' },
    push_pre: { ru: 'Завтра у вас должен начаться приём: {n}. Проверьте, есть ли он у вас; если нет — купите.', uk: 'Завтра у вас має початися прийом: {n}. Перевірте, чи є він у вас; якщо ні — купіть.', en: 'Tomorrow you start taking: {n}. Check you have it; if not, buy it.', es: 'Mañana empiezas a tomar: {n}. Comprueba que lo tienes; si no, cómpralo.', de: 'Morgen beginnst du mit: {n}. Prüfe, ob du es hast; wenn nicht, kauf es.', pt: 'Amanhã começa a tomar: {n}. Verifique se o tem; se não, compre.', fr: 'Demain, vous commencez : {n}. Vérifiez que vous l’avez ; sinon, achetez-le.', pl: 'Jutro zaczynasz przyjmować: {n}. Sprawdź, czy masz; jeśli nie — kup.', it: 'Domani inizi a prendere: {n}. Controlla di averlo; se no, compralo.', he: 'מחר מתחילים ליטול: {n}. בדקו שיש לכם; אם לא — קנו.', ja: '明日から服用開始：{n}。手元にあるか確認し、なければ購入を。', ko: '내일부터 복용 시작: {n}. 있는지 확인하고, 없으면 구입하세요.' },
    spec: { ru: 'от специалиста', uk: 'від спеціаліста', en: 'from your specialist', es: 'de tu especialista', de: 'von deiner Fachperson', pt: 'do seu especialista', fr: 'de votre spécialiste', pl: 'od specjalisty', it: 'dal tuo specialista', he: 'מהמומחה', ja: '専門家より', ko: '전문가 지정' },
  };
  var TIPS = {
    fast_iron: { ru: 'натощак, запить водой; врозь с кофе, чаем и кальцием', uk: 'натще, запити водою; окремо від кави, чаю та кальцію', en: 'on an empty stomach with water; apart from coffee, tea and calcium', es: 'en ayunas con agua; lejos del café, el té y el calcio', de: 'nüchtern mit Wasser; getrennt von Kaffee, Tee und Kalzium', pt: 'em jejum com água; longe de café, chá e cálcio', fr: 'à jeun avec de l’eau ; à distance du café, du thé et du calcium', pl: 'na czczo, popić wodą; osobno od kawy, herbaty i wapnia', it: 'a digiuno con acqua; lontano da caffè, tè e calcio', he: 'על קיבה ריקה עם מים; בנפרד מקפה, תה וסידן', ja: '空腹時に水で。コーヒー・お茶・カルシウムとは時間をずらす', ko: '공복에 물과 함께, 커피·차·칼슘과는 시간을 두고' },
    fast_thyroid: { ru: 'натощак, за 30–60 минут до завтрака, только вода; кофе — позже', uk: 'натще, за 30–60 хвилин до сніданку, лише вода; кава — пізніше', en: 'on an empty stomach, 30–60 min before breakfast, water only; coffee later', es: 'en ayunas, 30–60 min antes del desayuno, solo agua; el café, después', de: 'nüchtern, 30–60 Min. vor dem Frühstück, nur Wasser; Kaffee später', pt: 'em jejum, 30–60 min antes do pequeno-almoço, só água; café depois', fr: 'à jeun, 30–60 min avant le petit-déjeuner, eau seulement ; café plus tard', pl: 'na czczo, 30–60 min przed śniadaniem, tylko woda; kawa później', it: 'a digiuno, 30–60 min prima della colazione, solo acqua; caffè dopo', he: 'על קיבה ריקה, 30–60 דקות לפני ארוחת הבוקר, רק מים; קפה אחר כך', ja: '空腹時、朝食の30〜60分前に水だけで。コーヒーはあとで', ko: '공복에 아침 식사 30~60분 전, 물로만. 커피는 나중에' },
    fat_meal: { ru: 'с едой, где есть жир — обычно самый плотный приём пищи', uk: 'з їжею, де є жир — зазвичай найситніший прийом їжі', en: 'with a meal that contains fat — usually your main meal', es: 'con una comida que tenga grasa — normalmente la principal', de: 'zu einer fetthaltigen Mahlzeit — meist der Hauptmahlzeit', pt: 'com uma refeição com gordura — normalmente a principal', fr: 'avec un repas contenant des graisses — souvent le repas principal', pl: 'z posiłkiem zawierającym tłuszcz — zwykle głównym', it: 'con un pasto che contiene grassi — di solito il principale', he: 'עם ארוחה שיש בה שומן — בדרך כלל הארוחה העיקרית', ja: '脂質を含む食事と一緒に（多くは一日で一番しっかりした食事）', ko: '지방이 있는 식사와 함께(보통 가장 든든한 끼니)' },
    evening: { ru: 'вечером, за час-два до сна', uk: 'увечері, за годину-дві до сну', en: 'in the evening, 1–2 hours before bed', es: 'por la noche, 1–2 horas antes de dormir', de: 'abends, 1–2 Stunden vor dem Schlafen', pt: 'à noite, 1–2 horas antes de dormir', fr: 'le soir, 1 à 2 heures avant le coucher', pl: 'wieczorem, 1–2 godziny przed snem', it: 'la sera, 1–2 ore prima di dormire', he: 'בערב, שעה–שעתיים לפני השינה', ja: '夜、就寝の1〜2時間前', ko: '저녁, 잠들기 1~2시간 전' },
    between: { ru: 'между едой, если переносится; врозь с железом', uk: 'між їжею, якщо переноситься; окремо від заліза', en: 'between meals if tolerated; apart from iron', es: 'entre comidas si se tolera; lejos del hierro', de: 'zwischen den Mahlzeiten, wenn verträglich; getrennt von Eisen', pt: 'entre refeições, se tolerar; longe do ferro', fr: 'entre les repas si bien toléré ; à distance du fer', pl: 'między posiłkami, jeśli dobrze tolerowany; osobno od żelaza', it: 'lontano dai pasti se tollerato; separato dal ferro', he: 'בין הארוחות אם זה נסבל; בנפרד מברזל', ja: '胃に合えば食間に。鉄とは時間をずらす', ko: '속이 괜찮다면 식간에, 철분과는 시간을 두고' },
    breakfast: { ru: 'утром, с завтраком', uk: 'зранку, зі сніданком', en: 'in the morning, with breakfast', es: 'por la mañana, con el desayuno', de: 'morgens, zum Frühstück', pt: 'de manhã, com o pequeno-almoço', fr: 'le matin, avec le petit-déjeuner', pl: 'rano, ze śniadaniem', it: 'al mattino, con la colazione', he: 'בבוקר, עם ארוחת הבוקר', ja: '朝、朝食と一緒に', ko: '아침, 아침 식사와 함께' },
    prescribed: { ru: 'как назначил врач', uk: 'як призначив лікар', en: 'as your doctor prescribed', es: 'según indicó tu médico', de: 'wie ärztlich verordnet', pt: 'conforme o médico indicou', fr: 'selon la prescription du médecin', pl: 'zgodnie z zaleceniem lekarza', it: 'come prescritto dal medico', he: 'לפי הוראות הרופא', ja: '医師の指示どおりに', ko: '의사 처방대로' },
  };
  function T(k) { return L(TX[k]); }

  // Вписанное своим текстом («Vitamina D, Magnesio») хранится как набрано — и после смены языка
  // приложения висело на чужом языке (немецкий интерфейс, скрин владельца 2026-12-05). Узнаваемые
  // добавки показываем на языке интерфейса; незнакомое — как вписал человек. Хранимое имя не трогаем.
  //            ru            uk            en              es              de              pt              fr               pl                       it              he             ja                ko
  var NM = {
    magnesium: ['Магний', 'Магній', 'Magnesium', 'Magnesio', 'Magnesium', 'Magnésio', 'Magnésium', 'Magnez', 'Magnesio', 'מגנזיום', 'マグネシウム', '마그네슘'],
    zinc: ['Цинк', 'Цинк', 'Zinc', 'Zinc', 'Zink', 'Zinco', 'Zinc', 'Cynk', 'Zinco', 'אבץ', '亜鉛', '아연'],
    iron: ['Железо', 'Залізо', 'Iron', 'Hierro', 'Eisen', 'Ferro', 'Fer', 'Żelazo', 'Ferro', 'ברזל', '鉄', '철분'],
    omega3: ['Омега-3', 'Омега-3', 'Omega-3', 'Omega-3', 'Omega-3', 'Ômega-3', 'Oméga-3', 'Omega-3', 'Omega-3', 'אומגה 3', 'オメガ3', '오메가-3'],
    collagen: ['Коллаген', 'Колаген', 'Collagen', 'Colágeno', 'Kollagen', 'Colágeno', 'Collagène', 'Kolagen', 'Collagene', 'קולגן', 'コラーゲン', '콜라겐'],
    probiotics: ['Пробиотики', 'Пробіотики', 'Probiotics', 'Probióticos', 'Probiotika', 'Probióticos', 'Probiotiques', 'Probiotyki', 'Probiotici', 'פרוביוטיקה', 'プロバイオティクス', '프로바이오틱스'],
    b_complex: ['B-комплекс', 'B-комплекс', 'B-complex', 'Complejo B', 'B-Komplex', 'Complexo B', 'Complexe B', 'B-kompleks', 'Complesso B', 'קומפלקס B', 'Bコンプレックス', 'B 복합'],
    resveratrol: ['Ресвератрол', 'Ресвератрол', 'Resveratrol', 'Resveratrol', 'Resveratrol', 'Resveratrol', 'Resvératrol', 'Resweratrol', 'Resveratrolo', 'רסברטרול', 'レスベラトロール', '레스베라트롤'],
    melatonin: ['Мелатонин', 'Мелатонін', 'Melatonin', 'Melatonina', 'Melatonin', 'Melatonina', 'Mélatonine', 'Melatonina', 'Melatonina', 'מלטונין', 'メラトニン', '멜라토닌'],
    coq10: ['Коэнзим Q10', 'Коензим Q10', 'Coenzyme Q10', 'Coenzima Q10', 'Coenzym Q10', 'Coenzima Q10', 'Coenzyme Q10', 'Koenzym Q10', 'Coenzima Q10', 'קו-אנזים Q10', 'コエンザイムQ10', '코엔자임 Q10'],
    antidep: ['Антидепрессанты', 'Антидепресанти', 'Antidepressants', 'Antidepresivos', 'Antidepressiva', 'Antidepressivos', 'Antidépresseurs', 'Leki przeciwdepresyjne', 'Antidepressivi', 'נוגדי דיכאון', '抗うつ薬', '항우울제'],
  };
  var NM_LANGS = ['ru', 'uk', 'en', 'es', 'de', 'pt', 'fr', 'pl', 'it', 'he', 'ja', 'ko'];
  var VIT = ['Витамин', 'Вітамін', 'Vitamin', 'Vitamina', 'Vitamin', 'Vitamina', 'Vitamine', 'Witamina', 'Vitamina', 'ויטמין', 'ビタミン', '비타민'];
  var NM_EXTRA = { resveratrolum: 'resveratrol', coq10: 'coq10', q10: 'coq10', ubiquinol: 'coq10', omega: 'omega3', omega3: 'omega3',
    bcomplex: 'b_complex', complexob: 'b_complex', complejob: 'b_complex', antidepressant: 'antidep', zinco: 'zinc' };
  var nmNorm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ''); };
  var NM_IDX = null;
  function locName(n) {
    try {
      var li = NM_LANGS.indexOf((typeof lang !== 'undefined' && lang) || 'en'); if (li < 0) li = 2;
      var raw = String(n || '').trim();
      // «Vitamina D», «Vitamin D3», «Вітамін B12» → слово «витамин» на языке интерфейса + буква как есть
      var vm = raw.normalize('NFD').replace(/[̀-ͯ]/g, '')
        .match(/^(vitamin[ae]?|witamina|витамин|вітамін|ויטמין|ビタミン|비타민)[\s-]*([a-kA-K][0-9]{0,2})$/i);
      if (vm) return VIT[li] + (li === 10 ? '' : ' ') + vm[2].toUpperCase();
      if (!NM_IDX) {
        NM_IDX = {};
        Object.keys(NM).forEach(function (k) { NM[k].forEach(function (v) { NM_IDX[nmNorm(v)] = k; }); });
        Object.keys(NM_EXTRA).forEach(function (k) { NM_IDX[k] = NM_EXTRA[k]; });
      }
      var k = NM_IDX[nmNorm(raw)];
      return k ? NM[k][li] : raw;
    } catch (e) { return n; }
  }
  window._ikName = function (it) { return locName(it && it.name); };

  // ── хранилище ──
  window._ikGet = function () {
    try { var o = JSON.parse(localStorage.getItem(KEY()) || 'null'); if (o && Array.isArray(o.items)) return o; } catch (e) {}
    return { items: [], on: false, asked: false };
  };
  window._ikSave = function (o) { try { localStorage.setItem(KEY(), JSON.stringify(o)); } catch (e) {} };

  // Календарная дата (без сдвига «дня VIA·L» на 4:00 — курс кончается по календарю).
  function ymd(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function activeOn(it, day) { return (!it.start || it.start <= day) && (!it.end || it.end >= day) && cycOn(it, day); }

  // ── Дни цикла (2026-12-03, владелец): эстроген и прогестерон пьют по дням цикла (например, прогестерон 15–28).
  // it.cs / it.ce — первый и последний день цикла (1–45); 0 — каждый день. День цикла считаем от даты начала
  // последних месячных и длины цикла из профиля (те же поля, что «Цикл сегодня»). Нет этих данных — по дням
  // цикла не напоминаем (иначе звенело бы каждый день), а в строке просим их указать.
  // Отметка «Сегодня начались месячные» пишет новую дату → _cycSetLast вызывает _ikArm, расписание сдвигается.
  function cycP() {
    try {
      var P = JSON.parse(localStorage.getItem(PROF()) || '{}') || {}, len = parseInt(P.cyclelen, 10) || 28;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(P.lastperiod || '') || len < 20 || len > 45) return null;
      return { s: P.lastperiod, len: len };
    } catch (e) { return null; }
  }
  function cycDay(ds, c) {
    c = c || cycP(); if (!c) return 0;
    var diff = Math.round((new Date(ds + 'T00:00:00') - new Date(c.s + 'T00:00:00')) / 86400000);
    return (isFinite(diff) && diff >= 0) ? diff % c.len + 1 : 0;
  }
  function hasCyc(it) { return it.cs > 0 && it.ce > 0; }
  function cycOn(it, ds) {
    if (!hasCyc(it)) return true;
    var d = cycDay(ds); if (!d) return false;
    return it.cs <= it.ce ? (d >= it.cs && d <= it.ce) : (d >= it.cs || d <= it.ce);
  }
  // Поле «Дни цикла» показываем у эстрогена, прогестерона, гормональных средств и у вписанных с такими названиями.
  var CYC_NAME = /эстр|естр|estr|oestr|östr|прогест|progest|утрож|дюфаст|duphast|utroges|фемост|femost|дивигел|divigel|овестин|ovestin/i;
  function cycCan(it) { return hasCyc(it) || /^(estrogen|progesterone|cycle_factor|hrt)$/.test(it.key || '') || CYC_NAME.test(it.name || ''); }
  function addDays(ds, n) { var d = new Date(ds + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  // Что начинается в этот день по циклу (первый день диапазона, в пределах сроков «С / По»).
  function startsOn(ds) {
    var c = cycP(); if (!c) return [];
    return _ikGet().items.filter(function (it) {
      return hasCyc(it) && cycDay(ds, c) === it.cs && (!it.start || it.start <= ds) && (!it.end || it.end >= ds);
    });
  }
  // Плашка «сегодня начинаете / завтра начинается — проверьте, есть ли, если нет — купите» (лист приёма и «Сегодня»).
  window._ikNotice = function () {
    try {
      var today = ymd(), nm = function (a) { return a.map(function (it) { return locName(it.name); }).join(', '); };
      var a = startsOn(today), b = startsOn(addDays(today, 1)), h = '';
      var box = function (s) { return '<div onclick="_ikOpen()" style="cursor:pointer;margin:6px 0 10px;padding:10px 12px;border-radius:12px;border:1px solid rgba(244,114,182,.45);background:rgba(244,114,182,.08);color:var(--t1);font-size:var(--fs-cap);line-height:1.55;">🌸 ' + _esc(s) + '</div>'; };
      if (a.length) h += box(T('st_today').replace('{n}', nm(a)));
      if (b.length) h += box(T('st_tom').replace('{n}', nm(b)));
      return h;
    } catch (e) { return ''; }
  };
  window._ikActiveOn = function (day) {
    var d = day || ymd();
    return _ikGet().items.filter(function (it) { return activeOn(it, d); })
      .sort(function (a, b) { return String(a.time).localeCompare(String(b.time)); });
  };

  // ── «Принято» (2026-11-08, слово владельца): человек отмечает приём, а не просто смахивает напоминание, —
  // днём можно свериться, что уже выпито. Хранится по календарному дню: {день: {id приёма: 'ЧЧ:ММ' отметки}},
  // держим 14 дней. Только на устройстве, никуда не отправляется.
  var DONE = function () { return CFG().prefix + '_intake_done'; };
  function doneAll() { try { return JSON.parse(localStorage.getItem(DONE()) || '{}') || {}; } catch (e) { return {}; } }
  function doneDay(day) { return doneAll()[day || ymd()] || {}; }
  function hm(d) { return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function doneSet(ids, on) {
    var all = doneAll(), day = ymd(), d = all[day] || {}, now = hm(new Date());
    ids.forEach(function (id) { if (on) d[id] = d[id] || now; else delete d[id]; });
    all[day] = d;
    Object.keys(all).sort().slice(0, -14).forEach(function (k) { delete all[k]; });
    try { localStorage.setItem(DONE(), JSON.stringify(all)); } catch (e) {}
  }
  window._ikDone = function (id) { return doneDay()[id] || ''; };
  window._ikDoneCount = function () {
    var its = _ikActiveOn(), d = doneDay();
    return { n: its.filter(function (it) { return d[it.id]; }).length, m: its.length };
  };
  // Отметить все приёмы этого времени (кнопка «Принято» в уведомлении).
  window._ikMarkAt = function (t) {
    var ids = _ikActiveOn().filter(function (it) { return it.time === t; }).map(function (it) { return it.id; });
    if (ids.length) doneSet(ids, true);
    return ids.length;
  };
  function refresh() {
    try { if (typeof _rdIntake === 'function') _rdIntake(); } catch (e) {}
    try { var m = document.getElementById('circModal'); if (m && m.classList.contains('open') && document.getElementById('ik-sheet')) window._ikOpen(window.__ikAt); } catch (e) {}
  }
  window._ikToggleDone = function (id, ev) {
    try { if (ev) ev.stopPropagation(); } catch (e) {}
    doneSet([id], !window._ikDone(id)); refresh();
  };
  window._ikMarkList = function (ids) { doneSet(String(ids || '').split(',').filter(Boolean), true); refresh(); };
  // Кружок-галочка: пустой — не принято; золотой с ✓ — принято (и во сколько отметили).
  window._ikCheck = function (it, big) {
    var at = window._ikDone(it.id), id = _esc(it.id);
    var sz = big ? 30 : 26;
    return '<button type="button" onclick="_ikToggleDone(\'' + id + '\',event)" aria-pressed="' + (at ? 'true' : 'false') + '" aria-label="' + _esc(T('done_btn')) + '"'
      + ' style="flex:0 0 auto;margin-left:auto;display:flex;align-items:center;gap:6px;background:none;border:none;padding:4px 0 4px 8px;cursor:pointer;font-family:inherit;color:' + (at ? 'var(--gold-lt)' : 'var(--t3)') + ';font-size:var(--fs-cap);white-space:nowrap;">'
      + (big ? '<span>' + (at ? _esc(at) : _esc(T('mark_btn'))) + '</span>' : (at ? '<span>' + _esc(at) + '</span>' : ''))
      + '<span style="width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:' + (big ? 17 : 15) + 'px;line-height:1;'
      + (at ? 'background:var(--gold-lt);color:#1a1712;border:1px solid var(--gold-lt);' : 'border:1.5px solid rgba(226,185,90,.55);color:transparent;') + '">✓</span></button>';
  };

  function chipName(id) {
    try {
      var lb = document.querySelector('label[for="' + id + '"]');
      // эмодзи в начале подписи («💊 Магний») в список не тащим
      return lb ? lb.textContent.replace(/^[^\p{L}\p{N}]+/u, '').trim() : '';
    } catch (e) { return ''; }
  }
  function splitNames(s) {
    return String(s || '').split(/[,;\n]+/).map(function (x) { return x.trim().slice(0, 60); }).filter(Boolean).slice(0, 15);
  }

  // Список из профиля. Строки, заведённые по галочке (src 'auto'), исчезают вместе с галочкой;
  // вписанное руками (src 'self') и назначенное специалистом (src 'spec') синхронизация не трогает.
  // Время, сроки и «напоминать» у уже существующей строки сохраняются — пересборка их не сбрасывает.
  function wantFrom(sup, meds, suppOther, medsOther) {
    var want = [];   // {key, name, rx}
    SUP_IDS.forEach(function (id) {
      var el = document.getElementById(id), v = el ? el.value : '';
      if (v && sup.indexOf(v) >= 0) want.push({ key: v, name: chipName(id) || v });
    });
    MED_IDS.forEach(function (id) {
      var el = document.getElementById(id), v = el ? el.value : '';
      if (v && meds.indexOf(v) >= 0) want.push({ key: v, name: chipName(id) || v, rx: 1 });
    });
    splitNames(suppOther).forEach(function (n) { want.push({ key: 'txt:' + n.toLowerCase(), name: n }); });
    splitNames(medsOther).forEach(function (n) { want.push({ key: 'txt:' + n.toLowerCase(), name: n, rx: 1 }); });
    return want;
  }
  function newItem(w, time) {
    var r = RULES[w.key] || { t: '08:00', tip: w.rx ? 'prescribed' : 'breakfast' };
    return { id: 'ik' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), key: w.key, name: w.name,
      time: time || r.t, tip: r.tip, start: ymd(), end: '', remind: true, src: 'auto' };
  }
  window._ikSync = function (P) {
    try {
      if (!P) { try { P = JSON.parse(localStorage.getItem(PROF()) || '{}') || {}; } catch (e) { P = {}; } }
      var want = wantFrom(Array.isArray(P.supplements) ? P.supplements : [], Array.isArray(P.meds) ? P.meds : [],
        P.supp_other, P.meds_other);

      var o = _ikGet(), keep = [], seen = {};
      o.items.forEach(function (it) {
        if (it.src !== 'auto') { keep.push(it); return; }
        var w = want.filter(function (x) { return x.key === it.key; })[0];
        if (w) { it.name = w.name; keep.push(it); seen[it.key] = 1; }   // имя обновляем: язык интерфейса мог смениться
      });
      want.forEach(function (w) {
        if (seen[w.key]) return;
        if (keep.some(function (it) { return it.key === w.key; })) return;
        keep.push(newItem(w)); seen[w.key] = 1;
      });
      o.items = keep; _ikSave(o);
    } catch (e) {}
  };

  // ── опросник: «Когда вы их принимаете» — время каждого прямо на шаге добавок ──
  // Строки строятся по ЖИВЫМ галочкам и полям шага, до сохранения профиля. Выбранное время сразу
  // пишется в «Мои приёмы» (строка заводится, если её ещё нет), и сохранение профиля его не сбросит.
  function liveChecked(ids) {
    return ids.map(function (id) { var el = document.getElementById(id); return (el && el.checked) ? el.value : ''; }).filter(Boolean);
  }
  function liveVal(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  window._ikStepRender = function () {
    try {
      var box = document.getElementById('ik-step'); if (!box) return;
      var want = wantFrom(liveChecked(SUP_IDS), liveChecked(MED_IDS), liveVal('supp_other'),
        (document.getElementById('med5') && document.getElementById('med5').checked) ? liveVal('meds_other') : '');
      if (!want.length) { box.innerHTML = ''; box.style.display = 'none'; return; }
      var items = _ikGet().items, rows = '';
      want.forEach(function (w) {
        var it = items.filter(function (x) { return x.key === w.key; })[0];
        var tm = (it && it.time) || (RULES[w.key] ? RULES[w.key].t : '08:00');
        var ek = _esc(w.key).replace(/'/g, '');
        rows += '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--b1);">'
          + '<span style="font-size:var(--fs-body);color:var(--t1);flex:1 1 auto;min-width:0;overflow-wrap:anywhere;">' + _esc(locName(w.name)) + '</span>'
          + '<input type="time" class="manual-input" value="' + _esc(tm) + '" onchange="_ikSetTime(\'' + ek + '\',this.value)" style="width:118px;flex:0 0 auto;">'
          + '</div>';
      });
      box.style.display = 'block';
      box.innerHTML = '<div class="divider"></div><div class="input-group"><label>' + _esc(T('step_l')) + '</label>'
        + '<div class="q-prompt">' + _esc(T('step_q')) + '</div>' + rows + '</div>';
    } catch (e) {}
  };
  window._ikSetTime = function (key, v) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v || '')) return;
    var o = _ikGet(), it = o.items.filter(function (x) { return x.key === key; })[0];
    if (!it) {
      var w = wantFrom(liveChecked(SUP_IDS), liveChecked(MED_IDS), liveVal('supp_other'), liveVal('meds_other'))
        .filter(function (x) { return x.key === key; })[0];
      if (!w) return;
      it = newItem(w, v); o.items.push(it);
    }
    it.time = v; _ikSave(o); _ikArm();
  };

  // Протокол специалиста (только EXPERT, /expert/intake). Строки специалиста заменяются целиком
  // при каждой загрузке: специалист правит протокол в кабинете, клиент видит свежий. Клиент может
  // только выключить напоминание — этот выбор переживает обновление (сверка по названию).
  // Время: точное из кабинета, иначе по словам «утро/обед/вечер/перед сном» на любом из языков.
  function timeFromWords(s) {
    s = String(s || '').toLowerCase();
    if (/\b\d{1,2}:\d{2}\b/.test(s)) { var m = s.match(/\b(\d{1,2}):(\d{2})\b/); return String(m[1]).padStart(2, '0') + ':' + m[2]; }
    if (/сон|сну|sleep|bed|noche|schlaf|coucher|sen|dormir|notte/.test(s)) return '21:30';
    if (/веч|вечер|evening|tarde|abend|soir|wiecz|sera|noite/.test(s)) return '19:00';
    if (/обед|обід|день|lunch|midday|almuerzo|mittag|déjeuner|obiad|pranzo|almoço/.test(s)) return '13:00';
    return '08:00';
  }
  window._ikMergeSpec = function (rows) {
    try {
      var o = _ikGet(), muted = {};
      o.items.forEach(function (it) { if (it.src === 'spec' && it.remind === false) muted[String(it.name).toLowerCase()] = 1; });
      var keep = o.items.filter(function (it) { return it.src !== 'spec'; });
      (Array.isArray(rows) ? rows : []).slice(0, 30).forEach(function (r, i) {
        var n = String(r.name || '').trim().slice(0, 80); if (!n) return;
        keep.push({ id: 'sp' + i + '_' + n.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 20), key: 'spec:' + n.toLowerCase(), name: n,
          dose: String(r.dose || '').slice(0, 60), note: String(r.note || '').slice(0, 200),
          time: /^([01]\d|2[0-3]):[0-5]\d$/.test(r.time || '') ? r.time : timeFromWords(r.timing),
          start: r.start || '', end: r.end || '', remind: r.remind !== false && !muted[n.toLowerCase()], src: 'spec' });
      });
      o.items = keep; _ikSave(o);
    } catch (e) {}
  };

  // Для ИИ-памятки: что и во сколько человек принимает сегодня — модель вплетает это в главы
  // утро/обед/вечер его же временем, а не придумывает своё. Только имя и время (без доз, без заметок).
  window._ikForAI = function () {
    try { return _ikActiveOn().slice(0, 15).map(function (it) { return { name: String(it.name).slice(0, 60), time: it.time }; }); }
    catch (e) { return []; }
  };

  // ── профиль: раздел «Мои приёмы» ──
  // Поля — общим классом приложения .manual-input (как дата цикла и анализов), не своим стилем.
  // _ikInner — только содержимое раздела: EXPERT вкладывает его внутрь «Добавок и препаратов» (одна вкладка).
  // «Когда» кнопками (2026-10-10, сборка 276: список «По часам / До завтрака…» был непонятен): сначала еда или
  // «по часам», затем «до / во время / после». Выбор еды без отношения ставит «во время».
  function whenChips(it, id) {
    var m = /^(bf|ln|dn)_(before|with|after)$/.exec(it.when || ''), meal = m ? m[1] : '', rel = m ? m[2] : 'with';
    var CH = 'min-height:36px;padding:0 12px;border-radius:18px;font-family:inherit;font-size:var(--fs-cap);cursor:pointer;';
    var b = function (on, label, val) { return '<button type="button" onclick="_ikUpd(\'' + id + '\',\'when\',\'' + val + '\')" style="' + CH
      + (on ? 'border:1px solid var(--gold);background:rgba(226,185,90,.22);color:var(--t1);font-weight:600;' : 'border:1px solid rgba(226,185,90,.32);background:rgba(226,185,90,.06);color:var(--t2);') + '">' + _esc(label) + '</button>'; };
    var row1 = [['bf', 'm_bf'], ['ln', 'm_ln'], ['dn', 'm_dn']].map(function (x) { return b(meal === x[0], T(x[1]), x[0] + '_' + rel); }).join('') + b(!meal, T('w_clock'), '');
    var row2 = meal ? [['before', 'r_before'], ['with', 'r_with'], ['after', 'r_after']].map(function (x) { return b(rel === x[0], T(x[1]), meal + '_' + x[0]); }).join('') : '';
    return '<div style="min-width:0;grid-column:1 / -1;"><div style="font-size:var(--fs-cap);color:var(--t3);margin-bottom:6px;">' + _esc(T('when')) + '</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + row1 + '</div>'
      + (row2 ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">' + row2 + '</div>' : '<div style="font-size:var(--fs-cap);color:var(--t3);line-height:1.45;margin-top:6px;">' + _esc(T('when_hint')) + '</div>')
      + '</div>';
  }
  // «Дни цикла: с [ ] по [ ]» + что сегодня (или просьба указать цикл в профиле).
  function cycRow(it, id) {
    if (!cycCan(it)) return '';
    var num = function (f) { return '<input type="number" inputmode="numeric" min="1" max="45" class="manual-input" style="width:100%;min-width:0;box-sizing:border-box;" value="' + (it[f] > 0 ? it[f] : '') + '" onchange="_ikUpd(\'' + id + '\',\'' + f + '\',this.value)">'; };
    var st = '';
    if (hasCyc(it)) {
      var d = cycDay(ymd());
      st = d ? '<div style="font-size:var(--fs-cap);color:#F9A8D4;margin-top:6px;">' + _esc(T(cycOn(it, ymd()) ? 'cyc_on' : 'cyc_off').replace('{d}', d)) + '</div>'
             : '<div style="font-size:var(--fs-cap);color:var(--gold-lt);margin-top:6px;line-height:1.45;">' + _esc(T('cyc_need')) + '</div>';
    }
    return '<div style="margin-top:10px;"><div style="font-size:var(--fs-cap);color:var(--t3);margin-bottom:4px;">🌸 ' + _esc(T('cyc_days')) + '</div>'
      + '<div style="display:grid;grid-template-columns:auto 1fr auto 1fr;gap:8px;align-items:center;">'
      + '<span style="font-size:var(--fs-cap);color:var(--t3);">' + _esc(T('from')) + '</span>' + num('cs')
      + '<span style="font-size:var(--fs-cap);color:var(--t3);">' + _esc(T('to')) + '</span>' + num('ce') + '</div>'
      + '<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:4px;line-height:1.45;">' + _esc(T('cyc_hint')) + '</div>' + st + '</div>';
  }
  window._ikInner = function () {
    var o = _ikGet(), rows = '';
    o.items.forEach(function (it) {
      var id = _esc(it.id), fixed = it.src === 'spec';
      rows += '<div style="padding:12px 0;border-bottom:1px solid var(--b1);">'
        + '<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;">'
        + '<div style="font-size:var(--fs-body);color:var(--t1);font-weight:600;">' + _esc(locName(it.name)) + (fixed ? ' <span style="font-size:var(--fs-cap);color:var(--gold-lt);font-weight:400;">· ' + _esc(T('spec')) + '</span>' : '') + '</div>'
        + (fixed ? '' : '<button type="button" onclick="_ikDel(\'' + id + '\')" style="background:none;border:none;color:var(--t3);font-size:var(--fs-cap);text-decoration:underline;cursor:pointer;">' + _esc(T('del')) + '</button>')
        + '</div>'
        + (it.tip && TIPS[it.tip] ? '<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:3px;">' + _esc(L(TIPS[it.tip])) + '</div>' : '')
        + (it.note ? '<div style="font-size:var(--fs-cap);color:var(--t2);margin-top:3px;">' + _esc(it.note) + '</div>' : '')
        // Сетка 2×2: время | напоминать, с | по. Узкий экран не вылезает за карточку (min-width:0).
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 12px;margin-top:10px;align-items:end;">'
        + (MEALS_ON() ? whenChips(it, id) : '')
        + '<div style="min-width:0;"><div style="font-size:var(--fs-cap);color:var(--t3);margin-bottom:4px;">' + _esc(T('time')) + '</div>'
        + '<input type="time" class="manual-input" style="width:100%;min-width:0;box-sizing:border-box;" value="' + _esc(it.time || '08:00') + '"' + (it.when ? ' disabled' : '') + ' onchange="_ikUpd(\'' + id + '\',\'time\',this.value)"></div>'
        + '<label style="display:flex;align-items:center;gap:8px;min-height:44px;font-size:var(--fs-body);color:var(--t1);cursor:pointer;"><input type="checkbox" ' + (it.remind ? 'checked' : '') + ' onchange="_ikUpd(\'' + id + '\',\'remind\',this.checked)"> ' + _esc(T('remind')) + '</label>'
        + '<div style="min-width:0;"><div style="font-size:var(--fs-cap);color:var(--t3);margin-bottom:4px;">' + _esc(T('from')) + '</div>'
        + '<input type="date" class="manual-input" style="width:100%;min-width:0;box-sizing:border-box;" value="' + _esc(it.start || '') + '" onchange="_ikUpd(\'' + id + '\',\'start\',this.value)"></div>'
        + '<div style="min-width:0;"><div style="font-size:var(--fs-cap);color:var(--t3);margin-bottom:4px;">' + _esc(T('to')) + '</div>'
        + '<input type="date" class="manual-input" style="width:100%;min-width:0;box-sizing:border-box;" value="' + _esc(it.end || '') + '" onchange="_ikUpd(\'' + id + '\',\'end\',this.value)" title="' + _esc(T('open_end')) + '"></div>'
        + '</div>' + cycRow(it, id) + '</div>';
    });
    var inner = '<div style="font-size:var(--fs-cap);color:var(--t2);line-height:1.6;">' + _esc(T('intro')) + '</div>'
      + (rows || '<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:10px;">' + _esc(T('empty')) + '</div>')
      + '<div style="display:flex;gap:8px;margin-top:12px;"><input type="text" id="ik-new" class="manual-input" maxlength="60" placeholder="' + _esc(T('add_ph')) + '" style="flex:1 1 auto;text-align:left;font-family:inherit;">'
      + '<button type="button" onclick="_ikAdd()" style="flex:0 0 auto;padding:10px 14px;border-radius:10px;border:1px solid rgba(226,185,90,.45);background:rgba(226,185,90,.10);color:var(--gold-lt);font-family:inherit;font-size:var(--fs-body);cursor:pointer;">' + _esc(T('add')) + '</button></div>'
      + (window.IK_CFG && window.IK_CFG.canRemind && window.IK_CFG.canRemind()
        ? '<label style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;font-size:var(--fs-body);color:var(--t1);cursor:pointer;">'
          + '<span>' + _esc(T('master')) + '</span><input type="checkbox" ' + (o.on ? 'checked' : '') + ' onchange="_ikToggle(this.checked)"></label>'
          + '<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:4px;">' + _esc(T('lock')) + '</div>'
        : '');
    return inner;
  };
  window._ikSection = function () {
    return (typeof _vcSec === 'function') ? _vcSec('<i class="ph ph-pill"></i>', _esc(T('title')), _ikInner(), false) : '';
  };
  window._ikTitle = function () { return T('title'); };

  // ── Привязка к еде (VIA-L, 2026-10-10): большинство средств пьют до / во время / после еды, а не «в 08:00».
  // Человек один раз задаёт своё время завтрака, обеда и ужина (IK_CFG.meals → «Настройки»), приём
  // «до» ставится за 30 минут, «во время» — ровно, «после» — через 30. Время приёма хранится уже
  // посчитанным (it.time) — поэтому расписание, напоминания и разбор работают как раньше; при смене
  // времени еды все привязанные приёмы пересчитываются и напоминания переставляются.
  var MEAL_DEF = { bf: '08:00', ln: '13:00', dn: '19:00' }, MEAL_OFF = { before: -30, with: 0, after: 30 };
  var MEALS_ON = function () { return !!(window.IK_CFG && window.IK_CFG.meals); };
  window._ikMealsGet = function () { var m = {}; try { m = JSON.parse(localStorage.getItem(CFG().prefix + '_meals') || '{}') || {}; } catch (e) {}
    return { bf: m.bf || MEAL_DEF.bf, ln: m.ln || MEAL_DEF.ln, dn: m.dn || MEAL_DEF.dn }; };
  function whenTime(w) {
    var m = /^(bf|ln|dn)_(before|with|after)$/.exec(w || ''); if (!m) return '';
    var base = _ikMealsGet()[m[1]], t = parseInt(base.slice(0, 2), 10) * 60 + parseInt(base.slice(3, 5), 10) + MEAL_OFF[m[2]];
    t = (t + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  }
  window._ikMealsSet = function (k, v) {
    if (!/^(bf|ln|dn)$/.test(k) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v || '')) return;
    var m = _ikMealsGet(); m[k] = v; try { localStorage.setItem(CFG().prefix + '_meals', JSON.stringify(m)); } catch (e) {}
    var o = _ikGet(); o.items.forEach(function (it) { if (it.when) it.time = whenTime(it.when) || it.time; });
    _ikSave(o); _ikArm();
  };
  window._ikUpd = function (id, f, v) {
    var o = _ikGet(), it = o.items.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    if (f === 'when') { it.when = /^(bf|ln|dn)_(before|with|after)$/.test(v) ? v : ''; if (it.when) it.time = whenTime(it.when); _ikSave(o); _ikArm(); if (typeof renderCard === 'function') renderCard(); return; }
    if (f === 'time') it.time = /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : it.time;
    else if (f === 'start' || f === 'end') it[f] = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
    else if (f === 'remind') it.remind = !!v;
    else if (f === 'cs' || f === 'ce') {
      var n = parseInt(v, 10); it[f] = (n >= 1 && n <= 45) ? n : 0;
      _ikSave(o); _ikArm(); if (typeof renderCard === 'function') renderCard(); return;   // перерисовать «сегодня N-й день»
    }
    _ikSave(o); _ikArm();
  };
  window._ikDel = function (id) {
    try { if (typeof window._profChanged === 'function') window._profChanged('intake'); } catch (e) {}   // VIA-L: «Меняется со временем»
    var o = _ikGet(), it = o.items.filter(function (x) { return x.id === id; })[0];
    if (!it || it.src === 'spec') return;   // назначенное специалистом клиент не удаляет — только выключает напоминание
    // Строку «по галочке» удаляем вместе с галочкой в профиле, иначе синхронизация вернула бы её.
    if (it.src === 'auto' && it.key && it.key.indexOf('txt:') !== 0) {
      try {
        var P = JSON.parse(localStorage.getItem(PROF()) || '{}') || {};
        ['supplements', 'meds'].forEach(function (f) { if (Array.isArray(P[f])) P[f] = P[f].filter(function (v) { return v !== it.key; }); });
        localStorage.setItem(PROF(), JSON.stringify(P));
        var el = document.querySelector('input[value="' + it.key + '"]'); if (el) el.checked = false;
      } catch (e) {}
    } else if (it.src === 'auto') {
      // вписанное текстом: убираем имя из supp_other / meds_other
      try {
        var P2 = JSON.parse(localStorage.getItem(PROF()) || '{}') || {};
        ['supp_other', 'meds_other'].forEach(function (f) {
          if (P2[f]) P2[f] = splitNames(P2[f]).filter(function (n) { return 'txt:' + n.toLowerCase() !== it.key; }).join(', ');
          var inp = document.getElementById(f); if (inp) inp.value = P2[f] || '';
        });
        localStorage.setItem(PROF(), JSON.stringify(P2));
      } catch (e) {}
    }
    o.items = o.items.filter(function (x) { return x.id !== id; });
    _ikSave(o); _ikArm(); if (typeof renderCard === 'function') renderCard();
  };
  window._ikAdd = function () {
    try { if (typeof window._profChanged === 'function') window._profChanged('intake'); } catch (e) {}   // VIA-L: «Меняется со временем»
    var inp = document.getElementById('ik-new'), n = inp ? String(inp.value || '').trim().slice(0, 60) : '';
    if (!n) return;
    var o = _ikGet();
    o.items.push({ id: 'ik' + Date.now().toString(36), key: 'self:' + n.toLowerCase(), name: n, time: '08:00', tip: 'prescribed',
      start: ymd(), end: '', remind: true, src: 'self' });
    _ikSave(o); _ikArm(); if (typeof renderCard === 'function') renderCard();
  };
  window._ikToggle = function (on) {
    var o = _ikGet(); o.on = !!on; o.asked = true; _ikSave(o);
    var ask = (window.IK_CFG && window.IK_CFG.ask) || null;
    if (on && ask) {
      ask().then(function (ok) { if (!ok) { var o2 = _ikGet(); o2.on = false; _ikSave(o2); if (typeof renderCard === 'function') renderCard(); } _ikArm(); });
    } else _ikArm();
  };

  // ── памятка дня: глава «Приём сегодня» ──
  window._ikChapter = function () {
    if (!_ikActiveOn().length && !window._ikNotice()) return null;
    return { id: 'intake', icon: '<i class="ph ph-pill" style="color:var(--gold-lt);"></i>', pr: '💊', title: T('chapter'), teaser: T('teaser') };
  };
  // atTime ('HH:MM') — открыть ОДИН приём, о котором только что напомнили (клик по уведомлению).
  // Без аргумента — весь список, как раньше (глава памятки, кнопка в профиле).
  window._ikOpen = function (atTime) {
    var all = _ikActiveOn();
    var at = (typeof atTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(atTime)) ? atTime : '';
    var list = at ? all.filter(function (x) { return x.time === at; }) : all;
    if (at && !list.length) { at = ''; list = all; }   // приём убрали, а уведомление ещё висело
    window.__ikAt = at || undefined;
    var h = '<div id="ik-sheet">' + window._ikNotice(), c0 =list.filter(function (it) { return window._ikDone(it.id); }).length;
    if (list.length) h += '<div style="font-size:var(--fs-cap);color:' + (c0 === list.length ? 'var(--gold-lt)' : 'var(--t3)') + ';margin-bottom:4px;">' + _esc(T('count').replace('{n}', c0).replace('{m}', list.length)) + '</div>';
    list.forEach(function (it) {
      var dn = !!window._ikDone(it.id);
      h += '<div style="display:flex;gap:14px;align-items:center;padding:11px 0;border-bottom:1px solid var(--b1);' + (dn ? 'opacity:.75;' : '') + '">'
        + '<div style="font-family:var(--font-ui);font-weight:600;color:var(--gold-lt);min-width:52px;">' + _esc(it.time || '') + '</div>'
        + '<div style="flex:1 1 auto;min-width:0;overflow-wrap:break-word;"><div style="color:var(--t1);font-weight:600;">' + _esc(locName(it.name)) + (it.src === 'spec' ? ' <span style="font-size:var(--fs-cap);color:var(--gold-lt);font-weight:400;">· ' + _esc(T('spec')) + '</span>' : '') + '</div>'
        + (it.dose ? '<div style="font-size:var(--fs-cap);color:var(--t2);">' + _esc(it.dose) + '</div>' : '')
        + (it.tip && TIPS[it.tip] ? '<div style="font-size:var(--fs-cap);color:var(--t3);">' + _esc(L(TIPS[it.tip])) + '</div>' : '')
        + (it.note ? '<div style="font-size:var(--fs-cap);color:var(--t2);">' + _esc(it.note) + '</div>' : '')
        + (it.end ? '<div style="font-size:var(--fs-cap);color:var(--t3);">' + _esc(T('to')) + ' ' + _esc(it.end) + '</div>' : '')
        + '</div>' + window._ikCheck(it, true) + '</div>';
    });
    if (!list.length) h += '<div style="color:var(--t3);">' + _esc(T('empty')) + '</div>';
    var left = list.filter(function (it) { return !window._ikDone(it.id); });
    if (left.length > 1) h += '<button type="button" onclick="_ikMarkList(\'' + left.map(function (it) { return _esc(it.id); }).join(',') + '\')" style="display:block;width:100%;margin-top:14px;padding:12px;border-radius:12px;border:1px solid rgba(226,185,90,.45);background:rgba(226,185,90,.10);color:var(--gold-lt);font-family:inherit;font-size:var(--fs-body);cursor:pointer;">✓ ' + _esc(T('all_btn')) + '</button>';
    // Из одного приёма — ход ко всему списку: человек мог открыть уведомление, чтобы свериться со всем днём.
    if (at && all.length > list.length) h += '<div onclick="_ikOpen()" style="margin-top:12px;font-size:var(--fs-cap);color:var(--gold-lt);cursor:pointer;">' + _esc(T('all_list')) + ' \u203a</div>';
    h += '<div style="font-size:var(--fs-cap);color:var(--t3);margin-top:12px;">' + _esc(T('edit')) + '</div></div>';
    if (typeof openSheet === 'function') openSheet('<i class="ph ph-pill" style="color:var(--gold-lt);"></i>',
      at ? T('at_title').replace('{t}', at) : T('chapter'), h);
  };
  // Пуш EXPERT знает только ЧАС (в нём нет названий — см. sw-expert.js). Находим приёмы этого часа.
  window._ikOpenHour = function (hour) {
    var hh = String(parseInt(hour, 10)).padStart(2, '0');
    var it = _ikActiveOn().filter(function (x) { return String(x.time || '').slice(0, 2) === hh; })[0];
    window._ikOpen(it ? it.time : undefined);
  };

  // ── один раз спросить про напоминания (после прохода, когда список уже есть) ──
  window._ikOffer = function () {
    try {
      var cfg = window.IK_CFG; if (!cfg || !cfg.canRemind || !cfg.canRemind()) return;
      var o = _ikGet(); if (o.asked || !_ikActiveOn().length) return;
      o.asked = true; _ikSave(o);
      var btn = 'display:block;width:100%;margin-top:10px;padding:13px;border-radius:12px;font-family:inherit;font-size:var(--fs-body);cursor:pointer;';
      openSheet('<i class="ph ph-bell" style="color:var(--gold-lt);"></i>', T('offer_t'),
        '<div style="font-size:var(--fs-body);color:var(--t2);line-height:1.7;">' + _esc(T('offer_b')) + '</div>'
        + '<button type="button" onclick="closeCircModal();_ikToggle(true)" style="' + btn + 'border:1px solid rgba(226,185,90,.45);background:rgba(226,185,90,.10);color:#fff;">' + _esc(T('yes')) + '</button>'
        + '<button type="button" onclick="closeCircModal()" style="' + btn + 'border:1px solid var(--b1);background:none;color:var(--t2);">' + _esc(T('no')) + '</button>');
    } catch (e) {}
  };

  // ── напоминания: собрать расписание и отдать странице ──
  // Одинаковое время → одно напоминание. Все строки без даты окончания → ежедневное повторяющееся;
  // есть курс с концом → разовые на каждый оставшийся день (до 14 вперёд, пересобираются при каждом
  // открытии приложения), иначе напоминание звенело бы после конца курса.
  window._ikSchedule = function () {
    var o = _ikGet(); if (!o.on) return [];
    var now = new Date(), today = ymd(now), byTime = {};
    o.items.forEach(function (it) {
      if (!it.remind || !/^([01]\d|2[0-3]):[0-5]\d$/.test(it.time || '')) return;
      if (it.end && it.end < today) return;
      (byTime[it.time] = byTime[it.time] || []).push(it);
    });
    // Накануне первого дня цикла — «завтра начинается приём, проверьте, есть ли он» (в 10:00, чтобы успеть купить).
    // Одно на день, даже если начинаются два средства — тогда оба названия через запятую.
    var pre = [], preDay = {}, c = cycP();
    if (c) o.items.forEach(function (it) {
      if (!it.remind || !hasCyc(it)) return;
      for (var k = 0; k < 14; k++) {
        var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k, 10, 0, 0);
        if (d <= now) continue;
        var dn = addDays(ymd(d), 1);
        if (cycDay(dn, c) !== it.cs || (it.start && it.start > dn) || (it.end && it.end < dn)) continue;
        if (preDay[dn]) { preDay[dn].n.push(locName(it.name)); continue; }
        preDay[dn] = { id: 3000 + k, at: d.getTime(), t: '', kind: 'intake_pre', day: dn, title: 'VIA·L', n: [locName(it.name)] };
        pre.push(preDay[dn]);
      }
    });
    pre.forEach(function (p) { p.body = T('push_pre').replace('{n}', p.n.join(', ')); delete p.n; });
    try { if (window.vialTherapy) pre = pre.concat(vialTherapy.schedule()); } catch (e) {}   // «Моя терапия»: вехи 4/8/12 недель, канун визита
    var out = [], times = Object.keys(byTime).sort();
    times.forEach(function (t, i) {
      var its = byTime[t], hh = parseInt(t.slice(0, 2), 10), mm = parseInt(t.slice(3, 5), 10);
      var body = T('push').replace('{t}', t);
      // По дням цикла повторяющееся «каждый день» не годится — ставим разовые на дни приёма.
      var openEnded = its.every(function (it) { return !it.end && !hasCyc(it) && (!it.start || it.start <= today); });
      if (openEnded) { out.push({ id: 1000 + i, hh: hh, mm: mm, t: t, title: 'VIA·L', body: body }); return; }
      // Настоящий конец курса для этого времени (серверным напоминаниям EXPERT окно в 14 дней не нужно).
      var end = its.every(function (it) { return !!it.end; }) ? its.map(function (it) { return it.end; }).sort().pop() : null;
      for (var k = 0; k < 14; k++) {
        var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k, hh, mm, 0);
        if (d <= now) continue;
        var ds = ymd(d);
        if (!its.some(function (it) { return activeOn(it, ds); })) continue;
        var first = its.filter(function (it) { return hasCyc(it) && activeOn(it, ds) && cycDay(ds) === it.cs; })
          .map(function (it) { return locName(it.name); });
        out.push({ id: 2000 + i * 14 + k, at: d.getTime(), t: t, day: ds, end: end, title: 'VIA·L',
          body: first.length ? T('push_start').replace('{n}', first.join(', ')).replace('{t}', t) : body });
      }
    });
    return pre.concat(out).slice(0, 48);   // «завтра начинается» — первыми, чтобы лимит их не срезал   // iOS держит 64 отложенных: 48 приём + утреннее + до 12 о воде
  };
  window._ikCountLbl = function (n, m) { return T('count').replace('{n}', n).replace('{m}', m); };
  window._ikTakenLabel = function () { return '✓ ' + T('done_btn'); };
  window._ikArm = function () {
    try { var cfg = window.IK_CFG; if (cfg && cfg.arm) cfg.arm(_ikSchedule()); } catch (e) {}
  };
})();
