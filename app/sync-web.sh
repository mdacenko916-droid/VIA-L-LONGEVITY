#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# sync-web.sh — собирает app/www из веб-ИП для ИЗОЛИРОВАННОГО приложения (вариант 1).
#
# Зачем: приложение больше НЕ грузит контент с via-l.com (убрали server.url из
# capacitor.config.json). Вместо этого веб-ассеты зашиты локально в app/www.
# Store-ревьюер не видит домен; ИИ-анализ по-прежнему идёт по сети в воркер.
#
# КОГДА запускать: перед КАЖДОЙ сборкой приложения, ПОСЛЕ того как веб-правки готовы
# и запушены. Затем: `npx cap sync` → сборка в Xcode / Android Studio.
#
# Точка входа приложения = interpreter-via-l.html (renamed 2026-07-16 из interpreter-pro.html;
# у неё нативные health-бриджи). Старая redirect-заглушка interpreter-pro.html удалена 2026-07-21.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IP="$ROOT/interpreter"
WWW="$ROOT/app/www"

echo "→ Пересобираю $WWW из веб-ИП…"
rm -rf "$WWW"
mkdir -p "$WWW"

# Точка входа: VIA·L-страница → index.html (Capacitor грузит webDir/index.html)
cp "$IP/interpreter-via-l.html" "$WWW/index.html"

# Скрипты и вспомогательные страницы
cp "$IP/app-mode.js"              "$WWW/"
cp "$IP/healthkit-bridge.js"      "$WWW/"
cp "$IP/healthconnect-bridge.js"  "$WWW/"
cp "$IP/iap-bridge.js"            "$WWW/"
cp "$IP/device-id.js"            "$WWW/"   # постоянный номер устройства: пробные дни и лимит (2026-09-24)
cp "$IP/notify-bridge.js"         "$WWW/"
cp "$IP/push-bridge.js"           "$WWW/"   # пуши «наставник ответил» (2026-09-27)
cp "$IP/tts-bridge.js"            "$WWW/"   # «Слушать разбор» голосом телефона (2026-10-03)
cp "$IP/review-bridge.js"         "$WWW/"   # окно «Оцените приложение» (2026-10-08)
cp "$IP/intake.js"                "$WWW/"   # «Мои приёмы» — общий модуль VIA-L и EXPERT (2026-09-18)
cp "$IP/therapy.js"               "$WWW/"   # «Моя терапия» (МГТ): до/сейчас 4-8-12 нед., дневник, визит (2026-12-03)
cp "$IP/help.js"                  "$WWW/"   # «i» на вкладках — подсказки ×12 (2026-10-10)
cp "$IP/bottom-nav.js"            "$WWW/"   # нижняя строка навигации — одна на все страницы VIA-L (2026-10-10)
cp "$IP/levers.js"                "$WWW/"   # карта рычагов и блок «Фокус недели» (2026-10-02)
cp "$IP/day-tasks.js"             "$WWW/"   # «Напоминания на сегодня» — памятка дня (2026-11-10)
cp "$IP/sleep-phrases.js"         "$WWW/"   # пул фраз ритуала ×12 (2026-11-11)
cp "$IP/sleep.js"                 "$WWW/"   # блок «Сон»: дневник в шаге «Сон», ритуал перед сном (2026-11-11)
cp "$IP/hypnosis.js"              "$WWW/"   # «Прохлада» — гипнотическая релаксация, записи в R2 (2026-11-24)
cp "$IP/pelvic.js"                "$WWW/"   # «Тазовое дно — 12 недель»: тренировка при подтекании (2026-11-24)
cp "$IP/gsmcare.js"               "$WWW/"   # «Интимный комфорт»: сухость + циститы (2026-12-27)
cp "$IP/wplan.js"                 "$WWW/"   # «Талия и вес — 8 недель»: белок в граммах, ориентир NICE, подстройка по неделям (2026-11-24)
cp "$IP/fog.js"                   "$WWW/"   # «Ясная голова — 4 недели»: туман и память (2026-12-27)
cp "$IP/hair.js"                  "$WWW/"   # «Волосы и кожа — 3 месяца»: фото только на телефоне (2026-12-28)
cp "$IP/desire.js"                "$WWW/"   # «Желание — 6 недель»: КПТ и осознанность (2026-12-28)
cp "$IP/labfollow.js"             "$WWW/"   # «Мои анализы: что дальше»: вне диапазона бланка → еда, пересдача, «было → стало» (2026-11-24)
cp "$IP/gut.js"                   "$WWW/"   # «Пищеварение»: щадящие 4–6 нед. (низкий FODMAP) и возврат продуктов по группам (2026-11-24)
cp "$IP/ftest.js"                 "$WWW/"   # «Сила и баланс — тест раз в месяц» (2026-12-14)
cp "$IP/recover.js"               "$WWW/"   # «Как быстро вы восстанавливаетесь» (2026-12-14)
cp "$IP/screen.js"                "$WWW/"   # «Проверки по возрасту» (2026-12-14)
cp "$IP/sleepreg.js"              "$WWW/"   # «Ритм сна» (2026-12-14)
cp "$IP/year.js"                  "$WWW/"   # «Мой год с VIA-L» (2026-12-14)
cp "$IP/cycles.js"                "$WWW/"   # «Как меняются ваши циклы», только VIA-L (2026-12-14)
cp "$IP/duo.js"                   "$WWW/"   # «Вдвоём» — шаг недели вместе (2026-10-15)
cp "$IP/doctor-visit.js"          "$WWW/"   # «Подготовка к визиту» — карточка к врачу (2026-11-06)
cp "$IP/sports.js"                "$WWW/"   # «Мой спорт» и проверка перед тренировкой (2026-10-11)
cp "$IP/workouts.js"              "$WWW/"   # «Тренировка дня» текстом: 30 тренировок ×12 и выбор кодом (2026-10-10)
cp "$IP/move-player.js"           "$WWW/"   # проигрыватель «Тренировки дня» (2026-10-10)
rm -rf "$WWW/clips"   # 2026-10-31: ролики Евы убраны — «Тренировка с голосом» без видео (move-player.js)
cp "$IP/courses.js"               "$WWW/"   # проект «КУРСЫ»: карточка дня в «Фокусе недели» (2026-10-03)
cp "$IP/complaint-table.js"       "$WWW/"   # таблица «что беспокоит → что сделать» в памятке дня (2026-10-01)
cp "$IP/articles.js"              "$WWW/"   # библиотека статей: данные (СОБРАНО tools/build-articles.py, 2026-10-17)
cp "$IP/library.js"               "$WWW/"   # библиотека статей: экран в «Профиле»
cp "$IP/evidence.js"              "$WWW/"   # «На чём основано» — список работ под разбором (2026-09-20)
cp "$IP/evidence-registry.json"   "$WWW/"   # реестр источников (tools/build-evidence-registry.py)
cp "$IP/my-specialist.html"       "$WWW/"
cp "$IP/specialist.js"           "$WWW/"   # вкладка «Специалист»: панель в приложении + оболочка my-specialist.html (2026-10-16)
cp "$IP/research-consent.html"    "$WWW/"
# «Научная база» — собственная страница базового тарифа (НЕ клиническая methodology.html,
# см. комментарий в её шапке). Без неё ссылка из «Наш подход» открывала пустоту:
# «веб-страница недоступна» на живом Android, 2026-09-01.
cp "$IP/science.html"             "$WWW/"

# Заглушка-перенаправление. Вспомогательные страницы ссылаются на инструмент по его настоящему
# имени (./interpreter-via-l.html?tab=...), а в бандле он лежит как index.html — такие ссылки
# упирались в «страница недоступна». Вместо того чтобы править ссылки в каждом файле (и ловить
# это снова с каждым новым), кладём рядом крошечный перенаправитель, сохраняющий ?query и #hash.
cat > "$WWW/interpreter-via-l.html" <<'REDIRECT'
<!doctype html><meta charset="utf-8"><title>VIA·L</title>
<script>location.replace('./index.html' + location.search + location.hash);</script>
REDIRECT

# Ассеты (Logo/ включает Logo/metrics/*.png, images-in/ — картинки устройств,
# phosphor/ — иконочный шрифт + vio-phosphor.js (иконки ВЕЗДЕ), icons/ — прочие иконки,
# food/ — webp-фото тарелок для памятки дня)
cp -R "$IP/Logo"       "$WWW/Logo"
cp -R "$IP/images-in"  "$WWW/images-in"
cp -R "$IP/phosphor"   "$WWW/phosphor"
cp -R "$IP/icons"      "$WWW/icons"
cp -R "$IP/food"       "$WWW/food"
cp -R "$IP/art"        "$WWW/art"    # силуэты главной + картинки тем Библиотеки, art/lib/<тема>.jpg ≈1,7 МБ (2026-10-27)

# Юр-страницы приложения: чистый app-only комплект legal-app/ (Privacy+Terms, 12 языков,
# без мед-бизнеса/медсайта/«Interpreter») → в бандл как www/legal. Старые legal/ — для сайта.
cp -R "$ROOT/legal-app" "$WWW/legal"

# Переписать пути ../legal/ и ../legal-app/ → legal/ (в бандле нет родительской папки;
# папка скопирована выше как legal-app→legal, поэтому оба варианта ссылок нужно унифицировать)
sed -i '' -e 's#\.\./legal/#legal/#g' -e 's#\.\./legal-app/#legal/#g' "$WWW/index.html"

# Ссылка «← Назад в приложение» на юр-страницах ведёт в ../index.html, то есть в приложение с
# нуля — а оно загружается на вкладке «Сегодня». Человек, зашедший в политику ИЗ ПРОФИЛЯ,
# оказывался не там, откуда пришёл (живой Android 2026-09-01). В бандле дописываем ?tab=card:
# приложение читает этот параметр и открывает профиль. Сайт не трогаем — правка только в копии.
# Плюс history.back(), когда история есть: с ЭКРАНА ОПЛАТЫ (Terms/Privacy на пейволле) жёсткий
# ?tab=card уводил в профиль — человек не понимал, куда делся экран подписки (2026-09-11).
# Возврат по истории отдаёт ровно тот экран, с которого ушли; ?tab=card остаётся запасным.
sed -i '' -e 's#href="\.\./index\.html"#href="../index.html?tab=card" onclick="if(history.length>1){history.back();return false;}"#g' "$WWW"/legal/*.html

# Точка входа в бандле называется index.html, а подстраницы ссылаются на веб-имя
# interpreter-via-l.html («назад» и «Открыть приложение →»). Такого файла в бандле нет —
# без подмены обе ссылки ведут на пустой экран.
sed -i '' -e 's#interpreter-via-l\.html#index.html#g' "$WWW/my-specialist.html" "$WWW/research-consent.html"

echo "✓ Готово. Размер www: $(du -sh "$WWW" | cut -f1)"
echo "  Дальше: cd app && npx cap sync && открыть в Xcode / Android Studio."
