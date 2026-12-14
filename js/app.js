/* عبادتي — تطبيق عبادات يومية. جافاسكريبت عادي بدون أي build step. */
(function () {
  'use strict';

  var DATA = window.IBADATY_DATA || {};
  var KEY = 'ibadaty.v1';

  var PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  var AR = {
    Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء', Sunrise: 'الشروق'
  };

  var CITIES = [
    { id: 'alex', name: 'الإسكندرية', city: 'Alexandria', country: 'Egypt', lat: 31.2001, lng: 29.9187 },
    { id: 'cai', name: 'القاهرة', city: 'Cairo', country: 'Egypt', lat: 30.0444, lng: 31.2357 },
    { id: 'giz', name: 'الجيزة', city: 'Giza', country: 'Egypt', lat: 30.0131, lng: 31.2089 },
    { id: 'tnt', name: 'طنطا', city: 'Tanta', country: 'Egypt', lat: 30.7865, lng: 31.0004 },
    { id: 'mnr', name: 'المنصورة', city: 'Mansoura', country: 'Egypt', lat: 31.0409, lng: 31.3785 },
    { id: 'asu', name: 'أسوان', city: 'Aswan', country: 'Egypt', lat: 24.0889, lng: 32.8998 },
    { id: 'lux', name: 'الأقصر', city: 'Luxor', country: 'Egypt', lat: 25.6872, lng: 32.6396 },
    { id: 'mkk', name: 'مكة', city: 'Makkah', country: 'Saudi Arabia', lat: 21.4225, lng: 39.8262 },
    { id: 'mdn', name: 'المدينة', city: 'Madinah', country: 'Saudi Arabia', lat: 24.4672, lng: 39.6111 },
    { id: 'ruh', name: 'الرياض', city: 'Riyadh', country: 'Saudi Arabia', lat: 24.7136, lng: 46.6753 },
    { id: 'dxb', name: 'دبي', city: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708 },
    { id: 'doh', name: 'الدوحة', city: 'Doha', country: 'Qatar', lat: 25.2854, lng: 51.5310 },
    { id: 'kwi', name: 'الكويت', city: 'Kuwait City', country: 'Kuwait', lat: 29.3759, lng: 47.9774 }
  ];

  var CHECKLIST = [
    { key: 'fajr', label: 'صلاة الفجر في وقتها', pts: 10, group: 'الصلوات' },
    { key: 'dhuhr', label: 'صلاة الظهر في وقتها', pts: 10, group: 'الصلوات' },
    { key: 'asr', label: 'صلاة العصر في وقتها', pts: 10, group: 'الصلوات' },
    { key: 'maghrib', label: 'صلاة المغرب في وقتها', pts: 10, group: 'الصلوات' },
    { key: 'isha', label: 'صلاة العشاء في وقتها', pts: 10, group: 'الصلوات' },
    { key: 'jamaa', label: 'صلاة واحدة على الأقل جماعة', pts: 8, group: 'الصلوات' },
    { key: 'witr', label: 'الوتر قبل النوم', pts: 8, group: 'النوافل' },
    { key: 'qiyam', label: 'قيام الليل', pts: 10, group: 'النوافل' },
    { key: 'duha', label: 'صلاة الضحى', pts: 5, group: 'النوافل' },
    { key: 'sabah', label: 'أذكار الصباح', pts: 8, group: 'الذكر' },
    { key: 'masa', label: 'أذكار المساء', pts: 8, group: 'الذكر' },
    { key: 'sleep', label: 'أذكار النوم', pts: 5, group: 'الذكر' },
    { key: 'waking', label: 'أذكار الاستيقاظ', pts: 5, group: 'الذكر' },
    { key: 'quran', label: 'ورد القرآن', pts: 10, group: 'الذكر' },
    { key: 'istighfar', label: 'استغفار 100 مرة', pts: 5, group: 'الذكر' },
    { key: 'salawat', label: 'الصلاة على النبي 10 مرات', pts: 5, group: 'الذكر' },
    { key: 'sadaqah', label: 'صدقة اليوم', pts: 6, group: 'الإحسان' },
    { key: 'birr', label: 'بر/صلة أو حسن خلق', pts: 5, group: 'الإحسان' }
  ];

  var MAXPTS = CHECKLIST.reduce(function (s, x) { return s + x.pts; }, 0);

  /* ---------- state ---------- */
  function defaults() {
    return {
      v: 1,
      settings: {
        cityId: 'alex',
        method: 5,
        offsets: { Fajr: 30, Dhuhr: 10, Asr: 10, Maghrib: 5, Isha: 10 },
        notify: false,
        theme: 'auto',
        prayerAlerts: { on: false, lead: 5 },
        qiyamAlarm: { on: false, time: '' },
        adhkar: { on: false, morning: '05:30', evening: '16:45' },
        qiyamAudio: 'https://archive.org/download/brkt-qyam-alyl-alshnqity/brkt-qyam-alyl-alshnqity.mp3',
        qiyamSource: 'https://archive.org/details/brkt-qyam-alyl-alshnqity',
        qiyamSourceName: 'archive.org',
        ruqyahSource: 'https://quran.tv/roqya/',
        rewardWeekly: '',
        rewardMonthly: '',
        goals: { week: 500, month: 2000 }
      },
      times: {},
      tasbih: {
        after: {
          Fajr: { dhikr: 'سبحان الله', target: 33 },
          Dhuhr: { dhikr: 'سبحان الله', target: 33 },
          Asr: { dhikr: 'سبحان الله', target: 33 },
          Maghrib: { dhikr: 'سبحان الله', target: 33 },
          Isha: { dhikr: 'سبحان الله', target: 33 }
        },
        free: { dhikr: 'سبحان الله وبحمده', target: 100 }
      },
      counts: {},
      adhkar: {},
      checklist: {},
      charity: [],
      zakat: {
        cash: 0, gold: 0, goldPrice: 0, silver: 0, silverPrice: 0,
        stocks: 0, business: 0, debtsOnMe: 0, debtsForMe: 0,
        basis: 'gold', lastPaid: '', nextDue: ''
      },
      flags: {}
    };
  }

  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      var d = JSON.parse(raw);
      var base = defaults();
      base.settings = Object.assign(base.settings, d.settings || {});
      base.settings.offsets = Object.assign(defaults().settings.offsets, (d.settings || {}).offsets || {});
      base.settings.goals = Object.assign(defaults().settings.goals, (d.settings || {}).goals || {});
      base.settings.adhkar = Object.assign(defaults().settings.adhkar, (d.settings || {}).adhkar || {});
      base.settings.prayerAlerts = Object.assign(defaults().settings.prayerAlerts, (d.settings || {}).prayerAlerts || {});
      base.settings.qiyamAlarm = Object.assign(defaults().settings.qiyamAlarm, (d.settings || {}).qiyamAlarm || {});
      base.tasbih.after = Object.assign(base.tasbih.after, (d.tasbih || {}).after || {});
      base.tasbih.free = Object.assign(base.tasbih.free, (d.tasbih || {}).free || {});
      base.zakat = Object.assign(base.zakat, d.zakat || {});
      ['times', 'counts', 'adhkar', 'checklist', 'flags'].forEach(function (k) {
        base[k] = d[k] || {};
      });
      base.charity = Array.isArray(d.charity) ? d.charity : [];
      return base;
    } catch (e) {
      return defaults();
    }
  }

  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
    }, 120);
  }

  /* ---------- helpers ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fromYmd(s) { var p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function city() {
    for (var i = 0; i < CITIES.length; i++) if (CITIES[i].id === state.settings.cityId) return CITIES[i];
    return CITIES[0];
  }
  function hm12(h, m) {
    var suffix = h < 12 ? 'ص' : 'م';
    var hh = h % 12;
    if (hh === 0) hh = 12;
    return hh + ':' + pad(m) + ' ' + suffix;
  }
  function fmt12(str) {
    if (!str) return '—';
    var p = String(str).split(':');
    var h = Number(p[0]), m = Number(p[1]);
    if (isNaN(h) || isNaN(m)) return String(str);
    return hm12(h, m);
  }
  function hm(date) { return hm12(date.getHours(), date.getMinutes()); }
  function hm24(date) { return pad(date.getHours()) + ':' + pad(date.getMinutes()); }
  function atTime(dateStr, hhmm) {
    var p = String(hhmm).split(':');
    var d = fromYmd(dateStr);
    d.setHours(+p[0], +p[1], 0, 0);
    return d;
  }
  function minutesBetween(a, b) { return Math.round((b - a) / 60000); }
  function durText(ms) {
    var total = Math.max(0, Math.round(ms / 60000));
    var h = Math.floor(total / 60), m = total % 60;
    var parts = [];
    if (h === 1) parts.push('ساعة');
    else if (h === 2) parts.push('ساعتين');
    else if (h > 2) parts.push(h + ' ' + (h <= 10 ? 'ساعات' : 'ساعة'));
    if (m === 1) parts.push('دقيقة');
    else if (m === 2) parts.push('دقيقتين');
    else if (m > 2) parts.push(m + ' ' + (m <= 10 ? 'دقائق' : 'دقيقة'));
    if (!parts.length) return 'أقل من دقيقة';
    return parts.join(' و');
  }
  function minWord(n) {
    if (n === 1) return 'دقيقة واحدة';
    if (n === 2) return 'دقيقتين';
    if (n >= 3 && n <= 10) return n + ' دقائق';
    return n + ' دقيقة';
  }
  function dayWord(n) {
    if (n === 1) return 'يوم واحد';
    if (n === 2) return 'يومين';
    if (n >= 3 && n <= 10) return n + ' أيام';
    return n + ' يوم';
  }
  function shortDur(ms) {
    var total = Math.max(0, Math.round(ms / 60000));
    var h = Math.floor(total / 60), m = total % 60;
    if (h > 0) return h + ' س ' + m + ' د';
    return m + ' د';
  }
  function money(n) {
    var v = Number(n) || 0;
    return v.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ج';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function el(id) { return document.getElementById(id); }
  var toastTimer = null;
  function toast(msg) {
    var t = el('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function applyTheme() {
    var pref = state.settings.theme || 'auto';
    var dark = pref === 'dark' || (pref === 'auto' && window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0f1512' : '#0f5c46');
  }
  if (window.matchMedia) {
    try {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
        if ((state.settings.theme || 'auto') === 'auto') applyTheme();
      });
    } catch (e) { }
  }

  function buzz(pattern) {
    if (navigator.vibrate) { try { navigator.vibrate(pattern); } catch (e) { } }
  }

  /* ---------- حساب المواقيت ---------- */
  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }

  function julian(y, m, day) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
  }

  function solar(jd) {
    var T = (jd - 2451545.0) / 36525;
    var L0 = ((280.46646 + T * (36000.76983 + T * 0.0003032)) % 360 + 360) % 360;
    var M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    var e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    var C = Math.sin(rad(M)) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
      Math.sin(rad(2 * M)) * (0.019993 - 0.000101 * T) + Math.sin(rad(3 * M)) * 0.000289;
    var trueLong = L0 + C;
    var omega = 125.04 - 1934.136 * T;
    var lambda = trueLong - 0.00569 - 0.00478 * Math.sin(rad(omega));
    var eps0 = 23 + (26 + ((21.448 - T * (46.815 + T * (0.00059 - T * 0.001813)))) / 60) / 60;
    var eps = eps0 + 0.00256 * Math.cos(rad(omega));
    var decl = deg(Math.asin(Math.sin(rad(eps)) * Math.sin(rad(lambda))));
    var y2 = Math.pow(Math.tan(rad(eps / 2)), 2);
    var eq = 229.18 * (y2 * Math.sin(2 * rad(L0)) - 2 * e * Math.sin(rad(M)) +
      4 * e * y2 * Math.sin(rad(M)) * Math.cos(2 * rad(L0)) -
      0.5 * y2 * y2 * Math.sin(4 * rad(L0)) - 1.25 * e * e * Math.sin(2 * rad(M)));
    return { decl: decl, eq: eq };
  }

  function angleTime(noonMin, lat, decl, angle) {
    var cosH = (Math.sin(rad(angle)) - Math.sin(rad(lat)) * Math.sin(rad(decl))) /
      (Math.cos(rad(lat)) * Math.cos(rad(decl)));
    if (cosH > 1 || cosH < -1) return null;
    return deg(Math.acos(cosH)) * 4;
  }

  function calcDay(dateStr) {
    var c = city();
    var d = fromYmd(dateStr);
    var jd = julian(d.getFullYear(), d.getMonth() + 1, d.getDate());
    var s = solar(jd);
    var tzMin = -d.getTimezoneOffset();
    var noon = 720 - 4 * c.lng - s.eq + tzMin;
    function mk(min) {
      if (min == null || isNaN(min)) return null;
      var t = new Date(d.getTime());
      t.setHours(0, 0, 0, 0);
      return t.getTime() + Math.round(min) * 60000;
    }
    var hRise = angleTime(noon, c.lat, s.decl, -0.833);
    var hFajr = angleTime(noon, c.lat, s.decl, -19.5);
    var hIsha = angleTime(noon, c.lat, s.decl, -17.5);
    var asrAlt = deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(c.lat - s.decl))))));
    var hAsr = angleTime(noon, c.lat, s.decl, asrAlt);
    function fmt(ms) {
      if (ms == null) return null;
      var x = new Date(ms);
      return pad(x.getHours()) + ':' + pad(x.getMinutes());
    }
    return {
      Fajr: fmt(hFajr == null ? null : mk(noon - hFajr)),
      Sunrise: fmt(hRise == null ? null : mk(noon - hRise)),
      Dhuhr: fmt(mk(noon)),
      Asr: fmt(hAsr == null ? null : mk(noon + hAsr)),
      Maghrib: fmt(hRise == null ? null : mk(noon + hRise)),
      Isha: fmt(hIsha == null ? null : mk(noon + hIsha))
    };
  }

  function monthKey(y, m) { return y + '-' + pad(m); }

  function computeMonth(y, m) {
    var days = {}, n = new Date(y, m, 0).getDate(), i, ds;
    for (i = 1; i <= n; i++) { ds = y + '-' + pad(m) + '-' + pad(i); days[ds] = calcDay(ds); }
    return days;
  }

  function getMonth(y, m) {
    var k = monthKey(y, m);
    if (!state.times[k] || !state.times[k].days) {
      state.times[k] = { days: computeMonth(y, m), source: 'calc', fetchedAt: 0 };
      save();
    }
    return state.times[k];
  }

  function refreshMonth(y, m) {
    var k = monthKey(y, m), cur = state.times[k], c = city();
    if (cur && cur.source === 'api' && (Date.now() - (cur.fetchedAt || 0)) < 5 * 864e5) return;
    if (navigator.onLine === false) return;
    var tz = 'Africa/Cairo';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) { }
    var url = 'https://api.aladhan.com/v1/calendar/' + y + '/' + m +
      '?latitude=' + c.lat + '&longitude=' + c.lng +
      '&method=' + encodeURIComponent(state.settings.method) +
      '&timezonestring=' + encodeURIComponent(tz);
    fetch(url).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || Number(j.code) !== 200 || !j.data || !j.data.length) return;
      var days = {};
      j.data.forEach(function (row) {
        var g = row.date.gregorian.date.split('-');
        var ds = g[2] + '-' + g[1] + '-' + g[0];
        var t = row.timings, o = {};
        ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].forEach(function (kk) {
          o[kk] = String(t[kk]).slice(0, 5);
        });
        if (row.date.hijri) o.hijri = row.date.hijri.day + ' ' + row.date.hijri.month.ar + ' ' + row.date.hijri.year;
        days[ds] = o;
      });
      state.times[k] = { days: days, source: 'api', fetchedAt: Date.now() };
      save();
      render();
    }).catch(function () { });
  }

  function dayTimes(dateStr) {
    var y = +dateStr.slice(0, 4), m = +dateStr.slice(5, 7);
    var mon = getMonth(y, m);
    var d = mon.days[dateStr];
    if (!d) { d = calcDay(dateStr); mon.days[dateStr] = d; }
    return d;
  }

  function sourceOf(dateStr) {
    var y = +dateStr.slice(0, 4), m = +dateStr.slice(5, 7);
    var mon = state.times[monthKey(y, m)];
    return mon && mon.source === 'api' ? 'api' : 'calc';
  }

  function iqama(dateStr, key) {
    var t = dayTimes(dateStr)[key];
    if (!t) return null;
    var off = Number(state.settings.offsets[key]) || 0;
    var d = atTime(dateStr, t);
    d.setMinutes(d.getMinutes() + off);
    return d;
  }

  function todayList(dateStr) {
    return PRAYERS.map(function (k) {
      var t = dayTimes(dateStr)[k];
      return { key: k, adhan: t ? atTime(dateStr, t) : null, iqama: iqama(dateStr, k) };
    });
  }

  function nextPrayer() {
    var now = new Date(), today = ymd(now);
    var list = todayList(today).filter(function (p) { return p.adhan; });
    for (var i = 0; i < list.length; i++) if (list[i].adhan > now) return { p: list[i], date: today };
    var tm = ymd(addDays(now, 1));
    var t = dayTimes(tm).Fajr;
    return { p: { key: 'Fajr', adhan: atTime(tm, t), iqama: iqama(tm, 'Fajr') }, date: tm };
  }

  function currentQiyam() {
    var now = new Date(), today = ymd(now);
    var fajrToday = dayTimes(today).Fajr;
    var fajrDate = atTime(today, fajrToday);
    if (now < fajrDate) {
      var yest = ymd(addDays(now, -1));
      var maghrib = atTime(yest, dayTimes(yest).Maghrib);
      var night = fajrDate - maghrib;
      return { start: new Date(fajrDate.getTime() - night / 3), end: fajrDate };
    }
    var tm = ymd(addDays(now, 1));
    var maghrib2 = atTime(today, dayTimes(today).Maghrib);
    var fajr2 = atTime(tm, dayTimes(tm).Fajr);
    var night2 = fajr2 - maghrib2;
    return { start: new Date(fajr2.getTime() - night2 / 3), end: fajr2 };
  }

  /* ---------- النقاط والمكافآت ---------- */
  function dayPoints(dateStr) {
    var c = state.checklist[dateStr] || {}, s = 0;
    CHECKLIST.forEach(function (x) { if (c[x.key]) s += x.pts; });
    return s;
  }
  function rangePoints(from, to) {
    var s = 0, d = new Date(from.getTime());
    while (d <= to) { s += dayPoints(ymd(d)); d = addDays(d, 1); }
    return s;
  }
  function weekStart(now) {
    var d = new Date(now.getTime());
    d.setDate(d.getDate() - ((d.getDay() + 1) % 7)); // الأسبوع يبدأ السبت
    d.setHours(0, 0, 0, 0);
    return d;
  }
  function monthStart(now) { return new Date(now.getFullYear(), now.getMonth(), 1); }
  function streak() {
    var n = 0, d = new Date();
    d.setHours(0, 0, 0, 0);
    if (dayPoints(ymd(d)) < 50) d = addDays(d, -1);
    while (dayPoints(ymd(d)) >= 50) { n++; d = addDays(d, -1); }
    return n;
  }

  /* ---------- الراوتر ---------- */
  var SCREENS = {};
  var current = 'times';

  function route(name) {
    if (!SCREENS[name]) name = 'times';
    current = name;
    if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    var view = el('view');
    if (!view) return;
    var fn = SCREENS[current] || SCREENS.times;
    view.innerHTML = fn();
    document.querySelectorAll('.tab').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-screen') === current ||
        (current !== 'times' && current !== 'adhkar' && current !== 'tasbih' && current !== 'worship' &&
          b.getAttribute('data-screen') === 'more'));
    });
    updateChip();
  }

  function updateChip() {
    var chip = el('nextChip');
    if (!chip) return;
    var n = nextPrayer();
    if (!n.p.adhan) { chip.textContent = '…'; return; }
    var diff = n.p.adhan - new Date();
    if (diff < 0) diff = 0;
    chip.innerHTML = AR[n.p.key] + ' <b>' + hm(n.p.adhan) + '</b> · باقي ' + shortDur(diff);
  }

  /* ---------- التنبيهات ---------- */
  function notify(title, body) {
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body: body, icon: 'icons/icon-192.png', tag: title, dir: 'rtl', lang: 'ar' });
      }
    } catch (e) { }
  }

  function checkAlerts() {
    var now = new Date(), today = ymd(now), f = state.flags;
    var q = currentQiyam();
    if (now >= q.start && now < q.end && !f['qiyam:' + today]) {
      f['qiyam:' + today] = 1; save();
      notify('وقت القيام', 'دخل الثلث الأخير من الليل، قوموا لربكم.');
      if (current === 'qiyam') render();
    }
    var qa = state.settings.qiyamAlarm || {};
    if (qa.on) {
      var qw = currentQiyam();
      var nk = 'qiyamalarm:' + ymd(qw.end);
      var fireAt = qa.time ? atTime(ymd(now), qa.time) : qw.start;
      if (now.getTime() >= fireAt.getTime() && now.getTime() < fireAt.getTime() + 15 * 60000 && !f[nk]) {
        f[nk] = 1; save();
        notify('قيام الليل', 'وقت التنبيه اللي ضبطته لصلاة القيام (' + hm(fireAt) + '). قوم ولو بركعتين.');
      }
    }
    var pa = state.settings.prayerAlerts || {};
    if (pa.on) {
      var leadMs = Math.max(1, Number(pa.lead) || 5) * 60000;
      var tms = now.getTime();
      todayList(today).forEach(function (pr) {
        if (!pr.adhan) return;
        var t = pr.adhan.getTime();
        var kPre = 'palert-pre:' + today + ':' + pr.key;
        var kNow = 'palert-now:' + today + ':' + pr.key;
        if (tms >= t - leadMs && tms < t && !f[kPre]) {
          f[kPre] = 1; save();
          notify('قبل أذان ' + AR[pr.key], 'باقي ' + minWord(Math.max(1, Math.ceil((t - tms) / 60000))) + ' على أذان ' + AR[pr.key] + ' (' + hm(pr.adhan) + ').');
        }
        if (tms >= t && tms < t + 2 * 60000 && !f[kNow]) {
          f[kNow] = 1; save();
          notify('أذان ' + AR[pr.key], 'حان الآن وقت صلاة ' + AR[pr.key] + '.');
        }
      });
    }
    var ar = state.settings.adhkar || {};
    if (ar.on && ar.morning && ar.evening) {
      var nowMin = now.getHours() * 60 + now.getMinutes();
      var mt = atTime(today, ar.morning), et = atTime(today, ar.evening);
      var mM = mt.getHours() * 60 + mt.getMinutes();
      var eM = et.getHours() * 60 + et.getMinutes();
      if (nowMin >= mM && nowMin < mM + 180 && !f['adhkar-am:' + today]) {
        f['adhkar-am:' + today] = 1; save();
        notify('أذكار الصباح', 'وقت أذكار الصباح. افتح «عبادتي» واقرأها في 5 دقايق.');
      }
      if (nowMin >= eM && nowMin < eM + 180 && !f['adhkar-pm:' + today]) {
        f['adhkar-pm:' + today] = 1; save();
        notify('أذكار المساء', 'وقت أذكار المساء. افتح «عبادتي» واقرأها في 5 دقايق.');
      }
    }
    var z = state.zakat.nextDue;
    if (z) {
      var days = Math.ceil((fromYmd(z) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
      if (days <= 0 && !f['zakat:' + today]) {
        f['zakat:' + today] = 1; save();
        notify('تذكير الزكاة', 'ميعاد زكاة السنة وصل. افتح شاشة الزكاة واحسبها.');
      } else if (days === 7 && !f['zakat7:' + today]) {
        f['zakat7:' + today] = 1; save();
        notify('تذكير الزكاة', 'باقي أسبوع على ميعاد زكاة السنة.');
      }
    }
  }

  function schedulePrayerTimer() {
    var pa = state.settings.prayerAlerts || {};
    if (!pa.on) return;
    var now = Date.now(), leadMs = Math.max(1, Number(pa.lead) || 5) * 60000;
    var next = null;
    todayList(ymd(new Date())).forEach(function (pr) {
      if (!pr.adhan) return;
      [pr.adhan.getTime() - leadMs, pr.adhan.getTime()].forEach(function (t) {
        if (t > now && (!next || t < next)) next = t;
      });
    });
    if (next && next - now < 6 * 3600000) {
      setTimeout(function () { checkAlerts(); }, next - now + 500);
    }
  }

  function scheduleQiyamTimer() {
    var q = currentQiyam(), now = new Date();
    var wait = q.start - now;
    if (wait > 0 && wait < 6 * 3600000) {
      setTimeout(function () { checkAlerts(); }, wait + 1000);
    }
  }

  function askNotify() {
    if (!('Notification' in window)) { toast('المتصفح ده مش بيدعم الإشعارات'); return; }
    Notification.requestPermission().then(function (p) {
      state.settings.notify = (p === 'granted');
      save();
      toast(p === 'granted' ? 'تم تفعيل التنبيهات' : 'التنبيهات متقفلش من المتصفح');
      render();
    });
  }

  var ui = { adhkar: 'morning', tasbih: 'after', tasbihPrayer: 'Fajr' };

  var ICON_PATHS = {
    shield: 'M12 2 4 5v6c0 5 3.4 9.2 8 11 4.6-1.8 8-6 8-11V5l-8-3zm0 2.2 6 2.3V11c0 4-2.6 7.5-6 8.9C8.6 18.5 6 15 6 11V6.5l6-2.3z',
    moon: 'M12 3a9 9 0 1 0 9 9c0-.5-.04-1-.12-1.45A7 7 0 0 1 12 3z',
    trophy: 'M7 4h10v3a5 5 0 0 1-4 4.9V15h3v2H8v-2h3v-3.1A5 5 0 0 1 7 7V4zM4 5h3v2a3 3 0 0 1-3-3zm16 0a3 3 0 0 1-3 3V5h3zM8 19h8v2H8v-2z',
    heart: 'M12 21s-7.5-4.6-7.5-9.7A4.3 4.3 0 0 1 12 8.3a4.3 4.3 0 0 1 7.5 3c0 5.1-7.5 9.7-7.5 9.7z',
    chart: 'M4 19h16v2H4v-2zm2-6h3v5H6v-5zm5-6h3v11h-3V7zm5 4h3v7h-3v-7z',
    gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM4 12c0-.7.07-1.4.2-2l-2-1.6 2-3.5 2.4 1a8 8 0 0 1 1.7-1L8.6 2h4.8l.5 2.9a8 8 0 0 1 1.7 1l2.4-1 2 3.5-2 1.6c.13.6.2 1.3.2 2s-.07 1.4-.2 2l2 1.6-2 3.5-2.4-1a8 8 0 0 1-1.7 1l-.5 2.9H8.6l-.5-2.9a8 8 0 0 1-1.7-1l-2.4 1-2-3.5 2-1.6A8.4 8.4 0 0 1 4 12z'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="' +
      (ICON_PATHS[name] || ICON_PATHS.moon) + '"/></svg>';
  }

  /* ---------- شاشة المواقيت ---------- */
  SCREENS.times = function () {
    var now = new Date(), today = ymd(now);
    var d = dayTimes(today);
    var n = nextPrayer();
    var src = sourceOf(today);
    var rows = '';
    PRAYERS.forEach(function (k) {
      var ad = d[k] ? atTime(today, d[k]) : null;
      var iq = iqama(today, k);
      var cls = '';
      if (n.p.key === k && n.date === today) cls = 'next';
      else if (ad && ad < now) cls = 'past';
      rows += '<div class="prayer ' + cls + '">' +
        '<div class="name"><span class="dot"></span>' + AR[k] + '</div>' +
        '<div class="times"><div style="text-align:center">' +
        '<div class="adhan">' + fmt12(d[k]) + '</div>' +
        '<div class="iqama">إقامة ' + (iq ? hm(iq) : '—') + '</div>' +
        '</div></div></div>';
    });
    var cd = n.p.adhan ? n.p.adhan - now : 0;
    return '' +
      '<div class="card">' +
      '<div class="row between">' +
      '<div><div class="tiny muted">' + new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }) + '</div>' +
      '<div style="font-weight:800;font-size:15px">' + esc(d.hijri || city().name) + '</div></div>' +
      '<div class="badge ' + (src === 'api' ? '' : 'gold') + '">' + (src === 'api' ? 'من Aladhan' : 'حساب تقديري') + '</div>' +
      '</div>' +
      '<div class="countdown"><span class="lbl">باقي</span><span class="big" id="cd">' + durText(cd) + '</span></div>' +
      '<div class="center small muted">على ' + AR[n.p.key] + ' · أذان ' + (n.p.adhan ? hm(n.p.adhan) : '—') + ' · إقامة ' + (n.p.iqama ? hm(n.p.iqama) : '—') + '</div>' +
      '</div>' +
      '<div class="card tight">' + rows +
      '<div class="sunrise">الشروق ' + fmt12(d.Sunrise) + '</div>' +
      '</div>' +
      '<div class="row between" style="margin-top:4px">' +
      '<div class="note-box" style="flex:1">' + (src === 'api'
        ? 'المواقيت من Aladhan (طريقة الهيئة المصرية العامة للمساحة) لمدينة ' + esc(city().name) + '، محفوظة على جهازك للشهر كله.'
        : 'مفيش نت، فالمواقيت محسوبة على الجهاز تقريبًا. افتح النت مرة والشهر كله هيتحدث.') +
      '<br>فروق الإقامة: ' + PRAYERS.map(function (k) { return AR[k] + ' +' + state.settings.offsets[k]; }).join(' · ') +
      '</div></div>' +
      '<div class="row mt12" style="gap:8px">' +
      '<button class="btn btn-sm" onclick="IB.refresh()">تحديث المواقيت</button>' +
      '<button class="btn btn-sm" onclick="IB.go(\'settings\')">تعديل الإقامة</button>' +
      '</div>';
  };

  /* ---------- شاشة الأذكار ---------- */
  var ADH_TABS = [['morning', 'الصباح'], ['evening', 'المساء'], ['sleep', 'النوم'], ['waking', 'الاستيقاظ']];

  SCREENS.adhkar = function () {
    var today = ymd(new Date());
    var sec = ui.adhkar;
    var items = (DATA.adhkar && DATA.adhkar[sec]) || [];
    var prog = (state.adhkar[today] = state.adhkar[today] || {});
    var done = prog[sec] = prog[sec] || {};
    var total = items.length;
    var cnt = items.filter(function (it) { return done[it.n]; }).length;
    var pct = total ? Math.round(cnt * 100 / total) : 0;

    var segs = ADH_TABS.map(function (t) {
      return '<button class="' + (sec === t[0] ? 'active' : '') + '" onclick="IB.adhTab(\'' + t[0] + '\')">' + t[1] + '</button>';
    }).join('');

    var body = items.map(function (it) {
      var c = done[it.n] || 0;
      var full = c >= it.count;
      var btn = it.count > 1
        ? '<button class="cnt ' + (full ? 'done' : '') + '" onclick="IB.adhTap(' + it.n + ')">' + (full ? '✓ تم' : c + ' / ' + it.count) + '</button>'
        : '<button class="cnt ' + (full ? 'done' : '') + '" onclick="IB.adhTap(' + it.n + ')">' + (full ? '✓ تم' : 'تم') + '</button>';
      return '<div class="dhikr">' +
        '<div class="body">' + esc(it.text) + '</div>' +
        (it.note ? '<div class="note">' + (sec === 'evening' ? '' : 'وفي المساء: ') + esc(it.note.replace(/^وإذا أمسى قال:|^وإذا أمسي قال ذلك أيضا:/, '').trim()) + '</div>' : '') +
        '<div class="foot">' + btn +
        (it.ref ? '<details class="ref"><summary>التخريج</summary><p>' + esc(it.ref) + '</p></details>' : '<span class="tiny muted">حصن المسلم</span>') +
        '</div></div>';
    }).join('');

    return '' +
      '<div class="card">' +
      '<div class="row between" style="margin-bottom:10px">' +
      '<div><div style="font-weight:800">أذكار ' + (ADH_TABS.filter(function (t) { return t[0] === sec; })[0] || ['', ''])[1] + '</div>' +
      '<div class="tiny muted">حصن المسلم · اضغط "تم" بعد كل ذكر</div></div>' +
      '<div class="badge">' + cnt + ' / ' + total + '</div></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '</div>' +
      '<div class="seg" style="margin-bottom:12px">' + segs + '</div>' +
      '<div class="card">' + (body || '<div class="muted center">مفيش أذكار</div>') + '</div>' +
      '<div class="note-box">النصوص والتخريج من كتاب «حصن المسلم» للشيخ سعيد بن علي بن وهف القحطاني. راجع التخريج لو حبيت تتحقق.</div>';
  };

  /* ---------- شاشة السبحة ---------- */
  SCREENS.tasbih = function () {
    var today = ymd(new Date());
    var mode = ui.tasbih;
    var key = mode === 'after' ? ui.tasbihPrayer : 'free';
    var conf = mode === 'after' ? state.tasbih.after[ui.tasbihPrayer] : state.tasbih.free;
    var counts = state.counts[today] = state.counts[today] || {};
    var n = counts[key] || 0;
    var target = Number(conf.target) || 33;
    var pct = Math.min(100, Math.round(n * 100 / target));
    var done = n >= target;

    var segs = '<button class="' + (mode === 'after' ? 'active' : '') + '" onclick="IB.tasMode(\'after\')">بعد كل صلاة</button>' +
      '<button class="' + (mode === 'free' ? 'active' : '') + '" onclick="IB.tasMode(\'free\')">سبحة حرة</button>';

    var prayPicker = mode === 'after' ? '<div class="seg" style="margin-top:10px">' +
      PRAYERS.map(function (k) {
        return '<button class="' + (ui.tasbihPrayer === k ? 'active' : '') + '" onclick="IB.tasPrayer(\'' + k + '\')">' + AR[k] + '</button>';
      }).join('') + '</div>' : '';

    var doneToday = mode === 'after' ? PRAYERS.filter(function (k) {
      var c = counts[k] || 0, t = Number(state.tasbih.after[k].target) || 33;
      return c >= t;
    }).length : 0;

    return '' +
      '<div class="card">' +
      '<div class="seg">' + segs + '</div>' + prayPicker +
      '</div>' +
      '<div class="card">' +
      '<div class="tasbih-wrap">' +
      '<div class="tasbih-dhikr">' + esc(conf.dhikr) + '</div>' +
      '<button class="tapbtn ' + (done ? 'full' : '') + '" onclick="IB.tasTap()" aria-label="عدّ">' +
      '<span class="num">' + n + '</span><span class="of">من ' + target + '</span></button>' +
      '<div class="bar" style="width:100%"><i style="width:' + pct + '%"></i></div>' +
      '<div class="row" style="gap:8px">' +
      '<button class="btn btn-sm" onclick="IB.tasReset()">تصفير</button>' +
      '<button class="btn btn-sm btn-ghost" onclick="IB.tasEdit()">تعديل الذكر والعدد</button>' +
      '</div>' +
      (mode === 'after' ? '<div class="tiny muted">خلصت ' + doneToday + ' من 5 صلوات النهاردة</div>' : '') +
      '</div></div>' +
      '<div class="note-box">أعداد الأذكار بعد الصلاة (33 / 33 / 34) من السنة، وتقدر تعدّل الذكر والعدد لأي صلاة من زرار «تعديل». العداد بيتحفظ لوحده لكل يوم.</div>';
  };

  /* ---------- شاشة عباداتي ---------- */
  SCREENS.worship = function () {
    var today = ymd(new Date());
    var c = state.checklist[today] = state.checklist[today] || {};
    var pts = dayPoints(today);
    var pct = Math.round(pts * 100 / MAXPTS);
    var groups = [];
    CHECKLIST.forEach(function (x) {
      var g = groups.filter(function (y) { return y.name === x.group; })[0];
      if (!g) { g = { name: x.group, items: [] }; groups.push(g); }
      g.items.push(x);
    });
    var body = groups.map(function (g) {
      return '<div class="section-title">' + g.name + '</div><div class="card tight">' +
        g.items.map(function (x) {
          return '<div class="check-row ' + (c[x.key] ? 'on' : '') + '" onclick="IB.toggleCheck(\'' + x.key + '\')">' +
            '<span class="box">✓</span><span class="label">' + x.label + '</span>' +
            '<span class="pts">' + x.pts + '</span></div>';
        }).join('') + '</div>';
    }).join('');

    var now2 = new Date();
    var wPts = rangePoints(weekStart(now2), now2);
    var mPts = rangePoints(monthStart(now2), now2);

    return '' +
      '<div class="score-strip">' +
      '<div class="score-cell"><span class="sl">النهاردة</span><b class="sv">' + pts + '</b><span class="su">نقطة</span></div>' +
      '<div class="score-cell"><span class="sl">الأسبوع</span><b class="sv">' + wPts + '</b><span class="su">نقطة</span></div>' +
      '<div class="score-cell"><span class="sl">الشهر</span><b class="sv">' + mPts + '</b><span class="su">نقطة</span></div>' +
      '</div>' +
      '<div class="card">' +
      '<div class="row between">' +
      '<div class="ring" style="--p:' + pct + '"><span>' + pts + '</span></div>' +
      '<div style="flex:1">' +
      '<div style="font-weight:800">نقاط النهاردة</div>' +
      '<div class="small muted">من أصل ' + MAXPTS + ' نقطة</div>' +
      '<div class="row mt8" style="gap:6px"><span class="badge">' + streak() + ' يوم متتالي</span></div>' +
      '</div></div></div>' + body +
      '<div class="note-box">كل عبادة بتاخد نقط، والنقط بتتحول لمكافأة أسبوعية وشهرية في شاشة «المكافآت».</div>';
  };

  /* ---------- شاشة المكافآت ---------- */
  SCREENS.rewards = function () {
    var now = new Date();
    var wS = weekStart(now), mS = monthStart(now);
    var wP = rangePoints(wS, now), mP = rangePoints(mS, now);
    var wGoal = Number(state.settings.goals.week) || 500;
    var mGoal = Number(state.settings.goals.month) || 2000;
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var d = addDays(now, -i);
      days.push({ d: d, p: dayPoints(ymd(d)) });
    }
    var maxP = Math.max.apply(null, days.map(function (x) { return x.p; }).concat([50]));
    var chart = days.map(function (x) {
      return '<div class="col"><i style="height:' + Math.round(x.p * 100 / maxP) + '%"></i>' +
        '<em>' + ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'][x.d.getDay()] + '</em></div>';
    }).join('');
    var wkKey = 'w:' + ymd(wS), moKey = 'm:' + ymd(mS);
    var wkClaimed = !!state.flags[wkKey], moClaimed = !!state.flags[moKey];

    return '' +
      '<div class="card">' +
      '<div class="row between"><div><div style="font-weight:800;font-size:17px">' + wP + ' نقطة</div><div class="tiny muted">الأسبوع ده</div></div>' +
      '<div class="badge ' + (wP >= wGoal ? '' : 'gold') + '">' + Math.min(100, Math.round(wP * 100 / wGoal)) + '% من ' + wGoal + '</div></div>' +
      '<div class="bar mt8"><i style="width:' + Math.min(100, Math.round(wP * 100 / wGoal)) + '%"></i></div>' +
      '<div class="hr"></div>' +
      '<div class="row between"><div><div style="font-weight:800;font-size:17px">' + mP + ' نقطة</div><div class="tiny muted">الشهر ده</div></div>' +
      '<div class="badge ' + (mP >= mGoal ? '' : 'gold') + '">' + Math.min(100, Math.round(mP * 100 / mGoal)) + '% من ' + mGoal + '</div></div>' +
      '<div class="bar mt8"><i style="width:' + Math.min(100, Math.round(mP * 100 / mGoal)) + '%"></i></div>' +
      '</div>' +
      '<div class="card"><div class="section-title" style="margin-top:0">آخر 7 أيام</div><div class="chart">' + chart + '</div></div>' +
      '<div class="card">' +
      '<div class="section-title" style="margin-top:0">مكافأتك</div>' +
      '<div class="item"><div class="grow"><div style="font-weight:700">مكافأة الأسبوع</div>' +
      '<div class="small muted">' + esc(state.settings.rewardWeekly || 'اكتب مكافأتك من الإعدادات') + '</div></div>' +
      (wP >= wGoal
        ? '<button class="btn btn-sm ' + (wkClaimed ? 'btn-ghost' : 'btn-primary') + '" onclick="IB.claim(\'w\')">' + (wkClaimed ? 'استلمتها ✓' : 'استلمتها') + '</button>'
        : '<span class="tiny muted">' + (wGoal - wP) + ' نقطة فاضلة</span>') + '</div>' +
      '<div class="item"><div class="grow"><div style="font-weight:700">مكافأة الشهر</div>' +
      '<div class="small muted">' + esc(state.settings.rewardMonthly || 'اكتب مكافأتك من الإعدادات') + '</div></div>' +
      (mP >= mGoal
        ? '<button class="btn btn-sm ' + (moClaimed ? 'btn-ghost' : 'btn-primary') + '" onclick="IB.claim(\'m\')">' + (moClaimed ? 'استلمتها ✓' : 'استلمتها') + '</button>'
        : '<span class="tiny muted">' + (mGoal - mP) + ' نقطة فاضلة</span>') + '</div>' +
      '</div>' +
      '<div class="note-box">النقط بتتحسب من علامات «عباداتي». مش شرط تكمل كل حاجة، بس كل ما تكمل أكتر كل ما تقرب من مكافأتك.</div>';
  };

  /* ---------- شاشة المزيد ---------- */
  SCREENS.more = function () {
    var tiles = [
      ['ruqyah', 'shield', 'الرقية الشرعية', 'قراءة، رقية على الماء، وسماع'],
      ['qiyam', 'moon', 'صلاة القيام', 'وقت القيام وفضل قيام الليل'],
      ['rewards', 'trophy', 'المكافآت', 'نقط الأسبوع والشهر ومكافأتك'],
      ['charity', 'heart', 'الصدقات', 'صدقة يومية وشهرية ومواضع الأجر'],
      ['zakat', 'chart', 'الزكاة', 'حاسبة الزكاة وتذكير سنوي'],
      ['settings', 'gear', 'الإعدادات', 'الإقامة، المدينة، التنبيهات، نسخة احتياطية']
    ];
    var now = new Date(), q = currentQiyam();
    var qState = (now >= q.start && now < q.end) ? '<div class="card" style="background:var(--green-soft);border-color:var(--green)"><b>دلوقتي وقت القيام</b> — الثلث الأخير من الليل. <span class="small">افتح الشاشة واسمع الدرس.</span></div>' : '';
    return qState + '<div class="tiles">' + tiles.map(function (t) {
      return '<div class="tile" onclick="IB.go(\'' + t[0] + '\')"><span class="ico">' + icon(t[1]) + '</span>' +
        '<span class="t">' + t[2] + '</span><span class="d">' + t[3] + '</span></div>';
    }).join('') + '</div>';
  };

  /* ---------- شاشة الرقية ---------- */
  SCREENS.ruqyah = function () {
    var items = DATA.ruqyah || [];
    var list = items.map(function (it, i) {
      return '<div class="dhikr"><div class="row between"><b>' + esc(it.title) + '</b>' +
        '<span class="badge">' + (it.count > 1 ? it.count + ' مرات' : 'مرة') + '</span></div>' +
        '<div class="body mt8">' + esc(it.text) + '</div>' +
        '<div class="tiny muted mt8">' + esc(it.ref) + '</div></div>';
    }).join('');

    return '' +
      '<div class="card">' +
      '<div style="font-weight:800;font-size:17px">الرقية الشرعية</div>' +
      '<div class="small muted mt8">اقرأها على نفسك أو على ماء. مش طويلة، خمس دقايق وتخلص.</div>' +
      '<div class="hr"></div>' +
      '<div style="font-weight:700">الرقية على ماء</div>' +
      '<ol class="small" style="padding-inline-start:20px;line-height:2">' +
      '<li>هات كوب أو زجاجة ماء نضيف.</li>' +
      '<li>اقرأ الفاتحة وآية الكرسي وآخر آيتين من البقرة والإخلاص والفلق والناس (٣ مرات).</li>' +
      '<li>انفث نفَسًا خفيفًا في الماء بعد كل مرة.</li>' +
      '<li>اشرب منه وامسح على وجهك ويديك، واغتسل بالباقي لو تقدر.</li>' +
      '<li>كررها كل يوم مرة أو مرتين، ومعها أذكار الصباح والمساء.</li>' +
      '</ol>' +
      '<div class="note-box mt8">الرقية سبب، والشفاء من الله. لو في مرض أو أعراض مستمرة، راجع دكتور مع الرقية.</div>' +
      '</div>' +
      '<div class="card">' +
      '<div style="font-weight:700">سماع الرقية</div>' +
      '<div class="small muted mt8">الصوت بيتشغل من مصدر خارجي (موقع قرآن تي في) وبيتفتح في المتصفح. التطبيق مش شايل ملفات صوت جواه.</div>' +
      '<a class="btn btn-primary btn-block mt12" href="' + esc(state.settings.ruqyahSource) + '" target="_blank" rel="noopener">افتح الرقية المسموعة ↗</a>' +
      '<div class="audio-src">المصدر: ' + esc(state.settings.ruqyahSource) + '</div>' +
      '</div>' +
      '<div class="section-title">الرقية مكتوبة</div>' +
      '<div class="card">' + list + '</div>';
  };

  /* ---------- شاشة القيام ---------- */
  SCREENS.qiyam = function () {
    var now = new Date(), q = currentQiyam();
    var inside = now >= q.start && now < q.end;
    var verses = (DATA.qiyamVerses || []).map(function (v) {
      return '<div class="verse">' + esc(v.text) + '<span class="src">' + esc(v.ref) + '</span></div>';
    }).join('');
    var hadith = (DATA.qiyamHadith || []).map(function (h) {
      return '<div class="verse" style="background:var(--gold-soft)">' + esc(h.text) +
        '<span class="src">' + esc(h.ref) + '</span></div>';
    }).join('');

    return '' +
      '<div class="qiyam-hero">' +
      '<div class="big">' + (inside ? 'دلوقتي وقت القيام' : 'وقت القيام') + '</div>' +
      '<div class="muted mt8">الثلث الأخير من الليل: من ' + hm(q.start) + ' لحد الفجر ' + hm(q.end) + '</div>' +
      '<div class="muted small mt8">' + (inside
        ? 'الوقت فاضل ' + durText(q.end - now) + ' قبل الفجر. قوم ولو بركعتين.'
        : 'باقي ' + durText(q.start - now) + ' على بداية الوقت.') + '</div>' +
      '</div>' +
      '<div class="card">' +
      '<div style="font-weight:700">درس صوتي في فضل القيام</div>' +
      '<div class="small muted mt8">الصوت بيتشغل من مصدر خارجي (' + esc(state.settings.qiyamSourceName) + ') — التطبيق مش شايل الملف جواه، ولو الرابط وقف تقدر تغيّره من الإعدادات.</div>' +
      '<audio class="player" id="qiyamAudio" controls preload="none" src="' + esc(state.settings.qiyamAudio) + '"></audio>' +
      '<div class="row mt12" style="gap:8px">' +
      '<a class="btn btn-sm" href="' + esc(state.settings.qiyamSource) + '" target="_blank" rel="noopener">صفحة المصدر ↗</a>' +
      '<a class="btn btn-sm btn-ghost" href="https://baheth.ieasybooks.com/media/71108" target="_blank" rel="noopener">درس ابن باز: فضل قيام الليل ↗</a>' +
      '</div>' +
      '<div class="audio-src">المصدر: ' + esc(state.settings.qiyamSource) + '</div>' +
      '</div>' +
      '<div class="card"><div class="section-title" style="margin-top:0">فضل قيام الليل</div>' + verses + hadith + '</div>' +
      (function () {
        var qa2 = state.settings.qiyamAlarm || {};
        if (!qa2.on || !qa2.time) return '';
        var custom = atTime(ymd(now), qa2.time);
        if (Math.abs(custom - q.start) < 120000) return '';
        return '<div class="note-box">تنبيهك اليومي مضبوط على ' + hm(custom) + '، والثلث الأخير بيبدأ ' + hm(q.start) + '. الاتنين مستقلين: الشاشة بتعرض حساب الوقت، والتنبيه بيرن على اللي إنت حددته.</div>';
      })() +
      '<div class="note-box">حساب بداية الثلث الأخير من المغرب للفجر. لو بتتبع قولًا فقهيًا مختلف في تحديد الثلث، خد بالك من الفرق (دقايق).</div>';
  };

  /* ---------- شاشة الصدقات ---------- */
  var CHAR_CATS = ['مسكين / محتاج', 'يتيم', 'إفطار صائم', 'قريب', 'صدقة جارية (ماء/مصحف/علم)', 'دين غارم', 'عام'];

  function charSum(filter) {
    return state.charity.filter(filter).reduce(function (s, x) { return s + (Number(x.amount) || 0); }, 0);
  }

  SCREENS.charity = function () {
    var now = new Date(), today = ymd(now), mS = monthStart(now);
    var todaySum = charSum(function (x) { return x.date === today; });
    var monthSum = charSum(function (x) { return fromYmd(x.date) >= mS; });
    var allSum = charSum(function () { return true; });

    var list = state.charity.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 20).map(function (x) {
      return '<div class="item"><div class="grow"><div style="font-weight:700">' + esc(x.cat || 'صدقة') +
        ' <span class="badge" style="font-size:11px">' + (x.kind === 'monthly' ? 'شهرية' : x.kind === 'daily' ? 'يومية' : 'صدقة') + '</span></div>' +
        '<div class="tiny muted">' + esc(x.date) + (x.note ? ' · ' + esc(x.note) : '') + '</div></div>' +
        '<div class="amt">' + money(x.amount) + '</div>' +
        '<button class="del" onclick="IB.charDel(\'' + x.id + '\')" aria-label="حذف">×</button></div>';
    }).join('');

    var verses = (DATA.charityVerses || []).map(function (v) {
      return '<div class="verse">' + esc(v.text) + '<span class="src">' + esc(v.ref) + '</span></div>';
    }).join('');

    var guide = (DATA.charityGuide || []).map(function (g) {
      return '<div class="item"><div class="grow"><div style="font-weight:700">' + esc(g.title) + '</div>' +
        '<div class="small mt8">' + esc(g.body) + '</div>' +
        '<div class="tiny muted mt8">' + esc(g.ref) + '</div></div></div>';
    }).join('');

    return '' +
      '<div class="card">' +
      '<div class="row between"><div><div class="tiny muted">صدقة النهاردة</div><div style="font-weight:800;font-size:20px">' + money(todaySum) + '</div></div>' +
      '<div style="text-align:left"><div class="tiny muted">الشهر</div><div style="font-weight:800">' + money(monthSum) + '</div></div>' +
      '<div style="text-align:left"><div class="tiny muted">الإجمالي</div><div style="font-weight:800">' + money(allSum) + '</div></div></div>' +
      '</div>' +
      '<div class="card">' +
      '<div class="section-title" style="margin-top:0">سجّل صدقة</div>' +
      '<div class="grid2">' +
      '<label class="field"><span>المبلغ (جنيه)</span><input type="number" id="cAmt" inputmode="decimal" placeholder="50"></label>' +
      '<label class="field"><span>النوع</span><select id="cKind"><option value="daily">يومية</option><option value="monthly">شهرية</option><option value="one">مرة واحدة</option></select></label>' +
      '</div>' +
      '<label class="field"><span>فين؟</span><select id="cCat">' + CHAR_CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>ملاحظة (اختياري)</span><input type="text" id="cNote" placeholder="مثلًا: لأسرة في العجمي"></label>' +
      '<button class="btn btn-primary btn-block" onclick="IB.charAdd()">أضف الصدقة</button>' +
      '</div>' +
      '<div class="section-title">آخر الصدقات</div>' +
      '<div class="card">' + (list || '<div class="muted center small">لسه مفيش صدقات مسجلة</div>') + '</div>' +
      '<div class="section-title">فين تدي أفضل أجر؟</div>' +
      '<div class="card">' + guide + '</div>' +
      '<div class="section-title">آيات في الصدقة</div>' +
      '<div class="card">' + verses + '</div>';
  };

  /* ---------- شاشة الزكاة ---------- */
  function zkCalc() {
    var z = state.zakat;
    var n = function (v) { return Number(v) || 0; };
    var assets = n(z.cash) + n(z.gold) * n(z.goldPrice) + n(z.silver) * n(z.silverPrice) +
      n(z.stocks) + n(z.business) + n(z.debtsForMe);
    var net = assets - n(z.debtsOnMe);
    var nisab = z.basis === 'silver' ? 595 * n(z.silverPrice) : 85 * n(z.goldPrice);
    return {
      assets: assets, net: net, nisab: nisab,
      due: nisab > 0 && net >= nisab,
      amount: Math.max(0, net) * 0.025
    };
  }

  SCREENS.zakat = function () {
    var z = state.zakat, r = zkCalc();
    var days = z.nextDue ? Math.ceil((fromYmd(z.nextDue) - new Date(new Date().toDateString())) / 864e5) : null;
    var f = function (k, label, ph) {
      return '<label class="field"><span>' + label + '</span>' +
        '<input type="number" inputmode="decimal" value="' + (Number(z[k]) || '') + '" placeholder="' + (ph || '0') +
        '" onchange="IB.zk(\'' + k + '\',this.value)"></label>';
    };
    return '' +
      (days !== null && days <= 30 ? '<div class="card" style="background:var(--gold-soft);border-color:var(--gold)">' +
        (days <= 0 ? 'ميعاد الزكاة وصل — احسبها وأخرجها.' : 'باقي ' + dayWord(days) + ' على ميعاد الزكاة السنوي.') + '</div>' : '') +
      '<div class="card">' +
      '<div class="section-title" style="margin-top:0">فلوسك</div>' +
      f('cash', 'نقد وأرصدة بنكية') +
      '<div class="grid2">' + f('gold', 'ذهب (جرام)') + f('goldPrice', 'سعر جرام الذهب النهاردة') + '</div>' +
      '<div class="grid2">' + f('silver', 'فضة (جرام)') + f('silverPrice', 'سعر جرام الفضة') + '</div>' +
      '<div class="grid2">' + f('stocks', 'أسهم وصناديق') + f('business', 'بضاعة / أصول تجارية') + '</div>' +
      '<div class="grid2">' + f('debtsForMe', 'فلوس ليك عند الناس') + f('debtsOnMe', 'ديون عليك') + '</div>' +
      '<label class="field"><span>النصاب على أساس</span><select onchange="IB.zk(\'basis\',this.value)">' +
      '<option value="gold"' + (z.basis === 'gold' ? ' selected' : '') + '>الذهب (85 جرام)</option>' +
      '<option value="silver"' + (z.basis === 'silver' ? ' selected' : '') + '>الفضة (595 جرام)</option>' +
      '</select></label>' +
      '</div>' +
      '<div class="card">' +
      '<div class="kv"><span>إجمالي المال الزكوي</span><b>' + money(r.net) + '</b></div>' +
      '<div class="kv"><span>النصاب</span><b>' + money(r.nisab) + '</b></div>' +
      '<div class="hr"></div>' +
      '<div class="kv" style="font-size:17px"><span><b>' + (r.due ? 'الزكاة الواجبة (2.5%)' : 'مفيش زكاة واجبة') + '</b></span>' +
      '<b style="color:var(--green)">' + (r.due ? money(r.amount) : '—') + '</b></div>' +
      (r.due ? '' : '<div class="note-box mt8">' + (r.nisab <= 0 ? 'اكتب سعر جرام الذهب (أو الفضة) الأول عشان نحسب النصاب.' : 'مالك أقل من النصاب، فمفيش زكاة. لو عندك مال بقي عليه الحول ومعدّى النصاب، الزكاة واجبة.') + '</div>') +
      '</div>' +
      '<div class="card">' +
      '<div class="section-title" style="margin-top:0">تذكير الزكاة السنوي</div>' +
      '<label class="field"><span>ميعاد إخراج الزكاة</span><input type="date" value="' + esc(z.nextDue || '') + '" onchange="IB.zk(\'nextDue\',this.value)"></label>' +
      '<div class="row between"><span class="small muted">' + (days === null ? 'حدد الميعاد وهنفكرك كل سنة.' : days <= 0 ? 'الميعاد فات، حدّده للسنة الجديدة.' : 'باقي ' + dayWord(days)) + '</span>' +
      '<button class="btn btn-sm" onclick="IB.zkPaid()">أخرجتها النهاردة</button></div>' +
      '</div>' +
      '<div class="note-box">الحاسبة دي تقديرية: بتجمع النقد والذهب والفضة والأسهم والبضاعة، وتخصم الديون، وتطلع 2.5% لو المال عدّى النصاب. راجع أهل العلم في الحالات الخاصة (أرض، شقق للإيجار، ديون مشكوك في تحصيلها).</div>';
  };

  /* ---------- شاشة الإعدادات ---------- */
  var METHODS = [[5, 'الهيئة المصرية العامة للمساحة'], [4, 'أم القرى (مكة)'], [3, 'رابطة العالم الإسلامي'],
    [2, 'ISNA (أمريكا)'], [8, 'دول الخليج'], [1, 'جامعة العلوم الإسلامية (كراتشي)']];

  SCREENS.settings = function () {
    var s = state.settings;
    return '' +
      '<div class="card">' +
      '<div class="section-title" style="margin-top:0">المدينة والمواقيت</div>' +
      '<label class="field"><span>المدينة</span><select onchange="IB.setCity(this.value)">' +
      CITIES.map(function (c) { return '<option value="' + c.id + '"' + (s.cityId === c.id ? ' selected' : '') + '>' + c.name + '</option>'; }).join('') +
      '</select></label>' +
      '<label class="field"><span>طريقة الحساب</span><select onchange="IB.setMethod(this.value)">' +
      METHODS.map(function (m) { return '<option value="' + m[0] + '"' + (Number(s.method) === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') +
      '</select></label>' +
      '<div class="section-title">فرق الإقامة بعد الأذان (دقايق)</div>' +
      '<div class="grid3">' + PRAYERS.map(function (k) {
        return '<label class="field"><span>' + AR[k] + '</span><input type="number" inputmode="numeric" value="' + (s.offsets[k] || 0) + '" onchange="IB.setOffset(\'' + k + '\',this.value)"></label>';
      }).join('') + '</div>' +
      '</div>' +
      '<div class="card">' +
      '<div class="section-title" style="margin-top:0">الشكل</div>' +
      '<div class="theme-seg">' +
      [['auto', 'زي التليفون'], ['light', 'فاتح'], ['dark', 'غامق']].map(function (t) {
        return '<button class="' + ((s.theme || 'auto') === t[0] ? 'active' : '') + '" onclick="IB.setTheme(\'' + t[0] + '\')">' + t[1] + '</button>';
      }).join('') +
      '</div>' +
      '<div class="hr"></div>' +
      '<div class="section-title">التنبيهات</div>' +
      '<div class="switch"><div><div style="font-weight:700">تنبيه وقت القيام والزكاة</div><div class="tiny muted">بيشتغل والتطبيق مفتوح أو في الخلفية القريبة.</div></div>' +
      '<button class="btn btn-sm ' + (s.notify ? 'btn-primary' : '') + '" onclick="IB.askNotify()">' + (s.notify ? 'مفعّل ✓' : 'فعّل') + '</button></div>' +
      '<div class="switch"><div><div style="font-weight:700">تنبيه الصلوات (قبل الأذان وبعده)</div><div class="tiny muted">إشعار قبل الأذان بدقايق، وإشعار وقت الأذان.</div></div>' +
      '<button class="btn btn-sm ' + (s.prayerAlerts.on ? 'btn-primary' : '') + '" onclick="IB.togglePrayerAlerts()">' + (s.prayerAlerts.on ? 'مفعّل ✓' : 'فعّل') + '</button></div>' +
      (s.prayerAlerts.on ? '<label class="field mt8"><span>الإشعار الأول قبل الأذان بـ (دقايق)</span>' +
        '<input type="number" inputmode="numeric" min="1" max="60" value="' + (Number(s.prayerAlerts.lead) || 5) + '" onchange="IB.setLead(this.value)"></label>' : '') +
      '<div class="switch"><div><div style="font-weight:700">تنبيه القيام اليومي</div><div class="tiny muted">الافتراضي: بداية الثلث الأخير (' + hm(currentQiyam().start) + ').</div></div>' +
      '<button class="btn btn-sm ' + (s.qiyamAlarm.on ? 'btn-primary' : '') + '" onclick="IB.toggleQiyamAlarm()">' + (s.qiyamAlarm.on ? 'مفعّل ✓' : 'فعّل') + '</button></div>' +
      (s.qiyamAlarm.on ? '<div class="row mt8" style="gap:8px;align-items:flex-end">' +
        '<label class="field" style="flex:1;margin:0"><span>ميعاد التنبيه</span>' +
        '<input type="time" value="' + esc(s.qiyamAlarm.time || hm24(currentQiyam().start)) + '" onchange="IB.setQiyamTime(this.value)"></label>' +
        '<button class="btn btn-sm" onclick="IB.resetQiyamTime()">وقت الثلث الأخير</button>' +
        '</div>' : '') +
      '<div class="switch"><div><div style="font-weight:700">تنبيه أذكار الصباح والمساء</div><div class="tiny muted">تحدد المواعيد بنفسك.</div></div>' +
      '<button class="btn btn-sm ' + (s.adhkar.on ? 'btn-primary' : '') + '" onclick="IB.toggleAdhkar()">' + (s.adhkar.on ? 'مفعّل ✓' : 'فعّل') + '</button></div>' +
      '<div class="note-box mt8">التنبيهات دي محلية: بترن والتطبيق مفتوح أو في الخلفية القريبة. التطبيق المقفول مش بيرن على iOS — ده حد النظام، ومفيش ادعاء غير كده.</div>' +
      (s.adhkar.on ? '<div class="grid2 mt8">' +
        '<label class="field"><span>أذكار الصباح</span><input type="time" value="' + esc(s.adhkar.morning) + '" onchange="IB.setAdhkarTime(\'morning\',this.value)"></label>' +
        '<label class="field"><span>أذكار المساء</span><input type="time" value="' + esc(s.adhkar.evening) + '" onchange="IB.setAdhkarTime(\'evening\',this.value)"></label>' +
        '</div>' : '') +
      '</div>' +
      '<div class="card">' +
      '<div class="section-title" style="margin-top:0">الصوت (من مصدر خارجي)</div>' +
      '<label class="field"><span>رابط ملف درس القيام (mp3)</span><input type="url" value="' + esc(s.qiyamAudio) + '" onchange="IB.set(\'qiyamAudio\',this.value)"></label>' +
      '<label class="field"><span>صفحة المصدر</span><input type="url" value="' + esc(s.qiyamSource) + '" onchange="IB.set(\'qiyamSource\',this.value)"></label>' +
      '<label class="field"><span>اسم المصدر</span><input type="text" value="' + esc(s.qiyamSourceName) + '" onchange="IB.set(\'qiyamSourceName\',this.value)"></label>' +
      '<label class="field"><span>رابط الرقية المسموعة</span><input type="url" value="' + esc(s.ruqyahSource) + '" onchange="IB.set(\'ruqyahSource\',this.value)"></label>' +
      '<div class="note-box">التطبيق مش بيحتفظ بأي ملف صوت جواه. لو الرابط وقف، حطّ رابط تاني من مصدر رسمي أو من عندك.</div>' +
      '</div>' +
      '<div class="card">' +
      '<div class="section-title" style="margin-top:0">مكافأتك وأهدافك</div>' +
      '<label class="field"><span>مكافأة الأسبوع</span><input type="text" value="' + esc(s.rewardWeekly) + '" placeholder="مثلًا: عشاء بره الجمعة" onchange="IB.set(\'rewardWeekly\',this.value)"></label>' +
      '<label class="field"><span>مكافأة الشهر</span><input type="text" value="' + esc(s.rewardMonthly) + '" placeholder="مثلًا: يوم مخصص لي" onchange="IB.set(\'rewardMonthly\',this.value)"></label>' +
      '<div class="grid2">' +
      '<label class="field"><span>هدف الأسبوع (نقط)</span><input type="number" value="' + s.goals.week + '" onchange="IB.setGoal(\'week\',this.value)"></label>' +
      '<label class="field"><span>هدف الشهر (نقط)</span><input type="number" value="' + s.goals.month + '" onchange="IB.setGoal(\'month\',this.value)"></label>' +
      '</div></div>' +
      '<div class="card">' +
      '<div class="section-title" style="margin-top:0">بياناتك</div>' +
      '<div class="small muted">كل حاجة متخزنة على تليفونك بس (مفيش سيرفر). اعمل نسخة احتياطية من وقت للتاني.</div>' +
      '<div class="row mt12" style="gap:8px;flex-wrap:wrap">' +
      '<button class="btn btn-sm" onclick="IB.exportData()">تصدير نسخة</button>' +
      '<label class="btn btn-sm" style="cursor:pointer">استيراد نسخة<input type="file" accept="application/json,.json" style="display:none" onchange="IB.importData(this)"></label>' +
      '<button class="btn btn-sm btn-danger" onclick="IB.resetAll()">مسح كل البيانات</button>' +
      '</div></div>' +
      '<div class="note-box">عبادتي · نسخة 1.1 — تطبيق ويب بيشتغل أوفلاين. المواقيت من Aladhan ومحفوظة للشهر، وفي حساب تقديري على الجهاز لو النت قطع.</div>';
  };

  /* ---------- أفعال الواجهة ---------- */
  var IB = {
    go: function (n) { route(n); },
    refresh: function () {
      var now = new Date();
      state.times = {};
      save();
      refreshMonth(now.getFullYear(), now.getMonth() + 1);
      render();
      toast(navigator.onLine === false ? 'مفيش نت — المواقيت محسوبة على الجهاز' : 'بيحدّث المواقيت…');
    },
    adhTab: function (t) { ui.adhkar = t; render(); },
    adhTap: function (n) {
      var today = ymd(new Date()), sec = ui.adhkar;
      var items = (DATA.adhkar && DATA.adhkar[sec]) || [];
      var it = items.filter(function (x) { return x.n === n; })[0];
      if (!it) return;
      var d = state.adhkar[today] = state.adhkar[today] || {};
      var s = d[sec] = d[sec] || {};
      var cur = s[n] || 0;
      if (cur >= it.count) { s[n] = 0; }
      else { s[n] = cur + 1; if (s[n] >= it.count) { buzz([18, 40, 18]); toast('تم ✓'); } }
      save(); render();
    },
    tasMode: function (m) { ui.tasbih = m; render(); },
    tasPrayer: function (p) { ui.tasbihPrayer = p; render(); },
    tasTap: function () {
      var today = ymd(new Date());
      var key = ui.tasbih === 'after' ? ui.tasbihPrayer : 'free';
      var conf = ui.tasbih === 'after' ? state.tasbih.after[ui.tasbihPrayer] : state.tasbih.free;
      var c = state.counts[today] = state.counts[today] || {};
      c[key] = (c[key] || 0) + 1;
      buzz(12);
      if (c[key] === Number(conf.target)) { buzz([30, 60, 30]); toast('تم العدد ✓'); }
      save(); render();
    },
    tasReset: function () {
      var today = ymd(new Date());
      var key = ui.tasbih === 'after' ? ui.tasbihPrayer : 'free';
      var c = state.counts[today] = state.counts[today] || {};
      c[key] = 0; save(); render();
    },
    tasEdit: function () {
      var conf = ui.tasbih === 'after' ? state.tasbih.after[ui.tasbihPrayer] : state.tasbih.free;
      var d = prompt('الذكر:', conf.dhikr);
      if (d === null) return;
      var t = prompt('العدد:', conf.target);
      if (t === null) return;
      conf.dhikr = d.trim() || conf.dhikr;
      conf.target = Math.max(1, Number(t) || 33);
      save(); render(); toast('تم الحفظ');
    },
    toggleCheck: function (k) {
      var today = ymd(new Date());
      var c = state.checklist[today] = state.checklist[today] || {};
      c[k] = !c[k];
      if (c[k]) buzz(10);
      save(); render();
    },
    claim: function (which) {
      var now = new Date();
      var key = which === 'w' ? 'w:' + ymd(weekStart(now)) : 'm:' + ymd(monthStart(now));
      state.flags[key] = 1; save(); render();
      toast('مبروك، استلم مكافأتك');
    },
    charAdd: function () {
      var amt = Number((el('cAmt') || {}).value || 0);
      if (!amt || amt <= 0) { toast('اكتب مبلغ صحيح'); return; }
      state.charity.push({
        id: 'c' + Date.now(),
        date: ymd(new Date()),
        amount: amt,
        kind: (el('cKind') || {}).value || 'daily',
        cat: (el('cCat') || {}).value || 'عام',
        note: ((el('cNote') || {}).value || '').trim()
      });
      save(); render(); toast('تسجّلت الصدقة، جزاك الله خيرًا');
    },
    charDel: function (id) {
      state.charity = state.charity.filter(function (x) { return x.id !== id; });
      save(); render();
    },
    zk: function (k, v) {
      state.zakat[k] = (k === 'basis') ? v : (Number(v) || 0);
      save(); render();
    },
    zkPaid: function () {
      var now = new Date();
      var next = new Date(now.getTime()); next.setFullYear(next.getFullYear() + 1);
      state.zakat.lastPaid = ymd(now);
      state.zakat.nextDue = ymd(next);
      save(); render(); toast('تم تسجيل إخراج الزكاة، والميعاد الجاي بعد سنة');
    },
    setCity: function (v) { state.settings.cityId = v; state.times = {}; save(); render(); refreshMonth(new Date().getFullYear(), new Date().getMonth() + 1); },
    setMethod: function (v) { state.settings.method = Number(v); state.times = {}; save(); render(); refreshMonth(new Date().getFullYear(), new Date().getMonth() + 1); },
    setOffset: function (k, v) { state.settings.offsets[k] = Number(v) || 0; save(); render(); },
    set: function (k, v) { state.settings[k] = v; save(); render(); },
    setGoal: function (k, v) { state.settings.goals[k] = Math.max(10, Number(v) || 0); save(); render(); },
    askNotify: askNotify,
    setTheme: function (t) { state.settings.theme = t; save(); applyTheme(); render(); },
    toggleQiyamAlarm: function () {
      state.settings.qiyamAlarm.on = !state.settings.qiyamAlarm.on;
      save();
      if (state.settings.qiyamAlarm.on) {
        if ('Notification' in window && Notification.permission !== 'granted') askNotify();
        checkAlerts();
      }
      render();
    },
    setQiyamTime: function (v) {
      if (!v) return;
      state.settings.qiyamAlarm.time = v;
      save(); render(); toast('تم حفظ ميعاد التنبيه');
    },
    resetQiyamTime: function () {
      state.settings.qiyamAlarm.time = '';
      save(); render(); toast('رجع لوقت الثلث الأخير');
    },
    togglePrayerAlerts: function () {
      state.settings.prayerAlerts.on = !state.settings.prayerAlerts.on;
      save();
      if (state.settings.prayerAlerts.on) {
        if ('Notification' in window && Notification.permission !== 'granted') askNotify();
        schedulePrayerTimer();
        checkAlerts();
      }
      render();
    },
    setLead: function (v) {
      state.settings.prayerAlerts.lead = Math.min(60, Math.max(1, Number(v) || 5));
      save(); render(); toast('تم حفظ عدد الدقايق');
    },
    toggleAdhkar: function () {
      state.settings.adhkar.on = !state.settings.adhkar.on;
      save();
      if (state.settings.adhkar.on && 'Notification' in window && Notification.permission !== 'granted') askNotify();
      render();
    },
    setAdhkarTime: function (which, v) {
      if (!v) return;
      state.settings.adhkar[which] = v;
      save(); render(); toast('تم حفظ الميعاد');
    },
    exportData: function () {
      var blob = new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ibadaty-backup-' + ymd(new Date()) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      toast('نزلت النسخة');
    },
    importData: function (input) {
      var f = input.files && input.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result);
          localStorage.setItem(KEY, JSON.stringify(d));
          state = load(); render(); toast('تم الاستيراد');
        } catch (e) { toast('الملف مش صالح'); }
      };
      r.readAsText(f);
    },
    resetAll: function () {
      if (!confirm('هتمسح كل بياناتك (العبادات والصدقات والإعدادات). متأكد؟')) return;
      localStorage.removeItem(KEY);
      state = defaults();
      save(); render(); toast('تم المسح');
    }
  };
  window.IB = IB;

  /* ---------- التشغيل ---------- */
  var lastMinute = -1;

  function tick() {
    updateChip();
    var m = new Date().getMinutes();
    if (m !== lastMinute) {
      lastMinute = m;
      if (current === 'times') render();
      checkAlerts();
    }
  }

  function afterRender() {
    if (current === 'qiyam') {
      var now = new Date(), q = currentQiyam(), today = ymd(now);
      var inside = now >= q.start && now < q.end;
      var a = el('qiyamAudio');
      if (inside && a && !state.flags['play:' + today]) {
        state.flags['play:' + today] = 1; save();
        try {
          a.play().then(function () { toast('بيشتغل درس فضل القيام'); })
            .catch(function () { toast('دوس ▶ لتشغيل الدرس'); });
        } catch (e) { }
      }
    }
  }

  var origRender = render;
  render = function () { origRender(); afterRender(); };

  function init() {
    applyTheme();
    var now = new Date();
    var h = (location.hash || '').replace('#', '');
    current = SCREENS[h] ? h : 'times';
    if (!SCREENS[h]) history.replaceState(null, '', '#times');
    render();
    refreshMonth(now.getFullYear(), now.getMonth() + 1);
    var nm = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    refreshMonth(nm.getFullYear(), nm.getMonth() + 1);
    checkAlerts();
    scheduleQiyamTimer();
    schedulePrayerTimer();
    window.addEventListener('hashchange', function () {
      var h = (location.hash || '').replace('#', '');
      if (SCREENS[h] && h !== current) { current = h; render(); window.scrollTo(0, 0); }
    });
    setInterval(tick, 20000);
    var nav = el('tabbar');
    if (nav) {
      nav.addEventListener('click', function (e) {
        var t = e.target;
        while (t && t !== nav && !(t.getAttribute && t.getAttribute('data-screen'))) t = t.parentNode;
        if (t && t !== nav && t.getAttribute) {
          var s = t.getAttribute('data-screen');
          if (s && SCREENS[s]) { e.preventDefault(); route(s); }
        }
      });
    }
    if ('serviceWorker' in navigator) {
      var hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!hadController) return;
        try {
          if (sessionStorage.getItem('ib-sw-reloaded')) return;
          sessionStorage.setItem('ib-sw-reloaded', '1');
        } catch (e) { }
        location.reload();
      });
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').then(function (reg) {
          if (reg && reg.update) reg.update().catch(function () { });
        }).catch(function () { });
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
