/* «Подборка» — сбор свежих закупок в Контур.Закупках (запускает Claude во вкладке zakupki.kontur.ru, где Даниил вошёл).
 *
 * Как запускать:
 *   1) вкладка frudom.ru/contracts#pick → дождаться window.fdcPickReady() → window.fdcPickGo()
 *      (вкладка сама перейдёт на zakupki.kontur.ru/robots.txt#fdck=… со списком уже собранных закупок);
 *   2) в этой вкладке (Контур) вставить этот файл целиком через javascript_tool — сбор пойдёт в фоне;
 *   3) раз в 30 с смотреть JSON.stringify(window.__fdcPick.st) — пока st.done не true;
 *   4) window.__fdcSend() — вкладка перейдёт на frudom.ru/contracts#pick=…, страница сохранит подборку сама;
 *      итог — JSON.stringify(window.__fdcRecv) на той странице (done, got, our, added, saved, err).
 *
 * Ищет: Москва и Московская область, этап «подача заявок», все виды торгов (44-ФЗ, 223-ФЗ, коммерческие, малые закупки).
 * По каждой новой закупке открывает её страницу: состав (название, кол-во, ед., цена, сумма), место поставки,
 * обеспечение, торги, контакт заказчика. Наша ли закупка (доля наших позиций) решает уже сайт (ourGrp в app.js). */
(function () {
  var REG = ['0c5b2444-70a0-4932-980c-b4dc0d3f02b5', '29251dcf-00a1-4e34-98d4-5c47484a36d4']; /* ФИАС: г. Москва, Московская обл. */
  var Q = [
    'овощи, фрукты, зелень, ягоды, плодоовощная продукция, овощи свежие, фрукты свежие',
    'картофель, капуста, морковь, свекла, лук репчатый, чеснок, огурцы, томаты, помидоры, перец сладкий, кабачки, баклажаны',
    'яблоки, груши, бананы, апельсины, мандарины, лимоны, виноград, киви, грейпфрут, хурма, гранат',
    'укроп, петрушка, салат, зелень свежая, шпинат, щавель, лук зеленый',
    'сухофрукты, изюм, курага, чернослив, финики, инжир, шиповник, орехи, грецкий орех, миндаль, фундук, кешью, арахис, семечки',
    'огурцы соленые, огурцы маринованные, капуста квашеная, соленья, грибы соленые, томаты соленые',
    'продукты питания, пищевые продукты, продовольственные товары',
    '01.13, 01.21, 01.22, 01.23, 01.24, 01.25, 10.31, 10.39'
  ];
  var MAX_DETAIL = window.__fdcMax || 800, PAUSE = 1200;
  var known = {}; (window.__fdcKnown || []).forEach(function (k) { known[String(k)] = 1; });
  var b64u = function (u8) { var s = '', i; for (i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  var unb64u = function (s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  var hk = (location.hash.match(/fdck=([\w\-]+)/) || [])[1];
  var P = window.__fdcPick = { st: { stage: 'поиск', found: 0, detail: 0, todo: 0, err: [], done: false, at: new Date().toISOString() }, rows: {} };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var num = function (s) { if (s === null || s === undefined || s === '') return null; var v = parseFloat(String(s).replace(/\s| /g, '').replace(',', '.')); return isNaN(v) ? null : v; };
  var clean = function (s) { return String(s || '').replace(/\[\/?b\]/g, '').replace(/\s+/g, ' ').trim(); };
  var law = function (s) { s = String(s || ''); return /44-ФЗ/.test(s) ? '44' : /223-ФЗ/.test(s) ? '223' : /Малая/i.test(s) ? 'малая' : /Коммерч/.test(s) ? 'ком' : /615/.test(s) ? '615' : ''; };
  var how = function (s) { s = String(s || ''); return /аукцион/i.test(s) ? 'аукцион' : /конкурс/i.test(s) ? 'конкурс' : /котиров/i.test(s) ? 'котировки' : /запрос цен/i.test(s) ? 'запрос цен' : /предложени/i.test(s) ? 'запрос предложений' : /Малая/i.test(s) ? 'малая закупка' : /единствен/i.test(s) ? 'ед. поставщик' : /Тендер/i.test(s) ? 'тендер' : 'другое'; };

  async function grid(text) {
    var u = '/Grid?q.PurchaseStatuses=ApplicationSubmission&q.Text=' + encodeURIComponent(text) + REG.map(function (r) { return '&q.RegionIds=' + r; }).join('');
    var r = await fetch(u); var sid = new URL(r.url).searchParams.get('searchId');
    if (!sid) throw new Error('Контур не дал поиск (' + r.status + ') — возможно, слетел вход');
    for (var pn = 0; pn < 20; pn++) {
      var g; try { g = await (await fetch('/api/grid', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ searchId: sid, Query: { PageNumber: pn, SortOrder: 2 } }) })).json(); } catch (e) { break; } /* за последней страницей Контур отдаёт html */
      var ps = g.purchases || [];
      ps.forEach(function (p) {
        var id = String(p.notificationNumber || p.notificationId || (p.purchaseUrl || '').replace(/^\//, ''));
        if (!id || P.rows[id]) return;
        P.rows[id] = { id: id, t: clean(p.orderNameHighlights), c: clean(p.customerName), how: how(p.notificationTypeString), law: law(p.notificationTypeString), type: clean(p.notificationTypeString),
          nmck: num(p.maxPrice), dl: p.applicationDeadline || '', pub: p.publishDate || '', etp: p.ep && p.ep.name || '', url: 'https://zakupki.kontur.ru' + (p.purchaseUrl || '/' + id),
          snip: (p.snippets || []).map(clean).join(' … ').slice(0, 400), found: new Date().toISOString().slice(0, 10) };
      });
      P.st.found = Object.keys(P.rows).length;
      if (ps.length < 30) break;
      await sleep(400);
    }
  }
  function pick(t, re) { var m = t.match(re); return m ? m[1].trim() : ''; }
  async function detail(row) {
    var path = '/' + encodeURIComponent(row.id); try { path = new URL(row.url).pathname || path; } catch (e) { /* пусто */ } /* у коммерческих адрес не равен номеру (/IS93411163) */
    var h = await (await fetch(path)).text();
    var d = new DOMParser().parseFromString(h, 'text/html');
    var items = [], tb = d.querySelector('table.tender-values-table');
    if (tb) [].slice.call(tb.rows).forEach(function (tr) {
      var c = tr.cells; if (!c || c.length !== 4) return;
      var nm = clean(c[0].textContent).replace(/\s*(КТРУ|ОКПД ?2?)\s+[\d.\-]+.*$/i, '').trim();
      if (!nm || /^Наименование/i.test(nm)) return;
      var q = clean(c[1].textContent), qm = q.match(/^([\d\s.,]+)\s*(.*)$/);
      items.push([nm.slice(0, 160), qm ? num(qm[1]) : null, qm ? qm[2].slice(0, 20) : q.slice(0, 20), num(c[2].textContent), num(c[3].textContent)]);
    });
    d.querySelectorAll('script,style').forEach(function (s) { s.remove(); });
    var t = d.body ? d.body.textContent.replace(/\s+/g, ' ') : '';
    row.items = items.slice(0, 150); row.nItems = items.length;
    row.place = pick(t, /Место поставки\s+(?:Адрес\s+)?(.{5,220}?)\s+(?:Объекты закупки|Условия|Требования|Преимущества|Контактное лицо|$)/).slice(0, 220);
    row.bid = num(pick(t, /Обеспечение заявки\s+([\d\s]+,\d{2})/));
    row.ens = num(pick(t, /Обеспечение контракта[^≈\d]*≈?\s*([\d\s]+,\d{2})/));
    row.torgi = pick(t, /Проведение (?:аукциона|торгов|процедуры)\s+(\d{2}\.\d{2}\.\d{4}(?: \d{2}:\d{2})?)/);
    row.inn = pick(t, /ИНН(?:-КПП)?\s+(\d{10,12})/);
    row.tel = pick(t, /Телефон\s+(\+?[\d\s()\-]{7,20})/).trim();
    row.mail = pick(t, /Эл\. почта\s+([\w.\-+]+@[\w.\-]+\.\w+)/);
    row.who = pick(t, /ФИО\s+([А-ЯЁ][а-яё\-]+(?: [А-ЯЁ][а-яё\-]+){1,2})/);
    row.smp = /субъект\S* малого предпринимательства|СМП|СОНО/i.test(pick(t, /(Преимущества и ограничения.{0,300})/) || '') ? 1 : 0;
    row.term = pick(t, /(?:Срок исполнения контракта|Срок поставки|Сроки поставки)\s+(.{4,80}?)(?:\s{2}|Место|Объекты|$)/).slice(0, 80);
    row.det = 1;
  }
  P.run = (async function () {
    try {
      /* уже собранные закупки — их передаёт страница frudom.ru/contracts через адрес (#fdck=…) */
      if (hk) { try { var ks = JSON.parse(await new Response(new Blob([unb64u(hk)]).stream().pipeThrough(new DecompressionStream('gzip'))).text()); ks.forEach(function (k) { known[String(k)] = 1; }); P.st.known = ks.length; } catch (e) { P.st.err.push('список собранных не прочитался'); } }
      for (var i = 0; i < Q.length; i++) { P.st.stage = 'поиск ' + (i + 1) + '/' + Q.length; try { await grid(Q[i]); } catch (e) { P.st.err.push('поиск ' + (i + 1) + ': ' + e.message); if (/вход/.test(e.message)) throw e; } await sleep(600); }
      var ids = Object.keys(P.rows).filter(function (id) { return !known[id]; });
      P.st.todo = ids.length; P.st.stage = 'состав закупок';
      for (var j = 0; j < ids.length && j < MAX_DETAIL; j++) {
        try { await detail(P.rows[ids[j]]); P.st.detail++; } catch (e) { P.st.err.push(ids[j] + ': ' + e.message); }
        await sleep(PAUSE);
      }
      P.st.stage = 'готово';
    } catch (e) { P.st.err.push(String(e.message || e)); P.st.stage = 'ошибка'; }
    P.st.done = true; P.st.end = new Date().toISOString();
  })();
  /* строки для листа «Рынок» (mkput): только новые с составом + у известных — только срок/цена (без состава, чтобы не затирать) */
  window.__fdcPickOut = function (from, n) {
    var all = Object.keys(P.rows).map(function (id) { return P.rows[id]; }).filter(function (r) { return r.det; });
    return JSON.stringify({ total: all.length, rows: all.slice(from || 0, (from || 0) + (n || 40)).map(function (r) { return { key: 'p:' + r.id, kind: 'p', inn: r.inn || '', name: r.t.slice(0, 300), data: r }; }) });
  };
  window.__fdcPickIds = function () { return Object.keys(P.rows); };
  /* отправить на сайт: та же вкладка переходит на frudom.ru/contracts#pick=<gzip+base64>, страница сама сохраняет */
  window.__fdcSend = async function () {
    var rows = Object.keys(P.rows).map(function (id) { return P.rows[id]; }).filter(function (r) { return r.det; });
    var z = await new Response(new Blob([JSON.stringify({ v: 1, st: P.st, rows: rows })]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
    var enc = b64u(new Uint8Array(z));
    setTimeout(function () { location.href = 'https://frudom.ru/contracts#pick=' + enc; }, 50);
    return rows.length + ' закупок, ' + Math.round(enc.length / 1024) + ' КБ';
  };
  return 'запущено';
})();
