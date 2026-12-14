# Ultrahuman (кольцо)

**Краткий статус (2026-09-17):** ✅ **разбор метрик сверен и исправлен по образцу от Ultrahuman.**
- 12.09 поддержка (Manasa) починила 403 на метриках → проверено: 200, но пусто — к аккаунту владельца не
  привязано кольцо. 16.09 запросили демо-данные, 17.09 Sandeep прислал образец ответа
  (`скрин/ultrah/response.jsonc`, список в `data.metric_data`).
- На образце наш разбор терял 4 из 8 полей: сон, глубокий сон, отклонение температуры, SpO2 (искали
  `sleep.*.minutes`, а на деле `Sleep` с большой буквы, секунды в `quick_metrics`/`sleep_stages`,
  `temperature_deviation.value` отдельным типом, `Sleep.spo2.value` одним числом). Исправлено, прогон
  функции воркера на образце даёт все 8, задеплоено 2026-09-17.
- ✅ `_nativeHideUltrahuman` снят 2026-09-17 (`060174a`): Android v6 в закрытом тесте, iOS 1.0.2 через Xcode Cloud. ⏳ Ответить Sandeep
  с результатом. Живого кольца по-прежнему нет — первый реальный клиент проверить по `wrangler tail`.

**Статус на 2026-09-10 (история):** ✅ **ключи получены самостоятельно, код написан** — ⏳ ждёт
`wrangler deploy` и первой живой проверки на кольце.
- Заявки в partnerships (три, последняя 27.08) оказались не нужны: OAuth-приложение заводится
  само в кабинете **`vision.ultrahuman.com/developer`** → «Create OAuth application», Client ID и
  Secret выдаются сразу. Название VIA-L, redirect `…/ultrahuman/callback`, сохранилось только право
  `ring_data` (profile не записался — не нужен).
- Секреты `ULTRAHUMAN_CLIENT_ID` / `ULTRAHUMAN_CLIENT_SECRET` в воркере, ключи у владельца в менеджере паролей.
- Воркер: `/ultrahuman/start|callback|metrics`. Авторизация `auth.ultrahuman.com/authorise`, токен
  `partner.ultrahuman.com/api/partners/oauth/token` (токен живёт сутки, refresh есть), метрики
  `…/api/partners/v1/user_data/metrics?date=YYYY-MM-DD` — по дню, берём 7 дней параллельно.
- ⚠️ Форма ответа в доке не описана — ключи взяты из открытого клиента (raycast ultrahuman-insights).
  На первом живом ответе смотреть `wrangler tail`: строка `ultrahuman types …` (только имена типов).
- 🟡 **Живая проверка 2026-09-10 (владелец, аккаунт БЕЗ кольца):** вход и экран согласия «VIA-L wants to
  access your Ultrahuman account — Ring Data» ✅, обмен кода ✅ (токен в KV `ultrahuman:<sid>`),
  `…/oauth/token/info` → 200 (наш application uid, scope `ring_data`). НО `…/user_data/metrics` и
  `user_info` → **403 с пустым телом** (без `Bearer` → 401 invalid_token, т.е. токен они принимают, а данные
  не отдают). Воркер отвечает `fetch_failed` → в карточке «Не удалось получить данные». Не различено:
  403 = «у аккаунта нет кольца» или «приложению не включён доступ к данным (whitelist)». Решится первым
  владельцем кольца или ответом Ultrahuman.
- 📨 **2026-09-10 отправлено письмо в `support@ultrahuman.com`** с `integration@via-l.com` (текст —
  `~/Developer/VIA-L-Исследование/партнёры/ULTRAHUMAN-API-403-LETTER.md`): 403 — это «нет кольца» или нужно включить доступ, и есть ли тестовые
  данные. ⏳ Ждём ответа. (Первая попытка отбилась: в Gmail «Отправлять как» устарел пароль приложения.)
- Фронт (оба тарифа): в карточке только «🔗 Подключить Ultrahuman» (старый ручной блок кольца убран 2026-09-10,
  ручной ввод — кнопка «Ввод данных с трекера»), карточка в «Синхронизации устройства» сразу под Oura, общий
  `connectWearable('ultrahuman')`, строки `_ultrahumanT` × 12 языков.
- `ultrahuman` в `WEARABLE_RESEARCH_BLOCK` — **верно** (API Agreement прочитан 2026-12-14): данные — собственность Ultrahuman, использовать только в разрешённых целях, третьим лицам — только с письменного одобрения; реклама с их именем — с их предварительного одобрения; при показе данных указывать Ultrahuman как источник (✅ 2026-12-14: плитки разбора ВСР/пульс/температура подписаны «с кольца Ultrahuman», VIA-L и ADAM-L); об утечке — сообщить за 36 ч. Разбор и письмо — в закрытой папке `~/Developer/VIA-L-Исследование/` (`ДАННЫЕ-ПАРТНЁРОВ.md`).
- Аффилиатный трек у них ОТДЕЛЬНЫЙ от partnerships, реферальная ссылка — владельцу кольца в приложении.

## Сейчас (как есть)
- ✅ **Карточка Ultrahuman добавлена на экран импорта (2026-06-11)** во всех 4 инструментах
  (vio/pro/pro-expert/elite): ручной ввод метрик кольца (HRV, пульс покоя, сон, глубокий сон,
  темп. отклонение, восстановление→readiness), ключ `desc_ultrahuman` на 12 языков, иконка 💍.
  В тексте честно: в приложении кольцо тянется само через Apple Health / Health Connect, прямой
  веб-OAuth — когда придут коды. Вкладок файл/подключить НЕТ намеренно (нет файлового экспорта,
  нет кодов).
- Авто-OAuth-подключения пока нет (нет кодов, нет роутов в воркере).
- ✅ **Фото-карточка Ultrahuman добавлена в пикер устройств** `interpreter/index.html`
  (2026-06-08) — теперь на сайте 11 устройств, ряд колец (Oura + Ultrahuman).
- Письмо отправляли на `partnerships@ultrahuman.com` — **ответа нет**. Возможно, ушло
  не по тому каналу.

## Сделано
- 1-я попытка: письмо на `partnerships@ultrahuman.com` — без ответа.
- ✅ **2026-06-08: повторно подано через форму на ultrahuman.com** (прошли все шаги,
  контакт `integration@via-l.com`). Финальный экран: «Our team will be in touch within
  24 hours».

## В процессе
- ✅ **2026-06-08: Ultrahuman ОТВЕТИЛ** (в тот же день!). Письмо от **Vighnesh, Partnerships
  Team** (`partners@ultrahuman.com` → на `integration@via-l.com`). Ответ тёплый, позитивный:
  идея нравится, хотят **30-мин discovery-звонок на след. неделе**, отметили GDPR (Испания),
  просят рассказать про тех-возможности, таймлайн, базу клиентов и планы роста.
- Ответ (reply с gmail): вместо живого звонка — вежливо предложить **письменный формат**
  (владелец/команда не говорят по-английски, работают на UA/RU), и сразу дать в письме все
  ответы (OAuth/redirect/scopes ring_data, GDPR-готовность, описание базы, таймлайн).
  Если Vighnesh настоит на звонке — подключить переводчика. Все письма Vighnesh ↔ владелец
  переводит Claude (англ↔рус).

## В ожидании
- Звонок с Vighnesh → далее коды (Client ID/Secret) + onboarding Partnership API.

## Что нужно сделать
1. **Переподать заявку** через форму на `partnerships.ultrahuman.com` (а не просто письмом),
   и **обязательно указать email того Ultrahuman-аккаунта**, к которому привязано кольцо —
   они прямо пишут, что это ускоряет ответ.
2. Документация для интеграции: `vision.ultrahuman.com/developer-docs?type=oauth`.
   Базовый адрес API: `partner.ultrahuman.com`. Нужные права: `ring_data` (и при желании
   `cgm_data`, `profile`).
3. После получения кодов — **я** пишу адреса `/ultrahuman/start`, `/callback`, `/metrics`.
4. ✅ **Карточка Ultrahuman на экране импорта добавлена (2026-06-11, ручной ввод).** После кодов —
   доточить: добавить в карточку вкладку «🔗 Подключить» (OAuth), как у Polar/Withings.
5. **Владелец:** заложить секреты, `wrangler deploy`.

## Важно знать
- Если ответа снова не будет — запасной путь через агрегатор (см. README).
- ⚠️ **Не блокер.** Ultrahuman пишет в Apple Health / Health Connect → для пользователей
  будущего приложения кольцо подключится **без кодов** (см. [app-health-store.md](app-health-store.md)).
  Веб-коды нужны лишь для веб-клиентов и чтобы добрать HRV. Переподать по разу — и спокойно ждать.

## Готовый текст заявки (на 2026-06-08, повторная подача)
Куда: форма **partnerships.ultrahuman.com** (надёжнее) или письмо на
`partnerships@ultrahuman.com`. Контакт: **integration@via-l.com**. Если есть аккаунт
Ultrahuman — указать его e-mail (ускоряет ответ).

Subject: `Partnership API access — VIA-L (longevity & nutrition app)`
```
Hello Ultrahuman Partnerships team,

We are VIA-L (via-l.com), a digital longevity and clinical-nutrition service
that interprets wearable biomarkers into personalized nutrition guidance.

We'd like to integrate the Ultrahuman Partnership API so our users can connect
their Ultrahuman Ring and import their data (sleep, HRV, temperature, heart
rate, recovery; optionally CGM) to generate their own nutritional interpretation.

Could you help us onboard and issue a Client ID / Client Secret?
- OAuth redirect URI: https://interpreter.viaelcom.workers.dev/ultrahuman/callback
- Requested scopes: ring_data (optionally cgm_data, profile)

Data is processed server-side and used only for the user's own analysis — not resold.

Our Ultrahuman account email: [email аккаунта Ultrahuman, если есть]
Business contact: integration@via-l.com — website https://via-l.com

Thank you!
[Имя], VIA-L
```
