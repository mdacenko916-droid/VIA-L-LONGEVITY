/* VIA·L / ADAM-L — блок «Сон» на принципах КПТ-І (этап 1, 2026-11-11; модель — docs/SLEEP-MODULE-MODEL.md).
   Один общий файл для обоих приложений, как day-tasks.js. Что делает:
   1. Дневник сна — 3 вопроса в шаге «Сон» прохода (#step16), ТОЛЬКО при включённом блоке;
      с 2026-12-23 ещё дневной сон, средство для сна и (только VIA-L) «будили приливы».
      Кофе/алкоголь не спрашиваем: они уже есть в проходе (caffeine_late, alc).
   2. Эффективность сна = часы сна ÷ время в постели (считает код, не ИИ).
   3. Карточка в шаге 5 «Мой вечерний ритуал» (#rdSleep): включить блок, ритуал, «Не спится»,
      «Выгрузить мысли», напоминание, эффективность за 7 дней, красные флаги.
   4. Аудио-ритуал 5/10/15 мин голосом телефона: дыхание 4/6 → мышечное расслабление → сканирование тела;
      фон — шум, сгенерированный на лету (файлов нет).
   Рамка: «привычки сна», без диагнозов и без «лечения». Окно сна (сжатие) — этап 2, здесь его НЕТ.
   Данные дневника и записанные мысли — только на устройстве; в разбор уходят лишь цифры дневника. */
(function () {
  var KEY_ON = 'vial_sleep_on', KEY_LAST = 'vial_sleep_last', KEY_SET = 'vial_sleep_set',
      KEY_FLAGS = 'vial_sleep_flags', KEY_WORRY = 'vial_sleep_worry';

  function L() { return (typeof lang !== 'undefined' && lang) ? lang : 'en'; }
  function tr(o) { return (o && (o[L()] || o.en)) || ''; }
  function t(k) { return tr(S[k]); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function on() { return get(KEY_ON, false) === true; }
  function brand() { return /ADAM/.test(document.title || '') ? 'ADAM-L' : 'VIA·L'; }

  // ── строки ×12 (русский — канон) ──
  var S = {
    card_t: {ru:'Работаю над сном',uk:'Працюю над сном',en:'Working on my sleep',es:'Trabajo mi sueño',de:'Ich arbeite an meinem Schlaf',pt:'Trabalhando o meu sono',fr:'Je travaille mon sommeil',pl:'Pracuję nad snem',it:'Lavoro sul mio sonno',he:'עובדים על השינה',ja:'睡眠に取り組む',ko:'수면 개선 중'},
    off_tx: {ru:'Включите — и по утрам в шаге «Сон» появятся несколько коротких вопросов дневника сна, а здесь — ритуал перед сном. Подход построен на принципах КПТ-И — его рекомендуют первым, когда сон разладился.',
             uk:'Увімкніть — і щоранку в кроці «Сон» з’являться кілька коротких запитань щоденника сну, а тут — ритуал перед сном. Підхід побудований на принципах КПТ-І — її рекомендують першою, коли сон розладнався.',
             en:'Turn it on and each morning the Sleep step will add a few short sleep-diary questions, and here you’ll get a wind-down ritual. The approach follows the principles of CBT-I — the first thing recommended when sleep goes off track.',
             es:'Actívalo y cada mañana el paso «Sueño» añadirá unas preguntas breves del diario de sueño, y aquí tendrás un ritual para antes de dormir. El enfoque sigue los principios de la TCC-I, lo primero que se recomienda cuando el sueño se desajusta.',
             de:'Schalte es ein: Morgens kommen im Schritt „Schlaf“ ein paar kurze Fragen fürs Schlaftagebuch dazu, und hier ein Ritual vor dem Schlafen. Der Ansatz folgt den Prinzipien der KVT-I — sie wird als Erstes empfohlen, wenn der Schlaf aus dem Takt gerät.',
             pt:'Ative e, todas as manhãs, o passo «Sono» terá algumas perguntas curtas do diário do sono, e aqui um ritual antes de dormir. A abordagem segue os princípios da TCC-I — a primeira recomendação quando o sono se desregula.',
             fr:'Activez-le : chaque matin, l’étape « Sommeil » ajoutera quelques courtes questions de journal du sommeil, et ici un rituel avant le coucher. L’approche suit les principes de la TCC-I, recommandée en premier quand le sommeil se dérègle.',
             pl:'Włącz — rano w kroku „Sen” pojawi się kilka krótkich pytań dziennika snu, a tutaj rytuał przed snem. Podejście opiera się na zasadach CBT-I — zalecanej jako pierwsza, gdy sen się rozregulował.',
             it:'Attivalo: ogni mattina il passo «Sonno» aggiungerà alcune brevi domande del diario del sonno, e qui avrai un rituale prima di dormire. L’approccio segue i principi della CBT-I, la prima cosa consigliata quando il sonno si scombina.',
             he:'הפעילו — ובכל בוקר יופיעו בשלב «שינה» כמה שאלות קצרות של יומן שינה, וכאן — טקס לפני השינה. הגישה בנויה על עקרונות CBT-I — מה שממליצים עליו ראשון כשהשינה משתבשת.',
             ja:'オンにすると、毎朝「睡眠」ステップに睡眠日誌の短い質問がいくつか加わり、ここには寝る前のリラックス習慣が表示されます。CBT-Iの原則に基づくアプローチで、睡眠が乱れたときに最初にすすめられる方法です。',
             ko:'켜면 매일 아침 ‘수면’ 단계에 짧은 수면 일지 질문 몇 개가 추가되고, 여기에는 잠들기 전 루틴이 나타나요. CBT-I 원칙에 기반한 방법으로, 수면이 흐트러졌을 때 가장 먼저 권장되는 접근이에요.'},
    btn_on: {ru:'Включить',uk:'Увімкнути',en:'Turn on',es:'Activar',de:'Einschalten',pt:'Ativar',fr:'Activer',pl:'Włącz',it:'Attiva',he:'הפעלה',ja:'オンにする',ko:'켜기'},
    btn_off: {ru:'Выключить блок «Сон»',uk:'Вимкнути блок «Сон»',en:'Turn off the Sleep block',es:'Desactivar el bloque «Sueño»',de:'Block „Schlaf“ ausschalten',pt:'Desativar o bloco «Sono»',fr:'Désactiver le bloc « Sommeil »',pl:'Wyłącz blok „Sen”',it:'Disattiva il blocco «Sonno»',he:'כיבוי בלוק «שינה»',ja:'「睡眠」をオフにする',ko:'‘수면’ 끄기'},
    // (i) в карточке — про голос и звук (2026-11-11, владелец: пути в настройках не называть — их меняют обновления)
    info: {ru:'Голос ритуала — встроенный голос вашего телефона, он работает без интернета. Его можно сменить или скачать более естественный в настройках телефона. Фон — тихая мелодия 60 ударов в минуту, она гаснет после ритуала. «Тише» делает мелодию тише голоса, общую громкость меняют кнопки телефона.',uk:'Голос ритуалу — вбудований голос вашого телефона, він працює без інтернету. Його можна змінити або завантажити природніший у налаштуваннях телефона. Фон — тиха мелодія 60 ударів на хвилину, вона згасає після ритуалу. «Тихіше» робить мелодію тихішою за голос, загальну гучність змінюють кнопки телефона.',en:'The ritual voice is your phone’s built-in voice and works offline. You can change it or download a more natural one in your phone’s settings. The background is a quiet melody at 60 beats per minute that fades after the ritual. “Softer” keeps the melody below the voice; your phone’s volume buttons set the overall level.',es:'La voz del ritual es la voz integrada de tu teléfono y funciona sin internet. Puedes cambiarla o descargar una más natural en los ajustes del teléfono. El fondo es una melodía suave de 60 pulsaciones por minuto que se apaga al terminar el ritual. «Más suave» deja la melodía por debajo de la voz; el volumen general se ajusta con los botones del teléfono.',de:'Die Stimme im Ritual ist die eingebaute Stimme deines Telefons und funktioniert ohne Internet. Du kannst sie in den Einstellungen des Telefons ändern oder eine natürlichere herunterladen. Im Hintergrund läuft eine leise Melodie mit 60 Schlägen pro Minute, die nach dem Ritual ausklingt. „Leiser“ hält die Melodie unter der Stimme; die Gesamtlautstärke regeln die Tasten des Telefons.',pt:'A voz do ritual é a voz embutida do seu celular e funciona sem internet. Você pode trocá-la ou baixar uma mais natural nas configurações do celular. O fundo é uma melodia suave de 60 batidas por minuto que se apaga depois do ritual. «Mais baixo» deixa a melodia abaixo da voz; o volume geral se ajusta nos botões do celular.',fr:'La voix du rituel est la voix intégrée de votre téléphone et fonctionne sans internet. Vous pouvez la changer ou en télécharger une plus naturelle dans les réglages du téléphone. En fond, une mélodie douce à 60 battements par minute, qui s’éteint après le rituel. « Plus doux » garde la mélodie sous la voix ; le volume général se règle avec les boutons du téléphone.',pl:'Głos rytuału to wbudowany głos Twojego telefonu i działa bez internetu. Możesz go zmienić albo pobrać bardziej naturalny w ustawieniach telefonu. W tle gra cicha melodia 60 uderzeń na minutę, która wygasa po rytuale. „Ciszej” ścisza melodię pod głos; ogólną głośność ustawiasz przyciskami telefonu.',it:'La voce del rituale è la voce integrata del tuo telefono e funziona senza internet. Puoi cambiarla o scaricarne una più naturale nelle impostazioni del telefono. Lo sfondo è una melodia leggera a 60 battiti al minuto che si spegne dopo il rituale. «Più piano» tiene la melodia sotto la voce; il volume generale si regola con i tasti del telefono.',he:'הקול בטקס הוא הקול המובנה של הטלפון, והוא עובד בלי אינטרנט. אפשר להחליף אותו או להוריד קול טבעי יותר בהגדרות הטלפון. ברקע מתנגנת מנגינה שקטה של 60 פעימות לדקה, שדועכת בסוף הטקס. «שקט יותר» משאיר את המנגינה מתחת לקול; את העוצמה הכללית מכוונים בכפתורי הטלפון.',ja:'習慣の声はスマートフォンに内蔵された音声で、インターネットなしで使えます。スマートフォンの設定で変更したり、より自然な音声をダウンロードしたりできます。背景は1分間60拍の静かなメロディで、習慣が終わると消えていきます。「控えめ」にするとメロディが声より小さくなります。全体の音量はスマートフォンの音量ボタンで調整できます。',ko:'루틴의 목소리는 휴대폰에 내장된 음성이라 인터넷 없이도 작동해요. 휴대폰 설정에서 바꾸거나 더 자연스러운 음성을 내려받을 수 있어요. 배경은 분당 60박의 조용한 멜로디이고, 루틴이 끝나면 사라져요. ‘더 작게’를 고르면 멜로디가 목소리보다 작아져요. 전체 음량은 휴대폰 음량 버튼으로 조절해요.'},
    info_rec: {ru:'Голос ритуала — записанный спокойный голос, для него нужен интернет. Без сети ритуал читает встроенный голос телефона. Фон — тихая мелодия 60 ударов в минуту, она гаснет после ритуала. «Тише» делает мелодию тише голоса, общую громкость меняют кнопки телефона.',uk:'Голос ритуалу — записаний спокійний голос, для нього потрібен інтернет. Без мережі ритуал читає вбудований голос телефона. Фон — тиха мелодія 60 ударів на хвилину, вона згасає після ритуалу. «Тихіше» робить мелодію тихішою за голос, загальну гучність змінюють кнопки телефона.',en:'The ritual voice is a recorded calm voice and needs internet. Offline, the ritual uses your phone’s built-in voice. The background is a quiet melody at 60 beats per minute that fades after the ritual. “Softer” keeps the melody below the voice; your phone’s volume buttons set the overall level.',es:'La voz del ritual es una voz tranquila grabada y necesita internet. Sin conexión, el ritual usa la voz integrada del teléfono. El fondo es una melodía suave de 60 pulsaciones por minuto que se apaga al terminar el ritual. «Más suave» deja la melodía por debajo de la voz; el volumen general se ajusta con los botones del teléfono.',de:'Die Stimme im Ritual ist eine aufgenommene ruhige Stimme und braucht Internet. Offline liest das Ritual mit der eingebauten Stimme deines Telefons. Im Hintergrund läuft eine leise Melodie mit 60 Schlägen pro Minute, die nach dem Ritual ausklingt. „Leiser“ hält die Melodie unter der Stimme; die Gesamtlautstärke regeln die Tasten des Telefons.',pt:'A voz do ritual é uma voz calma gravada e precisa de internet. Sem conexão, o ritual usa a voz embutida do celular. O fundo é uma melodia suave de 60 batidas por minuto que se apaga depois do ritual. «Mais baixo» deixa a melodia abaixo da voz; o volume geral se ajusta nos botões do celular.',fr:'La voix du rituel est une voix calme enregistrée et nécessite internet. Hors ligne, le rituel utilise la voix intégrée du téléphone. En fond, une mélodie douce à 60 battements par minute, qui s’éteint après le rituel. « Plus doux » garde la mélodie sous la voix ; le volume général se règle avec les boutons du téléphone.',pl:'Głos rytuału to nagrany spokojny głos i potrzebuje internetu. Bez sieci rytuał czyta wbudowanym głosem telefonu. W tle gra cicha melodia 60 uderzeń na minutę, która wygasa po rytuale. „Ciszej” ścisza melodię pod głos; ogólną głośność ustawiasz przyciskami telefonu.',it:'La voce del rituale è una voce calma registrata e serve internet. Senza rete, il rituale usa la voce integrata del telefono. Lo sfondo è una melodia leggera a 60 battiti al minuto che si spegne dopo il rituale. «Più piano» tiene la melodia sotto la voce; il volume generale si regola con i tasti del telefono.',he:'הקול בטקס הוא קול רגוע מוקלט, ונדרש לו אינטרנט. בלי רשת הטקס משתמש בקול המובנה של הטלפון. ברקע מתנגנת מנגינה שקטה של 60 פעימות לדקה, שדועכת בסוף הטקס. «שקט יותר» משאיר את המנגינה מתחת לקול; את העוצמה הכללית מכוונים בכפתורי הטלפון.',ja:'習慣の声は録音された落ち着いた声で、インターネットが必要です。オフラインのときはスマートフォンの内蔵音声で読み上げます。背景は1分間60拍の静かなメロディで、習慣が終わると消えていきます。「控えめ」にするとメロディが声より小さくなります。全体の音量はスマートフォンの音量ボタンで調整できます。',ko:'루틴의 목소리는 녹음된 차분한 목소리라 인터넷이 필요해요. 오프라인에서는 휴대폰 내장 음성으로 읽어요. 배경은 분당 60박의 조용한 멜로디이고, 루틴이 끝나면 사라져요. ‘더 작게’를 고르면 멜로디가 목소리보다 작아져요. 전체 음량은 휴대폰 음량 버튼으로 조절해요.'},
    q_lbl: {ru:'Прилив или не спится?',uk:'Приплив чи не спиться?',en:'Hot flash or can’t sleep?',es:'¿Un sofoco o no puedes dormir?',de:'Hitzewallung oder schlaflos?',pt:'Onda de calor ou sem sono?',fr:'Bouffée de chaleur ou insomnie ?',pl:'Uderzenie gorąca albo bezsenność?',it:'Vampata o non riesci a dormire?',he:'גל חום או שלא נרדמים?',ja:'ほてり？眠れない？',ko:'열감이 오거나 잠이 안 오나요?'},
    q_lbl_m: {ru:'Не спится?',uk:'Не спиться?',en:'Can’t sleep?',es:'¿No puedes dormir?',de:'Schlaflos?',pt:'Sem sono?',fr:'Pas sommeil ?',pl:'Nie możesz spać?',it:'Non riesci a dormire?',he:'לא מצליח לישון?',ja:'眠れない？',ko:'잠이 안 오나요?'},
    q_now: {ru:'Можно сразу, без прохода',uk:'Можна одразу, без проходу',en:'Right away, no check-in needed',es:'Ahora mismo, sin el registro',de:'Sofort, ohne Check-in',pt:'Na hora, sem o check-in',fr:'Tout de suite, sans le bilan',pl:'Od razu, bez wpisu',it:'Subito, senza il check-in',he:'מיד, בלי הצ׳ק־אין',ja:'チェックインなしですぐに',ko:'체크인 없이 바로'},
    q_sos: {ru:'Выручалка',uk:'Рятівниця',en:'Quick help',es:'Rescate',de:'Schnelle Hilfe',pt:'Socorro rápido',fr:'Aide rapide',pl:'Szybka pomoc',it:'Aiuto rapido',he:'עזרה מהירה',ja:'お助け',ko:'빠른 도움'},
    eyb_r: {ru:'Вечерняя практика',uk:'Вечірня практика',en:'Evening practice',es:'Práctica de la noche',de:'Abendübung',pt:'Prática da noite',fr:'Pratique du soir',pl:'Praktyka wieczorna',it:'Pratica serale',he:'תרגול ערב',ja:'夜のプラクティス',ko:'저녁 연습'},
    min_self: {ru:'{n} минут для себя',uk:'{n} хвилин для себе',en:'{n} minutes for yourself',es:'{n} minutos para ti',de:'{n} Minuten für dich',pt:'{n} minutos para você',fr:'{n} minutes pour vous',pl:'{n} minut dla siebie',it:'{n} minuti per te',he:'{n} דקות בשבילכם',ja:'自分のための{n}分',ko:'나를 위한 {n}분'},
    dur_lbl: {ru:'До конца практики',uk:'До кінця практики',en:'Until the end',es:'Hasta el final',de:'Bis zum Ende',pt:'Até o fim',fr:'Jusqu’à la fin',pl:'Do końca',it:'Alla fine',he:'עד הסוף',ja:'終了まで',ko:'끝까지'},
    calmly: {ru:'спокойно',uk:'спокійно',en:'gently',es:'con calma',de:'ruhig',pt:'com calma',fr:'calmement',pl:'spokojnie',it:'con calma',he:'בנחת',ja:'ゆっくり',ko:'천천히'},
    sec_breath: {ru:'Дышите в своём ритме',uk:'Дихайте у своєму ритмі',en:'Breathe at your own pace',es:'Respira a tu ritmo',de:'Atme in deinem Rhythmus',pt:'Respire no seu ritmo',fr:'Respirez à votre rythme',pl:'Oddychaj we własnym rytmie',it:'Respira al tuo ritmo',he:'נשמו בקצב שלכם',ja:'自分のペースで呼吸を',ko:'나만의 속도로 숨 쉬세요'},
    sec_pmr: {ru:'Напрячь и отпустить',uk:'Напружити й відпустити',en:'Tense and release',es:'Tensar y soltar',de:'Anspannen und loslassen',pt:'Tensionar e soltar',fr:'Contracter et relâcher',pl:'Napnij i puść',it:'Contrarre e rilasciare',he:'לכווץ ולשחרר',ja:'力を入れて、ゆるめる',ko:'긴장했다가 풀기'},
    sec_scan: {ru:'Внимание к телу',uk:'Увага до тіла',en:'Attention to the body',es:'Atención al cuerpo',de:'Achtsam durch den Körper',pt:'Atenção ao corpo',fr:'Attention au corps',pl:'Uwaga na ciało',it:'Attenzione al corpo',he:'קשב לגוף',ja:'体に意識を向ける',ko:'몸에 주의 기울이기'},
    eyb: {ru:'Ночная практика',uk:'Нічна практика',en:'Night practice',es:'Práctica nocturna',de:'Nächtliche Übung',pt:'Prática noturna',fr:'Pratique nocturne',pl:'Praktyka nocna',it:'Pratica notturna',he:'תרגול לילה',ja:'夜のプラクティス',ko:'밤 연습'},
    calm: {ru:'Покой',uk:'Спокій',en:'Calm',es:'Calma',de:'Ruhe',pt:'Calma',fr:'Calme',pl:'Spokój',it:'Calma',he:'שלווה',ja:'静けさ',ko:'평온'},
    sub_s: {ru:'Дыхание и расслабление',uk:'Дихання та розслаблення',en:'Breathing and relaxation',es:'Respiración y relajación',de:'Atmung und Entspannung',pt:'Respiração e relaxamento',fr:'Respiration et détente',pl:'Oddech i relaks',it:'Respiro e rilassamento',he:'נשימה והרפיה',ja:'呼吸とリラックス',ko:'호흡과 이완'},
    hint: {ru:'Положите телефон рядом — экран сам потемнеет. Не блокируйте его.',uk:'Покладіть телефон поруч — екран сам потемніє. Не блокуйте його.',en:'Put the phone down nearby — the screen will dim by itself. Don’t lock it.',es:'Deja el teléfono cerca: la pantalla se oscurecerá sola. No la bloquees.',de:'Leg das Telefon neben dich – der Bildschirm dunkelt von selbst ab. Sperr ihn nicht.',pt:'Deixe o celular por perto — a tela escurece sozinha. Não bloqueie.',fr:'Posez le téléphone près de vous : l’écran s’assombrira tout seul. Ne le verrouillez pas.',pl:'Odłóż telefon obok — ekran sam przygaśnie. Nie blokuj go.',it:'Appoggia il telefono vicino: lo schermo si scurirà da solo. Non bloccarlo.',he:'הניחו את הטלפון לידכם — המסך יחשיך מעצמו. אל תנעלו אותו.',ja:'スマートフォンをそばに置いてください。画面は自動で暗くなります。ロックはしないでください。',ko:'휴대폰을 곁에 두세요. 화면은 저절로 어두워져요. 잠그지는 마세요.'},
    // «Читать о сне»: 5 статей «Основ» раздела «Сон: КПТ-И» (articles.js) + исследования о сне в Библиотеке VIA-L
    read: {ru:'Читать о сне',uk:'Читати про сон',en:'Read about sleep',es:'Leer sobre el sueño',de:'Über Schlaf lesen',pt:'Ler sobre o sono',fr:'Lire sur le sommeil',pl:'Czytaj o śnie',it:'Leggi sul sonno',he:'לקרוא על שינה',ja:'睡眠について読む',ko:'수면에 대해 읽기'},
    read_res: {ru:'Исследования о сне',uk:'Дослідження про сон',en:'Sleep research',es:'Estudios sobre el sueño',de:'Studien zum Schlaf',pt:'Estudos sobre o sono',fr:'Études sur le sommeil',pl:'Badania o śnie',it:'Studi sul sonno',he:'מחקרים על שינה',ja:'睡眠の研究',ko:'수면 연구'},
    // Дневник отдельно от ритуала (2026-11-11, владелец): ритуал, «Не спится», мысли, чтение — всем сразу; дневник (3 вопроса утром)
    // включается сам по сигналу (жалоба «Сон» / «Фокус недели» про сон / сон ≤4 в 3 из 7 дней), если человек сам его не выключал.
    d_lbl: {ru:'Дневник сна по утрам',uk:'Щоденник сну щоранку',en:'Morning sleep diary',es:'Diario de sueño por la mañana',de:'Schlaftagebuch am Morgen',pt:'Diário do sono pela manhã',fr:'Agenda du sommeil le matin',pl:'Poranny dziennik snu',it:'Diario del sonno al mattino',he:'יומן שינה בבוקר',ja:'朝の睡眠日誌',ko:'아침 수면 일지'},
    d_tx: {ru:'Три коротких вопроса в шаге «Сон» утром: когда легли, сколько засыпали, когда встали. Из них считается эффективность сна — главная цифра КПТ-И.',uk:'Три короткі запитання в кроці «Сон» зранку: коли лягли, скільки засинали, коли встали. З них рахується ефективність сну — головна цифра КПТ-І.',en:'Three short questions in the morning Sleep step: when you went to bed, how long it took to fall asleep, when you got up. They give your sleep efficiency — the key number in CBT-I.',es:'Tres preguntas cortas en el paso «Sueño» de la mañana: a qué hora te acostaste, cuánto tardaste en dormirte, a qué hora te levantaste. Con ellas se calcula la eficiencia del sueño, la cifra clave de la TCC-I.',de:'Drei kurze Fragen im Schritt „Schlaf“ am Morgen: wann du ins Bett gegangen bist, wie lange das Einschlafen gedauert hat, wann du aufgestanden bist. Daraus ergibt sich die Schlafeffizienz — die zentrale Zahl der KVT-I.',pt:'Três perguntas curtas na etapa «Sono» da manhã: quando se deitou, quanto demorou para dormir, quando se levantou. Delas sai a eficiência do sono — o número-chave da TCC-I.',fr:'Trois questions courtes à l’étape « Sommeil » du matin : l’heure du coucher, le temps d’endormissement, l’heure du lever. Elles donnent l’efficacité du sommeil — le chiffre clé de la TCC-I.',pl:'Trzy krótkie pytania w porannym kroku „Sen”: kiedy kładziesz się spać, ile trwa zasypianie, kiedy wstajesz. Z nich liczy się wydajność snu — kluczowa liczba CBT-I.',it:'Tre brevi domande nel passaggio «Sonno» del mattino: quando vai a letto, quanto ci metti ad addormentarti, quando ti alzi. Da qui si calcola l’efficienza del sonno, il numero chiave della CBT-I.',he:'שלוש שאלות קצרות בשלב ״שינה״ בבוקר: מתי נכנסתם למיטה, כמה זמן לקח להירדם, מתי קמתם. מהן מחושבת יעילות השינה — המספר המרכזי של CBT-I.',ja:'朝の「睡眠」ステップに短い質問が3つ:床に就いた時刻、寝つくまでの時間、起きた時刻。ここからCBT-Iの大事な数字、睡眠効率を計算します。',ko:'아침 \'수면\' 단계에 짧은 질문 3개: 잠자리에 든 시간, 잠들기까지 걸린 시간, 일어난 시간. 여기서 CBT-I의 핵심 숫자인 수면 효율을 계산해요.'},
    d_on: {ru:'Включить дневник',uk:'Увімкнути щоденник',en:'Turn on the diary',es:'Activar el diario',de:'Tagebuch einschalten',pt:'Ativar o diário',fr:'Activer l’agenda',pl:'Włącz dziennik',it:'Attiva il diario',he:'הפעלת היומן',ja:'日誌をオンにする',ko:'일지 켜기'},
    d_off: {ru:'Выключить дневник',uk:'Вимкнути щоденник',en:'Turn off the diary',es:'Desactivar el diario',de:'Tagebuch ausschalten',pt:'Desativar o diário',fr:'Désactiver l’agenda',pl:'Wyłącz dziennik',it:'Disattiva il diario',he:'כיבוי היומן',ja:'日誌をオフにする',ko:'일지 끄기'},
    d_auto: {ru:'Дневник включился сам: {why}. Если не нужен — выключите.',uk:'Щоденник увімкнувся сам: {why}. Якщо не потрібен — вимкніть.',en:'The diary turned on by itself: {why}. If you don’t need it, turn it off.',es:'El diario se activó solo: {why}. Si no lo necesitas, desactívalo.',de:'Das Tagebuch hat sich selbst eingeschaltet: {why}. Wenn du es nicht brauchst, schalte es aus.',pt:'O diário foi ativado sozinho: {why}. Se não precisar, desative.',fr:'L’agenda s’est activé tout seul : {why}. S’il ne vous sert pas, désactivez-le.',pl:'Dziennik włączył się sam: {why}. Jeśli go nie potrzebujesz — wyłącz.',it:'Il diario si è attivato da solo: {why}. Se non ti serve, disattivalo.',he:'היומן הופעל מעצמו: {why}. אם אין בו צורך — כבו אותו.',ja:'日誌が自動でオンになりました:{why}。不要ならオフにしてください。',ko:'일지가 자동으로 켜졌어요: {why}. 필요 없으면 끄세요.'},
    why_cmp: {ru:'вы отметили, что беспокоит сон',uk:'ви відзначили, що турбує сон',en:'you said sleep is bothering you',es:'indicaste que te preocupa el sueño',de:'du hast Schlaf als Beschwerde angegeben',pt:'você indicou que o sono incomoda',fr:'vous avez indiqué que le sommeil vous gêne',pl:'zaznaczono, że dokucza sen',it:'hai indicato che il sonno ti disturba',he:'סימנתם שהשינה מטרידה',ja:'睡眠が気になると選ばれたため',ko:'수면이 신경 쓰인다고 표시하셨어요'},
    why_focus: {ru:'«Фокус недели» сейчас про сон',uk:'«Фокус тижня» зараз про сон',en:'this week’s focus is on sleep',es:'el foco de la semana es el sueño',de:'der Wochenfokus liegt auf dem Schlaf',pt:'o foco da semana é o sono',fr:'le focus de la semaine porte sur le sommeil',pl:'fokus tygodnia dotyczy snu',it:'il focus della settimana è il sonno',he:'מוקד השבוע הוא השינה',ja:'今週のフォーカスが睡眠のため',ko:'이번 주 포커스가 수면이에요'},
    why_q: {ru:'сон был плохим 3 из последних 7 дней',uk:'сон був поганим 3 з останніх 7 днів',en:'sleep was poor on 3 of the last 7 days',es:'el sueño fue malo 3 de los últimos 7 días',de:'der Schlaf war an 3 der letzten 7 Tage schlecht',pt:'o sono foi ruim em 3 dos últimos 7 dias',fr:'le sommeil a été mauvais 3 des 7 derniers jours',pl:'sen był słaby 3 z ostatnich 7 dni',it:'il sonno è stato scarso 3 degli ultimi 7 giorni',he:'השינה הייתה גרועה 3 מתוך 7 הימים האחרונים',ja:'直近7日のうち3日、睡眠がよくなかったため',ko:'최근 7일 중 3일 수면이 좋지 않았어요'},
    ritual: {ru:'Ритуал перед сном',uk:'Ритуал перед сном',en:'Wind-down ritual',es:'Ritual antes de dormir',de:'Ritual vor dem Schlafen',pt:'Ritual antes de dormir',fr:'Rituel avant le coucher',pl:'Rytuał przed snem',it:'Rituale prima di dormire',he:'טקס לפני השינה',ja:'寝る前の習慣',ko:'잠들기 전 루틴'},
    awake: {ru:'Не спится',uk:'Не спиться',en:'Can’t sleep',es:'No puedo dormir',de:'Kann nicht schlafen',pt:'Não consigo dormir',fr:'Je n’arrive pas à dormir',pl:'Nie mogę zasnąć',it:'Non riesco a dormire',he:'לא נרדמים',ja:'眠れない',ko:'잠이 안 와요'},
    worry: {ru:'Выгрузить мысли',uk:'Вивантажити думки',en:'Offload my thoughts',es:'Vaciar la mente',de:'Gedanken abladen',pt:'Despejar os pensamentos',fr:'Déposer mes pensées',pl:'Wyrzuć myśli z głowy',it:'Scaricare i pensieri',he:'לפרוק מחשבות',ja:'考えを書き出す',ko:'생각 내려놓기'},
    dur: {ru:'Длительность',uk:'Тривалість',en:'Length',es:'Duración',de:'Dauer',pt:'Duração',fr:'Durée',pl:'Czas',it:'Durata',he:'משך',ja:'長さ',ko:'길이'},
    min: {ru:'мин',uk:'хв',en:'min',es:'min',de:'Min',pt:'min',fr:'min',pl:'min',it:'min',he:'דק׳',ja:'分',ko:'분'},
    noise: {ru:'Фон',uk:'Фон',en:'Background',es:'Fondo',de:'Hintergrund',pt:'Fundo',fr:'Fond sonore',pl:'Tło',it:'Sottofondo',he:'רקע',ja:'背景音',ko:'배경음'},
    n_none: {ru:'Без мелодии',uk:'Без мелодії',en:'No melody',es:'Sin melodía',de:'Ohne Melodie',pt:'Sem melodia',fr:'Sans mélodie',pl:'Bez melodii',it:'Senza melodia',he:'בלי מנגינה',ja:'メロディなし',ko:'멜로디 없음'},
    n_soft: {ru:'Тише',uk:'Тихіше',en:'Softer',es:'Más suave',de:'Leiser',pt:'Mais baixo',fr:'Plus doux',pl:'Ciszej',it:'Più piano',he:'שקט יותר',ja:'控えめ',ko:'더 작게'},
    // 2026-11-26: своя музыка с телефона + нет голоса на Android
    n_own: {ru:'Своя с телефона',uk:'Своя з телефона',en:'My own from phone',es:'La mía del teléfono',de:'Eigene vom Handy',pt:'Minha do celular',fr:'La mienne (téléphone)',pl:'Własna z telefonu',it:'La mia dal telefono',he:'שלי מהטלפון',ja:'スマホの曲',ko:'내 휴대폰 음악'},
    own_now: {ru:'Ваша музыка:',uk:'Ваша музика:',en:'Your music:',es:'Tu música:',de:'Deine Musik:',pt:'Sua música:',fr:'Votre musique :',pl:'Twoja muzyka:',it:'La tua musica:',he:'המוזיקה שלכם:',ja:'あなたの曲：',ko:'내 음악:'},
    own_change: {ru:'Выбрать другую',uk:'Обрати іншу',en:'Choose another',es:'Elegir otra',de:'Andere wählen',pt:'Escolher outra',fr:'En choisir une autre',pl:'Wybierz inną',it:'Scegline un’altra',he:'לבחור אחרת',ja:'別の曲を選ぶ',ko:'다른 곡 고르기'},
    own_hint: {ru:'Выберите файл с музыкой на телефоне (mp3, m4a и т. п.). Музыка из Apple Music, Spotify и других сервисов защищена — её сюда добавить нельзя. Файл хранится только на телефоне.',uk:'Оберіть файл із музикою на телефоні (mp3, m4a тощо). Музика з Apple Music, Spotify та інших сервісів захищена — її сюди додати не можна. Файл зберігається лише на телефоні.',en:'Pick a music file on your phone (mp3, m4a, etc.). Music from Apple Music, Spotify and other services is protected and can’t be added here. The file stays on your phone only.',es:'Elige un archivo de música del teléfono (mp3, m4a, etc.). La música de Apple Music, Spotify y otros servicios está protegida y no se puede añadir aquí. El archivo se queda solo en tu teléfono.',de:'Wähle eine Musikdatei auf deinem Handy (mp3, m4a usw.). Musik aus Apple Music, Spotify und anderen Diensten ist geschützt und kann hier nicht hinzugefügt werden. Die Datei bleibt nur auf deinem Handy.',pt:'Escolha um arquivo de música no celular (mp3, m4a etc.). Músicas do Apple Music, Spotify e outros serviços são protegidas e não podem ser adicionadas aqui. O arquivo fica só no seu celular.',fr:'Choisissez un fichier musical sur votre téléphone (mp3, m4a, etc.). La musique d’Apple Music, Spotify et autres services est protégée et ne peut pas être ajoutée ici. Le fichier reste uniquement sur votre téléphone.',pl:'Wybierz plik z muzyką na telefonie (mp3, m4a itp.). Muzyka z Apple Music, Spotify i innych serwisów jest chroniona — nie da się jej tu dodać. Plik zostaje tylko na telefonie.',it:'Scegli un file musicale sul telefono (mp3, m4a ecc.). La musica di Apple Music, Spotify e altri servizi è protetta e non si può aggiungere qui. Il file resta solo sul telefono.',he:'בחרו קובץ מוזיקה בטלפון (mp3‏, m4a וכו׳). מוזיקה מ־Apple Music‏, Spotify ושירותים אחרים מוגנת ואי אפשר להוסיף אותה כאן. הקובץ נשמר רק בטלפון.',ja:'スマホ内の音楽ファイル（mp3、m4aなど）を選んでください。Apple MusicやSpotifyなどの曲は保護されているため追加できません。ファイルはスマホの中にだけ保存されます。',ko:'휴대폰에 있는 음악 파일(mp3, m4a 등)을 고르세요. Apple Music, Spotify 등 서비스의 음악은 보호되어 있어 여기에 추가할 수 없어요. 파일은 휴대폰에만 저장돼요.'},
    own_big: {ru:'Файл слишком большой — выберите до 60 МБ.',uk:'Файл завеликий — оберіть до 60 МБ.',en:'The file is too large — choose one up to 60 MB.',es:'El archivo es demasiado grande: elige uno de hasta 60 MB.',de:'Die Datei ist zu groß — wähle eine bis 60 MB.',pt:'O arquivo é grande demais — escolha um de até 60 MB.',fr:'Fichier trop volumineux — choisissez-en un de 60 Mo maximum.',pl:'Plik jest za duży — wybierz do 60 MB.',it:'Il file è troppo grande: scegline uno fino a 60 MB.',he:'הקובץ גדול מדי — בחרו קובץ עד 60 MB.',ja:'ファイルが大きすぎます。60MB以下を選んでください。',ko:'파일이 너무 커요. 60MB 이하로 골라 주세요.'},
    novoice: {ru:'На телефоне нет голоса для этого языка. Добавьте его в настройках телефона — раздел синтеза речи («Устный контент» на iPhone).',uk:'На телефоні немає голосу для цієї мови. Додайте його в налаштуваннях телефона — розділ синтезу мовлення («Усний контент» на iPhone).',en:'Your phone has no voice for this language. Add one in the phone settings — text-to-speech (Spoken Content on iPhone).',es:'Tu teléfono no tiene voz para este idioma. Añádela en los ajustes del teléfono: síntesis de voz (Contenido leído en iPhone).',de:'Dein Telefon hat keine Stimme für diese Sprache. Füge sie in den Telefoneinstellungen hinzu – Sprachausgabe (Gesprochene Inhalte am iPhone).',pt:'Seu telefone não tem voz para este idioma. Adicione nos ajustes do telefone: síntese de voz (Conteúdo Falado no iPhone).',fr:'Votre téléphone n’a pas de voix pour cette langue. Ajoutez-la dans les réglages : synthèse vocale (Contenu énoncé sur iPhone).',pl:'Telefon nie ma głosu dla tego języka. Dodaj go w ustawieniach telefonu — synteza mowy (Mówienie zawartości na iPhonie).',it:'Il telefono non ha una voce per questa lingua. Aggiungila nelle impostazioni: sintesi vocale (Contenuto letto su iPhone).',he:'אין בטלפון קול לשפה הזו. אפשר להוסיף אותו בהגדרות הטלפון — הקראת טקסט (תוכן מוקרא ב-iPhone).',ja:'このスマートフォンにはこの言語の音声がありません。設定の読み上げ(iPhoneでは「読み上げコンテンツ」)から追加してください。',ko:'휴대폰에 이 언어의 음성이 없습니다. 휴대폰 설정의 텍스트 음성 변환(iPhone은 ‘음성 콘텐츠’)에서 추가해 주세요.'},
    n_music: {ru:'Мелодия для сна',uk:'Мелодія для сну',en:'Sleep melody',es:'Melodía para dormir',de:'Schlafmelodie',pt:'Melodia para dormir',fr:'Mélodie pour dormir',pl:'Melodia do snu',it:'Melodia per dormire',he:'מנגינה לשינה',ja:'眠りのメロディ',ko:'수면 멜로디'},
    remind: {ru:'Напомнить о ритуале',uk:'Нагадати про ритуал',en:'Remind me of the ritual',es:'Recordarme el ritual',de:'An das Ritual erinnern',pt:'Lembrar do ritual',fr:'Me rappeler le rituel',pl:'Przypomnij o rytuale',it:'Ricordami il rituale',he:'תזכורת לטקס',ja:'習慣のリマインダー',ko:'루틴 알림'},
    remind_off: {ru:'не напоминать',uk:'не нагадувати',en:'no reminder',es:'sin recordatorio',de:'keine Erinnerung',pt:'sem lembrete',fr:'pas de rappel',pl:'bez przypomnienia',it:'nessun promemoria',he:'ללא תזכורת',ja:'通知しない',ko:'알림 없음'},
    eff7: {ru:'Эффективность сна за 7 дней',uk:'Ефективність сну за 7 днів',en:'Sleep efficiency, last 7 days',es:'Eficiencia del sueño, 7 días',de:'Schlafeffizienz, 7 Tage',pt:'Eficiência do sono, 7 dias',fr:'Efficacité du sommeil, 7 jours',pl:'Efektywność snu, 7 dni',it:'Efficienza del sonno, 7 giorni',he:'יעילות שינה, 7 ימים',ja:'睡眠効率（7日間）',ko:'수면 효율 (7일)'},
    eff_hint: {ru:'Сколько из времени в постели вы спали. Ориентир — от 85%.',uk:'Скільки з часу в ліжку ви спали. Орієнтир — від 85%.',en:'How much of your time in bed you were asleep. Aim for 85% or more.',es:'Qué parte del tiempo en la cama dormiste. Referencia: 85 % o más.',de:'Wie viel der Zeit im Bett du geschlafen hast. Richtwert: ab 85 %.',pt:'Quanto do tempo na cama você dormiu. Referência: 85% ou mais.',fr:'Part du temps au lit passée à dormir. Repère : 85 % ou plus.',pl:'Ile czasu w łóżku przespałeś(-aś). Punkt odniesienia — od 85%.',it:'Quanta parte del tempo a letto hai dormito. Riferimento: dall’85%.',he:'כמה מהזמן במיטה ישנתם. היעד — 85% ומעלה.',ja:'ベッドにいた時間のうち眠っていた割合。目安は85%以上。',ko:'침대에 있던 시간 중 잠든 비율. 기준은 85% 이상.'},
    eff_none: {ru:'Отмечайте сон по утрам — здесь появится эффективность сна.',uk:'Позначайте сон щоранку — тут з’явиться ефективність сну.',en:'Log your sleep in the mornings and your sleep efficiency will show up here.',es:'Registra tu sueño por las mañanas y aquí aparecerá tu eficiencia del sueño.',de:'Trage morgens deinen Schlaf ein — dann erscheint hier deine Schlafeffizienz.',pt:'Registre o sono pela manhã e a eficiência do sono aparecerá aqui.',fr:'Notez votre sommeil le matin : votre efficacité du sommeil s’affichera ici.',pl:'Zapisuj sen rano — tutaj pojawi się efektywność snu.',it:'Registra il sonno al mattino e qui comparirà l’efficienza del sonno.',he:'סמנו את השינה בבקרים — וכאן תופיע יעילות השינה.',ja:'毎朝睡眠を記録すると、ここに睡眠効率が表示されます。',ko:'아침마다 수면을 기록하면 여기에 수면 효율이 표시돼요.'},
    // дневник в проходе
    d_t: {ru:'Дневник сна',uk:'Щоденник сну',en:'Sleep diary',es:'Diario de sueño',de:'Schlaftagebuch',pt:'Diário do sono',fr:'Journal du sommeil',pl:'Dziennik snu',it:'Diario del sonno',he:'יומן שינה',ja:'睡眠日誌',ko:'수면 일지'},
    d_bed: {ru:'Во сколько легли?',uk:'О котрій лягли?',en:'What time did you go to bed?',es:'¿A qué hora te acostaste?',de:'Wann bist du ins Bett gegangen?',pt:'A que horas se deitou?',fr:'À quelle heure vous êtes-vous couché(e) ?',pl:'O której się położyłeś(-aś)?',it:'A che ora sei andato/a a letto?',he:'מתי הלכתם לישון?',ja:'何時に布団に入りましたか？',ko:'몇 시에 잠자리에 들었나요?'},
    d_lat: {ru:'Сколько примерно засыпали?',uk:'Скільки приблизно засинали?',en:'Roughly how long did it take to fall asleep?',es:'¿Cuánto tardaste más o menos en dormirte?',de:'Wie lange hat das Einschlafen ungefähr gedauert?',pt:'Quanto tempo levou, mais ou menos, para adormecer?',fr:'Combien de temps environ pour vous endormir ?',pl:'Ile mniej więcej zasypiałeś(-aś)?',it:'Più o meno quanto ci hai messo ad addormentarti?',he:'בערך כמה זמן לקח להירדם?',ja:'寝つくまでにだいたいどのくらいかかりましたか？',ko:'잠들기까지 대략 얼마나 걸렸나요?'},
    d_rise: {ru:'Во сколько встали с кровати?',uk:'О котрій встали з ліжка?',en:'What time did you get out of bed?',es:'¿A qué hora te levantaste de la cama?',de:'Wann bist du aufgestanden?',pt:'A que horas saiu da cama?',fr:'À quelle heure vous êtes-vous levé(e) ?',pl:'O której wstałeś(-aś) z łóżka?',it:'A che ora ti sei alzato/a dal letto?',he:'מתי קמתם מהמיטה?',ja:'何時にベッドから出ましたか？',ko:'몇 시에 침대에서 일어났나요?'},
    d_prev: {ru:'Подставлено как в прошлый раз — поправьте, если было иначе.',uk:'Підставлено як минулого разу — виправте, якщо було інакше.',en:'Filled in as last time — change it if it was different.',es:'Rellenado como la última vez; cámbialo si fue distinto.',de:'Wie beim letzten Mal ausgefüllt — ändere es, wenn es anders war.',pt:'Preenchido como da última vez — altere se foi diferente.',fr:'Rempli comme la dernière fois — modifiez si c’était différent.',pl:'Wpisane jak ostatnio — popraw, jeśli było inaczej.',it:'Compilato come l’ultima volta: correggi se è andata diversamente.',he:'מולא כמו בפעם הקודמת — תקנו אם היה אחרת.',ja:'前回と同じ内容を入れています。違う場合は直してください。',ko:'지난번과 같게 채웠어요. 다르면 고쳐 주세요.'},
    lat_a: {ru:'до 15 мин',uk:'до 15 хв',en:'under 15 min',es:'menos de 15 min',de:'unter 15 Min',pt:'até 15 min',fr:'moins de 15 min',pl:'do 15 min',it:'meno di 15 min',he:'עד 15 דק׳',ja:'15分未満',ko:'15분 미만'},
    lat_b: {ru:'15–30 мин',uk:'15–30 хв',en:'15–30 min',es:'15–30 min',de:'15–30 Min',pt:'15–30 min',fr:'15–30 min',pl:'15–30 min',it:'15–30 min',he:'15–30 דק׳',ja:'15〜30分',ko:'15–30분'},
    lat_c: {ru:'30–60 мин',uk:'30–60 хв',en:'30–60 min',es:'30–60 min',de:'30–60 Min',pt:'30–60 min',fr:'30–60 min',pl:'30–60 min',it:'30–60 min',he:'30–60 דק׳',ja:'30〜60分',ko:'30–60분'},
    lat_d: {ru:'больше часа',uk:'понад годину',en:'over an hour',es:'más de una hora',de:'über eine Stunde',pt:'mais de uma hora',fr:'plus d’une heure',pl:'ponad godzinę',it:'più di un’ora',he:'יותר משעה',ja:'1時間以上',ko:'1시간 이상'},
    // 2026-12-23: дневной сон, средство для сна, приливы ночью (женская версия) — дневник КПТ-І полнее
    d_nap: {ru:'Вчера днём спали?',uk:'Учора вдень спали?',en:'Did you nap yesterday?',es:'¿Dormiste siesta ayer?',de:'Hast du gestern tagsüber geschlafen?',pt:'Dormiu ontem durante o dia?',fr:'Avez-vous fait une sieste hier ?',pl:'Czy spałeś(-aś) wczoraj w dzień?',it:'Ieri hai dormito di giorno?',he:'ישנתם אתמול במהלך היום?',ja:'昨日、昼寝をしましたか？',ko:'어제 낮잠을 잤나요?'},
    nap_s: {ru:'до 30 мин',uk:'до 30 хв',en:'up to 30 min',es:'hasta 30 min',de:'bis 30 Min',pt:'até 30 min',fr:'jusqu’à 30 min',pl:'do 30 min',it:'fino a 30 min',he:'עד 30 דק׳',ja:'30分まで',ko:'30분 이하'},
    nap_l: {ru:'больше 30 мин',uk:'понад 30 хв',en:'over 30 min',es:'más de 30 min',de:'über 30 Min',pt:'mais de 30 min',fr:'plus de 30 min',pl:'ponad 30 min',it:'più di 30 min',he:'יותר מ־30 דק׳',ja:'30分超',ko:'30분 초과'},
    d_aid: {ru:'Принимали что-то для сна (снотворное, мелатонин)?',uk:'Приймали щось для сну (снодійне, мелатонін)?',en:'Did you take anything to help you sleep (sleeping pill, melatonin)?',es:'¿Tomaste algo para dormir (somnífero, melatonina)?',de:'Hast du etwas zum Schlafen genommen (Schlafmittel, Melatonin)?',pt:'Tomou algo para dormir (sonífero, melatonina)?',fr:'Avez-vous pris quelque chose pour dormir (somnifère, mélatonine) ?',pl:'Czy brałeś(-aś) coś na sen (lek nasenny, melatonina)?',it:'Hai preso qualcosa per dormire (sonnifero, melatonina)?',he:'לקחתם משהו לשינה (כדור שינה, מלטונין)?',ja:'眠るために何か飲みましたか（睡眠薬、メラトニンなど）？',ko:'잠을 위해 무언가 복용했나요 (수면제, 멜라토닌)?'},
    d_hf: {ru:'Будили ли ночью приливы или пот?',uk:'Чи будили вночі припливи або піт?',en:'Did hot flashes or night sweats wake you?',es:'¿Te despertaron sofocos o sudores nocturnos?',de:'Haben dich Hitzewallungen oder Nachtschweiß geweckt?',pt:'Ondas de calor ou suores noturnos acordaram você?',fr:'Des bouffées de chaleur ou des sueurs nocturnes vous ont-elles réveillée ?',pl:'Czy budziły cię uderzenia gorąca lub nocne poty?',it:'Vampate o sudorazioni notturne ti hanno svegliata?',he:'גלי חום או הזעות לילה העירו אתכם?',ja:'ほてりや寝汗で目が覚めましたか？',ko:'안면홍조나 식은땀 때문에 깼나요?'},
    yn_no: {ru:'Нет',uk:'Ні',en:'No',es:'No',de:'Nein',pt:'Não',fr:'Non',pl:'Nie',it:'No',he:'לא',ja:'いいえ',ko:'아니요'},
    yn_yes: {ru:'Да',uk:'Так',en:'Yes',es:'Sí',de:'Ja',pt:'Sim',fr:'Oui',pl:'Tak',it:'Sì',he:'כן',ja:'はい',ko:'네'},
    // 2026-12-23: своя месячная проверка сна (5 вопросов, 0–4, сумма 0–20, меньше — лучше). НЕ ISI и не Эпворт (они под лицензией Mapi) — без порогов и диагнозов
    mc_lbl: {ru:'Проверка сна раз в месяц',uk:'Перевірка сну раз на місяць',en:'Monthly sleep check',es:'Revisión mensual del sueño',de:'Monatlicher Schlaf-Check',pt:'Verificação mensal do sono',fr:'Bilan mensuel du sommeil',pl:'Comiesięczne sprawdzenie snu',it:'Controllo mensile del sonno',he:'בדיקת שינה חודשית',ja:'月1回の睡眠チェック',ko:'월 1회 수면 점검'},
    mc_due: {ru:'Пять вопросов о сне за последние две недели — меньше минуты. По ним видно, как меняется сон от месяца к месяцу.',uk:'П’ять запитань про сон за останні два тижні — менше хвилини. За ними видно, як змінюється сон від місяця до місяця.',en:'Five questions about your sleep over the last two weeks — under a minute. They show how your sleep changes from month to month.',es:'Cinco preguntas sobre tu sueño en las dos últimas semanas — menos de un minuto. Muestran cómo cambia tu sueño de un mes a otro.',de:'Fünf Fragen zu deinem Schlaf in den letzten zwei Wochen — unter einer Minute. Sie zeigen, wie sich dein Schlaf von Monat zu Monat verändert.',pt:'Cinco perguntas sobre o seu sono nas últimas duas semanas — menos de um minuto. Mostram como o sono muda de um mês para o outro.',fr:'Cinq questions sur votre sommeil des deux dernières semaines — moins d’une minute. Elles montrent comment votre sommeil évolue d’un mois à l’autre.',pl:'Pięć pytań o twój sen z ostatnich dwóch tygodni — mniej niż minuta. Pokazują, jak sen zmienia się z miesiąca na miesiąc.',it:'Cinque domande sul tuo sonno nelle ultime due settimane — meno di un minuto. Mostrano come cambia il sonno da un mese all’altro.',he:'חמש שאלות על השינה בשבועיים האחרונים — פחות מדקה. הן מראות איך השינה משתנה מחודש לחודש.',ja:'過去2週間の睡眠についての5つの質問 — 1分もかかりません。月ごとの睡眠の変化がわかります。',ko:'최근 2주간 수면에 관한 질문 5개 — 1분이 채 안 걸려요. 달마다 수면이 어떻게 달라지는지 보여줘요.'},
    mc_btn: {ru:'Ответить',uk:'Відповісти',en:'Answer',es:'Responder',de:'Antworten',pt:'Responder',fr:'Répondre',pl:'Odpowiedz',it:'Rispondi',he:'לענות',ja:'回答する',ko:'답하기'},
    mc_per: {ru:'За последние две недели:',uk:'За останні два тижні:',en:'Over the last two weeks:',es:'En las dos últimas semanas:',de:'In den letzten zwei Wochen:',pt:'Nas últimas duas semanas:',fr:'Ces deux dernières semaines :',pl:'W ostatnich dwóch tygodniach:',it:'Nelle ultime due settimane:',he:'בשבועיים האחרונים:',ja:'過去2週間:',ko:'최근 2주 동안:'},
    mc_q1: {ru:'Мне трудно уснуть',uk:'Мені важко заснути',en:'I find it hard to fall asleep',es:'Me cuesta dormirme',de:'Ich kann schwer einschlafen',pt:'Tenho dificuldade em adormecer',fr:'J’ai du mal à m’endormir',pl:'Trudno mi zasnąć',it:'Faccio fatica ad addormentarmi',he:'קשה לי להירדם',ja:'寝つきが悪い',ko:'잠들기가 어렵다'},
    mc_q2: {ru:'Я просыпаюсь ночью или слишком рано и долго не могу снова заснуть',uk:'Я прокидаюся вночі або занадто рано і довго не можу знову заснути',en:'I wake up at night or too early and struggle to get back to sleep',es:'Me despierto de noche o demasiado temprano y me cuesta volver a dormirme',de:'Ich wache nachts oder zu früh auf und schlafe nur schwer wieder ein',pt:'Acordo à noite ou cedo demais e custa-me voltar a dormir',fr:'Je me réveille la nuit ou trop tôt et j’ai du mal à me rendormir',pl:'Budzę się w nocy lub za wcześnie i trudno mi znów zasnąć',it:'Mi sveglio di notte o troppo presto e fatico a riaddormentarmi',he:'אני מתעורר/ת בלילה או מוקדם מדי ומתקשה להירדם שוב',ja:'夜中や早朝に目が覚めて、なかなか再び眠れない',ko:'밤중이나 너무 이른 시간에 깨서 다시 잠들기 어렵다'},
    mc_q3: {ru:'Из-за сна мне хуже днём: усталость, внимание, настроение',uk:'Через сон мені гірше вдень: втома, увага, настрій',en:'My sleep makes my days harder: tiredness, focus, mood',es:'Por el sueño, mis días son más difíciles: cansancio, atención, ánimo',de:'Wegen des Schlafs sind meine Tage schwerer: Müdigkeit, Konzentration, Stimmung',pt:'Por causa do sono, os meus dias são mais difíceis: cansaço, atenção, humor',fr:'À cause du sommeil, mes journées sont plus difficiles : fatigue, attention, humeur',pl:'Przez sen w ciągu dnia jest mi gorzej: zmęczenie, skupienie, nastrój',it:'A causa del sonno le mie giornate sono più difficili: stanchezza, attenzione, umore',he:'בגלל השינה הימים שלי קשים יותר: עייפות, ריכוז, מצב רוח',ja:'睡眠のせいで日中がつらい（疲れ、集中力、気分）',ko:'수면 때문에 낮이 더 힘들다: 피로, 집중력, 기분'},
    mc_q4: {ru:'Я переживаю из-за своего сна',uk:'Я хвилююся через свій сон',en:'I worry about my sleep',es:'Me preocupa mi sueño',de:'Ich mache mir Sorgen um meinen Schlaf',pt:'Preocupo-me com o meu sono',fr:'Mon sommeil m’inquiète',pl:'Martwię się swoim snem',it:'Mi preoccupo per il mio sonno',he:'אני דואג/ת בגלל השינה שלי',ja:'自分の睡眠が心配だ',ko:'내 수면이 걱정된다'},
    mc_q5: {ru:'Меня клонит в сон днём, даже когда я не собираюсь спать',uk:'Мене хилить у сон удень, навіть коли я не збираюся спати',en:'I feel sleepy during the day, even when I don’t mean to sleep',es:'Tengo sueño durante el día, incluso sin querer dormir',de:'Ich bin tagsüber schläfrig, auch wenn ich nicht schlafen will',pt:'Sinto sono durante o dia, mesmo sem querer dormir',fr:'J’ai sommeil dans la journée, même sans vouloir dormir',pl:'W ciągu dnia chce mi się spać, nawet gdy nie zamierzam',it:'Ho sonno durante il giorno, anche quando non intendo dormire',he:'אני מנומנם/ת במהלך היום, גם כשאין לי כוונה לישון',ja:'眠るつもりがなくても、日中に眠気がある',ko:'잘 생각이 없는데도 낮에 졸리다'},
    mc_o0: {ru:'никогда',uk:'ніколи',en:'never',es:'nunca',de:'nie',pt:'nunca',fr:'jamais',pl:'nigdy',it:'mai',he:'אף פעם',ja:'まったくない',ko:'전혀 없음'},
    mc_o1: {ru:'редко',uk:'рідко',en:'rarely',es:'rara vez',de:'selten',pt:'raramente',fr:'rarement',pl:'rzadko',it:'raramente',he:'לעיתים רחוקות',ja:'まれに',ko:'드물게'},
    mc_o2: {ru:'иногда',uk:'іноді',en:'sometimes',es:'a veces',de:'manchmal',pt:'às vezes',fr:'parfois',pl:'czasem',it:'a volte',he:'לפעמים',ja:'ときどき',ko:'가끔'},
    mc_o3: {ru:'часто',uk:'часто',en:'often',es:'a menudo',de:'oft',pt:'muitas vezes',fr:'souvent',pl:'często',it:'spesso',he:'לעיתים קרובות',ja:'よくある',ko:'자주'},
    mc_o4: {ru:'почти всегда',uk:'майже завжди',en:'almost always',es:'casi siempre',de:'fast immer',pt:'quase sempre',fr:'presque toujours',pl:'prawie zawsze',it:'quasi sempre',he:'כמעט תמיד',ja:'ほぼいつも',ko:'거의 항상'},
    mc_save: {ru:'Сохранить',uk:'Зберегти',en:'Save',es:'Guardar',de:'Speichern',pt:'Guardar',fr:'Enregistrer',pl:'Zapisz',it:'Salva',he:'שמירה',ja:'保存',ko:'저장'},
    mc_need: {ru:'Ответьте на все пять вопросов',uk:'Дайте відповідь на всі п’ять запитань',en:'Please answer all five questions',es:'Responde las cinco preguntas',de:'Bitte beantworte alle fünf Fragen',pt:'Responda às cinco perguntas',fr:'Répondez aux cinq questions',pl:'Odpowiedz na wszystkie pięć pytań',it:'Rispondi a tutte e cinque le domande',he:'נא לענות על כל חמש השאלות',ja:'5つすべてに回答してください',ko:'다섯 질문 모두에 답해 주세요'},
    mc_last: {ru:'Последняя проверка {d}: {n} из 20',uk:'Остання перевірка {d}: {n} з 20',en:'Last check {d}: {n} of 20',es:'Última revisión {d}: {n} de 20',de:'Letzter Check {d}: {n} von 20',pt:'Última verificação {d}: {n} de 20',fr:'Dernier bilan {d} : {n} sur 20',pl:'Ostatnie sprawdzenie {d}: {n} z 20',it:'Ultimo controllo {d}: {n} su 20',he:'בדיקה אחרונה {d}: {n} מתוך 20',ja:'最新のチェック {d}: 20点中{n}点',ko:'최근 점검 {d}: 20점 중 {n}점'},
    mc_prev: {ru:'в прошлый раз {n}',uk:'минулого разу {n}',en:'last time {n}',es:'la vez anterior {n}',de:'letztes Mal {n}',pt:'da última vez {n}',fr:'la fois précédente {n}',pl:'poprzednio {n}',it:'la volta scorsa {n}',he:'בפעם הקודמת {n}',ja:'その前 {n}',ko:'그 전 {n}'},
    mc_hint: {ru:'Меньше — лучше. Это ваш личный ориентир, не диагноз.',uk:'Менше — краще. Це ваш особистий орієнтир, не діагноз.',en:'Lower is better. It’s your personal reference point, not a diagnosis.',es:'Menos es mejor. Es tu referencia personal, no un diagnóstico.',de:'Weniger ist besser. Das ist dein persönlicher Richtwert, keine Diagnose.',pt:'Menos é melhor. É a sua referência pessoal, não um diagnóstico.',fr:'Moins, c’est mieux. C’est votre repère personnel, pas un diagnostic.',pl:'Mniej znaczy lepiej. To twój osobisty punkt odniesienia, nie diagnoza.',it:'Meno è meglio. È il tuo riferimento personale, non una diagnosi.',he:'פחות זה טוב יותר. זו נקודת ייחוס אישית, לא אבחנה.',ja:'低いほど良好。あなた自身の目安で、診断ではありません。',ko:'낮을수록 좋아요. 개인 기준점일 뿐, 진단이 아니에요.'},
    // красные флаги
    f_apnea: {ru:'Храп и замеченные паузы дыхания — повод показать сон врачу-сомнологу: так проверяют апноэ. Пока не проверили — не сокращайте время в постели.',
              uk:'Хропіння і помічені паузи дихання — привід показати сон лікарю-сомнологу: так перевіряють апное. Поки не перевірили — не скорочуйте час у ліжку.',
              en:'Snoring and noticed pauses in breathing are a reason to see a sleep doctor — that’s how sleep apnoea is checked. Until then, don’t cut your time in bed.',
              es:'Ronquidos y pausas de respiración observadas son motivo para consultar a un especialista del sueño: así se descarta la apnea. Hasta entonces, no reduzcas el tiempo en la cama.',
              de:'Schnarchen und bemerkte Atemaussetzer sind ein Grund für einen Schlafmediziner — so wird Schlafapnoe abgeklärt. Bis dahin die Zeit im Bett nicht verkürzen.',
              pt:'Ronco e pausas na respiração notadas são motivo para procurar um médico do sono — é assim que se verifica a apneia. Até lá, não reduza o tempo na cama.',
              fr:'Ronflements et pauses respiratoires remarquées : c’est une raison de consulter un médecin du sommeil, qui vérifiera l’apnée. D’ici là, ne réduisez pas le temps passé au lit.',
              pl:'Chrapanie i zauważone przerwy w oddychaniu to powód, by pokazać sen lekarzowi snu — tak sprawdza się bezdech. Do tego czasu nie skracaj czasu w łóżku.',
              it:'Russare e pause del respiro notate sono un motivo per rivolgersi a un medico del sonno: così si verifica l’apnea. Fino ad allora non ridurre il tempo a letto.',
              he:'נחירות והפסקות נשימה שנצפו — סיבה להראות את השינה לרופא שינה: כך בודקים דום נשימה. עד הבדיקה — לא לקצר את הזמן במיטה.',
              ja:'いびきと呼吸の停止に気づいたら、睡眠専門の医師に相談を。睡眠時無呼吸はそうして確認します。それまではベッドにいる時間を減らさないでください。',
              ko:'코골이와 숨이 멈추는 것이 관찰되면 수면 전문의에게 보여 주세요. 수면무호흡은 그렇게 확인해요. 그 전까지는 침대에 있는 시간을 줄이지 마세요.'},
    f_sleepy: {ru:'Сонливость днём — тоже скажите о ней врачу: при ней время в постели не сокращают.',uk:'Сонливість удень — теж скажіть про неї лікарю: за неї час у ліжку не скорочують.',en:'Daytime sleepiness is worth mentioning to a doctor too — with it, time in bed shouldn’t be cut.',es:'La somnolencia diurna también conviene comentarla al médico: con ella no se reduce el tiempo en la cama.',de:'Tagesmüdigkeit auch beim Arzt ansprechen — dann wird die Zeit im Bett nicht verkürzt.',pt:'Sonolência durante o dia também deve ser comentada com o médico — com ela não se reduz o tempo na cama.',fr:'La somnolence en journée mérite aussi d’être signalée au médecin : dans ce cas, on ne réduit pas le temps au lit.',pl:'Senność w ciągu dnia też zgłoś lekarzowi — przy niej nie skraca się czasu w łóżku.',it:'Anche la sonnolenza di giorno va riferita al medico: in questo caso il tempo a letto non si riduce.',he:'גם על ישנוניות ביום כדאי לספר לרופא — כשהיא קיימת לא מקצרים את הזמן במיטה.',ja:'日中の眠気も医師に伝えましょう。その場合、ベッドにいる時間は減らしません。',ko:'낮 졸림도 의사에게 말해 주세요. 이럴 때는 침대에 있는 시간을 줄이지 않아요.'},
    f_rls: {ru:'Беспокойные ноги мешают уснуть — стоит проверить ферритин (запасы железа).',uk:'Неспокійні ноги заважають заснути — варто перевірити феритин (запаси заліза).',en:'Restless legs keeping you awake — worth checking ferritin (your iron stores).',es:'Si las piernas inquietas no te dejan dormir, conviene revisar la ferritina (reservas de hierro).',de:'Unruhige Beine halten wach — es lohnt sich, Ferritin (Eisenspeicher) zu prüfen.',pt:'Pernas inquietas atrapalham o sono — vale verificar a ferritina (reservas de ferro).',fr:'Des jambes sans repos empêchent de dormir : il vaut la peine de vérifier la ferritine (réserves en fer).',pl:'Niespokojne nogi nie dają zasnąć — warto sprawdzić ferrytynę (zapasy żelaza).',it:'Le gambe senza riposo impediscono di dormire: conviene controllare la ferritina (riserve di ferro).',he:'רגליים חסרות מנוחה מפריעות להירדם — כדאי לבדוק פריטין (מאגרי ברזל).',ja:'脚のむずむずで眠れないなら、フェリチン（鉄の蓄え）を調べる価値があります。',ko:'다리가 불편해 잠들기 어렵다면 페리틴(철 저장량)을 확인해 볼 만해요.'},
    f_early: {ru:'Просыпаетесь в 4–5 утра и днём бодры? Похоже на сдвиг внутренних часов, а не на бессонницу: утренний свет и не ложиться слишком рано.',uk:'Прокидаєтеся о 4–5 ранку і вдень бадьорі? Схоже на зсув внутрішнього годинника, а не на безсоння: ранкове світло і не лягати надто рано.',en:'Waking at 4–5 am yet alert during the day? That looks like a shift in your body clock rather than insomnia: get morning light and don’t go to bed too early.',es:'¿Te despiertas a las 4–5 y de día estás bien? Parece un cambio del reloj interno, no insomnio: luz por la mañana y no acostarte demasiado pronto.',de:'Um 4–5 Uhr wach und tagsüber fit? Das sieht eher nach einer verschobenen inneren Uhr aus als nach Schlaflosigkeit: Morgenlicht und nicht zu früh ins Bett.',pt:'Acorda às 4–5 e de dia está bem disposto? Parece uma mudança do relógio interno, não insónia: luz de manhã e não deitar cedo demais.',fr:'Réveil à 4–5 h mais en forme la journée ? Cela ressemble plus à un décalage de l’horloge interne qu’à une insomnie : lumière du matin et ne pas se coucher trop tôt.',pl:'Budzisz się o 4–5 rano, a w dzień masz energię? To raczej przesunięcie zegara biologicznego niż bezsenność: poranne światło i nie kłaść się zbyt wcześnie.',it:'Ti svegli alle 4–5 ma di giorno sei in forma? Sembra uno spostamento dell’orologio interno, non insonnia: luce al mattino e non andare a letto troppo presto.',he:'מתעוררים ב־4–5 בבוקר ובמשך היום ערניים? זה נראה כמו הזזה של השעון הפנימי ולא נדודי שינה: אור בוקר ולא ללכת לישון מוקדם מדי.',ja:'朝4〜5時に目が覚めても日中は元気？不眠よりも体内時計のずれに近い状態です。朝の光を浴び、早すぎる就寝は避けましょう。',ko:'새벽 4–5시에 깨도 낮에 활기차다면? 불면보다는 생체 시계가 앞당겨진 것에 가까워요. 아침 햇빛을 쬐고 너무 일찍 눕지 마세요.'},
    // экраны
    start: {ru:'Начать',uk:'Почати',en:'Start',es:'Empezar',de:'Starten',pt:'Começar',fr:'Commencer',pl:'Zacznij',it:'Inizia',he:'התחלה',ja:'はじめる',ko:'시작'},
    stop: {ru:'Остановить',uk:'Зупинити',en:'Stop',es:'Detener',de:'Stoppen',pt:'Parar',fr:'Arrêter',pl:'Zatrzymaj',it:'Ferma',he:'עצירה',ja:'停止',ko:'정지'},
    close: {ru:'Закрыть',uk:'Закрити',en:'Close',es:'Cerrar',de:'Schließen',pt:'Fechar',fr:'Fermer',pl:'Zamknij',it:'Chiudi',he:'סגירה',ja:'閉じる',ko:'닫기'},
    b_in: {ru:'Вдох',uk:'Вдих',en:'Breathe in',es:'Inhala',de:'Einatmen',pt:'Inspire',fr:'Inspirez',pl:'Wdech',it:'Inspira',he:'שאיפה',ja:'吸って',ko:'들이쉬고'},
    b_out: {ru:'Выдох',uk:'Видих',en:'Breathe out',es:'Exhala',de:'Ausatmen',pt:'Expire',fr:'Expirez',pl:'Wydech',it:'Espira',he:'נשיפה',ja:'吐いて',ko:'내쉬고'},
    keep: {ru:'Экран останется тёмным. Не блокируйте телефон — просто положите рядом.',uk:'Екран залишиться темним. Не блокуйте телефон — просто покладіть поруч.',en:'The screen will stay dark. Don’t lock your phone — just put it down nearby.',es:'La pantalla quedará oscura. No bloquees el móvil; déjalo cerca.',de:'Der Bildschirm bleibt dunkel. Sperre das Handy nicht — leg es einfach neben dich.',pt:'O ecrã ficará escuro. Não bloqueie o telemóvel — pouse-o perto.',fr:'L’écran restera sombre. Ne verrouillez pas le téléphone, posez-le simplement à côté.',pl:'Ekran pozostanie ciemny. Nie blokuj telefonu — po prostu połóż go obok.',it:'Lo schermo resterà scuro. Non bloccare il telefono: appoggialo vicino.',he:'המסך יישאר כהה. אל תנעלו את הטלפון — פשוט הניחו אותו לידכם.',ja:'画面は暗いままです。ロックせず、そばに置いておいてください。',ko:'화면은 어둡게 유지돼요. 잠그지 말고 곁에 두세요.'},
    w_tx: {ru:'Запишите, что крутится в голове, и одно первое действие на завтра. Записи остаются только в телефоне.',uk:'Запишіть, що крутиться в голові, і одну першу дію на завтра. Записи залишаються лише в телефоні.',en:'Write down what’s going round in your head and one first step for tomorrow. Notes stay on your phone only.',es:'Escribe lo que te da vueltas en la cabeza y un primer paso para mañana. Las notas se quedan solo en tu móvil.',de:'Schreib auf, was dir durch den Kopf geht, und einen ersten Schritt für morgen. Die Notizen bleiben nur auf deinem Handy.',pt:'Escreva o que está a rodar na cabeça e um primeiro passo para amanhã. As notas ficam só no telemóvel.',fr:'Notez ce qui tourne dans votre tête et une première action pour demain. Les notes restent uniquement sur votre téléphone.',pl:'Zapisz, co krąży ci po głowie, i jeden pierwszy krok na jutro. Notatki zostają tylko w telefonie.',it:'Scrivi cosa ti gira in testa e un primo passo per domani. Le note restano solo sul telefono.',he:'כתבו מה מסתובב לכם בראש וצעד ראשון אחד למחר. הרשומות נשארות רק בטלפון.',ja:'頭の中をめぐっていることと、明日の最初の一歩をひとつ書き出しましょう。メモはスマホの中だけに残ります。',ko:'머릿속을 맴도는 생각과 내일의 첫 행동 하나를 적어 보세요. 메모는 휴대폰에만 남아요.'},
    w_ph: {ru:'Что не даёт покоя…',uk:'Що не дає спокою…',en:'What’s on your mind…',es:'Lo que me inquieta…',de:'Was mich beschäftigt …',pt:'O que me inquieta…',fr:'Ce qui me préoccupe…',pl:'Co nie daje spokoju…',it:'Cosa mi preoccupa…',he:'מה לא נותן מנוחה…',ja:'気になっていること…',ko:'마음에 걸리는 것…'},
    w_save: {ru:'Отложить до завтра',uk:'Відкласти до завтра',en:'Park it until tomorrow',es:'Dejarlo para mañana',de:'Auf morgen verschieben',pt:'Deixar para amanhã',fr:'Remettre à demain',pl:'Odłóż do jutra',it:'Rimandare a domani',he:'לדחות למחר',ja:'明日まで置いておく',ko:'내일로 미루기'},
    w_done: {ru:'Отложено. Утром вернётесь к этому — сейчас можно отпустить.',uk:'Відкладено. Уранці повернетеся до цього — зараз можна відпустити.',en:'Parked. You’ll come back to it in the morning — for now you can let it go.',es:'Guardado. Volverás a ello por la mañana; ahora puedes soltarlo.',de:'Verschoben. Morgen früh kommst du darauf zurück — jetzt darfst du loslassen.',pt:'Guardado. De manhã volta a isto — agora pode largar.',fr:'C’est noté. Vous y reviendrez demain matin — pour l’instant, vous pouvez lâcher prise.',pl:'Odłożone. Rano do tego wrócisz — teraz możesz odpuścić.',it:'Fatto. Ci tornerai domattina: ora puoi lasciar andare.',he:'נדחה. תחזרו לזה בבוקר — עכשיו אפשר לשחרר.',ja:'置いておきました。朝また向き合えばいいので、今は手放して大丈夫です。',ko:'미뤄 두었어요. 아침에 다시 보면 돼요. 지금은 내려놓아도 괜찮아요.'},
    w_prev: {ru:'Вчера вечером вы отложили:',uk:'Учора ввечері ви відклали:',en:'Last night you parked:',es:'Anoche dejaste para hoy:',de:'Gestern Abend verschoben:',pt:'Ontem à noite deixou para hoje:',fr:'Hier soir, vous avez remis :',pl:'Wczoraj wieczorem odłożyłeś(-aś):',it:'Ieri sera hai rimandato:',he:'אתמול בערב דחיתם:',ja:'昨夜置いておいたこと：',ko:'어젯밤 미뤄 둔 것:'},
    // окно сна (этап 2, 2026-12-24) — winHtml()
    // «После плохой ночи» (2026-12-24, одобрено владельцем): утренняя оценка сна ≤4 из 10 → блок вверху карточки сна до «Понятно»
    bn_t: {"ru": "После плохой ночи", "uk": "Після поганої ночі", "en": "After a bad night", "es": "Después de una mala noche", "de": "Nach einer schlechten Nacht", "pt": "Depois de uma noite ruim", "fr": "Après une mauvaise nuit", "pl": "Po złej nocy", "it": "Dopo una brutta notte", "he": "אחרי לילה רע", "ja": "眠れなかった夜のあとに", "ko": "잠을 설친 밤 다음에는"},
    bn_1: {"ru": "Вставайте в обычное время и вечером не ложитесь раньше — так к следующей ночи накопится больше сонливости.", "uk": "Вставайте у звичний час і ввечері не лягайте раніше — так до наступної ночі накопичиться більше сонливості.", "en": "Get up at your usual time and don’t go to bed earlier tonight — that way more sleep pressure builds up for the next night.", "es": "Levántate a tu hora de siempre y por la noche no te acuestes antes: así se acumula más sueño para la noche siguiente.", "de": "Steh zu deiner gewohnten Zeit auf und geh abends nicht früher ins Bett — so baut sich für die nächste Nacht mehr Schlafdruck auf.", "pt": "Levante-se no horário de sempre e à noite não vá para a cama mais cedo — assim se acumula mais sono para a noite seguinte.", "fr": "Levez-vous à l’heure habituelle et ne vous couchez pas plus tôt ce soir : ainsi, plus de sommeil s’accumule pour la nuit suivante.", "pl": "Wstań o zwykłej porze i wieczorem nie kładź się wcześniej — dzięki temu na następną noc zbierze się więcej senności.", "it": "Alzati alla solita ora e la sera non andare a letto prima: così per la notte successiva si accumula più sonno.", "he": "קומו בשעה הרגילה ואל תלכו לישון מוקדם יותר בערב — כך תצטבר יותר ישנוניות ללילה הבא.", "ja": "いつもの時刻に起き、夜も早く寝床に入らないようにしましょう。そうすると次の夜に向けて眠気がたまります。", "ko": "평소 시간에 일어나고 저녁에도 일찍 눕지 마세요. 그래야 다음 밤을 위한 졸음이 더 쌓여요."},
    bn_2: {"ru": "Если днём совсем тяжело — короткий сон на 20–30 минут, не позже 15:00.", "uk": "Якщо вдень зовсім важко — короткий сон на 20–30 хвилин, не пізніше 15:00.", "en": "If the day is really hard, take a short nap of 20–30 minutes, no later than 3 pm.", "es": "Si el día se hace muy duro, una siesta corta de 20–30 minutos, no más tarde de las 15:00.", "de": "Ist der Tag sehr schwer, hilft ein kurzer Schlaf von 20–30 Minuten, spätestens bis 15 Uhr.", "pt": "Se o dia estiver muito difícil, um cochilo curto de 20–30 minutos, até as 15h.", "fr": "Si la journée est vraiment difficile, une courte sieste de 20 à 30 minutes, au plus tard à 15 h.", "pl": "Jeśli dzień jest bardzo trudny — krótka drzemka 20–30 minut, nie później niż o 15:00.", "it": "Se la giornata è davvero dura, un pisolino breve di 20–30 minuti, non dopo le 15.", "he": "אם היום ממש קשה — תנומה קצרה של 20–30 דקות, לא אחרי 15:00.", "ja": "日中がとてもつらいときは、15時までに20〜30分の短い昼寝を。", "ko": "낮이 너무 힘들면 오후 3시 전에 20~30분 짧게 낮잠을 자세요."},
    bn_3: {"ru": "Утром — 10–15 минут дневного света и немного движения. Кофе — только в первой половине дня.", "uk": "Зранку — 10–15 хвилин денного світла й трохи руху. Кава — тільки в першій половині дня.", "en": "In the morning, get 10–15 minutes of daylight and a little movement. Coffee only in the first half of the day.", "es": "Por la mañana, 10–15 minutos de luz del día y algo de movimiento. Café, solo en la primera mitad del día.", "de": "Morgens 10–15 Minuten Tageslicht und etwas Bewegung. Kaffee nur in der ersten Tageshälfte.", "pt": "De manhã, 10–15 minutos de luz do dia e um pouco de movimento. Café só na primeira metade do dia.", "fr": "Le matin, 10 à 15 minutes de lumière du jour et un peu de mouvement. Le café, seulement dans la première moitié de la journée.", "pl": "Rano — 10–15 minut światła dziennego i trochę ruchu. Kawa — tylko w pierwszej połowie dnia.", "it": "Al mattino, 10–15 minuti di luce del giorno e un po’ di movimento. Il caffè solo nella prima metà della giornata.", "he": "בבוקר — 10–15 דקות של אור יום וקצת תנועה. קפה — רק בחצי הראשון של היום.", "ja": "朝は10〜15分ほど日の光を浴び、少し体を動かしましょう。コーヒーは一日の前半だけにしましょう。", "ko": "아침에는 10~15분 햇빛을 쬐고 조금 움직이세요. 커피는 하루의 전반부에만 드세요."},
    bn_4: {"ru": "Сильно клонит в сон — не садитесь за руль.", "uk": "Сильно хилить на сон — не сідайте за кермо.", "en": "Feeling very sleepy? Don’t drive.", "es": "Si tienes mucho sueño, no conduzcas.", "de": "Bist du sehr müde, fahr nicht Auto.", "pt": "Com muito sono, não dirija.", "fr": "En cas de forte somnolence, ne prenez pas le volant.", "pl": "Gdy bardzo chce ci się spać, nie siadaj za kierownicę.", "it": "Se hai molto sonno, non metterti alla guida.", "he": "מרגישים ישנוניות חזקה? אל תנהגו.", "ja": "強い眠気があるときは運転しないでください。", "ko": "많이 졸리면 운전하지 마세요."},
    bn_5: {"ru": "Одна плохая ночь не отменяет прогресса: смотрят на неделю, а не на одну ночь.", "uk": "Одна погана ніч не скасовує прогресу: дивляться на тиждень, а не на одну ніч.", "en": "One bad night doesn’t cancel your progress: what counts is the week, not a single night.", "es": "Una mala noche no borra el progreso: cuenta la semana, no una sola noche.", "de": "Eine schlechte Nacht macht den Fortschritt nicht zunichte: Es zählt die Woche, nicht eine einzelne Nacht.", "pt": "Uma noite ruim não apaga o progresso: o que conta é a semana, não uma noite só.", "fr": "Une mauvaise nuit n’efface pas vos progrès : c’est la semaine qui compte, pas une seule nuit.", "pl": "Jedna zła noc nie przekreśla postępów: liczy się tydzień, a nie jedna noc.", "it": "Una brutta notte non cancella i progressi: conta la settimana, non una sola notte.", "he": "לילה רע אחד לא מבטל את ההתקדמות: מה שקובע זה השבוע, לא לילה אחד.", "ja": "一晩眠れなくても、それまでの前進は消えません。大切なのは一晩ではなく一週間です。", "ko": "하룻밤 설쳤다고 그동안의 진전이 사라지지 않아요. 중요한 건 하룻밤이 아니라 한 주예요."},
    bn_win: {"ru": "Окно сна сегодня то же: ложиться не раньше {b}.", "uk": "Вікно сну сьогодні те саме: лягати не раніше {b}.", "en": "Your sleep window stays the same today: bed no earlier than {b}.", "es": "Tu ventana de sueño hoy es la misma: acostarte no antes de las {b}.", "de": "Dein Schlaffenster bleibt heute gleich: nicht vor {b} ins Bett.", "pt": "Sua janela de sono hoje é a mesma: deitar não antes das {b}.", "fr": "Votre fenêtre de sommeil reste la même aujourd’hui : coucher pas avant {b}.", "pl": "Okno snu dziś bez zmian: kładź się nie wcześniej niż o {b}.", "it": "La finestra di sonno oggi resta la stessa: a letto non prima delle {b}.", "he": "חלון השינה היום לא משתנה: ללכת לישון לא לפני {b}.", "ja": "今日も睡眠ウィンドウは同じです。寝床に入るのは{b}以降に。", "ko": "오늘도 수면 창은 그대로예요. {b} 이전에는 눕지 마세요."},
    bn_ok: {"ru": "Понятно", "uk": "Зрозуміло", "en": "Got it", "es": "Entendido", "de": "Verstanden", "pt": "Entendi", "fr": "Compris", "pl": "Rozumiem", "it": "Ho capito", "he": "הבנתי", "ja": "わかりました", "ko": "알겠어요"},
    win_t: {ru:'Окно сна',uk:'Вікно сну',en:'Sleep window',es:'Ventana de sueño',de:'Schlaffenster',pt:'Janela de sono',fr:'Fenêtre de sommeil',pl:'Okno snu',it:'Finestra di sonno',he:'חלון שינה',ja:'睡眠ウィンドウ',ko:'수면 창'},
    win_offer: {ru:'Эффективность сна за неделю {e}%: в постели много часов без сна. По методу КПТ-И время в постели можно мягко сократить — неделю держать окно сна, дальше приложение пересчитывает его само.',uk:'Ефективність сну за тиждень {e}%: у ліжку багато годин без сну. За методом КПТ-І час у ліжку можна м’яко скоротити — тиждень тримати вікно сну, далі застосунок перераховує його сам.',en:'Your sleep efficiency this week is {e}%: many hours in bed without sleep. CBT-I gently shortens time in bed — keep a sleep window for a week, then the app recalculates it for you.',es:'Tu eficiencia del sueño esta semana es del {e} %: muchas horas en la cama sin dormir. La TCC-I acorta con suavidad el tiempo en la cama: mantén una ventana de sueño una semana y luego la app la recalcula sola.',de:'Deine Schlafeffizienz diese Woche: {e} % — viele Stunden im Bett ohne Schlaf. Die KVT-I verkürzt die Zeit im Bett sanft: Halte eine Woche ein Schlaffenster ein, danach berechnet die App es selbst neu.',pt:'Sua eficiência do sono nesta semana é {e}%: muitas horas na cama sem dormir. A TCC-I encurta com cuidado o tempo na cama: mantenha uma janela de sono por uma semana e depois o app a recalcula sozinho.',fr:'Votre efficacité du sommeil cette semaine : {e} % — beaucoup d’heures au lit sans dormir. La TCC-I réduit en douceur le temps au lit : gardez une fenêtre de sommeil pendant une semaine, ensuite l’application la recalcule seule.',pl:'Twoja efektywność snu w tym tygodniu to {e}%: dużo godzin w łóżku bez snu. CBT-I łagodnie skraca czas w łóżku — przez tydzień trzymaj się okna snu, potem aplikacja sama je przeliczy.',it:'La tua efficienza del sonno questa settimana è {e}%: molte ore a letto senza dormire. La CBT-I accorcia con dolcezza il tempo a letto: mantieni una finestra di sonno per una settimana, poi l’app la ricalcola da sola.',he:'יעילות השינה השבוע: {e}% — שעות רבות במיטה בלי שינה. בשיטת CBT-I מקצרים בעדינות את הזמן במיטה: שומרים על חלון שינה שבוע, ואחר כך האפליקציה מחשבת אותו מחדש בעצמה.',ja:'今週の睡眠効率は{e}%です。ベッドで眠れずに過ごす時間が長くなっています。CBT-Iでは、ベッドにいる時間をゆるやかに短くします。1週間、睡眠ウィンドウを守ると、その後はアプリが自動で計算し直します。',ko:'이번 주 수면 효율은 {e}%예요. 침대에서 잠들지 못한 채 보내는 시간이 길어요. CBT-I에서는 침대에 있는 시간을 부드럽게 줄여요. 일주일 동안 수면 창을 지키면, 그다음은 앱이 알아서 다시 계산해요.'},
    win_line: {ru:'Вставать в {r}, ложиться не раньше {b}',uk:'Вставати о {r}, лягати не раніше {b}',en:'Get up at {r}, go to bed no earlier than {b}',es:'Levántate a las {r}, acuéstate no antes de las {b}',de:'Aufstehen um {r}, ins Bett nicht vor {b}',pt:'Levante-se às {r}, deite-se não antes das {b}',fr:'Se lever à {r}, se coucher pas avant {b}',pl:'Wstawaj o {r}, kładź się nie wcześniej niż o {b}',it:'Alzati alle {r}, vai a letto non prima delle {b}',he:'לקום ב־{r}, ללכת לישון לא לפני {b}',ja:'{r}に起きる・{b}より前にはベッドに入らない',ko:'{r}에 일어나기 · {b} 전에는 눕지 않기'},
    win_go: {ru:'Начать окно сна',uk:'Почати вікно сну',en:'Start the sleep window',es:'Empezar la ventana de sueño',de:'Schlaffenster starten',pt:'Começar a janela de sono',fr:'Commencer la fenêtre de sommeil',pl:'Zacznij okno snu',it:'Inizia la finestra di sonno',he:'להתחיל חלון שינה',ja:'睡眠ウィンドウを始める',ko:'수면 창 시작하기'},
    win_rules: {ru:'Вставайте в одно время каждый день, даже в выходные и после плохой ночи. Ложитесь, только когда клонит в сон, и не раньше этого времени. Окно не короче 6 часов. Первые 1–2 недели днём может сильнее хотеться спать — если сонливость сильная, не садитесь за руль и остановите окно.',uk:'Вставайте в один час щодня, навіть у вихідні й після поганої ночі. Лягайте, лише коли хилить на сон, і не раніше цього часу. Вікно не коротше 6 годин. Перші 1–2 тижні вдень може більше хотітися спати — якщо сонливість сильна, не сідайте за кермо й зупиніть вікно.',en:'Get up at the same time every day, even at weekends and after a bad night. Go to bed only when you feel sleepy, and not before this time. The window is never shorter than 6 hours. In the first 1–2 weeks you may feel sleepier during the day — if it is strong, don’t drive and stop the window.',es:'Levántate a la misma hora todos los días, también el fin de semana y después de una mala noche. Acuéstate solo cuando tengas sueño y no antes de esa hora. La ventana nunca baja de 6 horas. Las primeras 1–2 semanas puedes tener más sueño de día: si es fuerte, no conduzcas y detén la ventana.',de:'Steh jeden Tag zur gleichen Zeit auf, auch am Wochenende und nach einer schlechten Nacht. Geh nur ins Bett, wenn du müde bist, und nicht vor dieser Uhrzeit. Das Fenster ist nie kürzer als 6 Stunden. In den ersten 1–2 Wochen kannst du tagsüber müder sein — wenn es stark ist, fahr nicht Auto und beende das Fenster.',pt:'Levante-se no mesmo horário todos os dias, inclusive nos fins de semana e depois de uma noite ruim. Deite-se só quando sentir sono e não antes desse horário. A janela nunca é menor que 6 horas. Nas primeiras 1–2 semanas você pode sentir mais sono durante o dia — se for forte, não dirija e pare a janela.',fr:'Levez-vous à la même heure chaque jour, y compris le week-end et après une mauvaise nuit. Couchez-vous seulement quand vous avez sommeil, et pas avant cette heure. La fenêtre ne descend jamais sous 6 heures. Les 1–2 premières semaines, la somnolence de jour peut augmenter : si elle est forte, ne conduisez pas et arrêtez la fenêtre.',pl:'Wstawaj o tej samej porze codziennie, także w weekendy i po złej nocy. Kładź się tylko wtedy, gdy czujesz senność, i nie wcześniej niż o tej porze. Okno nigdy nie jest krótsze niż 6 godzin. Przez pierwsze 1–2 tygodnie w dzień może chcieć ci się spać bardziej — jeśli senność jest silna, nie prowadź auta i zatrzymaj okno.',it:'Alzati alla stessa ora ogni giorno, anche nel fine settimana e dopo una brutta notte. Vai a letto solo quando hai sonno, e non prima di quest’ora. La finestra non è mai più corta di 6 ore. Nelle prime 1–2 settimane di giorno potresti avere più sonno: se è forte, non guidare e ferma la finestra.',he:'קומו באותה שעה בכל יום, גם בסופי שבוע ואחרי לילה רע. לכו לישון רק כשמרגישים ישנוניות, ולא לפני השעה הזו. החלון אף פעם לא קצר מ־6 שעות. בשבוע-שבועיים הראשונים ייתכן שתרגישו ישנוניות חזקה יותר ביום — אם היא חזקה, אל תנהגו ועצרו את החלון.',ja:'週末やよく眠れなかった翌日も、毎日同じ時間に起きましょう。眠気を感じたときだけ、この時刻以降にベッドに入ります。ウィンドウは6時間より短くしません。最初の1〜2週間は日中の眠気が強くなることがあります。強い場合は運転を控え、ウィンドウを止めてください。',ko:'주말이나 잠을 설친 다음 날에도 매일 같은 시간에 일어나세요. 졸릴 때만, 그리고 이 시간 이후에 잠자리에 드세요. 수면 창은 6시간보다 짧아지지 않아요. 처음 1~2주는 낮에 더 졸릴 수 있어요. 졸음이 심하면 운전하지 말고 수면 창을 멈추세요.'},
    win_up: {ru:'Эффективность за неделю {e}% — окно стало на 15 минут длиннее.',uk:'Ефективність за тиждень {e}% — вікно стало на 15 хвилин довшим.',en:'Efficiency this week {e}% — the window is now 15 minutes longer.',es:'Eficiencia de la semana: {e} %. La ventana es ahora 15 minutos más larga.',de:'Effizienz der Woche {e} % — das Fenster ist jetzt 15 Minuten länger.',pt:'Eficiência da semana: {e}%. A janela agora é 15 minutos mais longa.',fr:'Efficacité de la semaine : {e} % — la fenêtre s’allonge de 15 minutes.',pl:'Efektywność w tym tygodniu {e}% — okno jest teraz dłuższe o 15 minut.',it:'Efficienza della settimana {e}% — la finestra ora è più lunga di 15 minuti.',he:'יעילות השבוע {e}% — החלון ארוך עכשיו ב־15 דקות.',ja:'今週の効率は{e}% — ウィンドウを15分長くしました。',ko:'이번 주 효율 {e}% — 수면 창을 15분 늘렸어요.'},
    win_down: {ru:'Эффективность за неделю {e}% — окно стало на 15 минут короче (не меньше 6 часов).',uk:'Ефективність за тиждень {e}% — вікно стало на 15 хвилин коротшим (не менше 6 годин).',en:'Efficiency this week {e}% — the window is now 15 minutes shorter (never under 6 hours).',es:'Eficiencia de la semana: {e} %. La ventana es ahora 15 minutos más corta (nunca menos de 6 horas).',de:'Effizienz der Woche {e} % — das Fenster ist jetzt 15 Minuten kürzer (nie unter 6 Stunden).',pt:'Eficiência da semana: {e}%. A janela agora é 15 minutos mais curta (nunca menos de 6 horas).',fr:'Efficacité de la semaine : {e} % — la fenêtre raccourcit de 15 minutes (jamais sous 6 heures).',pl:'Efektywność w tym tygodniu {e}% — okno jest teraz krótsze o 15 minut (nigdy poniżej 6 godzin).',it:'Efficienza della settimana {e}% — la finestra ora è più corta di 15 minuti (mai sotto le 6 ore).',he:'יעילות השבוע {e}% — החלון קצר עכשיו ב־15 דקות (אף פעם לא פחות מ־6 שעות).',ja:'今週の効率は{e}% — ウィンドウを15分短くしました（6時間未満にはしません）。',ko:'이번 주 효율 {e}% — 수면 창을 15분 줄였어요(6시간 미만으로는 줄이지 않아요).'},
    win_same: {ru:'Эффективность за неделю {e}% — окно оставляем как есть.',uk:'Ефективність за тиждень {e}% — вікно залишаємо як є.',en:'Efficiency this week {e}% — the window stays the same.',es:'Eficiencia de la semana: {e} %. La ventana se queda igual.',de:'Effizienz der Woche {e} % — das Fenster bleibt gleich.',pt:'Eficiência da semana: {e}%. A janela continua igual.',fr:'Efficacité de la semaine : {e} % — la fenêtre reste la même.',pl:'Efektywność w tym tygodniu {e}% — okno zostaje bez zmian.',it:'Efficienza della settimana {e}% — la finestra resta uguale.',he:'יעילות השבוע {e}% — החלון נשאר כמו שהוא.',ja:'今週の効率は{e}% — ウィンドウはそのままです。',ko:'이번 주 효율 {e}% — 수면 창은 그대로예요.'},
    win_need: {ru:'За неделю меньше 5 ночей в дневнике — окно оставляем как есть. Отмечайте сон по утрам.',uk:'За тиждень менше 5 ночей у щоденнику — вікно залишаємо як є. Позначайте сон щоранку.',en:'Fewer than 5 nights in the diary this week — the window stays the same. Log your sleep in the mornings.',es:'Menos de 5 noches en el diario esta semana: la ventana se queda igual. Registra tu sueño por las mañanas.',de:'Weniger als 5 Nächte im Tagebuch diese Woche — das Fenster bleibt gleich. Trag morgens deinen Schlaf ein.',pt:'Menos de 5 noites no diário nesta semana: a janela continua igual. Registre o sono pela manhã.',fr:'Moins de 5 nuits dans l’agenda cette semaine : la fenêtre reste la même. Notez votre sommeil le matin.',pl:'W tym tygodniu mniej niż 5 nocy w dzienniku — okno zostaje bez zmian. Zapisuj sen rano.',it:'Meno di 5 notti nel diario questa settimana — la finestra resta uguale. Registra il sonno al mattino.',he:'השבוע פחות מ־5 לילות ביומן — החלון נשאר כמו שהוא. רשמו את השינה בבקרים.',ja:'今週の日誌は5晩未満のため、ウィンドウはそのままです。毎朝、睡眠を記録しましょう。',ko:'이번 주 일지가 5일 밤 미만이라 수면 창은 그대로예요. 아침마다 수면을 기록하세요.'},
    win_pause: {ru:'Окно сна на паузе: за последние 2 недели были отметки о дыхании во сне, сонливости днём, беспокойных ногах или настроении. Сначала обсудите их с врачом или специалистом, а пока спите столько, сколько нужно.',uk:'Вікно сну на паузі: за останні 2 тижні були позначки про дихання уві сні, сонливість удень, неспокійні ноги або настрій. Спершу обговоріть їх з лікарем або спеціалістом, а поки спіть стільки, скільки потрібно.',en:'Sleep window paused: in the last 2 weeks you noted breathing in sleep, daytime sleepiness, restless legs or mood. Talk these over with a doctor or specialist first, and for now sleep as much as you need.',es:'Ventana de sueño en pausa: en las últimas 2 semanas anotaste algo sobre la respiración al dormir, somnolencia de día, piernas inquietas o el ánimo. Háblalo primero con tu médico o especialista y, mientras tanto, duerme lo que necesites.',de:'Schlaffenster pausiert: In den letzten 2 Wochen hast du etwas zu Atmung im Schlaf, Tagesmüdigkeit, unruhigen Beinen oder Stimmung notiert. Besprich das zuerst mit deiner Ärztin, deinem Arzt oder einer Fachperson und schlaf bis dahin so viel, wie du brauchst.',pt:'Janela de sono pausada: nas últimas 2 semanas você marcou algo sobre a respiração no sono, sonolência durante o dia, pernas inquietas ou humor. Converse primeiro com o médico ou especialista e, por enquanto, durma o quanto precisar.',fr:'Fenêtre de sommeil en pause : ces 2 dernières semaines, vous avez noté quelque chose sur la respiration pendant le sommeil, la somnolence de jour, les jambes sans repos ou le moral. Parlez-en d’abord à un médecin ou à un spécialiste et, en attendant, dormez autant qu’il vous faut.',pl:'Okno snu wstrzymane: w ostatnich 2 tygodniach pojawiły się zapiski o oddechu we śnie, senności w dzień, niespokojnych nogach lub nastroju. Najpierw omów je z lekarzem lub specjalistą, a na razie śpij tyle, ile potrzebujesz.',it:'Finestra di sonno in pausa: nelle ultime 2 settimane hai segnato qualcosa sul respiro nel sonno, sulla sonnolenza di giorno, sulle gambe senza riposo o sull’umore. Parlane prima con il medico o con uno specialista e, nel frattempo, dormi quanto ti serve.',he:'חלון השינה מושהה: בשבועיים האחרונים סימנתם משהו על נשימה בשינה, ישנוניות ביום, רגליים חסרות מנוחה או מצב רוח. דברו על כך קודם עם רופא או איש מקצוע, ובינתיים ישנו כמה שצריך.',ja:'睡眠ウィンドウを一時停止しています。この2週間に、睡眠中の呼吸、日中の眠気、むずむず脚、気分についての記録がありました。まず医師または専門家に相談し、それまでは必要なだけ眠ってください。',ko:'수면 창을 잠시 멈췄어요. 최근 2주 동안 수면 중 호흡, 낮 졸음, 하지불안, 기분에 관한 기록이 있었어요. 먼저 의사나 전문가와 상담하고, 그동안은 필요한 만큼 주무세요.'},
    win_stop: {ru:'Остановить окно сна',uk:'Зупинити вікно сну',en:'Stop the sleep window',es:'Detener la ventana de sueño',de:'Schlaffenster beenden',pt:'Parar a janela de sono',fr:'Arrêter la fenêtre de sommeil',pl:'Zatrzymaj okno snu',it:'Ferma la finestra di sonno',he:'לעצור את חלון השינה',ja:'睡眠ウィンドウを止める',ko:'수면 창 멈추기'},
  };

  // Сценарии голоса. Без цифр с единицами («5 с» голос читает плохо) — словами.
  var SAY = {
    intro: {ru:'Устройтесь удобно. Сейчас ничего не нужно делать правильно. Просто слушайте.',uk:'Влаштуйтеся зручно. Зараз нічого не треба робити правильно. Просто слухайте.',en:'Get comfortable. There’s nothing to get right now. Just listen.',es:'Ponte cómodo. Ahora no hay nada que hacer bien. Solo escucha.',de:'Mach es dir bequem. Jetzt musst du nichts richtig machen. Hör einfach zu.',pt:'Fique confortável. Agora não há nada a fazer bem. Apenas ouça.',fr:'Installez-vous confortablement. Il n’y a rien à réussir maintenant. Écoutez simplement.',pl:'Ułóż się wygodnie. Teraz nic nie musi być zrobione dobrze. Po prostu słuchaj.',it:'Mettiti comodo. Ora non c’è niente da fare bene. Ascolta e basta.',he:'התרווחו בנוחות. עכשיו אין שום דבר שצריך לעשות נכון. רק הקשיבו.',ja:'楽な姿勢になりましょう。今は何も上手にやる必要はありません。ただ聞いていてください。',ko:'편안하게 자리 잡으세요. 지금은 잘해야 할 것이 없어요. 그냥 들어 보세요.'},
    breath: {ru:'Дышим медленно: вдох на четыре счёта, выдох на шесть. Выдох длиннее вдоха.',uk:'Дихаємо повільно: вдих на чотири рахунки, видих на шість. Видих довший за вдих.',en:'Breathe slowly: in for four counts, out for six. The out-breath is longer than the in-breath.',es:'Respira despacio: inhala en cuatro tiempos, exhala en seis. La exhalación, más larga que la inhalación.',de:'Atme langsam: vier Zähler ein, sechs aus. Das Ausatmen ist länger als das Einatmen.',pt:'Respire devagar: inspire em quatro tempos, expire em seis. A expiração é mais longa que a inspiração.',fr:'Respirez lentement : inspirez sur quatre temps, expirez sur six. L’expiration est plus longue que l’inspiration.',pl:'Oddychaj powoli: wdech na cztery, wydech na sześć. Wydech dłuższy niż wdech.',it:'Respira lentamente: inspira in quattro tempi, espira in sei. L’espirazione è più lunga dell’inspirazione.',he:'נושמים לאט: שאיפה על ארבע, נשיפה על שש. הנשיפה ארוכה מהשאיפה.',ja:'ゆっくり呼吸します。4つ数えて吸い、6つ数えて吐きます。吐く息を長めに。',ko:'천천히 숨 쉬어요. 넷에 들이쉬고 여섯에 내쉬어요. 내쉬는 숨을 더 길게.'},
    pmr_in: {ru:'Теперь по очереди напрягаем и отпускаем мышцы. Напрягайте мягко, без боли.',uk:'Тепер по черзі напружуємо й відпускаємо м’язи. Напружуйте м’яко, без болю.',en:'Now we’ll tense and release the muscles one group at a time. Tense gently, never to the point of pain.',es:'Ahora tensamos y soltamos los músculos por turnos. Tensa con suavidad, sin dolor.',de:'Jetzt spannen wir nacheinander Muskeln an und lassen los. Sanft anspannen, ohne Schmerz.',pt:'Agora vamos tensionar e soltar os músculos, um grupo de cada vez. Tensione com suavidade, sem dor.',fr:'Maintenant, on contracte puis relâche les muscles, groupe après groupe. Contractez doucement, sans douleur.',pl:'Teraz po kolei napinamy i rozluźniamy mięśnie. Napinaj łagodnie, bez bólu.',it:'Ora tendiamo e rilassiamo i muscoli, un gruppo alla volta. Tendi con delicatezza, senza dolore.',he:'עכשיו נכווץ ונרפה שרירים, קבוצה אחר קבוצה. מכווצים בעדינות, בלי כאב.',ja:'次は筋肉を順番に力を入れてはゆるめます。痛くない程度に、やさしく力を入れてください。',ko:'이제 근육을 차례로 힘주었다가 풀어요. 아프지 않게 부드럽게 힘을 주세요.'},
    scan_in: {ru:'Теперь просто проходим вниманием по телу. Ничего не меняем — только замечаем.',uk:'Тепер просто проходимо увагою по тілу. Нічого не змінюємо — лише помічаємо.',en:'Now we simply move our attention through the body. Change nothing — just notice.',es:'Ahora solo recorremos el cuerpo con la atención. No cambies nada, solo observa.',de:'Jetzt wandern wir nur mit der Aufmerksamkeit durch den Körper. Nichts ändern — nur bemerken.',pt:'Agora apenas percorremos o corpo com a atenção. Não mude nada — só repare.',fr:'Maintenant, on parcourt simplement le corps avec l’attention. On ne change rien, on remarque.',pl:'Teraz po prostu przechodzimy uwagą przez ciało. Niczego nie zmieniamy — tylko zauważamy.',it:'Ora percorriamo semplicemente il corpo con l’attenzione. Non cambiare nulla, osserva soltanto.',he:'עכשיו פשוט עוברים בתשומת לב על הגוף. לא משנים כלום — רק שמים לב.',ja:'今度は注意を体に沿ってゆっくり移していきます。何も変えず、ただ気づくだけ。',ko:'이제 주의를 몸 구석구석으로 옮겨 가요. 아무것도 바꾸지 말고 알아차리기만 해요.'},
    outro: {ru:'Ложитесь, когда потянет в сон. Спокойной ночи.',uk:'Лягайте, коли потягне на сон. Добраніч.',en:'Lie down when you feel sleepy. Good night.',es:'Acuéstate cuando te entre el sueño. Buenas noches.',de:'Leg dich hin, wenn du müde wirst. Gute Nacht.',pt:'Deite-se quando sentir sono. Boa noite.',fr:'Couchez-vous quand le sommeil vient. Bonne nuit.',pl:'Połóż się, kiedy poczujesz senność. Dobranoc.',it:'Sdraiati quando ti viene sonno. Buonanotte.',he:'שכבו כשתרגישו שמתחיל להיות ישנוני. לילה טוב.',ja:'眠くなったら横になりましょう。おやすみなさい。',ko:'졸음이 오면 누우세요. 잘 자요.'}
  };
  var PMR = [
    {ru:'Сожмите кисти в кулаки. Держите… И отпустите. Почувствуйте разницу.',uk:'Стисніть кисті в кулаки. Тримайте… І відпустіть. Відчуйте різницю.',en:'Make fists with both hands. Hold… And let go. Notice the difference.',es:'Cierra las manos en puños. Mantén… Y suelta. Nota la diferencia.',de:'Balle beide Hände zu Fäusten. Halten … Und loslassen. Spüre den Unterschied.',pt:'Feche as mãos em punho. Segure… E solte. Sinta a diferença.',fr:'Serrez les poings. Tenez… Et relâchez. Sentez la différence.',pl:'Zaciśnij dłonie w pięści. Trzymaj… I puść. Poczuj różnicę.',it:'Stringi i pugni. Tieni… E lascia andare. Senti la differenza.',he:'קפצו את כפות הידיים לאגרופים. החזיקו… ושחררו. הרגישו את ההבדל.',ja:'両手を握りこぶしに。そのまま…はい、ゆるめて。違いを感じてください。',ko:'두 손을 주먹 쥐어요. 그대로… 이제 풀어요. 차이를 느껴 보세요.'},
    {ru:'Поднимите плечи к ушам. Держите… И уроните. Пусть тяжелеют.',uk:'Підніміть плечі до вух. Тримайте… І опустіть. Нехай важчають.',en:'Lift your shoulders up to your ears. Hold… And drop them. Let them grow heavy.',es:'Sube los hombros hacia las orejas. Mantén… Y déjalos caer. Que pesen.',de:'Zieh die Schultern zu den Ohren. Halten … Und fallen lassen. Lass sie schwer werden.',pt:'Suba os ombros até às orelhas. Segure… E deixe cair. Deixe-os pesar.',fr:'Montez les épaules vers les oreilles. Tenez… Et laissez-les tomber. Qu’elles deviennent lourdes.',pl:'Unieś ramiona do uszu. Trzymaj… I opuść. Niech stają się ciężkie.',it:'Alza le spalle verso le orecchie. Tieni… E lasciale cadere. Che diventino pesanti.',he:'הרימו את הכתפיים לאוזניים. החזיקו… והפילו. תנו להן להכביד.',ja:'肩を耳のほうへ持ち上げて。そのまま…ストンと下ろします。重くなるのにまかせて。',ko:'어깨를 귀 쪽으로 올려요. 그대로… 툭 떨어뜨려요. 무거워지게 두세요.'},
    {ru:'Наморщите лоб и зажмурьтесь. Держите… И расслабьте лицо. Челюсть свободна.',uk:'Наморщіть лоб і заплющіть очі міцно. Тримайте… І розслабте обличчя. Щелепа вільна.',en:'Frown and squeeze your eyes shut. Hold… And soften your face. Let your jaw go loose.',es:'Frunce la frente y aprieta los ojos. Mantén… Y relaja la cara. La mandíbula, suelta.',de:'Runzle die Stirn und kneif die Augen zu. Halten … Und das Gesicht entspannen. Der Kiefer locker.',pt:'Franza a testa e feche os olhos com força. Segure… E relaxe o rosto. O maxilar solto.',fr:'Froncez le front et plissez les yeux. Tenez… Et détendez le visage. La mâchoire libre.',pl:'Zmarszcz czoło i zaciśnij powieki. Trzymaj… I rozluźnij twarz. Szczęka swobodna.',it:'Aggrotta la fronte e strizza gli occhi. Tieni… E rilassa il viso. La mascella libera.',he:'קמטו את המצח ועצמו חזק את העיניים. החזיקו… והרפו את הפנים. הלסת משוחררת.',ja:'眉間にしわを寄せ、目をぎゅっと閉じて。そのまま…顔をゆるめます。あごも楽に。',ko:'이마를 찡그리고 눈을 꼭 감아요. 그대로… 얼굴을 풀어요. 턱도 편하게.'},
    {ru:'Втяните живот и напрягите. Держите… И отпустите. Дыхание свободное.',uk:'Втягніть живіт і напружте. Тримайте… І відпустіть. Дихання вільне.',en:'Pull your belly in and tighten it. Hold… And release. Let your breath flow freely.',es:'Mete el abdomen y ténsalo. Mantén… Y suelta. La respiración, libre.',de:'Zieh den Bauch ein und spann an. Halten … Und loslassen. Der Atem fließt frei.',pt:'Encolha a barriga e contraia. Segure… E solte. A respiração livre.',fr:'Rentrez le ventre et contractez. Tenez… Et relâchez. La respiration est libre.',pl:'Wciągnij brzuch i napnij. Trzymaj… I puść. Oddech swobodny.',it:'Tira dentro la pancia e contrai. Tieni… E lascia. Il respiro libero.',he:'אספו את הבטן פנימה וכווצו. החזיקו… ושחררו. הנשימה חופשית.',ja:'お腹を引き込んで力を入れて。そのまま…ゆるめます。呼吸は自由に。',ko:'배를 당겨 힘을 줘요. 그대로… 풀어요. 숨은 자연스럽게.'},
    {ru:'Напрягите бёдра и ягодицы. Держите… И отпустите.',uk:'Напружте стегна і сідниці. Тримайте… І відпустіть.',en:'Tighten your thighs and buttocks. Hold… And let go.',es:'Tensa muslos y glúteos. Mantén… Y suelta.',de:'Spann Oberschenkel und Gesäß an. Halten … Und loslassen.',pt:'Contraia coxas e glúteos. Segure… E solte.',fr:'Contractez les cuisses et les fessiers. Tenez… Et relâchez.',pl:'Napnij uda i pośladki. Trzymaj… I puść.',it:'Contrai cosce e glutei. Tieni… E lascia andare.',he:'כווצו את הירכיים והישבן. החזיקו… ושחררו.',ja:'太ももとお尻に力を入れて。そのまま…ゆるめます。',ko:'허벅지와 엉덩이에 힘을 줘요. 그대로… 풀어요.'},
    {ru:'Потяните носки на себя, напрягите икры. Держите… И отпустите. Ноги тяжёлые и тёплые.',uk:'Потягніть носки на себе, напружте литки. Тримайте… І відпустіть. Ноги важкі й теплі.',en:'Pull your toes towards you and tighten your calves. Hold… And let go. Your legs are heavy and warm.',es:'Lleva las puntas de los pies hacia ti y tensa las pantorrillas. Mantén… Y suelta. Las piernas, pesadas y cálidas.',de:'Zieh die Zehen zu dir und spann die Waden an. Halten … Und loslassen. Die Beine sind schwer und warm.',pt:'Puxe as pontas dos pés para si e contraia as panturrilhas. Segure… E solte. As pernas pesadas e quentes.',fr:'Ramenez les orteils vers vous, contractez les mollets. Tenez… Et relâchez. Les jambes sont lourdes et chaudes.',pl:'Przyciągnij palce stóp do siebie, napnij łydki. Trzymaj… I puść. Nogi ciężkie i ciepłe.',it:'Porta le punte dei piedi verso di te e contrai i polpacci. Tieni… E lascia. Le gambe pesanti e calde.',he:'משכו את כפות הרגליים אליכם וכווצו את השוקיים. החזיקו… ושחררו. הרגליים כבדות וחמות.',ja:'つま先を手前に引き、ふくらはぎに力を入れて。そのまま…ゆるめます。脚が重く、温かくなります。',ko:'발끝을 몸 쪽으로 당기고 종아리에 힘을 줘요. 그대로… 풀어요. 다리가 무겁고 따뜻해요.'}
  ];
  var SCAN = [
    {ru:'Внимание — на стопы. Просто заметьте, что они чувствуют.',uk:'Увага — на стопи. Просто помітьте, що вони відчувають.',en:'Bring your attention to your feet. Just notice what they feel.',es:'Lleva la atención a los pies. Solo nota lo que sienten.',de:'Richte die Aufmerksamkeit auf die Füße. Nimm einfach wahr, was sie spüren.',pt:'Leve a atenção aos pés. Apenas repare no que sentem.',fr:'Portez l’attention sur vos pieds. Remarquez simplement ce qu’ils ressentent.',pl:'Uwaga na stopy. Po prostu zauważ, co czują.',it:'Porta l’attenzione ai piedi. Nota soltanto cosa sentono.',he:'תשומת הלב — לכפות הרגליים. רק שימו לב מה הן מרגישות.',ja:'足の裏に注意を向けます。何を感じているか、ただ気づいてください。',ko:'발에 주의를 두세요. 무엇이 느껴지는지 알아차리기만 해요.'},
    {ru:'Голени и колени. Ничего не меняйте — только замечайте.',uk:'Гомілки й коліна. Нічого не змінюйте — лише помічайте.',en:'Your shins and knees. Change nothing — just notice.',es:'Las espinillas y las rodillas. No cambies nada, solo observa.',de:'Schienbeine und Knie. Nichts ändern — nur wahrnehmen.',pt:'Canelas e joelhos. Não mude nada — só repare.',fr:'Les tibias et les genoux. Ne changez rien, remarquez.',pl:'Golenie i kolana. Niczego nie zmieniaj — tylko zauważaj.',it:'Stinchi e ginocchia. Non cambiare nulla, osserva.',he:'השוקיים והברכיים. לא משנים כלום — רק שמים לב.',ja:'すねとひざ。何も変えず、ただ気づくだけ。',ko:'정강이와 무릎. 아무것도 바꾸지 말고 알아차리기만.'},
    {ru:'Бёдра и таз. Тело тяжелеет и опирается на кровать.',uk:'Стегна й таз. Тіло важчає і спирається на ліжко.',en:'Your thighs and hips. Your body grows heavy and sinks into the bed.',es:'Muslos y pelvis. El cuerpo se vuelve pesado y descansa sobre la cama.',de:'Oberschenkel und Becken. Der Körper wird schwer und sinkt ins Bett.',pt:'Coxas e bacia. O corpo fica pesado e apoia-se na cama.',fr:'Les cuisses et le bassin. Le corps s’alourdit et repose sur le lit.',pl:'Uda i miednica. Ciało staje się ciężkie i opiera się na łóżku.',it:'Cosce e bacino. Il corpo si fa pesante e si appoggia al letto.',he:'הירכיים והאגן. הגוף מכביד ונשען על המיטה.',ja:'太ももと骨盤。体が重くなり、ベッドに身をあずけます。',ko:'허벅지와 골반. 몸이 무거워지며 침대에 기대요.'},
    {ru:'Живот и грудь. Дыхание идёт само.',uk:'Живіт і груди. Дихання йде само.',en:'Your belly and chest. Your breath moves on its own.',es:'Abdomen y pecho. La respiración va sola.',de:'Bauch und Brust. Der Atem geht von selbst.',pt:'Barriga e peito. A respiração acontece sozinha.',fr:'Le ventre et la poitrine. La respiration se fait toute seule.',pl:'Brzuch i klatka piersiowa. Oddech płynie sam.',it:'Pancia e petto. Il respiro va da solo.',he:'הבטן והחזה. הנשימה זורמת מעצמה.',ja:'お腹と胸。呼吸は自然に続いています。',ko:'배와 가슴. 숨은 저절로 쉬어져요.'},
    {ru:'Руки — от плеч до кончиков пальцев. Тёплые и тяжёлые.',uk:'Руки — від плечей до кінчиків пальців. Теплі й важкі.',en:'Your arms, from shoulders to fingertips. Warm and heavy.',es:'Los brazos, de los hombros a la punta de los dedos. Cálidos y pesados.',de:'Die Arme, von den Schultern bis in die Fingerspitzen. Warm und schwer.',pt:'Os braços, dos ombros às pontas dos dedos. Quentes e pesados.',fr:'Les bras, des épaules au bout des doigts. Chauds et lourds.',pl:'Ręce — od ramion po czubki palców. Ciepłe i ciężkie.',it:'Le braccia, dalle spalle alla punta delle dita. Calde e pesanti.',he:'הידיים — מהכתפיים ועד קצות האצבעות. חמות וכבדות.',ja:'腕、肩から指先まで。温かく、重く。',ko:'팔, 어깨부터 손끝까지. 따뜻하고 무거워요.'},
    {ru:'Шея, лицо, лоб. Пришла мысль — заметьте её и вернитесь к дыханию.',uk:'Шия, обличчя, лоб. Прийшла думка — помітьте її і поверніться до дихання.',en:'Your neck, face, forehead. If a thought comes, notice it and come back to your breath.',es:'Cuello, cara, frente. Si llega un pensamiento, obsérvalo y vuelve a la respiración.',de:'Nacken, Gesicht, Stirn. Kommt ein Gedanke, bemerke ihn und kehre zum Atem zurück.',pt:'Pescoço, rosto, testa. Se vier um pensamento, repare nele e volte à respiração.',fr:'La nuque, le visage, le front. Si une pensée vient, remarquez-la et revenez à la respiration.',pl:'Szyja, twarz, czoło. Przyszła myśl — zauważ ją i wróć do oddechu.',it:'Collo, viso, fronte. Se arriva un pensiero, notalo e torna al respiro.',he:'הצוואר, הפנים, המצח. הגיעה מחשבה — שימו לב אליה וחזרו לנשימה.',ja:'首、顔、額。考えが浮かんだら、それに気づいて呼吸に戻りましょう。',ko:'목, 얼굴, 이마. 생각이 떠오르면 알아차리고 다시 숨으로 돌아와요.'}
  ];
  var AWAKE = [
    {ru:'Не спится — так бывает у всех. Одна ночь ничего не решает.',uk:'Не спиться — так буває в усіх. Одна ніч нічого не вирішує.',en:'Can’t sleep — it happens to everyone. One night decides nothing.',es:'No puedes dormir: le pasa a todo el mundo. Una noche no decide nada.',de:'Nicht schlafen können — das passiert jedem. Eine Nacht entscheidet nichts.',pt:'Não consegue dormir — acontece a toda a gente. Uma noite não decide nada.',fr:'Pas de sommeil — cela arrive à tout le monde. Une nuit ne décide de rien.',pl:'Nie możesz zasnąć — każdemu się to zdarza. Jedna noc niczego nie przesądza.',it:'Non riesci a dormire: capita a tutti. Una notte non decide nulla.',he:'לא נרדמים — זה קורה לכולם. לילה אחד לא מכריע דבר.',ja:'眠れないのは誰にでもあることです。一晩で何かが決まるわけではありません。',ko:'잠이 안 오는 건 누구에게나 있어요. 하룻밤이 결정하는 건 없어요.'},
    {ru:'Не лежите в ожидании сна. Встаньте и перейдите в другую комнату.',uk:'Не лежіть в очікуванні сну. Встаньте і перейдіть до іншої кімнати.',en:'Don’t lie there waiting for sleep. Get up and go to another room.',es:'No te quedes tumbado esperando el sueño. Levántate y ve a otra habitación.',de:'Bleib nicht liegen und warte auf den Schlaf. Steh auf und geh in ein anderes Zimmer.',pt:'Não fique deitado à espera do sono. Levante-se e vá para outra divisão.',fr:'Ne restez pas allongé à attendre le sommeil. Levez-vous et allez dans une autre pièce.',pl:'Nie leż, czekając na sen. Wstań i przejdź do innego pokoju.',it:'Non restare sdraiato ad aspettare il sonno. Alzati e vai in un’altra stanza.',he:'אל תשכבו ותחכו לשינה. קומו ועברו לחדר אחר.',ja:'眠りを待って横になり続けないで。起きて別の部屋へ移りましょう。',ko:'잠을 기다리며 누워 있지 마세요. 일어나서 다른 방으로 가세요.'},
    {ru:'Свет приглушённый. Без новостей и соцсетей: книга, тихая музыка, тёплый напиток без кофеина.',uk:'Світло приглушене. Без новин і соцмереж: книжка, тиха музика, теплий напій без кофеїну.',en:'Keep the light dim. No news or social media: a book, quiet music, a warm caffeine-free drink.',es:'Luz tenue. Sin noticias ni redes: un libro, música suave, una bebida caliente sin cafeína.',de:'Gedämpftes Licht. Keine Nachrichten, keine sozialen Medien: ein Buch, leise Musik, ein warmes Getränk ohne Koffein.',pt:'Luz baixa. Sem notícias nem redes sociais: um livro, música calma, uma bebida quente sem cafeína.',fr:'Lumière tamisée. Pas d’actualités ni de réseaux sociaux : un livre, une musique douce, une boisson chaude sans caféine.',pl:'Przyciemnione światło. Bez wiadomości i mediów społecznościowych: książka, cicha muzyka, ciepły napój bez kofeiny.',it:'Luce soffusa. Niente notizie né social: un libro, musica tranquilla, una bevanda calda senza caffeina.',he:'אור עמום. בלי חדשות ורשתות חברתיות: ספר, מוזיקה שקטה, משקה חם בלי קפאין.',ja:'明かりは暗めに。ニュースやSNSは見ずに、本や静かな音楽、カフェインのない温かい飲み物を。',ko:'불빛은 은은하게. 뉴스나 SNS 말고 책, 잔잔한 음악, 카페인 없는 따뜻한 음료를.'},
    {ru:'Вернитесь в кровать, когда веки начнут тяжелеть. Не раньше.',uk:'Поверніться в ліжко, коли повіки почнуть важчати. Не раніше.',en:'Go back to bed when your eyelids start to feel heavy. Not before.',es:'Vuelve a la cama cuando los párpados empiecen a pesar. No antes.',de:'Geh zurück ins Bett, wenn die Lider schwer werden. Nicht früher.',pt:'Volte para a cama quando as pálpebras começarem a pesar. Não antes.',fr:'Retournez au lit quand les paupières deviennent lourdes. Pas avant.',pl:'Wróć do łóżka, gdy powieki zaczną ciążyć. Nie wcześniej.',it:'Torna a letto quando le palpebre cominciano a pesare. Non prima.',he:'חזרו למיטה כשהעפעפיים יתחילו להכביד. לא לפני.',ja:'まぶたが重くなってきたらベッドに戻りましょう。それより前には戻らないで。',ko:'눈꺼풀이 무거워지기 시작하면 침대로 돌아가세요. 그 전에는 말고요.'},
    {ru:'Не считайте часы до утра. Подышите со мной: длинный, медленный выдох.',uk:'Не рахуйте години до ранку. Подихайте зі мною: довгий, повільний видих.',en:'Don’t count the hours until morning. Breathe with me: a long, slow out-breath.',es:'No cuentes las horas hasta la mañana. Respira conmigo: una exhalación larga y lenta.',de:'Zähl nicht die Stunden bis zum Morgen. Atme mit mir: ein langes, langsames Ausatmen.',pt:'Não conte as horas até de manhã. Respire comigo: uma expiração longa e lenta.',fr:'Ne comptez pas les heures jusqu’au matin. Respirez avec moi : une longue expiration lente.',pl:'Nie licz godzin do rana. Pooddychaj ze mną: długi, powolny wydech.',it:'Non contare le ore fino al mattino. Respira con me: un’espirazione lunga e lenta.',he:'אל תספרו את השעות עד הבוקר. נשמו איתי: נשיפה ארוכה ואיטית.',ja:'朝までの時間を数えないで。一緒に呼吸しましょう。長く、ゆっくり吐いて。',ko:'아침까지 남은 시간을 세지 마세요. 함께 숨 쉬어요. 길고 천천히 내쉬며.'}
  ];

  // ── дневник: разметка в #step16 ──
  // ряд «вопрос + чипы» (дневной сон, средство для сна, приливы) — без подстановки «как в прошлый раз»: это меняется каждый день
  function chips(q, name, opts) {
    return '<div class="q-prompt" data-sl="' + q + '" style="margin-top:12px;">' + esc(t(q)) + '</div>'
      + '<div class="chips sleep-chips">' + opts.map(function (x, i) {
          return '<div class="chip"><input type="radio" name="' + name + '" id="' + name + i + '" value="' + x[0] + '"><label for="' + name + i + '" data-sl="' + x[1] + '">' + esc(t(x[1])) + '</label></div>';
        }).join('') + '</div>';
  }
  function diaryHtml() {
    var lat = [['lt15', 'lat_a'], ['15_30', 'lat_b'], ['30_60', 'lat_c'], ['gt60', 'lat_d']];
    return '<div class="divider"></div><div class="input-group">'
      + '<label><span data-sl="d_t">' + esc(t('d_t')) + '</span></label>'
      + '<div class="sl-d-row"><div class="q-prompt" data-sl="d_bed">' + esc(t('d_bed')) + '</div><input type="time" class="manual-input sl-time" id="sl_bed" step="300"></div>'
      + '<div class="q-prompt" data-sl="d_lat" style="margin-top:12px;">' + esc(t('d_lat')) + '</div>'
      + '<div class="chips sleep-chips">' + lat.map(function (x, i) {
          return '<div class="chip"><input type="radio" name="sl_lat" id="sl_lat' + i + '" value="' + x[0] + '"><label for="sl_lat' + i + '" data-sl="' + x[1] + '">' + esc(t(x[1])) + '</label></div>';
        }).join('') + '</div>'
      + '<div class="sl-d-row" style="margin-top:12px;"><div class="q-prompt" data-sl="d_rise">' + esc(t('d_rise')) + '</div><input type="time" class="manual-input sl-time" id="sl_rise" step="300"></div>'
      + '<div class="sl-hint" id="sl_prev" data-sl="d_prev" style="display:none;">' + esc(t('d_prev')) + '</div>'
      + chips('d_nap', 'sl_nap', [['no', 'yn_no'], ['short', 'nap_s'], ['long', 'nap_l']])
      + chips('d_aid', 'sl_aid', [['0', 'yn_no'], ['1', 'yn_yes']])
      + (brand() === 'ADAM-L' ? '' : chips('d_hf', 'sl_hf', [['0', 'yn_no'], ['1', 'yn_yes']]))
      + '</div>';
  }
  // ── автовключение дневника (2026-11-11) ──
  // Только если человек сам ни разу не включал/не выключал (KEY_ON ещё не записан): его «выключить» — навсегда.
  var KEY_AUTO = 'vial_sleep_auto';
  function sleepSignal() {
    try { if (typeof _cmpKeysAll === 'function' && _cmpKeysAll().indexOf('sleep') > -1) return 'why_cmp'; } catch (e) {}
    try { var ex = JSON.parse(localStorage.getItem('vialp_experiment') || 'null'); if (ex && ['evening', 'wake', 'bed', 'cool'].indexOf(ex.lever) > -1) return 'why_focus'; } catch (e) {}
    try {
      var arr = JSON.parse(localStorage.getItem('vialp_daily') || '[]') || [], cut = Date.now() - 7 * 86400000;
      if (arr.filter(function (r) { return r && r.ts >= cut && r.sleep_qual != null && r.sleep_qual <= 4; }).length >= 3) return 'why_q';
    } catch (e) {}
    return '';
  }
  function autoCheck() {
    if (get(KEY_ON, null) !== null) return;
    var why = sleepSignal(); if (!why) return;
    put(KEY_ON, true); put(KEY_AUTO, why);
    var box = $('sl-diary'); if (box) box.style.display = '';   // включился из карточки — вопросы в шаге «Сон» сразу видны
  }
  function mountDiary() {
    autoCheck();
    var anchor = $('sq-wake'); if (!anchor) return;
    var box = $('sl-diary');
    if (!box) { box = document.createElement('div'); box.id = 'sl-diary'; box.innerHTML = diaryHtml(); anchor.parentNode.insertBefore(box, anchor.nextSibling); prefill(); }
    box.style.display = on() ? '' : 'none';
  }
  function prefill() {
    var p = get(KEY_LAST, null); if (!p) return;
    var b = $('sl_bed'), r = $('sl_rise');
    if (b && !b.value && p.bed) b.value = p.bed;
    if (r && !r.value && p.rise) r.value = p.rise;
    if (p.lat) { var el = document.querySelector('input[name="sl_lat"][value="' + p.lat + '"]'); if (el) el.checked = true; }
    var h = $('sl_prev'); if (h) h.style.display = '';
  }
  function mins(hhmm) { var m = /^(\d{1,2}):(\d{2})/.exec(hhmm || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function sleepHours() {
    var e = $('sleep_hours'), v = e ? parseFloat(e.value) : NaN;
    if (!(v > 0)) { try { v = Number(importedData && importedData.sleepHours); } catch (x) { v = NaN; } }
    return v > 0 ? v : null;
  }
  // Запись дневника на сегодня (или null, если блок выключен / ничего не отмечено).
  function rec() {
    if (!on()) return null;
    var bed = ($('sl_bed') || {}).value || '', rise = ($('sl_rise') || {}).value || '';
    var l = document.querySelector('input[name="sl_lat"]:checked'), lat = l ? l.value : '';
    var rv = function (n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; };
    var nap = rv('sl_nap'), aid = rv('sl_aid'), hf = rv('sl_hf');
    if (!bed && !rise && !lat && !nap && !aid && !hf) return null;
    var out = { bed: bed || null, rise: rise || null, lat: lat || null, tib: null, eff: null,
      nap: nap || null, aid: aid ? aid === '1' : null, hf: hf ? hf === '1' : null };
    var b = mins(bed), r = mins(rise);
    if (b != null && r != null) {
      var tib = r - b; if (tib <= 0) tib += 1440;
      if (tib >= 180 && tib <= 900) {
        out.tib = Math.round(tib / 6) / 10;   // часы с десятыми
        var sh = sleepHours(); if (sh) out.eff = Math.max(0, Math.min(100, Math.round(sh * 60 / tib * 100)));
      }
    }
    var fl = flagsNow(out); if (fl.length) out.fl = fl;   // флаги дня — для паузы окна сна за 14 дней (2026-12-24)
    put(KEY_LAST, { bed: out.bed, rise: out.rise, lat: out.lat });
    return out;
  }
  // Красные флаги: из отметок прохода (дыхание во сне, беспокойные ноги) + ранний подъём при хорошем сне.
  function flagsNow(r) {
    var ck = function (id) { var e = $(id); return !!(e && e.checked); };
    var f = [];
    if (ck('slb2') || (ck('slb1') && ck('slb3'))) f.push('apnea');
    if (ck('slb3')) f.push('sleepy');
    if (ck('sym10')) f.push('rls');
    var rm = r && mins(r.rise), q = parseFloat(($('sleep_qual') || {}).value);
    if (rm != null && rm >= 180 && rm <= 315 && q >= 6) f.push('early');
    return f;
  }
  function payload() {
    var u = stats(7);
    if (!on()) return used(u) ? { on: false, use: u } : null;   // дневник выключен, но ритуалом пользуется — ИИ должен это видеть
    var r = rec(), f = flagsNow(r);
    try { put(KEY_FLAGS, { day: (typeof _dayKey === 'function' ? _dayKey() : ''), ts: Date.now(), f: f }); } catch (e) {}
    return { on: true, bed: r && r.bed, rise: r && r.rise, lat: r && r.lat, tib: r && r.tib, eff: r && r.eff,
      nap: r && r.nap, aid: r && r.aid, hf: r && r.hf, flags: f, use: u,
      mc: mcList().slice(-6).map(function (x) { return { d: x.d, a: x.a }; }), win: winNow() };
  }

  // ── эффективность за 7 дней из vialp_daily (поле sl, пишет _saveDaily) ──
  function eff7() {
    var arr = []; try { arr = JSON.parse(localStorage.getItem('vialp_daily') || '[]') || []; } catch (e) {}
    var cut = Date.now() - 7 * 86400000, v = arr.filter(function (x) { return x && x.ts >= cut && x.sl && x.sl.eff != null; }).map(function (x) { return x.sl.eff; });
    if (!v.length) return null;
    return { n: v.length, avg: Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) };
  }

  // ── журнал использования и сводка за окно (2026-11-11) — в дневной/недельный/месячный разбор ──
  // Только факты «что делал»: дни ритуала (начат / дослушан), «Не спится», «Выгрузить мысли». Текст мыслей не уходит никуда.
  var KEY_LOG = 'vial_sleep_log', curKind = '';
  function logUse(k, full) {
    var a = get(KEY_LOG, []) || [], d = dayKey();
    if (full) { for (var i = 0; i < a.length; i++) if (a[i].k === k && a[i].day === d) { a[i].full = true; break; } }
    else a.unshift({ day: d, k: k, ts: Date.now(), full: false });
    put(KEY_LOG, a.slice(0, 200));
  }
  function stats(win) {
    win = win || 7;
    var now = Date.now(), DAY = 86400000, a = get(KEY_LOG, []) || [], arr = [];
    try { arr = JSON.parse(localStorage.getItem('vialp_daily') || '[]') || []; } catch (e) {}
    var inW = function (ts, k) { return ts && now - ts >= (k - 1) * win * DAY && now - ts < k * win * DAY; };
    // Квартал (90 дн.): записей дней хранится 90, «прошлого квартала» нет — эффективность сравниваем
    // последний месяц против первого месяца окна (60–90 дн. назад).
    var inE = win >= 90 ? function (ts, k) { return ts && (k === 1 ? now - ts < 30 * DAY : now - ts >= 60 * DAY && now - ts < 90 * DAY); } : inW;
    var days = function (k, full) { var o = {}; a.forEach(function (x) { if (x.k === k && inW(x.ts, 1) && (!full || x.full)) o[x.day] = 1; }); return Object.keys(o).length; };
    var cntK = function (k) { return a.filter(function (x) { return x.k === k && inW(x.ts, 1); }).length; };
    var effOf = function (k) { var v = arr.filter(function (r) { return r && inE(r.ts, k) && r.sl && r.sl.eff != null; }).map(function (r) { return r.sl.eff; });
      return v.length ? { avg: Math.round(v.reduce(function (x, y) { return x + y; }, 0) / v.length), n: v.length } : null; };
    var lc = {}, lb = '', ln = 0;
    arr.forEach(function (r) { var l = r && inW(r.ts, 1) && r.sl && r.sl.lat; if (l) { lc[l] = (lc[l] || 0) + 1; if (lc[l] > ln) { ln = lc[l]; lb = l; } } });
    var e1 = effOf(1), e0 = effOf(2);
    return { win: win, diaryOn: on(), diaryDays: e1 ? e1.n : 0, eff: e1 ? e1.avg : null, effPrev: e0 ? e0.avg : null, lat: lb || null,
             ritualDays: days('r'), ritualFull: days('r', true), awake: cntK('a'), worry: cntK('w') };
  }
  function used(st) { return !!(st && (st.diaryOn || st.ritualDays || st.awake || st.worry)); }

  // ── окно сна (этап 2, 2026-12-24; решение владельца: даём сами, мягкая версия) — docs/SLEEP-MODULE-MODEL.md §7 ──
  // По дневнику (vialp_daily → sl): подъём — средний «встали» (до 15 мин); окно = средний сон + 30 мин, не меньше 6 ч
  // (в клинике пол 5 ч — у нас без врача выше), не больше 8,5 ч. Предлагаем только при ≥5 ночах с эффективностью за 7 дней
  // и средней эффективности < 85% (иначе сжимать нечего). Дальше раз в 7 дней: ≥85% → +15 мин, <80% → −15 мин, между — так же.
  // Не предлагаем и ставим на паузу при флагах дня за 14 дней (апноэ, сонливость днём, беспокойные ноги, ранний подъём
  // при бодрости — sl.fl / KEY_FLAGS) и высоких баллах PHQ-2/GAD-2 за 14 дней (_moodHigh страницы). Остановили — 30 дней не
  // предлагаем снова. Всё на устройстве; в разбор уходит win {rise, bed, len} (payload). Сон из sl: eff × tib.
  var KEY_WIN = 'vial_sleep_window', W_FLOOR = 360, W_CAP = 510, W_N = 5, DAY = 86400000;
  function daily() { var a = get('vialp_daily', []); return Array.isArray(a) ? a.filter(function (r) { return r && r.ts; }) : []; }
  function avg(a) { return a.reduce(function (p, c) { return p + c; }, 0) / a.length; }
  function r15(x) { return Math.round(x / 15) * 15; }
  function hm(x) { x = ((Math.round(x) % 1440) + 1440) % 1440; return Math.floor(x / 60) + ':' + ('0' + (x % 60)).slice(-2); }
  function winNights(from, to) {
    return daily().filter(function (r) { var s = r.sl; return r.ts >= from && r.ts < to && s && s.rise && s.eff != null && s.tib > 0; })
      .map(function (r) { var s = r.sl, rm = mins(s.rise); return { rise: rm, tib: s.tib * 60, sleep: s.eff * s.tib * 60 / 100, eff: s.eff }; })
      .filter(function (x) { return x.rise != null && x.rise >= 180 && x.rise <= 780; });
  }
  function winStop() {
    var cut = Date.now() - 14 * DAY, why = '';
    daily().forEach(function (r) {
      if (r.ts < cut) return;
      if (r.sl && Array.isArray(r.sl.fl) && r.sl.fl.length) why = 'flag';
      try { if (!why && typeof window._moodHigh === 'function' && window._moodHigh(r)) why = 'mood'; } catch (e) {}
    });
    var fl = get(KEY_FLAGS, null); if (!why && fl && fl.ts > cut && (fl.f || []).length) why = 'flag';
    return why;
  }
  function winPlan() {
    var n = winNights(Date.now() - 7 * DAY, Date.now() + DAY);
    if (n.length < W_N) return null;
    var e = Math.round(avg(n.map(function (x) { return x.eff; })));
    if (e >= 85) return null;
    var len = Math.min(W_CAP, Math.max(W_FLOOR, r15(avg(n.map(function (x) { return x.sleep; })) + 30)));
    if (len >= avg(n.map(function (x) { return x.tib; })) - 15) return null;   // в постели и так не дольше окна
    return { rise: r15(avg(n.map(function (x) { return x.rise; }))), len: len, eff: e };
  }
  function winTick() {
    var w = get(KEY_WIN, null); if (!w || w.off || !(w.at > 0)) return w;
    if (Date.now() - w.at < 7 * DAY) return w;
    var n = winNights(w.at, Date.now() + DAY);
    if (n.length >= W_N) {
      var e = Math.round(avg(n.map(function (x) { return x.eff; }))), d = e >= 85 ? 15 : e < 80 ? -15 : 0;
      var len = Math.min(W_CAP, Math.max(W_FLOOR, w.len + d));
      w.last = { eff: e, d: len - w.len }; w.len = len;
    } else w.last = { need: 1 };
    w.at = Date.now(); put(KEY_WIN, w); return w;
  }
  function winNow() { var w = get(KEY_WIN, null); return (w && !w.off && w.len) ? { rise: hm(w.rise), bed: hm(w.rise - w.len), len: w.len, pause: !!winStop() } : null; }
  // ── «После плохой ночи» (2026-12-24): сегодняшняя утренняя оценка сна ≤4/10 (тот же порог, что у автовключения дневника) ──
  var KEY_BN = 'vial_sleep_badnight';
  function badNight() {
    var d = dayKey(); if (!d || get(KEY_BN, '') === d) return false;
    var arr = []; try { arr = JSON.parse(localStorage.getItem('vialp_daily') || '[]') || []; } catch (e) {}
    var r = arr.filter(function (x) { return x && x.day === d; })[0];
    return !!(r && r.sleep_qual != null && +r.sleep_qual <= 4);
  }
  function bnHtml() {
    if (!badNight()) return '';
    var w = winNow(), li = ['bn_1', 'bn_2', 'bn_3', 'bn_4', 'bn_5'].map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('');
    return '<div class="sl-note" style="white-space:normal;"><b>' + esc(t('bn_t')) + '</b>'
      + '<ul style="margin:6px 0 0;padding-inline-start:18px;line-height:1.45;">' + li + '</ul>'
      + (w && !w.pause ? '<div style="margin-top:6px;">🕰 ' + esc(t('bn_win').replace('{b}', w.bed)) + '</div>' : '')
      + '<button type="button" class="sl-off" style="margin-top:6px;" onclick="vialSleep.bnOk()">' + esc(t('bn_ok')) + '</button></div>';
  }
  function bnOk() { put(KEY_BN, dayKey()); card(); }
  function winHtml() {
    var w = winTick(), stop = winStop();
    if (w && !w.off && w.len) {
      if (stop) return '<div class="sl-note"><b>🕰 ' + esc(t('win_t')) + '</b><br>' + esc(t('win_pause')) + '</div>'
        + '<button type="button" class="sl-off" onclick="vialSleep.winOff()">' + esc(t('win_stop')) + '</button>';
      var l = w.last, msg = !l ? '' : l.need ? t('win_need') : (l.d > 0 ? t('win_up') : l.d < 0 ? t('win_down') : t('win_same')).replace('{e}', l.eff);
      return '<div class="sl-note"><b>🕰 ' + esc(t('win_t')) + '</b><div class="sl-eff"><b>' + esc(t('win_line').replace('{r}', hm(w.rise)).replace('{b}', hm(w.rise - w.len))) + '</b></div>'
        + (msg ? '<div>' + esc(msg) + '</div>' : '') + '<div style="margin-top:6px;">' + esc(t('win_rules')) + '</div></div>'
        + '<button type="button" class="sl-off" onclick="vialSleep.winOff()">' + esc(t('win_stop')) + '</button>';
    }
    if (stop || (w && w.off && Date.now() - (w.at || 0) < 30 * DAY)) return '';
    var p = winPlan(); if (!p) return '';
    return '<div class="sl-note"><b>🕰 ' + esc(t('win_t')) + '</b><div>' + esc(t('win_offer').replace('{e}', p.eff)) + '</div>'
      + '<div class="sl-eff"><b>' + esc(t('win_line').replace('{r}', hm(p.rise)).replace('{b}', hm(p.rise - p.len))) + '</b></div>'
      + '<div>' + esc(t('win_rules')) + '</div></div>'
      + '<button type="button" class="sl-btn" onclick="vialSleep.winGo()">' + esc(t('win_go')) + '</button>';
  }
  function winGo() { var p = winPlan(); if (!p) { card(); return; } put(KEY_WIN, { start: Date.now(), at: Date.now(), rise: p.rise, len: p.len, eff0: p.eff }); logUse('win'); card(); }
  function winOff() { put(KEY_WIN, { off: 1, at: Date.now() }); card(); }

  // ── карточка в «Мой вечерний ритуал» ──
  // Фон: мелодия (по умолчанию) или тишина. Шум убран 2026-11-11: доказательства в его пользу слабые, розовый шум
  // в работах сокращал быстрый сон; медленная инструментальная музыка улучшает сон (Cochrane 2022, мета-анализы 50+).
  function settings() { var s = get(KEY_SET, {}) || {}; return { dur: s.dur || 10, noise: s.noise === 'none' || s.noise === 'soft' || s.noise === 'own' ? s.noise : 'music', remind: s.remind || '' }; }
  function setSet(k, v) { var s = settings(); s[k] = v; put(KEY_SET, s); }
  function card() {
    var box = $('rdSleep'); if (!box) return;
    autoCheck();
    var s = settings(), e = eff7(), fl = (get(KEY_FLAGS, null) || {}), flags = (fl.ts && Date.now() - fl.ts < 14 * 86400000) ? (fl.f || []) : [];
    var durs = [5, 10, 15].map(function (d) { return '<button type="button" class="sl-pill' + (s.dur === d ? ' on' : '') + '" onclick="vialSleep.set(\'dur\',' + d + ')">' + d + ' ' + esc(t('min')) + '</button>'; }).join('');
    var nz = [['music', 'n_music'], ['soft', 'n_soft'], ['own', 'n_own'], ['none', 'n_none']].map(function (x) { return '<button type="button" class="sl-pill' + (s.noise === x[0] ? ' on' : '') + '" onclick="' + (x[0] === 'own' ? 'vialSleep.own()' : 'vialSleep.set(\'noise\',\'' + x[0] + '\')') + '">' + esc(t(x[1])) + '</button>'; }).join('')
      + (ownHint && !ownName ? '<div class="sl-note">' + esc(t('own_hint')) + '</div>' : '')
      + (s.noise === 'own' && ownName ? '<div class="sl-note">' + esc(t('own_now')) + ' ' + esc(ownName) + ' · <a href="#" onclick="vialSleep.pick();return false;">' + esc(t('own_change')) + '</a></div>' : '');
    var times = ['', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30'];
    var rm = '<select class="sl-sel" onchange="vialSleep.remind(this.value)">' + times.map(function (x) { return '<option value="' + x + '"' + (s.remind === x ? ' selected' : '') + '>' + (x ? x : esc(t('remind_off'))) + '</option>'; }).join('') + '</select>';
    var w = get(KEY_WORRY, null), wPrev = (w && w.text && w.day && w.day !== dayKey()) ? '<div class="sl-note"><b>' + esc(t('w_prev')) + '</b> ' + esc(w.text.slice(0, 280)) + '</div>' : '';
    box.innerHTML = '<div class="sl-card"><div class="sl-h"><button type="button" class="help-btn-inline" aria-label="info" onclick="vialSleep.info()">ℹ</button>🌙 ' + esc(t('card_t')) + '</div>'
      + '<div id="sl-info" class="sl-note"' + (infoOpen ? '' : ' hidden') + '>' + esc(t(REC_LANGS.indexOf(L()) >= 0 ? 'info_rec' : 'info')) + '</div>'
      + bnHtml()
      + '<button type="button" class="sl-btn sl-main" onclick="vialSleep.ritual()">▶ ' + esc(t('ritual')) + '</button>'
      + '<div class="sl-lbl">' + esc(t('dur')) + '</div><div class="sl-pills">' + durs + '</div>'
      + '<div class="sl-lbl">' + esc(t('noise')) + '</div><div class="sl-pills">' + nz + '</div>'
      + '<div class="sl-two"><button type="button" class="sl-btn" onclick="vialSleep.awake()">' + esc(t('awake')) + '</button>'
      + '<button type="button" class="sl-btn" onclick="vialSleep.worry()">' + esc(t('worry')) + '</button></div>'
      + wPrev
      + '<div class="sl-lbl">' + esc(t('remind')) + '</div>' + rm
      + readHtml()
      + '<div class="sl-lbl">' + esc(t('d_lbl')) + '</div>'
      + (on()
        ? (get(KEY_AUTO, '') && S[get(KEY_AUTO, '')] ? '<div class="sl-note">' + esc(t('d_auto').replace('{why}', t(get(KEY_AUTO, '')))) + '</div>' : '')
          + '<div class="sl-tx" style="margin-top:4px;">' + esc(t('eff7')) + '</div>'
          + (e ? '<div class="sl-eff"><b>' + e.avg + '%</b> <span>' + esc(t('eff_hint')) + '</span></div>' : '<div class="sl-tx">' + esc(t('eff_none')) + '</div>')
          + flags.filter(function (k) { return S['f_' + k]; }).map(function (k) { return '<div class="sl-flag">⚠️ ' + esc(t('f_' + k)) + '</div>'; }).join('')
          + winHtml()
          + mcHtml()
          + '<button type="button" class="sl-off" onclick="vialSleep.toggle(false)">' + esc(t('d_off')) + '</button>'
        : '<div class="sl-tx">' + esc(t('d_tx')) + '</div><button type="button" class="sl-btn" onclick="vialSleep.toggle(true)">' + esc(t('d_on')) + '</button>')
      + '</div>';
  }
  // ── месячная проверка сна (2026-12-23) — своя шкала VIA-L, хранится на устройстве, в разбор/кабинет уходят последние 6 ──
  var KEY_MC = 'vial_sleep_mc', mcOpen = false, mcAns = [], mcErr = false;
  function mcList() { var a = get(KEY_MC, []); return Array.isArray(a) ? a.filter(function (x) { return x && Array.isArray(x.a) && x.a.length === 5; }) : []; }
  function mcSum(x) { return x.a.reduce(function (p, c) { return p + c; }, 0); }
  function mcDate(d) { return /^\d{4}-\d{2}-\d{2}/.test(d || '') ? d.slice(8, 10) + '.' + d.slice(5, 7) : ''; }
  function mcHtml() {
    var ls = mcList(), last = ls[ls.length - 1], prev = ls[ls.length - 2];
    var due = !last || Date.now() - (last.ts || 0) > 28 * 86400000;
    var h = '<div class="sl-lbl">' + esc(t('mc_lbl')) + '</div>';
    if (last) h += '<div class="sl-tx">' + esc(t('mc_last').replace('{d}', mcDate(last.d)).replace('{n}', mcSum(last)))
      + (prev ? ' · ' + esc(t('mc_prev').replace('{n}', mcSum(prev))) : '') + '</div><div class="sl-note">' + esc(t('mc_hint')) + '</div>';
    if (!due) return h;
    if (!mcOpen) return h + '<div class="sl-tx">' + esc(t('mc_due')) + '</div><button type="button" class="sl-btn" onclick="vialSleep.mc()">' + esc(t('mc_btn')) + '</button>';
    h += '<div class="sl-tx" style="margin-top:6px;">' + esc(t('mc_per')) + '</div>';
    for (var i = 0; i < 5; i++) {
      h += '<div class="sl-tx" style="margin-top:10px;"><b>' + esc(t('mc_q' + (i + 1))) + '</b></div><div class="sl-pills">';
      for (var v = 0; v < 5; v++) h += '<button type="button" class="sl-pill' + (mcAns[i] === v ? ' on' : '') + '" onclick="vialSleep.mcSet(' + i + ',' + v + ')">' + esc(t('mc_o' + v)) + '</button>';
      h += '</div>';
    }
    return h + (mcErr ? '<div class="sl-flag">' + esc(t('mc_need')) + '</div>' : '') + '<button type="button" class="sl-btn sl-main" onclick="vialSleep.mcSave()">' + esc(t('mc_save')) + '</button>';
  }
  function mc() { mcOpen = true; mcAns = []; mcErr = false; card(); }
  function mcSet(i, v) { mcAns[i] = v; card(); }
  function mcSave() {
    for (var i = 0; i < 5; i++) if (typeof mcAns[i] !== 'number') { mcErr = true; card(); return; }
    var ls = mcList(); ls.push({ d: dayKey(), ts: Date.now(), a: mcAns.slice(0, 5) }); put(KEY_MC, ls.slice(-24));
    mcOpen = false; mcAns = []; mcErr = false; card();
  }
  // ── (i) и «Читать о сне» (2026-11-11) ──
  // Статьи — раздел «Основ» «Всё о сне» (articles.js; лекция — только у женщины, 5 статей КПТ-И без рода); исследования — тема «Сон»
  // Библиотеки VIA-L (у мужчины — m_sleep; без подписки там анонс и замок, как везде).
  var infoOpen = false, readOpen = false;
  function info() { infoOpen = !infoOpen; var el = $('sl-info'); if (el) el.hidden = !infoOpen; }
  function readHtml() {
    var Lb = window.vialLibrary, lang = L();
    var arts = (Lb && Lb.sectionKeys) ? Lb.sectionKeys('sleepcbt', lang) : [];   // раздел «Всё о сне»: у женщины с лекцией, у мужчины — свои статьи
    var res = !!(Lb && Lb.research);
    if (!arts.length && !res) return '';
    var rows = !readOpen ? '' : '<div class="sl-read">' + arts.map(function (k) {
        return '<button type="button" class="sl-rd" onclick="vialSleep.open(\'' + k + '\')"><span>' + esc(Lb.title(k, lang)) + '</span><span class="sl-chev">›</span></button>';
      }).join('') + (res ? '<button type="button" class="sl-rd" onclick="vialSleep.open(\'@res\')"><span>🔬 ' + esc(t('read_res')) + '</span><span class="sl-chev">›</span></button>' : '') + '</div>';
    return '<button type="button" class="sl-btn" onclick="vialSleep.read()">📖 ' + esc(t('read')) + ' ' + (readOpen ? '▴' : '▾') + '</button>' + rows;
  }
  function read() { readOpen = !readOpen; card(); }
  function open(k) {
    var Lb = window.vialLibrary; if (!Lb) return;
    if (k === '@res') { if (Lb.research) Lb.research('sleep'); return; }
    if (Lb.go) Lb.go(k);
  }
  // Перейти к карточке «Работаю над сном» (вкладка «Сегодня», шаг 5) — из жалобы «Сон» и шагов сна «Фокуса недели»
  function goCard() {
    try { if (typeof window.closeCircModal === 'function') window.closeCircModal(); } catch (e) {}
    try { if (window.vialLibrary && vialLibrary.sheetClose) vialLibrary.sheetClose(); } catch (e) {}
    try { if (typeof window.navTo === 'function') window.navTo('today'); } catch (e) {}
    setTimeout(function () {
      try { if (typeof _rdStep === 'function' && window._rdOpen !== 5) _rdStep(5); } catch (e) {}
      var el = $('rdSleep'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }, 120);
  }
  function dayKey() { try { return (typeof _dayKey === 'function') ? _dayKey() : new Date().toISOString().slice(0, 10); } catch (e) { return ''; } }
  function toggle(v) {
    put(KEY_ON, !!v); put(KEY_AUTO, '');   // решение человека — автовключение больше не трогает
    mountDiary(); card();
  }

  // ── напоминание (локальное уведомление id 2; текст — только 🌙: ничего о здоровье на экране блокировки) ──
  function schedule() {
    var s = settings();
    try { if (typeof window.notifySleep === 'function') window.notifySleep(s.remind ? s.remind : null, brand()); } catch (e) {}
  }
  function remind(v) {
    setSet('remind', v || '');
    if (v && typeof window.notifyAsk === 'function') window.notifyAsk().then(schedule); else schedule();
  }

  // ── голос ──
  function isIOS() { try { return window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'ios'; } catch (e) { return false; } }
  function plug() { if (window.speechSynthesis && (isIOS() || !window.Capacitor)) return null; return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech) || null; }
  function loc() { try { return (typeof window._locale === 'function') ? window._locale() : 'en-GB'; } catch (e) { return 'en-GB'; } }
  var FEMALE = /milena|katya|lesya|samantha|karen|moira|serena|kate|tessa|fiona|victoria|allison|ava|susan|zoe|m[oó]nica|paulina|marisol|anna|petra|helena|luciana|joana|amelie|audrey|zosia|ewa|alice|federica|carmit|kyoko|yuna|female/i;
  var voice = null;
  function pickVoice() {
    var ss = window.speechSynthesis; if (!ss) return;
    var pre = loc().slice(0, 2);
    var v = (ss.getVoices() || []).filter(function (x) { return (x.lang || '').replace('_', '-').slice(0, 2) === pre; });
    var sc = function (x) { var n = x.name + ' ' + (x.voiceURI || ''); return (FEMALE.test(n) ? 4 : 0) + (/enhanced|premium|улучш|neural/i.test(n) ? 2 : 0); };
    voice = v.sort(function (a, b) { return sc(b) - sc(a); })[0] || null;
  }
  if (window.speechSynthesis) { try { window.speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {} }
  // ── записанный голос (Gemini TTS Achernar, 2026-11-25): фразы в R2 sleep/Achernar/<язык>/<fnv>.m4a ──
  // Озвучка — ~/Developer/VIA-L-HYPNOSIS/scripts/sleep_voice.py (имя файла = fnv() текста, как здесь).
  // Язык в REC_LANGS — только когда залиты ВСЕ его фразы. Нет файла / нет сети → до конца ритуала голос телефона.
  var REC_BASE = 'https://interpreter.viaelcom.workers.dev/media/sleep/Achernar/', REC_LANGS = ['ru', 'uk', 'es', 'en', 'de', 'pt', 'fr', 'pl', 'it', 'he', 'ja', 'ko'];

  // + языки с сервера (/media/…/langs.json): язык включается заливкой записей и списка, без новой сборки; кэш — на офлайн
  (function () { function add(a) { (Array.isArray(a) ? a : []).forEach(function (x) { if (/^[a-z]{2}$/.test(x) && REC_LANGS.indexOf(x) < 0) REC_LANGS.push(x); }); }
    try { add(JSON.parse(localStorage.getItem('vial_sleep_langs') || '[]')); } catch (e) {}
    try { fetch('https://interpreter.viaelcom.workers.dev/media/sleep/' + 'langs.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (a) { if (!Array.isArray(a)) return; try { localStorage.setItem('vial_sleep_langs', JSON.stringify(a)); } catch (e) {} add(a); }).catch(function () {}); } catch (e) {} })();
  var recA = null, recOff = false, recQ = [];   // recQ — обязательные фразы, ждущие конца текущей записи
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  function recOn() { return !recOff && REC_LANGS.indexOf(L()) >= 0; }
  function busy() { return !!(recA && !recA.paused && !recA.ended); }
  function recStop() { var a = recA; recA = null; if (a) { try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} } }
  function sayRec(text) {
    recStop(); var my = run, a = new Audio(REC_BASE + L() + '/' + fnv(text) + '.m4a'); a.setAttribute('playsinline', ''); recA = a;
    var fb = function () { if (recA !== a || my !== run) return; recA = null; recOff = true; sayTts(text); };
    a.addEventListener('error', fb);
    a.addEventListener('ended', function () { if (recA === a && my === run && recQ.length) sayRec(recQ.shift()); });
    var pr = a.play(); if (pr && pr.catch) pr.catch(fb);
  }
  function say(text) {
    if (!text) return;
    if (recOn()) {   // запись не обрываем: «вдох/выдох» во время фразы пропускаем, остальное ставим в очередь
      if (busy()) { if (text !== t('b_in') && text !== t('b_out')) recQ.push(text); return; }
      return sayRec(text);
    }
    sayTts(text);
  }
  function sayTts(text) {
    var p = plug();
    if (p) { p.stop().catch(function () {}).then(function () { return p.speak({ text: text, lang: loc(), rate: 0.8, pitch: 0.95, volume: 0.9, category: 'playback' }); }).catch(function () {}); return; }
    var ss = window.speechSynthesis; if (!ss) return;
    if (!voice) pickVoice();
    var u = new SpeechSynthesisUtterance(text); u.lang = loc(); u.rate = 0.8; u.pitch = 0.95; u.volume = 0.9; if (voice) u.voice = voice;
    if (ss.speaking || ss.pending) { ss.cancel(); setTimeout(function () { ss.speak(u); }, 80); } else ss.speak(u);
  }
  function hush() { recQ = []; recStop(); var p = plug(); if (p) p.stop().catch(function () {}); else if (window.speechSynthesis) window.speechSynthesis.cancel(); }

  // ── своя музыка с телефона (2026-11-26, владелец): файл в IndexedDB, только на устройстве; в бэкап не входит ──
  // Выбор через <input type=file>: iOS открывает «Файлы», Android — выбор файла. Защищённую музыку сервисов (Apple Music,
  // Spotify) браузерный выбор не отдаёт — об этом подсказка. audio.volume на iPhone не работает: своя музыка — громкостью телефона.
  var ownName = (get('vial_sleep_own_name', '') || ''), OWN_MAX = 60 * 1024 * 1024;
  function idb(mode, fn) {
    return new Promise(function (res) {
      try { var rq = indexedDB.open('vial_sleep', 1);
        rq.onupgradeneeded = function () { try { rq.result.createObjectStore('f'); } catch (e) {} };
        rq.onsuccess = function () { try { var tx = rq.result.transaction('f', mode), st = tx.objectStore('f'), r = fn(st);
          tx.oncomplete = function () { res(r && r.result !== undefined ? r.result : true); }; tx.onerror = function () { res(null); }; } catch (e) { res(null); } };
        rq.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function pick() {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'audio/*'; inp.style.display = 'none';
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
      if (f.size > OWN_MAX) { alert(t('own_big')); return; }
      idb('readwrite', function (st) { return st.put(f, 'own'); }).then(function (ok) {
        if (!ok) return;
        if (ownUrl) { try { URL.revokeObjectURL(ownUrl); } catch (e) {} ownUrl = null; }
        ownName = String(f.name || '').replace(/\.[a-z0-9]{2,4}$/i, '').slice(0, 60); put('vial_sleep_own_name', ownName);
        setSet('noise', 'own'); card();
      });
    };
    document.body.appendChild(inp); inp.click();
  }
  // Без alert перед выбором: на iPhone окно файлов открывается только прямо из нажатия — подсказка в карточке.
  var ownHint = false;
  function own() { if (ownName) { setSet('noise', 'own'); card(); return; } ownHint = true; pick(); card(); }
  var ownUrl = null;
  function ownLoad() {
    if (ownUrl) return Promise.resolve(ownUrl);
    return idb('readonly', function (st) { return st.get('own'); }).then(function (b) { if (b && b.size) { ownUrl = URL.createObjectURL(b); return ownUrl; } return null; });
  }

  // ── фон: «мелодия для сна», собранная на лету (OfflineAudioContext → WAV → <audio>; файлов нет) ──
  // Канон «седативной музыки» из исследований сна: медленно, без ударных и резких акцентов, мягкие тембры, тихо.
  // С 2026-11-26 — тёплый низкий фон (см. makeMusic). Мелодия своя на каждый день (сид = день).
  // <audio>, а не живой WebAudio: iPhone с выключенным звонком глушит WebAudio, а <audio> в режиме playback — нет.
  var audio = null, audioUrl = null, musicCache = {};
  function wavUrl(x, sr) {
    var n = x.length, b = new ArrayBuffer(44 + n * 2), d = new DataView(b), ws = function (o, s) { for (var k = 0; k < s.length; k++) d.setUint8(o + k, s.charCodeAt(k)); };
    ws(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); ws(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); ws(36, 'data'); d.setUint32(40, n * 2, true);
    for (var m = 0; m < n; m++) { var v = Math.max(-1, Math.min(1, x[m])); d.setInt16(44 + m * 2, v * 0x7fff, true); }
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t2 = Math.imul(a ^ (a >>> 15), 1 | a); t2 = (t2 + Math.imul(t2 ^ (t2 >>> 7), 61 | t2)) ^ t2; return ((t2 ^ (t2 >>> 14)) >>> 0) / 4294967296; }; }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function makeMusic(seed, gain) {
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return Promise.resolve(null);
    // 2026-11-26 (владелец: прежняя мелодия «ужасная»): тёплый медленный фон без «звоночков». Аккорды по 25 с
    // в низком регистре, мягкий фильтр, который медленно «дышит», громкость качается раз в 10 с — в такт дыханию 4/6.
    // Петля 100 с (кратна 10 и 20 с); первый аккорд рисуется в хвосте и доливается в начало — склейка без шва.
    var sr = 22050, LOOP = 100, TAIL = 28, ctx = new OAC(1, sr * (LOOP + TAIL), sr), R = rng(seed);
    var master = ctx.createGain(); master.gain.value = 0.8;
    var breath = ctx.createOscillator(), bDepth = ctx.createGain(); breath.frequency.value = 0.1; bDepth.gain.value = 0.12;
    breath.connect(bDepth); bDepth.connect(master.gain); breath.start(0);
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 850; lp.Q.value = 0.4;
    var fl = ctx.createOscillator(), fDepth = ctx.createGain(); fl.frequency.value = 0.05; fDepth.gain.value = 220;
    fl.connect(fDepth); fDepth.connect(lp.frequency); fl.start(0);
    var ir = ctx.createBuffer(1, Math.floor(sr * 4.5), sr), irD = ir.getChannelData(0);
    for (var i = 0; i < irD.length; i++) irD[i] = (R() * 2 - 1) * Math.pow(1 - i / irD.length, 3);
    var rev = ctx.createConvolver(); rev.buffer = ir; var wet = ctx.createGain(); wet.gain.value = 0.42; var dry = ctx.createGain(); dry.gain.value = 0.7;
    master.connect(lp); lp.connect(dry); lp.connect(rev); rev.connect(wet); dry.connect(ctx.destination); wet.connect(ctx.destination);
    var CH = [[38, 50, 57, 62, 66], [35, 47, 54, 59, 62], [43, 50, 55, 59, 62], [45, 52, 57, 59, 64]];   // D · Bm · G · Asus2, низко
    var MEL = [62, 64, 66, 69, 71];
    function tone(f, at, dur, vol, type, atk, rel) {
      var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + atk);
      g.gain.setValueAtTime(vol, Math.max(at + atk, at + dur - rel)); g.gain.linearRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + dur + 0.05);
    }
    function chord(c, t0) {
      var st = t0 - 4;
      tone(hz(c[0]), st, 31, 0.07, 'sine', 6, 9);                                   // бас
      c.slice(1).forEach(function (m) {
        tone(hz(m), st, 31, 0.032, 'triangle', 7, 9);
        tone(hz(m) * 1.0025, st, 31, 0.022, 'sine', 8, 9);                          // лёгкая расстройка — «тепло»
      });
    }
    CH.forEach(function (c, k) {
      var t0 = k ? k * 25 : LOOP; chord(c, t0);                                     // первый аккорд — в хвост: склейка без шва
      var n = 1 + (R() < 0.5 ? 1 : 0);
      for (var j = 0; j < n; j++) tone(hz(MEL[Math.floor(R() * MEL.length)]), t0 + 5 + j * 10 + R() * 3, 9, 0.022, 'sine', 2.5, 5);   // тихая «напевка», без удара
    });
    return ctx.startRendering().then(function (buf) {
      var d = buf.getChannelData(0), n = sr * LOOP, out = new Float32Array(n), peak = 0;
      for (var a2 = 0; a2 < n; a2++) out[a2] = d[a2];
      for (var t3 = n; t3 < d.length; t3++) out[t3 - n] += d[t3];                 // хвост — в начало петли
      for (var p = 0; p < n; p++) peak = Math.max(peak, Math.abs(out[p]));
      if (peak > 0) for (var q = 0; q < n; q++) out[q] = out[q] / peak * 0.8 * (gain || 1);   // «Тише» — уровень зашит в файл: на iPhone audio.volume не работает
      return wavUrl(out, sr);
    }).catch(function () { return null; });
  }
  var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  function playUrl(url, vol) {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      audio = new Audio(url || SILENT); audio.loop = true; audio.setAttribute('playsinline', '');
      audio.volume = url ? 0 : 0.01;
      var pr = audio.play(); if (pr && pr.catch) pr.catch(function () {});
      if (url) { var a3 = audio, v = 0, st = setInterval(function () { if (audio !== a3) return clearInterval(st); v = Math.min(vol, v + vol / 10); a3.volume = v; if (v >= vol) clearInterval(st); }, 800); }   // мягкое начало ~8 с
    } catch (e) {}
  }
  function noiseStart(kind) {
    noiseStop(true);
    var my = run;
    playUrl(null, 0);                                    // сразу тихий звук: держит режим воспроизведения, пока мелодия собирается
    if (kind === 'own') { ownLoad().then(function (u) { if (my !== run) return; if (!u) return noiseStart('music'); var old = audio; audio = null; try { if (old) old.pause(); } catch (e) {} playUrl(u, 1); }); return; }
    if (kind !== 'music' && kind !== 'soft') return;
    trackPlay(kind, dayNum() % TRACKS.length, my, audio);
  }
  // Записанная музыка (2026-11-26, выбор владельца, Pixabay — docs/SLEEP-MUSIC-SOURCES.md): треки по очереди, каждый вечер
  // с другого. Громкость зашита в файл (−28 LUFS, «Тише» −35; голос −16): на iPhone audio.volume не работает.
  // Нет сети / файла → мелодия, собранная на телефоне (makeMusic).
  var MUS_BASE = 'https://interpreter.viaelcom.workers.dev/media/sleep/music/',
      TRACKS = ['636504', '562633', '614717', '627002', '628075', '587330', '626784', '580201', '577897', '578609', '587578', '571041'];
  function dayNum() { return Math.floor(Date.now() / 86400000); }
  function trackPlay(kind, i, my, keep) {
    if (my !== run) return;
    playUrl(MUS_BASE + (kind === 'soft' ? 'soft/' : '') + TRACKS[i % TRACKS.length] + '.m4a', 1);
    var a = audio; a.loop = false;
    var drop = function () { if (keep && keep !== a) { try { keep.pause(); } catch (e) {} } keep = null; };
    a.addEventListener('playing', drop);
    a.addEventListener('ended', function () { if (audio === a && my === run) trackPlay(kind, i + 1, my, a); });
    a.addEventListener('error', function () { if (audio !== a || my !== run) return; drop(); synth(kind, my); });
  }
  function synth(kind, my) {
    var seed = parseInt(String(dayKey()).replace(/\D/g, ''), 10) || 1, gain = kind === 'soft' ? 0.35 : 1, ck = seed + ':' + gain;   // «Тише» ≈ −9 дБ под голосом
    var p = musicCache[ck] ? Promise.resolve(musicCache[ck]) : makeMusic(seed, gain).then(function (u) { if (u) musicCache[ck] = u; return u; });
    p.then(function (u) { if (!u || my !== run) return; var old = audio; audio = null; try { if (old) old.pause(); } catch (e) {} playUrl(u, 0.3); });
  }
  function noiseStop(now) {
    var a = audio; audio = null; if (!a) return;
    var end = function () { try { a.pause(); } catch (e) {} };   // URL мелодии не отзываем — кэш на вечер
    if (now) return end();
    var v = a.volume, st = setInterval(function () { v -= 0.015; if (v <= 0.01) { clearInterval(st); end(); } else a.volume = v; }, 1000);   // гаснет ~20 с
  }

  // ── не дать экрану погаснуть: плагин KeepAwake (если стоит) → Wake Lock API → ничего (подсказка на экране) ──
  var lock = null;
  function awakeOn() {
    var ka = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.KeepAwake;
    if (ka && ka.keepAwake) { ka.keepAwake().catch(function () {}); return; }
    try { if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () {}); } catch (e) {}
  }
  function awakeOff() {
    var ka = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.KeepAwake;
    if (ka && ka.allowSleep) ka.allowSleep().catch(function () {});
    try { if (lock) lock.release(); } catch (e) {} lock = null;
  }

  // ── экран-плеер (общий для ритуала и «Не спится») ──
  var run = 0, timers = [];
  function later(fn, ms) { var my = run; timers.push(setTimeout(function () { if (my === run) fn(); }, ms)); }
  // Экран прослушивания (2026-11-29, макет владельца): тёплый графит, кольцо «дыхания», таймер, лёгкая кнопка.
  // Через 20 с экран гаснет почти полностью (ночью не светит в глаза); касание возвращает его на 20 с —
  // первое касание по тёмному экрану только будит и не нажимает «Остановить». Общий с «Прохладой» (hypnosis.js → _player).
  var dimT = null, wokeAt = 0, clk = null;
  function undim() { clearTimeout(dimT); var o = $('sl-ov'); if (o) o.classList.remove('dim'); }
  function dimArm() { undim(); dimT = setTimeout(function () { var o = $('sl-ov'); if (o && o.querySelector('.sl-ring') && o.style.display !== 'none') o.classList.add('dim'); }, 20000); }
  function ovEl() {
    var o = $('sl-ov');
    if (!o) {
      o = document.createElement('div'); o.id = 'sl-ov'; document.body.appendChild(o);
      var wake = function (e) {
        if (o.classList.contains('dim')) { wokeAt = Date.now(); dimArm(); if (e.type === 'click') { e.preventDefault(); e.stopPropagation(); } return; }
        if (e.type === 'click' && Date.now() - wokeAt < 700) { e.preventDefault(); e.stopPropagation(); return; }
        if (o.querySelector('.sl-ring')) dimArm();
      };
      o.addEventListener('touchstart', wake, true); o.addEventListener('click', wake, true);
    }
    return o;
  }
  function player(p) {
    var o = ovEl();
    o.innerHTML = '<div class="sl-ov-in">'
      + '<div class="sl-eyb">' + esc(brand()) + ' · ' + esc(p.eyb || t('eyb')) + '</div>'
      + '<div class="sl-ov-t">' + esc(p.title) + '</div>'
      + (p.sub ? '<div class="sl-sub">' + esc(p.sub) + '</div>' : '')
      + '<div class="sl-ring"><div class="sl-circle' + (p.breath ? ' hy-breath' : '') + '" id="sl-circle"></div>'
      + '<div class="sl-core"><span class="sl-ico">' + (p.icon || '☾') + '</span><span class="sl-ph" id="sl-ph"></span><span class="sl-cnt" id="sl-cnt"></span>'
      + '<span class="sl-calm" id="sl-calm">' + esc(t('calm')) + '</span></div></div>'
      + (p.body || '<div class="sl-clock" id="sl-clock"></div>' + (p.card || ''))
      + '<button type="button" class="sl-stop" onclick="' + p.stop + '">' + esc(t('stop')) + '</button>'
      + '<div class="sl-ov-keep">' + esc(t('hint')) + '</div></div>';
    o.style.display = 'flex'; dimArm();
    return o;
  }
  function clockSet(sec) { var e = $('sl-clock'); if (e) e.textContent = sec == null ? '' : (Math.floor(Math.max(0, sec) / 60) + ':' + ('0' + Math.max(0, Math.round(sec)) % 60).slice(-2)); }
  function clockRun(sec) { clearInterval(clk); var end = Date.now() + sec * 1000; clockSet(sec); clk = setInterval(function () { var left = (end - Date.now()) / 1000, b = $('sl-bar'); clockSet(left); if (b) b.style.width = Math.min(100, 100 * (1 - left / sec)).toFixed(1) + '%'; }, 1000); }
  // «Ритуал перед сном» (2026-11-29, второй макет): кольцо ведёт дыхание (вдох/выдох + счёт), под ним фраза крупнее,
  // карточка этапа, «до конца практики» с полоской. «Не спится» — то же без подзаголовка минут.
  function overlay(title) {
    var r = title === t('ritual');
    return player({ title: title, eyb: r ? t('eyb_r') : t('eyb'), sub: r ? t('min_self').replace('{n}', settings().dur) : t('sub_s'), stop: 'vialSleep.stop()',
      body: '<div class="sl-ov-tx" id="sl-tx"></div>'
        + '<div class="sl-pcard sl-sec" id="sl-sec" hidden><div class="sl-sec-t" id="sl-sec-t"></div><div class="sl-ptx" id="sl-sec-x"></div></div>'
        + '<div class="sl-dur"><div class="sl-dur-l">' + esc(t('dur_lbl')) + '</div><div class="sl-clock" id="sl-clock"></div><div class="sl-bar"><i id="sl-bar"></i></div></div>' });
  }
  var phT = null;
  function phase(word, sec) {
    clearInterval(phT); var ph = $('sl-ph'), n = $('sl-cnt'), cl = $('sl-calm'); if (!ph) return;
    var c = sec; ph.textContent = word; if (cl) cl.textContent = t('calmly');
    var upd = function () { if (n) n.textContent = ('0' + Math.max(1, c)).slice(-2); c--; if (c < 1) clearInterval(phT); };
    upd(); phT = setInterval(upd, 1000);
  }
  function rest() { clearInterval(phT); var ph = $('sl-ph'), n = $('sl-cnt'), cl = $('sl-calm'); if (ph) ph.textContent = ''; if (n) n.textContent = ''; if (cl) cl.textContent = t('calm'); }
  function section(kind) {
    rest(); var b = $('sl-sec'); if (!b) return;
    b.hidden = false; $('sl-sec-t').textContent = t('sec_' + kind);
    $('sl-sec-x').textContent = tr({ breath: SAY.breath, pmr: SAY.pmr_in, scan: SAY.scan_in }[kind]);
  }
  function show(text) { var e = $('sl-tx'); if (e) e.textContent = text; }
  // Пул фраз (sleep-phrases.js): каждый вечер — свой сдвиг по кругу, внутри ритуала фразы не повторяются.
  var cursor = {};
  function pool(cat) {
    var P = window.VIAL_SLEEP_PHRASES, a = (P && P[cat] && (P[cat][L()] || P[cat].en)) || [];
    if (!a.length) return '';
    if (cursor[cat] == null) { var d = Math.floor(Date.now() / 86400000); cursor[cat] = (d * 17 + (cat.length * 7)) % a.length; }
    var x = a[cursor[cat] % a.length]; cursor[cat]++; return x;
  }
  function line(text) { if (text) { show(text); say(text); } }
  // Фраза из пула — «заполнитель»: записанный голос не перебиваем (у Achernar паузы по смыслу: «Держите…»), просто пропускаем её.
  function filler(text) { if (text && !(recOn() && busy())) { show(text); say(text); } }
  // Дыхание 4/6 на sec секунд. Первые три цикла — голосом «вдох/выдох»; дальше через цикл: фраза из пула
  // (дыхание или мысли), между ними — снова тихие «вдох/выдох». Тишины длиннее одного цикла (10 с) нет.
  function breathe(at, sec, mindToo) {
    var cyc = Math.floor(sec / 10);
    later(function () { section('breath'); }, at * 1000);
    for (var i = 0; i < cyc; i++) (function (i) {
      var talk = i >= 3 && i % 2 === 1;
      later(function () { var c = $('sl-circle'); if (c) { c.style.transition = 'transform 4s ease-in-out'; c.style.transform = 'scale(1.2)'; }
        phase(t('b_in'), 4);   // кольцо ведёт дыхание: «вдох» и счёт 04→01 (на экране — всегда, голосом — не во время фразы)
        if (talk) filler(pool(mindToo && i % 4 === 3 ? 'mind' : 'breath')); else say(t('b_in')); }, (at + i * 10) * 1000);
      later(function () { var c = $('sl-circle'); if (c) { c.style.transition = 'transform 6s ease-in-out'; c.style.transform = 'scale(1)'; }
        phase(t('b_out'), 6);
        if (!talk) say(t('b_out')); }, (at + i * 10 + 4) * 1000);
    })(i);
    later(rest, (at + cyc * 10) * 1000);
    return at + cyc * 10;
  }
  // Блок практики: вступление, затем пункты списка; между ними — фразы из пула каждые ~11 с (тело и мысли по очереди).
  function phrases(at, sec, intro, list) {
    later(function () { section(intro === SAY.pmr_in ? 'pmr' : 'scan'); line(tr(intro)); }, at * 1000);
    var slot = (sec - 10) / list.length;
    list.forEach(function (p, i) {
      var t0 = at + (recOn() ? 16 : 10) + i * slot;   // записанное вступление длиннее голоса телефона
      later(function () { line(tr(p)); }, t0 * 1000);
      for (var k = 1, f = t0 + 12; f < t0 + slot - 4; k++, f += 11) (function (k, f) {
        later(function () { filler(pool(k % 2 ? 'body' : 'mind')); }, f * 1000);
      })(k, f);
    });
    return at + sec;
  }
  // Блокировка кнопкой / сворачивание во время ритуала (2026-11-11): iOS замораживает таймеры, и после разблокировки
  // накопившиеся фразы прозвучали бы разом. Поэтому при скрытии страницы ритуал останавливается целиком: голос, мелодия,
  // «не гасить экран». В беззвучном режиме звук идёт: сессия iOS «playback» (плагин голоса ставит её при запуске,
  // плюс navigator.audioSession), на Android голос и мелодия — медиапоток, его режим «без звука» не глушит.
  var active = false;
  document.addEventListener('visibilitychange', function () { if (document.hidden && active) stop(); });
  function begin(title) {
    stop(true); run++; cursor = {}; recOff = false; recQ = []; overlay(title); awakeOn(); pickVoice(); active = true;
    var p = plug(), my = run;   // Android: голоса для языка нет → говорим об этом и открываем установку голоса (иначе ритуал молчал)
    if (p && p.isLanguageSupported && !recOn()) p.isLanguageSupported({ lang: loc() }).then(function (r) { if (my !== run || !r || r.supported !== false) return; var k = document.querySelector('#sl-ov .sl-ov-keep'); if (k) { k.textContent = t('novoice'); k.style.color = 'rgba(255,255,255,.75)'; } try { if (p.openInstall) p.openInstall(); } catch (e) {} }).catch(function () {});
  }
  function ritual() {
    var s = settings(), plan = { 5: [120, 0, 180], 10: [120, 240, 240], 15: [180, 360, 360] }[s.dur] || [120, 240, 240];
    begin(t('ritual')); noiseStart(s.noise); curKind = 'r'; logUse('r');
    var at = 0;
    later(function () { show(tr(SAY.intro)); say(tr(SAY.intro)); }, 300); at = 8;
    later(function () { show(tr(SAY.breath)); say(tr(SAY.breath)); }, at * 1000); at += 9;
    at = breathe(at + (recOn() ? 12 : 0), plan[0], true);   // записанная инструкция дыхания ≈ 15–19 с
    if (plan[1]) at = phrases(at, plan[1], SAY.pmr_in, PMR);
    at = phrases(at, plan[2], SAY.scan_in, SCAN);
    later(function () { show(tr(SAY.outro)); say(tr(SAY.outro)); }, at * 1000);
    later(function () { finish(); }, (at + 12) * 1000);
    clockRun(at + 12);
  }
  function awake() {
    begin(t('awake')); noiseStart('none'); curKind = 'a'; logUse('a');
    var at = 0;
    AWAKE.forEach(function (p, i) { later(function () { show(tr(p)); say(tr(p)); }, (at + i * 11) * 1000 + 300); });
    at = AWAKE.length * 11;
    at = breathe(at, 150, true);
    later(function () { finish(); }, (at + 2) * 1000);
    clockRun(at + 2);
  }
  function finish() { clearInterval(clk); clearInterval(phT); undim(); if (curKind) logUse(curKind, true); curKind = ''; active = false; noiseStop(false); awakeOff(); var o = $('sl-ov'); if (o) o.style.display = 'none'; run++; }
  function stop(quiet) {
    clearInterval(clk); clearInterval(phT); undim(); active = false; curKind = ""; run++; timers.forEach(clearTimeout); timers = []; hush(); noiseStop(true); awakeOff();
    var o = $('sl-ov'); if (o && !quiet) o.style.display = 'none';
  }

  // ── «Выгрузить мысли» ──
  function worry() {
    var o = ovEl(); undim();
    var w = get(KEY_WORRY, null), cur = (w && w.day === dayKey()) ? w.text : '';
    o.innerHTML = '<div class="sl-ov-in"><div class="sl-ov-t">' + esc(t('worry')) + '</div><div class="sl-ov-tx" style="min-height:0;">' + esc(t('w_tx')) + '</div>'
      + '<textarea id="sl-w" class="sl-ta" maxlength="1500" placeholder="' + esc(t('w_ph')) + '">' + esc(cur) + '</textarea>'
      + '<button type="button" class="sl-btn sl-main" onclick="vialSleep.worrySave()">' + esc(t('w_save')) + '</button>'
      + '<button type="button" class="sl-off" onclick="vialSleep.stop()">' + esc(t('close')) + '</button></div>';
    o.style.display = 'flex';
  }
  function worrySave() {
    var v = (($('sl-w') || {}).value || '').trim();
    put(KEY_WORRY, v ? { day: dayKey(), text: v } : null);
    if (v) logUse('w');
    var o = $('sl-ov'); if (o) o.querySelector('.sl-ov-in').innerHTML = '<div class="sl-ov-tx">' + esc(t('w_done')) + '</div><button type="button" class="sl-btn" onclick="vialSleep.stop()">' + esc(t('close')) + '</button>';
  }

  // ── язык: перевести то, что уже нарисовано ──
  function relang() {
    quick();
    document.querySelectorAll('[data-sl]').forEach(function (el) { el.textContent = t(el.getAttribute('data-sl')); });
    card();
  }


  // ── Практики без прохода (2026-11-29, владелец): новый день начинается в 4:00, и проснувшаяся в 4:05 от прилива
  // попадала на проход, а «Выручалка»/«Прохлада»/ритуал жили только в шаге 5 после него. Полоска наверху ленты прохода —
  // пока проход сегодня не пройден; у женщины на языках «Прохлады» — Выручалка и Прохлада, у всех — «Не спится» и ритуал.
  function quick() {
    var m = document.querySelector('main'); if (!m) return;
    var b = $('nightQuick'); if (!b) { b = document.createElement('div'); b.id = 'nightQuick'; m.insertBefore(b, m.firstChild); }
    var done = false; try { done = typeof _passedToday === 'function' && _passedToday(); } catch (e) {}
    var H = window.vialHypno && vialHypno.avail && vialHypno.avail();
    b.hidden = done;
    b.innerHTML = '<div class="nq-h">' + esc(t(H ? 'q_lbl' : 'q_lbl_m')) + ' <span>' + esc(t('q_now')) + '</span></div><div class="nq-row">'
      + (H ? '<button type="button" class="nq-b" onclick="vialHypno.play(\'sos\')">❄️ ' + esc(t('q_sos')) + '</button>'
           + '<button type="button" class="nq-b" onclick="vialHypno.play(vialHypno.weekKey())">❄️ ' + esc(vialHypno.label('n1')) + '</button>' : '')
      + '<button type="button" class="nq-b" onclick="vialSleep.awake()">🌙 ' + esc(t('awake')) + '</button>'
      + '<button type="button" class="nq-b" onclick="vialSleep.ritual()">🌙 ' + esc(t('ritual')) + '</button></div>';
  }
  setInterval(quick, 60000); document.addEventListener('visibilitychange', function () { if (!document.hidden) quick(); });
  // ── стили (только токены дизайн-системы) ──
  var css = document.createElement('style');
  css.textContent =
    '#nightQuick{display:none;margin:0 0 12px;padding:12px 14px;border-radius:16px;border:1px solid rgba(238,175,84,.30);background:rgba(238,175,84,.06);}'
    + 'body.flow-mode #nightQuick:not([hidden]){display:block;}'
    + '.nq-h{font-size:var(--fs-body);color:var(--gold-lt);margin-bottom:8px;}.nq-h span{display:block;font-size:var(--fs-cap);color:var(--t3);margin-top:2px;}'
    + '.nq-row{display:flex;flex-wrap:wrap;gap:8px;}.nq-b{flex:1 1 40%;min-height:42px;border-radius:12px;border:1px solid rgba(238,175,84,.45);background:transparent;color:var(--t1);font-size:var(--fs-cap);font-family:inherit;padding:6px 8px;}'
    +     '#rdSleep:empty{display:none;}#rdSleep{margin-bottom:12px;}'
    + '.sl-card{background:linear-gradient(160deg,#1c2230,#121722);border:1px solid rgba(226,185,90,.20);border-radius:20px;padding:14px 16px;color:var(--t1);}'
    + '.sl-h{font-family:"Playfair Display",serif;font-size:var(--fs-title,18px);color:var(--gold-lt);margin-bottom:8px;}'
    + '.sl-tx{font-size:var(--fs-body);color:var(--t2);line-height:1.45;margin:6px 0;}'
    + '.sl-lbl{font-size:var(--fs-cap);color:var(--t3);text-transform:uppercase;letter-spacing:.06em;margin:14px 0 6px;}'
    + '.sl-pills{display:flex;flex-wrap:wrap;gap:8px;}'
    + '.sl-pill{flex:1 1 auto;min-height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:transparent;color:var(--t1);font-size:var(--fs-cap);font-family:inherit;padding:6px 10px;}'
    + '.sl-pill.on{border-color:var(--gold-lt);color:var(--gold-lt);background:rgba(238,175,84,.10);}'
    + '.sl-btn{width:100%;min-height:46px;border-radius:14px;border:1px solid var(--gold-lt);background:transparent;color:var(--gold-lt);font-size:var(--fs-body);font-weight:600;font-family:inherit;margin-top:10px;}'
    + '.sl-btn.sl-main{background:linear-gradient(180deg,#F2D27A,#D9A441);color:#1a1610;border:none;}'
    + '.sl-two{display:flex;gap:8px;}.sl-two .sl-btn{flex:1;}'
    + '.sl-sel{width:100%;min-height:42px;border-radius:12px;background:transparent;color:var(--t1);border:1px solid rgba(255,255,255,.14);font-size:var(--fs-body);padding:0 10px;font-family:inherit;}'
    + '.sl-sel option{color:#111;}'
    + '.sl-eff{font-size:var(--fs-cap);color:var(--t2);line-height:1.4;}.sl-eff b{font-size:22px;color:var(--gold-lt);margin-right:6px;}'
    + '.sl-flag{font-size:var(--fs-cap);color:var(--t1);background:rgba(224,107,107,.10);border:1px solid rgba(224,107,107,.30);border-radius:12px;padding:8px 10px;margin-top:10px;line-height:1.4;}'
    + '.sl-note{font-size:var(--fs-cap);color:var(--t2);border-left:2px solid var(--gold-lt);padding:4px 10px;margin-top:10px;white-space:pre-wrap;}'
    + '.sl-h .help-btn-inline{margin-top:-2px;}'
    + '.sl-read{display:grid;gap:6px;margin-top:8px;}'
    + '.sl-rd{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:44px;padding:8px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(6,9,18,.35);color:var(--t1);font-size:var(--fs-cap);font-family:inherit;text-align:start;line-height:1.35;}'
    + '.sl-chev{color:var(--gold-lt);font-size:18px;flex:0 0 auto;}'
    + '.sl-off{display:block;margin:14px auto 0;background:none;border:none;color:var(--t3);font-size:var(--fs-cap);text-decoration:underline;font-family:inherit;}'
    + '.sl-d-row{display:flex;align-items:center;justify-content:space-between;gap:10px;}.sl-d-row .q-prompt{margin:0;}'
    + '.sl-time{max-width:120px;text-align:center;font-size:18px;font-weight:700;}'
    + '.sl-hint{font-size:var(--fs-cap);color:var(--t3);margin-top:8px;}'
    + '#sl-ov{position:fixed;inset:0;z-index:100000;display:none;align-items:flex-start;justify-content:center;overflow-y:auto;padding:calc(20px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom));background:radial-gradient(70% 45% at 50% 40%,rgba(238,175,84,.09),transparent 70%),#0e0c0a;transition:background 4s;}'
    + '.sl-ov-in{width:100%;max-width:400px;margin:auto 0;text-align:center;transition:opacity 4s;}'
    + '#sl-ov.dim{background:#050403;}#sl-ov.dim .sl-ov-in{opacity:.07;}'
    + '.sl-eyb{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:rgba(238,175,84,.75);}'
    + '.sl-sub{font-size:14px;color:rgba(255,255,255,.55);}'
    + '.sl-ring{position:relative;width:min(230px,58vw);aspect-ratio:1;margin:22px auto 14px;border-radius:50%;border:1px solid rgba(238,175,84,.55);}'
    + '.sl-core{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:var(--gold-lt);}'
    + '.sl-ico{font-size:22px;line-height:1;}.sl-calm{font-size:13px;letter-spacing:.14em;text-transform:uppercase;}'
    + '.sl-ph{font-size:30px;line-height:1.1;}.sl-cnt{font-size:40px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums;}.sl-ph:empty,.sl-cnt:empty{display:none;}'
    + '.sl-ph:not(:empty)~.sl-calm{text-transform:none;letter-spacing:0;font-size:14px;color:rgba(255,255,255,.6);}.sl-core{gap:6px;}'
    + '.sl-pcard.sl-sec{text-align:center;}.sl-sec-t{font-size:19px;color:var(--gold-lt);margin-bottom:6px;}'
    + '.sl-dur{margin-top:16px;}.sl-dur-l{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.5);}.sl-dur .sl-clock{font-size:30px;min-height:38px;}.sl-dur .sl-bar{margin:8px 0 0;}'
    + '.sl-clock{min-height:44px;font-size:38px;font-weight:600;color:var(--gold-lt);font-variant-numeric:tabular-nums;letter-spacing:.02em;}'
    + '.sl-pcard{margin-top:14px;padding:14px 16px;border-radius:18px;background:rgba(255,255,255,.045);text-align:start;}'
    + '.sl-prow{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:rgba(255,255,255,.7);}.sl-prow b{font-weight:400;letter-spacing:.12em;text-transform:uppercase;}'
    + '.sl-bar{height:3px;border-radius:2px;background:rgba(238,175,84,.18);margin:10px 0;overflow:hidden;}.sl-bar i{display:block;height:100%;width:0;background:var(--gold-lt);transition:width 1s linear;}'
    + '.sl-ptx{font-size:14px;color:rgba(255,255,255,.65);line-height:1.45;}'
    + '.sl-stop{width:100%;min-height:46px;margin-top:16px;border-radius:23px;border:1px solid rgba(238,175,84,.45);background:transparent;color:rgba(238,175,84,.85);font-size:var(--fs-body);font-family:inherit;}'
    + '@keyframes hyBreath{0%,100%{transform:scale(1);}40%{transform:scale(1.12);}}.hy-breath{animation:hyBreath 10s ease-in-out infinite;}'
    + '@media (prefers-reduced-motion:reduce){.hy-breath{animation:none;}}'
    + '.sl-ov-t{font-family:"Playfair Display",serif;color:var(--gold-lt);font-size:34px;line-height:1.15;margin:8px 0 4px;text-wrap:balance;}'
    + '.sl-circle{position:absolute;inset:11%;border-radius:50%;border:1px solid rgba(238,175,84,.28);background:radial-gradient(circle,rgba(238,175,84,.12),rgba(238,175,84,.03) 70%);}'
    + '.sl-ov-tx{min-height:50px;color:rgba(255,255,255,.82);font-size:17px;line-height:1.45;}'
    + '.sl-ov-keep{font-size:12px;color:rgba(255,255,255,.35);margin:12px 0 4px;line-height:1.4;}'
    + '#sl-ov .sl-btn{opacity:.6;}'
    + '.sl-ta{width:100%;min-height:140px;margin-top:14px;border-radius:14px;background:#0d0d0d;color:var(--t1);border:1px solid rgba(255,255,255,.14);padding:10px;font-size:var(--fs-body);font-family:inherit;box-sizing:border-box;}';
  document.head.appendChild(css);

  window.vialSleep = {
    on: on, toggle: toggle, card: card, rec: rec, payload: payload, relang: relang,
    mc: mc, mcSet: mcSet, mcSave: mcSave, winGo: winGo, winOff: winOff, bnOk: bnOk, _bn: badNight, _win: { plan: winPlan, stop: winStop, tick: winTick, now: winNow },
    set: function (k, v) { setSet(k, v); card(); },
    own: own, pick: pick, remind: remind, ritual: ritual, awake: awake, stop: function () { stop(false); },
    worry: worry, worrySave: worrySave, mountDiary: mountDiary, info: info, read: read, open: open, goCard: goCard, stats: stats, label: function (k) { return t(k); },
    _player: player, _clock: clockSet, _undim: undim, quick: quick,
    _music: makeMusic,  // запасная мелодия (без сети) — её же берёт гипноз, если нет файла
    _musBase: MUS_BASE, _tracks: TRACKS
  };
  mountDiary(); card(); schedule(); setTimeout(quick, 0);
})();
