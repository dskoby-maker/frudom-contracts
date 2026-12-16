/* «История заказчика» — сбор прошлых закупок заказчика со всеми ставками в Контур.Закупках
 * (запускает Claude во вкладке zakupki.kontur.ru в Chrome Даниила; вход — по сертификату ИП Байдарова, там подписка).
 *
 * Как запускать:
 *   1) вкладка frudom.ru/contracts → дождаться window.fdcHistReady() → window.fdcHistGo()
 *      (вкладка уйдёт на zakupki.kontur.ru/robots.txt#fdch=… со списком запросов);
 *   2) в этой вкладке вставить этот файл целиком через javascript_tool → запросы сохраняются в localStorage Контура
 *      (JSON.stringify(window.__fdcHist.reqs) — список: id, cus (заказчик), inn, words);
 *   3) по каждому запросу: zakupki.kontur.ru/Grid → «Развернуть поиск» → Заказчик «Добавить» → ИНН или название →
 *      галочка → «Сохранить» → «Найти» (ключевые слова пустые). Адрес станет …/grid/search?searchId=…
 *      В этой вкладке снова вставить этот файл и вызвать window.__fdcHistRun('<номер запроса>') — сбор идёт в фоне,
 *      смотреть JSON.stringify(window.__fdcHist.st) раз в 20 с, пока st.done не true;
 *   4) когда все запросы собраны — window.__fdcHistSend(): вкладка перейдёт на frudom.ru/contracts#hist=…,
 *      страница сама запишет закупки в лист «Рынок» (kind 't', со ставками bids) и отметит запросы выполненными;
 *      итог — JSON.stringify(window.__fdcHistRecv) на той странице.
 *
 * Строка закупки (как у «Рынка»): id, title, cus, cinn (ИНН заказчика), how, law, pub, nmck, price (цена победителя),
 * cprice (цена контракта), parts (заявок), win, inn (ИНН победителя, если есть), bids [[№ заявки, цена, снижение %, участник]] —
 * по возрастанию цены (первая — победитель), items [[название, кол-во, ед., цена, сумма]], url. */
(function () {
  var LS = 'fdc-hist-v1';
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var num = function (s) { if (s === null || s === undefined || s === '') return null; var v = parseFloat(String(s).replace(/[\s ]/g, '').replace(',', '.')); return isNaN(v) ? null : v; };
  var clean = function (s) { return String(s || '').replace(/\[\/?b\]/g, '').replace(/[\s ]+/g, ' ').trim(); };
  var b64u = function (u8) { var s = '', i; for (i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  var unb64u = function (s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  var law = function (s) { s = String(s || ''); return /44-ФЗ/.test(s) ? '44' : /223-ФЗ/.test(s) ? '223' : /Малая/i.test(s) ? 'малая' : /Коммерч/.test(s) ? 'ком' : ''; };
  var how = function (s) { s = String(s || ''); return /аукцион/i.test(s) ? 'аукцион' : /конкурс/i.test(s) ? 'конкурс' : /котиров/i.test(s) ? 'котировки' : /запрос цен/i.test(s) ? 'запрос цен' : /предложени/i.test(s) ? 'запрос предложений' : /единствен/i.test(s) ? 'ед. поставщик' : 'другое'; };
  var dRu = function (s) { var t = new Date(s); if (!s || isNaN(t)) return String(s || '').slice(0, 10); var p = function (n) { return ('0' + n).slice(-2); }; return p(t.getDate()) + '.' + p(t.getMonth() + 1) + '.' + t.getFullYear(); };
  /* продукты: наши позиции + общие слова про питание — чтобы не открывать закупки асфальта и мебели */
  var FOOD = /овощ|фрукт|ягод|зелен|картоф|капуст|морков|свекл|св[её]кл|лук|чеснок|огур|томат|помидор|перец|кабач|баклаж|тыкв|редис|укроп|петрушк|салат|яблок|груш|банан|апельсин|мандарин|лимон|грейпфрут|виноград|киви|хурм|гранат|слив|персик|нектарин|абрикос|дын|арбуз|сухофрукт|изюм|кураг|чернослив|финик|инжир|шиповник|орех|миндал|фундук|кешью|арахис|семечк|солен|солён|квашен|маринован|продукт|питани|продовольств|бакале|круп/i;

  var H = window.__fdcHist = window.__fdcHist || { reqs: [], res: {}, st: {} };
  try { var sv = JSON.parse(localStorage.getItem(LS) || 'null'); if (sv) { H.reqs = sv.reqs || []; H.res = sv.res || {}; } } catch (e) { /* пусто */ }
  var save = function () { try { localStorage.setItem(LS, JSON.stringify({ reqs: H.reqs, res: H.res })); } catch (e) { H.st.err = (H.st.err || []).concat('localStorage: ' + e.message); } };

  /* запросы со страницы frudom.ru/contracts (#fdch=…) */
  var hk = (location.hash.match(/fdch=([\w\-]+)/) || [])[1];
  H.ready = (async function () {
    if (!hk) return H.reqs.length;
    var L = JSON.parse(await new Response(new Blob([unb64u(hk)]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    var have = {}; H.reqs.forEach(function (q) { have[q.id] = q; });
    L.forEach(function (q) { if (q && q.id) have[q.id] = q; });
    H.reqs = Object.keys(have).map(function (k) { return have[k]; });
    save();
    return H.reqs.length;
  })();

  function wordsRe(q) {
    var w = (q.words || []).map(function (x) { return String(x).toLowerCase().replace(/ё/g, 'е').split(/[^а-яa-z]+/).filter(function (y) { return y.length >= 4; }).map(function (y) { return y.slice(0, 5); }); });
    w = [].concat.apply([], w); if (!w.length) return null;
    return new RegExp(w.join('|'), 'i');
  }
  function winnerOf(p) {
    var out = '';
    (function walk(o, path, depth) {
      if (out || !o || depth > 3) return;
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if (out) return;
        if (typeof v === 'string' && /supplier|winner|contractor|participant|executor/i.test(path + '.' + k) && /^(ООО|ИП|АО|ПАО|ЗАО|ОАО|ГУП|МУП|ФГУП|[А-ЯЁ][а-яё\-]+ [А-ЯЁ][а-яё\-]+ [А-ЯЁ][а-яё\-]+)/.test(clean(v))) out = clean(v);
        else if (v && typeof v === 'object') walk(v, path + '.' + k, depth + 1);
      });
    })(p, '', 0);
    return out;
  }
  async function grid(sid) {
    var rows = [];
    for (var pn = 0; pn < 15; pn++) {
      var g; try { g = await (await fetch('/api/grid', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ searchId: sid, Query: { PageNumber: pn, SortOrder: 0 } }) })).json(); } catch (e) { break; }
      var ps = g.purchases || [];
      ps.forEach(function (p) { rows.push(p); });
      H.st.found = rows.length;
      if (ps.length < 30) break;
      await sleep(400);
    }
    return rows;
  }
  /* текст страницы закупки: сначала из скачанного HTML; если блока «Заявка, дата подачи» нет — открыть в скрытом окне и дождаться отрисовки */
  async function pageText(path) {
    var h = await (await fetch(path)).text();
    var d = new DOMParser().parseFromString(h, 'text/html');
    var items = itemsOf(d);
    d.querySelectorAll('script,style').forEach(function (s) { s.remove(); });
    var t = d.body ? clean(d.body.textContent) : '';
    if (/Заявка, дата подачи/.test(t) || /не состоял|несостоявш|отменен/i.test(t) && !/Цена победителя/.test(t)) return { t: t, items: items };
    var fr = document.createElement('iframe');
    fr.style.cssText = 'position:fixed;left:-3000px;top:0;width:1200px;height:900px;opacity:0';
    fr.src = path; document.body.appendChild(fr);
    try {
      for (var i = 0; i < 30; i++) {
        await sleep(500);
        var b = fr.contentDocument && fr.contentDocument.body; if (!b) continue;
        var tab = [].slice.call(fr.contentDocument.querySelectorAll('a,button,span,div')).filter(function (e) { return /^Участники и результаты$/.test(clean(e.textContent)); })[0];
        if (tab && !fr._clk) { fr._clk = 1; try { tab.click(); } catch (e) { /* пусто */ } }
        var t2 = clean(b.innerText || b.textContent);
        if (/Заявка, дата подачи/.test(t2)) { if (!items.length) items = itemsOf(fr.contentDocument); return { t: t2, items: items }; }
      }
      return { t: t, items: items };
    } finally { fr.remove(); }
  }
  function itemsOf(d) {
    var items = [], tb = d.querySelector('table.tender-values-table');
    if (tb) [].slice.call(tb.rows).forEach(function (tr) {
      var c = tr.cells; if (!c || c.length !== 4) return;
      var nm = clean(c[0].textContent).replace(/\s*(КТРУ|ОКПД ?2?)\s+[\d.\-]+.*$/i, '').trim();
      if (!nm || /^Наименование/i.test(nm)) return;
      var q = clean(c[1].textContent), qm = q.match(/^([\d\s.,]+)\s*(.*)$/);
      items.push([nm.slice(0, 160), qm ? num(qm[1]) : null, qm ? qm[2].slice(0, 20) : q.slice(0, 20), num(c[2].textContent), num(c[3].textContent)]);
    });
    return items.slice(0, 150);
  }
  function pick(t, re) { var m = t.match(re); return m ? m[1].trim() : ''; }
  function bidsOf(t) {
    var a = t.indexOf('Заявка, дата подачи'); if (a < 0) return [];
    var b = t.indexOf('Протокол', a); var seg = t.slice(a, b > a ? b : a + 6000);
    var L = [], re = /№\s*(\d+)\s+(.*?)\s*([\d ]{1,15},\d{2})\s*[–—-]\s*([\d]+(?:,\d+)?)\s*%/g, m;
    while ((m = re.exec(seg))) {
      var who = clean(m[2].replace(/Победитель|Нет данных об участнике|Участник, предложивший цену, следующую после победителя|Соответствует|Не соответствует|\d{2}\.\d{2}\.\d{4}(?: \d{2}:\d{2})?/g, ' '));
      L.push([Number(m[1]), num(m[3]), num(m[4]), who.slice(0, 120)]);
    }
    return L.sort(function (x, y) { return (x[1] || 9e15) - (y[1] || 9e15); });
  }

  window.__fdcHistRun = function (reqId, sid) {
    sid = sid || new URLSearchParams(location.search).get('searchId');
    var q = H.reqs.filter(function (x) { return String(x.id) === String(reqId); })[0];
    H.st = { req: reqId, stage: 'поиск', found: 0, food: 0, detail: 0, done: false, err: [], at: new Date().toISOString() };
    if (!q) { H.st.err.push('нет такого запроса — сначала откройте robots.txt#fdch=… с этим файлом'); H.st.done = true; return 'нет запроса'; }
    if (!sid) { H.st.err.push('нет searchId — задайте фильтр «Заказчик» и нажмите «Найти»'); H.st.done = true; return 'нет searchId'; }
    var wre = wordsRe(q);
    H.st.run = (async function () {
      try {
        var ps = await grid(sid), now = Date.now(), out = [];
        var cand = ps.map(function (p) {
          var id = String(p.notificationNumber || p.notificationId || (p.purchaseUrl || '').replace(/^\//, ''));
          var title = clean(p.orderNameHighlights), sn = (p.snippets || []).map(clean).join(' ');
          return { p: p, id: id, title: title, food: FOOD.test(title + ' ' + sn) || (wre && wre.test(title + ' ' + sn)), dl: Date.parse(p.applicationDeadline || '') };
        }).filter(function (x) { return x.id && x.id !== String(q.id) && x.food && !(x.dl > now); })
          .sort(function (a, b) { return (Date.parse(b.p.publishDate || '') || 0) - (Date.parse(a.p.publishDate || '') || 0); });
        H.st.food = cand.length; H.st.stage = 'страницы закупок';
        for (var i = 0; i < cand.length && i < 30; i++) {
          var c = cand[i], p = c.p, path = p.purchaseUrl || '/' + c.id;
          try {
            var pg = await pageText(path), t = pg.t, bids = bidsOf(t);
            var nm = num(p.maxPrice) || num(pick(t, /Начальная цена (?:контракта|договора)\s+([\d ]+,\d{2})/));
            var wp = num(pick(t, /Цена победителя\s+([\d ]+,\d{2})/)) || (bids[0] && bids[0][1]) || null;
            var cp = num(pick(t, /Контракт\s+([\d ]+,\d{2})\s*₽/)) || num(pick(t, /Цена (?:контракта|договора)\s+([\d ]+,\d{2})/));
            out.push({
              id: c.id, title: c.title.replace(/^Закупка продуктов питания\s*[-–]\s*/i, '').slice(0, 300), cus: clean(p.customerName),
              cinn: pick(t, /ИНН-КПП\s+(\d{10})/) || q.inn || '', how: how(p.notificationTypeString), law: law(p.notificationTypeString), type: clean(p.notificationTypeString),
              pub: dRu(p.publishDate), res: pick(t, /Результаты\s+от\s+(\d{2}\.\d{2}\.\d{4})/), nmck: nm, price: wp, cprice: cp,
              parts: bids.length || num(pick(t, /(\d+)\s+(?:заяв|участник)/i)) || null,
              win: winnerOf(p) || pick(t, /Заключен (?:контракт|договор):?\s+(.{3,120}?)\s+(?:Участники|Место|$)/), inn: pick(t, /Поставщик.{0,200}?ИНН\s+(\d{10,12})/),
              bids: bids.slice(0, 30), items: pg.items, failed: /несостоявш/i.test(t) ? 1 : 0,
              url: 'https://zakupki.kontur.ru' + path, src: 'hist', got: new Date().toISOString().slice(0, 10)
            });
            H.st.detail++;
          } catch (e) { H.st.err.push(c.id + ': ' + e.message); }
          await sleep(1200);
        }
        H.res[q.id] = { n: ps.length, food: cand.length, rows: out, at: new Date().toISOString(), err: H.st.err.slice(0, 5).join('; ') };
        save();
        H.st.stage = 'готово';
      } catch (e) { H.st.err.push(String(e.message || e)); H.st.stage = 'ошибка'; }
      H.st.done = true;
    })();
    return 'запущено: ' + (q.cus || q.id);
  };
  /* сводка для Claude: что собрано по каждому запросу */
  window.__fdcHistSum = function () {
    return JSON.stringify(H.reqs.map(function (q) { var r = H.res[q.id]; return { id: q.id, cus: q.cus, got: r ? r.rows.length : null, food: r ? r.food : null, top: r ? r.rows.slice(0, 5).map(function (x) { return [x.pub, x.title.slice(0, 40), x.nmck, x.price, x.parts]; }) : [] }; }));
  };
  /* отправить на сайт; done — номера запросов, которые считать выполненными (по умолчанию все собранные) */
  window.__fdcHistSend = async function (done) {
    var ids = done || Object.keys(H.res);
    var rows = [], reqs = [], seen = {};
    ids.forEach(function (id) {
      var r = H.res[id]; if (!r) return;
      var q = H.reqs.filter(function (x) { return String(x.id) === String(id); })[0] || { id: id };
      reqs.push({ id: id, cus: q.cus || '', n: r.rows.length, err: r.err || '' });
      r.rows.forEach(function (x) { if (!seen[x.id]) { seen[x.id] = 1; rows.push(x); } });
    });
    var z = await new Response(new Blob([JSON.stringify({ v: 1, reqs: reqs, rows: rows })]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
    var enc = b64u(new Uint8Array(z));
    H.reqs = H.reqs.filter(function (q) { return ids.indexOf(String(q.id)) < 0; });
    ids.forEach(function (id) { delete H.res[id]; }); save();
    setTimeout(function () { location.href = 'https://frudom.ru/contracts#hist=' + enc; }, 50);
    return rows.length + ' закупок по ' + reqs.length + ' запросам, ' + Math.round(enc.length / 1024) + ' КБ';
  };
  return 'загружено, запросов: ' + H.reqs.length + (hk ? ' (читаю новые…)' : '');
})();
