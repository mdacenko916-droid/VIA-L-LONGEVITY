/* VIA·L — Health Connect bridge: нативный Health Connect (Android) → поля карточки в ИП.
   Работает ТОЛЬКО внутри приложения на Android (Capacitor + локальный плагин HealthConnectVial,
   app/plugins/health-connect). На вебе и на iOS window.Capacitor.Plugins.HealthConnectVial
   отсутствует → все функции no-op (на iOS работает Apple-мост healthkit-bridge.js).
   Зеркало healthkit-bridge.js: плагин сам нормализует метрики в нативе и отдаёт
   {hrv, rhr, vo2, spo2, sleepHours, deepMin, steps, workouts, respRate, weight, bpSys, bpDia,
   bodyFat, glucose, glucoseMeal} — мост только раскладывает их по полям. `glucoseMeal` (натощак /
   до / после еды) есть ТОЛЬКО здесь: Health Connect хранит отношение к еде, Apple — нет. */
(function () {
  function hc() {
    return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.HealthConnectVial) || null;
  }

  // Есть ли натив-плагин в принципе (мы внутри Android-приложения со встроенным плагином).
  window.healthConnectPresent = function () { return !!hc(); };

  // Доступен ли Health Connect на устройстве (установлен провайдер). Промис → {available,status}.
  window.healthConnectAvailable = async function () {
    var p = hc(); if (!p) return { available: false, status: 'absent' };
    try { return await p.isAvailable(); }
    catch (e) { return { available: false, status: 'error' }; }
  };

  // Заполняет поля карточки значениями из Health Connect и применяет (applyManual + applyExtracted).
  window.healthConnectFill = async function () {
    var p = hc(); if (!p) return false;
    var data;
    try { data = await p.readMetrics(); } catch (e) { return false; }
    if (!data) return false;
    function set(id, v) { var el = document.getElementById(id); if (el && v != null && !isNaN(v)) el.value = v; }
    set('m-hrv', data.hrv); set('m-rhr', data.rhr); set('m-sleep', data.sleepHours);
    set('m-deep', data.deepMin); set('m-vo2', data.vo2);
    if (typeof window.applyManual === 'function') window.applyManual();
    // SpO2 нет среди m-* полей карточки → кладём напрямую через applyExtracted (как Apple-мост).
    var extra = {};
    if (data.spo2 != null) extra.spo2 = data.spo2;
    if (Object.keys(extra).length && typeof window.applyExtracted === 'function') {
      window.applyExtracted(extra, 'healthconnect');
    }
    // Полный приём (тренировки, шаги, дыхание, давление, вес, % жира, глюкоза) — общая раскладка
    // из Apple-моста.
    if (typeof window._vialHealthExtras === 'function') window._vialHealthExtras(data, 'healthconnect');
    // Окно сна прошлой ночи → «Ритм сна» (sleepreg.js), как у Apple-моста (2026-12-24; старые сборки поле не отдают).
    if (data.sleepWin && typeof window._sleepWinSave === 'function') window._sleepWinSave('healthconnect', data.sleepWin);
    if (typeof window.updateImportSummary === 'function') window.updateImportSummary();
    // Успех — только показатели панели (как в Apple-мосте, 2026-09-23): один вес или шаги
    // не повод показывать «всё получилось» над панелью из прочерков.
    var PANEL = ['hrv','rhr','sleepHours','deepMin','spo2','tempDev','vo2'];
    var OTHER = ['steps','weight','bpSys','bodyFat','glucose','respRate','workouts'];
    window._hkLastGot = OTHER.filter(function (k) { return data[k] != null; });
    return PANEL.some(function (k) { return data[k] != null; });
  };

  // Запрос разрешений отдельно от кнопки — нужен экрану выбора источника, который сам ведёт
  // статус («читаем…» / «данных нет») и кнопкой не пользуется. Промис → true, если права даны.
  window.healthConnectRequest = async function () {
    var p = hc(); if (!p) return false;
    try { var r = await p.requestPermissions(); return !!(r && r.granted); }
    catch (e) { return false; }
  };

  // Обработчик кнопки «Health Connect»: запрос прав → чтение → заполнение.
  window.healthConnectImport = function (btn) {
    var p = hc(); if (!p) return;
    if (btn.disabled) return;
    var t = btn.textContent; btn.disabled = true; btn.textContent = '…';
    Promise.resolve(p.requestPermissions()).then(function (r) {
      if (!r || !r.granted) throw 0;
      return window.healthConnectFill();
    }).then(function (filled) {
      btn.disabled = false; btn.textContent = filled ? '✓ Health Connect' : t;
      setTimeout(function () { btn.textContent = t; }, 2500);
    }).catch(function () { btn.disabled = false; btn.textContent = t; });
  };

  // Показать кнопку «Health Connect», если плагин есть и провайдер доступен на устройстве.
  function reveal() {
    if (!hc()) return;
    window.healthConnectAvailable().then(function (a) {
      if (a && a.available) {
        var b = document.getElementById('hc-btn'); if (b) b.style.display = '';
      }
    });
  }
  if (document.readyState !== 'loading') reveal(); else document.addEventListener('DOMContentLoaded', reveal);
  setTimeout(reveal, 1500);
})();
