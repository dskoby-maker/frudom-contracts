/* «Контракты ФД» — калькулятор контрактов (frudom.ru/contracts и calculator.html).
 * Один файл без сборки: оформление + логика.
 * Файл закупки (frudom-contract-v1) делает ChatGPT/Claude, его загружают сюда. Закупочные цены — с сайта документов
 * (таблица «Документы ФД») через скрипт таблицы «Контракты ФД» (действие prices). Расчёты хранятся в браузере
 * и в листе «Калькулятор» той же таблицы (clist / cput / cdel), чтобы были одинаковыми на всех устройствах. */
(function () {
  'use strict';
  var VER = 75;
  var LS = { api: 'fdc-api', pass: 'fdc-pass', who: 'fdc-who', db: 'fdc-calc-v1', old: 'fdc-tenders-v1', prices: 'fdc-prices-v1', map: 'fdc-match-v1', book: 'fdc-book-v1', hist: 'fdc-hist-v1' };
  var S = {
    api: '', pass: '', db: {}, map: {}, book: {}, hist: [], page: 'home', prices: null, idx: [], pst: 'off', perr: '', sync: 'local',
    cur: null, filter: 'all', q: '', timers: {}, root: null, booted: false, tz: {}
  };
  var OLD_SCRIPT = 'Скрипт таблицы «Контракты ФД» старый. Вставьте новый Code.gs из репозитория frudom-contracts и сделайте «Развернуть» → «Управление развертываниями» → карандаш → «Новая версия».';
  var MOVED = {
    'https://script.google.com/macros/s/AKfycbwQ4-yGSgDdsD_ZBC2j7sKdTovx-HUYg4y1-L1UPc8Yrs2KMLA4594rdKOHj7pnQQOMKg/exec':
      'https://script.google.com/macros/s/AKfycby98VTpAcy8jqwAdFDiTrdCChz0oHVUrVC6Dde69xTjpSmivxXo4dS7rKdu66X0rzC2Pg/exec'
  };
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────── оформление ───────── */
  var CSS = [
    '#fdc{--bg:#F8F8F5;--sf:#FFFFFF;--card:#EFEFEA;--card2:#E7E7E1;--ink:#161616;--ink2:#2B2B29;--mut:#6E6E68;--mut2:#A6A69F;--line:#E4E4DE;--ac:#161616;--ac2:#2E2E2B;--acs:rgba(22,22,22,.07);--taupe:#4F473D;--olive:#7E8C3C;--ok:#3E6B23;--okb:#E9EFDD;--bad:#B5361F;--badb:#F6E3DD;--warn:#8A5A00;--warnb:#F4EBD6;--inv:#161616;--invt:#F3F3EF;--fld:#FFFFFF;--topbg:rgba(248,248,245,.84);--glass:rgba(239,239,234,.92);--dropbg:radial-gradient(120% 140% at 50% 0%,#FDFDFB 0%,#ECECE7 55%,#DCDCD5 100%);--r:24px;--e:cubic-bezier(.22,.8,.2,1);--f:"Onest",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;--m:var(--f);font-family:var(--f);font-style:normal;color:var(--ink);background:var(--bg);min-height:100vh;min-height:100dvh;-webkit-text-size-adjust:100%;font-size:15px;line-height:1.45;-webkit-font-smoothing:antialiased;text-align:left;font-variant-numeric:tabular-nums;letter-spacing:-.005em}',
    '#fdc *,#fdc *:before,#fdc *:after{box-sizing:border-box;font-style:normal}',
    '#fdc button,#fdc input,#fdc textarea{font:inherit;color:inherit;letter-spacing:inherit}',
    '#fdc button{cursor:pointer;border:0;background:none;padding:0;-webkit-tap-highlight-color:transparent}',
    '#fdc a{color:inherit}',
    '#fdc ::selection{background:var(--inv);color:var(--invt)}',
    '#fdc .w{max-width:1120px;margin:0 auto;padding:0 24px}',
    '#fdc .mono{font-size:12px;font-weight:500}',
    '/* бегущая строка */',
    '#fdc .tick{height:34px;background:#1C1C1A;color:#EEEEEA;overflow:hidden;display:flex;align-items:center;white-space:nowrap;font-size:12px;font-weight:500;}',
    '#fdc .tick .tr{display:inline-flex;animation:fdc-mq 40s linear infinite;will-change:transform}',
    '#fdc .tick:hover .tr{animation-play-state:paused}',
    '#fdc .tick span{display:inline-flex;align-items:center;gap:22px;padding-right:22px}',
    '#fdc .tick i{width:5px;height:5px;border-radius:50%;background:#7E8C3C;flex:none}',
    '@keyframes fdc-mq{to{transform:translateX(-50%)}}',
    '/* шапка */',
    '#fdc .top{position:sticky;top:0;z-index:30;background:var(--topbg);backdrop-filter:saturate(1.4) blur(18px);-webkit-backdrop-filter:saturate(1.4) blur(18px);border-bottom:1px solid transparent;transition:border-color .35s,background .35s}',
    '#fdc .top.sc{border-color:var(--line)}',
    '#fdc .top .w{display:flex;align-items:center;gap:12px;height:64px}',
    '#fdc .brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink);white-space:nowrap}',
    '#fdc .brand .bs{font-weight:800;font-size:21px;letter-spacing:-.06em;line-height:1}',
    '#fdc .brand svg.dm{height:15px;width:auto;display:block}',
    '#fdc .brand .bt2{font-weight:400;font-size:21px;letter-spacing:-.04em;line-height:1;color:var(--mut);transition:color .3s}#fdc .brand:hover .bt2{color:var(--ink)}',
    '#fdc .brand svg.dm circle{fill:var(--ink);transition:transform .5s var(--e);transform-box:fill-box;transform-origin:center}',
    '#fdc .brand:hover svg.dm circle{transform:scale(.6)}',
    '#fdc .mark{display:none}',
    '#fdc .navr{display:flex;gap:4px;padding:0 0 10px;margin-top:-6px}',
    '#fdc .navr a{position:relative;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:11px;font-size:14px;font-weight:600;color:var(--mut);text-decoration:none;transition:color .25s,background .25s}',
    '#fdc .navr a:hover{color:var(--ink);background:var(--card)}',
    '#fdc .navr a.on{color:var(--invt);background:var(--inv)}',
    '#fdc .navr a b{font-weight:500;opacity:.6;font-size:12.5px}',
    '#fdc .hday{display:flex;align-items:baseline;gap:10px;margin:30px 0 10px;font-size:13px;color:var(--mut);font-weight:600}',
    '#fdc .hday:after{content:"";flex:1;height:1px;background:var(--line)}',
    '#fdc .hday b{color:var(--ink);font-size:15px}',
    '#fdc .hlist{background:var(--sf);border-radius:24px;overflow:hidden}',
    '#fdc .hr{display:grid;grid-template-columns:58px minmax(0,1fr) auto;gap:4px 16px;align-items:center;width:100%;text-align:left;padding:15px 20px;border-top:1px solid var(--line);transition:background .25s;animation:fdc-up .45s var(--e) both}',
    '#fdc .hr:first-child{border-top:0}',
    '#fdc button.hr:hover{background:var(--card)}',
    '#fdc .hr .tm{font-size:14px;font-weight:600;color:var(--mut);grid-row:1/3}',
    '#fdc .hr .tt{font-weight:600;letter-spacing:-.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#fdc .hr .ts{font-size:13px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;grid-column:2}',
    '#fdc .hr .hv{grid-row:1/3;grid-column:3;text-align:right;font-weight:650;letter-spacing:-.02em;white-space:nowrap}',
    '#fdc .hr .hv small{display:block;font-size:12.5px;font-weight:500;color:var(--mut);letter-spacing:0}',
    '#fdc .hr.gone{opacity:.5}',
    '#fdc .hr.gone.arch{opacity:.8;cursor:pointer}#fdc .hr.gone.arch .ts{color:var(--acc,inherit)}',
    '@media(max-width:600px){#fdc .hr{grid-template-columns:46px minmax(0,1fr) auto;padding:14px 16px;gap:3px 10px}#fdc .navr{padding-bottom:8px}}',
    '#fdc .sp{flex:1}',
    '#fdc .pst{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:12px;background:transparent;font-size:12px;font-weight:500;color:var(--ink);transition:background .25s;max-width:52vw}',
    '#fdc .pst:hover{background:var(--card)}',
    '#fdc .pst span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#fdc .dot{width:7px;height:7px;border-radius:50%;background:var(--mut2);flex:none;transition:background .3s}',
    '#fdc .dot.ok{background:var(--olive)}#fdc .dot.err{background:var(--bad)}#fdc .dot.load{background:#C9A23C;animation:fdc-pulse 1s ease-in-out infinite}',
    '@keyframes fdc-pulse{50%{opacity:.3}}',
    '/* кнопки */',
    '#fdc .btn{text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:9px;height:44px;padding:0 22px;border-radius:16px;font-weight:600;font-size:14px;letter-spacing:-.01em;transition:transform .2s var(--e),background .25s,box-shadow .25s,opacity .2s,color .2s;white-space:nowrap}',
    '#fdc .btn:active{transform:scale(.96)}',
    '#fdc .btn.pri{background:var(--inv);color:var(--invt)}#fdc .btn.pri:hover{background:var(--inv);opacity:.86}',
    '#fdc .btn.sec{background:var(--card);color:var(--ink)}#fdc .btn.sec:hover{background:var(--card2)}',
    '#fdc .btn.gh{color:var(--mut);padding:0 12px}#fdc .btn.gh:hover{color:var(--ink);background:var(--card)}',
    '#fdc .btn.dang{color:var(--bad)}#fdc .btn.dang:hover{background:var(--badb)}',
    '#fdc .btn[disabled]{opacity:.4;pointer-events:none}',
    '#fdc .ib{width:40px;height:40px;border-radius:14px;display:grid;place-items:center;color:var(--ink);transition:background .25s,transform .2s var(--e);flex:none}',
    '#fdc .ib:hover{background:var(--card)}#fdc .ib:active{transform:scale(.9)}',
    '#fdc .lnk{color:var(--ink);font-weight:600;text-decoration:underline;text-decoration-color:var(--mut2);text-underline-offset:3px;transition:text-decoration-color .2s}',
    '#fdc .lnk:hover{text-decoration-color:var(--ink)}',
    '/* страницы и появление */',
    '#fdc .pg{animation:fdc-in .55s var(--e) both;padding-bottom:120px}',
    '#fdc .pg.back{animation-name:fdc-inb}',
    '@keyframes fdc-in{from{opacity:0;transform:translateY(14px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}',
    '@keyframes fdc-inb{from{opacity:0;transform:translateY(-10px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}',
    '@keyframes fdc-up{from{opacity:0;transform:translateY(18px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}',
    '#fdc h1{font-size:44px;line-height:1.02;letter-spacing:-.045em;margin:0;font-weight:650}',
    '#fdc h2{font-size:24px;letter-spacing:-.035em;margin:0;font-weight:650;line-height:1.1}',
    '#fdc .mut{color:var(--mut)}#fdc .sm{font-size:13px}',
    '/* главная */',
    '#fdc .hero{text-align:center;padding:56px 0 8px;animation:fdc-up .7s var(--e) both}',
    '#fdc .hero .kick{font-size:12px;font-weight:500;color:var(--mut);margin-top:18px}',
    '#fdc .hero h1{font-size:56px;max-width:780px;margin:14px auto 0}',
    '#fdc .dmx{display:block;margin:0 auto;height:62px;width:auto}',
    '#fdc .dmx circle{fill:var(--ink);transform-box:fill-box;transform-origin:center;animation:fdc-dot 2.8s var(--e) infinite}',
    '@keyframes fdc-dot{0%,100%{transform:scale(1)}50%{transform:scale(.35)}}',
    '#fdc .drop{position:relative;margin:24px 0 8px;border-radius:32px;background:var(--dropbg);padding:56px 24px 52px;text-align:center;overflow:hidden;transition:transform .45s var(--e),box-shadow .45s;animation:fdc-up .7s .08s var(--e) both}',
    '#fdc .drop:before{content:"";position:absolute;inset:12px;border-radius:22px;border:1.5px dashed rgba(22,22,22,.14);pointer-events:none;transition:border-color .3s,inset .4s var(--e)}',
    '#fdc .drop.on{transform:scale(1.012);box-shadow:0 30px 60px -30px rgba(0,0,0,.35)}',
    '#fdc .drop.on:before{border-color:var(--ink);inset:8px}',
    '#fdc .drop .ic{width:60px;height:60px;border-radius:20px;background:var(--inv);color:var(--invt);display:grid;place-items:center;margin:0 auto 18px;transition:transform .45s var(--e)}',
    '#fdc .drop.on .ic{transform:translateY(-6px) rotate(-6deg)}',
    '#fdc .drop b{display:block;font-size:26px;letter-spacing:-.04em;font-weight:650;margin-bottom:6px}',
    '#fdc .drop .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:24px}',
    '#fdc .drop .btn.sec{background:var(--glass)}#fdc .drop .btn.sec:hover{background:var(--fld)}',
    '#fdc .bar{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;margin:56px 0 18px}',
    '#fdc .bar h2{font-size:32px}',
    '#fdc .bar h2 .mut{font-size:14px;font-weight:500;vertical-align:super;margin-left:2px}',
    '#fdc .find{position:relative;flex:1;max-width:340px;min-width:180px;margin-left:auto}',
    '#fdc .find svg{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--mut2);pointer-events:none}',
    '#fdc .inp{width:100%;height:46px;border-radius:14px;border:1px solid transparent;background:var(--card);padding:0 16px;outline:0;transition:border-color .25s,box-shadow .25s,background .25s}',
    '#fdc .find .inp{padding-left:42px;height:44px}',
    '#fdc .srt{position:relative;display:inline-flex;align-items:center;margin-left:auto;height:44px;border-radius:40px;background:var(--sf,var(--card));border:1px solid var(--gb,transparent);color:var(--ink);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}',
    '#fdc .srt svg{position:absolute;left:14px;pointer-events:none;color:var(--mut2)}',
    '#fdc .srt select{appearance:none;-webkit-appearance:none;border:0;background:transparent;color:inherit;font:inherit;font-size:14px;font-weight:600;height:100%;padding:0 34px 0 38px;border-radius:40px;cursor:pointer;outline:none;max-width:280px}',
    '#fdc .srt:after{content:"";position:absolute;right:15px;top:50%;width:7px;height:7px;border-right:2px solid var(--mut2);border-bottom:2px solid var(--mut2);transform:translateY(-70%) rotate(45deg);pointer-events:none}',
    '#fdc .srt select:focus-visible{box-shadow:0 0 0 2px var(--ink) inset}#fdc .srt option{color:#1a1a1a;background:#fff}#fdc.dark .srt option{color:#F3EEE7;background:#2a2622}',
    '#fdc .lhd .srt{margin-left:0}#fdc .lhd .srt.act{box-shadow:inset 0 0 0 1.5px var(--ink)}#fdc .lsre{height:44px;padding:0 16px;border-radius:40px;background:var(--inv);color:var(--invt);font-size:13px;font-weight:600;white-space:nowrap}#fdc .lsre svg{display:none}#fdc .lsre[hidden]{display:none}@media(min-width:601px) and (max-width:1080px){#fdc .lhd .srt select{max-width:200px;text-overflow:ellipsis}#fdc .lsre{width:44px;padding:0;display:grid;place-items:center}#fdc .lsre span{display:none}#fdc .lsre svg{display:block}}',
    '#fdc .ths{position:relative;color:inherit;font-weight:inherit;text-align:inherit;border-radius:6px;transition:color .2s}#fdc .ths:hover,#fdc .ths.on{color:var(--ink)}#fdc .ths:focus-visible{outline:2px solid var(--ink);outline-offset:3px}',
    '#fdc .ths svg{position:absolute;top:50%;left:100%;margin:-6px 0 0 3px;width:12px;height:12px;opacity:0;transition:opacity .2s,transform .3s var(--e)}#fdc .r>.ths svg{left:auto;right:100%;margin:-6px 3px 0 0}#fdc .ths:hover svg{opacity:.45}#fdc .ths.on svg{opacity:1}#fdc .ths.up svg{transform:rotate(180deg)}',
    '#fdc .srt + .find{margin-left:0}#fdc .pill.so{background:var(--inv);color:var(--invt)}',
    '#fdc textarea.inp{height:auto;min-height:200px;padding:14px 16px;resize:vertical;line-height:1.45;font-size:13px}',
    '#fdc .inp:focus{background:var(--fld);border-color:var(--ink);box-shadow:0 0 0 4px var(--acs)}',
    '#fdc .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px}',
    '#fdc .card{position:relative;display:flex;flex-direction:column;gap:16px;text-align:left;width:100%;background:var(--sf);border-radius:var(--r);padding:22px;transition:transform .45s var(--e),box-shadow .45s var(--e);animation:fdc-up .6s var(--e) both}',
    '@media(hover:hover){#fdc .card:hover{transform:translateY(-4px);box-shadow:0 26px 50px -30px rgba(0,0,0,.35)}}',
    '#fdc .card:active{transform:scale(.985);transition-duration:.12s}',
    '#fdc .card.gone{opacity:.55}',
    '#fdc .card.fresh{box-shadow:0 0 0 2px #7E8C3C inset}#fdc .pill.nw{background:#E9EFDD;color:#3E6B23;font-weight:650;display:inline-flex;align-items:center;gap:6px}#fdc .pill.nw i{width:7px;height:7px;border-radius:50%;background:#7E8C3C;animation:fdc-nw 1.6s ease-in-out infinite}@keyframes fdc-nw{50%{opacity:.35}}#fdc .hst .nw b{color:#3E6B23}#fdc .hst .nw:not(.on){color:#3E6B23}',
    '#fdc .card .t{font-weight:650;font-size:19px;line-height:1.15;letter-spacing:-.03em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '#fdc .card .c{font-size:12.5px;color:var(--mut);margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#fdc .card .nums{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:auto}',
    '#fdc .card .nums small{display:block;font-size:12.5px;color:var(--mut);margin-bottom:4px}',
    '#fdc .card .nums b{font-size:22px;letter-spacing:-.04em;font-weight:650}',
    '#fdc .prog{height:3px;border-radius:3px;background:var(--card);overflow:hidden}',
    '#fdc .prog i{display:block;height:100%;border-radius:3px;background:var(--inv);transition:width .8s var(--e)}',
    '#fdc .pill{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border-radius:9px;font-size:12.5px;font-weight:500;background:var(--card);color:var(--ink2);white-space:nowrap}',
    '#fdc .pill.hot{background:var(--badb);color:var(--bad)}#fdc .pill.soon{background:var(--warnb);color:var(--warn)}#fdc .pill.ok{background:var(--okb);color:var(--ok)}#fdc .pill.gone{color:var(--mut2)}',
    '#fdc .pos{color:var(--ok)}#fdc .neg{color:var(--bad)}',
    '#fdc .empty{text-align:center;color:var(--mut);padding:44px 10px;font-size:15px}',
    '/* расчёт */',
    '#fdc .head{padding:20px 0 6px;display:flex;gap:10px;align-items:flex-start;animation:fdc-up .6s var(--e) both}',
    '#fdc .head .tx{flex:1;min-width:0}',
    '#fdc .head h1{font-size:46px}',
    '#fdc .numc{display:inline-flex;align-items:center;gap:2px}#fdc .numc button{display:inline-grid;place-items:center;width:34px;height:34px;margin:-9px 0;padding:0;border:0;border-radius:10px;background:none;color:var(--mut);cursor:pointer;transition:color .2s,background .2s}#fdc .numc button:hover{color:var(--ink);background:var(--card2)}#fdc .numc button:active{transform:scale(.92)}#fdc .numc svg{width:16px;height:16px}',
    '#fdc .head .meta{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin-top:14px;font-size:12px;color:var(--mut)}',
    '#fdc .backl{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:500;color:var(--ink);height:34px;margin:18px 0 0 -10px;padding:0 12px 0 8px;border-radius:12px;transition:background .25s}',
    '#fdc .backl:hover{background:var(--card)}',
    '#fdc .backl svg{transition:transform .3s var(--e)}#fdc .backl:hover svg{transform:translateX(-3px)}',
    '#fdc .panel{background:var(--sf);border-radius:32px;padding:28px;margin-top:22px;animation:fdc-up .65s .06s var(--e) both}',
    '#fdc .cutrow{display:flex;align-items:center;gap:14px;flex-wrap:wrap}',
    '#fdc .cutrow .l{font-size:12px;font-weight:500}',
    '#fdc .cutbox{display:inline-flex;align-items:baseline;height:52px;border-radius:16px;background:var(--card);padding:0 16px 0 6px;font-weight:650;font-size:26px;letter-spacing:-.04em;transition:box-shadow .25s,background .25s;align-items:center}',
    '#fdc .cutbox:focus-within{background:var(--fld);box-shadow:inset 0 0 0 2px var(--ink)}',
    '#fdc .cutbox input{width:84px;border:0;background:none;outline:0;text-align:right;font-weight:650;font-size:26px;letter-spacing:-.04em;padding:0 2px}',
    '#fdc .quick{display:flex;gap:6px;margin-left:auto;flex-wrap:wrap}',
    '#fdc .quick button{height:34px;padding:0 12px;border-radius:11px;font-size:12px;font-weight:500;color:var(--ink);background:var(--card);transition:background .25s,color .25s,transform .2s var(--e)}',
    '#fdc .quick button:hover{background:var(--card2)}#fdc .quick button.on{background:var(--inv);color:var(--invt)}#fdc .quick button:active{transform:scale(.92)}',
    '#fdc .rng{position:relative;margin:30px 0 8px;height:30px}',
    '#fdc .rng input{-webkit-appearance:none;appearance:none;position:absolute;inset:0;width:100%;height:30px;background:none;margin:0;outline:0;cursor:pointer;touch-action:pan-y}',
    '#fdc .rng .tr{position:absolute;left:0;right:0;top:13px;height:4px;border-radius:4px;background:var(--card);pointer-events:none}',
    '#fdc .rng input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;border-radius:50%;background:var(--fld);border:2px solid var(--ink);box-shadow:0 4px 14px -4px rgba(0,0,0,.35);transition:transform .2s var(--e),box-shadow .2s}',
    '#fdc .rng input:active::-webkit-slider-thumb{transform:scale(1.15);box-shadow:0 0 0 10px var(--acs),0 4px 14px -4px rgba(0,0,0,.35)}',
    '#fdc .rng input::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:var(--fld);border:2px solid var(--ink);box-shadow:0 4px 14px -4px rgba(0,0,0,.35)}',
    '#fdc .rng input::-moz-range-track{background:none}',
    '#fdc .rng .be{position:absolute;top:-4px;width:2px;height:38px;margin-left:-1px;background:var(--bad);border-radius:2px;pointer-events:none;transition:left .35s var(--e),opacity .35s}',
    '#fdc .scale{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mut2);padding:0 4px}',
    '#fdc .bel{margin-top:14px;font-size:15px;color:var(--mut);min-height:22px}',
    '#fdc .advc{margin-top:8px;font-size:14px;line-height:1.5}#fdc .advc:empty{display:none}#fdc .advc .lnkb{margin-left:6px}',
    '#fdc .adv{display:inline-flex;align-items:center;gap:6px;font-weight:650;font-size:13px;padding:3px 10px;border-radius:999px;background:var(--card)}#fdc .adv i{width:8px;height:8px;border-radius:50%;background:currentColor}',
    '#fdc .adv.hi{background:var(--okb);color:var(--ok)}#fdc .adv.mid{background:var(--warnb);color:var(--warn)}#fdc .adv.lo{background:var(--badb);color:var(--bad)}',
    '#fdc .pkadv{margin:10px 0 2px;font-size:14px;line-height:1.5}#fdc .pkadv .mut.sm{margin-top:3px}',
    '#fdc .pkseen{display:flex;align-items:center;gap:6px 10px;flex-wrap:wrap;margin:10px 0}#fdc .pill.seen{background:#E4E0F5;color:#4B3F8F;font-weight:650}#fdc.dark .pill.seen{background:rgba(160,146,240,.2);color:#C9C0FA}#fdc .mkc.seen{box-shadow:0 0 0 2px #8D80D6 inset}',
    '#fdc .hcb{margin-top:14px;padding-top:12px;border-top:1px solid var(--ln,rgba(0,0,0,.08));font-size:14px;line-height:1.45}#fdc .hcb:empty{display:none}',
    '#fdc .hch{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px}#fdc .hch b{font-size:15px}',
    '#fdc .hcsum{margin:0 0 8px}#fdc .hcl{display:flex;flex-direction:column;gap:4px}',
    '#fdc .hcr{display:grid;grid-template-columns:76px 1fr auto;gap:2px 10px;align-items:baseline;padding:7px 8px;border-radius:10px;cursor:pointer;text-align:left;background:transparent;border:0;color:inherit;font:inherit;width:100%}',
    '#fdc .hcr:hover{background:var(--glass,rgba(0,0,0,.04))}#fdc .hcr .d{opacity:.65;font-size:13px}#fdc .hcr .t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#fdc .hcr .c{font-weight:600;white-space:nowrap}#fdc .hcr .s{grid-column:2/4;font-size:12.5px;opacity:.7}',
    '#fdc .hcf{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}',
    '@media(max-width:600px){#fdc .hcr{grid-template-columns:62px 1fr auto;padding:7px 4px}}',
    '#fdc .outb{margin:14px 0 0;padding:16px 18px;border-radius:20px;background:var(--card)}#fdc .outh{display:flex;align-items:center;gap:12px;flex-wrap:wrap}#fdc .outh .hst{margin:0}',
    '#fdc .outf{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px;align-items:flex-end}#fdc .outf label{display:flex;flex-direction:column;gap:4px}#fdc .outf label.wide{flex:1;min-width:220px}#fdc .outf small{color:var(--mut);font-size:12px}',
    '#fdc .outf .cutbox{height:42px;font-size:20px;background:var(--sf)}#fdc .outf .cutbox input{width:64px;font-size:20px}#fdc .outb .hst button.on{background:var(--inv);color:var(--invt)}',
    '#fdc .bel b{color:var(--ink);font-weight:650}',
    '#fdc .tiles{display:grid;grid-template-columns:repeat(3,1fr) 1.4fr;gap:10px;margin-top:22px}',
    '#fdc .tile{position:relative;text-align:left;background:var(--card);border-radius:20px;padding:16px 16px 15px;min-width:0;transition:background .3s,transform .25s var(--e),box-shadow .3s;animation:fdc-up .6s var(--e) both}',
    '#fdc .tiles .tile:nth-child(2){animation-delay:.04s}#fdc .tiles .tile:nth-child(3){animation-delay:.08s}#fdc .tiles .tile:nth-child(4){animation-delay:.12s}#fdc .tiles .tile:nth-child(5){animation-delay:.16s}',
    '#fdc button.tile{display:flex;flex-direction:column;justify-content:flex-start}',
    '#fdc button.tile:hover{background:var(--card2)}#fdc button.tile:active{transform:scale(.975)}',
    '#fdc .tile small{display:block;font-size:12.5px;font-weight:500;color:var(--mut);margin-bottom:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#fdc .tile b{display:block;font-size:24px;letter-spacing:-.045em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:650}',
    '#fdc .tile em{display:block;font-style:normal;font-size:12.5px;color:var(--mut);margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#fdc .tile input{width:100%;border:0;background:none;outline:0;font-size:24px;font-weight:650;letter-spacing:-.045em;padding:0}',
    '#fdc .tin{display:flex;align-items:baseline;gap:4px}#fdc .tin span{font-size:24px;font-weight:650;flex:none}',
    '#fdc .tin input.long{font-size:22px!important;letter-spacing:-.03em}',
    '#fdc .tile.edit{cursor:text}#fdc .tile.edit:focus-within{background:var(--fld);box-shadow:inset 0 0 0 2px var(--ink)}',
    '#fdc .tile.big{background:var(--inv);color:var(--invt)}',
    '#fdc .tile.big small,#fdc .tile.big em{color:rgba(243,243,239,.6)}',
    '#fdc .tile em.roi{margin-top:2px;font-weight:650}#fdc .tile.big em.roi{color:rgba(243,243,239,.92)}#fdc .tile em.roi[hidden]{display:none}',
    '#fdc button.tile.big:hover{opacity:.86}',
    '#fdc .tile.big b{font-size:32px}',
    '#fdc .tile.big.pos{background:#33521C}#fdc button.tile.big.pos:hover{background:#2A4616}',
    '#fdc .tile.big.neg{background:#8F2715}#fdc button.tile.big.neg:hover{background:#7D2010}',
    '#fdc .note{display:flex;gap:12px;align-items:center;flex-wrap:wrap;border-radius:18px;padding:13px 16px;margin-top:12px;font-size:14px;background:var(--warnb);color:#5A3B05;animation:fdc-up .5s var(--e) both}',
    '#fdc .note.uv{display:block;background:#F6DCD9;color:#6B1A12;border:1px solid #E5A79F;line-height:1.5}#fdc .note.uv b{display:block;margin-bottom:4px;font-size:15px}#fdc .note.uv .uvr{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}#fdc .note.uv .uvr .mi{width:150px;height:36px}#fdc .note.uv .uvx{margin-top:8px;font-size:13px;opacity:.85}#fdc.dark .note.uv{background:#4a2420;color:#f5c9c2;border-color:#7a3a32}',
    '#fdc .note.info{background:var(--card);color:var(--mut)}',
    '#fdc .note .btn{height:36px;border-radius:12px;background:var(--fld)}',
    '#fdc .note .sp{min-width:8px}',
    '/* позиции */',
    '#fdc .lhd{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;margin:56px 0 18px}',
    '#fdc .lhd h2{font-size:32px}',
    '#fdc .lhd h2 .mut{font-size:14px;font-weight:500;vertical-align:super;margin-left:2px}',
    '#fdc .seg{display:inline-flex;background:var(--card);border-radius:14px;padding:4px;position:relative;margin-left:auto}',
    '#fdc .seg button{position:relative;z-index:1;height:34px;padding:0 14px;border-radius:10px;font-weight:500;font-size:12px;color:var(--mut);transition:color .3s}',
    '#fdc .seg button.on{color:var(--invt)}#fdc .seg button b{font-weight:500;opacity:.6;margin-left:5px}',
    '#fdc .seg i{position:absolute;top:4px;bottom:4px;left:0;border-radius:10px;background:var(--inv);transition:transform .45s var(--e),width .45s var(--e)}',
    '#fdc .lines{background:var(--sf);border-radius:28px;overflow:hidden;animation:fdc-up .6s var(--e) both}',
    '#fdc .lr{display:grid;grid-template-columns:minmax(0,1fr) 104px 168px 200px 140px;gap:16px;align-items:center;padding:18px 22px;border-top:1px solid var(--line);transition:background .3s}',
    '#fdc .lr:first-child{border-top:0}',
    '#fdc .lr.th{font-size:12.5px;font-weight:500;color:var(--mut);padding-top:16px;padding-bottom:14px}',
    '#fdc .lr.in{animation:fdc-up .5s var(--e) both}',
    '#fdc .lr.flash{background:var(--card)}',
    '#fdc .lr .r{text-align:right}',
    '#fdc .nm{font-weight:600;line-height:1.25;letter-spacing:-.02em;font-size:15.5px}',
    '#fdc .nm small{display:block;font-weight:400;color:var(--mut);font-size:13px;margin-top:3px;letter-spacing:0}',
    '#fdc .n2{font-size:12.5px;color:var(--mut);margin-top:3px;white-space:nowrap}',
    '#fdc .pp{display:flex;flex-direction:column;align-items:stretch;gap:6px}',
    '#fdc .mi{width:100%;height:42px;border-radius:13px;border:1px solid transparent;background:var(--card);padding:0 30px 0 12px;text-align:right;font-weight:650;font-size:16px;letter-spacing:-.02em;outline:0;transition:border-color .25s,box-shadow .25s,background .35s}',
    '#fdc .miw{position:relative}#fdc .miw:after{content:"₽";position:absolute;right:12px;top:11px;color:var(--mut2);font-weight:600;pointer-events:none}',
    '#fdc .mi:hover{background:var(--card2)}',
    '#fdc .mi:focus{background:var(--fld);border-color:var(--ink);box-shadow:0 0 0 4px var(--acs)}',
    '#fdc .mi::placeholder{color:var(--mut2);font-weight:500;font-size:14px;letter-spacing:0}',
    '#fdc .mi.got{animation:fdc-got 1s ease}',
    '@keyframes fdc-got{0%{background:#DDE6C6}100%{background:var(--card)}}',
    '#fdc .src{display:inline-flex;align-items:flex-start;gap:6px;max-width:100%;font-size:12.5px;font-weight:600;color:var(--mut);border-radius:9px;padding:3px 7px;margin:0 -7px;transition:background .25s,color .25s;text-align:left;line-height:1.3}',
    '#fdc .src:hover{background:var(--card);color:var(--ink)}',
    '#fdc .src span{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}',
    '#fdc .src small{display:block;font-size:12.5px;font-weight:500;color:var(--mut2);margin-top:2px}',
    '#fdc .src .d{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none;opacity:.8;margin-top:5px;align-self:flex-start}',
    '#fdc .src.auto{color:var(--warn)}#fdc .src.find{color:var(--ink);text-decoration:underline;text-decoration-color:var(--mut2);text-underline-offset:3px}',
    '#fdc .pr b{display:block;font-size:17px;letter-spacing:-.03em;font-weight:650;transition:color .3s}',
    '#fdc .mb{height:3px;border-radius:3px;background:var(--card);margin-top:8px;overflow:hidden;display:flex;justify-content:flex-end}',
    '#fdc .mb i{display:block;height:100%;border-radius:3px;background:var(--olive);transition:width .55s var(--e),background .3s}',
    '#fdc .mb i.neg{background:var(--bad)}',
    '#fdc .ul{font-size:12px;color:var(--warn);font-weight:600}',
    '/* описание */',
    '#fdc .hbtn{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 18px;border-radius:15px;font-weight:600;font-size:14px;background:var(--inv);color:var(--invt);transition:transform .2s var(--e),background .25s,opacity .2s;white-space:nowrap}',
    '#fdc .hbtn:hover{opacity:.86}#fdc .hbtn:active{transform:scale(.95)}',
    '#fdc .hbtn .vd{width:7px;height:7px;border-radius:50%;background:var(--mut2)}#fdc .hbtn .vd.ok{background:#9DBB5A}#fdc .hbtn .vd.care{background:#E2B44B}#fdc .hbtn .vd.bad{background:#EF6B53}',
    '#fdc .sh.wide{max-width:940px}',
    '#fdc .vdb{border-radius:22px;padding:18px 20px;background:var(--card);display:flex;gap:12px;align-items:flex-start;font-size:15px;line-height:1.5;animation:fdc-up .5s var(--e) both}',
    '#fdc .vdb.ok{background:var(--okb);color:#25401A}#fdc .vdb.care{background:var(--warnb);color:#523605}#fdc .vdb.bad{background:var(--badb);color:#6E1E12}',
    '#fdc .vdb b{display:block;font-size:12px;font-weight:600;margin-bottom:6px}',
    '#fdc .sum{font-size:18px;line-height:1.5;letter-spacing:-.015em;margin:18px 0 4px}',
    '#fdc .facts{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}',
    '#fdc .fact{background:var(--card);border-radius:16px;padding:12px 14px;min-width:0;animation:fdc-up .5s var(--e) both}',
    '#fdc .fact small{display:block;font-size:12.5px;font-weight:500;color:var(--mut);margin-bottom:5px}',
    '#fdc .fact span{display:block;font-weight:600;line-height:1.35;overflow-wrap:anywhere;letter-spacing:-.01em}',
    '#fdc .h3{font-size:12px;font-weight:500;color:var(--mut);margin:30px 0 12px;display:flex;align-items:center;gap:10px}',
    '#fdc .h3:after{content:"";flex:1;height:1px;background:var(--line)}',
    '#fdc .flag{display:grid;grid-template-columns:8px 1fr;gap:6px 14px;padding:14px 16px;border-radius:18px;background:var(--card);margin-bottom:8px;animation:fdc-up .5s var(--e) both}',
    '#fdc .flag i{width:8px;height:8px;border-radius:50%;margin-top:7px;background:var(--mut2)}',
    '#fdc .flag.red{background:var(--badb)}#fdc .flag.red i{background:var(--bad)}',
    '#fdc .flag.yellow{background:var(--warnb)}#fdc .flag.yellow i{background:#C99520}',
    '#fdc .flag.green{background:var(--okb)}#fdc .flag.green i{background:var(--olive)}',
    '#fdc .flag b{font-size:16px;font-weight:650;letter-spacing:-.02em}#fdc .flag div{grid-column:2;font-size:14px;color:var(--ink2);line-height:1.55}',
    '#fdc .map{height:320px;border-radius:22px;overflow:hidden;background:var(--card);position:relative;z-index:0}',
    '#fdc .map .ms{position:absolute;inset:0;display:grid;place-items:center;color:var(--mut);font-size:14px;text-align:center;padding:20px}',
    '#fdc .pts{display:grid;gap:6px;margin-top:10px}',
    '#fdc .pt{display:grid;grid-template-columns:28px 1fr auto;gap:2px 12px;align-items:center;padding:12px 14px;border-radius:16px;background:var(--card);text-align:left;width:100%;transition:background .25s,transform .2s var(--e)}',
    '#fdc .pt:hover{background:var(--card2)}#fdc .pt:active{transform:scale(.99)}',
    '#fdc .pt .no,#fdc .mk{width:28px;height:28px;border-radius:50%;background:var(--inv);color:var(--invt);display:grid;place-items:center;font-weight:600;font-size:12px}',
    '#fdc .mk{box-shadow:0 6px 16px -4px rgba(0,0,0,.5);border:2px solid var(--fld);width:32px;height:32px}',
    '#fdc .pt b{font-weight:650;letter-spacing:-.01em}#fdc .pt small{grid-column:2;color:var(--mut);font-size:13px}',
    '#fdc .pt a{grid-row:1/3;grid-column:3;font-size:12.5px;font-weight:500;color:var(--ink);text-decoration:none;white-space:nowrap}',
    '#fdc .sec ul{margin:0;padding-left:20px}#fdc .sec li{margin:7px 0;line-height:1.55}',
    '#fdc .sec li::marker{color:var(--mut2)}',
    '#fdc .leaflet-container{font:inherit;background:var(--card)}',
    '/* ТЗ */',
    '#fdc .tzb{display:inline-flex;align-items:center;gap:5px;margin-top:8px;font-size:12.5px;font-weight:500;color:var(--ink);border-radius:9px;padding:4px 8px;margin-left:-8px;transition:background .25s}',
    '#fdc .tzb:hover{background:var(--card)}#fdc .tzb svg{transition:transform .4s var(--e)}#fdc .tzb.on svg{transform:rotate(180deg)}',
    '#fdc .tzw{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s var(--e)}#fdc .tzw.on{grid-template-rows:1fr}',
    '#fdc .tzw>div{overflow:hidden}',
    '#fdc .tz{margin-top:8px;padding:14px 16px;border-radius:16px;background:var(--card);font-size:13.5px;font-weight:400;line-height:1.6;color:var(--ink2);white-space:pre-line;opacity:0;transform:translateY(-6px);transition:opacity .35s,transform .45s var(--e)}',
    '#fdc .tzw.on .tz{opacity:1;transform:none}',
    '#fdc .lr>.c6{grid-column:1/-1;margin-top:-16px}#fdc .lr>.c6 .tz{margin-top:14px;max-width:860px}',
    '/* окна */',
    '#fdc .ov{position:fixed;inset:0;z-index:100;background:rgba(20,20,18,.32);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;animation:fdc-fade .3s ease both}',
    '#fdc .ov.out{animation:fdc-fadeo .25s ease both}',
    '@keyframes fdc-fade{from{opacity:0}}@keyframes fdc-fadeo{to{opacity:0}}',
    '#fdc .sh{width:100%;max-width:580px;max-height:min(800px,calc(100vh - 40px));display:flex;flex-direction:column;background:var(--bg);border-radius:30px;box-shadow:0 40px 100px -30px rgba(0,0,0,.45);animation:fdc-pop .5s var(--e) both;overflow:hidden}',
    '#fdc .ov.out .sh{animation:fdc-popo .25s ease both}',
    '@keyframes fdc-pop{from{opacity:0;transform:translateY(22px) scale(.97);filter:blur(4px)}}@keyframes fdc-popo{to{opacity:0;transform:translateY(12px) scale(.98)}}',
    '#fdc .sh .hd{display:flex;align-items:flex-start;gap:12px;padding:26px 26px 14px}',
    '#fdc .sh .hd .tx{flex:1;min-width:0}',
    '#fdc .sh .hd h2{font-size:26px}',
    '#fdc .sh .bd{padding:0 26px 22px;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}',
    '#fdc .sh .ft{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;padding:16px 26px;border-top:1px solid var(--line)}',
    '#fdc .tabs{display:flex;gap:6px;margin:14px 0 4px;flex-wrap:wrap}',
    '#fdc .tabs button{height:32px;padding:0 13px;border-radius:10px;font-size:12.5px;font-weight:500;color:var(--ink);background:var(--card);transition:background .25s,color .25s}',
    '#fdc .tabs button.on{background:var(--inv);color:var(--invt)}',
    '#fdc .opt{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;width:100%;text-align:left;padding:13px 14px;border-radius:16px;transition:background .2s,transform .2s var(--e);animation:fdc-up .35s var(--e) both}',
    '#fdc .opt:hover,#fdc .opt.kb{background:var(--card)}#fdc .opt:active{transform:scale(.99)}',
    '#fdc .opt .on1{font-weight:600;line-height:1.3;letter-spacing:-.01em}',
    '#fdc .opt .on2{font-size:12.5px;color:var(--mut);grid-column:1}',
    '#fdc .opt .op{text-align:right;font-weight:650;white-space:nowrap;letter-spacing:-.02em}',
    '#fdc .opt .op small{display:block;font-weight:600;font-size:12px;letter-spacing:0}',
    '#fdc .opt.cur{box-shadow:inset 0 0 0 2px var(--ink)}',
    '#fdc .webq{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;padding:11px 14px;border-radius:14px;background:var(--card);color:var(--ink);font-size:13.5px;font-weight:500;text-align:left;transition:background .2s}',
    '#fdc .webq:hover{background:var(--fld)}#fdc .webq svg{flex:none;opacity:.8}#fdc .webq b{font-weight:700}',
    '#fdc .wbig{display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap;border-radius:20px;padding:16px 18px;background:var(--card)}',
    '#fdc .wbig>div{display:flex;flex-direction:column;gap:4px}#fdc .wbig b{font-size:28px;font-weight:700;letter-spacing:-.03em}#fdc .wbig .pu{font-size:15px;font-weight:500;color:var(--mut)}',
    '#fdc .opt.wo{cursor:default}#fdc .opt.wo.off{opacity:.62}#fdc .wwhy{margin-top:4px;color:var(--mut);line-height:1.4}',
    '#fdc .wact{display:flex;gap:16px;align-items:center;margin-top:6px;flex-wrap:wrap}#fdc .wact .lnk{font-size:12.5px}',
    '#fdc .note.um{display:block}#fdc .note.um .umt{line-height:1.5}#fdc .note.um .umt b{display:block;margin-bottom:4px}',
    '#fdc .umr{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:10px}#fdc .umr>span:first-child{margin-right:4px;font-weight:600}',
    '#fdc .umr button[data-use]{height:32px;padding:0 12px;border-radius:10px;background:var(--fld);font-size:13px;font-weight:600;color:inherit}#fdc .umr button[data-use].on{background:var(--inv);color:var(--invt)}',
    '#fdc .umr .mi{width:56px;height:32px;text-align:right}#fdc .umw{margin-top:10px;font-size:13px;opacity:.9}#fdc .umw.neg{color:var(--bad);font-weight:600}',
    '#fdc .pkcalc{display:flex;flex-direction:column;gap:6px;padding:22px 20px;border-radius:20px;background:var(--card);margin-top:6px}',
    '#fdc .pkcalc i{display:block;height:6px;border-radius:3px;background:var(--fld);overflow:hidden;margin-top:8px}#fdc .pkcalc u{display:block;height:100%;background:var(--inv);border-radius:3px;transition:width .2s}',
    '#fdc .wdock{position:fixed;left:16px;bottom:24px;z-index:60;display:flex;flex-direction:column;gap:8px;max-width:min(340px,calc(100vw - 32px))}',
    '#fdc .wj{display:flex;align-items:center;border-radius:16px;background:var(--inv);color:var(--invt);box-shadow:0 18px 40px -16px rgba(0,0,0,.5);animation:fdcUp .35s var(--e)}',
    '#fdc .wjo{flex:1;display:flex;align-items:center;gap:12px;padding:11px 8px 11px 14px;text-align:left;color:inherit;min-width:0}#fdc .wjo>span{display:flex;flex-direction:column;min-width:0}',
    '#fdc .wjo b{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#fdc .wjo small{font-size:12px;opacity:.75}',
    '#fdc .wjx{flex:none;width:36px;height:36px;margin-right:6px;border-radius:10px;color:inherit;opacity:.7;display:grid;place-items:center}#fdc .wjx:hover{opacity:1}#fdc .wjx svg{width:14px;height:14px}',
    '#fdc .wsp{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;opacity:.8;animation:fdcSpin .9s linear infinite}',
    '#fdc .wok,#fdc .wer{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700;background:#3f8f5a;color:#fff}#fdc .wer{background:#b4443c}',
    '@keyframes fdcSpin{to{transform:rotate(360deg)}}@keyframes fdcUp{from{opacity:0;transform:translateY(12px)}}',
    '@media(max-width:600px){#fdc .wdock{left:12px;right:12px;max-width:none;bottom:calc(140px + env(safe-area-inset-bottom))}}',
    '#fdc .pager{display:flex;justify-content:center;align-items:center;gap:6px;flex-wrap:wrap;margin-top:20px}',
    '#fdc .pager button{min-width:40px;height:40px;padding:0 10px;border-radius:12px;background:var(--card);color:var(--ink);font-size:14px;font-weight:600;transition:background .2s,opacity .2s}',
    '#fdc .pager button:hover{background:var(--fld)}#fdc .pager button.on{background:var(--inv);color:var(--invt)}#fdc .pager button:disabled{opacity:.35;cursor:default}',
    '#fdc .pager .pgar{font-size:20px;line-height:1}#fdc .pgdots{padding:0 2px;color:var(--mut)}#fdc .pginfo{text-align:center;margin-top:8px}',
    '#fdc .chk{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--mut);cursor:pointer;margin-right:auto}',
    '#fdc .chk input{accent-color:var(--ink);width:16px;height:16px}',
    '#fdc .lab{display:block;font-size:12.5px;font-weight:500;color:var(--mut);margin:18px 0 8px}',
    '#fdc .errt{color:var(--bad);font-size:13px;min-height:18px;margin-top:8px}',
    '#fdc .brk{display:grid;grid-template-columns:1fr auto;gap:11px 16px;font-size:16px;margin-top:8px}',
    '#fdc .brk b{font-weight:650;letter-spacing:-.02em}',
    '#fdc .brk .s{border-top:1px solid var(--line);padding-top:12px;font-weight:650}',
    '/* уведомление и плавающая плашка */',
    '#fdc .cmenu{position:fixed;z-index:210;min-width:290px;max-width:360px;max-height:calc(100vh - 16px);overflow:auto;padding:6px;border-radius:16px;background:var(--glass);backdrop-filter:blur(22px) saturate(1.4);-webkit-backdrop-filter:blur(22px) saturate(1.4);border:1px solid var(--line);box-shadow:0 24px 60px -18px rgba(0,0,0,.45),0 2px 8px rgba(0,0,0,.08);color:var(--ink);font-size:13px;animation:fdc-cm .14s ease-out both;transform-origin:top left}',
    '#fdc .cmenu.out{opacity:0;transition:opacity .14s}@keyframes fdc-cm{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}',
    '#fdc .cmt{padding:7px 10px 6px;font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}',
    '#fdc .cmh{padding:6px 10px 3px;font-size:11px;color:var(--mut)}#fdc .cms{height:1px;background:var(--line);margin:5px 4px}',
    '#fdc .cmi{display:flex;align-items:center;justify-content:space-between;gap:14px;width:100%;border:0;background:none;color:inherit;font:inherit;text-align:left;padding:8px 10px;border-radius:10px;cursor:pointer}',
    '#fdc .cmi small{color:var(--mut);font-size:11px;max-width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#fdc .cmi:hover,#fdc .cmi:focus-visible{background:var(--acs);outline:none}#fdc .cmi.dang{color:var(--bad)}#fdc .cmi.dang:hover{background:var(--badb)}',
    '#fdc .cmr{display:flex;flex-wrap:wrap;gap:4px;padding:3px 6px}#fdc .cmr button{border:1px solid var(--line);background:none;color:inherit;font:inherit;font-size:12px;padding:5px 10px;border-radius:999px;cursor:pointer}',
    '#fdc .cmr button:hover,#fdc .cmr button:focus-visible{background:var(--acs);outline:none}#fdc .cmr button.on{background:var(--inv);color:var(--invt);border-color:transparent}',
    '#fdc .cmf{padding:6px 10px 3px;font-size:10px;color:var(--mut2)}@media(hover:none){#fdc .cmf{display:none}#fdc .cmi{padding:11px 12px}}',
    '#fdc .toast{position:fixed;left:50%;bottom:92px;z-index:200;transform:translate(-50%,16px);opacity:0;background:var(--inv);color:var(--invt);padding:12px 18px;border-radius:14px;font-size:12px;font-weight:500;box-shadow:0 18px 40px -16px rgba(0,0,0,.5);transition:opacity .35s,transform .5s var(--e);pointer-events:none;max-width:calc(100vw - 32px)}',
    '#fdc .toast.on{opacity:1;transform:translate(-50%,0)}',
    '#fdc .fpill{position:fixed;left:50%;bottom:22px;z-index:40;transform:translate(-50%,140%);opacity:0;display:flex;align-items:center;gap:12px;height:54px;padding:0 22px;border-radius:18px;background:var(--taupe);color:#F3F1EC;font-size:13px;font-weight:500;white-space:nowrap;box-shadow:0 20px 44px -16px rgba(40,34,26,.6);transition:transform .55s var(--e),opacity .4s,background .4s;max-width:calc(100vw - 28px)}',
    '#fdc .fpill.on{transform:translate(-50%,0);opacity:1}',
    '#fdc .fpill:hover{background:#433C33}',
    '#fdc .fpill .fs{opacity:.45}',
    '#fdc .fpill b{font-weight:600;overflow:hidden;text-overflow:ellipsis}',
    '#fdc .fpill.pos b{color:#C6DA8E}#fdc .fpill.neg b{color:#F4A28F}',
    '#fdc .fpill svg{flex:none;opacity:.8}',
    '#fdc .dragov{position:fixed;inset:12px;z-index:90;border-radius:32px;background:var(--topbg);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:2px dashed var(--ink);display:none;place-items:center;font-size:30px;letter-spacing:-.04em;font-weight:650;color:var(--ink);pointer-events:none}',
    '#fdc .dragov.on{display:grid;animation:fdc-fade .25s both}',
    '#fdc .ld{display:inline-block;width:15px;height:15px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:fdc-spin .7s linear infinite;vertical-align:-3px}',
    '@keyframes fdc-spin{to{transform:rotate(360deg)}}',
    '#fdc .kf{display:grid;grid-template-columns:1fr 1fr 2.2fr;gap:10px;margin-top:22px;animation:fdc-up .6s var(--e) .05s both}',
    '#fdc .kc{background:var(--sf);border-radius:22px;padding:16px 18px;min-width:0}',
    '#fdc .kc small{display:block;font-size:12.5px;font-weight:500;color:var(--mut);margin-bottom:8px}',
    '#fdc .kc>b{display:block;font-size:24px;font-weight:650;letter-spacing:-.04em;white-space:nowrap}',
    '#fdc .kc>em{display:block;font-style:normal;font-size:13px;color:var(--mut);margin-top:4px}',
    '#fdc .kc.hot>b,#fdc .kc.hot>em{color:var(--bad)}#fdc .kc.soon>em{color:var(--warn)}#fdc .kc.gone>b{color:var(--mut2)}',
    '#fdc .kc.ad{display:flex;flex-direction:column;gap:6px}#fdc .kc.ad small{margin-bottom:2px}',
    '#fdc .ar{display:grid;grid-template-columns:24px minmax(0,1fr) auto auto;gap:8px;align-items:center}',
    '#fdc .ar .no{width:24px;height:24px;border-radius:50%;background:var(--inv);color:var(--invt);display:grid;place-items:center;font-weight:600;font-size:11.5px}',
    '#fdc .ar .at{min-width:0}#fdc .ar .at b{display:block;font-weight:600;font-size:14.5px;line-height:1.25;letter-spacing:-.01em}',
    '#fdc .ar .at span{display:block;font-size:12.5px;color:var(--mut);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#fdc .ya{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px;border-radius:12px;background:var(--card);color:var(--ink);font-size:13px;font-weight:600;text-decoration:none;white-space:nowrap;transition:background .25s,transform .2s var(--e)}',
    '#fdc .ya:hover{background:var(--inv);color:var(--invt)}#fdc .ya:active{transform:scale(.94)}',
    '#fdc .arf{display:flex;gap:6px 16px;flex-wrap:wrap}#fdc .arf:empty{display:none}',
    '#fdc .lnkb{display:inline;padding:0;background:none;border:0;font:inherit;font-size:12.5px;font-weight:600;color:var(--ink);text-decoration:underline;text-decoration-color:var(--mut2);text-underline-offset:3px;cursor:pointer}',
    '#fdc .lnkb:hover{text-decoration-color:var(--ink)}#fdc .tile.big .lnkb{color:var(--invt)}',
    '#fdc .strow{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;margin-top:12px;animation:fdc-up .6s var(--e) .1s both}',
    '#fdc .stc{display:flex;gap:6px;flex-wrap:wrap}',
    '#fdc .stc button,#fdc .hst button{height:34px;padding:0 13px;border-radius:11px;font-size:12.5px;font-weight:500;background:var(--card);color:var(--ink2);transition:background .25s,color .25s,transform .2s var(--e)}',
    '#fdc .stc button:hover,#fdc .hst button:hover{background:var(--card2)}#fdc .stc button:active,#fdc .hst button:active{transform:scale(.93)}',
    '#fdc .stc button.on,#fdc .hst button.on{background:var(--inv);color:var(--invt)}',
    '#fdc .stc button.won.on,#fdc .hst button.won.on{background:#33521C}#fdc .stc button.lost.on,#fdc .hst button.lost.on{background:#8F2715}#fdc .stc button.sent.on,#fdc .hst button.sent.on{background:var(--olive)}#fdc .stc button.skip.on,#fdc .hst button.skip.on{background:#7A1F1F;color:#fff}',
    '#fdc .hst.sec{margin:0 0 12px}#fdc .hst.sec button{height:40px;font-size:14px}#fdc .src+.buy,#fdc .buy{display:inline-block;margin-top:4px;font-size:12px;font-weight:600;color:var(--olive);text-decoration:none;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#fdc .buy:hover{text-decoration:underline}',
    '#fdc .hst{display:flex;gap:6px;flex-wrap:wrap;margin:-4px 0 16px}#fdc .hst b{font-weight:500;opacity:.55;margin-left:6px}',
    '#fdc .pill.st.go{background:var(--inv);color:var(--invt)}#fdc .pill.st.sent{background:#E5E9D3;color:#4A5420}#fdc .pill.st.won{background:var(--okb);color:var(--ok)}#fdc .pill.st.lost{background:var(--badb);color:var(--bad)}#fdc .pill.st.skip{background:#7A1F1F;color:#fff}#fdc .card.skip{box-shadow:var(--gsh),0 0 0 2px #7A1F1F inset;background-image:linear-gradient(rgba(122,31,31,.07),rgba(122,31,31,.07))}#fdc .card.skip .t{color:#7A1F1F}#fdc .card.sgo{box-shadow:var(--gsh),0 0 0 2px #8DBA6A inset;background-image:linear-gradient(rgba(110,170,80,.10),rgba(110,170,80,.10))}#fdc .card.snone{box-shadow:var(--gsh),0 0 0 2px #E2C86A inset;background-image:linear-gradient(rgba(235,200,80,.11),rgba(235,200,80,.11))}#fdc .card.snone.fresh{box-shadow:var(--gsh),0 0 0 2px var(--olive) inset}',
    '#fdc textarea.inp.nt{flex:1;min-width:240px;min-height:34px;height:34px;padding:7px 13px;border-radius:11px;font-size:13.5px;line-height:1.4;resize:none;background:var(--sf)}',
    '#fdc .tgm{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px;font-size:13px;color:var(--mut)}#fdc .tgm:empty{display:none}',
    '#fdc .tgm span{margin-right:4px}#fdc .tgm button{height:30px;padding:0 11px;border-radius:10px;font-size:12px;font-weight:500;background:var(--card);color:var(--ink);transition:background .25s,transform .2s var(--e)}',
    '#fdc .tgm button:hover{background:var(--card2)}#fdc .tgm button:active{transform:scale(.93)}#fdc .tgm button[disabled]{opacity:.45}',
    '#fdc .cpl{height:42px;margin-left:auto;padding:0 14px;border-radius:14px}#fdc .cpl+.seg{margin-left:0}',
    '@media(max-width:600px){#fdc .kc{padding:14px 14px;border-radius:20px}#fdc .kc>b{font-size:18px;white-space:normal}#fdc .ar .at b{font-size:13.5px}#fdc .ar{grid-template-columns:24px minmax(0,1fr) auto auto;gap:6px}#fdc .ya{width:40px;padding:0;justify-content:center}#fdc .ya span{display:none}#fdc .nt{min-width:0;flex-basis:100%}#fdc .stc{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:0 14px;width:calc(100% + 28px)}#fdc .stc button{flex:none}#fdc .cpl{margin-left:0}#fdc .cpl span{display:none}}',
    '#fdc .pill[hidden]{display:none}',
    '#fdc .hbtn.ai{background:var(--card);color:var(--ink)}#fdc .hbtn.ai:hover{background:var(--card2)}#fdc .hbtn.ai svg{color:var(--olive)}',
    '#fdc .qew{display:flex;align-items:center;gap:6px}#fdc .qew .qi{width:96px;height:36px;font-size:14px;background:var(--warnb);border-radius:10px;padding:0 10px}',
    '#fdc .qew span{color:var(--mut)}#fdc .qen{display:block;font-size:11.5px;color:var(--warn);margin-top:4px}',
    '#fdc .aihome{margin-top:16px;font-size:13px;color:var(--mut);display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}',
    '#fdc .aihome .dt{width:7px;height:7px;border-radius:50%;background:var(--mut2)}#fdc .aihome .dt.on{background:var(--olive)}',
    '#fdc .aim{display:grid;gap:6px}#fdc .aim button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:12px 14px;border-radius:14px;background:var(--card);transition:background .25s,box-shadow .25s}',
    '#fdc .aim button span{font-size:12.5px;color:var(--mut)}#fdc .aim button.on{background:var(--fld);box-shadow:inset 0 0 0 2px var(--ink)}',
    '#fdc .aimeta{margin-top:18px;font-size:12.5px;color:var(--mut)}',
    '#fdc .aip{display:flex;gap:22px;align-items:center;padding:8px 0}',
    '#fdc .aiorb{position:relative;width:64px;height:64px;flex:none}',
    '#fdc .aiorb i{position:absolute;inset:0;border-radius:50%;border:2px solid var(--olive);opacity:0;animation:fdc-orb 2.4s var(--e) infinite}',
    '#fdc .aiorb i:nth-child(2){animation-delay:.8s}#fdc .aiorb i:nth-child(3){animation-delay:1.6s}',
    '@keyframes fdc-orb{0%{transform:scale(.3);opacity:.9}100%{transform:scale(1);opacity:0}}',
    '#fdc .ais{display:grid;gap:9px;font-size:14px;color:var(--mut2)}#fdc .ais div{display:flex;align-items:center;gap:10px;transition:color .3s}',
    '#fdc .ais span{width:9px;height:9px;border-radius:50%;background:var(--line);flex:none;transition:background .3s}',
    '#fdc .ais .on{color:var(--ink);font-weight:600}#fdc .ais .on span{background:var(--olive);animation:fdc-pulse 1s ease-in-out infinite alternate}',
    '#fdc .ais .ok{color:var(--mut)}#fdc .ais .ok span{background:var(--inv)}#fdc .ais em{font-style:normal;font-weight:500;color:var(--mut)}',
    '@keyframes fdc-pulse{to{transform:scale(1.5);opacity:.6}}',
    '#fdc .lr [data-after] span{display:block}#fdc .lr [data-after] b{white-space:nowrap;font-weight:600;color:var(--ink2)}',
    '@media(max-width:600px){#fdc .lr [data-after] span{font-size:12px}}',
    '/* телефон */',
    '@media(max-width:960px){#fdc .tiles{grid-template-columns:1fr 1fr}#fdc .tiles .tile:first-child,#fdc .tile.big{grid-column:1/-1}}',
    '@media(max-width:820px){',
    '#fdc .lr.th{display:none}',
    '#fdc .lr{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"n n" "q u" "p r" "t t";gap:12px 14px;padding:18px}',
    '#fdc .lr>.c6{grid-area:t}#fdc .lr>.c1{grid-area:n}#fdc .lr>.c2{grid-area:q}#fdc .lr>.c3{grid-area:u;text-align:right}#fdc .lr>.c4{grid-area:p}#fdc .lr>.c5{grid-area:r;align-self:end}',
    '#fdc .lr .lb{display:block;font-size:12.5px;font-weight:500;color:var(--mut2);margin-bottom:4px}}',
    '@media(min-width:821px){#fdc .lr .lb{display:none}}',
    '@media(max-width:600px){',
    '#fdc .w{padding:0 14px}#fdc h1,#fdc .head h1{font-size:30px}#fdc .hero{padding-top:36px}#fdc .hero h1{font-size:36px}',
    '#fdc .brand .bs,#fdc .brand .bt2{font-size:18px}#fdc .brand svg.dm{height:12px}',
    '#fdc .panel{padding:18px;border-radius:26px}#fdc .quick{margin:0 -18px;padding:0 18px;width:calc(100% + 36px);flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#fdc .quick::-webkit-scrollbar{display:none}#fdc .quick button{flex:none}',
    '#fdc .tile b,#fdc .tile input,#fdc .tin span{font-size:20px}#fdc .tile.big b{font-size:28px}',
    '#fdc .ov{align-items:flex-end;padding:0}',
    '#fdc .sh{max-width:none;border-radius:28px 28px 0 0;max-height:92vh;padding-bottom:env(safe-area-inset-bottom)}',
    '@keyframes fdc-pop{from{transform:translateY(100%)}}@keyframes fdc-popo{to{transform:translateY(100%)}}',
    '#fdc .sh .hd{padding:22px 20px 12px}#fdc .sh .bd{padding:0 20px 20px}#fdc .sh .ft{padding:14px 20px}',
    '#fdc .seg{margin-left:0;width:100%}#fdc .seg button{flex:1;padding:0 8px}',
    '#fdc .lhd .srt,#fdc .lsre{order:3}#fdc .lhd .srt{flex:1 1 40%;min-width:0}#fdc .lhd .srt select{min-width:0;text-overflow:ellipsis}#fdc .lsre{height:40px;flex:none}' +
    '#fdc .srt{margin-left:0;order:3;flex:1 1 100%;height:40px}#fdc .srt select{max-width:none;width:100%;font-size:13.5px}#fdc .find{order:2}' +
    '#fdc .find{max-width:none;margin-left:0}#fdc .facts{grid-template-columns:1fr 1fr}#fdc .fact span{font-size:14px}#fdc .map{height:240px}',
    '#fdc .bar h2,#fdc .lhd h2{font-size:26px}#fdc .drop{padding:40px 18px 36px;border-radius:26px}#fdc .drop b{font-size:22px}',
    '#fdc .head{flex-wrap:wrap}#fdc .head .tx{flex-basis:100%}#fdc .head .hbtn{margin-right:auto}',
    '#fdc .toast{bottom:78px}#fdc .sh .hd h2{font-size:22px}#fdc .fpill{bottom:14px;height:50px;padding:0 18px;font-size:12px;gap:10px}',
    '#fdc .tick{height:30px;font-size:12.5px}#fdc .pst{padding:0 10px}}',
    '/* компактные строки товаров */',
    '#fdc .lr{grid-template-columns:minmax(0,1fr) 88px 150px 168px 112px;gap:14px;padding:11px 18px}',
    '#fdc .lr.th{font-size:11.5px;padding-top:12px;padding-bottom:10px}',
    '#fdc .nm{font-size:14px}#fdc .nm small{font-size:12px;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#fdc .tzb{display:flex;width:fit-content;margin-top:3px;font-size:11.5px;padding:2px 6px;margin-left:-6px;color:var(--mut)}#fdc .tzb svg{width:12px;height:12px}',
    '#fdc .lr>.c2,#fdc .lr>.c3{font-size:14px}',
    '#fdc .n2{font-size:11.5px;margin-top:1px}#fdc .lr [data-after] span{line-height:1.35;font-size:11.5px}',
    '#fdc .pp{gap:3px}#fdc .mi{height:34px;border-radius:10px;font-size:14px;padding:0 24px 0 10px}#fdc .miw:after{right:10px;top:8px;font-size:13px}#fdc .mi::placeholder{font-size:12.5px}',
    '#fdc .src{font-size:11.5px;padding:2px 6px;margin:0 -6px}#fdc .src small{font-size:11px;margin-top:0}#fdc .src .d{width:5px;height:5px}',
    '#fdc .pr b{font-size:15px}#fdc .mb{height:2px;margin-top:5px}',
    '#fdc .qew .qi{width:76px;height:30px;font-size:13px;border-radius:9px;padding:0 8px}#fdc .qen{font-size:11px;margin-top:2px}',
    '#fdc .lr>.c6{margin-top:-12px}#fdc .tz{font-size:12.5px;padding:10px 12px;border-radius:12px}',
    '@media(max-width:820px){',
    '#fdc .lr{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"n n" "q u" "p r" "t t";gap:8px 12px;padding:13px 14px;align-items:start}',
    '#fdc .lr .lb{font-size:10.5px;margin-bottom:2px;letter-spacing:.01em}#fdc .lr>.c5{align-self:start;padding-top:16px}#fdc .lr>.c5 .lb,#fdc .lr>.c5 .mb{display:none}#fdc .lr>.c5 b{font-size:15px}',
    '#fdc .qew .qi{width:100%;min-width:0}#fdc .qew{gap:4px}#fdc .qew span{font-size:12px}',
    '#fdc .lr [data-after] span{font-size:10.5px}#fdc .lr>.c6{margin-top:-4px}#fdc .lr>.c2,#fdc .lr>.c3{font-size:13.5px}}',
    '#fdc .card .c.dz{margin-top:2px;font-size:11.5px;color:var(--mut2)}#fdc .head .meta .dz{color:var(--mut2)}',
    '#fdc .stbar{position:fixed;left:50%;bottom:16px;z-index:45;display:flex;padding:4px;border-radius:16px;background:var(--glass);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 14px 34px -14px rgba(0,0,0,.35),inset 0 0 0 1px rgba(0,0,0,.04);transform:translate(-50%,160%);opacity:0;transition:transform .5s var(--e),opacity .35s;width:min(420px,calc(100% - 28px))}',
    '#fdc .stbar.on{transform:translate(-50%,0);opacity:1}',
    '#fdc .stbar button{position:relative;z-index:1;flex:1;height:42px;border-radius:12px;font-size:13.5px;font-weight:600;color:var(--mut);transition:color .3s;white-space:nowrap}',
    '#fdc .stbar button.on{color:var(--invt)}#fdc .stbar button:active{transform:scale(.96)}',
    '#fdc .stbar i{position:absolute;top:4px;bottom:4px;left:0;border-radius:12px;background:var(--inv);opacity:0;transition:transform .45s var(--e),width .45s var(--e),background .3s,opacity .3s}',
    '#fdc .stbar.s-go i{background:#33521C}#fdc .stbar.s-skip i{background:#8A847A}#fdc .stbar.s-think i{background:var(--inv)}',
    '#fdc .totop{position:fixed;right:22px;bottom:26px;z-index:41;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--glass,rgba(255,255,255,.72));color:var(--ink,#1F1B16);border:1px solid rgba(0,0,0,.07);box-shadow:0 10px 26px -12px rgba(40,34,26,.45);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);opacity:0;transform:translateY(16px) scale(.9);pointer-events:none;transition:opacity .3s,transform .4s var(--e),background .2s;cursor:pointer}#fdc .totop.on{opacity:1;transform:none;pointer-events:auto}#fdc .totop:hover{background:#fff}#fdc.dark .totop{background:rgba(40,36,31,.78);color:#E8E2D8;border-color:rgba(255,255,255,.08)}#fdc.dark .totop:hover{background:rgba(60,54,47,.9)}#fdc.hasst .totop{bottom:84px}@media(max-width:600px){#fdc .totop{right:14px;bottom:86px;width:40px;height:40px}#fdc.hasst .totop{bottom:132px}}',
    '#fdc .fdc-osm{filter:grayscale(.55) saturate(.8) brightness(1.04) contrast(.92)}#fdc.dark .fdc-osm{filter:invert(.92) hue-rotate(180deg) grayscale(.5) brightness(.95) contrast(.9)}',
    '#fdc.hasst .fpill{bottom:80px}#fdc.hasst .toast{bottom:136px}#fdc.hasst #fdc-main{padding-bottom:70px}',
    '@media(max-width:600px){#fdc .stbar{bottom:12px}#fdc .stbar button{height:40px;font-size:13px}#fdc.hasst .fpill{bottom:72px}#fdc.hasst .toast{bottom:128px}}',
    '#fdc .cvn{display:block;font-size:11px;color:var(--mut);margin-top:2px;line-height:1.3}',
    '#fdc .sh .hd,#fdc .sh .ft{flex:none}#fdc .sh .bd{flex:1 1 auto;min-height:0}',
    '#fdc .sh .bd.fix{flex:none;overflow:visible;padding-bottom:10px;border-bottom:1px solid var(--line)}#fdc .sh .bd.fix .tabs{margin-bottom:0}',
    '#fdc .sh .bd.res{min-height:160px;padding-top:12px}#fdc .sh .bd.res .lab{margin-top:0}',
    '#fdc .op .pu{font-size:12px;font-weight:500;color:var(--mut)}',
    '@media(max-width:600px){#fdc .sh .bd.fix .tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:12px -20px 0;padding:0 20px}#fdc .sh .bd.fix .tabs button{flex:none}#fdc .sh .bd.fix .tabs::-webkit-scrollbar{display:none}}',
    '#fdc .tile b.long{font-size:20px;letter-spacing:-.04em}#fdc .tile.big b.long{font-size:28px}',
    '#fdc .pm{display:flex;flex-wrap:wrap;align-items:stretch;gap:10px;margin-top:10px}#fdc .pm:empty{display:none}',
    '#fdc .pmh{flex:1 1 100%;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;text-align:left;font-size:13px;font-weight:600;color:var(--ink);padding:2px 2px 0}',
    '#fdc .pmh span{font-weight:500;color:var(--mut)}#fdc .pmh i{font-style:normal;font-weight:500;color:var(--mut);text-decoration:underline;text-decoration-color:var(--mut2);text-underline-offset:3px}#fdc .pmh:hover i{color:var(--ink)}',
    '#fdc .pmc{flex:1 1 150px;background:var(--sf);border:1px solid var(--line);border-radius:16px;padding:12px 14px;min-width:0}',
    '#fdc .pmc small{display:block;font-size:12px;color:var(--mut);margin-bottom:4px}#fdc .pmc b{display:block;font-size:19px;font-weight:650;letter-spacing:-.035em;white-space:nowrap}',
    '#fdc .pmc em{display:block;font-style:normal;font-size:11.5px;color:var(--mut);margin-top:2px}#fdc .pmc.pos b{color:#33521C}#fdc .pmc.neg b{color:var(--bad)}',
    '@media(max-width:600px){#fdc .pmc{flex:1 1 calc(50% - 5px);padding:10px 12px}#fdc .pmc b{font-size:16px}}',
    '@media(prefers-reduced-motion:reduce){#fdc *,#fdc *:before,#fdc *:after{animation-duration:.01ms!important;transition-duration:.01ms!important}}',
    /* тёмная нюдовая тема (25.11.2026): тёплый графит + песочный акцент */
    '#fdc.dark{--bg:#151311;--sf:#1E1B18;--card:#26221E;--card2:#2E2924;--ink:#EDE5DA;--ink2:#CFC6BA;--mut:#9C9286;--mut2:#6C645B;--line:#332E28;--ac:#E3D3BF;--ac2:#CDBBA4;--acs:rgba(227,211,191,.10);--taupe:#5B4D3F;--olive:#B4BC78;--ok:#A9C27E;--okb:rgba(169,194,126,.14);--bad:#E8907A;--badb:rgba(232,144,122,.15);--warn:#DDB572;--warnb:rgba(221,181,114,.14);--inv:#E3D3BF;--invt:#1D1915;--fld:#2A2621;--topbg:rgba(21,19,17,.82);--glass:rgba(38,34,30,.88);--dropbg:radial-gradient(120% 140% at 50% 0%,#2C2722 0%,#211D19 55%,#191613 100%);color-scheme:dark}',
    '#fdc.dark .tick{background:#0F0E0C;color:#CFC6BA}#fdc.dark .tick i,#fdc.dark .pill.nw i{background:#B4BC78}#fdc.dark .card.fresh{box-shadow:0 0 0 2px #B4BC78 inset}',
    '#fdc.dark .pill.nw{background:rgba(180,188,120,.14);color:#C9D08F}#fdc.dark .hst .nw b,#fdc.dark .hst .nw:not(.on){color:#C9D08F}',
    '#fdc.dark .tile.big.pos{background:#3B5A26;color:#F3EEE7}#fdc.dark .tile.big.neg{background:#8C3221;color:#F3EEE7}#fdc.dark .tile.big.pos .lnkb,#fdc.dark .tile.big.neg .lnkb{color:#F3EEE7}',
    '#fdc.dark .stc button.won.on,#fdc.dark .hst button.won.on,#fdc.dark .stbar.s-go i{background:#3B5A26}#fdc.dark .stc button.lost.on,#fdc.dark .hst button.lost.on{background:#8C3221}#fdc.dark .stc button.won.on,#fdc.dark .hst button.won.on,#fdc.dark .stc button.lost.on,#fdc.dark .hst button.lost.on{color:#F3EEE7}',
    '#fdc.dark .pill.st.sent{background:rgba(180,188,120,.14);color:#C9D08F}#fdc.dark .pmc.pos b{color:#A9C27E}#fdc.dark .fpill{color:#F3EEE7}',
    '#fdc.dark .card,#fdc.dark .tile,#fdc.dark .panel{box-shadow:none}#fdc.dark .card.skip{box-shadow:0 0 0 2px #B4483C inset;background-image:linear-gradient(rgba(180,72,60,.12),rgba(180,72,60,.12))}#fdc.dark .card.skip .t{color:#E89A8E}#fdc.dark .card.sgo{box-shadow:0 0 0 2px #6E9A4E inset;background-image:linear-gradient(rgba(110,170,80,.12),rgba(110,170,80,.12))}#fdc.dark .card.snone{box-shadow:0 0 0 2px #A8903E inset;background-image:linear-gradient(rgba(220,180,60,.10),rgba(220,180,60,.10))}#fdc.dark .card.snone.fresh{box-shadow:0 0 0 2px #B4BC78 inset}#fdc.dark .pill.st.skip,#fdc.dark .stc button.skip.on,#fdc.dark .hst button.skip.on{background:#9A2D24;color:#fff}#fdc.dark img{opacity:.92}',
    '#fdc .thm{position:relative;flex:none;width:46px;height:26px;border-radius:13px;background:var(--card);margin-right:10px;cursor:pointer;transition:background .35s var(--e)}#fdc .thm i{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:var(--sf);box-shadow:0 2px 6px -2px rgba(0,0,0,.35);display:grid;place-items:center;transition:transform .45s var(--e),background .35s}#fdc .thm svg{width:12px;height:12px;color:var(--mut)}#fdc.dark .thm i{transform:translateX(20px);background:var(--inv)}#fdc.dark .thm svg{color:var(--invt)}#fdc .thm:focus-visible{outline:2px solid var(--ink);outline-offset:2px}',
    '#fdc.dark .tile.big:not(.pos):not(.neg) small,#fdc.dark .tile.big:not(.pos):not(.neg) em{color:rgba(29,25,21,.62)}#fdc.dark .tile.big:not(.pos):not(.neg) em.roi{color:rgba(29,25,21,.85)}#fdc.dark .stbar.s-go button.on,#fdc.dark .stbar.s-skip button.on{color:#F3EEE7}#fdc.dark .stbar.s-skip i{background:#5B5249}',
    '#fdc .pst{min-width:0;flex:0 1 auto}@media(max-width:600px){#fdc .top .w{gap:6px}#fdc .thm{margin-right:2px;width:42px}#fdc.dark .thm i{transform:translateX(16px)}#fdc .pst{max-width:none}}@media(max-width:400px){#fdc .brand .bt2{display:none}}',
    '#fdc.thx,#fdc.thx *{transition:background-color .35s ease,color .35s ease,border-color .35s ease!important}',
    /* победители: субпоставки наших позиций (VER 33) */
    '#fdc .pill.veg{background:#E9EFDD;color:#3E6B23}#fdc.dark .pill.veg{background:rgba(180,188,120,.14);color:#C9D08F}',
    '#fdc .pill.sent{background:#E3ECF7;color:#2D5B8C;font-weight:650}#fdc.dark .pill.sent{background:rgba(120,160,220,.16);color:#A9C6EC}',
    '#fdc .wst{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap;margin-top:12px;padding:12px 16px;border-radius:18px;background:var(--sf);font-size:14px;animation:fdc-up .6s var(--e) .08s both}',
    '#fdc .wst b{font-weight:650}#fdc .wst .mut{font-size:13px}#fdc .wst .btn{height:36px;border-radius:12px;padding:0 14px;margin-left:auto}',
    '#fdc .woff{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px;border-radius:16px;background:var(--card);font-size:13.5px;margin:0 0 14px}',
    '#fdc .woff i{width:9px;height:9px;border-radius:50%;background:var(--mut2);flex:none}#fdc .woff.on i{background:#5E9A35}#fdc .woff.bad i{background:var(--bad)}#fdc .woff.bad{background:var(--badb);color:#6E2214}',
    '#fdc .wl{display:grid;gap:12px}',
    '#fdc .wc{background:var(--sf);border-radius:var(--r);padding:20px 22px;display:grid;gap:12px;animation:fdc-up .5s var(--e) both}',
    '#fdc .wc .t{font-weight:650;font-size:16px;line-height:1.3;letter-spacing:-.015em}#fdc .wc .c{font-size:13px;color:var(--mut);margin-top:3px}',
    '#fdc .wc .ps{display:flex;gap:6px;flex-wrap:wrap}',
    '#fdc .wwin{background:var(--card);border-radius:16px;padding:12px 14px;display:grid;gap:4px;font-size:14px}',
    '#fdc .wwin b{font-size:15px}#fdc .wwin a{font-weight:600}#fdc .wwin .mut{font-size:12.5px}',
    '#fdc .wact{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#fdc .wact .btn{height:38px;border-radius:12px;padding:0 14px;font-size:13.5px}',
    '#fdc .wmy{display:flex;gap:6px;flex-wrap:wrap}#fdc .wmy button{height:32px;padding:0 12px;border-radius:10px;font-size:12.5px;font-weight:500;background:var(--card)}#fdc .wmy button.on{background:var(--inv);color:var(--invt)}',
    '#fdc .wc textarea.inp.nt{min-width:0;width:100%}',
    '#fdc .mkt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 16px}#fdc .mkt>div{padding:12px 14px;border-radius:16px;background:var(--card)}#fdc .mkt small{display:block;font-size:12px;color:var(--mut)}#fdc .mkt b{display:block;font-size:19px;font-weight:650;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#fdc .mkbar{display:flex;gap:10px;align-items:end;flex-wrap:wrap;margin:0 0 12px}#fdc .mkseg{display:inline-flex;padding:3px;border-radius:12px;background:var(--card)}#fdc .mkseg button{height:32px;padding:0 14px;border-radius:9px;font-weight:600;font-size:13px;color:var(--mut)}#fdc .mkseg button.on{background:var(--inv);color:var(--invt)}',
    '#fdc .mksort{margin-left:auto;display:flex;gap:8px;align-items:center}#fdc .mksort small{color:var(--mut);font-size:12.5px}#fdc .mksort select{height:36px;width:auto}',
    '#fdc .mkl{display:grid;gap:8px}#fdc .mkc{padding:14px 16px;border-radius:16px;background:var(--card);cursor:pointer;transition:background .2s,transform .15s;animation:fdc-up .4s var(--e) both}#fdc .mkc:hover{background:var(--card2)}#fdc .mkc:active{transform:scale(.99)}',
    '#fdc .mkh{display:flex;gap:10px;align-items:flex-start;justify-content:space-between}#fdc .mkh b{display:block;font-size:15px;font-weight:650;line-height:1.3}#fdc .mkh small{display:block;color:var(--mut);font-size:12.5px;margin-top:2px}',
    '#fdc .mkn{display:flex;flex-wrap:wrap;gap:6px 18px;margin:10px 0 6px}#fdc .mkn small{display:block;font-size:11.5px;color:var(--mut)}#fdc .mkn b{font-size:14px;font-weight:600}#fdc .mkn em,#fdc .mkt em{font-style:normal;font-weight:500;color:var(--mut);font-size:12px}',
    '#fdc .mkcn{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#fdc .mkcn a{padding:5px 10px;border-radius:9px;background:var(--bg);color:var(--ink);font-size:13px;text-decoration:none}#fdc .mkcn a:hover{text-decoration:underline}#fdc .mkcn.big a{font-size:14.5px;padding:8px 12px}',
    '#fdc tr.mko td{background:rgba(110,140,60,.12)}',
    '#fdc .pkf{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px}#fdc .pkf .sp{flex:1}#fdc .pkb{height:30px;padding:0 12px;border-radius:20px;font-size:12.5px;font-weight:600;background:var(--sf,var(--card));border:1px solid var(--gb,transparent);color:var(--ink)}#fdc .pkb.on{background:var(--inv);color:var(--invt);border-color:transparent}#fdc .tabb a{font-size:10.5px}',
    '#fdc .mkit .mkq{display:none}#fdc .mkit td.w b{font-weight:650}@media(max-width:600px){#fdc .mkit .q,#fdc .mkit .sm{display:none}#fdc .mkit .mkq{display:block;color:var(--mut);font-size:12px}#fdc .mkit th{font-size:11.5px;line-height:1.2}}',
    '#fdc .mkpw{margin:8px 0 6px}#fdc .mkpt{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-bottom:6px}#fdc .mkpt>b{font-size:13.5px;font-weight:650;margin-right:2px}',
    '#fdc .mkpc{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--ink2);white-space:nowrap}#fdc .mkpc u,#fdc .mkpr u{display:inline-block;width:8px;height:8px;border-radius:50%;flex:none;text-decoration:none}#fdc .mkpc.our{font-weight:650;color:var(--ink)}',
    '#fdc .mkpb{display:flex;height:6px;border-radius:4px;overflow:hidden;gap:1px;background:var(--bg)}#fdc .mkpb i{display:block;min-width:2px}#fdc .mkpb.big{height:12px;border-radius:6px;margin:8px 0 12px}',
    '#fdc .mkpf{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 12px}#fdc .mkpf>b{font-size:16px;font-weight:650}',
    '#fdc .mkpl{display:grid;gap:2px;margin-bottom:8px}#fdc .mkpr{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 10px;border-radius:12px}#fdc .mkpr:nth-child(odd){background:var(--card)}',
    '#fdc .mkpr b{font-size:14px;font-weight:600}#fdc .mkpr b em{font-style:normal;font-size:11px;font-weight:650;color:#5E8B3A;margin-left:4px}#fdc .mkpr small{display:block;color:var(--mut);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#fdc .mkpr>span{text-align:right;font-weight:650;font-size:14px}#fdc .mkpr>span small{text-align:right}',
    '@media(max-width:700px){#fdc .mkt{grid-template-columns:repeat(2,minmax(0,1fr))}#fdc .mksort{margin-left:0;width:100%}#fdc .mksort select{flex:1}}',
    '#fdc .wtop{cursor:pointer;border-radius:12px;outline:none}#fdc .wtop:focus-visible{box-shadow:0 0 0 2px var(--ink2)}#fdc .wtop .t{display:flex;gap:8px;align-items:flex-start}',
    '#fdc .wtop .wmt{color:var(--mut);font-weight:550}#fdc .wtop .wgo{margin-left:auto;flex:none;opacity:.45;transform:rotate(180deg);transition:opacity .2s}#fdc .wtop:hover .wgo{opacity:1}',
    '#fdc .wdt th{white-space:nowrap}#fdc .wdt td small{display:block;font-size:12px;margin-top:2px;line-height:1.35}#fdc .wdt .wgr{color:#3E6B23;font-weight:500}#fdc.dark .wdt .wgr{color:#A9C27E}',
    '#fdc .kpt{width:100%;border-collapse:collapse;font-size:13px}#fdc .kpt th{text-align:left;font-weight:500;color:var(--mut);font-size:12px;padding:6px 6px;border-bottom:1px solid var(--line)}',
    '#fdc .kpt td{padding:7px 6px;border-bottom:1px solid var(--line);vertical-align:middle}#fdc .kpt td.n{white-space:nowrap;text-align:right}#fdc .kpt input{width:86px;height:32px;border-radius:9px;border:1px solid var(--line);background:var(--fld);padding:0 8px;text-align:right}',
    '#fdc .kpt .pos{color:#3E6B23}#fdc .kpt .neg{color:var(--bad)}#fdc.dark .kpt .pos{color:#A9C27E}',
    '#fdc .kpg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin:14px 0}#fdc .kpg small{display:block;font-size:12px;color:var(--mut);margin-bottom:5px}#fdc .kpg .inp{height:40px}',
    '#fdc .kpc{display:flex;gap:8px;align-items:center;font-size:13.5px;margin:6px 0}#fdc .kpc input{width:18px;height:18px}',
    '#fdc .kpsum{font-size:14px;margin:10px 0;display:flex;gap:6px 18px;flex-wrap:wrap}#fdc .kpsum b{font-size:16px}',
    '#fdc .sh.wide{max-width:860px}',
    '#fdc .kpw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0 -4px}',
    '@media(max-width:600px){#fdc .kpg{grid-template-columns:1fr 1fr}#fdc .kpt .hm{display:none}#fdc .kpt{font-size:12.5px}#fdc .kpt td,#fdc .kpt th{padding:6px 4px}#fdc .kpt input{width:70px}#fdc .wc{padding:16px}#fdc .wst .btn{margin-left:0}}',
    /* ───── стеклянный дизайн (телефон — VER 34, компьютер — VER 35, 05.12.2026) ─────
     * Светлый сиреневато-серый фон с мягкими цветными пятнами, полупрозрачные карточки с размытием, чёрные капсулы
     * для выбранного. На телефоне — нижняя плавающая панель вкладок, на компьютере — вкладки-капсулы в шапке. */
    '#fdc .tabb,#fdc .pst .pic{display:none}',
    '#fdc{--f:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;--bg:#e7e5e8;--sf:rgba(255,255,255,.56);--sf2:rgba(255,255,255,.74);--card:rgba(242,240,243,.7);--card2:rgba(255,255,255,.8);--line:rgba(17,17,17,.07);--ink:#111111;--ink2:#2a2a2a;--mut:#777777;--mut2:#9f9ca1;--inv:#000000;--invt:#ffffff;--fld:rgba(255,255,255,.92);--topbg:rgba(231,229,232,.72);--glass:rgba(239,236,241,.8);--gb:rgba(255,255,255,.55);--gsh:0 14px 30px rgba(170,170,170,.24);--tab:#8a888a;--tabon:#000;--tabont:#fff;--ok:#1f8a6d;--okb:rgba(39,157,128,.15);--bad:#c93f54;--badb:rgba(201,63,84,.12);--warn:#9a6a12;--warnb:rgba(240,196,65,.22);--olive:#627eea;--taupe:#111111;--dropbg:var(--sf2);--acs:rgba(0,0,0,.06);',
    'position:relative;isolation:isolate;background:transparent;letter-spacing:0;font-size:15px}',
    '#fdc:before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(circle at 12% 14%,rgba(255,255,255,.85) 0%,rgba(255,255,255,0) 46%),radial-gradient(circle at 88% 22%,rgba(120,165,183,.26) 0%,rgba(120,165,183,0) 48%),radial-gradient(circle at 80% 72%,rgba(187,130,129,.22) 0%,rgba(187,130,129,0) 52%),radial-gradient(circle at 18% 84%,rgba(154,108,240,.14) 0%,rgba(154,108,240,0) 46%),linear-gradient(180deg,#e7e5e8 0%,#e3e0e6 40%,#c6bfc9 100%)}',
    '#fdc.dark{--bg:#161418;--sf:rgba(44,40,47,.58);--sf2:rgba(52,48,56,.78);--card:rgba(255,255,255,.07);--card2:rgba(255,255,255,.12);--line:rgba(255,255,255,.08);--ink:#f2eff4;--ink2:#d6d2da;--mut:#9b97a1;--mut2:#6f6b75;--inv:#f2eff4;--invt:#111111;--fld:rgba(255,255,255,.1);--topbg:rgba(22,20,24,.72);--glass:rgba(36,33,39,.82);--gb:rgba(255,255,255,.09);--gsh:0 14px 30px rgba(0,0,0,.35);--tab:#8e8a94;--tabon:#f2eff4;--tabont:#111;--ok:#6fcfae;--okb:rgba(39,157,128,.2);--bad:#f08a98;--badb:rgba(201,63,84,.22);--warn:#f0c441;--warnb:rgba(240,196,65,.16);--olive:#8ea2f2;--taupe:#f2eff4;--acs:rgba(255,255,255,.08)}',
    '#fdc.dark:before{background:radial-gradient(circle at 12% 14%,rgba(154,108,240,.16) 0%,rgba(154,108,240,0) 46%),radial-gradient(circle at 88% 22%,rgba(120,165,183,.16) 0%,rgba(120,165,183,0) 48%),radial-gradient(circle at 80% 72%,rgba(187,130,129,.14) 0%,rgba(187,130,129,0) 52%),linear-gradient(180deg,#1b191d 0%,#161418 45%,#100f12 100%)}',
    '#fdc .card,#fdc .kc,#fdc .panel,#fdc .lines,#fdc .hlist,#fdc .wc,#fdc .wst,#fdc .woff,#fdc .drop{background:var(--sf);-webkit-backdrop-filter:blur(22px) saturate(1.15);backdrop-filter:blur(22px) saturate(1.15);border:1px solid var(--gb);box-shadow:var(--gsh)}',
    '#fdc .card:active,#fdc .wc:active{transform:scale(.985)}#fdc .card.fresh{box-shadow:var(--gsh),0 0 0 2px var(--olive) inset}',
    '#fdc .pmc,#fdc .tile{background:var(--card);border:1px solid var(--gb)}#fdc .pmc{border-radius:18px}#fdc .tile{border-radius:20px}',
    '#fdc .tile.big{background:var(--inv);color:var(--invt);border-color:transparent;border-radius:22px;box-shadow:0 10px 24px rgba(0,0,0,.16)}',
    '#fdc .tile b,#fdc .tile input,#fdc .tin span{font-weight:700;letter-spacing:-.6px}#fdc .tile.big b{font-size:30px;letter-spacing:-1px}',
    '#fdc .top{background:transparent;-webkit-backdrop-filter:none;backdrop-filter:none;border-bottom:0}#fdc .top.sc{background:var(--topbg);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}',
    '#fdc .mk{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;flex:none;background:linear-gradient(140deg,#78a5b7 0%,#bb8281 55%,#9a6cf0 100%);color:#fff;font-size:13px;font-weight:700;letter-spacing:.2px;border:1.5px solid rgba(255,255,255,.8);box-shadow:0 6px 16px rgba(170,170,170,.28)}',
    '#fdc .brand{gap:10px}#fdc .brand .bs{font-size:18px;font-weight:700;letter-spacing:-.3px}#fdc .brand .bt2{font-size:18px;font-weight:400;letter-spacing:-.3px}',
    '#fdc .thm{width:44px;height:44px;border-radius:50%;margin-right:0;background:var(--sf);border:1px solid var(--gb);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:0 8px 20px rgba(170,170,170,.2)}',
    '#fdc .thm i,#fdc.dark .thm i{top:50%;left:50%;width:22px;height:22px;transform:translate(-50%,-50%);background:transparent;box-shadow:none;color:var(--ink)}',
    '#fdc .thm i svg{width:19px;height:19px}',
    '#fdc .thm svg,#fdc.dark .thm svg{color:var(--ink)}',
    /* читаемость в тёмной теме: плашки с тёмным текстом на светлом фоне */
    '#fdc.dark .note{color:#f2dca2}#fdc.dark .note.info{color:var(--mut)}#fdc.dark .vdb.ok{color:#bfe6d2}#fdc.dark .vdb.care{color:#f2dca2}#fdc.dark .vdb.bad{color:#f7c0c7}#fdc.dark .woff.bad{color:#f7c0c7}',
    '#fdc .pmc.pos b{color:var(--ok)}#fdc.dark .pmc.pos b{color:var(--ok)}',
    /* плашка прибыли внизу: тёмная в светлой теме, светлая в тёмной */
    '#fdc .fpill{background:rgba(17,17,17,.92);color:#fff;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}#fdc .fpill.pos b{color:#8fe0c0}#fdc .fpill.neg b{color:#ffa3b1}',
    '#fdc.dark .fpill{background:rgba(242,239,244,.95);color:#111}#fdc.dark .fpill.pos b{color:#1f7a60}#fdc.dark .fpill.neg b{color:#b8324a}',
    '#fdc .btn{height:46px;border-radius:40px;font-weight:600}#fdc .btn.pri{background:var(--inv);color:var(--invt);box-shadow:0 6px 14px rgba(0,0,0,.18)}',
    '#fdc .btn.sec{background:var(--sf2);border:1px solid var(--gb);color:var(--ink)}#fdc .btn.gh{border-radius:40px}',
    '#fdc .ib{width:44px;height:44px;border-radius:50%;background:var(--sf);border:1px solid var(--gb);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}',
    '#fdc .hbtn{border-radius:40px}#fdc .backl{border-radius:40px;font-size:13px;font-weight:600}',
    /* «Все расчёты» закреплена под шапкой при прокрутке; --toph — высота шапки (backStick) */
    '#fdc .backl{display:flex;width:max-content;position:sticky;top:calc(var(--toph,64px) + 8px);z-index:25;border:1px solid transparent;transition:background .25s,box-shadow .25s,border-color .25s}',
    '#fdc .backl.stk{background:var(--glass);border-color:var(--gb);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 10px 26px -12px rgba(40,34,26,.5)}#fdc .backl.stk:hover{background:var(--card)}',
    '#fdc .inp{border-radius:16px;background:var(--card);border:1px solid var(--gb)}#fdc .find .inp{border-radius:40px;background:var(--sf);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}',
    '#fdc textarea.inp.nt{background:var(--sf);border:1px solid var(--gb);border-radius:16px}',
    '#fdc .pill{height:26px;border-radius:20px;padding:0 10px;font-weight:600;font-size:12px;background:var(--card)}',
    '#fdc .hst button,#fdc .stc button,#fdc .quick button,#fdc .wmy button,#fdc .tgm button{height:36px;border-radius:40px;padding:0 14px;background:var(--sf);border:1px solid var(--gb);font-weight:600;color:var(--ink)}',
    '#fdc .hst button.on,#fdc .stc button.on,#fdc .quick button.on,#fdc .wmy button.on{background:var(--inv);color:var(--invt);border-color:transparent}',
    '#fdc .seg{background:rgba(215,212,217,.45);border:1px solid rgba(255,255,255,.45);border-radius:40px;padding:4px}#fdc.dark .seg{background:rgba(255,255,255,.06);border-color:var(--gb)}',
    '#fdc .seg button{height:40px;border-radius:36px;font-size:13px;font-weight:600;color:var(--ink)}#fdc .seg button.on{color:var(--invt)}#fdc .seg i{border-radius:36px;box-shadow:0 6px 14px rgba(0,0,0,.18)}',
    '#fdc .cutbox{border-radius:16px}',
    '#fdc .stbar{border-radius:32px;padding:6px;background:var(--glass);border:1px solid rgba(255,255,255,.65);box-shadow:0 14px 32px rgba(0,0,0,.12);-webkit-backdrop-filter:blur(26px);backdrop-filter:blur(26px);bottom:calc(14px + env(safe-area-inset-bottom))}',
    '#fdc .stbar button{height:44px;border-radius:26px;font-weight:600}#fdc .stbar i{top:6px;bottom:6px;border-radius:26px}#fdc.dark .stbar{border-color:var(--gb)}',
    /* VER 61: заметные кнопки статуса — подсветка, пока решение не отмечено */
    '@property --fa{syntax:"<angle>";inherits:false;initial-value:0deg}',
    '@keyframes fdcSpin{to{--fa:360deg}}',
    '@keyframes fdcGlow{0%,100%{box-shadow:0 14px 32px rgba(0,0,0,.12),0 0 0 0 rgba(242,165,68,0)}50%{box-shadow:0 14px 32px rgba(0,0,0,.12),0 0 26px 6px rgba(242,165,68,.38)}}',
    '@keyframes fdcGlowS{0%,100%{box-shadow:0 14px 32px rgba(0,0,0,.12),0 0 0 0 rgba(181,123,232,0)}50%{box-shadow:0 14px 32px rgba(0,0,0,.12),0 0 20px 4px rgba(181,123,232,.26)}}',
    '@keyframes fdcHint{0%,100%{transform:translate(-50%,-10px)}50%{transform:translate(-50%,-14px)}}',
    '@keyframes fdcPop{0%{transform:translate(-50%,0) scale(1)}40%{transform:translate(-50%,0) scale(1.045)}100%{transform:translate(-50%,0) scale(1)}}',
    '#fdc .stbar:before{content:"";position:absolute;inset:-2px;border-radius:inherit;padding:2px;background:conic-gradient(from var(--fa),#F2B544,#F07E5E,#B57BE8,#4FB0E8,#5DBB7A,#F2B544);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .5s;pointer-events:none;animation:fdcSpin 3.2s linear infinite}',
    '#fdc .stbar.need:before{opacity:1}#fdc .stbar.soft:before{opacity:.55;animation-duration:6s}',
    '#fdc .stbar.on.need{animation:fdcGlow 2.4s ease-in-out infinite}#fdc .stbar.on.soft{animation:fdcGlowS 3.6s ease-in-out infinite}#fdc .stbar.on.pop{animation:fdcPop .45s var(--e)}',
    '#fdc .stbar button{display:flex;align-items:center;justify-content:center;gap:7px;font-size:14px}',
    '#fdc .stbar button b{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;font-size:11px;font-weight:800;line-height:1;transition:background .3s,color .3s}',
    '#fdc .stbar button.go{color:#3E6A22}#fdc .stbar button.go b{background:rgba(62,106,34,.14)}',
    '#fdc .stbar button.skip{color:#8C3221}#fdc .stbar button.skip b{background:rgba(140,50,33,.12)}',
    '#fdc .stbar button.think{color:#9A6A12}#fdc .stbar button.think b{background:rgba(154,106,18,.14)}',
    '#fdc .stbar button.on{color:var(--invt)}#fdc .stbar button.on b{background:rgba(255,255,255,.22);color:inherit}',
    '#fdc.dark .stbar button.go{color:#9CCB7B}#fdc.dark .stbar button.skip{color:#E69A88}#fdc.dark .stbar button.think{color:#E8C374}#fdc.dark .stbar button.on{color:#F3EEE7}#fdc.dark .stbar.s-think button.on{color:var(--invt)}',
    '#fdc .stbar button:not(.on):hover{background:rgba(0,0,0,.04)}#fdc.dark .stbar button:not(.on):hover{background:rgba(255,255,255,.06)}',
    '#fdc .sthint{position:absolute;left:50%;bottom:100%;transform:translate(-50%,-10px);white-space:nowrap;font-size:12.5px;font-weight:600;padding:6px 13px;border-radius:20px;background:var(--glass);color:var(--ink);border:1px solid var(--gb);box-shadow:0 8px 20px -8px rgba(0,0,0,.25);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);pointer-events:none;opacity:0;transition:opacity .4s}',
    '#fdc .stbar.need .sthint,#fdc .stbar.soft .sthint{opacity:1;animation:fdcHint 2.4s ease-in-out infinite}#fdc .sthint:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#F2A544;margin-right:7px;vertical-align:1px}#fdc .stbar.soft .sthint:before{background:#B57BE8}',
    '#fdc.stneed .fpill{bottom:118px}#fdc.stneed .toast{bottom:172px}#fdc.stneed .totop{bottom:120px}',
    '@media(max-width:600px){#fdc .stbar button{font-size:13px;gap:5px}#fdc .stbar button b{width:17px;height:17px;font-size:10px}#fdc .sthint{font-size:11.5px;padding:5px 11px}#fdc.stneed .fpill{bottom:108px}#fdc.stneed .toast{bottom:162px}#fdc.stneed .totop{bottom:166px}}',
    '#fdc .fpill{border-radius:32px;box-shadow:0 14px 32px rgba(0,0,0,.2)}',
    '#fdc .toast{border-radius:40px;padding:12px 18px}',
    '#fdc .ov{background:rgba(60,55,65,.22)}#fdc .sh{background:var(--glass);-webkit-backdrop-filter:blur(30px);backdrop-filter:blur(30px);border:1px solid var(--gb)}',
    '#fdc .sh .hd h2{font-size:22px;font-weight:700;letter-spacing:-.4px}',
    '#fdc .hr{border-top-color:var(--line)}#fdc .hday:after{background:var(--line)}',
    '#fdc .wwin{background:var(--card);border:1px solid var(--gb);border-radius:18px}#fdc .woff{border-radius:20px}',
    '#fdc .wact .btn{height:40px;border-radius:40px}',
    /* планшет: заголовок расчёта на всю ширину, кнопки под ним */
    '@media(min-width:601px) and (max-width:960px){#fdc .head{flex-wrap:wrap}#fdc .head .tx{flex-basis:100%}#fdc .head .hbtn{margin-right:0}#fdc .head .hbtn:last-of-type{margin-right:auto}}',
    /* компьютер */
    '@media(min-width:601px){',
    '#fdc .navr{gap:8px;margin-top:2px;padding-bottom:12px}#fdc .navr a{height:38px;padding:0 16px;border-radius:40px;background:var(--sf);border:1px solid var(--gb);color:var(--ink);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}',
    '#fdc .navr a:hover{background:var(--sf2)}#fdc .navr a.on{background:var(--inv);color:var(--invt);border-color:transparent}#fdc .navr a b{opacity:.55}',
    '#fdc .pst{height:44px;border-radius:40px;padding:0 16px;background:var(--sf);border:1px solid var(--gb);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}#fdc .pst:hover{background:var(--sf2)}#fdc .thm{margin-right:6px}',
    '#fdc .drop{border-radius:28px;padding:44px 24px 40px}#fdc .drop .ic{border-radius:50%;width:58px;height:58px;box-shadow:0 8px 18px rgba(0,0,0,.18)}#fdc .drop b{font-weight:700;letter-spacing:-.8px}',
    '#fdc .card .t{font-weight:700;letter-spacing:-.4px}#fdc .bar h2,#fdc .lhd h2{font-weight:700;letter-spacing:-.6px}#fdc h1,#fdc .head h1{font-weight:700}',
    '}',
    /* телефон */
    '@media(max-width:600px){',
    '#fdc .card,#fdc .wc{border-radius:22px;padding:18px}#fdc .kc{border-radius:20px}#fdc .panel{border-radius:24px;padding:18px}#fdc .lines,#fdc .hlist{border-radius:22px}',
    '#fdc .card{gap:12px}#fdc .card .t{font-size:16px;font-weight:700;letter-spacing:-.2px;line-height:1.25}#fdc .card .nums b{font-size:20px;font-weight:700;letter-spacing:-.5px}',
    '#fdc .top .w{height:68px;gap:10px;padding-top:env(safe-area-inset-top)}#fdc .top .navr{display:none}',
    '#fdc .pst{position:relative;width:44px;height:44px;max-width:none;padding:0;border-radius:50%;justify-content:center;background:var(--sf);border:1px solid var(--gb);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:0 8px 20px rgba(170,170,170,.2);transition:transform .12s}',
    '#fdc .pst:active{transform:scale(.95)}#fdc .pst span{display:none}#fdc .pst .pic{display:block}',
    '#fdc .pst .dot{position:absolute;top:10px;right:11px;width:7px;height:7px;box-shadow:0 0 0 2px rgba(255,255,255,.9)}#fdc .pst .dot.ok{background:var(--olive)}',
    '#fdc h1,#fdc .head h1{font-size:26px;font-weight:700;letter-spacing:-.6px;line-height:1.15}',
    '#fdc .bar{margin:26px 0 12px}#fdc .bar h2,#fdc .lhd h2{font-size:20px;font-weight:700;letter-spacing:-.3px}',
    '#fdc .hst{gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px 14px;padding:2px 14px}#fdc .hst::-webkit-scrollbar{display:none}#fdc .hst button{flex:none}',
    '#fdc .drop{margin:8px 0 6px;border-radius:24px;padding:22px 20px 20px;text-align:left}#fdc .drop:before{display:none}',
    '#fdc .drop .ic{width:48px;height:48px;border-radius:50%;margin:0 0 14px;box-shadow:0 6px 14px rgba(0,0,0,.18)}#fdc .drop .ic svg{width:22px;height:22px}',
    '#fdc .drop b{font-size:24px;font-weight:700;letter-spacing:-.8px;line-height:1.15}#fdc .drop .mut{font-size:13px}',
    '#fdc .drop .row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}#fdc .drop .row .btn{width:100%;padding:0 12px}#fdc .drop .btn.sec{background:var(--card)}',
    '#fdc .aihome{justify-content:flex-start}',
    '#fdc .tabb{display:grid;position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));z-index:44;transform:translateX(-50%);width:calc(100% - 40px);max-width:420px;grid-template-columns:repeat(5,1fr);gap:2px;padding:6px;border-radius:32px;background:var(--glass);-webkit-backdrop-filter:blur(26px);backdrop-filter:blur(26px);border:1px solid rgba(255,255,255,.65);box-shadow:0 14px 32px rgba(0,0,0,.12);transition:transform .45s var(--e),opacity .3s}',
    '#fdc.dark .tabb{border-color:var(--gb);box-shadow:0 14px 32px rgba(0,0,0,.4)}',
    '#fdc .tabb a{position:relative;min-height:48px;border-radius:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11px;font-weight:600;color:var(--tab);text-decoration:none;transition:background .22s,color .22s,transform .12s}',
    '#fdc .tabb a.on{background:var(--tabon);color:var(--tabont)}#fdc .tabb a:active{transform:scale(.95)}',
    '#fdc .tabb a i{position:absolute;top:6px;left:calc(50% + 8px);min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--olive);color:#fff;font-size:10px;font-style:normal;font-weight:700;line-height:16px;text-align:center}#fdc .tabb a i:empty{display:none}',
    '#fdc:not(.tabs) .tabb{transform:translate(-50%,170%);opacity:0;pointer-events:none}',
    '#fdc.tabs #fdc-main{padding-bottom:100px}#fdc.tabs .fpill{bottom:calc(88px + env(safe-area-inset-bottom))}#fdc.tabs .toast{bottom:calc(96px + env(safe-area-inset-bottom))}',
    '#fdc .sh{border-bottom:0;border-radius:28px 28px 0 0}',
    '}',
    /* «Победители»: кому звонить (VER 74) */
    '#fdc .ldctl{margin-bottom:14px}#fdc .ldctl .mksort{margin-left:0}#fdc .ldctl .mkseg{flex-wrap:nowrap}#fdc .ldctl .mkseg span{opacity:.55;font-weight:500;margin-left:3px}#fdc .ldmore{text-align:center;margin-top:16px}',
    '#fdc .ldl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:stretch}',
    '#fdc .ldc{display:flex;flex-direction:column;gap:14px;padding:18px 20px;border-radius:22px;background:var(--sf);border:1px solid var(--gb);box-shadow:var(--gsh);cursor:pointer;min-width:0;outline:none;animation:fdc-up .45s var(--e) both}#fdc .ldc:focus-visible{box-shadow:0 0 0 2px var(--ink2)}',
    '#fdc .ldh{display:flex;gap:14px;align-items:flex-start}#fdc .ldt{flex:1;min-width:0}#fdc .ldt b{display:block;font-size:17px;font-weight:650;letter-spacing:-.015em;line-height:1.25;overflow-wrap:anywhere}#fdc .ldt span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.4;color:var(--mut);margin-top:4px}',
    '#fdc .ldg{flex:none;min-width:74px;text-align:center;padding:8px 10px;border-radius:16px;background:var(--card);color:var(--mut)}#fdc .ldg b{display:block;font-size:22px;font-weight:700;line-height:1.1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}#fdc .ldg small{display:block;font-size:11.5px;margin-top:2px;white-space:nowrap}',
    '#fdc .ldg.hi{background:var(--okb);color:var(--ok)}#fdc .ldg.mid{background:var(--warnb);color:var(--warn)}#fdc .ldg.lo{color:var(--ink2)}',
    '#fdc .ldm{display:grid;grid-template-columns:repeat(4,auto);justify-content:space-between;gap:10px 14px}#fdc .ldm small,#fdc .ldsum small{display:block;font-size:12px;color:var(--mut);margin-bottom:2px}#fdc .ldm b{font-size:14.5px;font-weight:650;white-space:nowrap;font-variant-numeric:tabular-nums}',
    '#fdc .ldi{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;padding-top:12px;border-top:1px solid var(--line);font-size:13.5px}#fdc .ldi>div{min-width:0;display:flex;gap:12px;justify-content:space-between}#fdc .ldi span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#fdc .ldi em{flex:none;font-weight:650;font-variant-numeric:tabular-nums}#fdc .ldi em i{font-weight:500;color:var(--mut);margin-left:6px}',
    '#fdc .ldf{margin-top:auto}#fdc .lda{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#fdc .lda .btn{height:42px;border-radius:40px;padding:0 15px;font-size:14px;text-decoration:none;display:inline-flex;align-items:center;white-space:nowrap}#fdc .ldst{height:42px;width:148px;border-radius:40px;padding:0 12px;font-size:13.5px;margin-left:auto}#fdc .ldst.on{background:var(--okb);color:var(--ok);font-weight:650}',
    '#fdc .ldcon{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#fdc .ldtel{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:40px;background:var(--card);font-weight:600;font-size:14px;text-decoration:none;color:var(--ink);overflow-wrap:anywhere}#fdc .ldtel:hover{background:var(--card2)}#fdc .ldnt{width:100%;margin-top:10px;min-height:44px}',
    '#fdc .ldsum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:14px 0}#fdc .ldsum>div{padding:12px 14px;border-radius:16px;background:var(--card);min-width:0}#fdc .ldsum b{font-size:17px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}#fdc .ldsum .g{background:var(--okb);color:var(--ok)}#fdc .ldsum .g small{color:inherit;opacity:.8}#fdc .ldsum .g.neg{background:var(--badb);color:var(--bad)}#fdc .ldsum i{font-weight:600;font-size:13px}',
    '#fdc .ldtabs{margin-bottom:14px;max-width:100%}#fdc .ldtabs button{height:38px}#fdc .ldset{display:flex;gap:16px;align-items:flex-end;margin-bottom:12px}#fdc .ldset small{display:block;font-size:13px;color:var(--mut);margin-bottom:8px}#fdc .ldset small b{color:var(--ink)}#fdc .ldset .wide{flex:1}#fdc .ldset input[type=range]{width:100%;height:28px;accent-color:var(--olive);cursor:pointer}#fdc .ldset .inp{width:110px;height:40px}',
    '#fdc .ldr{display:grid;grid-template-columns:28px minmax(150px,1fr) 78px 78px 88px 92px 92px 92px;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);font-size:13.5px}#fdc .ldrh{font-size:12px;color:var(--mut);padding:4px 0}#fdc .ldrh span:nth-child(n+3){text-align:right}#fdc .ldr .c{text-align:right;font-variant-numeric:tabular-nums}#fdc .ldr .c u{display:none;text-decoration:none}#fdc .ldr .inp{width:100%;height:38px;padding:0 8px;text-align:right;font-size:14px;border-radius:10px}',
    '#fdc .ldr .nm b{display:block;font-weight:600;line-height:1.3;overflow-wrap:anywhere}#fdc .ldr .nm small{display:block;color:var(--mut);font-size:12px;margin-top:2px;line-height:1.35}#fdc .ldwr{color:var(--warn)}#fdc .ldr .p0{color:var(--mut)}#fdc .ldr em{font-weight:650;color:var(--ok)}#fdc .ldr em.neg{color:var(--bad)}#fdc .ldr.off .nm b,#fdc .ldr.off .c{color:var(--mut)}#fdc .ldr.off em{color:var(--mut)}#fdc .ldck{display:grid;place-items:center;min-height:38px;cursor:pointer}#fdc .ldck input{width:19px;height:19px;accent-color:var(--olive);cursor:pointer}',
    '#fdc .ldsc{max-width:680px;font-size:15px;line-height:1.55}#fdc .ldsc h4{font-size:13px;font-weight:650;color:var(--mut);margin:18px 0 6px}#fdc .ldsc h4:first-child{margin-top:4px}#fdc .ldsc p{margin:0 0 8px}#fdc .ldsc ul{margin:0 0 8px;padding-left:20px}#fdc .ldsc li{margin:0 0 6px}#fdc .ldsc .btn{margin-top:10px}#fdc .ldhp p{margin:0 0 14px;line-height:1.55;max-width:640px}',
    '#fdc .ldmr{display:grid;gap:6px}#fdc .ldmr button{text-align:left;padding:12px 14px;border-radius:14px;background:var(--card)}#fdc .ldmr button:hover{background:var(--card2)}#fdc .ldmr b{display:block;font-weight:600;font-size:14px}#fdc .ldmr span{font-size:12.5px;color:var(--mut)}',
    '#fdc .ldgt{display:flex;gap:10px;margin-bottom:10px}#fdc .ldgt .inp{flex:1;min-width:0;height:44px}#fdc .ldgf{margin:0 0 12px}#fdc .ldgr{display:grid;grid-template-columns:30px minmax(160px,1fr) 104px 84px 84px 112px;gap:12px;align-items:start;padding:11px 0;border-bottom:1px solid var(--line);font-size:13.5px}#fdc .ldgh{font-size:12px;color:var(--mut);padding:4px 0}#fdc .ldgh span:nth-child(n+3){text-align:right}#fdc .ldgr .i,#fdc .ldgr .p0{color:var(--mut)}#fdc .ldgr .c{text-align:right;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}#fdc .ldgr .c u{display:none;text-decoration:none}#fdc .ldgr .nm{min-width:0;overflow-wrap:anywhere}#fdc .ldgr .nm b{font-weight:600;line-height:1.35}#fdc .nq .ldgr{grid-template-columns:30px minmax(160px,1fr) 104px 84px 84px}#fdc .nq .ldgr>:last-child{display:none}',
    '#fdc .ldgo{display:inline-block;margin-left:8px;padding:1px 7px;border-radius:7px;font-size:11.5px;font-weight:600;background:var(--okb);color:var(--ok)}#fdc .ldgr details{margin-top:4px;font-size:12.5px;color:var(--mut)}#fdc .ldgr summary,#fdc .ldbid summary{cursor:pointer}#fdc .ldgr details div{margin-top:6px;line-height:1.5;white-space:pre-line}#fdc .ldgs{display:flex;justify-content:space-between;gap:12px;padding:14px 0;font-size:14px}#fdc .ldbid{margin-top:26px}#fdc .ldbid summary{font-weight:600;padding:10px 0}#fdc .ldln{display:flex;gap:8px;flex-wrap:wrap;margin-top:22px}#fdc .ldln .btn{text-decoration:none}',
    '@media(max-width:900px){#fdc .ldl{grid-template-columns:minmax(0,1fr)}}',
    '@media(max-width:760px){#fdc .ldctl{display:grid;grid-template-columns:1fr 1fr}#fdc .ldctl .mkseg{grid-column:1/-1;overflow-x:auto;scrollbar-width:none}#fdc .ldctl .mkseg button{flex:1 0 auto;padding:0 10px;height:38px}#fdc .ldctl .mksort{display:block;width:auto;min-width:0}#fdc .ldctl .mksort small{display:block;margin-bottom:4px}#fdc .ldctl .mksort select{width:100%;height:44px}#fdc .ldc{padding:16px}#fdc .ldm{grid-template-columns:1fr 1fr}#fdc .lda .btn{flex:1 1 auto;justify-content:center;height:46px}#fdc .ldst{width:100%;height:46px;margin:0}' +
      '#fdc .ldtel{min-height:44px}#fdc .ldsum{grid-template-columns:1fr 1fr}#fdc .ldsum b{font-size:15.5px}#fdc .ldtabs{display:flex}#fdc .ldtabs button{flex:1;padding:0 4px;height:42px;font-size:13.5px}#fdc .ldset{flex-direction:column;align-items:stretch;gap:10px}#fdc .ldrh{display:none}#fdc .ldr{grid-template-columns:28px repeat(4,minmax(0,1fr));gap:8px;padding:14px 0}#fdc .ldr .nm{grid-column:2/-1}#fdc .ldr .c{text-align:left;grid-row:2}#fdc .ldr .c u{display:block;font-size:11.5px;color:var(--mut);margin-bottom:3px}#fdc .ldr .p0{display:none}#fdc .ldr .p1{grid-column:2;align-self:center}#fdc .ldr .ldbu{grid-column:3/4}#fdc .ldr .ldmi{grid-column:4/6}#fdc .ldr .sv,#fdc .ldr .pr{grid-row:3}#fdc .ldr .sv{grid-column:2/4}#fdc .ldr .pr{grid-column:4/6}#fdc .ldr .inp{text-align:left;height:44px;font-size:16px}' +
      '#fdc .ldgt{flex-direction:column}#fdc .ldgt .inp{flex:none;font-size:16px}#fdc .ldgf{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#fdc .ldgf button{flex:none}#fdc .ldgh{display:none}#fdc .ldgr,#fdc .nq .ldgr{grid-template-columns:24px repeat(2,minmax(0,1fr));gap:8px 10px}#fdc .ldgr .nm{grid-column:2/-1}#fdc .ldgr .c{text-align:left}#fdc .ldgr .c u{display:block;font-size:11.5px;color:var(--mut);margin-bottom:1px}#fdc .ldgr .q,#fdc .ldgr .p0+.c{grid-column:2}#fdc .ldgr .p0,#fdc .ldgr .s{grid-column:3}#fdc .ldgr summary{padding:6px 0}#fdc .ldln .btn{flex:1 1 auto;justify-content:center;height:46px}}'
].join('\n');

  var IC = {
    sort: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>',
    sdn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M5 13l7 7 7-7"/></svg>',
    web: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.8 5.8 3.8 9s-1.2 6.2-3.8 9c-2.6-2.8-3.8-5.8-3.8-9S9.4 5.8 12 3z"/></svg>',
    logo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
    up: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7 9l5-5 5 5"/><path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg>',
    find: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    cp: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    dl: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    del: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    ref: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>',
    wand: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m4 20 10-10M14 4v3M19 9h-3M17 5l-2 2M18.5 14.5l-1.5-1.5"/></svg>',
    ai: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.6L18.5 9.5l-4.7 1.9L12 16l-1.8-4.6L5.5 9.5l4.7-1.9z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
    down: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    paste: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h4"/></svg>'
  };

  /* ───────── мелочи ───────── */
  function $(s, r) { return (r || S.root).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || S.root).querySelectorAll(s)); }
  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k) || ''; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return ''; }
    return '';
  }
  function num(v) {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number') return isFinite(v) ? v : null;
    var s = String(v).replace(/[\s  ]/g, '').replace(/[^\d.,-]/g, '');
    if (!s || s === '-' ) return null;
    if (s.indexOf(',') >= 0 && s.indexOf('.') >= 0) s = s.replace(/[.,](?=.*[.,])/g, '');
    s = s.replace(',', '.');
    var n = Number(s); return isFinite(n) ? n : null;
  }
  function grp(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function fnum(n, d) {
    if (n === null || n === undefined || !isFinite(n)) return '—';
    var neg = n < 0; n = Math.abs(n);
    var s = n.toFixed(d === undefined ? 2 : d), p = s.split('.');
    var r = grp(p[0]) + (p[1] && Number(p[1]) ? ',' + p[1] : '');
    return (neg ? '−' : '') + r;
  }
  function qty(n) { return fnum(n, 3).replace(/(,\d*?)0+$/, '$1').replace(/,$/, ''); }
  function rub(n) { return fnum(Math.round(n), 0) + ' ₽'; }
  function rubk(n) { return fnum(n, 2) + ' ₽'; }
  function pct(n, d) { return fnum(n * 100, d === undefined ? 1 : d) + '%'; }
  function plural(n, a, b, c) { n = Math.abs(n) % 100; var m = n % 10; return n > 10 && n < 20 ? c : m > 1 && m < 5 ? b : m === 1 ? a : c; }
  function dtRu(s) { var t = new Date(s); if (!s || isNaN(t)) return ''; var p = function (n) { return ('0' + n).slice(-2); }; return p(t.getDate()) + '.' + p(t.getMonth() + 1) + '.' + t.getFullYear() + ', ' + p(t.getHours()) + ':' + p(t.getMinutes()); }
  function nowIso() { return new Date().toISOString(); }
  function dRu(s) { var m = String(s || '').match(/(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '.' + m[2] + (String(new Date().getFullYear()) === m[1] ? '' : '.' + m[1]) : ''; }
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim(); }
  function unitN(u) {
    u = norm(u).replace(/[.\s]/g, '');
    if (/^(кг|килограмм)/.test(u)) return 'кг';
    if (/^(л|литр)/.test(u)) return 'л';
    if (/^(шт|штук)/.test(u)) return 'шт';
    if (/^(г|гр|грамм)$/.test(u)) return 'г';
    if (/^(уп|упак)/.test(u)) return 'уп';
    if (/^(дес|десят)/.test(u)) return 'дес';
    return u;
  }
  /* вес/объём одной штуки из названия: «430гх20», «0,5 кг», «1л», «500 мл» */
  function wOf(name) {
    var m = String(name || '').toLowerCase().replace(/(\d),(\d)/g, '$1.$2').match(/(\d+(?:\.\d+)?)\s*(кг|килограмм|гр|грамм|г|мл|миллилитр|л|литр)\.?(?=$|[^а-яё]|х)/);
    if (!m) return null; var v = Number(m[1]); if (!v) return null;
    var u = m[2];
    if (/^к/.test(u)) return { u: 'кг', v: v };
    if (/^г/.test(u)) return { u: 'кг', v: v / 1000 };
    if (/^м/.test(u)) return { u: 'л', v: v / 1000 };
    return { u: 'л', v: v };
  }
  function wTxt(w) { return w.v < 1 ? fnum(w.v * 1000, 0) + (w.u === 'кг' ? ' г' : ' мл') : fnum(w.v, w.v % 1 ? 2 : 0) + ' ' + w.u; }
  /* цена кандидата в единице позиции: «за шт» → «за кг» по весу в названии (и обратно) */
  function cConv(c, it) {
    var cu = unitN(c.unit), iu = unitN(it.unit);
    if (!c.unit || !it.unit || cu === iu) return { p: c.price };
    var big = function (u) { return u === 'кг' || u === 'л'; };
    if (big(iu) && !big(cu)) { var w = wOf(c.name) || wOf(c.product); if (w && w.u === iu) return { p: Math.round(c.price / w.v * 100) / 100, how: fnum(c.price, 2) + ' ₽ за ' + c.unit + ' (' + wTxt(w) + ') → за ' + iu }; }
    if (big(cu) && !big(iu)) { var w2 = wOf(it.name); if (w2 && w2.u === cu) return { p: Math.round(c.price * w2.v * 100) / 100, how: fnum(c.price, 2) + ' ₽ за ' + cu + ' × ' + wTxt(w2) + ' → за ' + it.unit }; }
    return { p: c.price, bad: true };
  }
  function toast(t) {
    var el = $('.toast'); if (!el) return;
    el.textContent = t; el.classList.add('on');
    clearTimeout(S.timers.toast); S.timers.toast = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }
  /* Статусы расчёта */
  var ST = [['think', 'Думаем'], ['go', 'Участвуем'], ['sent', 'Заявка подана'], ['won', 'Выиграли'], ['lost', 'Проиграли'], ['skip', 'Не участвуем']];
  var ST_K = {}; ST.forEach(function (x) { ST_K[x[0]] = x[1]; });
  /* До какого числа контракт: поле info.term или условие «Срок договора/контракта» — берётся самая поздняя дата */
  function termOf(d) {
    var I = d.info || {}, src = '', rx = /срок (договора|контракта|действия|исполнения)|действует|исполнени|^срок$|срок$/i;
    if (I.term) src = typeof I.term === 'string' ? I.term : [I.term.text, I.term.from, I.term.to].filter(Boolean).join(' ');
    if (!src) (I.facts || []).some(function (f) { if (f && rx.test(String(f.k || '')) && /\d{2}\.\d{2}\.\d{4}/.test(String(f.v || ''))) { src = String(f.v); return true; } return false; });
    if (!src) return null;
    var best = null; String(src).replace(/(\d{2})\.(\d{2})\.(\d{4})/g, function (m, a, b, c) { var t = new Date(c + '-' + b + '-' + a + 'T23:59:00+03:00'); if (!isNaN(t) && (!best || t > best.t)) best = { t: t, full: m }; return m; });
    if (!best) return null;
    var days = Math.floor((best.t - Date.now()) / 864e5), txt;
    if (days < 0) txt = 'срок прошёл';
    else if (days < 60) txt = 'ещё ' + days + ' ' + plural(days, 'день', 'дня', 'дней');
    else { var mo = Math.round(days / 30.4), y = Math.floor(mo / 12), r = mo % 12; txt = 'ещё ' + (y ? y + ' ' + plural(y, 'год', 'года', 'лет') + (r ? ' ' : '') : '') + (r ? r + ' мес.' : ''); }
    return { full: best.full, txt: txt, src: src, gone: days < 0, t: best.t.getTime() };
  }
  function ptQ(p) { return p.lat && p.lng ? p.lat + ',' + p.lng : p.address || ''; }
  function yMap(p) { return p.lat && p.lng ? 'https://yandex.ru/maps/?pt=' + p.lng + ',' + p.lat + '&z=16&l=map' : 'https://yandex.ru/maps/?text=' + encodeURIComponent(p.address || ''); }
  /* Маршрут в Яндекс Картах — всегда от склада на Мелитопольской (просьба Даниила, 25.11.2026). */
  var HOME_ADDR = 'г. Москва, ул. Мелитопольская, д. 1к2с2';
  function yRoute(pts) { return 'https://yandex.ru/maps/?rtext=' + encodeURIComponent(HOME_ADDR) + '~' + pts.map(function (p) { return encodeURIComponent(ptQ(p)); }).join('~') + '&rtt=auto'; }
  function points(d) { return ((d.info && d.info.points) || []).filter(function (p) { return p && (p.address || (p.lat && p.lng)); }); }
  function copyText(t, ok) {
    var done = function () { toast(ok || 'Скопировано'); };
    var old = function () { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Не удалось скопировать'); } a.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, old); else old();
  }
  function deadline(s) {
    var m = String(s || '').match(/(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
    if (!m) return null;
    var d = new Date(s); if (isNaN(d)) d = new Date(m[1] + '-' + m[2] + '-' + m[3] + 'T' + (m[4] || '23') + ':' + (m[5] || '59') + ':00+03:00');
    var left = d.getTime() - Date.now(), days = Math.floor(left / 864e5), o = { left: left, full: m[3] + '.' + m[2] + '.' + m[1] + (m[4] ? ', ' + m[4] + ':' + m[5] : ''), cls: '', txt: '' };
    if (left < 0) { o.cls = 'gone'; o.txt = 'приём окончен'; }
    else if (days < 1) { var h = Math.floor(left / 36e5); o.cls = 'hot'; o.txt = h < 1 ? 'меньше часа' : 'осталось ' + h + ' ч'; }
    else { o.cls = days <= 2 ? 'hot' : days <= 5 ? 'soon' : ''; o.txt = 'осталось ' + days + ' ' + plural(days, 'день', 'дня', 'дней'); }
    return o;
  }

  /* Плавная смена числа. */
  function tw(el, to, f) {
    if (!el) return;
    var from = el._v === undefined ? to : el._v;
    el._v = to; el._f = f;
    if (RM || from === to || !isFinite(from) || !isFinite(to)) { el.textContent = f(to); return; }
    var t0 = performance.now(), dur = 380;
    cancelAnimationFrame(el._raf);
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = f(from + (to - from) * e);
      if (k < 1) el._raf = requestAnimationFrame(step);
    })(t0);
  }

  /* Поле денег: пробелы между тысячами прямо при вводе («60 000»), курсор не прыгает. */
  function moneyFmt(s) {
    s = String(s).replace(/[^\d.,]/g, '').replace('.', ',');
    var i = s.indexOf(','); if (i >= 0) s = s.slice(0, i + 1) + s.slice(i + 1).replace(/,/g, '').slice(0, 2);
    var p = s.split(','); p[0] = p[0].replace(/^0+(?=\d)/, '');
    return grp(p[0]) + (p.length > 1 ? ',' + p[1] : '');
  }
  function moneyIn(inp) {
    inp.addEventListener('input', function () {
      var v = inp.value, pos = inp.selectionStart || 0, before = v.slice(0, pos).replace(/[^\d,.]/g, '').length;
      var f = moneyFmt(v); if (f === v) return;
      inp.value = f;
      var c = 0, p = 0; while (p < f.length && c < before) { if (/[\d,]/.test(f[p])) c++; p++; }
      try { inp.setSelectionRange(p, p); } catch (e) { /* пусто */ }
    });
  }
  function moneyShow(n) { return n === null || n === undefined ? '' : moneyFmt(String(Math.round(n * 100) / 100).replace('.', ',')); }

  /* ───────── связь со скриптом таблицы ───────── */
  function connected() { return !!(S.api && S.pass); }
  /* профили входа (29.12.2026): у каждого свой пароль в листе «Настройки»; 'ai' — вход для ИИ, права те же */
  var WHO = [['', 'Основной'], ['ai', 'ИИ Агент']];
  function whoName() { return S.who === 'ai' ? 'ИИ Агент' : 'Основной'; }
  function api(a, data) {
    var body = { a: a, pass: S.pass, who: S.who || '' }, sig = data && data._sig; for (var k in (data || {})) if (k !== '_sig') body[k] = data[k];
    return fetch(S.api, { method: 'POST', body: JSON.stringify(body), redirect: 'follow', signal: sig || undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok && j.err === 'pass') { S.pass = ''; ls(LS.pass, null); S.pst = 'pass'; S.sync = 'local'; paintPst(); throw new Error('pass'); }
        if (!j.ok) throw new Error(j.err || 'Ошибка');
        return j;
      });
  }

  /* ───────── хранилище расчётов ───────── */
  /* Хранилище на устройстве — IndexedDB (25.11.2026): localStorage общий для всего frudom.ru (там же сайт документов)
   * и переполнялся — «Браузер не дал сохранить». Расчёты и цены лежат в базе «fdc», ключи 'db' и 'prices'. */
  var IDB = { db: null, t: {} };
  function idbOpen() {
    if (IDB.p) return IDB.p;
    IDB.p = new Promise(function (ok) {
      try {
        var rq = indexedDB.open('fdc', 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
        rq.onsuccess = function () { IDB.db = rq.result; ok(rq.result); };
        rq.onerror = rq.onblocked = function () { ok(null); };
      } catch (e) { ok(null); }
      setTimeout(function () { ok(null); }, 2500);
    });
    return IDB.p;
  }
  function idbGet(k) {
    return idbOpen().then(function (db) {
      if (!db) return null;
      return new Promise(function (ok) {
        try { var rq = db.transaction('kv').objectStore('kv').get(k); rq.onsuccess = function () { ok(rq.result === undefined ? null : rq.result); }; rq.onerror = function () { ok(null); }; } catch (e) { ok(null); }
      });
    });
  }
  function idbSet(k, v) {
    return idbOpen().then(function (db) {
      if (!db) return false;
      return new Promise(function (ok) {
        try { var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = function () { ok(true); }; tx.onerror = tx.onabort = function () { ok(false); }; } catch (e) { ok(false); }
      });
    });
  }
  /* отложенная запись: последняя версия уходит в базу через 300 мс (и сразу при уходе со страницы) */
  function idbLater(k, get, now) {
    clearTimeout(IDB.t[k]);
    var go = function () {
      delete IDB.t[k]; var v = get();
      idbSet(k, v).then(function (ok) {
        if (ok) { if (k === 'db') ls(LS.db, null); if (k === 'prices') ls(LS.prices, null); return; }
        if (k === 'db') { try { localStorage.setItem(LS.db, v); } catch (e) { if (!IDB.warned) { IDB.warned = 1; toast('Браузер не дал сохранить на устройстве — расчёты хранятся в таблице'); } } }
      });
    };
    if (now) go(); else IDB.t[k] = setTimeout(go, 300);
  }
  function saveLocal(now) { idbLater('db', function () { return JSON.stringify(S.db); }, now); }
  function touch(d) { d.updated = nowIso(); saveLocal(); push(d.number); }
  /* Логистики в расчёте нет (VER 69): старая сумма уходит в d.logOld, чтобы её не вычитал и архив в Code.gs */
  function logOff(d) {
    if (!d.logistics && !d.logi) return;
    if (!d.logOld) d.logOld = { sum: d.logistics || 0, logi: d.logi || null };
    d.logistics = 0; delete d.logi;
  }
  function push(id) {
    if (!connected() || S.sync === 'off') return;
    clearTimeout(S.timers['p' + id]);
    S.timers['p' + id] = setTimeout(function () {
      var d = S.db[id]; if (!d) return; logOff(d);
      api('cput', { id: id, data: JSON.stringify(d) }).then(function () { S.sync = 'cloud'; paintPst(); wSync(); })
        .catch(function (e) { if (e.message === 'Неизвестная команда') { S.sync = 'off'; paintPst(); } else if (e.message !== 'pass' && /слишком/.test(e.message)) toast(e.message); });
    }, 1200);
  }
  function pull() {
    if (!connected()) return Promise.resolve();
    return api('clist').then(function (j) {
      var changed = 0, seen = {};
      (j.rows || []).forEach(function (r) {
        var d; try { d = JSON.parse(r.data); } catch (e) { return; }
        if (r.id === '__hist__') { if (d && histMerge(d.hist || [], d.cleared)) changed++; S.histSeen = 1; return; }
        if (r.id === '__ai__') { if (d && d.ai) aiMerge(d.ai); S.aiSeen = 1; return; }
        if (r.id === '__book__') { if (d && d.book && bookMerge(d.book)) changed++; S.bookSeen = 1; return; }
        if (!d || !d.number) return; seen[d.number] = 1;
        var mine = S.db[d.number];
        if (!mine || String(d.updated || '') > String(mine.updated || '')) {
          if (!mine && S.gone && S.gone[d.number]) return;
          S.db[d.number] = d; changed++;
        } else if (String(mine.updated || '') > String(d.updated || '')) push(d.number); /* (VER 74) правка с этого устройства не дошла до таблицы */
      });
      Object.keys(S.db).forEach(function (id) { if (!seen[id]) push(id); });
      if (!S.bookSeen && bookCount()) bookSave();
      if (!S.aiSeen && aiOn()) aiSave(aiCfg());
      if (!S.histSeen && S.hist.length) histSave();
      S.sync = 'cloud';
      if (!S.afill) { S.afill = 1; archFill(0); }
      if (purgeOld()) changed = 0;
      if (changed) { saveLocal(); applyPrices(); if (S.cur && !S.db[S.cur]) go(''); else soft(); }
      paintPst();
      inbox();
      if (!S.win) wLoad(); else wSync();
    }).catch(function (e) { if (e.message === 'Неизвестная команда') S.sync = 'off'; paintPst(); });
  }
  /* Файлы закупок, которые Claude положил в папку Google Диска «Контракты ФД — от Claude» (Code.gs ≥ 7). */
  function inbox() {
    if (S.inboxRun) return; S.inboxRun = 1;
    api('inbox').then(function (j) {
      var ok = [], bad = [], chain = Promise.resolve();
      (j.files || []).forEach(function (f) {
        chain = chain.then(function () {
          var r, err = '';
          try { r = importData(parseText(f.data)); if (!r.upd && !r.d.status) { r.d.fresh = 1; touch(r.d); } ok.push(r.d.number); } catch (e) { err = String(e.message || e); bad.push(f.name); }
          return api('inboxDone', { id: f.id, ok: !err, err: err }).catch(function () { /* пусто */ });
        });
      });
      return chain.then(function () {
        if (ok.length) { saveLocal(); applyPrices(); soft(); toast('Добавлено из Claude: ' + ok.length + (ok.length === 1 ? ' — № ' + ok[0] : '')); }
        if (bad.length) toast('Не открылись файлы: ' + bad.join(', '));
      });
    }).catch(function () { /* старый скрипт таблицы — молча */ }).then(function () { S.inboxRun = 0; });
  }

  /* ───────── чтение файла закупки ───────── */
  function parseText(t) {
    t = String(t || '').replace(/^﻿/, '').trim();
    var m = t.match(/```(?:json)?\s*([\s\S]*?)```/); if (m) t = m[1];
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b <= a) throw new Error('В тексте нет данных закупки');
    try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { throw new Error('Текст повреждён — скопируйте ответ целиком'); }
  }
  /* Принимает frudom-contract-v1, а также старую карточку (fdc:1) — переводит её в формат калькулятора. */
  function normalize(d) {
    if (d && d.fdc === 1 && Array.isArray(d.pos)) {
      d = { schema: 'frudom-contract-v1', number: String(d.id || ''), title: d.title || (d.ai && d.ai.title) || '', customer: d.ai && d.ai.customer ? (d.ai.customer.short || d.ai.customer.name || '') : '',
        nmck: d.sum !== undefined ? d.sum : d.ai && d.ai.sum, tax_percent: 8, logistics: 0, deadline: d.deadline || '', url: d.url || '',
        items: d.pos.map(function (p) { return { name: p.n || '', spec: p.ch || '', quantity: p.q, unit: p.u, unit_price: p.p, purchase_price: null, note: '' }; }), info: infoFromCard(d) };
    }
    if (!d || typeof d !== 'object' || !Array.isArray(d.items)) throw new Error('Это не файл закупки: нет списка товаров');
    if (d.schema && d.schema !== 'frudom-contract-v1') throw new Error('Неизвестный формат файла: ' + d.schema);
    var items = d.items.slice(0, 800).map(function (x, i) {
      var q = num(x.quantity), p = num(x.unit_price), pp = num(x.purchase_price);
      if (!x || !String(x.name || '').trim()) throw new Error('У позиции №' + (i + 1) + ' нет названия');
      if (q === null || q <= 0) { q = 1; x.qe = true; } /* количество не указано — «по цене за единицу» */
      if (p === null || p < 0) throw new Error('У позиции «' + x.name + '» нет цены');
      var it = { name: String(x.name).trim().slice(0, 300), quantity: q, unit: String(x.unit || '').trim().slice(0, 20), unit_price: p, purchase_price: pp !== null && pp >= 0 ? pp : null, note: String(x.note || '').slice(0, 300) };
      var spec = x.spec || x.tz || x.ch; if (spec) it.spec = String(spec).slice(0, 6000);
      if (it.purchase_price !== null) it.src = x.src && typeof x.src === 'object' ? x.src : { kind: 'file' };
      else if (x.noAuto) it.noAuto = true;
      if (x.qe) it.qe = true; if (x.qe && x.qu) it.qu = 1; if (x.web && typeof x.web === 'object' && Array.isArray(x.web.offers)) it.web = x.web;
      return it;
    });
    if (!items.length) throw new Error('В файле нет позиций');
    var number = String(d.number || d.id || '').trim() || ('без-номера-' + Date.now().toString(36));
    var sum = items.reduce(function (a, x) { return a + x.quantity * x.unit_price; }, 0);
    return {
      schema: 'frudom-contract-v1', number: number.slice(0, 60), title: String(d.title || '').slice(0, 300), customer: String(d.customer || '').slice(0, 300),
      nmck: num(d.nmck) !== null ? num(d.nmck) : Math.round(sum * 100) / 100, tax_percent: num(d.tax_percent) !== null ? num(d.tax_percent) : 8,
      logistics: 0, deadline: String(d.deadline || ''), url: String(d.url || ''),
      cut: num(d.cut) !== null ? Math.min(99, Math.max(0, num(d.cut))) : 10, items: items, added: d.added || nowIso(), updated: d.updated || nowIso(),
      info: cleanInfo(d.info),
      status: ST_K[d.status] ? d.status : '', note: String(d.note || '').slice(0, 2000), months: num(d.months) > 0 ? Math.round(num(d.months)) : 0,
      logOld: d.logOld || (num(d.logistics) > 0 ? { sum: num(d.logistics), logi: d.logi || null } : null),
      qm: d.qm === 'qty' || d.qm === 'money' ? d.qm : '', use: num(d.use) > 0 && num(d.use) <= 100 ? num(d.use) : 0,
      kind: d.kind === 'nonfood' || d.kind === 'food' ? d.kind : '',
      usum: num(d.usum) > 0 ? num(d.usum) : 0, usrc: String(d.usrc || '').slice(0, 200)
    };
  }
  /* Описание контракта: только простые данные, не больше ~30 000 знаков. */
  function cleanInfo(i) {
    if (!i || typeof i !== 'object') return null;
    try { var s = JSON.stringify(i); if (s.length > 30000) return null; return JSON.parse(s); } catch (e) { return null; }
  }
  /* Старая карточка (fdc:1) → описание */
  function infoFromCard(c) {
    var a = c.ai || {}, f = [];
    var add = function (k, v) { if (v) f.push({ k: k, v: String(v) }); };
    add('Закон', a.law); add('Способ', a.method); add('Площадка', a.platform); add('Только СМП', a.smp);
    add('Срок', a.term && (a.term.text || [a.term.from, a.term.to].filter(Boolean).join(' – ')));
    add('Поставки', a.delivery && a.delivery.freq); add('Срок поставки', a.delivery && a.delivery.lead);
    add('Оплата', a.payment && a.payment.text); add('Обеспечение заявки', a.security && a.security.bid);
    add('Обеспечение договора', a.security && a.security.contract); add('Штрафы', a.security && a.security.penalty);
    return { summary: a.summary || '', facts: f, verdict: a.verdict ? { level: a.verdict.level, text: a.verdict.text } : null,
      flags: (a.flags || []).map(function (x) { return { level: x.level, title: x.title, why: x.why + (x.quote ? ' — «' + x.quote + '»' : '') }; }),
      points: (c.points || []).map(function (p) { return { name: p.name, address: p.address, lat: p.lat, lng: p.lng }; }),
      sections: a.requirements && a.requirements.length ? [{ title: 'Требования', items: a.requirements }] : [] };
  }
  function importData(raw) {
    var d = normalize(raw), old = S.db[d.number], upd = !!old;
    if (old) {
      /* тот же контракт ещё раз: сохраняем мои цены и снижение */
      var mine = {}; old.items.forEach(function (x) { if (x.purchase_price !== null) mine[norm(x.name) + '|' + unitN(x.unit) + '|' + x.unit_price] = x; });
      d.items.forEach(function (x) { var m = mine[norm(x.name) + '|' + unitN(x.unit) + '|' + x.unit_price]; if (x.purchase_price === null && m) { x.purchase_price = m.purchase_price; x.src = m.src; } });
      d.cut = old.cut; d.added = old.added; if (old.qm) d.qm = old.qm; if (old.use) d.use = old.use;
      if (!d.months && old.months) d.months = old.months;
      if (!d.status && old.status) d.status = old.status; if (!d.note && old.note) d.note = old.note; if (!d.logOld && old.logOld) d.logOld = old.logOld;
      if (!d.info && old.info) d.info = old.info;
      if (old.fresh && !d.status) d.fresh = old.fresh; /* «новый» не возвращаем, если уже открывали или ставили статус */
      var specs = {}; old.items.forEach(function (x) { if (x.spec) specs[norm(x.name)] = x.spec; });
      d.items.forEach(function (x) { if (!x.spec && specs[norm(x.name)]) x.spec = specs[norm(x.name)]; });
    }
    if (S.gone) delete S.gone[d.number];
    S.db[d.number] = d; fill(d); touch(d);
    return { d: d, upd: upd };
  }
  function readFiles(files) {
    files = Array.prototype.slice.call(files || []).filter(function (f) { return f && f.size; });
    if (!files.length) return;
    var done = [], errs = [];
    var chain = Promise.resolve();
    var zips = files.filter(function (f) { return isZip(f); }), many = files.length > 1, skip = [];
    files = files.filter(function (f) { return !isZip(f); });
    zips.forEach(function (f, i) {
      chain = chain.then(function () { if (many) toast('Архив ' + (i + 1) + ' из ' + zips.length + ': ' + f.name); return openZip(f, many, skip); })
        .then(function (r) { if (r && r.d) done.push(r); });
    });
    files.forEach(function (f) {
      chain = chain.then(function () {
        if (f.size > 3e6) throw new Error('файл больше 3 МБ');
        return f.text();
      }).then(function (t) { var r = importData(parseText(t)); delete r.d.fresh; done.push(r); })
        .catch(function (e) { errs.push(f.name + ': ' + e.message); });
    });
    chain.then(function () {
      errs = errs.concat(skip.err || []);
      if (errs.length && done.length + errs.length < 2) toast(errs[0]);
      if (done.length === 1 && !many) { toast(done[0].upd ? 'Расчёт обновлён' : 'Закупка добавлена'); go(done[0].d.number); }
      else if (done.length) { toast('Добавлено закупок: ' + done.length + (errs.length ? ' · не открылись: ' + errs.length + ' (' + errs[0] + ')' : '') + (skip.length ? ' · нужен ИИ: ' + skip.length : '')); if (done.length === 1) go(done[0].d.number); else go(''); }
      else if (errs.length > 1) toast('Не открылись: ' + errs.length + ' · ' + errs[0]);
      if (skip.length) setTimeout(function () { noNoticeDlg(skip[0].files, skip[0].name + (skip.length > 1 ? ' и ещё ' + (skip.length - 1) : ''), skip.slice(1)); }, done.length ? 1200 : 0);
    });
  }

  /* ───────── архив закупки (ZIP из ЕИС) ─────────
   * Способ 1 — без ИИ: сайт сам читает «Извещение.html» (у 44-ФЗ оно одинаковое) — номер, сроки, НМЦК, адреса, товары с ТЗ.
   * Способ 2 — ИИ: документы архива уходят прямо из браузера в Claude (ключ — в «Настройках ИИ»), ответ — тот же файл закупки. */
  var CP866 = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмноп' + new Array(49).join('_') + 'рстуфхцчшщъыьэюяЁёЄєЇїЎў°∙·√№¤■ ';
  function isZip(f, b) { return /\.zip$/i.test(f && f.name || '') || /zip/i.test(f && f.type || '') || (b && b[0] === 0x50 && b[1] === 0x4B && b[2] === 3 && b[3] === 4); }
  function zName(b) {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { /* не UTF-8 */ }
    var s = ''; for (var i = 0; i < b.length; i++) s += b[i] < 128 ? String.fromCharCode(b[i]) : CP866.charAt(b[i] - 128);
    return s;
  }
  function inflate(data) {
    if (!window.DecompressionStream) return Promise.reject(new Error('Браузер старый и не умеет открывать архивы — обновите его'));
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (a) { return new Uint8Array(a); });
  }
  function unzip(buf) {
    var b = new Uint8Array(buf), dv = new DataView(b.buffer, b.byteOffset, b.byteLength), i, out = [];
    for (i = b.length - 22; i >= Math.max(0, b.length - 65600); i--) if (dv.getUint32(i, true) === 0x06054b50) break;
    if (i < 0) return Promise.reject(new Error('Архив повреждён или это не ZIP'));
    var n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true), list = [];
    for (var k = 0; k < n && p + 46 <= b.length; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      var fl = dv.getUint16(p + 8, true), meth = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lh = dv.getUint32(p + 42, true);
      var nb = b.subarray(p + 46, p + 46 + nl), name = (fl & 0x800) ? new TextDecoder('utf-8').decode(nb) : zName(nb);
      /* имя в Юникоде в доп. поле 0x7075 */
      var ex = p + 46 + nl, ee = ex + el;
      while (ex + 4 <= ee) { var id = dv.getUint16(ex, true), sz = dv.getUint16(ex + 2, true); if (id === 0x7075 && sz > 5) { try { name = new TextDecoder('utf-8').decode(b.subarray(ex + 9, ex + 4 + sz)); } catch (e) { /* пусто */ } } ex += 4 + sz; }
      list.push({ name: name, meth: meth, cs: cs, lh: lh });
      p += 46 + nl + el + cl;
    }
    var chain = Promise.resolve();
    list.forEach(function (e) {
      if (/\/$/.test(e.name)) return;
      chain = chain.then(function () {
        var q = e.lh, st = q + 30 + dv.getUint16(q + 26, true) + dv.getUint16(q + 28, true), raw = b.subarray(st, st + e.cs);
        return (e.meth === 0 ? Promise.resolve(raw) : e.meth === 8 ? inflate(raw) : Promise.reject(new Error('сжатие ' + e.meth)))
          .then(function (data) { out.push({ name: e.name.split('/').pop(), path: e.name, data: data }); }, function () { /* файл пропускаем */ });
      });
    });
    return chain.then(function () { return out; });
  }
  /* все файлы архива, вложенные архивы тоже раскрываются */
  function unzipDeep(buf, depth) {
    return unzip(buf).then(function (fs) {
      var res = [], chain = Promise.resolve();
      fs.forEach(function (f) {
        if (/\.zip$/i.test(f.name) && (depth || 0) < 3) chain = chain.then(function () { return unzipDeep(f.data, (depth || 0) + 1).then(function (sub) { res = res.concat(sub); }, function () { /* пусто */ }); });
        else res.push(f);
      });
      return chain.then(function () { return res; });
    });
  }
  function decodeTxt(u) {
    var t = new TextDecoder('utf-8').decode(u);
    if ((t.match(/�/g) || []).length > 20) try { t = new TextDecoder('windows-1251').decode(u); } catch (e) { /* пусто */ }
    return t;
  }
  function elTxt(el) {
    if (!el) return '';
    var c = el.cloneNode(true), w = document.createTreeWalker(c, 4), tn;
    while ((tn = w.nextNode())) tn.nodeValue = tn.nodeValue.replace(/\s+/g, ' ');
    $$('br', c).forEach(function (br) { br.replaceWith('\n'); }); $$('p,div,li,tr', c).forEach(function (x) { x.append('\n'); });
    return c.textContent.split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('\n');
  }
  function oneLine(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  var ORG = [['МУНИЦИПАЛЬНОЕ БЮДЖЕТНОЕ ОБЩЕОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ', 'МБОУ'], ['МУНИЦИПАЛЬНОЕ АВТОНОМНОЕ ОБЩЕОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ', 'МАОУ'], ['МУНИЦИПАЛЬНОЕ БЮДЖЕТНОЕ ДОШКОЛЬНОЕ ОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ', 'МБДОУ'],
    ['МУНИЦИПАЛЬНОЕ АВТОНОМНОЕ ДОШКОЛЬНОЕ ОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ', 'МАДОУ'], ['МУНИЦИПАЛЬНОЕ ДОШКОЛЬНОЕ ОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ', 'МДОУ'], ['МУНИЦИПАЛЬНОЕ ОБЩЕОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ', 'МОУ'],
    ['ГОСУДАРСТВЕННОЕ БЮДЖЕТНОЕ УЧРЕЖДЕНИЕ ЗДРАВООХРАНЕНИЯ', 'ГБУЗ'], ['ГОСУДАРСТВЕННОЕ АВТОНОМНОЕ УЧРЕЖДЕНИЕ ЗДРАВООХРАНЕНИЯ', 'ГАУЗ'], ['ГОСУДАРСТВЕННОЕ БЮДЖЕТНОЕ ОБЩЕОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ', 'ГБОУ'],
    ['ГОСУДАРСТВЕННОЕ БЮДЖЕТНОЕ ПРОФЕССИОНАЛЬНОЕ ОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ', 'ГБПОУ'], ['ГОСУДАРСТВЕННОЕ АВТОНОМНОЕ ПРОФЕССИОНАЛЬНОЕ ОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ', 'ГАПОУ'],
    ['ГОСУДАРСТВЕННОЕ БЮДЖЕТНОЕ УЧРЕЖДЕНИЕ', 'ГБУ'], ['ГОСУДАРСТВЕННОЕ АВТОНОМНОЕ УЧРЕЖДЕНИЕ', 'ГАУ'], ['ГОСУДАРСТВЕННОЕ КАЗЕННОЕ УЧРЕЖДЕНИЕ', 'ГКУ'],
    ['ФЕДЕРАЛЬНОЕ ГОСУДАРСТВЕННОЕ БЮДЖЕТНОЕ ОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ ВЫСШЕГО ОБРАЗОВАНИЯ', 'ФГБОУ ВО'], ['ФЕДЕРАЛЬНОЕ ГОСУДАРСТВЕННОЕ БЮДЖЕТНОЕ НАУЧНОЕ УЧРЕЖДЕНИЕ', 'ФГБНУ'],
    ['ФЕДЕРАЛЬНОЕ ГОСУДАРСТВЕННОЕ БЮДЖЕТНОЕ УЧРЕЖДЕНИЕ', 'ФГБУ'], ['ФЕДЕРАЛЬНОЕ ГОСУДАРСТВЕННОЕ КАЗЕННОЕ УЧРЕЖДЕНИЕ', 'ФГКУ'], ['ФЕДЕРАЛЬНОЕ ГОСУДАРСТВЕННОЕ УНИТАРНОЕ ПРЕДПРИЯТИЕ', 'ФГУП'],
    ['МУНИЦИПАЛЬНОЕ БЮДЖЕТНОЕ УЧРЕЖДЕНИЕ', 'МБУ'], ['МУНИЦИПАЛЬНОЕ КАЗЕННОЕ УЧРЕЖДЕНИЕ', 'МКУ'], ['МУНИЦИПАЛЬНОЕ АВТОНОМНОЕ УЧРЕЖДЕНИЕ', 'МАУ'], ['ГОСУДАРСТВЕННОЕ УНИТАРНОЕ ПРЕДПРИЯТИЕ', 'ГУП'],
    ['МУНИЦИПАЛЬНОЕ УНИТАРНОЕ ПРЕДПРИЯТИЕ', 'МУП'], ['ОБЩЕСТВО С ОГРАНИЧЕННОЙ ОТВЕТСТВЕННОСТЬЮ', 'ООО'], ['АКЦИОНЕРНОЕ ОБЩЕСТВО', 'АО']];
  function shortOrg(s) {
    s = oneLine(s).replace(/["“”„]([^"“”„]+)["“”]/g, '«$1»').replace(/"/g, ''); var up = s.toUpperCase(), ab = '';
    ORG.some(function (o) { if (up.indexOf(o[0]) === 0) { ab = o[1]; s = s.slice(o[0].length).trim(); return true; } return false; });
    if (s === s.toUpperCase()) s = s.toLowerCase().replace(/(^|«|\s№?\s?)([а-яё])/, function (m, a, c) { return a + c.toUpperCase(); }).replace(/«([а-яё])/g, function (m, c) { return '«' + c.toUpperCase(); }).replace(/(\sг\.\s?|\sимени\s|\sим\.\s?)([а-яё])/g, function (m, a, c) { return a + c.toUpperCase(); })
      .replace(/^Города\s/, 'города ').replace(/(^|[\s«])(москв|московск|санкт-петербург)/g, function (m, a, c) { return a + c.charAt(0).toUpperCase() + c.slice(1); });
    return (ab ? ab + ' ' : '') + s;
  }
  var UNITS = { 'килограмм': 'кг', 'грамм': 'г', 'тонна': 'т', 'литр': 'л', 'миллилитр': 'мл', 'штука': 'шт', 'упаковка': 'уп', 'пачка': 'пачка', 'банка': 'банка', 'бутылка': 'бут', 'десяток': 'дес', 'набор': 'набор', 'коробка': 'кор', 'пара': 'пар' };
  function unitShort(u) { var l = oneLine(u).toLowerCase().split(/[;(]/)[0].trim(); return UNITS[l] || (l.length > 12 ? l.slice(0, 12) : l); }
  function msk(s) {
    var m = String(s || '').match(/(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2}))?(?:.*?МСК\s*([+-]\s*\d+))?/);
    if (!m) return '';
    var off = 3 + (m[6] ? Number(m[6].replace(/\s/g, '')) : 0), oh = (off < 0 ? '-' : '+') + ('0' + Math.abs(off)).slice(-2) + ':00';
    return m[3] + '-' + m[2] + '-' + m[1] + 'T' + ('0' + (m[4] || '23')).slice(-2) + ':' + (m[5] || '59') + ':00' + oh;
  }
  function moneyOf(s) { var m = String(s || '').match(/(\d[\d\s ]*(?:[.,]\d+)?)/); return m ? num(m[1]) : null; }
  /* Извещение ЕИС (печатная форма) → файл закупки */
  function fromNotice(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html'), P = {}, PA = {}, all = oneLine(doc.body ? doc.body.textContent : '');
    $$('tr', doc).forEach(function (tr) {
      var c = tr.cells; if (!c || c.length !== 2 || c[0].querySelector('table')) return;
      var k = oneLine(c[0].textContent); if (!k || k.length > 160) return;
      var v = elTxt(c[1]); (PA[k] = PA[k] || []).push(v);
      if (P[k] === undefined) P[k] = v;
    });
    var getAll = function (re) { var o = []; for (var k in PA) if (re.test(k)) o = o.concat(PA[k]); return o; };
    /* совместная закупка: несколько заказчиков со своей ценой */
    var joint = [], jm = all.split('Требования заказчиков')[1] || '';
    jm.replace(/(?:^|\s)(\d{1,2})\s+((?:МУНИЦИПАЛЬНОЕ|ГОСУДАРСТВЕННОЕ|ФЕДЕРАЛЬНОЕ|ОБЛАСТНОЕ|КРАЕВОЕ)[^]{5,250}?)\s+(?:Максимальное значение цены контракта|Начальная \(максимальная\) цена контракта)\s+([\d.]+)/g, function (m, n, nm, pr) { if (Number(n) === joint.length + 1) joint.push({ name: oneLine(nm), price: num(pr) }); return m; });
    var get = function (re) { for (var k in P) if (re.test(k) && P[k]) return P[k]; return ''; };
    var number = get(/^Номер извещения/) || (all.match(/закупки\s*№\s*(\d{11,25})/) || [])[1] || '';
    if (!number) throw new Error('Не похоже на извещение ЕИС');
    var title = oneLine(get(/^Наименование объекта закупки/)), tp = title.split(' : ');
    if (tp.length === 2) title = tp[1].length >= 8 ? tp[1] : tp[0];
    title = title.charAt(0).toUpperCase() + title.slice(1);
    var custFull = '', cq = doc.querySelector('table.customer-qty-table td');
    if (cq) custFull = oneLine(cq.textContent);
    if (!custFull) custFull = oneLine(get(/^Полное наименование заказчика|^Наименование заказчика/) || get(/^Организация, осуществляющая размещение/));
    var unitMode = /Невозможно определить количество[^.]{0,80}?\sДа\b/.test(all) || !!get(/^Максимальное значение цены контракта/);
    var nmck = moneyOf(get(/^Начальная \(максимальная\) цена контракта/) || get(/^Максимальное значение цены контракта/));
    var dlRaw = get(/^Дата и время окончания срока подачи заявок/);
    /* товары */
    var items = [], last = null;
    $$('table', doc).forEach(function (t) {
      if (t.closest('table') !== t) return;
      var rows = t.rows; if (!rows || !rows.length) return;
      var h = Array.prototype.map.call(rows[0].cells, function (c) { return oneLine(c.textContent); });
      if (h.length >= 4 && /^Наименование товара/.test(h[0]) && h.some(function (x) { return /^Цена за единицу/.test(x); })) {
        var iu = h.findIndex(function (x) { return /^Единица измерения/.test(x); }), ip = h.findIndex(function (x) { return /^Цена за единицу/.test(x); }),
          iq = h.findIndex(function (x) { return /Количество/.test(x); }), ic = h.findIndex(function (x) { return /^Стоимость позиции/.test(x); });
        for (var r = 1; r < rows.length; r++) {
          var c = rows[r].cells; if (c.length < h.length - 1) continue;
          var nm = oneLine(elTxt(c[0]).split(/\n?Идентификатор/)[0]), price = num(oneLine(c[ip] && c[ip].textContent)), q = null;
          if (!nm || price === null) continue;
          if (iq >= 0 && c[iq]) {
            var inner = c[iq].querySelectorAll('table.customer-qty-table tr');
            if (inner.length) { q = 0; Array.prototype.forEach.call(inner, function (tr) { var cc = tr.cells; var v = cc.length ? num(oneLine(cc[cc.length - 1].textContent)) : null; if (v) q += v; }); }
            else q = num(oneLine(c[iq].textContent));
          }
          if (!q && !unitMode && ic >= 0 && c[ic]) { var cost = num(oneLine(c[ic].textContent)); if (cost && price) q = Math.round(cost / price * 1000) / 1000; }
          last = { name: nm, quantity: q && q > 0 ? q : 1, unit: unitShort(c[iu] ? c[iu].textContent : ''), unit_price: price, purchase_price: null, note: '', spec: '', ch: [] };
          if (!(q && q > 0)) last.qe = true;
          items.push(last);
        }
        return;
      }
      if (last && /^Характеристики товара/.test(h[0] || '')) {
        var cur = null;
        for (var r2 = 1; r2 < rows.length; r2++) {
          var cc = Array.prototype.map.call(rows[r2].cells, function (x) { return oneLine(x.textContent); });
          if (/^Наименование характеристики/.test(cc[0] || '')) continue;
          if (cc.length >= 3) { cur = { k: cc[0], v: cc[1] }; last.ch.push(cur); }
          else if (cur && cc[0] && !/не может изменяться|участник закупки указывает/i.test(cc[0])) cur.v += ' ' + cc[0];
        }
      }
    });
    if (!items.length) throw new Error('В извещении не нашлось товаров');
    items.forEach(function (it) {
      it.spec = it.ch.map(function (x) { return x.k + ': ' + x.v; }).join('\n');
      it.note = it.ch.filter(function (x) { return !/^(да|нет|без вакуума)$/i.test(x.v) && !/^Нормативн/i.test(x.k) && (/сорт|вид|жирност|доля жира|фасов|масса|объем|объём|обьем|класс|калибр|категор|штук/i.test(x.k) || x.v.length < 25); }).slice(0, 4).map(function (x) {
        if (!/^[≥≤<>\d]/.test(x.v)) return x.v;
        var k = /масса нетто/i.test(x.k) ? 'фасовка' : /жир/i.test(x.k) ? 'жирность' : /об[ъь]?ем/i.test(x.k) ? 'объём' : /штук/i.test(x.k) ? 'штук в упаковке' : x.k.toLowerCase();
        return k + ' ' + x.v;
      }).join(', ').slice(0, 140);
      delete it.ch;
    });
    /* адреса */
    var pts = getAll(/^Место поставки товара/).join('\n').split('\n').map(function (a) { return a.replace(/^Российская Федерация,\s*/, '').replace(/^обл\.\s*([А-ЯЁ][а-яё]+ая)/, '$1 область').replace(/[\s,;.]+$/, '').trim(); })
      .filter(function (a, i, arr) { return a.length > 8 && arr.indexOf(a) === i; })
      .map(function (a) { return { name: '', address: a, note: '' }; });
    /* условия */
    var F = [], add = function (k, v) { v = oneLine(v); if (v) F.push({ k: k, v: v.length > 300 ? v.slice(0, 297) + '…' : v }); };
    add('Закон', '44-ФЗ');
    add('Способ', get(/^Способ определения поставщика/));
    add('Площадка', get(/^Наименование электронной площадки/));
    add('Подача заявок до', dlRaw);
    add('Торги', get(/^Дата проведения процедуры подачи предложений/));
    add('Итоги', get(/^Дата подведения итогов/));
    if (unitMode) add('Максимальная цена контракта', nmck ? rub(nmck) + ' — количество не определено, платят по цене за единицу по заявкам' : '');
    add('Обеспечение заявки', (moneyOf(get(/^Размер обеспечения заявки/)) ? rub(moneyOf(get(/^Размер обеспечения заявки/))) : get(/^Размер обеспечения заявки/)) + (/не требуется/i.test(get(/^Требуется обеспечение заявки/)) ? '' : ''));
    var sec = get(/^Размер обеспечения исполнения контракта/); add('Обеспечение контракта', moneyOf(sec) && !/%/.test(sec) ? rub(moneyOf(sec)) : /%/.test(sec) && nmck ? fnum(moneyOf(sec), 1) + '% — ' + rub(nmck * moneyOf(sec) / 100) : sec);
    var start = get(/^Дата начала исполнения контракта/), end = get(/^Срок исполнения контракта|^Дата окончания исполнения контракта/);
    var term = end ? (start ? start + ' по ' : 'по ') + end : '';
    add('Срок контракта', term);
    add('Преимущества', get(/^Преимущества$/));
    add('Ограничения', get(/^Ограничения$|^Условия, запреты и ограничения/));
    var req = get(/^Требования к участникам/);
    add('ИКЗ', get(/^Идентификационный код закупки/));
    var who = [oneLine(get(/^Ответственное должностное лицо/)), get(/^Номер контактного телефона/), get(/^Адрес электронной почты/)].filter(Boolean).join(', ');
    add('Контакт заказчика', who);
    if (joint.length > 1) {
      add('Совместная закупка', joint.length + ' ' + plural(joint.length, 'заказчик', 'заказчика', 'заказчиков') + ', у каждого свой контракт: ' + joint.map(function (j) { return shortOrg(j.name) + ' — ' + rub(j.price); }).join('; '));
      var sz = getAll(/^Размер обеспечения заявки/).map(moneyOf).filter(Boolean), sc = getAll(/^Размер обеспечения исполнения контракта/).map(moneyOf).filter(Boolean);
      if (sz.length > 1) F.forEach(function (f) { if (f.k === 'Обеспечение заявки') f.v = 'всего ' + rub(sz.reduce(function (a, b) { return a + b; }, 0)) + ' (' + sz.map(rub).join(' + ') + ')'; });
      if (sc.length > 1) F.forEach(function (f) { if (f.k === 'Обеспечение контракта') f.v = 'всего ' + rub(sc.reduce(function (a, b) { return a + b; }, 0)) + ' (' + sc.map(rub).join(' + ') + ')'; });
    } else if (custFull) add('Заказчик полностью', custFull);
    /* что видно сразу без ИИ */
    var flags = [];
    if (unitMode) flags.push({ level: 'yellow', title: 'Количество не указано — оплата по заявкам', why: 'Заказчик закупает по цене за единицу на сумму до ' + (nmck ? rub(nmck) : 'максимальной цены') + '. Объём заранее не известен — впишите примерное количество в строках (поле «примерно») или сделайте разбор ИИ: он поищет объёмы в документах.' });
    if (/опыт/i.test(req)) flags.push({ level: 'yellow', title: 'Нужен опыт исполнения договора', why: oneLine((req.match(/[^;\n]*опыт[^;\n]*/i) || [''])[0]).replace(/^\d+\)\s*/, '').slice(0, 400) + (/не менее 20 процентов/.test(req) && nmck ? ' — то есть договор от ' + rub(nmck * 0.2) + ' с актом приёмки.' : '') });
    if (/малого предпринимательства|СМП|социально ориентированн|ч\.\s*3\s*ст\.\s*30/i.test(get(/^Ограничения$|^Условия, запреты и ограничения/) + ' ' + get(/^Преимущества$/))) flags.push({ level: 'green', title: 'Только для малого бизнеса (СМП)', why: 'Крупные компании не участвуют; обеспечение контракта для СМП часто можно не вносить, если есть опыт.' });
    if (/запрет|национальн/i.test(get(/^Ограничения$|^Условия, запреты и ограничения/))) flags.push({ level: 'yellow', title: 'Национальный режим / ограничения по стране', why: oneLine(get(/^Ограничения$|^Условия, запреты и ограничения/)).slice(0, 400) });
    if (pts.length > 1) flags.push({ level: 'yellow', title: pts.length + ' ' + plural(pts.length, 'адрес', 'адреса', 'адресов') + ' доставки', why: 'Заложите логистику на каждую точку.' });
    return {
      schema: 'frudom-contract-v1', number: number, title: title || 'Закупка ' + number, customer: joint.length > 1 ? 'Совместная закупка: ' + joint.length + ' ' + plural(joint.length, 'заказчик', 'заказчика', 'заказчиков') : shortOrg(custFull), nmck: nmck, tax_percent: 8, logistics: 0,
      deadline: msk(dlRaw), url: 'https://zakupki.gov.ru/epz/order/notice/' + (/конкурс/i.test(get(/^Способ определения/)) ? 'ok20' : /котиров/i.test(get(/^Способ определения/)) ? 'ezk20' : 'ea20') + '/view/common-info.html?regNumber=' + number, items: items,
      info: { src: 'notice', term: term, facts: F, flags: flags, points: pts }, unitMode: unitMode,
      usum: unitMode ? Math.round(items.reduce(function (a, x) { return a + (num(x.unit_price) || 0); }, 0) * 100) / 100 : 0, usrc: unitMode ? 'цены из извещения ЕИС' : ''
    };
  }
  /* Word (.docx/.odt) и Excel (.xlsx) → текст: таблицы строками через « | » */
  function xmlTxt(x) { return x.replace(/<w:tab\/>/g, '\t').replace(/<\/w:tc>|<\/table:table-cell>/g, ' | ').replace(/<\/w:p>|<\/text:p>|<\/w:tr>|<\/table:table-row>/g, '\n').replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim(); }
  function officeTxt(f) {
    return unzip(f.data).then(function (fs) {
      var get = function (re) { return fs.filter(function (x) { return re.test(x.path); }); };
      if (/\.(docx|docm|dotx)$/i.test(f.name)) return get(/^word\/document\.xml$/).map(function (x) { return xmlTxt(new TextDecoder().decode(x.data)); }).join('\n');
      if (/\.(odt|ods)$/i.test(f.name)) return get(/^content\.xml$/).map(function (x) { return xmlTxt(new TextDecoder().decode(x.data)); }).join('\n');
      var ss = [], sh = get(/^xl\/sharedStrings\.xml$/)[0];
      if (sh) new TextDecoder().decode(sh.data).replace(/<si>([\s\S]*?)<\/si>/g, function (m, a) { ss.push(a.replace(/<[^>]+>/g, '')); return m; });
      return get(/^xl\/worksheets\/sheet\d+\.xml$/).map(function (x) {
        return new TextDecoder().decode(x.data).split('</row>').map(function (row) {
          var cells = []; row.replace(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, function (m, at, body) {
            var v = (String(body || '').match(/<v>([\s\S]*?)<\/v>/) || [])[1] || (String(body || '').match(/<t[^>]*>([\s\S]*?)<\/t>/) || [])[1] || '';
            if (/t="s"/.test(at)) v = ss[Number(v)] || ''; cells.push(v); return m;
          });
          return cells.join(' | ');
        }).filter(function (l) { return l.replace(/[|\s]/g, ''); }).join('\n');
      }).join('\n\n');
    });
  }
  /* старый .doc / .rtf — вытаскиваем, что получится */
  function legacyTxt(f) {
    if (/\.rtf$/i.test(f.name)) {
      var r = new TextDecoder('latin1').decode(f.data).replace(/\\'([0-9a-f]{2})/gi, function (m, h) { var c = parseInt(h, 16); return c >= 192 ? String.fromCharCode(0x410 + c - 192) : c === 168 ? 'Ё' : c === 184 ? 'ё' : String.fromCharCode(c); });
      return r.replace(/\\par[d]?/g, '\n').replace(/\\[a-z]+-?\d* ?|[{}]/gi, '').replace(/\n\s*\n+/g, '\n');
    }
    var t = new TextDecoder('utf-16le').decode(f.data), parts = t.match(/[Ѐ-ӿ\w\s.,;:№%()«»"\-–—\/]{6,}/g) || [];
    return parts.map(function (s) { return s.replace(/\s+/g, ' ').trim(); }).filter(function (s) { return /[Ѐ-ӿ]{3}/.test(s); }).join('\n');
  }
  function b64(u) { var s = '', ch = 0x8000; for (var i = 0; i < u.length; i += ch) s += String.fromCharCode.apply(null, u.subarray(i, i + ch)); return btoa(s); }
  /* количества из ТЗ (таблица «Наименование … Количество») — для закупок, где в извещении их нет */
  function qtyFromDocs(base, files) {
    var need = base.items.filter(function (x) { return x.qe; }); if (!need.length) return Promise.resolve(0);
    var docs = files.filter(function (f) { return /\.(docx|xlsx)$/i.test(f.name) && !/контракт|требован|инструкц|гарант/i.test(f.name); }), found = 0, chain = Promise.resolve();
    docs.forEach(function (f) {
      chain = chain.then(function () { return officeTxt(f); }).then(function (t) {
        var qi = -1, ni = -1;
        String(t || '').split('\n').forEach(function (l) {
          var c = l.split(' | ').map(function (x) { return x.trim(); });
          var a = c.findIndex(function (x) { return /^(наименование|наим\.)/i.test(x); }), b = c.findIndex(function (x) { return /количеств|объем|объём|кол-во/i.test(x); });
          if (a >= 0 && b >= 0) { ni = a; qi = b; return; }
          if (qi < 0 || !c[ni]) return;
          var q = num(c[qi]); if (!q || q <= 0) return;
          var nn = norm(c[ni]);
          need.forEach(function (it) { if (it.qe && (norm(it.name) === nn || nn.indexOf(norm(it.name)) === 0)) { it.quantity = q; delete it.qe; found++; } });
        });
      }, function () { /* пусто */ });
    });
    return chain.then(function () { return found; });
  }
  function findNotice(files) {
    var h = files.filter(function (f) { return /\.html?$/i.test(f.name); });
    h.sort(function (a, b) { return (/^Извещение/i.test(b.name) ? 1 : 0) - (/^Извещение/i.test(a.name) ? 1 : 0); });
    for (var i = 0; i < h.length; i++) { var t = decodeTxt(h[i].data); if (/Извещение о проведении|parameterValue/.test(t) && /Номер извещения|для закупки №/.test(t)) return t; }
    return '';
  }
  /* архив сохраняется в браузере — разбор ИИ можно сделать и позже */
  function zipKeep(number, blob) { if (!window.caches) return; caches.open('fdc-zip').then(function (c) { return c.put('/zip/' + encodeURIComponent(number), new Response(blob)); }).catch(function () { /* пусто */ }); }
  function zipGet(number) {
    if (S.zips && S.zips[number]) return Promise.resolve(S.zips[number]);
    if (!window.caches) return Promise.resolve(null);
    return caches.open('fdc-zip').then(function (c) { return c.match('/zip/' + encodeURIComponent(number)); }).then(function (r) { return r ? r.arrayBuffer().then(unzipDeep) : null; }).catch(function () { return null; });
  }
  function zipDrop(number) { if (S.zips) delete S.zips[number]; if (window.caches) caches.open('fdc-zip').then(function (c) { c.delete('/zip/' + encodeURIComponent(number)); }).catch(function () { /* пусто */ }); }
  /* Открыть архив: сначала сам (извещение), иначе — ИИ */
  /* many: несколько файлов разом — не переходить в расчёт, вернуть результат; skip — сюда пишутся архивы без извещения */
  function openZip(f, many, skip) {
    toast(many ? 'Открываю ' + f.name + '…' : 'Открываю архив…');
    return f.arrayBuffer().then(function (buf) { return unzipDeep(buf).then(function (files) { return { files: files, buf: buf }; }); }).then(function (z) {
      var files = z.files, html = findNotice(files), base = null;
      if (html) try { base = fromNotice(html); } catch (e) { base = null; }
      if (!base) {
        if (aiOn()) return aiRun(files, null, f.name, many);
        if (many && skip) { skip.push({ files: files, name: f.name }); return null; }
        noNoticeDlg(files, f.name); return null;
      }
      return qtyFromDocs(base, files).then(function (found) {
        var um = base.unitMode; delete base.unitMode;
        var r = importData(base);
        S.zips = S.zips || {}; S.zips[r.d.number] = files; zipKeep(r.d.number, new Blob([z.buf]));
        var qe = r.d.items.filter(function (x) { return x.qe; }).length;
        if (many) return r;
        toast((r.upd ? 'Расчёт обновлён' : 'Закупка открыта') + ' из извещения' + (found ? ' · количество взято из ТЗ' : '') + (qe ? ' · впишите примерное количество' : ''));
        go(r.d.number);
        return r;
      });
    }).catch(function (e) { if (skip) skip.err = (skip.err || []).concat(f.name + ': ' + e.message); toast(f.name + ': ' + e.message); });
  }
  function noNoticeDlg(files, name, more) {
    var s = sheet('<div class="hd"><div class="tx"><h2>Нужен разбор ИИ</h2><div class="mut sm" style="margin-top:4px">' + esc(name) + ' · ' + files.length + ' ' + plural(files.length, 'файл', 'файла', 'файлов') + '</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd"><p>В архиве нет извещения ЕИС — так бывает у закупок по 223-ФЗ: каждый заказчик пишет документы по-своему, и без ИИ сайт их не разберёт.</p>' +
      '<p class="mut" style="margin-top:10px">Подключите Claude — сайт сам отправит ему документы и через 1–2 минуты откроет расчёт. Или пришлите архив в чат Claude, как раньше, и загрузите готовый файл.</p></div>' +
      '<div class="ft"><button class="btn gh" data-x>Закрыть</button><button class="btn pri" data-ok>' + IC.ai + 'Подключить ИИ</button></div>');
    $('[data-ok]', s.el).onclick = function () {
      s.close();
      aiDlg(function () { var ch = aiRun(files, null, name, !!(more && more.length)); (more || []).forEach(function (m, i) { ch = Promise.resolve(ch).then(function () { return aiRun(m.files, null, m.name, i < more.length - 1); }); }); });
    };
  }

  /* ───────── разбор ИИ (Claude) ───────── */
  var AI_MODELS = [['claude-sonnet-5-5', 'Sonnet 5.5 — быстро и недорого', 2, 10], ['claude-opus-5-5', 'Opus 5.5 — подробнее, дороже', 4, 20], ['claude-haiku-5-5', 'Haiku 5.5 — дёшево, проще', 0.1, 0.5]];
  function aiCfg() { try { return JSON.parse(ls('fdc-ai-v1') || '{}') || {}; } catch (e) { return {}; } }
  function aiOn() { return !!aiCfg().key; }
  function aiSave(c, quiet) {
    c.at = c.at || nowIso(); ls('fdc-ai-v1', JSON.stringify(c));
    if (!quiet && connected() && S.sync !== 'off') api('cput', { id: '__ai__', data: JSON.stringify({ items: [], title: 'Настройки ИИ калькулятора (служебная строка, не удалять)', ai: c, updated: nowIso() }) }).catch(function () { /* пусто */ });
  }
  function aiMerge(c) { var my = aiCfg(); if (c && String(c.at || '') > String(my.at || '')) { aiSave(c, true); return true; } if (!c && my.key) aiSave(my); return false; }
  function aiDlg(then) {
    var c = aiCfg(), m = c.model || AI_MODELS[0][0];
    var s = sheet('<div class="hd"><div class="tx"><h2>ИИ для разбора архивов</h2><div class="mut sm" style="margin-top:4px">Claude читает документы закупки и пишет вывод, подводные камни, условия, количество.</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd"><label class="lab">Ключ Claude (API)</label><input class="inp" data-k autocomplete="off" spellcheck="false" placeholder="sk-ant-…" value="">' +
      (c.key ? '<div class="mut sm" style="margin-top:6px">Сейчас стоит ключ …' + esc(c.key.slice(-4)) + '. Оставьте поле пустым, чтобы не менять.</div>' : '') +
      '<div class="mut sm" style="margin-top:8px">Ключ берётся на console.anthropic.com → API Keys (тот же, что вы вставляли в «Документы ФД», или новый). Хранится на этом устройстве' + (connected() ? ' и в вашей таблице «Контракты ФД» — на других устройствах подставится сам' : '') + '.</div>' +
      '<label class="lab">Модель</label><div class="aim">' + AI_MODELS.map(function (x) { return '<button data-m="' + x[0] + '" class="' + (x[0] === m ? 'on' : '') + '"><b>' + esc(x[1].split(' — ')[0]) + '</b><span>' + esc(x[1].split(' — ')[1]) + '</span></button>'; }).join('') + '</div>' +
      '<div class="errt" data-e></div></div>' +
      '<div class="ft">' + (c.key ? '<button class="btn gh" data-off>Убрать ключ</button><span class="sp" style="flex:1"></span>' : '') + '<button class="btn gh" data-x>Отмена</button><button class="btn pri" data-ok>Сохранить</button></div>');
    $$('[data-m]', s.el).forEach(function (b) { b.onclick = function () { m = b.getAttribute('data-m'); $$('[data-m]', s.el).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    var off = $('[data-off]', s.el); if (off) off.onclick = function () { aiSave({ key: '', model: m, at: nowIso() }); s.close(); toast('Ключ убран'); soft(); };
    $('[data-ok]', s.el).onclick = function () {
      var k = $('[data-k]', s.el).value.trim(), e = $('[data-e]', s.el);
      if (!k && !c.key) { e.textContent = 'Вставьте ключ'; return; }
      if (k && !/^sk-ant-/.test(k)) { e.textContent = 'Ключ Claude начинается с «sk-ant-»'; return; }
      aiSave({ key: k || c.key, model: m, at: nowIso() }); s.close(); toast('ИИ подключён'); soft(); if (then) then();
    };
  }
  var AI_SYS = 'Ты помогаешь поставщику продуктов (овощи, фрукты, сухофрукты, орехи, бакалея) по госзакупкам в Москве и области. Он работает через ИП на АУСН без НДС (налог 8% с выручки) и является СМП. ' +
    'Прочитай все документы закупки и верни ОДИН объект JSON в формате frudom-contract-v1 — без пояснений до и после, без комментариев внутри.\n' +
    'Поля: schema="frudom-contract-v1"; number (номер закупки строкой); title (коротко: что и кому); customer (краткое название заказчика); nmck (число); tax_percent=8; logistics=0; ' +
    'deadline (окончание подачи заявок, ГГГГ-ММ-ДДTЧЧ:ММ:00+03:00); url (ссылка на закупку или ""); ' +
    'items — массив {name, quantity, unit (кг, л, шт, уп…), unit_price (цена за единицу из обоснования НМЦК), purchase_price:null, note (одна строка: сорт, фасовка), spec (полный текст требований ТЗ к позиции)}; ' +
    'ЕСЛИ закупка по цене за единицу (количество не определено, торги по сумме цен единиц): quantity:null, nmck — максимальное значение цены договора, unit_price — НАЧАЛЬНАЯ цена единицы ИЗ ИЗВЕЩЕНИЯ / документации о торгах (от неё считают снижение), а не из обоснования и не из ЕАИСТ; usum — «Начальная (максимальная) сумма цен единиц» из извещения числом (сумма unit_price обязана с ней совпасть), usrc — из какого документа она взята. Если извещение не прочитано или суммы не сходятся — usum:0 и красный flag «Цены за единицу не сверены — не подавать заявку до сверки»; ' +
    'info — {summary (3–5 предложений: что, кому, сколько, как часто возить, как платят), verdict {level: ok|care|bad, text}, term (до какого числа действует контракт, с датой ДД.ММ.ГГГГ), ' +
    'facts [{k,v}] — закон, способ, площадка, только СМП, подача заявок, торги, итоги, обеспечение заявки и контракта в рублях, опыт, срок контракта, поставка (частота, срок после заявки, часы приёмки), приёмка (дни, документ о приёмке в ЕИС/на Портале), оплата, штрафы, пени, остаточный срок годности, упаковка, документы с товаром, машина и водитель, национальный режим, антидемпинг; ' +
    'flags [{level: red|yellow|green, title (до 60 знаков), why (почему важно и что делать)}] — все подводные камни: сроки поставки и приёмки, документ о приёмке в ЕИС, штрафы и пени в рублях, обеспечение, сроки оплаты, требования к товару, водителю и машине, противоречия между документами, много мелких поставок, позиции с ценой ниже рынка, сезонные товары, право менять объём, односторонний отказ; ' +
    'points [{name, address (полный, с городом), note (часы приёмки, контакты), lat:null, lng:null}] — все адреса доставки; sections [{title, items:[…]}] — «Как проходит поставка», «Что приложить к заявке», «Контакты заказчика», «Что сделать до подачи»}.\n' +
    'Только то, что есть в документах, ничего не выдумывай. Противоречия — во flags. Пиши по-русски, просто. Числа в JSON — числами; в тексте суммы с пробелами и «₽».';
  function aiParts(files, base) {
    var parts = [], total = 0, pdfs = 0, skip = [], chain = Promise.resolve();
    var push = function (name, t) {
      t = String(t || '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim(); if (t.length < 20) return;
      if (t.length > 120000) t = t.slice(0, 120000) + '\n…(обрезано)';
      if (total + t.length > 450000) { skip.push(name); return; }
      total += t.length; parts.push({ type: 'text', text: '=== Файл: ' + name + ' ===\n' + t });
    };
    files.forEach(function (f) {
      chain = chain.then(function () {
        var n = f.name;
        if (/\.(sign|sig|p7s|xsd)$/i.test(n) || /^Лист подписания/i.test(n)) return;
        if (/\.html?$/i.test(n)) { var d = new DOMParser().parseFromString(decodeTxt(f.data), 'text/html'); return push(n, elTxt(d.body)); }
        if (/\.(txt|csv|xml|json)$/i.test(n)) return push(n, decodeTxt(f.data));
        if (/\.(docx|docm|dotx|xlsx|xlsm|odt|ods)$/i.test(n)) return officeTxt(f).then(function (t) { push(n, t); }, function () { skip.push(n); });
        if (/\.(doc|rtf)$/i.test(n)) return push(n, legacyTxt(f));
        if (/\.pdf$/i.test(n)) { if (pdfs >= 8 || f.data.length > 9e6) { skip.push(n); return; } pdfs++; parts.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: b64(f.data) }, title: n.slice(0, 200) }); return; }
        if (/\.(jpe?g|png|webp)$/i.test(n) && f.data.length < 4.5e6) { parts.push({ type: 'image', source: { type: 'base64', media_type: /png$/i.test(n) ? 'image/png' : /webp$/i.test(n) ? 'image/webp' : 'image/jpeg', data: b64(f.data) } }); return; }
        skip.push(n);
      });
    });
    return chain.then(function () {
      var task = 'Сделай JSON по документам выше.';
      if (base) task += '\nИзвещение уже прочитано сайтом. Верни items СТРОГО в том же порядке и с теми же name, unit, unit_price, что в списке ниже; spec оставь "" (у сайта он есть); quantity — общее количество за весь контракт, если оно есть в документах (ТЗ, обоснование НМЦК, проект контракта), иначе null; note — коротко.\n' +
        JSON.stringify(base.items.map(function (x) { return { name: x.name, unit: x.unit, unit_price: x.unit_price, quantity: x.qe ? null : x.quantity }; }));
      else task += '\nЕсли количество где-то не указано — quantity null.';
      parts.push({ type: 'text', text: task });
      return { parts: parts, skip: skip, chars: total, pdfs: pdfs };
    });
  }
  function aiCall(cfg, parts, onText, signal) {
    return fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: signal,
      headers: { 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: cfg.model || AI_MODELS[0][0], max_tokens: 32000, stream: true, system: AI_SYS, messages: [{ role: 'user', content: parts }] })
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { var m = ''; try { m = JSON.parse(t).error.message; } catch (e) { m = t.slice(0, 200); } throw aiErr(r.status, m); });
      var rd = r.body.getReader(), dec = new TextDecoder(), buf = '', out = '', use = { in: 0, out: 0 }, stop = '';
      var pump = function () {
        return rd.read().then(function (x) {
          if (x.done) return { text: out, use: use, stop: stop };
          buf += dec.decode(x.value, { stream: true });
          var ev; while ((ev = buf.indexOf('\n\n')) >= 0) {
            var blk = buf.slice(0, ev); buf = buf.slice(ev + 2);
            blk.split('\n').forEach(function (l) {
              if (l.indexOf('data:') !== 0) return; var j; try { j = JSON.parse(l.slice(5)); } catch (e) { return; }
              if (j.type === 'message_start' && j.message && j.message.usage) use.in = (j.message.usage.input_tokens || 0) + (j.message.usage.cache_read_input_tokens || 0) + (j.message.usage.cache_creation_input_tokens || 0);
              else if (j.type === 'content_block_delta' && j.delta && j.delta.type === 'text_delta') { out += j.delta.text; onText(out.length); }
              else if (j.type === 'message_delta') { if (j.usage) use.out = j.usage.output_tokens || use.out; if (j.delta && j.delta.stop_reason) stop = j.delta.stop_reason; }
              else if (j.type === 'error') throw aiErr(0, j.error && j.error.message || 'ошибка');
            });
          }
          return pump();
        });
      };
      return pump();
    });
  }
  function aiErr(code, m) {
    m = String(m || '');
    var t = code === 401 || /x-api-key|authentication/i.test(m) ? 'Ключ Claude не подошёл — проверьте его в «Настройках ИИ»' :
      /credit balance|billing/i.test(m) ? 'На счёте Anthropic закончились деньги — пополните на console.anthropic.com' :
      code === 429 ? 'Слишком много запросов — подождите минуту и повторите' :
      code === 529 || /overloaded/i.test(m) ? 'Claude сейчас перегружен — повторите через пару минут' :
      code === 404 || /model/i.test(m) ? 'Модель недоступна для этого ключа — выберите другую в «Настройках ИИ»' :
      /too long|too large|exceed/i.test(m) ? 'Документов слишком много для одного запроса' : 'Claude ответил ошибкой: ' + m;
    return new Error(t);
  }
  function aiCost(cfg, use) { var p = AI_MODELS.filter(function (x) { return x[0] === cfg.model; })[0] || AI_MODELS[0]; return (use.in * p[2] + use.out * p[3]) / 1e6; }
  /* соединить ответ ИИ с тем, что сайт прочитал сам */
  function aiMergeRes(j, base) {
    if (!j || !Array.isArray(j.items)) throw new Error('Claude вернул не тот формат');
    if (base) {
      var ai = j.items;
      var it = base.items.map(function (b, i) {
        var a = ai[i] && norm(ai[i].name) === norm(b.name) ? ai[i] : ai.filter(function (x) { return x && norm(x.name) === norm(b.name); })[0] || {};
        var o = JSON.parse(JSON.stringify(b)), q = num(a.quantity);
        if (o.qe && q && q > 0) { o.quantity = q; delete o.qe; }
        if (!o.note && a.note) o.note = String(a.note);
        if (!o.spec && a.spec) o.spec = String(a.spec);
        return o;
      });
      var info = j.info || {}, bi = base.info || {};
      if (!info.points || !info.points.length) info.points = bi.points;
      if (!info.term) info.term = bi.term;
      var have = {}; (info.facts || []).forEach(function (f) { have[norm(f.k)] = 1; });
      info.facts = (info.facts || []).concat((bi.facts || []).filter(function (f) { return !have[norm(f.k)] && /ИКЗ|Контакт|полностью/.test(f.k); }));
      info.src = 'ai';
      return { schema: 'frudom-contract-v1', number: base.number, title: j.title || base.title, customer: j.customer || base.customer, nmck: base.nmck, tax_percent: 8, logistics: 0, deadline: base.deadline || j.deadline, url: base.url, items: it, info: info, usum: base.usum || j.usum || 0, usrc: base.usum ? base.usrc : j.usrc || '' };
    }
    j.items = j.items.filter(function (x) { return x && x.name && num(x.unit_price) !== null; }).map(function (x) { var q = num(x.quantity); if (!q || q <= 0) { x.quantity = 1; x.qe = true; } return x; });
    j.info = j.info || {}; j.info.src = 'ai';
    return j;
  }
  /* полный разбор: файлы архива → Claude → расчёт */
  function aiRun(files, number, name, quiet) {
    var cfg = aiCfg(); if (!cfg.key) { aiDlg(function () { aiRun(files, number, name); }); return Promise.resolve(); }
    var d0 = number ? S.db[number] : null, base = null;
    if (d0) base = JSON.parse(JSON.stringify(d0));
    var ctl = window.AbortController ? new AbortController() : null, t0 = Date.now(), timer;
    var s = sheet('<div class="hd"><div class="tx"><h2>Разбор ИИ</h2><div class="mut sm" style="margin-top:4px">' + esc(d0 ? d0.title || d0.number : name || 'Архив закупки') + '</div></div></div>' +
      '<div class="bd"><div class="aip"><div class="aiorb"><i></i><i></i><i></i></div><div class="ais">' +
      '<div data-s="1" class="on"><span></span>Открываю архив · ' + files.length + ' ' + plural(files.length, 'файл', 'файла', 'файлов') + '</div>' +
      '<div data-s="2"><span></span>Готовлю документы для Claude</div><div data-s="3"><span></span>Claude читает и пишет разбор <em data-t></em></div><div data-s="4"><span></span>Открываю расчёт</div></div></div>' +
      '<div class="mut sm" data-h style="margin-top:14px">Обычно 1–3 минуты. Окно можно не закрывать — просто подождите.</div><div class="errt" data-e></div></div>' +
      '<div class="ft"><button class="btn gh" data-cancel>Отмена</button></div>');
    var step = function (n) { $$('[data-s]', s.el).forEach(function (x) { var k = Number(x.getAttribute('data-s')); x.className = k < n ? 'ok' : k === n ? 'on' : ''; }); };
    var cancelled = false;
    $('[data-cancel]', s.el).onclick = function () { cancelled = true; if (ctl) ctl.abort(); clearInterval(timer); s.close(); toast('Разбор отменён'); };
    var tEl = $('[data-t]', s.el), got = 0;
    timer = setInterval(function () { var sec = Math.round((Date.now() - t0) / 1000); tEl.textContent = '· ' + Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2) + (got ? ' · написано ' + fnum(got, 0) + ' знаков' : ''); }, 500);
    var fail = function (e) {
      clearInterval(timer); if (cancelled) return;
      step(0); $('[data-e]', s.el).textContent = e.name === 'AbortError' ? 'Отменено' : /Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'Нет связи с Claude — проверьте интернет' : e.message;
      $('.ft', s.el).innerHTML = '<button class="btn gh" data-set>Настройки ИИ</button><span class="sp" style="flex:1"></span><button class="btn gh" data-x2>Закрыть</button><button class="btn pri" data-again>Повторить</button>';
      $('[data-x2]', s.el).onclick = s.close; $('[data-set]', s.el).onclick = function () { s.close(); aiDlg(); };
      $('[data-again]', s.el).onclick = function () { s.close(); aiRun(files, number, name); };
    };
    /* если сайт сам прочитал извещение — даём Claude готовый список товаров */
    var pre = Promise.resolve();
    if (!base) { var html = findNotice(files); if (html) try { base = fromNotice(html); delete base.unitMode; } catch (e) { base = null; } }
    return pre.then(function () { step(2); return aiParts(files, base); }).then(function (P) {
      if (cancelled) return;
      step(3);
      return aiCall(cfg, P.parts, function (n) { got = n; }, ctl && ctl.signal).then(function (res) {
        if (cancelled) return;
        clearInterval(timer); step(4);
        if (res.stop === 'max_tokens') throw new Error('Ответ получился слишком длинным — выберите модель Opus в «Настройках ИИ» и повторите');
        var j = aiMergeRes(parseText(res.text), base);
        var r = importData(j), cost = aiCost(cfg, res.use);
        S.zips = S.zips || {}; S.zips[r.d.number] = files;
        r.d.info.ai = { model: cfg.model || AI_MODELS[0][0], at: nowIso(), cost: Math.round(cost * 1000) / 1000, skip: P.skip.slice(0, 20) };
        touch(r.d);
        s.close(); toast('Разбор готов · ' + (r.d.title || r.d.number).slice(0, 40) + ' · ≈ $' + fnum(cost, 2));
        if (quiet) return r;
        go(r.d.number);
        if (S.cur === r.d.number) setTimeout(function () { infoDlg(r.d); }, 450);
        return r;
      });
    }).catch(fail);
  }
  function aiStart(d) {
    zipGet(d.number).then(function (files) {
      if (files) return aiRun(files, d.number);
      var fi = document.createElement('input'); fi.type = 'file'; fi.accept = '.zip,application/zip';
      toast('Выберите ZIP-архив этой закупки');
      fi.onchange = function () { var f = fi.files[0]; if (!f) return; f.arrayBuffer().then(function (buf) { return unzipDeep(buf).then(function (fs) { zipKeep(d.number, new Blob([buf])); aiRun(fs, d.number, f.name); }); }).catch(function (e) { toast(e.message); }); };
      fi.click();
    });
  }

  /* ───────── средняя оптовая цена из интернета (Claude + поиск в интернете) ───────── */
  var WEB_SYS = 'Ты помогаешь поставщику продуктов, который участвует в госзакупках в Москве и Московской области. Найди в интернете ОПТОВЫЕ цены на товар: продажа юрлицам, от коробки, ящика, мешка или партии. Подходят оптовые базы, дистрибьюторы, прайсы оптовиков, b2b-площадки и оптовые рынки — сначала Москва и область, потом остальная Россия.\n' +
    'Товар должен подходить под требования ТЗ: сорт, фасовка, ГОСТ/ТУ, вес, назначение (например, «для детского питания»), срок годности. Если предложение под ТЗ не подходит, верни его с fits:false и объясни почему.\n' +
    'Каждая цена — только со страницы, которая есть в результатах твоего поиска, с точной ссылкой на неё. Ничего не выдумывай: нет цены на странице — не бери такое предложение. Розница (Озон, Wildberries, магазины, продажа по 1 шт) — только если опта не нашлось, тогда retail:true.\n' +
    'Пересчитай цену в единицу позиции закупки: если товар продают упаковкой с весом или объёмом в названии, раздели цену на вес. Найди 4–8 предложений. Нужны актуальные цены; если на странице видна дата — укажи её.\n' +
    'Ответь ОДНИМ объектом JSON без пояснений до и после: {"offers":[{"title":"название у продавца","seller":"продавец или сайт","url":"https://…","price":число как у продавца,"price_unit":"за что (шт 500 г, кг, ящик 12 шт)","per_unit":число — ₽ за единицу позиции,"min_order":"минимальный заказ или \\"\\"","date":"дата цены или \\"\\"","vat":"с НДС | без НДС | не указано","retail":false,"fits":true,"why":"коротко: чем подходит или не подходит под ТЗ"}],"note":"2–3 предложения по-русски: разброс цен и что важно учесть"}';
  function webAsk(cfg, it, signal) {
    var spec = String(it.spec || '').replace(/\s+/g, ' ').trim(); if (spec.length > 3000) spec = spec.slice(0, 3000) + '…';
    var task = 'Товар из закупки: ' + it.name + '\nЕдиница позиции: ' + (it.unit || 'шт') + (it.note ? '\nУточнение: ' + it.note : '') +
      '\nКоличество по контракту: ' + qty(it.quantity) + ' ' + (it.unit || '') +
      (spec ? '\nТребования ТЗ: ' + spec : '\nТребований ТЗ к позиции нет — ищи по названию.') +
      '\nНачальная цена заказчика: ' + fnum(it.unit_price, 2) + ' ₽ за ' + (it.unit || 'ед.') + ' (только для ориентира, не подгоняй под неё).' +
      '\nНайди оптовые цены и верни JSON. per_unit — в рублях за «' + (it.unit || 'шт') + '».';
    var msgs = [{ role: 'user', content: task }], hosts = {}, use = { in: 0, out: 0, s: 0 }, text = '';
    var body = function () {
      return JSON.stringify({ model: cfg.model || AI_MODELS[0][0], max_tokens: 8000, system: WEB_SYS, messages: msgs,
        tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 6, user_location: { type: 'approximate', city: 'Moscow', country: 'RU', timezone: 'Europe/Moscow' } }] });
    };
    var round = function (n) {
      return fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', signal: signal,
        headers: { 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: body()
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) {
          var m = ''; try { m = JSON.parse(t).error.message; } catch (e) { m = t.slice(0, 200); }
          if (r.status === 400 && /web.?search/i.test(m)) throw new Error('Поиск в интернете выключен для этого ключа — включите его на console.anthropic.com (Settings → Privacy / Web search)');
          throw aiErr(r.status, m);
        });
        return r.json();
      }).then(function (j) {
        var u = j.usage || {}; use.in += (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0); use.out += u.output_tokens || 0;
        use.s += u.server_tool_use && u.server_tool_use.web_search_requests || 0;
        var t = '';
        (j.content || []).forEach(function (b) {
          if (b.type === 'text') t += b.text;
          if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) b.content.forEach(function (x) { var h = webHost(x.url); if (h) hosts[h] = 1; });
        });
        if (t.trim()) text = t;
        if (j.stop_reason === 'pause_turn' && n < 3) { msgs.push({ role: 'assistant', content: j.content }); return round(n + 1); }
        return { text: text, hosts: hosts, use: use };
      });
    };
    return round(0);
  }
  function webHost(u) { var m = String(u || '').match(/^https?:\/\/([^\/?#:]+)/i); return m ? m[1].toLowerCase().replace(/^www\./, '') : ''; }
  function webMed(a) { a = a.slice().sort(function (x, y) { return x - y; }); var n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : null; }
  /* разобрать ответ: только ссылки, которые реально были в поиске; средняя — медиана подходящих оптовых */
  function webBuild(res, it, cfg) {
    var j = parseText(res.text), all = Array.isArray(j.offers) ? j.offers : [], out = [];
    all.forEach(function (o) {
      if (!o) return;
      var url = String(o.url || '').trim(), h = webHost(url), p = num(o.per_unit);
      if (!h || !res.hosts[h] && !Object.keys(res.hosts).some(function (x) { return h.slice(-x.length - 1) === '.' + x || x.slice(-h.length - 1) === '.' + h; })) return;
      out.push({ title: String(o.title || '').slice(0, 200), seller: String(o.seller || h).slice(0, 80), url: url, price: num(o.price), pu: String(o.price_unit || '').slice(0, 60),
        p: p !== null && p > 0 ? Math.round(p * 100) / 100 : null, min: String(o.min_order || '').slice(0, 80), date: String(o.date || '').slice(0, 30), vat: String(o.vat || '').slice(0, 20),
        retail: !!o.retail, fits: o.fits !== false, why: String(o.why || '').slice(0, 240) });
    });
    var good = out.filter(function (o) { return o.fits && o.p; }), opt = good.filter(function (o) { return !o.retail; });
    var use = opt.length >= 2 ? opt : good, ps = use.map(function (o) { return o.p; });
    use.forEach(function (o) { o.used = 1; });
    var cost = aiCost(cfg, res.use) + res.use.s * 0.01;
    return { at: nowIso(), model: cfg.model || AI_MODELS[0][0], cost: Math.round(cost * 1000) / 1000, unit: it.unit, n: ps.length, retail: use.length && use === good && !opt.length,
      price: ps.length ? Math.round(webMed(ps) * 100) / 100 : null, low: ps.length ? Math.min.apply(null, ps) : null, high: ps.length ? Math.max.apply(null, ps) : null,
      offers: out.sort(function (a, b) { return (b.used || 0) - (a.used || 0) || (a.p || 1e12) - (b.p || 1e12); }).slice(0, 12), note: String(j.note || '').slice(0, 600) };
  }
  function webSet(d, i, p, label, url) {
    var it = d.items[i];
    it.purchase_price = p; delete it.noAuto;
    it.src = { kind: 'web', key: 'w|' + i, name: label, who: 'Интернет', date: nowIso().slice(0, 10), unit: it.unit, url: url || '' };
    touch(d); if (S.cur === d.number && S.page === 'c') refreshLine(i, true);
  }
  /* поиск идёт в фоне: окно можно свернуть и смотреть контракт дальше; плашки поисков — слева внизу (.wdock) */
  var WJ = {};
  function wjKey(num, i) { return num + '|' + i; }
  function wjTime(j) { var sec = Math.round(((j.end || Date.now()) - j.t0) / 1000); return Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); }
  function wjDock() {
    var el = $('[data-wdock]'); if (!el) return;
    var ks = Object.keys(WJ).filter(function (k) { return !WJ[k].open; });
    el.innerHTML = ks.map(function (k) {
      var j = WJ[k], nm = esc(j.name.length > 34 ? j.name.slice(0, 33) + '…' : j.name);
      var t = j.st === 'run' ? '<i class="wsp"></i><span><b>' + nm + '</b><small>ищу цену в интернете · <span data-wt="' + esc(k) + '">' + wjTime(j) + '</span></small></span>' :
        j.st === 'ok' ? '<i class="wok">✓</i><span><b>' + nm + '</b><small>' + (j.w && j.w.price !== null ? 'найдено: ' + rubk(j.w.price) + ' / ' + esc(j.unit) : 'подходящих цен не нашлось') + ' — открыть</small></span>' :
        '<i class="wer">!</i><span><b>' + nm + '</b><small>' + esc(j.err || 'ошибка') + '</small></span>';
      return '<div class="wj ' + j.st + '"><button class="wjo" data-wjo="' + esc(k) + '">' + t + '</button>' + (j.st !== 'run' ? '<button class="wjx" data-wjx="' + esc(k) + '" aria-label="Убрать">' + IC.x + '</button>' : '') + '</div>';
    }).join('');
    $$('[data-wjo]', el).forEach(function (b) { b.onclick = function () {
      var j = WJ[b.getAttribute('data-wjo')]; if (!j) return;
      if (S.cur !== j.num) { go(j.num); setTimeout(function () { webDlg(j.i, false, j.num); }, 450); } else webDlg(j.i, false, j.num);
    }; });
    $$('[data-wjx]', el).forEach(function (b) { b.onclick = function () { delete WJ[b.getAttribute('data-wjx')]; wjDock(); }; });
    clearInterval(S.timers.wj);
    if (ks.some(function (k) { return WJ[k].st === 'run'; })) S.timers.wj = setInterval(function () { $$('[data-wt]', el).forEach(function (x) { var j = WJ[x.getAttribute('data-wt')]; if (j) x.textContent = wjTime(j); }); }, 1000);
  }
  function wjStart(d, i, cfg) {
    var it = d.items[i], k = wjKey(d.number, i), ctl = window.AbortController ? new AbortController() : null;
    var j = WJ[k] = { num: d.number, i: i, name: it.name, unit: it.unit || 'ед.', t0: Date.now(), st: 'run', ctl: ctl, open: true, subs: [] };
    var fin = function () { j.end = Date.now(); j.subs.forEach(function (f) { f(); }); if (!j.open) { wjDock(); toast(j.st === 'ok' ? 'Цена из интернета найдена: ' + j.name : 'Поиск цены не удался: ' + j.name); } };
    webAsk(cfg, it, ctl && ctl.signal).then(function (res) {
      if (WJ[k] !== j) return;
      var w = webBuild(res, it, cfg), dd = S.db[j.num] || d, it2 = dd.items[i];
      if (it2 && it2.name === j.name) { it2.web = w; touch(dd); if (S.cur === j.num && S.page === 'c') refreshLine(i); }
      j.w = w; j.st = 'ok'; fin();
    }).catch(function (e) {
      if (WJ[k] !== j) return;
      j.err = e.name === 'AbortError' ? 'Отменено' : /Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'Нет связи с Claude — проверьте интернет' : e.message;
      j.st = 'err'; fin();
    });
    return j;
  }
  function webDlg(i, fresh, num) {
    num = num || S.cur;
    var d = S.db[num], it = d && d.items[i]; if (!it) return;
    var cfg = aiCfg(); if (!cfg.key) { aiDlg(function () { webDlg(i, fresh, num); }); return; }
    var k = wjKey(num, i), j = WJ[k];
    if (fresh && j && j.st !== 'run') { delete WJ[k]; j = null; }
    var c = calc(d), sell = it.unit_price * c.k * (1 - c.tax), u = esc(it.unit || 'ед.');
    var tm, sub, s = sheet('<div class="hd"><div class="tx"><h2>' + esc(it.name) + '</h2><div class="mut sm" style="margin-top:4px">Средняя оптовая цена из интернета · ' + qty(it.quantity) + ' ' + u + ' · продажа ' + rubk(it.unit_price * c.k) + ' за ' + u + '</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd" data-b></div><div class="ft" data-f></div>', function () {
        clearInterval(tm); var jj = WJ[k];
        if (jj) { jj.open = false; if (sub) jj.subs = jj.subs.filter(function (f) { return f !== sub; }); if (jj.st !== 'run' && jj.seen) delete WJ[k]; }
        wjDock();
      });
    var B = $('[data-b]', s.el), F = $('[data-f]', s.el);
    var show = function (w) {
      var prof = function (p) { var pr = sell - p; return '<small class="' + (pr < 0 ? 'neg' : 'pos') + '">' + (pr >= 0 ? '+' : '') + fnum(pr, 2) + ' ₽ с ' + u + '</small>'; };
      var row = function (o, n) {
        return '<div class="opt wo' + (o.used ? '' : ' off') + '"><div class="on1">' + esc(o.title || o.seller) + '</div>' +
          '<div class="op">' + (o.p ? rubk(o.p) + '<span class="pu"> / ' + u + '</span>' + prof(o.p) : '<span class="mut">—</span>') + '</div>' +
          '<div class="on2">' + esc(o.seller) + (o.price ? ' · ' + rubk(o.price) + (o.pu ? ' ' + esc(o.pu) : '') : '') + (o.min ? ' · от ' + esc(o.min) : '') + (o.vat && !/не указ/i.test(o.vat) ? ' · ' + esc(o.vat) : '') + (o.date ? ' · ' + esc(o.date) : '') +
          (o.retail ? ' · <span class="ul">розница</span>' : '') + (!o.fits ? ' · <span class="ul">не под ТЗ</span>' : '') +
          (o.why ? '<div class="wwhy">' + esc(o.why) + '</div>' : '') +
          '<div class="wact"><a class="lnk" href="' + esc(o.url) + '" target="_blank" rel="noopener nofollow">' + esc(webHost(o.url)) + ' ↗</a>' + (o.p ? '<button class="lnkb" data-one="' + n + '">взять эту цену</button>' : '') + '</div></div></div>';
      };
      var used = w.offers.filter(function (o) { return o.used; }), rest = w.offers.filter(function (o) { return !o.used; });
      B.innerHTML = (w.price !== null ?
        '<div class="wbig"><div><span class="mut sm">Средняя оптовая' + (w.retail ? ' (опта не нашлось — по рознице)' : '') + '</span><b>' + rubk(w.price) + ' <span class="pu">/ ' + u + '</span></b>' +
          '<span class="mut sm">медиана по ' + w.n + ' ' + plural(w.n, 'предложению', 'предложениям', 'предложениям') + (w.n > 1 ? ' · от ' + rubk(w.low) + ' до ' + rubk(w.high) : '') + '</span></div>' + prof(w.price).replace('<small', '<small style="font-size:14px"') + '</div>'
        : '<div class="note" style="margin-top:0">Подходящих оптовых цен со ссылками не нашлось. Попробуйте «Искать заново» или найдите вручную.</div>') +
        (w.note ? '<div class="mut sm" style="margin-top:12px;line-height:1.5">' + esc(w.note) + '</div>' : '') +
        (used.length ? '<div class="h3">Откуда цена · ' + used.length + '</div>' + used.map(function (o) { return row(o, w.offers.indexOf(o)); }).join('') : '') +
        (rest.length ? '<div class="h3">Не вошли в среднюю · ' + rest.length + '</div>' + rest.map(function (o) { return row(o, w.offers.indexOf(o)); }).join('') : '') +
        '<div class="mut sm" style="margin-top:16px">Нашёл Claude ' + esc((AI_MODELS.filter(function (x) { return x[0] === w.model; })[0] || [0, w.model])[1].split(' — ')[0]) + ' · ' + esc(dtRu(w.at)) + ' · ≈ $' + fnum(w.cost, 2) +
        '. Цены из интернета — ориентир: перед подачей заявки проверьте их по ссылкам или звонком.</div>';
      F.innerHTML = '<button class="btn gh" data-again>' + IC.ref + 'Искать заново</button><span class="sp" style="flex:1"></span><button class="btn gh" data-x2>Закрыть</button>' +
        (w.price !== null ? '<button class="btn pri" data-use>Поставить ' + rubk(w.price) + '</button>' : '');
      $('[data-x2]', s.el).onclick = s.close;
      $('[data-again]', s.el).onclick = function () { s.close(); setTimeout(function () { webDlg(i, true, num); }, 230); };
      var ub = $('[data-use]', s.el); if (ub) ub.onclick = function () { webSet(S.db[num] || d, i, w.price, 'Средняя опт. из интернета', (used[0] || {}).url); s.close(); toast('Цена из интернета поставлена'); };
      $$('[data-one]', s.el).forEach(function (b) { b.onclick = function () { var o = w.offers[Number(b.getAttribute('data-one'))]; webSet(S.db[num] || d, i, o.p, 'Интернет: ' + o.seller, o.url); s.close(); toast('Цена поставлена'); }; });
    };
    var showErr = function (msg) {
      B.innerHTML = '<div class="errt">' + esc(msg) + '</div>';
      F.innerHTML = '<button class="btn gh" data-set>Настройки ИИ</button><span class="sp" style="flex:1"></span><button class="btn gh" data-x2>Закрыть</button><button class="btn pri" data-again>Повторить</button>';
      $('[data-x2]', s.el).onclick = s.close; $('[data-set]', s.el).onclick = function () { s.close(); aiDlg(); };
      $('[data-again]', s.el).onclick = function () { s.close(); setTimeout(function () { webDlg(i, true, num); }, 230); };
    };
    var bindJob = function (jj) {
      jj.open = true; wjDock();
      if (jj.st === 'ok') { jj.seen = 1; show(jj.w); return; }
      if (jj.st === 'err') { jj.seen = 1; showErr(jj.err); return; }
      B.innerHTML = '<div class="aip"><div class="aiorb"><i></i><i></i><i></i></div><div><b>Claude ищет оптовые цены в интернете</b><div class="mut sm" style="margin-top:6px">Смотрит оптовиков Москвы и области, сверяет с требованиями ТЗ, пересчитывает в цену за ' + u + '. Обычно 30–90 секунд. <span data-t>' + wjTime(jj) + '</span></div>' +
        '<div class="mut sm" style="margin-top:10px">Можно свернуть и смотреть контракт дальше — поиск продолжится, а когда цена найдётся, внизу слева появится плашка.</div></div></div>';
      F.innerHTML = '<button class="btn gh" data-cancel>Отменить поиск</button><span class="sp" style="flex:1"></span><button class="btn pri" data-min>Свернуть</button>';
      var tEl = $('[data-t]', s.el); tm = setInterval(function () { tEl.textContent = wjTime(jj); }, 500);
      $('[data-min]', s.el).onclick = s.close;
      $('[data-cancel]', s.el).onclick = function () { if (jj.ctl) jj.ctl.abort(); delete WJ[k]; s.close(); };
      sub = function () { clearInterval(tm); if (jj.st === 'ok') { jj.seen = 1; show(jj.w); } else { jj.seen = 1; showErr(jj.err); } };
      jj.subs.push(sub);
    };
    if (j) { bindJob(j); return; }
    if (it.web && !fresh) { show(it.web); return; }
    bindJob(wjStart(d, i, cfg));
  }
  /* ───────── закупочные цены: подбор ───────── */
  var STOP = /^(для|без|или|при|вид|сорт|высш|перв|втор|свеж|питье|продо|столо|упако|сельс|шлифо|ферме|скорл|хлебо|натур|гост|тех|кат|катег|весов|фасов|пачк|короб|мешо|штук|литр|килог|грамм|тип|марк|разм|нов|ассор|произ|пищев|молод)/;
  function stems(s) {
    var o = [], seen = {};
    norm(s).split(/[^а-яa-z]+/).forEach(function (w) {
      if (w.length < 3 || STOP.test(w)) return;
      var st = w.slice(0, 5); if (!seen[st]) { seen[st] = 1; o.push(st); }
    });
    return o;
  }
  function eqs(a, b) { return a.length >= 4 && b.length >= 4 ? a.slice(0, 4) === b.slice(0, 4) : a === b; }
  function score(A, c) {
    if (!A.length || !c.st.length) return 0;
    var ha = 0, hb = 0;
    A.forEach(function (s) { if (c.st.some(function (t) { return eqs(s, t); })) ha++; });
    if (!ha) return 0;
    c.st.forEach(function (t) { if (A.some(function (s) { return eqs(s, t); })) hb++; });
    return { a: ha / A.length, b: hb / c.st.length, s: ha / A.length * 0.75 + hb / c.st.length * 0.25 + (c.kind === 'book' ? 0.05 : c.kind === 'own' ? 0.03 : 0) };
  }
  var FROM = { 'склад': 'Склад', 'закупка': 'Закупка', 'вручную': 'Мой прайс', 'накладная': 'Закупка по накладной' };
  function buildIdx() {
    var idx = [], P = S.prices || {};
    (P.items || []).forEach(function (x) {
      var price = num(x.price); if (price === null || price <= 0) return;
      idx.push({ kind: 'own', key: 'o|' + norm(x.name), name: String(x.name), price: price, unit: String(x.unit || ''), date: String(x.date || ''), who: FROM[x.from] || 'Мои цены', st: stems(x.name) });
    });
    (P.vend || []).forEach(function (x) {
      var price = num(x.price); if (price === null || price <= 0) return;
      var st = stems(x.name); stems(x.product || '').forEach(function (s) { if (st.indexOf(s) < 0) st.push(s); });
      idx.push({ kind: 'vend', key: 'v|' + norm(x.vendor) + '|' + norm(x.name), name: String(x.name), product: String(x.product || ''), price: price, unit: String(x.unit || ''), date: String(x.date || ''), who: String(x.vendor || 'Поставщик'), st: st });
    });
    Object.keys(S.book).forEach(function (k) {
      var b = S.book[k]; if (!b || b.price === null || b.price === undefined) return;
      idx.push({ kind: 'book', key: 'b|' + k, bk: k, name: b.name, price: b.price, unit: b.unit || '', date: b.date || '', who: 'Моя цена', st: stems(b.name) });
    });
    S.idx = idx; S.byKey = {}; idx.forEach(function (c) { S.byKey[c.key] = c; });
  }
  function better(x, y) {
    if (Math.abs(x.sc.s - y.sc.s) > 0.001) return x.sc.s > y.sc.s;
    if (x.c.kind !== y.c.kind) { var R = { book: 0, own: 1, vend: 2 }; return R[x.c.kind] < R[y.c.kind]; }
    if (x.c.date !== y.c.date) return x.c.date > y.c.date;
    return x.c.price < y.c.price;
  }
  function suggest(item, q, kind, limit) {
    var A = stems(q || item.name), nq = norm(q || ''), out = [];
    S.idx.forEach(function (c) {
      if (kind && c.kind !== kind) return;
      var sc = score(A, c);
      if (!sc && nq && norm(c.name + ' ' + (c.product || '')).indexOf(nq) >= 0) sc = { a: 1, b: 0.5, s: 0.6 };
      if (sc && (q ? sc.a >= 0.99 || sc.s >= 0.6 : sc.s >= 0.3)) out.push({ c: c, sc: sc });
    });
    out.sort(function (x, y) { return better(x, y) ? -1 : better(y, x) ? 1 : 0; });
    return out.slice(0, limit || 60);
  }
  function mapKey(it, exact) { return norm(it.name) + '|' + unitN(it.unit) + (exact ? '|' + Math.round(Math.log(Math.max(it.unit_price, 0.01)) * 4) : ''); }
  function srcOf(c, auto, it) { var o = { kind: c.kind, key: c.key, name: c.name, who: c.who, date: c.date, unit: c.unit, auto: !!auto }; if (it) { var cv = cConv(c, it); if (cv.how) o.conv = cv.how; } return o; }
  /* Подставляет цены, где их нет: сначала то, что я выбирал раньше, потом уверенное совпадение по названию.
   * Цены, взятые с сайта, обновляет до свежих. Возвращает число изменённых позиций. */
  function fill(d) {
    if (!S.idx.length || nfOf(d)) return 0; /* «Не продукты»: цены только из интернета (файл/вручную), свои прайсы не подставляем */
    var n = 0, names = {};
    d.items.forEach(function (it) { var k = norm(it.name); names[k] = (names[k] || 0) + 1; });
    d.items.forEach(function (it) {
      var s0 = it.src;
      if (s0 && (s0.kind === 'hand' || s0.kind === 'file' || s0.kind === 'web')) return;
      if (it.noAuto && it.purchase_price === null) return;
      /* 1) мои цены калькулятора — главный источник */
      var bk = bookFind(it);
      if (bk && !(s0 && (s0.kind === 'own' || s0.kind === 'vend') && !s0.auto && S.byKey[s0.key])) {
        if (it.purchase_price !== bk.price || !s0 || s0.kind !== 'book' || s0.key !== 'b|' + bk.k) {
          it.purchase_price = bk.price; it.src = { kind: 'book', key: 'b|' + bk.k, name: bk.name, who: 'Моя цена', date: bk.date, unit: bk.unit }; n++;
        }
        return;
      }
      if (s0 && s0.kind === 'book') { it.purchase_price = null; delete it.src; s0 = null; n++; }
      /* 2) «Документы ФД»: склад, закупки, «Мой прайс», прайсы поставщиков */
      if (s0 && (s0.kind === 'own' || s0.kind === 'vend') && S.byKey[s0.key]) {
        var c = S.byKey[s0.key], cv = cConv(c, it);
        if (cv.p !== it.purchase_price || (cv.how || '') !== (it.src.conv || '')) { it.purchase_price = cv.p; it.src.date = c.date; if (cv.how) it.src.conv = cv.how; else delete it.src.conv; n++; }
        return;
      }
      if (it.purchase_price !== null) return;
      var m = S.map[mapKey(it, true)] || (names[norm(it.name)] === 1 ? S.map[mapKey(it, false)] : null);
      if (m && S.byKey[m] && S.byKey[m].kind !== 'book') { var cm = S.byKey[m]; it.purchase_price = cConv(cm, it).p; it.src = srcOf(cm, false, it); n++; return; }
      var best = suggest(it, '', '', 8).filter(function (x) { return x.c.kind !== 'book'; })[0];
      if (best && best.sc.a >= 0.99 && best.sc.b >= 0.5 && !cConv(best.c, it).bad) { it.purchase_price = cConv(best.c, it).p; it.src = srcOf(best.c, true, it); n++; }
    });
    return n;
  }
  /* ───────── мои цены калькулятора (запоминаются из ручного ввода) ───────── */
  function bookKey(it) { return norm(it.name) + '|' + unitN(it.unit); }
  function bookFind(it) {
    var k = bookKey(it), b = S.book[k];
    if (b && b.price !== null && b.price !== undefined) return { k: k, name: b.name, price: b.price, unit: b.unit, date: b.date };
    var A = stems(it.name), u = unitN(it.unit), hit = null;
    if (!A.length) return null;
    Object.keys(S.book).forEach(function (kk) {
      var e = S.book[kk]; if (!e || e.price === null || e.price === undefined || unitN(e.unit) !== u) return;
      var sc = score(A, { st: stems(e.name), kind: 'book' });
      if (sc && sc.a >= 0.99 && sc.b >= 0.99 && (!hit || e.at > hit.at)) hit = { k: kk, name: e.name, price: e.price, unit: e.unit, date: e.date, at: e.at };
    });
    return hit;
  }
  function bookSet(it, price) {
    var k = bookKey(it), now = nowIso();
    S.book[k] = { name: it.name, unit: it.unit || '', price: price, date: now.slice(0, 10), at: now };
    bookSave(); buildIdx();
  }
  function bookDel(k) { if (!S.book[k]) return; S.book[k] = { name: S.book[k].name, unit: S.book[k].unit, price: null, at: nowIso() }; bookSave(); buildIdx(); }
  function bookCount() { return Object.keys(S.book).filter(function (k) { return S.book[k] && S.book[k].price !== null && S.book[k].price !== undefined; }).length; }
  function bookSave() {
    try { localStorage.setItem(LS.book, JSON.stringify(S.book)); } catch (e) { /* пусто */ }
    if (!connected() || S.sync === 'off') return;
    clearTimeout(S.timers.book);
    S.timers.book = setTimeout(function () {
      api('cput', { id: '__book__', data: JSON.stringify({ items: [], title: 'Мои цены калькулятора (служебная строка, не удалять)', book: S.book, updated: nowIso() }) }).catch(function () { /* пусто */ });
    }, 1500);
  }
  function bookMerge(other) {
    var ch = 0;
    Object.keys(other || {}).forEach(function (k) { var o = other[k], m = S.book[k]; if (o && (!m || String(o.at || '') > String(m.at || ''))) { S.book[k] = o; ch++; } });
    var mine = Object.keys(S.book).some(function (k) { var o = (other || {})[k]; return !o || String(S.book[k].at || '') > String(o.at || ''); });
    if (ch) { try { localStorage.setItem(LS.book, JSON.stringify(S.book)); } catch (e) { /* пусто */ } buildIdx(); }
    if (mine) bookSave();
    return ch;
  }
  /* после ручного ввода цены: запомнить и подставить в такие же позиции других расчётов */
  function bookFromInput(d, it) {
    clearTimeout(S.timers.bk);
    S.timers.bk = setTimeout(function () {
      if (!it.src || it.src.kind !== 'hand' || it.purchase_price === null) return;
      var had = S.book[bookKey(it)];
      bookSet(it, it.purchase_price);
      it.src = { kind: 'book', key: 'b|' + bookKey(it), name: it.name, who: 'Моя цена', date: nowIso().slice(0, 10), unit: it.unit };
      var others = 0;
      Object.keys(S.db).forEach(function (id) { if (id === d.number) return; var dd = S.db[id], n = fill(dd); if (n) { others += n; dd.updated = nowIso(); push(id); } });
      saveLocal(); touch(d);
      var i = d.items.indexOf(it); if (S.cur === d.number && i >= 0) { var row = $('.lr[data-i="' + i + '"]'); if (row && document.activeElement !== $('[data-pp]', row)) { $('[data-src]', row).innerHTML = srcHtml(it); bindPick(row); } }
      if (!had || had.price !== it.purchase_price) toast('Цена запомнена' + (others ? ' · обновлено в других расчётах: ' + others : ''));
    }, 1200);
  }
  function applyPrices() {
    var tot = 0;
    Object.keys(S.db).forEach(function (id) { var d = S.db[id], n = fill(d); if (n) { tot += n; d.updated = nowIso(); push(id); } });
    if (tot) saveLocal();
    return tot;
  }
  function loadPrices(loud) {
    if (!connected()) { S.pst = S.api ? 'pass' : 'off'; paintPst(); return Promise.resolve(); }
    S.pst = 'load'; paintPst();
    return api('prices').then(function (j) {
      S.prices = { items: j.items || [], vend: j.vend || [], our: j.our || [], at: Date.now() }; S.perr = j.vendErr || ''; S.ourCat = null;
      idbLater('prices', function () { return JSON.stringify(S.prices); });
      buildIdx(); S.pst = 'ok'; paintPst();
      var n = applyPrices();
      soft(); wSync(); if (S.page === 'win') wView(true);
      if (loud || n) toast(n ? 'Подставлено и обновлено цен: ' + n : 'Цены обновлены');
    }).catch(function (e) { if (e.message !== 'pass') { S.pst = 'err'; S.perr = /Неизвестная команда/.test(e.message) ? OLD_SCRIPT : e.message; paintPst(); if (loud) toast(/Неизвестная/.test(e.message) ? 'Скрипт таблицы старый — обновите Code.gs' : 'Не удалось получить цены'); } });
  }

  /* Перерисовать после новых данных, не сбивая ввод: если курсор в поле — обновляются только итоги. */
  function soft() {
    if (S.page === 'hist') return histView(true);
    if (S.page === 'mk') return mkView(true);
    if (S.page === 'pick') return pkView(true);
    if (S.page === 'win') return wView(true);
    if (!S.cur) return home(true);
    var a = document.activeElement, M = $('#fdc-main');
    if (a && M && M.contains(a) && /INPUT|TEXTAREA/.test(a.tagName)) { upd(); return; }
    var y = window.scrollY; view(S.cur, true); window.scrollTo(0, y);
  }

  /* ───────── история просмотров ─────────
   * Запись = открытие расчёта: {k — номер, t — название, c — заказчик, n — НМЦК, at — время, p — прибыль (если все цены есть), m — маржа, x — снижение, dv — устройство}.
   * Хранится в браузере и в служебной строке «__hist__» листа «Калькулятор», последние 400. */
  function device() { return standalone() ? 'приложение' : /android|iphone|ipad|mobile/i.test(navigator.userAgent) ? 'телефон' : 'компьютер'; }
  function histAdd(d) {
    var c = calc(d), now = nowIso(), last = S.hist[0];
    var e = { k: d.number, t: d.title || 'Закупка ' + d.number, c: d.customer || '', n: d.nmck, at: now, p: c.full && !c.unv ? Math.round(c.profit) : null, m: c.full && !c.unv ? Math.round(c.margin * 1000) / 10 : null, x: d.cut, dv: device(), kn: c.known, all: d.items.length };
    if (S.who === 'ai') e.w = 'ai';
    /* тот же расчёт в течение 10 минут — обновляем запись, а не плодим новые */
    if (last && last.k === e.k && (last.w || '') === (e.w || '') && Date.now() - Date.parse(last.at) < 10 * 60e3) S.hist[0] = e; else S.hist.unshift(e);
    S.hist = S.hist.slice(0, 400);
    histSave(); navSync();
  }
  function histSave() {
    try { localStorage.setItem(LS.hist, JSON.stringify(S.hist)); } catch (e) { /* пусто */ }
    if (!connected() || S.sync === 'off') return;
    clearTimeout(S.timers.hist);
    S.timers.hist = setTimeout(function () {
      var h = S.hist.slice(0, 400), s;
      while ((s = JSON.stringify({ items: [], title: 'История просмотров (служебная строка, не удалять)', hist: h, cleared: S.histClr || '', updated: nowIso() })).length > 48000 && h.length > 20) h = h.slice(0, Math.floor(h.length * .85));
      api('cput', { id: '__hist__', data: s }).catch(function () { /* пусто */ });
    }, 2000);
  }
  function histMerge(other, clr) {
    if (clr && String(clr) > String(S.histClr || '')) { S.histClr = clr; ls('fdc-hist-clr', clr); }
    var seen = {}, all = S.hist.concat(other || []).filter(function (e) { var key = e.k + '|' + e.at; if (!e || !e.k || seen[key]) return false; seen[key] = 1; return true; });
    all = all.filter(function (e) { return !S.histClr || String(e.at) > String(S.histClr); });
    all.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
    var was = JSON.stringify(S.hist); S.hist = all.slice(0, 400);
    var ch = JSON.stringify(S.hist) !== was;
    if (ch) { try { localStorage.setItem(LS.hist, JSON.stringify(S.hist)); } catch (e) { /* пусто */ } navSync(); }
    if (S.hist.length !== (other || []).length) histSave();
    return ch;
  }
  function navSync() {
    var pg = S.page === 'hist' ? 'history' : S.page === 'win' ? 'win' : S.page === 'mk' ? 'market' : S.page === 'pick' ? 'pick' : '';
    var pnN = S.pk ? Object.keys(S.pk.t).filter(function (k) { var r = S.pk.t[k]; return !r.my && pkOur(r) && (r.left === null || r.left > 0) && (r.share === null || (num(r.share) || 0) >= 20 || (num(r.ourSum) || 0) >= 300000); }).length : 0;
    $$('[data-pn],[data-pn2]').forEach(function (e) { e.textContent = pnN || ''; });
    $$('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === pg); });
    var hn = $('[data-hn]'); if (hn) hn.textContent = S.hist.length || '';
    var nw = ldCount(), wn = $('[data-wn]'); if (wn) wn.textContent = nw || '';
    /* на телефоне — нижняя панель вкладок (на списках, в расчёте её нет); на ней — сколько победителей ждут письма */
    if (S.root) S.root.classList.toggle('tabs', S.page !== 'c');
    var w2 = $('[data-wn2]'); if (w2) w2.textContent = nw || '';
  }
  function dayLbl(iso) {
    var d = new Date(iso), t = new Date(), y = new Date(Date.now() - 864e5);
    var same = function (a, b) { return a.toDateString() === b.toDateString(); };
    var M = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var W = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
    return (same(d, t) ? 'Сегодня' : same(d, y) ? 'Вчера' : d.getDate() + ' ' + M[d.getMonth()] + (d.getFullYear() !== t.getFullYear() ? ' ' + d.getFullYear() : '')) + '|' + W[d.getDay()];
  }
  function histView(quiet) {
    var main = $('#fdc-main'); if (!main) return;
    S.cur = null;
    var q = norm(S.hsq || ''), list = S.hist.filter(function (e) { return !q || norm(e.t + ' ' + e.c + ' ' + e.k).indexOf(q) >= 0; });
    var days = [], cur = null;
    list.forEach(function (e) { var dl = dayLbl(e.at); if (!cur || cur.l !== dl) { cur = { l: dl, e: [] }; days.push(cur); } cur.e.push(e); });
    var j = 0;
    main.innerHTML = '<div class="pg' + (quiet ? '' : '') + '"' + (quiet ? ' style="animation:none"' : '') + '><div class="w">' +
      '<div class="bar" style="margin-top:28px"><h2>История <span class="mut">' + S.hist.length + '</span></h2>' +
      (S.hist.length > 6 ? '<label class="find">' + IC.find + '<input class="inp" data-hq placeholder="Поиск по названию или заказчику" value="' + esc(S.hsq || '') + '"></label>' : '') + '</div>' +
      (S.hist.length ? '' : '<div class="empty">Здесь будут закупки, которые вы открывали: когда, с какого устройства и какая была прибыль.</div>') +
      days.map(function (g) {
        var p = g.l.split('|');
        return '<div class="hday"><b>' + esc(p[0]) + '</b>' + esc(p[1]) + '</div><div class="hlist">' + g.e.map(function (e) {
          var ok = !!S.db[e.k], ar = !ok && S.arch && S.arch[e.k], tm = new Date(e.at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
          var val = e.p !== null && e.p !== undefined ? '<span class="' + (e.p < 0 ? 'neg' : 'pos') + '">' + rub(e.p) + '</span><small>маржа ' + fnum(e.m, 1) + '% · −' + fnum(e.x, 1) + '%</small>'
            : '<span class="mut">' + rub(e.n) + '</span><small>цены ' + (e.kn || 0) + ' из ' + (e.all || 0) + '</small>';
          return '<' + (ok || ar ? 'button' : 'div') + ' class="hr' + (ok ? '' : ' gone') + (ar ? ' arch' : '') + '"' + (ok ? ' data-hopen="' + esc(e.k) + '"' : ar ? ' data-hrest="' + esc(e.k) + '" title="Вернуть расчёт из архива на Google Диске"' : '') + ' style="animation-delay:' + (quiet ? 0 : Math.min(j++ * 25, 350)) + 'ms"><span class="tm">' + tm + '</span>' +
            '<span class="tt">' + esc(e.t) + '</span><span class="ts">' + esc((e.c ? e.c + ' · ' : '') + (e.w === 'ai' ? 'ИИ Агент · ' : '') + e.dv + (ok ? '' : ar ? ' · удалён · нажмите, чтобы вернуть из архива' : ' · расчёт удалён')) + '</span><span class="hv">' + val + '</span></' + (ok || ar ? 'button' : 'div') + '>';
        }).join('') + '</div>';
      }).join('') +
      (S.hist.length ? '<div style="margin-top:28px;text-align:center"><button class="btn gh" data-hclr>Очистить историю</button></div>' : '') +
      '</div></div>';
    if (quiet) $$('.hr', main).forEach(function (r) { r.style.animation = 'none'; });
    $$('[data-hopen]', main).forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-hopen')); }; });
    $$('[data-hrest]', main).forEach(function (b) { b.onclick = function () { archRestore(b.getAttribute('data-hrest')); }; });
    archLoad();
    var hq = $('[data-hq]', main);
    if (hq) hq.oninput = function () { S.hsq = hq.value; var pos = hq.selectionStart; histView(true); var n = $('[data-hq]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* пусто */ } } };
    var clr = $('[data-hclr]', main);
    if (clr) clr.onclick = function () {
      if (!clr._arm) { clr._arm = 1; clr.textContent = 'Точно очистить? Нажмите ещё раз'; clr.classList.add('dang'); setTimeout(function () { if (document.body.contains(clr)) { clr._arm = 0; clr.textContent = 'Очистить историю'; clr.classList.remove('dang'); } }, 3500); return; }
      S.hist = []; S.histClr = nowIso(); ls('fdc-hist-clr', S.histClr); try { localStorage.setItem(LS.hist, '[]'); } catch (e) { /* пусто */ }
      histSave();
      navSync(); histView(); toast('История очищена');
    };
    fpWatch(null, '', '', null); stSet(null);
  }

  /* ───────── архив расчётов на Google Диске (VER 52, Code.gs v13, 14.12.2026) ─────────
   * Таблица сама кладёт каждый расчёт файлом «<номер>.json» в папку «Контракты ФД — все расчёты», удалённые — в «Удалённые»,
   * оглавление — лист «Архив расчётов». Здесь: разовое наполнение архива (afill), список (alist) для «Истории»
   * и «Вернуть» (aget): расчёт возвращается со всеми ценами и получает d.kept — purgeOld его больше сам не удаляет. */
  function archFill(n) {
    if (!connected() || S.sync === 'off') return;
    api('afill').then(function (j) { if (j.left > 0 && n < 10) archFill(n + 1); }).catch(function () { /* старый Code.gs — молча */ });
  }
  function archLoad() {
    if (!connected() || S.archBusy || (S.archAt && Date.now() - S.archAt < 60e3)) return;
    S.archBusy = 1;
    api('alist').then(function (j) {
      var m = {}; (j.rows || []).forEach(function (r) { m[r.id] = r; });
      var was = JSON.stringify(Object.keys(S.arch || {}).sort()); S.arch = m;
      if (S.page === 'hist' && JSON.stringify(Object.keys(m).sort()) !== was) histView(true);
      if (JSON.stringify(Object.keys(m).sort()) !== was) { S.adv = null; if (S.page === 'pick') pkView(true); else if (S.page === 'c' && S.cur) upd(); }
      if (S.page === 'win') wView(true);
    }).catch(function () { /* пусто */ }).then(function () { S.archBusy = 0; S.archAt = Date.now(); });
  }
  function archRestore(k) {
    toast('Достаю расчёт из архива…');
    api('aget', { id: k }).then(function (j) {
      var raw = JSON.parse(j.data), d;
      if (raw && raw.number && raw.cut !== undefined && Array.isArray(raw.items)) { d = raw; if (S.gone) delete S.gone[k]; S.db[k] = d; }
      else d = importData(raw).d;
      d.kept = 1; touch(d); saveLocal(true);
      toast('Расчёт возвращён — сам он больше не удалится'); go(d.number);
    }).catch(function (e) { toast(e.message === 'pass' ? 'Нужен пароль' : 'Не получилось: ' + e.message); });
  }

  /* ───────── победители: субпоставки наших позиций (VER 33, 05.12.2026) ─────────
   * Наши позиции — свежие овощи, фрукты, зелень. Если в закупке они — небольшая часть (до W_SHARE), а по сумме не меньше W_MIN,
   * закупка сама уходит в лист «Победители» (wadd). Офисный компьютер (office/check-tenders.ps1) смотрит итоги в ЕИС,
   * таблица записывает победителя, его ИНН, цену контракта и контакты. Здесь — вкладка «Победители» и коммерческое предложение. */
  var W_SHARE = 0.5, W_MIN = 100000;
  /* (VER 37, 06.12.2026) Наши позиции — всё, что продаём: свежие овощи, фрукты и ягоды, зелень, соленья, сухофрукты (шиповник, изюм, курага…),
   * орехи, заморозка овощей и ягод. Плюс товары из «Документы ФД», у которых там такая категория (S.prices.our, Code.gs ≥ 11).
   * Порядок проверки (ourGrp): HARD — точно не наше (готовые блюда, сладости, напитки, мясо) → сухофрукты и орехи → «сушёное + фрукт/овощ» →
   * «солёное/маринованное + овощ» → NOT_ST — переработка → «замороженное + овощ/ягода» → свежее → слова из каталога «Документы ФД». */
  var OUR_G = { veg: 'овощи', fruit: 'фрукты и ягоды', green: 'зелень', dried: 'сухофрукты', nuts: 'орехи', pickle: 'соленья' };
  var HARD_ST = ['орехово', 'дорог', 'асфальт', 'сок', 'соки', 'напит', '=нектар', '=нектары', 'конфет', 'шокол', 'батончик', 'мюсли', 'торт', 'печень', 'пирож', 'кекс', 'халв', 'козинак', 'лукум', 'масл',
    'паста', 'пасты', 'сироп', 'йогурт', 'творог', '=мороженое', 'мясо', 'мясн', 'рыб', 'колбас', 'сосис', 'корм', 'хлопь', 'каш', 'кисел', 'морс', 'лимонад', 'кетчуп', 'соус',
    'икра', 'рагу', 'суп', 'борщ', '=щи', 'сливк', 'сливоч', 'молок', 'молоч', 'кефир', '=сыр', 'сырок', 'сырн', 'начинк', 'десерт', 'запеч', 'жарен', 'отвар', 'лечо', 'аджик'];
  var NOT_ST = ['консерв', 'варень', 'пюре', 'джем', 'повидл', 'чипс', 'компот', 'молот', 'кукуруз', 'горош', 'фасол', 'сухар', 'семен', 'чай', 'приправ', 'специ', 'банк',
    'кислот', 'крахмал', 'морск', 'конфитюр', 'цукат', 'мармелад', 'желе', 'зефир', 'пастил', 'вафл', 'оливк', 'маслин', 'сушк'];
  var STRONG_G = { dried: ['сухофрукт', 'изюм', 'кураг', 'чернослив', 'финик', 'инжир', 'шиповник', 'урюк'], nuts: ['орех', 'миндал', 'фундук', 'кешью', 'арахис', 'фисташ', 'пекан', 'кедров', 'макадам', 'семечк'] };
  var FRESH_G = {
    green: ['зелен', 'укроп', 'петрушк', 'салат', 'шпинат', 'щавел', 'базилик', 'кинз', 'кориандр', 'руккол', 'айсберг', 'романо', 'розмарин', 'тимьян', 'эстрагон', 'мят'],
    veg: ['картоф', 'капуст', 'морков', 'свекл', 'лук', 'чеснок', 'огур', 'томат', 'помидор', 'кабач', 'цукини', 'баклажан', 'тыкв', 'редис', 'редьк', '=репа', 'дайкон', 'сельдер',
      'имбир', 'шампиньон', 'гриб', 'брокколи', 'топинамбур', 'пастернак', 'перец', 'батат', 'хрен', 'спарж', 'патиссон', 'черемш', 'овощ'],
    fruit: ['яблок', 'груш', 'банан', 'апельсин', 'мандарин', 'лимон', 'лайм', 'грейпфрут', 'киви', 'виноград', 'слив', 'абрикос', 'персик', 'нектарин', 'ананас', 'гранат', 'хурм',
      'арбуз', 'дын', 'фейхоа', 'манго', 'помело', 'авокадо', 'клубник', 'черешн', 'вишн', 'малин', 'смородин', 'голубик', 'ежевик', 'черник', 'брусник', 'клюкв', 'облепих',
      'крыжовник', 'земляник', 'ягод', 'фрукт', 'цитрус']
  };
  var DRY_ST = ['суш', 'вялен'], PICK_ST = ['солен', 'малосол', 'маринов', 'квашен', 'консерв'], PICK_OK = ['огур', 'томат', 'помидор', 'капуст', 'гриб', 'перец', 'чеснок', 'черемш', 'патиссон', 'шампиньон'];
  var FRZ_ST = ['заморож', 'быстрозамор', 'морожен'];
  var GEN_W = ['смесь', 'набор', 'ассорти', 'микс', 'плоды', 'продукт', 'изделия', 'свежий', 'свежая', 'свежие', 'отборный', 'сушеный', 'сушеная', 'сушеные', 'замороженный', 'замороженные', 'тм'];
  function stHit(w, L) { return w.some(function (x) { return L.some(function (s) { return s.charAt(0) === '=' ? x === s.slice(1) : x.indexOf(s) === 0; }); }); }
  function freshG(w) { var k = Object.keys(FRESH_G); for (var i = 0; i < k.length; i++) if (stHit(w, FRESH_G[k[i]])) return k[i]; return ''; }
  function catG(c) { c = norm(c); return /^сухофрук/.test(c) ? 'dried' : /^орех/.test(c) ? 'nuts' : /солен/.test(c) ? 'pickle' : /^зелен/.test(c) ? 'green' : /^фрукт|^ягод/.test(c) ? 'fruit' : 'veg'; }
  /* слова из каталога «Документы ФД»: первое значимое слово названия товара наших категорий → основа слова и группа */
  function ourCatList() { return ((S.prices && S.prices.our) || []).filter(function (o) { return !/замор|морож/i.test(o.c + ' ' + o.n); }); }
  function ourCat() {
    var P = S.prices && S.prices.our; if (!P || !P.length) return [];
    if (S.ourCat && S.ourCat.src === P) return S.ourCat.l;
    var seen = {}, l = [];
    ourCatList().forEach(function (o) {
      var w = norm(o.n).split(/[^а-яa-z]+/).filter(function (x) { return x.length >= 4 && GEN_W.indexOf(x) < 0; })[0]; if (!w) return;
      var st = w.slice(0, Math.min(7, Math.max(4, w.length - 2)));
      if (seen[st] || stHit([st], HARD_ST) || stHit([st], NOT_ST)) return;
      seen[st] = 1; l.push([st, catG(o.c)]);
    });
    S.ourCat = { src: P, l: l }; return l;
  }
  function ourGrp(name) {
    var w = norm(name).split(/[^а-яa-z]+/).filter(Boolean); if (!w.length || stHit(w, HARD_ST) || stHit(w, FRZ_ST)) return '';   /* заморозкой не занимаемся (06.12.2026) */
    if (stHit(w, STRONG_G.dried)) return 'dried';
    if (stHit(w, STRONG_G.nuts)) return 'nuts';
    var f = freshG(w);
    if (f && f !== 'green' && stHit(w, DRY_ST)) return 'dried';
    if (stHit(w, PICK_ST) && stHit(w, PICK_OK)) return 'pickle';
    if (stHit(w, NOT_ST)) return '';
    if (f) return f;
    var c = ourCat().filter(function (x) { return w.some(function (y) { return y.indexOf(x[0]) === 0; }); })[0];
    return c ? c[1] : '';
  }
  function isOur(name) { return !!ourGrp(name); }
  function ourGroups(items) { var g = {}; (items || []).forEach(function (it) { var k = ourGrp(it.name); if (k) g[k] = 1; }); return Object.keys(OUR_G).filter(function (k) { return g[k]; }).map(function (k) { return OUR_G[k]; }); }
  function vegOf(d) {
    var all = 0, sum = 0, its = [], um = d.items && qMode(d) ? qShares(d) : null;
    (d.items || []).forEach(function (it, i) {
      var s = um ? num(d.nmck) * um[i] : (num(it.quantity) || 0) * (num(it.unit_price) || 0); all += s;
      if (isOur(it.name)) { sum += s; its.push(it); }
    });
    return { sum: sum, all: all, share: all > 0 ? sum / all : 0, items: its };
  }
  function wAuto(d) { var v = vegOf(d); return v.items.length && v.share <= W_SHARE && v.sum >= W_MIN; }
  function wWant(d) { return d.watch === 1 || (d.watch !== -1 && wAuto(d)); }
  function resDateOf(d) {
    var f = ((d.info && d.info.facts) || []).filter(function (x) { return x && /итог/i.test(x.k) && /\d{2}\.\d{2}\.\d{4}/.test(x.v); })[0];
    if (!f) return '';
    var m = String(f.v).match(/\d{2}\.\d{2}\.\d{4}/g); return m ? m[m.length - 1] : '';
  }
  var W_SIG = 'v37';   /* поменять — все закупки заново уйдут в лист «Победители» (например, если в sum добавились поля) */
  function wFacts(d) {
    return ((d.info && d.info.facts) || []).filter(function (f) { return f && f.k && f.v; }).slice(0, 24).map(function (f) { var v = String(f.v); return { k: String(f.k).slice(0, 80), v: v.length > 240 ? v.slice(0, 237) + '…' : v }; });
  }
  function wRowOf(d) {
    var v = vegOf(d), its = d.items || [], txt = JSON.stringify(d.info || {}), I = d.info || {};
    var other = its.filter(function (it) { return !isOur(it.name); }).map(function (it) { return { name: it.name, qty: num(it.quantity), unit: it.unit || '', price: num(it.unit_price), sum: Math.round((num(it.quantity) || 0) * (num(it.unit_price) || 0)) }; })
      .sort(function (a, b) { return b.sum - a.sum; });
    var nOther = other.length; other = other.slice(0, 40);
    return {
      id: d.number, title: d.title || '', customer: d.customer || '', nmck: num(d.nmck) || Math.round(v.all * 100) / 100, ourSum: Math.round(v.sum), share: Math.round(v.share * 1000) / 10, resDate: resDateOf(d),
      sum: {
        deadline: d.deadline || '', url: d.url || '', term: termOf(d) ? termOf(d).full : '', n: its.length, other: other, nOther: nOther, v: W_SIG,
        facts: wFacts(d), summary: String(I.summary || '').slice(0, 1200), verdict: I.verdict && I.verdict.text ? { level: I.verdict.level || '', text: String(I.verdict.text).slice(0, 600) } : null,
        flags: (I.flags || []).filter(function (f) { return f && f.title; }).slice(0, 12).map(function (f) { return { level: f.level || 'yellow', title: String(f.title).slice(0, 200), why: String(f.why || '').slice(0, 400) }; }),
        smp: /субподряд|соисполнител|ч\.\s*5\s*ст\.\s*30/i.test(txt),
        points: points(d).map(function (p) { return p.address || ''; }).filter(Boolean).slice(0, 12),
        items: v.items.map(function (it) { return { name: it.name, g: ourGrp(it.name), qty: num(it.quantity), unit: it.unit || '', price: num(it.unit_price), spec: String(it.spec || '').slice(0, 300), buy: it.purchase_price === null || it.purchase_price === undefined ? null : num(it.purchase_price) }; })
      }
    };
  }
  /* ячейка листа держит ~49 000 знаков: лишнее срезаем по очереди, чтобы JSON не обрезался посередине */
  function wFit(row) {
    var m = row.sum, len = function () { return JSON.stringify(row).length; };
    if (len() > 45000) m.items.forEach(function (it) { it.spec = ''; });
    while (len() > 45000 && m.other.length) m.other.pop();
    if (len() > 45000) { m.facts = []; m.flags = []; m.summary = ''; }
    while (len() > 45000 && m.items.length > 1) m.items.pop();
    return row;
  }
  var WNO = 'fdc-wno-v1';
  function wNo() { try { return JSON.parse(ls(WNO) || '{}') || {}; } catch (e) { return {}; } }
  /* закупки, которые нужно отправить в лист «Победители» (или обновить там позиции и закупочные цены) */
  function wSync() {
    if (!connected() || S.sync === 'off' || !S.win) return;
    var no = wNo();
    Object.keys(S.db).forEach(function (k) {
      var d = S.db[k]; if (!d || !d.items || no[k] || !wWant(d)) return;
      var row = wFit(wRowOf(d)), sig = W_SIG + JSON.stringify(row.sum.items) + row.resDate, have = S.win[k];
      if (have && have._sig === sig) return;
      if (have && ((have.sum || {}).v || '') + JSON.stringify((have.sum || {}).items || []) + have.resDate === sig) { have._sig = sig; return; }
      api('wadd', { row: row }).then(function (j) { if (j.row) { j.row._sig = sig; S.win[k] = j.row; navSync(); if (S.page === 'win') wView(true); } }).catch(function () { /* пусто */ });
      S.win[k] = Object.assign(have || {}, { _sig: sig });
    });
  }
  function wLoad(show) {
    if (!connected() || S.sync === 'off') return Promise.resolve();
    return api('wlist').then(function (j) {
      var m = {}; (j.rows || []).forEach(function (r) { m[r.id] = r; });
      S.win = m; S.wOffice = j.office || ''; S.wErr = j.officeErr || ''; S.wOld = 0;
      navSync(); wSync();
      if (S.page === 'win') wView(true); else if (S.page === 'c' && S.cur) { var el = $('[data-wst]'); if (el) el.outerHTML = wStripHtml(S.db[S.cur]); wStripBind(S.db[S.cur]); }
      if (show) toast('Обновлено');
    }).catch(function (e) { if (e.message === 'Неизвестная команда') { S.wOld = 1; if (S.page === 'win') wView(true); } });
  }
  /* полоска в расчёте: наши позиции и «Следить за победителем» */
  function wStripHtml(d) {
    if (!d) return '';
    var v = vegOf(d); if (!v.items.length) return '<div data-wst hidden></div>';
    var on = wWant(d) && !wNo()[d.number];
    return '<div class="wst" data-wst><span>Наши позиции: <b>' + rub(v.sum) + '</b> <span class="mut">· ' + fnum(v.share * 100, 1) + '% контракта · ' + v.items.length + ' из ' + (d.items || []).length + '</span></span>' +
      (connected() ? '<button class="btn ' + (on ? 'sec' : 'gh') + '" data-wtg>' + (on ? '✓ Следим за победителем' : 'Предложить поставку победителю') + '</button>' : '') + '</div>';
  }
  function wStripBind(d) {
    var b = $('[data-wtg]'); if (!b || !d) return;
    b.onclick = function () { wToggle(d); var el = $('[data-wst]'); if (el) { el.outerHTML = wStripHtml(d); wStripBind(d); } };
  }
  function wToggle(d) {
    {
      var no = wNo(), on = wWant(d) && !no[d.number];
      if (on) { d.watch = -1; no[d.number] = 1; ls(WNO, JSON.stringify(no)); if (S.win && S.win[d.number]) { api('wdel', { id: d.number }).catch(function () { /* пусто */ }); delete S.win[d.number]; } toast('Больше не следим за этой закупкой'); }
      else { d.watch = 1; delete no[d.number]; ls(WNO, JSON.stringify(no)); if (S.win) { delete S.win[d.number]; wSync(); } else wLoad(); toast('Добавлено во вкладку «Победители» — итоги проверит офисный компьютер'); }
      touch(d); navSync();
    }
  }
  function wAge(s) { var t = new Date(String(s).replace(' ', 'T') + '+03:00'); return isNaN(t) ? null : Date.now() - t.getTime(); }
  function agoTxt(ms) { var m = Math.round(ms / 60e3); return m < 2 ? 'только что' : m < 60 ? m + ' мин назад' : m < 48 * 60 ? Math.round(m / 60) + ' ч назад' : Math.round(m / 1440) + ' дн. назад'; }
  function wPriceOf(r, it) {
    var res = r.res || {}, pr = res.prices || {}, nm = num(r.nmck), pc = num(r.price), k = nm && pc ? pc / nm : null;
    if (pr[it.name]) return { v: pr[it.name], how: 'по контракту' };
    if (k) return { v: Math.round(it.price * k * 100) / 100, how: '≈ НМЦК − ' + fnum((1 - k) * 100, 1) + '%' };
    return { v: it.price, how: 'НМЦК (итогов ещё нет)' };
  }
  var WMY = [['', 'Не писали'], ['Перезвонить', 'Перезвонить'], ['Написали', 'Написали'], ['Договорились', 'Договорились'], ['Не интересно', 'Не интересно']];
  /* ───────── «Победители»: кому звонить (VER 74, 29.12.2026) ─────────
   * Одна строка = контракт, который кто-то выиграл и где есть наши позиции (ourGrp). Два источника:
   *   1) лист «Победители» (S.win) — строки, где вписан победитель (из файла тендерщика, из ЕИС или вручную);
   *   2) лист «Рынок» (S.mk.t) — завершённые закупки из Контура, у которых известен ИНН победителя.
   * Цена у победителя (p1): точная из контракта (res.prices), иначе начальная × (1 − снижение) — ldK. Закупка (ldBuy): своя правка
   * по этому контракту → цена из расчёта (sum.items[].buy) → подбор сайта (fill). Наш минимум = закупка × (1 + запас) ÷ (1 − 8%).
   * Зазор = цена у победителя − наш минимум; его делим: «им N%» (по умолчанию пополам) → цена предложения.
   * «Наша работа» и заметка — у компании (строка c:<ИНН> листа «Рынок», mkset), без ИНН — у строки «Победителей» (wset).
   * Правки по контракту (свои цены, выключенные позиции, делёж, запас) — строка kind 'l', key 'l:<номер>' листа «Рынок» (mkput). */
  var LDS = [['', 'Не звонили'], ['Перезвонить', 'Перезвонить'], ['Написали', 'Отправили цены'], ['Договорились', 'Договорились'], ['Не интересно', 'Отказ']];
  var LD_TAX = 0.08, LD_LOSS = 5, LD_GIVE = 50, LD_PAY = 14;
  var LD_SORT = [['best', 'Самые выгодные'], ['pct', 'Лучше цены, %'], ['gap', 'Больше зазор, ₽'], ['our', 'Больше наших позиций, ₽'], ['long', 'Дольше срок'], ['new', 'Свежие']];
  var LD_US = /скоб[её]лкин|суховерхов|байдаров/i;
  function ldDate(s) { var best = 0; String(s || '').replace(/(\d{2})\.(\d{2})\.(\d{4})/g, function (m, a, b, c) { var t = Date.parse(c + '-' + b + '-' + a + 'T23:59:00+03:00'); if (t > best) best = t; return m; }); return best; }
  function ldRange(k) { return k !== null && isFinite(k) && k >= 0.3 && k <= 1.005 ? Math.min(1, k) : null; }
  function ldFixU(u) { return String(u || '').replace(/^л;.*$/, 'л').replace(/^кг;.*$/, 'кг'); }
  /* во сколько раз победитель опустил начальные цены: null — снижение неизвестно */
  function ldK(t, unit) {
    var nm = num(t.nmck), its = t.items || [], k = null, cut = num(t.cut);
    if (!unit) { var pc = mkPc(t); k = nm && pc ? ldRange(pc / nm) : null; }
    else {
      /* цена за единицу: торговались по сумме цен единиц, сумма контракта равна НМЦК и о снижении не говорит */
      var U = num(t.usum) || (its.length && (num(t.nItems) || 0) <= its.length ? its.reduce(function (a, x) { return a + (num(x[3]) || 0); }, 0) : 0), p = num(t.price);
      if (U > 0 && p) k = ldRange(p / U);
    }
    if (k === null && cut !== null && cut > 0 && cut <= 70) k = 1 - cut / 100;
    return k;
  }
  /* пряности, дрожжи, сахар и готовые продукты, которые по словам похожи на наши, но их мы не возим */
  var LD_NOT = /дрожж|желатин|лавров|пряност|фруктоз|сахар|мука|протерт|хрен готов|машина|молот|икра|бульон|маринад(?!ован)|паста|специ|приправ|крахмал|уксус(?!а|н)|кислот|пюре|нарезк\S* овощ|перец\S* (не)?обработан|перец (черн|бел|душист|горош)|горошек перц/;
  function ldOur(n) { return !LD_NOT.test(norm(n)); }
  function ldCats(list) { /* [[название, сумма]] → «мясо и птица 45%, молочка 20%» — чем контракт занят кроме наших позиций */
    var m = {}, tot = 0; list.forEach(function (x) { var c = mkCat(x[0]), s = x[1] > 0 ? x[1] : 0; if (!s) return; m[c] = (m[c] || 0) + s; tot += s; });
    return Object.keys(m).filter(function (c) { return c !== 'other' && m[c] / tot >= 0.05; }).sort(function (a, b) { return m[b] - m[a]; }).slice(0, 4).map(function (c) { return { n: MKC[c].n.toLowerCase(), p: m[c] / tot }; });
  }
  function ldFromT(t) {
    var all = t.items || [], unit = !!all.length && !all.some(function (x) { return num(x[1]) > 0; }), nm = num(t.nmck) || 0, k = ldK(t, unit);
    var amt = function (x) { return unit ? 1 : num(x[4]) || (num(x[1]) || 0) * (num(x[3]) || 0); }, isO = function (x) { return x[5] && ldOur(x[0]); };
    var our = all.filter(function (x) { return isO(x) && (num(x[3]) > 0 || num(x[4]) > 0); }); if (!our.length) return null;
    var n = Math.max(num(t.nItems) || 0, all.length);
    return {
      id: t.id, title: t.title || '', cus: t.cus || '', winner: t.win || '', inn: String(t.inn || ''), nmck: nm, k: k, unit: unit, how: wMethod({ title: '', sum: { facts: [{ k: 'Способ', v: t.how || '' }] } }) || '', law: t.law || '',
      end: ldDate(t.term), date: dIso(t.cdate || t.res || t.pub), share: unit ? our.length / n * 100 : our.reduce(function (a, x) { return a + amt(x); }, 0) / (all.reduce(function (a, x) { return a + amt(x); }, 0) || 1) * 100, n: n, addr: ldPlaces(t.place), clip: String(t.place || '').length >= 250, pay: '', smp: false,
      eis: /^\d+$/.test(t.id) ? 'https://zakupki.gov.ru/epz/order/extendedsearch/results.html?searchString=' + encodeURIComponent(t.id) : '', kontur: 'https://zakupki.kontur.ru/' + encodeURIComponent(t.id),
      cats: ldCats(all.filter(function (x) { return !isO(x); }).map(function (x) { return [x[0], amt(x)]; })),
      items: our.map(function (x) { var q = num(x[1]), p = num(x[3]); if (!(p > 0)) p = q ? num(x[4]) / q : num(x[4]); return { n: x[0], g: x[5], u: ldFixU(x[2]), p0: p, q: unit ? null : q || 0, m: unit ? nm / n : 0, buy0: null }; })
    };
  }
  function ldFromW(r) {
    if (!r.winner) return null;
    var s = r.sum || {}, its0 = (s.items || []).filter(function (x) { return num(x.price) > 0; }), its = its0.filter(function (x) { return ldOur(x.name); }); if (!its.length) return null;
    var nm = num(r.nmck) || 0, pc = num(r.price), k = nm && pc ? ldRange(pc / nm) : null, pr = (r.res || {}).prices || {}, ourS = num(r.ourSum) || 0;
    var raw = its.reduce(function (a, x) { return a + (num(x.qty) || 0) * num(x.price); }, 0), unit = its.every(function (x) { return !(num(x.qty) > 0) || num(x.qty) === 1; }) && ourS > raw * 3;
    var part = unit ? its.length / its0.length : raw / (its0.reduce(function (a, x) { return a + (num(x.qty) || 0) * num(x.price); }, 0) || 1); ourS *= part;
    if (k === null && num(r.cut) !== null && r.cut !== '') k = ldRange(1 - num(r.cut) / 100);
    /* одинаковое дробное количество у многих позиций — это прикидка из расчёта, а не заявка заказчика */
    var qn = {}; its.forEach(function (x) { var v = num(x.qty); if (v > 0 && v % 1) qn[v] = (qn[v] || 0) + 1; });
    var gs = function (x) { return qn[num(x.qty)] >= 2; }, guess = !unit && its.some(gs);
    var fp = (s.facts || []).filter(function (f) { return /оплат/i.test(f.k) && !/обеспеч/i.test(f.k); })[0];
    return {
      id: r.id, title: r.title || '', cus: r.customer || '', winner: r.winner, inn: String(r.inn || ''), nmck: nm, k: k, unit: unit || guess, how: wMethod(r), law: '', w: r,
      end: ldDate(s.term), date: dIso((r.res && r.res.contract && r.res.contract.date) || r.resDate) || String(s.deadline || '').slice(0, 10), share: (num(r.share) || 0) * part, n: num(s.n) || its.length, addr: s.points || [], pay: fp ? String(fp.v) : '', smp: !!s.smp,
      eis: wEis(r), kontur: /^\d+$/.test(r.id) ? 'https://zakupki.kontur.ru/' + r.id : '',
      cats: ldCats((s.other || []).map(function (x) { return [x.name, num(x.sum) || 0]; })),
      items: its.map(function (x) { return { n: x.name, g: x.g || ourGrp(x.name), u: ldFixU(x.unit), spec: x.spec || '', p0: num(x.price), q: unit || gs(x) ? null : num(x.qty) || 0, m: unit ? ourS / its.length : gs(x) ? num(x.qty) * num(x.price) : 0, buy0: x.buy === undefined ? null : num(x.buy), exact: num(pr[x.name]) }; })
    };
  }
  /* ── кто выиграл — из «Итога торгов» расчётов и листа «Архив расчётов» (в том числе из файла тендерщика):
   * закупка сама попадает в лист «Победители» с нашими позициями, ценами и условиями. */
  function ldOutWin(t) {
    t = String(t || '').replace(/^конкурс, по баллам:\s*/i, '').trim(); if (!t || /не назван|скрыт|неизвест|^мы$/i.test(t)) return null;
    var inn = t.match(/ИНН\s*(\d{10,12})/i), cut = t.match(/[−-]\s*(\d+(?:[.,]\d+)?)\s*%/), name = t.split(/,\s*ИНН|,\s*[−-]\s*\d/i)[0].trim();
    if (!name || LD_US.test(name)) return null;
    return { name: name, inn: inn ? inn[1] : '', cut: cut ? num(cut[1]) : null };
  }
  function ldSkip(id, put) { var m = {}; try { m = JSON.parse(ls('fdc-ldno-v1') || '{}') || {}; } catch (e) { m = {}; } if (put) { m[id] = put; ls('fdc-ldno-v1', JSON.stringify(m)); } return m[id]; }
  function ldFromArch() {
    if (S.ldAdd || !connected() || !S.win || !S.arch || !S.idx.length) return;
    var no = wNo(), jobs = [];
    Object.keys(S.arch).forEach(function (id) {
      var a = S.arch[id], w = a.status === 'Проиграли' || a.status === 'Не участвуем' ? ldOutWin(a.winner) : null, h = S.win[id];
      if (!w || no[id] || (h && h.winner) || ldSkip(id) === a.winner) return;
      jobs.push({ id: id, a: a, w: w });
    });
    if (!jobs.length) return;
    S.ldAdd = { i: 0, n: jobs.length };
    var next = function () {
      var j = jobs[S.ldAdd.i]; if (!j || !connected()) { S.ldAdd = null; navSync(); if (S.page === 'win') wView(true, true); return; }
      var d0 = S.db[j.id], fail = 0;
      (d0 ? Promise.resolve(d0) : api('aget', { id: j.id }).then(function (r) { var raw = JSON.parse(r.data); return raw.cut !== undefined && Array.isArray(raw.items) ? raw : normalize(raw); })).then(function (d) {
        var c = JSON.parse(JSON.stringify(d)); fill(c); if (!c.items.some(function (it) { return isOur(it.name) && ldOur(it.name); })) { ldSkip(j.id, j.a.winner); return; }
        var cut = num(j.a.wcut) !== null && j.a.wcut !== '' ? num(j.a.wcut) : j.w.cut, nm = num(c.nmck), p = { winner: j.w.name, inn: j.w.inn };
        if (cut !== null && nm) { p.cut = String(cut); p.price = String(Math.round(nm * (100 - cut)) / 100); }
        return api('wadd', { row: wFit(wRowOf(c)) }).then(function () { return api('wset', { id: j.id, patch: p }); }).then(function (r) { if (r.row) S.win[j.id] = r.row; });
      }).catch(function (e) { fail = 1; if (e.message === 'pass') jobs = []; }).then(function () {
        if (!S.ldAdd) return; S.ldAdd.i++; var el = $('[data-ldadd]'); if (el) el.textContent = Math.min(S.ldAdd.i + 1, S.ldAdd.n) + ' из ' + S.ldAdd.n;
        if (S.ldAdd.i % 6 === 0 && S.page === 'win' && !$('.ov', S.root)) wView(true, true);
        setTimeout(next, fail ? 1500 : 200);
      });
    };
    next(); if (S.page === 'win') wView(true, true);
  }
  /* все контракты; пересобираются, когда пришли новые данные */
  function ldAll() {
    var W = S.win || {}, T = (S.mk && S.mk.t) || {}, stamp = (S.mk ? S.mk.at : 0) + '|' + Object.keys(W).map(function (k) { var r = W[k]; return r && r.winner ? k + r.winner + r.price + r.inn + ((r.sum || {}).items || []).length : ''; }).join('');
    if (S.ld && S.ld.stamp === stamp) return S.ld.l;
    var l = [], have = {};
    Object.keys(W).forEach(function (k) {
      var r = W[k]; if (!r || !r.id || r.title === undefined) return; var x = ldFromW(r); if (!x) return;
      var t = T[r.id]; if (t) { if (!x.end) x.end = ldDate(t.term); if (!x.inn && t.inn) x.inn = String(t.inn); if (x.k === null) x.k = ldK(t, x.unit); }
      have[r.id] = 1; if (x.inn && x.nmck) have[x.inn + '|' + x.nmck] = 1; l.push(x);
    });
    Object.keys(T).forEach(function (id) { var t = T[id]; if (have[id] || !t.inn || have[t.inn + '|' + (num(t.nmck) || 0)]) return; var x = ldFromT(t); if (x) l.push(x); });
    l = l.filter(function (x) { return !LD_US.test(x.winner) && x.winner !== 'мы'; });
    S.ld = { stamp: stamp, l: l, by: {} }; l.forEach(function (x) { S.ld.by[x.id] = x; });
    return l;
  }
  function ldCo(x) { return (x.inn && S.mk && S.mk.c[x.inn]) || null; }
  function ldMy(x) { var c = ldCo(x); return (c ? c.my : x.w ? x.w.my : '') || ''; }
  function ldNote(x) { var c = ldCo(x); return (c ? c.note : x.w ? x.w.note : '') || ''; }
  function ldTel(x) { var c = ldCo(x), t = (c && c.tel) || [], w = x.w && x.w.phone ? [x.w.phone] : []; return w.concat(t).filter(function (v, i, a) { return v && a.indexOf(v) === i && !/000-00-00$/.test(v); }); }
  function ldMail(x) { var c = ldCo(x), t = (c && c.mail) || [], w = x.w && x.w.email ? [x.w.email] : []; return w.concat(t).filter(function (v, i, a) { return v && a.indexOf(v) === i; }); }
  function ldName(x) { var c = ldCo(x); return String((c && c.name) || x.winner || '').replace(/[⁠​]/g, '').replace(/"([^"]*)"/g, '«$1»'); }
  function ldSet(x, p) {
    var c = ldCo(x), err = function (e) { if (e.message !== 'pass') toast('Не сохранилось: ' + e.message); };
    if (c && c._key) { Object.keys(p).forEach(function (k) { c[k] = p[k]; }); navSync(); return (c._new || Promise.resolve()).then(function () { return api('mkset', { key: c._key, patch: p }); }).catch(err); }
    if (x.inn && S.mk) { /* компании ещё нет в «Рынке» — заводим строку, чтобы отметка была одна на все её контракты */
      var key = 'c:' + x.inn, n = { inn: x.inn, name: ldName(x), tel: [], mail: [], site: [] };
      c = S.mk.c[x.inn] = Object.assign({}, n, { my: '', note: '', _key: key }); Object.keys(p).forEach(function (k) { c[k] = p[k]; }); navSync();
      c._new = api('mkput', { rows: [{ key: key, kind: 'c', inn: x.inn, name: n.name, data: n }] }); return c._new.then(function () { return api('mkset', { key: key, patch: p }); }).catch(err);
    }
    if (x.w) { var r = wPatch(x.w, p); navSync(); return r; }
    toast('Не сохранилось: у компании нет строки в таблице'); return Promise.resolve();
  }
  /* правки по контракту: {give, loss, off: {название: 1}, mine: {название: цена}, buy: {название: цена}} */
  function ldP(x) { S.ldp = S.ldp || {}; return S.ldp[x.id] || (S.ldp[x.id] = {}); }
  function ldSaveP(x) {
    S.timers.ldp = S.timers.ldp || {}; clearTimeout(S.timers.ldp[x.id]);
    S.timers.ldp[x.id] = setTimeout(function () { if (!connected()) return; api('mkput', { rows: [{ key: 'l:' + x.id, kind: 'l', inn: x.inn, name: ldName(x), data: Object.assign({ id: x.id }, ldP(x)) }] }).catch(function (e) { if (e.message !== 'pass') toast('Правки не сохранились: ' + e.message); }); }, 1200);
  }
  /* ── закупочная цена: подбор сайтом дорогой, поэтому считается частями и помнится до конца дня по «название | единица» */
  function ldBk(it) { return norm(it.n) + '|' + unitN(it.u); }
  function ldFind(it) {
    var d = { number: 'ld', title: 'Продукты питания', kind: 'food', items: [{ name: it.n, unit: it.u, unit_price: it.p0, quantity: 1, purchase_price: null }] };
    try { fill(d); } catch (e) { return { p: null }; }
    var z = d.items[0]; return z.purchase_price === null ? { p: null } : { p: z.purchase_price, s: ((z.src || {}).who || '') + ((z.src || {}).name && norm(z.src.name) !== norm(it.n) ? ' · ' + z.src.name : '') + ((z.src || {}).date ? ' · ' + dRu(z.src.date) : '') };
  }
  function ldSig() { if (S.ldSg && S.ldSg[0] === S.idx) return S.ldSg[1]; var z = 0; S.idx.forEach(function (c) { if (c.kind !== 'vend') z += c.price; }); S.ldSg = [S.idx, new Date().toISOString().slice(0, 10) + '|' + S.idx.length + '|' + Math.round(z)]; return S.ldSg[1]; }
  function ldBuy(x, it) {
    var o = ldP(x).buy || {}; if (o[it.n] !== undefined && o[it.n] !== null) return { p: o[it.n], s: 'вписано вами', hand: 1 };
    if (it.buy0) return { p: it.buy0, s: 'из вашего расчёта' };
    var C = S.ldb && S.ldb.sig === ldSig() ? S.ldb.m : {}, k = ldBk(it); return C[k] || (S.idx.length ? { p: null, wait: 1 } : { p: null });
  }
  function ldRun() {
    if (S.ldRun || !S.idx.length) return;
    var sig = ldSig(); if (!S.ldb || S.ldb.sig !== sig) S.ldb = { sig: sig, m: {} };
    var todo = [], seen = {}; ldAll().forEach(function (x) { x.items.forEach(function (it) { var k = ldBk(it); if (!it.buy0 && !S.ldb.m[k] && !seen[k]) { seen[k] = 1; todo.push(it); } }); });
    if (!todo.length) return;
    var i = 0; S.ldRun = { i: 0, n: todo.length };
    var step = function () {
      var t = Date.now(); while (i < todo.length && Date.now() - t < 35) { S.ldb.m[ldBk(todo[i])] = ldFind(todo[i]); i++; }
      if (S.ldRun) S.ldRun.i = i;
      var el = $('[data-ldprog]'); if (el) { el.textContent = i + ' из ' + todo.length; var b = $('[data-ldbar]'); if (b) b.style.width = Math.round(i / todo.length * 100) + '%'; }
      if (i < todo.length) { setTimeout(step, 0); return; }
      S.ldRun = null; idbLater('ldb', function () { return JSON.stringify(S.ldb); }); if (S.page === 'win') wView(true);
    };
    setTimeout(step, 0);
  }
  /* расчёт предложения по контракту */
  function ldCalc(x) {
    var P = ldP(x), give = P.give === undefined ? LD_GIVE : P.give, loss = P.loss === undefined ? LD_LOSS : P.loss, off = P.off || {}, mine = P.mine || {};
    var o = { rows: [], val: 0, gap: 0, gv: 0, known: 0, wait: 0, their: 0, offer: 0, save: 0, pr: 0, nOn: 0, sus: 0, k: x.k };
    x.items.forEach(function (it) {
      var p1 = it.exact || (x.k === null ? it.p0 : Math.round(it.p0 * x.k * 100) / 100), q = it.q === null ? (p1 > 0 ? it.m / p1 : 0) : it.q, b = ldBuy(x, it);
      var r = { it: it, p1: p1, q: q, est: it.q === null, buy: b.p, src: b.s || '', hand: b.hand, wait: b.wait, val: p1 * q, floor: null, gap: null, pct: null, on: false };
      o.val += r.val; if (b.wait) o.wait++;
      if (b.p !== null) {
        o.known++; r.floor = b.p * (1 + loss / 100) / (1 - LD_TAX); r.gap = (p1 - r.floor) * q; r.pct = p1 > 0 ? (p1 - r.floor) / p1 : 0;
        r.sus = !b.hand && b.p < p1 * 0.2; if (r.sus) o.sus++;
        r.off = !!off[it.n]; r.bad = r.floor >= p1; r.on = !r.off && !r.sus && !(r.bad && mine[it.n] === undefined);
        if (!r.sus && !r.bad) { o.gap += r.gap; o.gv += r.val; }
        r.mine = mine[it.n] !== undefined ? mine[it.n] : r.bad ? null : Math.max(Math.ceil(r.floor * 100) / 100, Math.round((p1 - (p1 - r.floor) * give / 100) * 10) / 10);
        if (r.mine === null) r.on = false;
        if (r.on) { r.save = (p1 - r.mine) * q; r.pr = (r.mine * (1 - LD_TAX) - b.p * (1 + loss / 100)) * q; o.their += r.val; o.offer += r.mine * q; o.save += r.save; o.pr += r.pr; o.nOn++; }
      }
      o.rows.push(r);
    });
    o.pct = o.gv > 0 ? o.gap / o.gv : 0; o.give = give; o.loss = loss;
    var rk = function (r) { return r.buy === null ? -2 : r.sus ? -1 : r.bad ? 0 : r.gap + 1; }; o.show = o.rows.map(function (r, i) { return i; }).sort(function (a, b) { return rk(o.rows[b]) - rk(o.rows[a]) || o.rows[b].val - o.rows[a].val; });
    o.best = o.pct * Math.sqrt(Math.min(1, o.gap / 200000)) * (x.k === null ? 0.5 : 1);
    return o;
  }
  function ldLeft(x) { if (!x.end) return null; return (x.end - Date.now()) / 864e5; }
  function ldLeftTxt(x) { var d = ldLeft(x); if (d === null) return 'срок не указан'; var f = new Date(x.end), s = ('0' + f.getDate()).slice(-2) + '.' + ('0' + (f.getMonth() + 1)).slice(-2) + '.' + f.getFullYear(); return 'до ' + s + (d < 0 ? ' · закончился' : d < 45 ? ' · ещё ' + Math.max(1, Math.round(d)) + ' дн.' : ' · ещё ' + Math.round(d / 30.4) + ' мес.'); }
  function ldLive(x) { var d = ldLeft(x); return d === null || d > 20; }
  function ldWait() { return Object.keys(S.win || {}).map(function (k) { return S.win[k]; }).filter(function (r) { return r && r.id && r.title !== undefined && !r.winner; }); }
  function ldCount() { if (!S.win && !S.mk) return 0; return ldAll().filter(function (x) { return ldLive(x) && !ldMy(x) && x.share <= 50; }).length; }
  function ldPp(v) { return fnum(v * 100, 0) + '%'; }
  function ldTelA(t) { return '<a class="ldtel" href="tel:' + esc(String(t).replace(/[^\d+]/g, '')) + '">' + esc(t) + '</a>'; }

  function wView(quiet, onlyBody) {
    var main = $('#fdc-main'); if (!main) return; S.cur = null;
    var all = ldAll(), st = S.ldf === undefined ? '' : S.ldf, kd = S.ldk || 'part', so = S.lds || 'best', gr = S.ldg || '', q = norm(S.wq || ''), wait = ldWait();
    ldRun(); if (S.arch) ldFromArch(); else archLoad();
    var live = all.filter(ldLive), kind = function (x) { return kd === 'all' || (kd === 'part' ? x.share <= 50 : x.share > 50); };
    var base = live.filter(kind).filter(function (x) { return !gr || x.items.some(function (i) { return i.g === gr; }); })
      .filter(function (x) { return !q || norm([ldName(x), x.winner, x.inn, x.cus, x.title, x.id, x.items.map(function (i) { return i.n; }).join(' ')].join(' ')).indexOf(q) >= 0; });
    var cnt = {}; base.forEach(function (x) { var m = ldMy(x); cnt[m] = (cnt[m] || 0) + 1; });
    var body, tiles = '';
    if (!connected()) body = '<div class="woff bad"><i></i>Нет связи с таблицей — нажмите кнопку справа вверху и введите пароль.</div>';
    else if (st === 'wait') {
      var wl = wait.filter(function (r) { return !q || norm(r.title + ' ' + r.customer + ' ' + r.id).indexOf(q) >= 0; }).sort(function (a, b) { return String(b.added).localeCompare(String(a.added)); });
      body = '<p class="mut sm" style="margin:0 0 12px">Закупки с нашими позициями, где победитель ещё не известен. Как только он появится — в файле тендерщика, в ЕИС или вы впишете сами, — контракт перейдёт в список для звонков.</p>' +
        '<div class="wl">' + (wl.length ? wl.slice(0, S.ldLim || 20).map(wCardHtml).join('') : '<div class="empty">Пусто</div>') + '</div>' + (wl.length > (S.ldLim || 20) ? '<div class="ldmore"><button class="btn gh" data-ldmore>Показать ещё (' + (wl.length - (S.ldLim || 20)) + ')</button></div>' : '');
    } else {
      var L = base.filter(function (x) { return ldMy(x) === st; }).map(function (x) { return { x: x, c: ldCalc(x) }; });
      L.sort(function (a, b) {
        var v = so === 'pct' ? b.c.pct - a.c.pct : so === 'gap' ? b.c.gap - a.c.gap : so === 'our' ? b.c.val - a.c.val : so === 'long' ? (b.x.end || 0) - (a.x.end || 0) : so === 'new' ? String(b.x.date).localeCompare(String(a.x.date)) : b.c.best - a.c.best;
        return v || b.c.gap - a.c.gap;
      });
      var tg = L.reduce(function (s, y) { return s + y.c.gap; }, 0), tv = L.reduce(function (s, y) { return s + y.c.val; }, 0), cos = {}, tl = 0; L.forEach(function (y) { cos[y.x.inn || y.x.winner] = 1; }); L.forEach(function (y) { if (ldTel(y.x).length) tl++; });
      tiles = '<div class="mkt"><div><small>Контрактов</small><b>' + L.length + '</b></div><div><small>Компаний</small><b>' + Object.keys(cos).length + '</b></div><div><small>Наши позиции в них</small><b>' + rub(tv) + '</b></div><div><small>Зазор до нашего минимума</small><b>' + rub(tg) + '</b></div></div>';
      var lim = S.ldLim || 20;
      body = (S.ldAdd ? '<p class="mut sm" style="margin:0 0 10px">Добавляю победителей из ваших расчётов: <b data-ldadd>' + Math.min(S.ldAdd.i + 1, S.ldAdd.n) + ' из ' + S.ldAdd.n + '</b></p>' : '') + (S.ldRun ? '<div class="pkcalc"><span>Подбираю закупочные цены: <b data-ldprog>' + S.ldRun.i + ' из ' + S.ldRun.n + '</b></span><i><u data-ldbar style="width:' + Math.round(S.ldRun.i / S.ldRun.n * 100) + '%"></u></i></div>' : '') + tiles +
        '<div class="ldl">' + (L.length ? L.slice(0, lim).map(function (y, i) { return ldCard(y.x, y.c, i); }).join('') : '<div class="empty">' + (!S.win || !S.mk ? (S.mkErr && S.win ? 'Лист «Рынок» не загрузился: ' + esc(S.mkErr) : 'Загружаю…') : q ? 'Ничего не нашлось' : 'Здесь пусто') + '</div>') + '</div>' +
        (L.length > lim ? '<div class="ldmore"><button class="btn gh" data-ldmore>Показать ещё (' + (L.length - lim) + ')</button></div>' : '');
    }
    var chips = '<div class="hst">' + LDS.map(function (m) { return '<button data-ldf="' + esc(m[0]) + '" class="' + (st === m[0] ? 'on' : '') + '">' + m[1] + '<b>' + (cnt[m[0]] || 0) + '</b></button>'; }).join('') + '<button data-ldf="wait" class="' + (st === 'wait' ? 'on' : '') + '">Ждём итоги<b>' + wait.length + '</b></button></div>';
    var nk = { part: 0, only: 0 }; live.forEach(function (x) { nk[x.share <= 50 ? 'part' : 'only']++; });
    var ctl = st === 'wait' ? '' : '<div class="mkbar ldctl"><div class="mkseg">' + [['part', 'Наше — часть контракта', nk.part], ['only', 'В основном наше', nk.only], ['all', 'Все', live.length]].map(function (m) { return '<button data-ldk="' + m[0] + '" class="' + (kd === m[0] ? 'on' : '') + '">' + m[1] + ' <span>' + m[2] + '</span></button>'; }).join('') + '</div>' +
      '<label class="mksort"><small>Товар</small><select class="inp" data-ldg><option value="">Любой</option>' + Object.keys(OUR_G).map(function (g) { return '<option value="' + g + '"' + (gr === g ? ' selected' : '') + '>' + esc(OUR_G[g]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="mksort"><small>Порядок</small><select class="inp" data-lds>' + LD_SORT.map(function (m) { return '<option value="' + m[0] + '"' + (so === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></label></div>';
    var html = chips + ctl + body, pb = $('[data-ldbody]', main), fq = $('[data-wq]', main);
    if (pb && (onlyBody || (fq && document.activeElement === fq))) pb.innerHTML = html;
    else main.innerHTML = '<div class="pg"' + (quiet ? ' style="animation:none"' : '') + '><div class="w"><div class="bar" style="margin-top:28px"><h2>Победители</h2><label class="find">' + IC.find + '<input class="inp" data-wq placeholder="Компания, заказчик, товар, ИНН" value="' + esc(S.wq || '') + '"></label></div>' +
      '<p class="mut sm" style="margin:0 0 14px">Компании, которые выиграли контракты с нашими позициями. Предлагаем им забрать на себя овощи, фрукты, зелень, соленья, сухофрукты и орехи. <button class="lnk" data-ldhelp>Как считается</button></p>' +
      '<div data-ldbody>' + html + '</div><div style="margin-top:22px;text-align:center"><button class="btn gh" data-wre>Обновить</button></div></div></div>';
    ldBind(main); fpWatch(null, '', '', null); stSet(null);
  }
  function ldBind(main) {
    $$('[data-ldf]', main).forEach(function (b) { b.onclick = function () { S.ldf = b.getAttribute('data-ldf'); S.ldLim = 20; wView(true, true); }; });
    $$('[data-ldk]', main).forEach(function (b) { b.onclick = function () { S.ldk = b.getAttribute('data-ldk'); S.ldLim = 20; wView(true, true); }; });
    var g = $('[data-ldg]', main); if (g) g.onchange = function () { S.ldg = g.value; S.ldLim = 20; wView(true, true); };
    var s = $('[data-lds]', main); if (s) s.onchange = function () { S.lds = s.value; S.ldLim = 20; wView(true, true); };
    var m = $('[data-ldmore]', main); if (m) m.onclick = function () { S.ldLim = (S.ldLim || 20) + 20; wView(true, true); };
    var q = $('[data-wq]', main); if (q) q.oninput = function () { S.wq = q.value; S.ldLim = 20; clearTimeout(S.timers.wq); S.timers.wq = setTimeout(function () { if (S.page === 'win') wView(true, true); }, 200); };
    var re = $('[data-wre]', main); if (re) re.onclick = function () { wLoad(true); mkLoad(); };
    var h = $('[data-ldhelp]', main); if (h) h.onclick = ldHelp;
    $$('[data-ld]', main).forEach(function (el) {
      var x = S.ld.by[el.getAttribute('data-ld')]; if (!x) return;
      el.onclick = function (e) { if (e.target.closest('a,button,select')) return; ldOpen(x); };
      el.onkeydown = function (e) { if (e.target === el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ldOpen(x); } };
      var o = $('[data-ldopen]', el); if (o) o.onclick = function () { ldOpen(x); };
      var c = $('[data-ldst]', el); if (c) c.onchange = function () { ldSet(x, { my: c.value }); toast('Отмечено: ' + LDS.filter(function (m) { return m[0] === c.value; })[0][1]); wView(true, true); };
    });
    $$('[data-wcard]', main).forEach(function (el) { wCardBind(el, S.win[el.getAttribute('data-wcard')]); });
  }
  function ldCard(x, c, i) {
    var tel = ldTel(x), my = ldMy(x), top = c.rows.filter(function (r) { return r.buy !== null && !r.sus && !r.bad; }).sort(function (a, b) { return b.gap - a.gap; }).slice(0, 3);
    if (!top.length) top = c.rows.slice().sort(function (a, b) { return b.val - a.val; }).slice(0, 3);
    var lvl = !c.known || c.gap <= 0 ? 'no' : c.pct >= 0.4 ? 'hi' : c.pct >= 0.2 ? 'mid' : 'lo', more = ldAll().filter(function (y) { return y !== x && x.inn && y.inn === x.inn && ldLive(y); }).length;
    return '<article class="ldc" data-ld="' + esc(x.id) + '" tabindex="0" style="animation-delay:' + Math.min(i * 30, 300) + 'ms">' +
      '<div class="ldh"><div class="ldt"><b>' + esc(ldName(x)) + '</b><span>' + esc(mkShort(x.cus)) + '</span></div>' +
      '<div class="ldg ' + lvl + '"><b>' + (c.wait && !c.known ? '…' : lvl === 'no' ? '—' : ldPp(c.pct)) + '</b><small>' + (lvl === 'no' ? (c.wait ? 'считаю' : c.known ? 'зазора нет' : 'нет закупки') : 'зазор') + '</small></div></div>' +
      '<div class="ldm"><div><small>Наши позиции</small><b>' + (x.unit ? '≈ ' : '') + rub(c.val) + '</b></div><div><small>Зазор, ₽</small><b>' + (c.gap > 0 ? (x.unit ? '≈ ' : '') + rub(c.gap) : '—') + '</b></div><div><small>Доля в контракте</small><b>' + fnum(x.share, x.share < 10 ? 1 : 0) + '%</b></div><div><small>Снизились на</small><b>' + (x.k === null ? 'неизвестно' : fnum((1 - x.k) * 100, 1) + '%') + '</b></div></div>' +
      '<div class="ldi">' + top.map(function (r) { return '<div><span>' + esc(r.it.n) + '</span><em>' + fnum(r.p1, r.p1 < 100 ? 1 : 0) + ' ₽' + (r.buy !== null ? ' <i>закупка ' + fnum(r.buy, r.buy < 100 ? 1 : 0) + ' ₽</i>' : '') + '</em></div>'; }).join('') + (x.items.length > 3 ? '<small class="mut">и ещё ' + (x.items.length - 3) + ' ' + plural(x.items.length - 3, 'позиция', 'позиции', 'позиций') + '</small>' : '') + '</div>' +
      '<div class="ldf"><span class="mut sm">' + esc(ldLeftTxt(x)) + (more ? ' · у компании ещё ' + more + ' ' + plural(more, 'контракт', 'контракта', 'контрактов') : '') + '</span></div>' +
      '<div class="lda">' + (tel.length ? '<a class="btn pri" href="tel:' + esc(tel[0].replace(/[^\d+]/g, '')) + '">' + esc(tel[0]) + '</a>' : '<span class="mut sm">телефона нет</span>') + '<button class="btn sec" data-ldopen>Подробнее</button>' +
      '<select class="inp ldst' + (my ? ' on' : '') + '" data-ldst aria-label="Результат звонка">' + LDS.map(function (m) { return '<option value="' + esc(m[0]) + '"' + (my === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></div></article>';
  }
  function ldHelp() {
    sheet('<div class="hd"><div class="tx"><h2>Как считается</h2></div><button class="ib" data-x>' + IC.x + '</button></div><div class="bd ldhp">' +
      '<p><b>Цена у них.</b> Начальная цена заказчика минус снижение победителя. Если контракт опубликован и таблица нашла точную цену — берётся она. Иначе это расчёт: отдельные товары в договоре могли снизить по-разному.</p>' +
      '<p><b>Закупка.</b> Из вашего расчёта, если он был, иначе сайт подбирает сам по вашим ценам и прайсам. Подбор бывает неточным — проверьте главные позиции до звонка, цену можно исправить прямо в таблице.</p>' +
      '<p><b>Наш минимум.</b> Закупка плюс запас на списания (' + LD_LOSS + '%, можно поменять) и налог 8%. Доставка и разгрузка сюда не входят — вы считаете их сами.</p>' +
      '<p><b>Зазор.</b> Сколько остаётся между ценой у них и нашим минимумом. По умолчанию делим пополам: половина — их экономия, половина — наша прибыль.</p>' +
      '<p><b>Самые выгодные</b> — где зазор большой в процентах и при этом сумма заметная. Товары с подозрительно дешёвой закупкой в зазор не входят.</p>' +
      '<p><b>Знак ≈.</b> В закупке нет количества, оно прикинуто: деньги контракта поделены между позициями поровну.</p></div>');
  }
  /* ── окно контракта: цены, разговор, письмо */
  function ldOpen(x, tab) {
    var c0 = ldCo(x), tel = ldTel(x), mail = ldMail(x), more = ldAll().filter(function (y) { return y !== x && x.inn && y.inn === x.inn && ldLive(y); });
    var s = sheet('<div class="hd"><div class="tx"><h2>' + esc(ldName(x)) + '</h2><div class="mut sm" style="margin-top:4px">' + esc([c0 && c0.dir, x.inn ? 'ИНН ' + x.inn : '', c0 && c0.city, c0 && c0.rev ? 'выручка ' + c0.rev : ''].filter(Boolean).join(' · ')) + '</div></div><button class="ib" data-x aria-label="Закрыть">' + IC.x + '</button></div>' +
      '<div class="bd"><div class="ldcon">' + (tel.length ? tel.slice(0, 8).map(ldTelA).join('') : '<span class="mut sm">Телефона нет</span>') + mail.slice(0, 4).map(function (m) { return '<a class="ldtel" href="mailto:' + esc(m) + '">' + esc(m) + '</a>'; }).join('') +
      (x.inn ? '<a class="ldtel" href="' + esc((c0 && c0.rp) || 'https://www.rusprofile.ru/search?query=' + x.inn) + '" target="_blank" rel="noopener">Руспрофайл ↗</a>' : '') + (x.w ? '<button class="ldtel" data-lded>' + (tel.length ? 'Изменить контакты' : 'Вписать телефон') + '</button>' : '') + '</div>' +
      '<div class="wmy" style="margin-top:12px">' + LDS.map(function (m) { return '<button data-ldmy="' + esc(m[0]) + '" class="' + (ldMy(x) === m[0] ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<textarea class="inp nt ldnt" data-ldnote rows="1" placeholder="С кем говорили, что ответили, когда перезвонить">' + esc(ldNote(x)) + '</textarea>' +
      '<div class="ldsum" data-ldsum></div>' +
      '<div class="mkseg ldtabs">' + [['p', 'Цены'], ['g', 'Товары'], ['i', 'Контракт'], ['s', 'Разговор'], ['l', 'Письмо']].map(function (m) { return '<button data-ldtab="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div><div data-ldpane></div></div>' +
      '<div class="ft"><button class="btn gh" data-x>Закрыть</button><span style="flex:1"></span><button class="btn pri" data-ldcopy>' + IC.cp + 'Скопировать письмо</button></div>', function () { if (S.page === 'win') wView(true, true); });
    $('.sh', s.el).classList.add('wide');
    var cur = tab || 'p', letter = null, pane = $('[data-ldpane]', s.el), cfg = ldCfg();
    var sum = function () {
      var c = ldCalc(x), a = x.unit ? '≈ ' : '';
      $('[data-ldsum]', s.el).innerHTML = '<div><small>У них по договору</small><b>' + a + rub(c.their) + '</b></div><div><small>Наше предложение</small><b>' + a + rub(c.offer) + '</b></div><div class="g"><small>Им экономия</small><b>' + a + rub(c.save) + (c.their ? ' <i>' + ldPp(c.save / c.their) + '</i>' : '') + '</b></div><div class="g' + (c.pr < 0 ? ' neg' : '') + '"><small>Нам прибыль</small><b>' + a + rub(c.pr) + '</b></div>';
      return c;
    };
    var P = ldP(x), changed = function () { letter = null; ldSaveP(x); };
    var prices = function () {
      var c = ldCalc(x);
      pane.innerHTML = '<div class="ldset"><label class="wide"><small>Как делим зазор: им <b data-gv>' + c.give + '%</b>, нам <b data-gn>' + (100 - c.give) + '%</b></small><input type="range" min="0" max="100" step="5" value="' + c.give + '" data-give></label>' +
        '<label><small>Запас на списания, %</small><input class="inp" inputmode="decimal" data-loss value="' + fnum(c.loss, 1) + '"></label></div>' +
        (x.k === null ? '<div class="note"><span>Снижение победителя неизвестно, поэтому «у них» — начальная цена заказчика. Реальная цена в договоре, скорее всего, ниже.</span></div>' : '') +
        (x.unit ? '<div class="note info"><span>В закупке нет количества. Суммы и килограммы примерные, точные — только цены за единицу.</span></div>' : '') +
        '<div class="ldp"><div class="ldr ldrh"><span></span><span>Товар</span><span>Начальная</span><span>У них</span><span>Закупка</span><span>Предложить</span><span>Им</span><span>Нам</span></div>' + c.show.map(function (i) { return ldRow(x, c.rows[i], i); }).join('') + '</div>' +
        '<p class="mut sm">«У них» — ' + (x.items.some(function (i) { return i.exact; }) ? 'точная цена из контракта, где она найдена, иначе ' : '') + 'начальная цена минус снижение победителя. Доставка и разгрузка в прибыль не заложены.' + (P.mine || P.off || P.buy ? ' <button class="lnk" data-ldreset>Сбросить мои правки</button>' : '') + '</p>';
      var g = $('[data-give]', pane), refresh = function () { var cc = sum(); $$('[data-ldrow]', pane).forEach(function (el) { ldRowUpd(el, cc.rows[Number(el.getAttribute('data-ldrow'))]); }); };
      g.oninput = function () { P.give = Number(g.value); delete P.mine; $('[data-gv]', pane).textContent = P.give + '%'; $('[data-gn]', pane).textContent = (100 - P.give) + '%'; changed(); refresh(); };
      var lo = $('[data-loss]', pane); lo.oninput = function () { var v = num(lo.value); if (v === null || v < 0 || v > 50) return; P.loss = v; changed(); refresh(); };
      var rs = $('[data-ldreset]', pane); if (rs) rs.onclick = function () { Object.keys(P).forEach(function (k) { delete P[k]; }); changed(); prices(); };
      $$('[data-ldrow]', pane).forEach(function (el) {
        var r = c.rows[Number(el.getAttribute('data-ldrow'))], n = r.it.n;
        var on = $('[data-on]', el); on.onchange = function () { P.off = P.off || {}; if (on.checked) { delete P.off[n]; var now = ldCalc(x).rows[Number(el.getAttribute('data-ldrow'))]; if (now.buy === null) { on.checked = false; toast('Сначала впишите закупочную цену'); return; } if (!now.on) { P.mine = P.mine || {}; P.mine[n] = Math.ceil(now.floor * 100) / 100; if (now.sus) { P.buy = P.buy || {}; P.buy[n] = now.buy; } } } else P.off[n] = 1; changed(); refresh(); };
        var mi = $('[data-mine]', el); mi.oninput = function () { var v = num(mi.value); P.mine = P.mine || {}; if (v === null || v <= 0) delete P.mine[n]; else { P.mine[n] = v; if (P.off) delete P.off[n]; } changed(); refresh(); };
        var bi = $('[data-buy]', el); bi.oninput = function () { var v = num(bi.value); P.buy = P.buy || {}; if (v === null || v <= 0) delete P.buy[n]; else P.buy[n] = v; if (P.mine) delete P.mine[n]; changed(); refresh(); };
      });
    };
    var show = function () {
      $$('[data-ldtab]', s.el).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ldtab') === cur); });
      sum();
      if (cur === 'p') prices();
      else if (cur === 's') pane.innerHTML = ldScript(x, ldCalc(x));
      else if (cur === 'i' || cur === 'g') {
        var tab0 = cur; pane.innerHTML = '<div class="empty"><span class="ld"></span> Открываю контракт…</div>';
        ldFull(x).then(function (F) { if (cur !== tab0 || !document.body.contains(pane)) return; if (tab0 === 'g') ldGoods(x, F, pane); else { ldInfoFull(x, F, more, pane, s.el); bind(); } });
      } else {
        if (letter === null) letter = ldLetter(x, ldCalc(x), cfg);
        pane.innerHTML = '<div class="kpg"><label><small>Цена фиксирована, дней</small><input class="inp" data-lk="fix" inputmode="numeric" value="' + cfg.fix + '"></label><label><small>Отсрочка, не позже, дней</small><input class="inp" data-lk="pay2" inputmode="numeric" value="' + cfg.pay2 + '"></label></div>' +
          '<small class="mut">Письмо</small><textarea class="inp" data-letter style="min-height:340px">' + esc(letter) + '</textarea><small class="mut" style="display:block;margin-top:12px">Подпись (запомнится)</small><textarea class="inp" data-lk="sign" style="min-height:100px">' + esc(cfg.sign) + '</textarea>' +
          (mail.length ? '<div style="margin-top:12px"><button class="btn sec" data-ldmail>Открыть в почте: ' + esc(mail[0]) + '</button></div>' : '');
        var L = $('[data-letter]', pane); L.oninput = function () { letter = L.value; };
        $$('[data-lk]', pane).forEach(function (i) { i.oninput = function () { var k = i.getAttribute('data-lk'); if (k === 'sign') cfg.sign = i.value; else { var v = num(i.value); if (!(v > 0)) return; cfg[k] = Math.round(v); } ldCfgSave(cfg); letter = ldLetter(x, ldCalc(x), cfg); L.value = letter; }; });
        var mb = $('[data-ldmail]', pane); if (mb) mb.onclick = function () { var t = letter.split('\n'), sub = t[0].replace(/^Тема:\s*/, ''), body = t.slice(2).join('\n'); copyText(body, 'Текст скопирован — если почта обрежет письмо, вставьте его целиком'); location.href = 'mailto:' + encodeURIComponent(mail[0]) + '?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(body.slice(0, 1800)); };
      }
      bind();
    };
    var bind = function () {
      $$('[data-ldgo]', pane).forEach(function (b) { b.onclick = function () { var y = S.ld.by[b.getAttribute('data-ldgo')]; if (y) { s.close(); setTimeout(function () { ldOpen(y); }, 230); } }; });
      $$('[data-ldcalc]', pane).forEach(function (b) { b.onclick = function () { s.close(); go(x.id); }; });
      var cs = $('[data-ldscopy]', pane); if (cs) cs.onclick = function () { copyText($('[data-ldstext]', pane).innerText, 'Текст разговора скопирован'); };
    };
    $$('[data-ldtab]', s.el).forEach(function (b) { b.onclick = function () { cur = b.getAttribute('data-ldtab'); show(); }; });
    $$('[data-ldmy]', s.el).forEach(function (b) { b.onclick = function () { $$('[data-ldmy]', s.el).forEach(function (z) { z.classList.toggle('on', z === b); }); ldSet(x, { my: b.getAttribute('data-ldmy') }); }; });
    var nt = $('[data-ldnote]', s.el), fit = function () { nt.style.height = '44px'; nt.style.height = Math.min(200, nt.scrollHeight + 2) + 'px'; }, tm; nt.oninput = function () { fit(); clearTimeout(tm); tm = setTimeout(function () { ldSet(x, { note: nt.value.slice(0, 2000) }); }, 1000); }; setTimeout(fit, 30);
    nt.onblur = function () { if (nt.value !== ldNote(x)) { clearTimeout(tm); ldSet(x, { note: nt.value.slice(0, 2000) }); } };
    var ed = $('[data-lded]', s.el); if (ed) ed.onclick = function () { s.close(); setTimeout(function () { wEditDlg(x.w); }, 230); };
    $('[data-ldcopy]', s.el).onclick = function () { if (letter === null) letter = ldLetter(x, ldCalc(x), cfg); copyText(letter, 'Письмо скопировано'); };
    show();
  }
  function ldRow(x, r, i) {
    var it = r.it, mv = r.mine === null || r.mine === undefined ? '' : fnum(r.mine, 2);
    return '<div class="ldr' + (r.on ? '' : ' off') + '" data-ldrow="' + i + '"><label class="ldck"><input type="checkbox" data-on' + (r.on ? ' checked' : '') + ' aria-label="Предлагать ' + esc(it.n) + '"></label>' +
      '<span class="nm"><b>' + esc(it.n) + '</b>' + (r.q ? '<small>' + (r.est ? '≈ ' + fnum(r.q, 0) : qty(r.q)) + ' ' + esc(it.u || 'ед.') + '</small>' : '') + '<small data-why>' + ldWhy(r) + '</small></span>' +
      '<span class="c p0">' + fnum(it.p0, 2) + '</span><span class="c p1"><u>У них</u><b>' + fnum(r.p1, 2) + '</b></span>' +
      '<label class="c ldbu"><u>Закупка</u><input class="inp" inputmode="decimal" data-buy placeholder="нет" value="' + (r.buy === null ? '' : fnum(r.buy, 2)) + '"></label>' +
      '<label class="c ldmi"><u>Предложить</u><input class="inp" inputmode="decimal" data-mine placeholder="—" value="' + mv + '"></label>' +
      '<span class="c sv"><u>Им экономия</u><em data-sv class="' + (r.on && r.save < 0 ? 'neg' : '') + '">' + (r.on ? rub(r.save) : '—') + '</em></span><span class="c pr"><u>Нам прибыль</u><em data-pr class="' + (r.on && r.pr < 0 ? 'neg' : '') + '">' + (r.on ? rub(r.pr) : '—') + '</em></span></div>';
  }
  function ldWhy(r) { return r.buy === null ? (r.wait ? 'подбираю закупку…' : 'нет закупочной цены — впишите') : r.sus ? '<i class="ldwr">закупка подозрительно низкая, проверьте: ' + esc(r.src) + '</i>' : r.bad && !r.on ? '<i class="ldwr">у них дешевле нашего минимума ' + fnum(r.floor, 2) + ' ₽</i>' : 'закупка: ' + esc(r.src || 'сайт'); }
  function ldRowUpd(el, r) {
    el.classList.toggle('off', !r.on); $('[data-on]', el).checked = r.on; $('[data-why]', el).innerHTML = ldWhy(r);
    var m = $('[data-mine]', el); if (document.activeElement !== m) m.value = r.mine === null || r.mine === undefined ? '' : fnum(r.mine, 2);
    var b = $('[data-buy]', el); if (document.activeElement !== b) b.value = r.buy === null ? '' : fnum(r.buy, 2);
    var sv = $('[data-sv]', el), pr = $('[data-pr]', el); sv.textContent = r.on ? rub(r.save) : '—'; pr.textContent = r.on ? rub(r.pr) : '—'; sv.className = r.on && r.save < 0 ? 'neg' : ''; pr.className = r.on && r.pr < 0 ? 'neg' : '';
  }
  function ldCfg() { var c = kpCfg(); c.pay2 = c.pay2 || LD_PAY; return c; }
  function ldCfgSave(c) { ls(KPK, JSON.stringify(c)); }
  function ldGl(rows) { var g = {}; rows.forEach(function (r) { g[r.it.g] = 1; }); var l = Object.keys(OUR_G).filter(function (k) { return g[k]; }).map(function (k) { return OUR_G[k]; }); return l.length > 1 ? l.slice(0, -1).join(', ') + ' и ' + l[l.length - 1] : l[0] || 'овощи и фрукты'; }
  function ldPerson(x) {
    var c = ldCo(x), w = String((c && c.dir) || (/^ИП\s/i.test(ldName(x)) ? ldName(x).replace(/^ИП\s+/i, '') : '')).trim().split(/\s+/); if (w.length < 3) return '';
    var t = w.slice(-3); return /(вич|вна|ична|оглы|кызы)$/i.test(t[2]) ? t[1] + ' ' + t[2] : '';
  }
  function ldPayTxt(x) { return x.pay ? x.pay : 'обычно 7 рабочих дней после приёмки, точный срок — в договоре'; }
  function ldScript(x, c) {
    var on = c.rows.filter(function (r) { return r.on; }), R = on.length ? on : c.rows, top = R.slice().sort(function (a, b) { return b.val - a.val; }).slice(0, 3), who = ldPerson(x), p = function (t) { return '<p>' + t + '</p>'; };
    var ex = on.slice().sort(function (a, b) { return (b.save || 0) - (a.save || 0); }).slice(0, 3);
    return '<div class="ldsc"><div data-ldstext>' +
      '<h4>Начало</h4>' + p('Здравствуйте' + (who ? ', ' + esc(who) : '') + '! Меня зовут Даниил, компания «Фруктовый Дом». Вы выиграли контракт с заказчиком ' + esc(mkShort(x.cus)) + '. Там есть ' + esc(ldGl(R)) + ': ' + top.map(function (r) { return esc(r.it.n.split(/,|\(/)[0].trim().toLowerCase()); }).join(', ') + '. Кто у вас занимается закупкой по этому контракту?') +
      '<h4>Предложение</h4>' + p('Мы готовы полностью забрать эти позиции на себя. Сами закупаем, привозим прямо заказчику и разгружаем. Если что-то не приняли или испортилось — меняем за свой счёт. Вам не нужно держать под это склад, машину и людей.') +
      p('Платите нам после того, как заплатит заказчик, но не позже ' + ldCfg().pay2 + ' дней.') +
      (c.save > 0 ? '<h4>Цифры</h4>' + p('По вашим ценам в договоре это ' + (x.unit ? 'примерно ' : '') + rub(c.their) + '. Мы предлагаем ' + rub(c.offer) + ', у вас остаётся ' + rub(c.save) + ' просто за то, что контракт выполняем мы.') +
        '<ul>' + ex.map(function (r) { return '<li>' + esc(r.it.n) + ': у вас ' + fnum(r.p1, 2) + ' ₽, наша цена ' + fnum(r.mine, 2) + ' ₽</li>'; }).join('') + '</ul>' : '') +
      '<h4>Что спросить</h4><ul><li>Кто сейчас возит эти позиции и что не устраивает?</li><li>Как часто заявки и в какие часы принимает заказчик?</li><li>Через сколько дней заказчик реально платит?</li><li>Куда прислать цены и договор?</li></ul>' +
      '<h4>Если возражают</h4><ul><li><b>«Уже есть поставщик».</b> Возьмите нас вторым: если он сорвёт заявку, мы закроем её на следующий день.</li><li><b>«Возим сами».</b> Посчитайте машину, грузчика и списания. Мы берём это на себя, а разница в цене остаётся у вас.</li><li><b>«Пришлите на почту».</b> Отправлю сейчас. Когда удобно созвониться по цифрам — завтра до обеда или после?</li></ul></div>' +
      '<button class="btn sec" data-ldscopy>' + IC.cp + 'Скопировать</button></div>';
  }
  function ldLetter(x, c, cfg) {
    var on = c.rows.filter(function (r) { return r.on; }), L = [], gl = ldGl(on.length ? on : c.rows), who = ldPerson(x), n = function (v) { return fnum(v, 2); }, days = function (d) { return d + ' ' + plural(d, 'день', 'дня', 'дней'); };
    L.push('Тема: ' + gl.charAt(0).toUpperCase() + gl.slice(1) + ' по вашему контракту: ' + mkShort(x.cus)); L.push('');
    L.push('Здравствуйте' + (who ? ', ' + who : '') + '!'); L.push('');
    L.push('Вы выиграли закупку' + (/^\d+$/.test(x.id) ? ' № ' + x.id : '') + ' (заказчик: ' + x.cus + '). В ней есть ' + gl + '. Мы, «Фруктовый Дом» (frudom.ru), готовы полностью взять поставку этих позиций на себя.'); L.push('');
    if (on.length) {
      L.push('Наши цены' + (x.k === null ? '' : ' и ваши по итогам торгов') + ':'); L.push('');
      on.forEach(function (r, i) { L.push((i + 1) + '. ' + r.it.n + (r.est || !r.q ? '' : ', ' + qty(r.q) + ' ' + r.it.u) + ': ' + n(r.mine) + ' ₽' + (r.it.u ? ' за ' + r.it.u : '') + (x.k === null ? '' : ' (у вас ' + n(r.p1) + ' ₽)')); }); L.push('');
      if (x.k !== null && !x.unit && c.save > 0) { L.push('Итого ' + rub(c.offer) + ' вместо ' + rub(c.their) + '. Ваша экономия: ' + rub(c.save) + '.'); L.push(''); }
      if (x.k !== null && x.unit && c.save > 0) { L.push('В среднем это на ' + ldPp(c.save / c.their) + ' ниже ваших цен.'); L.push(''); }
    }
    L.push('Что берём на себя:');
    L.push('• закупку и подбор товара по техзаданию контракта;');
    L.push('• доставку прямо заказчику и разгрузку;');
    L.push('• замену за наш счёт, если товар не приняли или он испортился при поставке;');
    L.push('• наши документы на каждую поставку.'); L.push('');
    L.push('Оплата: после того, как вам заплатит заказчик, но не позже ' + days(cfg.pay2) + ' со дня поставки.');
    L.push('Цены фиксируем на ' + days(cfg.fix) + ', дальше согласуем заранее.');
    if (x.smp) L.push('Мы малый бизнес: договор с нами можно засчитать в привлечение субподрядчиков из СМП, если это требует контракт.');
    L.push(''); L.push('Удобно созвониться и обсудить? Пришлю договор и начнём с одной пробной заявки.'); L.push(''); L.push(cfg.sign || '');
    return L.join('\n');
  }
  /* ── весь контракт (VER 75): полный список товаров, адреса, условия. Источник — наш расчёт (на сайте или в архиве),
   * для контрактов из «Рынка» — позиции Контура, иначе то, что лежит в листе «Победители». */
  var LD_BID = /подач|подать|заявки до|заявок до|заявки\b.*\d|обеспечение (заявк|участ)|обеспечения|итог|рассмотр|оценк|оценива|критери|образц|допуск|опыт|торги|торгов|аукцион|вопрос|разъясн|участ|площадк|доп\. ?треб|дополнительн\S* треб|доля наш|выбира|нмц|максим|начальн|решени|прочит|прочт|файл|документы (закуп|проч)|снижени|демпинг|сумма цен|как заполн|сверк/i;
  function ldBid(t) { return LD_BID.test(String(t || '')); }
  function ldPlaces(s) {
    var clip = String(s || '').length >= 250; /* Контур отдаёт первые 250 знаков — последний адрес бывает обрезан */
    s = String(s || '').replace(/\s*Начальная цена[\s\S]*$/i, '').replace(/Адрес поставки из документов[\s\S]*$/i, function (m, i) { return i > 25 && /\d/.test(s.slice(0, i)) ? '' : m; }).replace(/Субъект РФ [^,]*федеральный округ,\s*|Адрес поставки из документов|В соответствии с (условиями )?(Технического задания и )?(проект\S* договора)( и [^,.]*)?/gi, ' ').replace(/([а-яё])\s+Адрес\s+(?=[А-ЯЁ\d])/g, '$1, ').replace(/Центральный Федеральный Округ/gi, ' ').replace(/\s+/g, ' ').replace(/(,\s*){2,}/g, ', ').trim();
    var seen = {}, l = s.split(/\s+(?=обл\. [А-ЯЁ]|г\. Москва, )/).map(function (v) { return v.replace(/^[\s,;]+|[\s,;]+$/g, ''); }).filter(function (v) { var k = norm(v); if (v.length < 6 || seen[k] || /^\d+\.\d+\./.test(v)) return false; seen[k] = 1; return true; });
    if (clip && l.length > 1) l.pop();
    var full = l.filter(function (v) { return /\d/.test(v.replace(/\d{6}|приложени\S*\s*№?\s*\d+/gi, '')); });
    return full.length ? full : l.filter(function (v) { return !/в соответствии/i.test(v); });
  }
  function ldFull(x) {
    S.ldFl = S.ldFl || {}; if (S.ldFl[x.id] && !S.db[x.id]) return S.ldFl[x.id];
    var from = function (d) {
      /* одно и то же дробное количество у многих товаров — прикидка из расчёта, заказчик его не указывал */
      var qn = {}; (d.items || []).forEach(function (i) { var q = num(i.quantity); if (q > 0 && q % 1) qn[q] = (qn[q] || 0) + 1; });
      var I = d.info || {};
      return { src: 'calc', info: I, title: d.title || x.title, pts: (I.points || []).filter(function (p) { return p && (p.address || p.lat); }), items: (d.items || []).map(function (i) { var q = num(i.quantity); return { n: i.name, u: ldFixU(i.unit), q: i.qe || qn[q] >= 2 ? null : q, p: num(i.unit_price), spec: i.spec || i.note || '' }; }) };
    };
    var T = (S.mk && S.mk.t && S.mk.t[x.id]) || null, pts = function (l) { return l.map(function (a) { return { address: a }; }); };
    var rest = function () {
      if (T && (T.items || []).length) return { src: 'mk', info: { facts: [{ k: 'Опубликована', v: T.pub }, { k: 'Итоги', v: T.res }, { k: 'Контракт подписан', v: T.cdate }, { k: 'Закон', v: T.law ? T.law + '-ФЗ' : '' }].filter(function (f) { return f.v; }) }, title: x.title, pts: pts(x.addr), items: T.items.map(function (i) { var q = num(i[1]), p = num(i[3]); return { n: i[0], u: ldFixU(i[2]), q: q > 0 ? q : null, p: p > 0 ? p : q > 0 && num(i[4]) ? num(i[4]) / q : num(i[4]), s: q > 0 ? num(i[4]) : null, spec: '' }; }) };
      var s = (x.w && x.w.sum) || {};
      return { src: 'part', info: { facts: s.facts || [] }, title: x.title, pts: pts(x.addr), items: (s.items || []).map(function (i) { return { n: i.name, u: ldFixU(i.unit), q: num(i.qty), p: num(i.price), spec: i.spec || '' }; }).concat((s.other || []).map(function (i) { return { n: i.name, u: '', q: null, p: null, s: num(i.sum), spec: '' }; })) };
    };
    if (S.db[x.id] && (S.db[x.id].items || []).length) return Promise.resolve(from(S.db[x.id]));
    if (!x.w && !(S.arch && S.arch[x.id])) return (S.ldFl[x.id] = Promise.resolve(rest()));
    return (S.ldFl[x.id] = api('aget', { id: x.id }).then(function (r) { var raw = JSON.parse(r.data), d = raw.cut !== undefined && Array.isArray(raw.items) ? raw : normalize(raw); if (!d.items.length) throw new Error('пусто'); return from(d); }).catch(function () { delete S.ldFl[x.id]; return rest(); }));
  }
  function ldGoods(x, F, pane) {
    var k = x.k, ex = {}; x.items.forEach(function (i) { if (i.exact) ex[i.n] = i.exact; });
    var L = F.items.map(function (i, j) {
      var p1 = ex[i.n] || (i.p && k !== null ? i.p * k : null), s0 = i.s || (i.q && i.p ? i.q * i.p : null);
      return { i: j + 1, n: String(i.n || ''), u: i.u, q: i.q, p: i.p, p1: p1, s: s0 === null ? null : ex[i.n] && i.q ? ex[i.n] * i.q : k !== null ? s0 * k : s0, spec: String(i.spec || '').trim(), our: !!ourGrp(i.n) && ldOur(i.n), cat: mkCat(i.n) };
    });
    var noQ = !L.some(function (r) { return r.q; }), our = L.filter(function (r) { return r.our; }).length, cm = {}, f = 'all', q = '';
    L.forEach(function (r) { if (!r.our) { var c = cm[r.cat] = cm[r.cat] || { n: 0, s: 0 }; c.n++; c.s += r.s || 0; } });
    var cats = Object.keys(cm).sort(function (a, b) { return cm[b].s - cm[a].s || cm[b].n - cm[a].n; });
    var tabs = [['all', 'Все', L.length]].concat(our ? [['our', 'Наши', our]] : []).concat(cats.length > 1 || our ? cats.map(function (c) { return [c, (MKC[c] || { n: 'Прочее' }).n, cm[c].n]; }) : []);
    pane.innerHTML = (F.src === 'part' ? '<div class="note"><span>Полного списка этой закупки на сайте нет: показаны наши позиции и самые крупные из остальных. Весь список — по ссылке на ЕИС во вкладке «Контракт».</span></div>' : '') +
      (k === null ? '<div class="note"><span>Снижение победителя неизвестно, поэтому показаны только начальные цены заказчика.</span></div>' : '') +
      (noQ ? '<div class="note info"><span>Заказчик не указал количество: контракт заключают по ценам за единицу.</span></div>' : '') +
      '<div class="ldgt"><input class="inp" data-gq type="search" placeholder="Найти товар" aria-label="Найти товар"><button class="btn sec" data-gc>' + IC.cp + 'Скопировать список</button></div>' +
      '<div class="wmy ldgf">' + tabs.map(function (t) { return '<button data-gf="' + t[0] + '" class="' + (t[0] === f ? 'on' : '') + '">' + esc(t[1]) + ' ' + t[2] + '</button>'; }).join('') + '</div><div data-gl></div>';
    var vis = function () { var w = norm(q).split(' ').filter(Boolean); return L.filter(function (r) { return (f === 'all' || (f === 'our' ? r.our : !r.our && r.cat === f)) && w.every(function (z) { return norm(r.n).indexOf(z) >= 0; }); }); };
    var draw = function () {
      var l = vis(), sum = l.reduce(function (a, r) { return a + (r.s || 0); }, 0);
      $('[data-gl]', pane).innerHTML = !l.length ? '<div class="empty">Ничего не нашлось</div>' : '<div class="ldg2' + (noQ ? ' nq' : '') + '"><div class="ldgr ldgh"><span>№</span><span>Товар</span><span>Количество</span><span>Начальная</span><span>У них</span><span>Сумма</span></div>' + l.map(function (r) {
        return '<div class="ldgr' + (r.our ? ' our' : '') + '"><span class="i">' + r.i + '</span><div class="nm"><b>' + esc(r.n) + '</b>' + (r.our ? '<i class="ldgo">наше</i>' : '') + (r.spec ? '<details><summary>Требования заказчика</summary><div>' + esc(r.spec) + '</div></details>' : '') + '</div>' +
          '<span class="c q"><u>Количество</u>' + (r.q ? qty(r.q) + ' ' + esc(r.u || '') : r.u ? 'за ' + esc(r.u) : '—') + '</span><span class="c p0"><u>Начальная</u>' + (r.p ? fnum(r.p, 2) : '—') + '</span><span class="c"><u>У них</u><b>' + (r.p1 ? fnum(r.p1, 2) : '—') + '</b></span><span class="c s"><u>Сумма</u>' + (r.s ? rub(r.s) : '—') + '</span></div>';
      }).join('') + '</div>' + (sum ? '<div class="ldgs"><span>' + l.length + ' ' + plural(l.length, 'позиция', 'позиции', 'позиций') + '</span><b>' + rub(sum) + '</b></div>' : '');
    };
    $('[data-gq]', pane).oninput = function () { q = this.value; draw(); };
    $$('[data-gf]', pane).forEach(function (b) { b.onclick = function () { f = b.getAttribute('data-gf'); $$('[data-gf]', pane).forEach(function (z) { z.classList.toggle('on', z === b); }); draw(); }; });
    $('[data-gc]', pane).onclick = function () {
      var v = function (n) { return n ? fnum(n, 2).replace(/\s/g, '') : ''; };
      copyText(['№\tТовар\tКоличество\tЕд.\tНачальная цена\tЦена у них\tСумма'].concat(vis().map(function (r) { return [r.i, r.n.replace(/\s+/g, ' '), r.q ? String(r.q).replace('.', ',') : '', r.u || '', v(r.p), v(r.p1), v(r.s)].join('\t'); })).join('\n'), 'Список скопирован — вставьте в таблицу');
    };
    draw();
  }
  function ldInfoFull(x, F, more, pane, root) {
    var I = F.info || {}, pts = F.pts, facts = (I.facts || []).filter(function (f) { return f && f.k && f.v; }), fact = function (k, v) { return '<div class="fact"><small>' + esc(k) + '</small><span>' + esc(v) + '</span></div>'; };
    var has = function (re) { return facts.some(function (f) { return re.test(f.k); }); };
    var won = x.nmck && x.k !== null && !x.unit ? rub(x.nmck * x.k) : '';
    var base = [['Заказчик', x.cus], ['Что закупали', F.title], ['Номер закупки', x.id], ['Способ', x.how], ['Начальная цена', x.nmck ? rub(x.nmck) : ''], ['Снижение победителя', x.k === null ? 'неизвестно' : fnum((1 - x.k) * 100, 1) + '%'], ['Цена победителя', won ? '≈ ' + won : ''], ['Срок контракта', I.term || ldLeftTxt(x)], ['Заказчик платит', has(/^оплата|приёмка и оплата/i) ? '' : ldPayTxt(x)], ['Наши позиции', x.items.length + ' из ' + F.items.length + ' · ' + fnum(x.share, 1) + '% контракта'], ['Остальное в контракте', x.cats.map(function (c) { return c.n + ' ' + ldPp(c.p * (1 - Math.min(100, x.share) / 100)); }).join(', ')]].filter(function (y) { return y[1]; });
    var dup = /^(заказчик|способ|нмцк|нмцд|срок контракта|адрес|адреса|место поставки)$/i, mk = F.src === 'mk';
    var good = facts.filter(function (f) { return !dup.test(f.k) && (mk || !ldBid(f.k)); }), bid = facts.filter(function (f) { return !dup.test(f.k) && !mk && ldBid(f.k); });
    var secs = (I.sections || []).filter(function (s) { return s && s.items && s.items.length; }), sec = function (s) { return '<div class="sec"><div class="h3">' + esc(s.title) + '</div><ul>' + s.items.map(function (v) { return '<li>' + esc(v) + '</li>'; }).join('') + '</ul></div>'; };
    var isB = function (s) { return ldBid(s.title) || /заявк/i.test(s.title); }, con = /контакт/i;
    var flags = (I.flags || []).filter(function (f) { return f && f.title; }), fb = function (f) { return ldBid(f.title) || /заявк|обеспечен/i.test(f.title); }, flag = function (f) { return '<div class="flag ' + esc(f.level || 'yellow') + '"><i></i><b>' + esc(f.title) + '</b>' + (f.why ? '<div>' + esc(f.why) + '</div>' : '') + '</div>'; };
    var fl = flags.filter(function (f) { return !fb(f); }), flb = flags.filter(fb), sb = secs.filter(isB);
    pane.innerHTML = (F.src === 'calc' ? '' : '<div class="note info"><span>' + (mk ? 'Эту закупку мы не разбирали. Здесь данные с площадки, а условия поставки и контакты — в документах по ссылке внизу.' : 'Полный разбор этой закупки не открылся, показано то, что сохранено в списке. Остальное — в документах по ссылке внизу.') + '</span></div>') +
      (I.summary ? '<div class="sum" style="font-size:16px;margin:4px 0 16px">' + esc(I.summary) + '</div>' : '') +
      '<div class="facts">' + base.map(function (y) { return fact(y[0], y[1]); }).join('') + '</div>' +
      (pts.length ? '<div class="h3">Куда возить · ' + pts.length + ' ' + plural(pts.length, 'адрес', 'адреса', 'адресов') + '</div><div class="map" data-map><div class="ms"><span><span class="ld"></span> Загружаю карту…</span></div></div><div class="pts">' + pts.map(function (p, j) { return '<div class="pt" data-pt="' + j + '" role="button" tabindex="0"><span class="no">' + (j + 1) + '</span><b>' + esc(p.name || p.address || 'Адрес ' + (j + 1)) + '</b>' + (p.name || p.note ? '<small>' + esc([p.name ? p.address : '', p.note].filter(Boolean).join(' · ')) + '</small>' : '') + '<a href="' + esc(yMap({ address: p.address, lat: p.lat, lng: p.lng })) + '" target="_blank" rel="noopener">Яндекс Карты ↗</a></div>'; }).join('') + '</div>' +
        (mk && x.clip ? '<p class="mut sm" style="margin:10px 0 0">Адресов может быть больше: площадка отдала список не целиком. Полный — в документах.</p>' : '') + '<p style="margin:10px 0 0"><button class="lnk sm" data-ldadr>Скопировать адреса</button></p>' : '') +
      secs.filter(function (s) { return con.test(s.title) && !isB(s); }).map(sec).join('') +
      (good.length ? '<div class="h3">Условия</div><div class="facts">' + good.map(function (f) { return fact(f.k, f.v); }).join('') + '</div>' : '') +
      secs.filter(function (s) { return !con.test(s.title) && !isB(s); }).map(sec).join('') +
      (fl.length ? '<div class="h3">На что обратить внимание</div>' + fl.map(flag).join('') : '') +
      (bid.length || flb.length || sb.length ? '<details class="ldbid"><summary>Как проходили торги</summary>' + (bid.length ? '<div class="facts">' + bid.map(function (f) { return fact(f.k, f.v); }).join('') + '</div>' : '') + (flb.length ? '<div style="margin-top:10px">' + flb.map(flag).join('') + '</div>' : '') + sb.map(sec).join('') + '</details>' : '') +
      (more.length ? '<div class="h3">Другие контракты этой компании · ' + more.length + '</div><div class="ldmr">' + more.map(function (y) { var c = ldCalc(y); return '<button data-ldgo="' + esc(y.id) + '"><b>' + esc(mkShort(y.cus)) + '</b><span>' + rub(c.val) + ' наших' + (c.gap > 0 ? ' · зазор ' + ldPp(c.pct) : '') + ' · ' + esc(ldLeftTxt(y)) + '</span></button>'; }).join('') + '</div>' : '') +
      '<div class="ldln">' + [x.eis ? '<a class="btn sec" href="' + esc(x.eis) + '" target="_blank" rel="noopener">Документы в ЕИС ↗</a>' : '', x.kontur ? '<a class="btn sec" href="' + esc(x.kontur) + '" target="_blank" rel="noopener">Контур ↗</a>' : '', S.db[x.id] ? '<button class="btn sec" data-ldcalc>Наш расчёт</button>' : ''].join('') + '</div>';
    var ab = $('[data-ldadr]', pane); if (ab) ab.onclick = function () { copyText(pts.map(function (p, j) { return (j + 1) + '. ' + [p.name, p.address, p.note].filter(Boolean).join(' — '); }).join('\n'), 'Адреса скопированы'); };
    if (pts.length) drawMap(S.db[x.id] || null, pts, $('[data-map]', pane), root);
  }
  /* дата из условий закупки: торги (аукцион), итоги, способ */
  function wFact(r, re) { var f = ((r.sum || {}).facts || []).filter(function (x) { return re.test(x.k); })[0]; return f ? String(f.v) : ''; }
  function wDay(v) { var m = String(v || '').match(/\d{2}\.\d{2}\.\d{4}(?:[ ,]+\d{2}:\d{2})?/); return m ? m[0].replace(/\s*,?\s+/, ', ') : ''; }
  function wTorgi(r) { return wDay(wFact(r, /торг|аукцион|проведени|подачи предложений/i)); }
  function wMethod(r) {
    var m = norm(wFact(r, /способ/i) + ' ' + (r.title || ''));
    return /аукцион/.test(m) ? 'Аукцион' : /котиров/.test(m) ? 'Котировки' : /конкурс/.test(m) ? 'Конкурс' : /запрос цен/.test(m) ? 'Запрос цен' : /единствен/.test(m) ? 'Ед. поставщик' : '';
  }
  function wEis(r) { var u = (r.sum || {}).url; return u && /^https?:/.test(u) ? u : 'https://zakupki.gov.ru/epz/order/extendedsearch/results.html?searchString=' + encodeURIComponent(r.id); }
  function wWinHtml(r) {
    var res = r.res || {};
    return r.winner ? '<div class="wwin"><b>' + esc(r.winner) + '</b>' +
      '<span>' + (r.inn ? 'ИНН <a href="https://www.rusprofile.ru/search?query=' + esc(r.inn) + '" target="_blank" rel="noopener">' + esc(r.inn) + '</a> · ' : '') +
      (num(r.price) ? 'контракт ' + rub(num(r.price)) + (num(r.cut) !== null && r.cut !== '' ? ' (−' + fnum(num(r.cut), 1) + '%)' : '') : 'цена контракта неизвестна') + '</span>' +
      ((r.phone || r.email) ? '<span>' + (r.phone ? '<a href="tel:' + esc(String(r.phone).replace(/[^\d+]/g, '')) + '">' + esc(r.phone) + '</a>' : '') + (r.phone && r.email ? ' · ' : '') + (r.email ? '<a href="mailto:' + esc(r.email) + '">' + esc(r.email) + '</a>' : '') + '</span>' :
        (r.inn ? '<span class="mut">Контактов в ЕИС нет — <a href="https://www.rusprofile.ru/search?query=' + esc(r.inn) + '" target="_blank" rel="noopener">найти по ИНН</a></span>' : '')) +
      (res.manual ? '<span class="mut">вписано вручную</span>' : res.contract ? '<span class="mut">из карточки контракта' + (res.contract.date ? ' от ' + esc(res.contract.date) : '') + '</span>' : res.proto ? '<span class="mut">из протокола итогов, контракт ещё не опубликован</span>' : '') + '</div>' : '';
  }
  function wCardHtml(r, i) {
    var s = r.sum || {}, res = r.res || {}, its = s.items || [], log = (res.log || [])[0] || '';
    var dl = r.resDate ? 'итоги ' + r.resDate : '', tg = wTorgi(r), mt = wMethod(r);
    var win = wWinHtml(r);
    return '<div class="wc" data-wcard="' + esc(r.id) + '" style="animation-delay:' + Math.min((i || 0) * 35, 350) + 'ms">' +
      '<div class="wtop" data-wmore role="button" tabindex="0" title="Подробнее о закупке"><div class="t"><span>' + (mt ? '<span class="wmt">' + esc(mt) + ' · </span>' : '') + esc(r.title || 'Закупка ' + r.id) + '</span><span class="wgo">' + IC.back + '</span></div><div class="c">' + esc(r.customer || '') + ' · <a href="' + esc(wEis(r)) + '" target="_blank" rel="noopener">№ ' + esc(r.id) + '</a></div></div>' +
      '<div class="ps"><span class="pill veg">Наши: ' + rub(num(r.ourSum) || 0) + ' · ' + fnum(num(r.share) || 0, 1) + '%</span><span class="pill">НМЦК ' + rub(num(r.nmck) || 0) + '</span>' +
      (tg ? '<span class="pill">торги ' + esc(tg) + '</span>' : '') + (dl ? '<span class="pill">' + esc(dl) + '</span>' : '') + '<span class="pill' + (r.winner ? ' ok' : '') + '">' + esc(r.stage || 'ждём итоги') + '</span>' + (s.smp ? '<span class="pill soon" title="Победитель (если он не малый бизнес) обязан привлечь субподрядчиков из малого бизнеса">нужны СМП-субподрядчики</span>' : '') + '</div>' +
      '<div class="mut sm">' + its.slice(0, 6).map(function (it) { return esc(it.name) + ' ' + qty(it.qty) + ' ' + esc(it.unit); }).join(' · ') + (its.length > 6 ? ' · ещё ' + (its.length - 6) : '') + '</div>' +
      win + (log && !r.winner ? '<div class="mut sm">' + esc(log) + '</div>' : '') +
      '<div class="wact"><button class="btn pri" data-kp>' + IC.cp + 'Предложение</button><button class="btn sec" data-wmore>Подробнее</button><button class="btn sec" data-wed>' + (r.winner ? 'Изменить' : 'Вписать победителя') + '</button>' +
      (S.db[r.id] ? '<button class="btn gh" data-wopen>Расчёт</button>' : '') + (res.page ? '<a class="btn gh" href="' + esc(res.page) + '" target="_blank" rel="noopener">Страница ЕИС</a>' : '') +
      '<button class="btn gh" data-wdel title="Убрать из списка">' + IC.del + '</button></div>' +
      '<div class="wmy">' + WMY.map(function (m) { return '<button data-my="' + esc(m[0]) + '" class="' + ((r.my || '') === m[0] ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<textarea class="inp nt" data-wnote rows="1" placeholder="Заметка: с кем говорили, что ответили…">' + esc(r.note || '') + '</textarea></div>';
  }
  /* ───────── окно «Подробнее» о закупке (VER 37) ───────── */
  function wDetail(r) {
    var s = r.sum || {}, its = s.items || [], oth = s.other || [], dl = deadline(s.deadline), tg = wTorgi(r), mt = wMethod(r), cd = S.db[r.id];
    var nm = num(r.nmck) || 0, pc = num(r.price), fl = (s.flags || []).slice().sort(function (a, b) { var o = { red: 0, yellow: 1, green: 2 }; return (o[a.level] || 1) - (o[b.level] || 1); });
    var buyOf = function (it) { var ci = cd && (cd.items || []).filter(function (y) { return y.name === it.name && y.purchase_price !== null && y.purchase_price !== undefined; })[0]; return ci ? num(ci.purchase_price) : it.buy; };
    var when = [
      ['Подача заявок до', dl ? dl.full + (dl.txt ? ' · ' + dl.txt : '') : wDay(wFact(r, /подач/i))],
      [mt === 'Аукцион' ? 'Аукцион (торги)' : 'Торги', tg || (mt === 'Котировки' ? 'без торгов — побеждает самая низкая цена заявки' : '')],
      ['Подведение итогов', r.resDate || wDay(wFact(r, /итог/i))],
      ['Контракт действует до', s.term || '']
    ].filter(function (x) { return x[1]; });
    var tot = { buy: 0, bk: 0 };
    var rows = its.map(function (it) {
      var q = num(it.qty) || 0, p = wPriceOf(r, it), b = buyOf(it); if (b !== null && b !== undefined) { tot.buy += b * q; tot.bk++; }
      return '<tr><td><b>' + esc(it.name) + '</b>' + (it.g && OUR_G[it.g] ? '<small class="wgr">' + esc(OUR_G[it.g]) + '</small>' : '') + (it.spec ? '<small class="mut">' + esc(it.spec) + '</small>' : '') + '</td>' +
        '<td class="n">' + qty(q) + ' ' + esc(it.unit) + '</td><td class="n">' + rubk(num(it.price) || 0) + '</td><td class="n hm" title="' + esc(p.how) + '">' + rubk(p.v) + '</td>' +
        '<td class="n">' + rub((num(it.price) || 0) * q) + '</td><td class="n hm">' + (b === null || b === undefined ? '<span class="mut">нет</span>' : rubk(b)) + '</td></tr>';
    }).join('');
    var nO = s.nOther || oth.length;
    var other = oth.length ? '<div class="h3">Остальное в закупке (не наше) · ' + nO + ' ' + plural(nO, 'позиция', 'позиции', 'позиций') + '</div><div class="kpw"><table class="kpt"><thead><tr><th>Позиция</th><th class="n">Кол-во</th><th class="n hm">Цена</th><th class="n">Сумма</th></tr></thead><tbody>' +
      oth.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td class="n">' + (x.qty ? qty(x.qty) + ' ' + esc(x.unit || '') : '') + '</td><td class="n hm">' + (x.price ? rubk(x.price) : '') + '</td><td class="n">' + rub(x.sum || 0) + '</td></tr>'; }).join('') +
      '</tbody></table></div>' + (nO > oth.length ? '<p class="mut sm">Показаны самые крупные ' + oth.length + ' из ' + nO + '.</p>' : '') : '';
    var pts = s.points || [];
    var html = '<div class="hd"><div class="tx"><h2>' + esc(r.title || 'Закупка ' + r.id) + '</h2><div class="mut sm" style="margin-top:4px">' + esc(r.customer || '') + ' · <a class="lnk" href="' + esc(wEis(r)) + '" target="_blank" rel="noopener">№ ' + esc(r.id) + ' в ЕИС ↗</a></div></div><button class="ib" data-x>' + IC.x + '</button></div><div class="bd">' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (mt ? '<span class="pill">' + esc(mt) + '</span>' : '') + '<span class="pill' + (r.winner ? ' ok' : '') + '">' + esc(r.stage || 'ждём итоги') + '</span>' + (s.smp ? '<span class="pill soon">нужны СМП-субподрядчики</span>' : '') + (r.my ? '<span class="pill">' + esc(r.my) + '</span>' : '') + '</div>' +
      (when.length ? '<div class="h3">Сроки</div><div class="facts">' + when.map(function (x) { return '<div class="fact"><small>' + esc(x[0]) + '</small><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>' : '') +
      '<div class="h3">Деньги</div><div class="facts"><div class="fact"><small>НМЦК всей закупки</small><span>' + rub(nm) + '</span></div>' +
      '<div class="fact"><small>Наши позиции (по НМЦК)</small><span>' + rub(num(r.ourSum) || 0) + ' · ' + fnum(num(r.share) || 0, 1) + '%</span></div>' +
      (pc ? '<div class="fact"><small>Цена контракта у победителя</small><span>' + rub(pc) + (num(r.cut) ? ' · −' + fnum(num(r.cut), 1) + '%' : '') + '</span></div>' : '') +
      (tot.bk ? '<div class="fact"><small>Наша закупка этих позиций</small><span>' + rub(tot.buy) + (tot.bk < its.length ? ' (' + tot.bk + ' из ' + its.length + ')' : '') + '</span></div>' : '') + '</div>' +
      (r.winner ? '<div class="h3">Победитель</div>' + wWinHtml(r) : '') +
      (s.verdict ? '<div class="h3">Вывод по закупке</div><div class="vdb ' + esc(s.verdict.level) + '"><div>' + esc(s.verdict.text) + '</div></div>' : '') + (s.summary ? '<div class="sum">' + esc(s.summary) + '</div>' : '') +
      '<div class="h3">Наши позиции · ' + its.length + ' из ' + (s.n || its.length) + '</div><div class="kpw"><table class="kpt wdt"><thead><tr><th>Позиция</th><th class="n">Кол-во</th><th class="n">НМЦК за ед.</th><th class="n hm">У победителя</th><th class="n">Сумма</th><th class="n hm">Закупка</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="mut sm">«У победителя» — цена после снижения: точная из контракта, если таблица её нашла, иначе НМЦК минус процент снижения.</p>' +
      other +
      (fl.length ? '<div class="h3">Подводные камни</div>' + fl.map(function (f) { return '<div class="flag ' + esc(f.level) + '"><i></i><b>' + esc(f.title) + '</b>' + (f.why ? '<div>' + esc(f.why) + '</div>' : '') + '</div>'; }).join('') : '') +
      (pts.length ? '<div class="h3">Куда возить · ' + pts.length + '</div><div class="pts">' + pts.map(function (a, j) { return '<div class="pt"><span class="no">' + (j + 1) + '</span><b>' + esc(a) + '</b><a href="https://yandex.ru/maps/?text=' + encodeURIComponent(a) + '" target="_blank" rel="noopener">Яндекс Карты ↗</a></div>'; }).join('') + '</div>' : '') +
      ((s.facts || []).length ? '<div class="h3">Все условия</div><div class="facts">' + s.facts.map(function (f) { return '<div class="fact"><small>' + esc(f.k) + '</small><span>' + esc(f.v) + '</span></div>'; }).join('') + '</div>' :
        '<div class="note info" style="margin-top:18px"><span>' + (cd ? 'Полные условия появятся через минуту — сайт дописывает их в таблицу.' : 'Расчёт этой закупки уже удалён с сайта, поэтому полных условий здесь нет. Остальное — на странице закупки в ЕИС.') + '</span></div>') +
      '</div><div class="ft"><a class="btn gh" href="' + esc(wEis(r)) + '" target="_blank" rel="noopener">Открыть в ЕИС</a>' + (cd ? '<button class="btn gh" data-dopen>Расчёт</button>' : '') + '<span style="flex:1"></span><button class="btn pri" data-dkp>' + IC.cp + 'Предложение</button></div>';
    var sh = sheet(html); $('.sh', sh.el).classList.add('wide');
    $('[data-dkp]', sh.el).onclick = function () { sh.close(); kpDlg(r); };
    var o = $('[data-dopen]', sh.el); if (o) o.onclick = function () { sh.close(); go(r.id); };
  }
  function wPatch(r, p, msg) {
    Object.keys(p).forEach(function (k) { r[k] = p[k]; });
    return api('wset', { id: r.id, patch: p }).then(function (j) { if (j.row) { j.row._sig = r._sig; S.win[r.id] = j.row; } if (msg) toast(msg); }).catch(function (e) { if (e.message !== 'pass') toast('Не сохранилось: ' + e.message); });
  }
  function wCardBind(el, r) {
    if (!r) return;
    $('[data-kp]', el).onclick = function () { kpDlg(r); };
    $$('[data-wmore]', el).forEach(function (b) {
      b.onclick = function (e) { if (e.target.closest('a')) return; wDetail(r); };
      b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wDetail(r); } };
    });
    $('[data-wed]', el).onclick = function () { wEditDlg(r); };
    var o = $('[data-wopen]', el); if (o) o.onclick = function () { go(r.id); };
    $('[data-wdel]', el).onclick = function () {
      var b = this; if (!b._arm) { b._arm = 1; b.classList.add('dang'); b.title = 'Нажмите ещё раз — убрать'; toast('Нажмите ещё раз, чтобы убрать из списка'); setTimeout(function () { b._arm = 0; b.classList.remove('dang'); }, 3500); return; }
      var no = wNo(); no[r.id] = 1; ls(WNO, JSON.stringify(no)); delete S.win[r.id]; if (S.db[r.id]) { S.db[r.id].watch = -1; touch(S.db[r.id]); }
      api('wdel', { id: r.id }).catch(function () { /* пусто */ }); navSync(); wView(true); toast('Убрано из «Победителей»');
    };
    $$('[data-my]', el).forEach(function (b) { b.onclick = function () { $$('[data-my]', el).forEach(function (x) { x.classList.toggle('on', x === b); }); wPatch(r, { my: b.getAttribute('data-my') }); }; });
    var nt = $('[data-wnote]', el), fit = function () { nt.style.height = '34px'; nt.style.height = Math.min(200, nt.scrollHeight + 2) + 'px'; };
    nt.oninput = function () { fit(); clearTimeout(nt._t); nt._t = setTimeout(function () { wPatch(r, { note: nt.value.slice(0, 2000) }); }, 1200); }; fit();
  }
  function wEditDlg(r) {
    var F = [['winner', 'Победитель (название)'], ['inn', 'ИНН'], ['price', 'Цена контракта, ₽'], ['phone', 'Телефон'], ['email', 'Почта']];
    var s = sheet('<div class="hd"><div class="tx"><h2>Победитель</h2><div class="mut sm" style="margin-top:4px">' + esc(r.title || r.id) + '</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd">' + F.map(function (f) { return '<div style="margin-bottom:10px"><small class="mut">' + f[1] + '</small><input class="inp" data-f="' + f[0] + '" value="' + esc(r[f[0]] || '') + '"></div>'; }).join('') +
      '<p class="mut sm">Если программа на офисном компьютере не нашла победителя — посмотрите на <a href="https://zakupki.gov.ru/epz/order/extendedsearch/results.html?searchString=' + esc(r.id) + '" target="_blank" rel="noopener">zakupki.gov.ru</a> (вкладка «Результаты определения поставщика») и впишите сюда.</p></div>' +
      '<div class="ft"><button class="btn gh" data-again>Проверить заново</button><span style="flex:1"></span><button class="btn gh" data-x>Отмена</button><button class="btn pri" data-ok>Сохранить</button></div>');
    $('[data-ok]', s.el).onclick = function () {
      var p = {}; $$('[data-f]', s.el).forEach(function (i) { p[i.getAttribute('data-f')] = i.value.trim(); });
      var pc = num(p.price), nm = num(r.nmck); p.price = pc ? String(pc) : ''; p.cut = pc && nm ? String(Math.round((1 - pc / nm) * 10000) / 100) : '';
      s.close(); wPatch(r, p, 'Сохранено').then(function () { wView(true); });
    };
    $('[data-again]', s.el).onclick = function () { s.close(); wPatch(r, { recheck: 1 }, 'Офисный компьютер проверит заново в ближайший час').then(function () { wLoad(); }); };
  }
  /* ───────── коммерческое предложение победителю ───────── */
  var KPK = 'fdc-kp-v1';
  function kpCfg() {
    var c = {}; try { c = JSON.parse(ls(KPK) || '{}') || {}; } catch (e) { c = {}; }
    return Object.assign({ disc: 15, fix: 14, pay: 15, cap: false, deliv: true, sign: 'С уважением,\nДаниил Владимирович\nпредставитель ИП Байдарова Р.В.\n«Фруктовый Дом» · frudom.ru\nТел.: ' }, c);
  }
  function kpDlg(r) {
    var c = kpCfg(), s0 = r.sum || {}, cd = S.db[r.id];
    var its = (s0.items || []).map(function (it) {
      var p = wPriceOf(r, it), x = Object.assign({}, it);
      var ci = cd && (cd.items || []).filter(function (y) { return y.name === it.name && y.purchase_price !== null && y.purchase_price !== undefined; })[0];
      if (ci) x.buy = num(ci.purchase_price);
      return { it: x, their: p.v, how: p.how, mine: null };
    });
    var own = (r.kp && r.kp.mine) || {};
    var s = sheet('<div class="hd"><div class="tx"><h2>Предложение победителю</h2><div class="mut sm" style="margin-top:4px">' + esc(r.winner || 'Победитель ещё неизвестен — можно подготовить заранее') + ' · ' + esc(r.title || r.id) + '</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd"><div class="kpg"><label><small>Скидка от их цены, %</small><input class="inp" data-k="disc" inputmode="decimal" value="' + fnum(c.disc, 1) + '"></label>' +
      '<label><small>Цена фиксирована, дней</small><input class="inp" data-k="fix" inputmode="numeric" value="' + c.fix + '"></label>' +
      '<label><small>Отсрочка, дней (не позже)</small><input class="inp" data-k="pay" inputmode="numeric" value="' + c.pay + '"></label></div>' +
      '<label class="kpc"><input type="checkbox" data-k="deliv"' + (c.deliv ? ' checked' : '') + '>Доставка прямо заказчику, с разгрузкой</label>' +
      '<label class="kpc"><input type="checkbox" data-k="cap"' + (c.cap ? ' checked' : '') + '>Обещать: цена никогда не выше цены их контракта (риск весной и летом)</label>' +
      '<div class="kpw"><table class="kpt"><thead><tr><th>Позиция</th><th class="n">Кол-во</th><th class="n hm">У них</th><th class="n">Наша цена</th><th class="n hm">Закупка</th><th class="n">Прибыль</th></tr></thead><tbody data-rows></tbody></table></div>' +
      '<div class="kpsum" data-tot></div>' +
      '<small class="mut">Подпись</small><textarea class="inp" data-k="sign" style="min-height:110px">' + esc(c.sign) + '</textarea>' +
      '<small class="mut" style="display:block;margin-top:12px">Текст письма</small><textarea class="inp" data-letter style="min-height:260px"></textarea></div>' +
      '<div class="ft"><button class="btn gh" data-cpy>' + IC.cp + 'Скопировать</button>' + (r.email ? '<a class="btn sec" data-mail href="#">Открыть письмо</a>' : '') + '<button class="btn pri" data-sent>Отметить «Написали»</button></div>');
    $('.sh', s.el).classList.add('wide');
    var tax = 0.08, L = $('[data-letter]', s.el), edited = false;
    var rd = function () {
      $$('[data-k]', s.el).forEach(function (i) { var k = i.getAttribute('data-k'); c[k] = i.type === 'checkbox' ? i.checked : k === 'sign' ? i.value : num(i.value) || 0; });
      ls(KPK, JSON.stringify(c));
    };
    var mineOf = function (x) { return own[x.it.name] !== undefined ? own[x.it.name] : Math.round(x.their * (1 - c.disc / 100) * 100) / 100; };
    var paint = function (keepRows) {
      var T = { their: 0, mine: 0, buy: 0, pr: 0, known: 0 };
      var rows = its.map(function (x, i) {
        var m = mineOf(x), q = num(x.it.qty) || 0, b = x.it.buy, pr = b === null || b === undefined ? null : m * q * (1 - tax) - b * q;
        T.their += x.their * q; T.mine += m * q; if (pr !== null) { T.pr += pr; T.known++; }
        return '<tr><td>' + esc(x.it.name) + '</td><td class="n">' + qty(q) + ' ' + esc(x.it.unit) + '</td><td class="n hm" title="' + esc(x.how) + '">' + rubk(x.their) + '</td>' +
          '<td class="n"><input data-mi="' + i + '" inputmode="decimal" value="' + fnum(m, 2) + '"></td><td class="n hm">' + (b === null || b === undefined ? '<span class="mut">нет</span>' : rubk(b)) + '</td>' +
          '<td class="n ' + (pr === null ? '' : pr < 0 ? 'neg' : 'pos') + '">' + (pr === null ? '—' : rub(pr)) + '</td></tr>';
      });
      if (!keepRows) {
        $('[data-rows]', s.el).innerHTML = rows.join('');
        $$('[data-mi]', s.el).forEach(function (inp) { inp.oninput = function () { var x = its[Number(inp.getAttribute('data-mi'))], v = num(inp.value); if (v !== null) { own[x.it.name] = v; r.kp = { mine: own }; paint(true); } }; });
      } else {
        $$('[data-rows] tr', s.el).forEach(function (tr, i) { var x = its[i], m = mineOf(x), q = num(x.it.qty) || 0, b = x.it.buy, pr = b === null || b === undefined ? null : m * q * (1 - tax) - b * q, td = tr.lastChild; td.className = 'n ' + (pr === null ? '' : pr < 0 ? 'neg' : 'pos'); td.textContent = pr === null ? '—' : rub(pr); });
      }
      $('[data-tot]', s.el).innerHTML = '<span>По их контракту: <b>' + rub(T.their) + '</b></span><span>Наше предложение: <b>' + rub(T.mine) + '</b></span><span>Их выгода: <b>' + rub(T.their - T.mine) + '</b></span>' +
        (T.known ? '<span>Наша прибыль' + (T.known < its.length ? ' (по ' + T.known + ' из ' + its.length + ' позиций)' : '') + ': <b class="' + (T.pr < 0 ? 'neg' : 'pos') + '">' + rub(T.pr) + '</b></span>' :
          '<span class="mut">Прибыль посчитается, когда в расчёте закупки будут закупочные цены этих позиций</span>');
      if (!edited) L.value = kpText(r, its.map(function (x) { return { name: x.it.name, qty: x.it.qty, unit: x.it.unit, their: x.their, mine: mineOf(x) }; }), c, T);
    };
    $$('[data-k]', s.el).forEach(function (i) { i.addEventListener(i.type === 'checkbox' ? 'change' : 'input', function () { rd(); if (i.getAttribute('data-k') === 'disc') { own = {}; r.kp = null; } paint(i.getAttribute('data-k') === 'disc' ? false : true); }); });
    L.oninput = function () { edited = true; };
    var mark = function () { if (!r.my) wPatch(r, { my: 'Написали' }).then(function () { if (S.page === 'win') wView(true); }); };
    $('[data-cpy]', s.el).onclick = function () { copyText(L.value, 'Письмо скопировано'); };
    var ml = $('[data-mail]', s.el);
    if (ml) ml.onclick = function (e) {
      e.preventDefault(); var t = L.value, sub = t.split('\n')[0].replace(/^Тема:\s*/, ''), body = t.split('\n').slice(2).join('\n');
      copyText(body, 'Текст письма скопирован — если почта обрежет письмо, вставьте его целиком');
      location.href = 'mailto:' + encodeURIComponent(r.email) + '?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(body.slice(0, 6000));
    };
    $('[data-sent]', s.el).onclick = function () { s.close(); mark(); toast('Отмечено: написали'); };
    paint();
  }
  function kpText(r, rows, c, T) {
    var s = r.sum || {}, L = [], pts = (s.points || []).slice(0, 4), short = function (t) { return String(t || '').replace(/^(Государственное|Муниципальное)[^«"]*/i, '').trim() || t; };
    var n = function (v) { return fnum(v, 2).replace(/,00$/, ''); };
    var G = ourGroups(rows), gl = G.length ? (G.length > 1 ? G.slice(0, -1).join(', ') + ' и ' + G[G.length - 1] : G[0]) : 'овощи и фрукты';
    L.push('Тема: ' + gl.charAt(0).toUpperCase() + gl.slice(1) + ' по контракту № ' + (r.reestr || r.id) + ' — ' + short(r.customer));
    L.push('');
    L.push('Здравствуйте!');
    L.push('');
    L.push((r.winner ? 'Поздравляем с победой в закупке № ' : 'Пишем по закупке № ') + r.id + ' «' + (r.title || '') + '»' + (r.customer ? ' (' + r.customer + ')' : '') + '.');
    L.push('');
    L.push('Мы — «Фруктовый Дом» (frudom.ru), поставщик овощей, фруктов, зелени, сухофруктов и орехов в Москве и области. Предлагаем взять на себя поставку по этому контракту (' + gl + ') — ' + rows.length + ' ' + (rows.length === 1 ? 'позиция' : rows.length < 5 ? 'позиции' : 'позиций') + ':');
    L.push('');
    rows.forEach(function (x, i) { L.push((i + 1) + '. ' + x.name + ' — ' + qty(x.qty) + ' ' + x.unit + ' — ' + n(x.mine) + ' ₽ (в контракте ' + n(x.their) + ' ₽)'); });
    L.push('');
    L.push('Итого: ' + rub(T.mine) + ' против ' + rub(T.their) + ' по контракту — ваша выгода ' + rub(T.their - T.mine) + ' (' + fnum(T.their > 0 ? (1 - T.mine / T.their) * 100 : 0, 1) + '%).');
    L.push('');
    L.push('Условия:');
    L.push('• Цена фиксируется на ' + c.fix + ' ' + (c.fix % 10 === 1 && c.fix % 100 !== 11 ? 'день' : c.fix % 10 >= 2 && c.fix % 10 <= 4 && (c.fix % 100 < 10 || c.fix % 100 >= 20) ? 'дня' : 'дней') + ', дальше — по согласованию' + (c.cap ? ', но никогда не выше цены вашего контракта' : '') + '.');
    if (c.pay) L.push('• Отсрочка: платите после того, как заплатит заказчик, но не позже ' + c.pay + ' дней со дня поставки.');
    if (c.deliv) L.push('• Доставка — прямо заказчику по адресам контракта' + (pts.length ? ' (' + pts.join('; ') + ')' : '') + ', с разгрузкой и переноской на склад. Свои документы (УПД) выдаём вам, документы для заказчика оформляете вы.');
    L.push('• Сорта, фасовка и остаточные сроки годности — строго по техзаданию контракта.');
    if (s.smp) L.push('• Мы — малый бизнес (СМП): договор с нами засчитывается в обязательство привлечь субподрядчиков из числа СМП по ч. 5 ст. 30 44-ФЗ.');
    L.push('');
    L.push('Готовы обсудить по телефону и прислать договор.');
    L.push('');
    L.push(c.sign || '');
    return L.join('\n');
  }

  /* ───────── приложение на телефоне и «Поделиться» ───────── */
  var APP_URL = 'https://dskoby-maker.github.io/frudom-contracts/';
  function standalone() { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
  function appHint() {
    if (standalone()) return '';
    if (S.bip) return '<div class="row" style="margin-top:12px"><button class="btn gh" data-inst>' + IC.dl + 'Установить приложение — файлы можно будет «Поделиться» сюда</button></div>';
    if (/android/i.test(navigator.userAgent) && location.hostname !== 'dskoby-maker.github.io')
      return '<div class="row" style="margin-top:12px"><a class="btn gh" href="' + APP_URL + '" target="_blank" rel="noopener">' + IC.dl + 'Приложение для телефона — чтобы «Поделиться» файлом</a></div>';
    return '';
  }
  /* Файл, присланный через «Поделиться»: его положил sw.js в кэш «fdc-share» */
  function takeShare() {
    if (!window.caches) return;
    caches.open('fdc-share').then(function (c) {
      return c.match('pending').then(function (r) {
        if (!r) return;
        return r.json().then(function (j) {
          c.delete('pending');
          if (/[?&]share=1/.test(location.search)) try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* пусто */ }
          var done = [], errs = [];
          var zf = (j.items || []).filter(function (it) { return it.b64; });
          if (zf.length) {
            readFiles((j.items || []).map(function (it) {
              if (!it.b64) return new File([it.text || ''], it.name || 'файл.json', { type: 'application/json' });
              var bin = atob(it.b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
              return new File([u], it.name || 'архив.zip', { type: 'application/zip' });
            }));
            return;
          }
          (j.items || []).forEach(function (it) { try { done.push(importData(parseText(it.text))); } catch (e) { errs.push(it.name + ': ' + e.message); } });
          if (done.length === 1) { toast(done[0].upd ? 'Расчёт обновлён' : 'Закупка добавлена'); go(done[0].d.number); }
          else if (done.length > 1) { toast('Добавлено закупок: ' + done.length); go(''); }
          else toast(errs[0] || 'В присланном нет данных закупки');
        });
      });
    }).catch(function () { /* пусто */ });
  }

  /* на сколько месяцев поставки: своё значение (d.months), иначе период поставок/заявок из срока контракта */
  function monthsOf(d) {
    if (num(d.months) > 0) return { n: num(d.months), how: 'вписано вручную', own: 1 };
    var t = String((d.info && d.info.term) || ''), ds = [];
    if (!t) { var tf = termOf(d); if (tf) t = tf.src; }
    var part = t.split(';').filter(function (x) { return /заявк|постав/i.test(x) && (x.match(/\d{2}\.\d{2}\.\d{4}/g) || []).length >= 2; })[0];
    String(part || t).replace(/(\d{2})\.(\d{2})\.(\d{4})/g, function (m, a, b, c) { var x = new Date(c + '-' + b + '-' + a + 'T12:00:00'); if (!isNaN(x)) ds.push(x); return m; });
    if (!ds.length) return null;
    ds.sort(function (a, b) { return a - b; });
    var A = ds[0], B = ds[ds.length - 1];
    if (ds.length === 1) { var dl = d.deadline ? new Date(d.deadline) : null; A = dl && !isNaN(dl) && dl > new Date() ? dl : new Date(); }
    var n = Math.max(1, Math.round((B - A) / 864e5 / 30.44));
    var f = function (x) { return ('0' + x.getDate()).slice(-2) + '.' + ('0' + (x.getMonth() + 1)).slice(-2) + '.' + x.getFullYear(); };
    return { n: n, how: (ds.length === 1 ? 'с ' : '') + f(A) + ' – ' + f(B) };
  }
  function monthsDlg(d) {
    var m = monthsOf(d);
    var s = sheet('<div class="hd"><div class="tx"><h2>Сколько месяцев поставок</h2><div class="mut sm" style="margin-top:4px">' + (m && !m.own ? 'По сроку контракта: ' + m.n + ' мес. (' + esc(m.how) + ')' : 'Впишите, за сколько месяцев распределится поставка') + '</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd"><input class="inp" data-mn inputmode="numeric" placeholder="например, 12" value="' + (m ? m.n : '') + '"></div>' +
      '<div class="ft">' + (num(d.months) > 0 ? '<button class="btn gh" data-auto>По сроку контракта</button><span class="sp" style="flex:1"></span>' : '') + '<button class="btn gh" data-x>Отмена</button><button class="btn pri" data-ok>Сохранить</button></div>');
    var inp = $('[data-mn]', s.el); setTimeout(function () { inp.focus(); inp.select(); }, 60);
    var ok = function () { var v = Math.round(num(inp.value) || 0); if (v < 1 || v > 120) { inp.focus(); return; } var a = monthsOf(Object.assign({}, d, { months: 0 })); d.months = a && a.n === v ? 0 : v; s.close(); touch(d); upd(); };
    $('[data-ok]', s.el).onclick = ok; inp.onkeydown = function (e) { if (e.key === 'Enter') ok(); };
    var au = $('[data-auto]', s.el); if (au) au.onclick = function () { d.months = 0; s.close(); touch(d); upd(); };
  }
  /* ───────── расчёт ───────── */
  /* Закупка «по цене за единицу» (количество не определено): заказчик тратит до суммы контракта (НМЦК),
   * снижение уменьшает цены за единицу, а не сумму — за те же деньги везём больше товара.
   * Режим «по деньгам»: выручка = НМЦК × освоение, деньги делятся между позициями по долям:
   * доля = примерное количество × цена (если вписано), у невписанных — средняя доля вписанных (никто не вписан — поровну). */
  function qMode(d) {
    if (!d || d.qm === 'qty' || !(num(d.nmck) > 0)) return false;
    var n = d.items.filter(function (x) { return x.qe; }).length;
    return n > 0 && (d.qm === 'money' || n === d.items.length);
  }
  function qTyped(it) { return !it.qe || !!it.qu || num(it.quantity) !== 1; }
  function useOf(d) { var u = num(d.use); return u !== null && u > 0 && u <= 100 ? u : 90; }
  function qShares(d) {
    var sh = d.items.map(function (it) { return !qTyped(it) ? null : Math.max(0, (num(it.quantity) || 0) * (num(it.unit_price) || 0)); });
    var kn = sh.filter(function (x) { return x !== null && x > 0; }), avg = kn.length ? kn.reduce(function (a, x) { return a + x; }, 0) / kn.length : 1;
    sh = sh.map(function (x) { return x === null ? avg : x; });
    var W = sh.reduce(function (a, x) { return a + x; }, 0) || 1;
    return sh.map(function (x) { return x / W; });
  }
  /* Сверка цен «по цене за единицу» (после ошибки с зоопарком, 16.12.2026): торгуются по сумме цен за единицу,
   * поэтому сумма unit_price в строках должна совпасть с «Начальной суммой цен единиц» из извещения/протокола (d.usum).
   * Не вписана — 'none', не совпала — 'bad': прибыль и порог без убытка не показываются. */
  function uChk(d) {
    if (!d || !d.items || !d.items.length || !d.items.every(function (x) { return x.qe; })) return null;
    var s = d.items.reduce(function (a, x) { return a + (num(x.unit_price) || 0); }, 0), u = num(d.usum);
    if (!(u > 0)) return d.info && d.info.src === 'notice' ? { st: 'ok', s: s, u: s, auto: 1 } : { st: 'none', s: s }; /* цены взяты прямо из извещения ЕИС */
    return { st: Math.abs(s - u) <= Math.max(0.05, u * 0.005) ? 'ok' : 'bad', s: s, u: u, r: s / u };
  }
  function calc(d) { var o = calc0(d); o.chk = uChk(d); o.unv = !!(o.chk && o.chk.st !== 'ok'); return o; }
  function calc0(d) {
    var k = 1 - (d.cut || 0) / 100, tax = (num(d.tax_percent) === null ? 8 : num(d.tax_percent)) / 100;
    var o = { k: k, tax: tax, lines: [], sum: 0, rev: 0, cost: 0, known: 0, kRev: 0, miss: 0, minus: 0 };
    if (qMode(d)) {
      var U = useOf(d) / 100, R = num(d.nmck) * U, w = qShares(d), A = 0, Wk = 0, worst = null;
      o.um = { use: U * 100, R: R, nmck: num(d.nmck) };
      d.items.forEach(function (it, i) {
        var rev = R * w[i], p = num(it.unit_price) || 0, sell = p * k, has = it.purchase_price !== null && it.purchase_price !== undefined && p > 0;
        var vol = sell > 0 ? rev / sell : 0, cost = has ? vol * it.purchase_price : null, pr = has ? rev * (1 - tax) - cost : null;
        o.sum += rev / k; o.rev += rev;
        if (has) { o.cost += cost; o.known++; o.kRev += rev; A += w[i] * it.purchase_price / p; Wk += w[i]; if (pr < 0) o.minus++; } else o.miss++;
        var m = has && rev > 0 ? pr / rev : has ? 1 - tax - it.purchase_price / (sell || 1) : null;
        if (m !== null && (!worst || m < worst.m)) worst = { m: m, i: i };
        o.lines.push({ base: rev / k, rev: rev, cost: cost, pr: pr, m: m, vol: vol, w: w[i] });
      });
      o.um.worst = worst;
      o.taxSum = o.rev * tax; o.full = o.miss === 0;
      o.profit = o.kRev * (1 - tax) - o.cost;
      o.margin = o.kRev > 0 ? o.profit / o.kRev : 0;
      o.inv = o.cost; o.roi = o.inv > 0 ? o.profit / o.inv : null;
      /* снижение, при котором маржа = m: A / k = 1 − налог − m */
      var a = Wk > 0 ? A / Wk : 0;
      o.cutFor = function (m) { var den = 1 - tax - m; return den > 0 && a > 0 ? 1 - a / den : -1; };
      o.be = o.full && R > 0 ? o.cutFor(0) : null;
      return o;
    }
    d.items.forEach(function (it) {
      var base = it.quantity * it.unit_price, rev = base * k, has = it.purchase_price !== null && it.purchase_price !== undefined;
      var cost = has ? it.quantity * it.purchase_price : null, pr = has ? rev * (1 - tax) - cost : null;
      o.sum += base; o.rev += rev;
      if (has) { o.cost += cost; o.known++; o.kRev += rev; if (pr < 0) o.minus++; } else o.miss++;
      o.lines.push({ base: base, rev: rev, cost: cost, pr: pr, m: has && rev > 0 ? pr / rev : null });
    });
    o.taxSum = o.rev * tax;
    o.full = o.miss === 0;
    o.profit = o.full ? o.rev - o.taxSum - o.cost : o.kRev * (1 - tax) - o.cost;
    o.margin = o.rev > 0 ? o.profit / (o.full ? o.rev : o.kRev || 1) : 0;
    /* ROI — прибыль от вложенных в закупку денег (налог платится из выручки, не вкладывается) */
    o.inv = o.cost; o.roi = o.inv > 0 ? o.profit / o.inv : null;
    /* максимальное снижение без убытка */
    o.cutFor = function (m) { var den = 1 - tax - m; return den > 0 && o.sum > 0 ? 1 - o.cost / den / o.sum : -1; };
    o.be = o.full && o.sum > 0 ? o.cutFor(0) : null;
    return o;
  }

  /* ───────── каркас ───────── */
  /* высота шапки → --toph; класс stk у «Все расчёты», когда кнопка прилипла */
  function backStick() {
    var t = $('.top'), b = $('.backl'); if (!t || !b) return;
    var h = t.offsetHeight; if (S.toph !== h) { S.toph = h; S.root.style.setProperty('--toph', h + 'px'); }
    b.classList.toggle('stk', window.scrollY > 0 && b.getBoundingClientRect().top <= h + 9);
  }
  function shell() {
    S.root.innerHTML = '<div class="top"><div class="w"><a class="brand" href="#" data-home aria-label="Контракты ФД"><span class="bs">ФРУДОМ</span><span class="bt2">Контракты</span></a><div class="sp"></div>' +
      '<button class="thm" data-thm role="switch" aria-label="Тёмная тема" title="Тёмная тема"><i>' + IC_SUN + '</i></button><button class="pst" data-pst aria-label="Цены и связь с таблицей"><svg class="pic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.34 9.5 4.75 4.75 0 0 0 6.75 19Z"/></svg><i class="dot"></i><span></span></button></div>' +
      '<div class="w navr"><a href="#" data-nav="">Расчёты</a><a href="#pick" data-nav="pick">Подборка <b data-pn></b></a><a href="#win" data-nav="win">Победители <b data-wn></b></a><a href="#market" data-nav="market">Рынок</a><a href="#history" data-nav="history">История <b data-hn></b></a></div></div>' +
      '<div id="fdc-main"></div>' +
      '<nav class="tabb" aria-label="Разделы">' +
      '<a href="#" data-nav=""><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h8M8 11h8M8 15h4"/></svg>Расчёты</a>' +
      '<a href="#pick" data-nav="pick"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>Подборка<i data-pn2></i></a>' +
      '<a href="#win" data-nav="win"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4"/></svg>Победители<i data-wn2></i></a>' +
      '<a href="#market" data-nav="market"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>Рынок</a>' +
      '<a href="#history" data-nav="history"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>История</a></nav>' +
      '<div class="toast"></div><button class="fpill" data-fp></button><button class="totop" data-totop aria-label="Наверх" title="Наверх"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button><div class="stbar" data-stbar><i></i></div><div class="wdock" data-wdock></div><div class="dragov">Отпустите — добавлю закупку</div>';
    $('[data-fp]').onclick = function () { var t = S.fpGo; if (t) t(); };
    $('[data-home]').onclick = function (e) { e.preventDefault(); go(''); };
    $$('[data-nav]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var t = a.getAttribute('data-nav'); if (t) { if (location.hash !== '#' + t) location.hash = '#' + t; else route(); } else go(''); }; });
    $('[data-pst]').onclick = pstDlg;
    $('[data-thm]').onclick = function () { themeSet(!S.dark, true); };
    themeSet(S.dark);
    paintPst();
    window.addEventListener('scroll', function () { var t = $('.top'); if (t) t.classList.toggle('sc', window.scrollY > 40); var u = $('[data-totop]'); if (u) u.classList.toggle('on', window.scrollY > 600); backStick(); }, { passive: true });
    window.addEventListener('resize', backStick);
    $('[data-totop]').onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
    var dc = 0, ov = $('.dragov');
    var isFile = function (e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0; };
    document.addEventListener('dragenter', function (e) { if (!isFile(e)) return; e.preventDefault(); dc++; ov.classList.add('on'); });
    document.addEventListener('dragover', function (e) { if (isFile(e)) e.preventDefault(); });
    document.addEventListener('dragleave', function (e) { if (!isFile(e)) return; dc = Math.max(0, dc - 1); if (!dc) ov.classList.remove('on'); });
    document.addEventListener('drop', function (e) { if (!isFile(e)) return; e.preventDefault(); dc = 0; ov.classList.remove('on'); readFiles(e.dataTransfer.files); });
  }
  /* тёмная тема — запоминается на устройстве (fdc-theme), первый раз — как в системе */
  var IC_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var IC_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  function themeSet(on, user) {
    S.dark = !!on; if (user) ls('fdc-theme', on ? 'dark' : 'light');
    var r = S.root; if (!r) return;
    if (user) { r.classList.add('thx'); clearTimeout(S.thxT); S.thxT = setTimeout(function () { r.classList.remove('thx'); }, 450); }
    r.classList.toggle('dark', S.dark);
    var b = $('[data-thm]'); if (b) { b.setAttribute('aria-checked', S.dark ? 'true' : 'false'); b.title = S.dark ? 'Светлая тема' : 'Тёмная тема'; $('i', b).innerHTML = S.dark ? IC_MOON : IC_SUN; }
    document.documentElement.style.background = document.body.style.background = S.dark ? '#151311' : '';
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', S.dark ? '#151311' : '#F8F8F5');
  }
  function paintPst() {
    var b = $('[data-pst]'); if (!b) return;
    var dot = $('.dot', b), t = $('span', b), own = S.prices ? (S.prices.items || []).length : 0, ven = S.prices ? (S.prices.vend || []).length : 0;
    dot.className = 'dot ' + ({ ok: 'ok', load: 'load', err: 'err', pass: 'err' }[S.pst] || '');
    var narrow = window.innerWidth < 600;
    var bc = bookCount();
    t.textContent = S.pst === 'load' ? 'Загружаю цены…' : S.pst === 'ok' ? (narrow ? 'Цены: ' + (own + ven + bc) : 'Цены: ' + (bc ? 'мои ' + bc + ' · ' : '') + 'документы ' + own + (ven ? ' · поставщики ' + ven : '')) :
      S.pst === 'err' ? 'Цены: нет связи' : S.pst === 'pass' ? 'Войти — подтянуть цены' : 'Подключить цены';
    ticker();
  }
  /* бегущая строка сверху: короткая сводка */
  function ticker() {
    var el = $('[data-tick]'); if (!el) return;
    var ids = Object.keys(S.db), own = S.prices ? (S.prices.items || []).length : 0, ven = S.prices ? (S.prices.vend || []).length : 0;
    var next = ids.map(function (k) { return deadline(S.db[k].deadline); }).filter(function (x) { return x && x.left > 0; }).sort(function (a, b) { return a.left - b.left; })[0];
    var items = ['Расчётов: ' + ids.length];
    if (next) items.push('Ближайшая подача: ' + next.full + ' · ' + next.txt);
    if (S.pst === 'ok') items.push('Мои цены: ' + own + (ven ? ' · у поставщиков: ' + ven : ''));
    items.push('Налог 8% с выручки', 'НДС не вычитается', 'Фруктовый Дом');
    var one = '<span>' + items.map(function (t) { return '<i></i>' + esc(t); }).join('') + '</span>';
    var html = one + one + one + one;
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
  }
  /* надпись из точек (как табло) */
  var DM = { 'К': ['10001', '10010', '10100', '11000', '10100', '10010', '10001'], 'О': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    'Н': ['10001', '10001', '10001', '11111', '10001', '10001', '10001'], 'Т': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    'Р': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'], 'А': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    'Ы': ['100001', '100001', '100001', '111001', '100101', '100101', '111001'] };
  function dmSvg(word) {
    var x = 0, c = [];
    word.split('').forEach(function (ch, n) {
      var g = DM[ch]; if (!g) { x += 3; return; }
      g.forEach(function (row, y) { row.split('').forEach(function (v, i) { if (v === '1') c.push('<circle cx="' + (x + i + .5) + '" cy="' + (y + .5) + '" r=".4" style="transition-delay:' + (n * 30) + 'ms"/>'); }); });
      x += g[0].length + 1;
    });
    return '<svg class="dm" viewBox="0 0 ' + (x - 1) + ' 7" aria-hidden="true">' + c.join('') + '</svg>';
  }
  function dotArt() {
    var c = [], W = 23, H = 7;
    for (var i = 0; i < W; i++) for (var j = 0; j < H; j++) {
      var d = Math.abs(i - (W - 1) / 2) / ((W - 1) / 2), wave = .5 + .5 * Math.cos(d * Math.PI * 1.5);
      var r = .2 + .3 * Math.pow(wave, 1.2) * (1 - Math.abs(j - 3) / 6);
      c.push('<circle cx="' + (i + .5) + '" cy="' + (j + .5) + '" r="' + r.toFixed(3) + '" style="animation-delay:' + ((i * 70 + j * 40) % 1400) + 'ms"/>');
    }
    return '<svg class="dmx" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + c.join('') + '</svg>';
  }
  /* плавающая плашка снизу: появляется, когда главный блок ушёл за верх экрана */
  function fpWatch(target, html, cls, go) {
    var fp = $('[data-fp]'); if (!fp) return;
    if (S.fpObs) { S.fpObs.disconnect(); S.fpObs = null; }
    S.fpGo = go; fpSet(html, cls);
    if (!target || !window.IntersectionObserver) { fp.classList.remove('on'); return; }
    S.fpObs = new IntersectionObserver(function (es) { es.forEach(function (e) { fp.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0); }); }, { threshold: 0 });
    S.fpObs.observe(target);
  }
  /* три кнопки статуса внизу экрана (закреплены) */
  var ST3 = [['go', 'Участвуем'], ['skip', 'Не участвуем'], ['think', 'Думаем']];
  function stSet(d) {
    var b = $('[data-stbar]'); if (!b) return;
    S.root.classList.toggle('hasst', !!d);
    if (!d) { b.classList.remove('on'); S.root.classList.remove('stneed'); return; }
    var ICO = { go: '✓', skip: '✕', think: '?' };
    b.innerHTML = '<i></i><span class="sthint"></span>' + ST3.map(function (x) { return '<button data-st="' + x[0] + '" class="' + x[0] + '"><b>' + ICO[x[0]] + '</b>' + x[1] + '</button>'; }).join('');
    var mark = function (instant) {
      var on = $('[data-st="' + d.status + '"]', b), i = $('i', b);
      $$('button', b).forEach(function (x) { x.classList.toggle('on', x === on); });
      var need = !d.status, soft = d.status === 'think';
      b.className = 'stbar on' + (on ? ' s-' + d.status : '') + (need ? ' need' : '') + (soft ? ' soft' : '');
      S.root.classList.toggle('stneed', need || soft);
      var h = $('.sthint', b); if (h) h.textContent = need ? 'Отметьте решение — это нужно для статистики' : soft ? 'Решили? Отметьте «Участвуем» или «Не участвуем»' : '';
      if (!on) { i.style.opacity = '0'; return; }
      if (instant) i.style.transition = 'none';
      i.style.opacity = '1'; i.style.width = on.offsetWidth + 'px'; i.style.transform = 'translateX(' + on.offsetLeft + 'px)';
      if (instant) { void i.offsetWidth; i.style.transition = ''; }
    };
    $$('button', b).forEach(function (x) {
      x.onclick = function () {
        var k = x.getAttribute('data-st'); d.status = d.status === k ? '' : k; if (d.status) delete d.fresh; mark();
        if (d.status === 'go' || d.status === 'skip') { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); setTimeout(function () { b.classList.remove('pop'); }, 500); }
        var sp = $('[data-stp]'); if (sp) { sp.className = 'pill st ' + d.status; sp.hidden = !d.status; sp.textContent = ST_K[d.status] || ''; }
        touch(d); toast(d.status ? 'Статус: ' + ST_K[d.status] : 'Статус снят');
      };
    });
    requestAnimationFrame(function () { b.classList.add('on'); mark(true); });
  }
  function fpSet(html, cls) { var fp = $('[data-fp]'); if (!fp) return; if (fp._h !== html) { fp._h = html; fp.innerHTML = html; } fp.className = 'fpill ' + (cls || '') + (fp.classList.contains('on') ? ' on' : ''); }


  /* ───────── меню по правому клику (VER 44) ─────────
   * ПКМ (на телефоне Android — долгое нажатие) по карточке расчёта, строке товара, карточке «Победителей»,
   * строке «Рынка» и «Истории» открывает меню действий. Shift + ПКМ, поля ввода и выделенный текст — обычное меню браузера. */
  function ctxClose() { var m = S.ctx; if (!m) return; S.ctx = null; m.classList.add('out'); setTimeout(function () { m.remove(); }, 140); document.removeEventListener('keydown', ctxKey, true); }
  function ctxKey(e) {
    var m = S.ctx; if (!m) return;
    if (e.key === 'Escape') { e.preventDefault(); ctxClose(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); var bs = $$('button', m), i = bs.indexOf(document.activeElement);
      i = e.key === 'ArrowDown' ? (i + 1) % bs.length : (i <= 0 ? bs.length - 1 : i - 1); if (bs[i]) bs[i].focus();
    }
  }
  function ctxShow(x, y, title, items) {
    ctxClose();
    var m = document.createElement('div'); m.className = 'cmenu'; m.setAttribute('role', 'menu');
    var fns = [];
    m.innerHTML = (title ? '<div class="cmt">' + esc(title) + '</div>' : '') + items.filter(Boolean).map(function (it) {
      if (it === '-') return '<div class="cms"></div>';
      if (it.head) return '<div class="cmh">' + esc(it.head) + '</div>';
      if (it.row) return '<div class="cmr">' + it.row.map(function (b) { fns.push(b.fn); return '<button role="menuitem" data-ci="' + (fns.length - 1) + '" class="' + (b.on ? 'on' : '') + (b.cls ? ' ' + b.cls : '') + '">' + esc(b.t) + '</button>'; }).join('') + '</div>';
      fns.push(it.fn);
      return '<button role="menuitem" data-ci="' + (fns.length - 1) + '" class="cmi' + (it.dang ? ' dang' : '') + '"><span>' + esc(it.t) + '</span>' + (it.k ? '<small>' + esc(it.k) + '</small>' : '') + '</button>';
    }).join('') + '<div class="cmf">Shift + правый клик — обычное меню</div>';
    S.root.appendChild(m); S.ctx = m; S.ctxY = window.scrollY;
    var W = window.innerWidth, H = window.innerHeight, w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(8, x + w + 8 > W ? x - w : x) + 'px';
    m.style.top = Math.max(8, Math.min(y, H - h - 8)) + 'px';
    $$('[data-ci]', m).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var f = fns[+b.getAttribute('data-ci')]; ctxClose(); if (f) f(); }; });
    document.addEventListener('keydown', ctxKey, true);
  }
  function selfUrl(id) { return location.href.split('#')[0] + (id ? '#c=' + encodeURIComponent(id) : ''); }
  function noteDlg(d, then) {
    var s = sheet('<div class="hd"><div class="tx"><h2>Заметка</h2><div class="mut sm" style="margin-top:4px">' + esc(d.title || d.number) + '</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd"><textarea class="inp" data-nt rows="5" style="min-height:120px;resize:vertical" placeholder="С кем говорил, что уточнить, решение…">' + esc(d.note || '') + '</textarea></div>' +
      '<div class="ft"><button class="btn gh" data-x>Отмена</button><button class="btn pri" data-ok>Сохранить</button></div>');
    var t = $('[data-nt]', s.el); setTimeout(function () { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }, 60);
    $('[data-ok]', s.el).onclick = function () { d.note = t.value.slice(0, 4000); touch(d); s.close(); toast(d.note ? 'Заметка сохранена' : 'Заметка убрана'); if (then) then(); };
  }
  function ctxCalc(d, inPage) {
    var re = function () { if (S.page === 'c' && S.cur === d.number) view(d.number, true); else home(true); };
    var setSt = function (k) { return function () { d.status = d.status === k ? '' : k; if (d.status) delete d.fresh; touch(d); re(); toast(d.status ? 'Статус: ' + ST_K[d.status] : 'Статус снят'); }; };
    var v = vegOf(d), wOn = wWant(d) && !wNo()[d.number];
    return [
      inPage ? null : { t: 'Открыть расчёт', fn: function () { go(d.number); } },
      inPage ? null : { t: 'Открыть в новой вкладке', fn: function () { window.open(selfUrl(d.number), '_blank'); } },
      inPage ? null : '-', { head: 'Статус' },
      { row: [['go', 'Участвуем'], ['skip', 'Не участвуем'], ['think', 'Думаем']].map(function (x) { return { t: x[1], on: d.status === x[0], cls: x[0], fn: setSt(x[0]) }; }) },
      { row: [['sent', 'Заявка подана'], ['won', 'Выиграли'], ['lost', 'Проиграли']].map(function (x) { return { t: x[1], on: d.status === x[0], cls: x[0], fn: setSt(x[0]) }; }) },
      d.status ? { t: 'Снять статус', fn: function () { d.status = ''; touch(d); re(); toast('Статус снят'); } } : null,
      '-',
      { t: d.note ? 'Изменить заметку' : 'Добавить заметку', fn: function () { noteDlg(d, re); } },
      inPage ? null : d.fresh ? { t: 'Убрать «Новый от Claude»', fn: function () { delete d.fresh; touch(d); re(); } }
        : { t: 'Пометить как новый', fn: function () { d.fresh = 1; touch(d); re(); } },
      connected() && v.items.length ? { t: wOn ? 'Не следить за победителем' : 'Предложить поставку победителю', k: 'наши ' + fnum(v.share * 100, 0) + '%', fn: function () { wToggle(d); re(); } } : null,
      { t: nfOf(d) ? 'Перенести в «Продукты»' : 'Перенести в «Не продукты»', k: d.kind ? 'вручную' : 'сейчас сам', fn: function () { var to = nfOf(d) ? 'food' : 'nonfood'; d.kind = to; touch(d); re(); toast(to === 'nonfood' ? 'Перенесено в «Не продукты»' : 'Перенесено в «Продукты»'); } },
      '-',
      { t: 'Скопировать сводку для MAX', fn: function () { copyText(sumText(d), 'Сводка скопирована — вставьте в MAX'); } },
      { t: 'Скопировать список товаров', k: 'для закупщика', fn: function () { copyText(listText(d), 'Список скопирован'); } },
      { t: 'Скопировать номер закупки', fn: function () { copyText(d.number, 'Номер скопирован'); } },
      { t: 'Скопировать ссылку на расчёт', fn: function () { copyText(selfUrl(d.number), 'Ссылка скопирована'); } },
      d.url ? { t: 'Открыть в ЕИС', fn: function () { window.open(d.url, '_blank', 'noopener'); } } : null,
      points(d).length ? { t: 'Маршрут в Яндекс Картах', k: points(d).length + ' адр.', fn: function () { window.open(yRoute(points(d)), '_blank', 'noopener'); } } : null,
      '-',
      { t: 'Скачать файл расчёта', k: '.json', fn: function () { exportFile(d); } },
      { t: 'Удалить расчёт…', dang: true, fn: function () { delDlg(d); } }
    ];
  }
  function ctxLine(d, i) {
    var it = d.items[i]; if (!it) return null;
    var row = function () { return $('.lr[data-i="' + i + '"]'); };
    return [
      { t: 'Выбрать закупочную цену', fn: function () { pickDlg(i); } },
      { t: 'Вписать цену руками', fn: function () { var r = row(), p = r && $('[data-pp]', r); if (p) { p.focus(); p.select(); } } },
      it.purchase_price !== null && it.purchase_price !== undefined ? { t: 'Убрать цену в этой строке', fn: function () { it.purchase_price = null; delete it.src; refreshLine(i); touchSoon(d); toast('Цена убрана'); } } : null,
      it.spec ? { t: S.tz[i] ? 'Скрыть требования ТЗ' : 'Показать требования ТЗ', fn: function () { var r = row(), b = r && $('[data-tz]', r); if (b) b.click(); } } : null,
      '-',
      { t: 'Скопировать название', fn: function () { copyText(it.name, 'Название скопировано'); } },
      { t: 'Скопировать «товар — количество»', fn: function () { copyText(it.name + ' — ' + qty(it.quantity) + ' ' + it.unit, 'Скопировано'); } },
      it.spec ? { t: 'Скопировать требования ТЗ', fn: function () { copyText(it.spec, 'Требования скопированы'); } } : null,
      { t: 'Средняя оптовая цена в интернете (ИИ)', fn: function () { webDlg(i); } },
      { t: 'Искать в Яндексе', fn: function () { window.open('https://yandex.ru/search/?text=' + encodeURIComponent(it.name + ' купить оптом'), '_blank', 'noopener'); } }
    ];
  }
  function ctxWin(r) {
    var rp = r.inn ? 'https://www.rusprofile.ru/search?query=' + encodeURIComponent(r.inn) : '';
    var re = function () { wView(true); navSync(); };
    return [
      { t: 'Подробнее о закупке', fn: function () { wDetail(r); } },
      { t: 'Коммерческое предложение', fn: function () { kpDlg(r); } },
      { t: r.winner ? 'Изменить победителя' : 'Вписать победителя', fn: function () { wEditDlg(r); } },
      S.db[r.id] ? { t: 'Открыть расчёт', fn: function () { go(r.id); } } : null,
      '-', { head: 'Наша работа' },
      { row: WMY.map(function (m) { return { t: m[1], on: (r.my || '') === m[0], fn: function () { r.my = m[0]; re(); wPatch(r, { my: m[0] }, 'Отмечено: ' + m[1]); } }; }) },
      '-',
      r.phone ? { t: 'Скопировать телефон', k: r.phone, fn: function () { copyText(r.phone, 'Телефон скопирован'); } } : null,
      r.email ? { t: 'Скопировать почту', k: r.email, fn: function () { copyText(r.email, 'Почта скопирована'); } } : null,
      r.inn ? { t: 'Скопировать ИНН победителя', k: r.inn, fn: function () { copyText(r.inn, 'ИНН скопирован'); } } : null,
      rp ? { t: 'Найти в Руспрофайле', fn: function () { window.open(rp, '_blank', 'noopener'); } } : null,
      { t: 'Скопировать номер закупки', fn: function () { copyText(r.id, 'Номер скопирован'); } },
      { t: 'Открыть в ЕИС', fn: function () { window.open(wEis(r), '_blank', 'noopener'); } },
      '-',
      { t: 'Убрать из «Победителей»', dang: true, fn: function () { var el = $('[data-wcard="' + (window.CSS && CSS.escape ? CSS.escape(r.id) : r.id) + '"] [data-wdel]'); if (el) { el._arm = 1; el.click(); } } }
    ];
  }
  function ctxMkCo(inn) {
    var a = mkAgg().filter(function (x) { return x.inn === inn; })[0]; if (!a) return null; var c = a.c || {};
    return [
      { t: 'Открыть карточку компании', fn: function () { mkCo(inn); } },
      '-',
      { t: 'Скопировать ИНН', k: inn, fn: function () { copyText(inn, 'ИНН скопирован'); } },
      (c.tel || []).length ? { t: 'Скопировать телефоны', k: c.tel[0], fn: function () { copyText(c.tel.join(', '), 'Телефоны скопированы'); } } : null,
      (c.mail || []).length ? { t: 'Скопировать почту', k: c.mail[0], fn: function () { copyText(c.mail.join(', '), 'Почта скопирована'); } } : null,
      { t: 'Скопировать название', fn: function () { copyText(a.name || inn, 'Название скопировано'); } },
      '-',
      { t: 'Руспрофайл', fn: function () { window.open(c.rp || 'https://www.rusprofile.ru/search?query=' + encodeURIComponent(inn), '_blank', 'noopener'); } },
      { t: 'Все закупки в Контуре', fn: function () { window.open('https://zakupki.kontur.ru/participants/' + encodeURIComponent(inn) + '/Analysis', '_blank', 'noopener'); } }
    ];
  }
  function ctxMkT(id) {
    var t = S.mk && S.mk.t && S.mk.t[id]; if (!t) return null;
    return [
      { t: 'Открыть закупку', fn: function () { mkTn(id); } },
      t.inn ? { t: 'Компания-победитель', k: t.win || t.inn, fn: function () { mkCo(t.inn); } } : null,
      '-',
      { t: 'Скопировать номер закупки', fn: function () { copyText(id, 'Номер скопирован'); } },
      t.inn ? { t: 'Скопировать ИНН победителя', fn: function () { copyText(t.inn, 'ИНН скопирован'); } } : null,
      '-',
      { t: 'Открыть в Контуре', fn: function () { window.open('https://zakupki.kontur.ru/' + encodeURIComponent(id), '_blank', 'noopener'); } },
      { t: 'Найти в ЕИС', fn: function () { window.open('https://zakupki.gov.ru/epz/order/extendedsearch/results.html?searchString=' + encodeURIComponent(id), '_blank', 'noopener'); } }
    ];
  }
  function ctxOn(e) {
    if (e.shiftKey) return;
    var tg = e.target;
    if (tg.closest('input,textarea,select,[contenteditable]')) return;
    var sel = window.getSelection && String(window.getSelection()); if (sel && sel.trim()) return;
    if (tg.closest('.cmenu')) { e.preventDefault(); return; }
    var el, items = null, title = '';
    if ((el = tg.closest('[data-open]'))) { var d = S.db[el.getAttribute('data-open')]; if (d) { items = ctxCalc(d); title = d.title || d.number; } }
    else if ((el = tg.closest('.lr[data-i]')) && S.cur && S.db[S.cur]) { var i = +el.getAttribute('data-i'); items = ctxLine(S.db[S.cur], i); title = (S.db[S.cur].items[i] || {}).name; }
    else if ((el = tg.closest('[data-wcard]')) && S.win) { var r = S.win[el.getAttribute('data-wcard')]; if (r) { items = ctxWin(r); title = r.title || r.id; } }
    else if ((el = tg.closest('[data-mkc]'))) { items = ctxMkCo(el.getAttribute('data-mkc')); title = el.querySelector('b') ? el.querySelector('b').textContent : ''; }
    else if ((el = tg.closest('[data-mkt]'))) { items = ctxMkT(el.getAttribute('data-mkt')); title = el.querySelector('b') ? el.querySelector('b').textContent : ''; }
    else if ((el = tg.closest('[data-hopen]'))) { var hd = S.db[el.getAttribute('data-hopen')]; if (hd) { items = ctxCalc(hd); title = hd.title || hd.number; } }
    else if (S.page === 'c' && S.cur && S.db[S.cur] && !tg.closest('a')) { items = ctxCalc(S.db[S.cur], true); title = S.db[S.cur].title || S.cur; }
    if (!items) return;
    e.preventDefault();
    ctxShow(e.clientX, e.clientY, title, items);
  }

  /* ───────── «Продукты» / «Не продукты» (VER 60) ─────────
   * Не продукты: d.kind = 'nonfood' (из файла или меню) или сам: продуктов (mkCat ≠ «прочее») < 20% суммы. */
  var NFC = {};
  function nfOf(d) {
    if (!d) return false;
    if (d.kind === 'nonfood') return true; if (d.kind === 'food') return false;
    var k = d.number + '|' + d.items.length + '|' + (d.items[0] ? d.items[0].name : '');
    if (NFC[k] !== undefined) return NFC[k];
    var all = 0, food = 0;
    d.items.forEach(function (it) { var v = (num(it.quantity) || 1) * (num(it.unit_price) || 0) || 1; all += v; if (mkCat(it.name) !== 'other') food += v; });
    var r = all > 0 && food / all < 0.2 && !/продукт\S* питан|питани[ея]|овощ|фрукт|молоч|мяс|рыб|бакале/i.test(String(d.title || ''));
    return (NFC[k] = r);
  }
  function secHtml() {
    var a = 0, b = 0; Object.keys(S.db).forEach(function (k) { if (nfOf(S.db[k])) b++; else a++; });
    if (!b && S.sec !== 'nf') return '';
    return '<div class="hst sec" data-sec><button data-sc="" class="' + (S.sec !== 'nf' ? 'on' : '') + '">Продукты<b>' + a + '</b></button>' +
      '<button data-sc="nf" class="' + (S.sec === 'nf' ? 'on' : '') + '" title="Хозтовары, инвентарь и прочее не из еды — закупочные цены только из интернета, со ссылкой где купить">Не продукты<b>' + b + '</b></button></div>';
  }
  function secCount() { var n = 0; Object.keys(S.db).forEach(function (k) { if (nfOf(S.db[k]) === (S.sec === 'nf')) n++; }); return n; }
  /* ───────── главная ───────── */
  function list() {
    var q = norm(S.q);
    return Object.keys(S.db).map(function (k) { return S.db[k]; }).filter(function (d) {
      if (nfOf(d) !== (S.sec === 'nf')) return false;
      if (S.hst === 'new') { if (!d.fresh) return false; } else if (S.hst && (d.status || '') !== (S.hst === '-' ? '' : S.hst)) return false;
      return !q || norm(d.title + ' ' + d.customer + ' ' + d.number + ' ' + (d.note || '')).indexOf(q) >= 0;
    }).map(function (d) { return { d: d, v: sortVal(d, S.sort) }; }).sort(function (a, b) {
      return sortCmp(a, b) || byDl(a.d, b.d);
    }).map(function (x) { return x.d; });
  }
  /* Сортировка расчётов на главной (VER 44): выбор запоминается на устройстве (fdc-sort). */
  var SORTS = [
    ['dl', 'Срок подачи — ближе'], ['new', 'Добавлены — новые'], ['old', 'Добавлены — старые'], ['upd', 'Изменены — недавно'],
    ['nmck', 'НМЦК — дороже'], ['nmcka', 'НМЦК — дешевле'], ['profit', 'Прибыль — больше'], ['margin', 'Маржа % — выше'], ['roi', 'ROI — выше'],
    ['ours', 'Наших позиций — больше'], ['prices', 'Цены заполнены — больше'], ['term', 'Контракт кончается — раньше'], ['az', 'По названию А–Я']
  ];
  function byDl(a, b) {
    var x = deadline(a.deadline), y = deadline(b.deadline), xl = x ? x.left : 9e15, yl = y ? y.left : 9e15;
    if ((xl < 0) !== (yl < 0)) return xl < 0 ? 1 : -1;
    if (xl < 0) return yl - xl;
    return xl - yl || String(b.updated).localeCompare(String(a.updated));
  }
  /* значение для сортировки: число (больше — выше) или null — в конец списка */
  function sortVal(d, k) {
    var t = function (s) { var v = new Date(s || '').getTime(); return isNaN(v) ? null : v; }, c;
    switch (k) {
      case 'new': return t(d.added || d.updated);
      case 'old': var o = t(d.added || d.updated); return o === null ? null : -o;
      case 'upd': return t(d.updated);
      case 'nmck': return num(d.nmck);
      case 'nmcka': var n = num(d.nmck); return n === null ? null : -n;
      case 'profit': c = calc(d); return c.known && !c.unv ? c.profit + (c.full ? 1e12 : 0) : null;
      case 'margin': c = calc(d); return c.known && !c.unv ? c.margin + (c.full ? 1e3 : 0) : null;
      case 'roi': c = calc(d); return c.roi === null || c.unv ? null : c.roi + (c.full ? 1e6 : 0);
      case 'ours': var v = vegOf(d); return v.items.length ? v.share * 1e12 + v.sum : 0;
      case 'prices': return d.items.length ? calc(d).known / d.items.length : null;
      case 'term': var m = termOf(d); return m ? -m.t : null;
      case 'az': return null;
    }
    return null;
  }
  function sortCmp(a, b) {
    var k = S.sort;
    if (!k || k === 'dl') return 0;
    if (k === 'az') return String(a.d.title || '').localeCompare(String(b.d.title || ''), 'ru');
    if (a.v === null && b.v === null) return 0;
    if (a.v === null) return 1; if (b.v === null) return -1;
    return b.v - a.v;
  }
  function sortHtml() {
    return '<label class="srt" title="Сортировка расчётов"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>' +
      '<select data-sort aria-label="Сортировка">' + SORTS.map(function (x) { return '<option value="' + x[0] + '"' + ((S.sort || 'dl') === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>';
  }
  /* плашка с тем, по чему сейчас отсортировано (если этого нет на карточке) */
  function sortPill(d) {
    var k = S.sort, c;
    if (k === 'margin') { c = calc(d); return c.known ? '<span class="pill so">маржа ' + fnum(c.margin * 100, 1) + '%' + (c.full ? '' : ' (не все цены)') + '</span>' : ''; }
    if (k === 'roi') { c = calc(d); return c.roi !== null ? '<span class="pill so">ROI ' + fnum(c.roi * 100, 0) + '%' + (c.full ? '' : ' (не все цены)') + '</span>' : ''; }
    if (k === 'term') { var m = termOf(d); return m ? '<span class="pill so" title="' + esc(m.src) + '">контракт до ' + esc(m.full) + '</span>' : ''; }
    if (k === 'upd' && d.updated) return '<span class="pill so">изменён ' + esc(dtRu(d.updated)) + '</span>';
    return '';
  }
  function cardHtml(d, i) {
    var c = calc(d), dl = deadline(d.deadline), share = d.items.length ? c.known / d.items.length : 0;
    return '<button class="card' + (dl && dl.cls === 'gone' ? ' gone' : '') + (d.fresh ? ' fresh' : '') + (d.status === 'skip' ? ' skip' : /^(go|sent|won)$/.test(d.status || '') ? ' sgo' : !d.status || d.status === 'think' ? ' snone' : '') + '" data-open="' + esc(d.number) + '" style="animation-delay:' + Math.min(i * 40, 400) + 'ms">' +
      '<div><div class="t">' + esc(d.title || 'Закупка ' + d.number) + '</div><div class="c">' + esc(d.customer || '№ ' + d.number) + '</div>' + (d.added ? '<div class="c dz">разбор ' + esc(dtRu(d.added)) + '</div>' : '') + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (d.fresh ? '<span class="pill nw" title="Добавил Claude, вы ещё не открывали"><i></i>Новый от Claude</span>' : '') + (dl ? '<span class="pill ' + dl.cls + '" title="' + esc(dl.full) + '">' + esc(dl.txt) + '</span>' : '') +
      '<span class="pill">−' + fnum(d.cut || 0, 1) + '%</span>' + sortPill(d) + (function () { var v = vegOf(d); return v.items.length && v.share < 0.999 ? '<span class="pill veg" title="Наши позиции (овощи, фрукты): ' + rub(v.sum) + (wWant(d) ? ' · следим за победителем' : '') + '">наши ' + fnum(v.share * 100, 0) + '%' + (wWant(d) ? ' ✓' : '') + '</span>' : ''; })() + (d.status ? '<span class="pill st ' + d.status + '">' + esc(ST_K[d.status]) + '</span>' : '') + (d.note ? '<span class="pill" title="' + esc(d.note) + '">заметка</span>' : '') + '</div>' +
      '<div class="nums"><div><small>НМЦК</small><b>' + rub(d.nmck) + '</b></div><div style="text-align:right"><small>' + (c.unv ? 'Цены не сверены' : c.full ? 'Прибыль' : 'Цены: ' + c.known + ' из ' + d.items.length) + '</small>' +
      (c.unv ? '<b class="neg">' + (c.chk.st === 'bad' ? 'не совпадают' : 'сверьте') + '</b>' : c.full ? '<b class="' + (c.profit < 0 ? 'neg' : 'pos') + '">' + rub(c.profit) + '</b>' : '<b class="mut">—</b>') + '</div></div>' +
      '<div class="prog"><i style="width:' + Math.round(share * 100) + '%"></i></div></button>';
  }
  function home(quiet) {
    S.cur = null; var main = $('#fdc-main'); if (!main) return;
    var ids = list(), all = Object.keys(S.db).length;
    var html = '<div class="pg' + (quiet ? '' : S.dir < 0 ? ' back' : '') + '"' + (quiet ? ' style="animation:none"' : '') + '><div class="w">' +
      '<div class="drop" data-drop><div class="ic">' + IC.up + '</div><b>Загрузите архив или файл закупки</b><div class="mut">Архивы .zip из ЕИС или файлы .json от Claude / ChatGPT — можно несколько сразу</div>' +
      '<div class="row"><button class="btn pri" data-pick>' + IC.up.replace('width="24" height="24"', 'width="17" height="17"') + 'Выбрать файл</button><button class="btn sec" data-paste>' + IC.paste + 'Вставить текст</button></div>' +
      appHint() +
      '<div class="aihome">' + (aiOn() ? '<span class="dt on"></span>Разбор ИИ подключён · <button class="lnkb" data-aiset>настройки</button>' : '<span class="dt"></span>Разбор ИИ для архивов 223-ФЗ · <button class="lnkb" data-aiset>подключить Claude</button>') + '</div>' +
      '<input type="file" accept=".json,application/json,.txt,.zip,application/zip" multiple hidden data-file></div>' +
      (all ? secHtml() + '<div class="bar"><h2>' + (S.sec === 'nf' ? 'Не продукты' : 'Расчёты') + ' <span class="mut" style="font-weight:600">' + secCount() + '</span></h2>' +
        (all > 1 ? sortHtml() : '') + (all > 4 ? '<label class="find">' + IC.find + '<input class="inp" data-q placeholder="Поиск по названию или заказчику" value="' + esc(S.q) + '"></label>' : '') + '</div>' +
        hstHtml() + '<div class="grid" data-grid>' + (ids.length ? ids.map(cardHtml).join('') : '<div class="empty">Ничего не нашлось</div>') + '</div>' :
        '<div class="empty">Здесь появятся ваши расчёты.<br>Сохраняются на этом устройстве' + (connected() ? ' и в таблице «Контракты ФД»' : '') + '.</div>') +
      '</div></div>';
    main.innerHTML = html;
    if (quiet) $$('.card', main).forEach(function (c) { c.style.animation = 'none'; });
    var fi = $('[data-file]'), dz = $('[data-drop]');
    $('[data-pick]').onclick = function () { fi.click(); };
    fi.onchange = function () { readFiles(fi.files); fi.value = ''; };
    $('[data-paste]').onclick = pasteDlg;
    $('[data-aiset]').onclick = function () { aiDlg(); };
    var ib = $('[data-inst]'); if (ib) ib.onclick = function () { if (!S.bip) return; S.bip.prompt(); S.bip.userChoice.then(function (r) { if (r && r.outcome === 'accepted') toast('Приложение «Контракты» установлено'); S.bip = null; home(true); }); };
    ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function () { dz.classList.add('on'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { dz.addEventListener(ev, function () { dz.classList.remove('on'); }); });
    var so = $('[data-sort]');
    if (so) so.onchange = function () {
      S.sort = so.value; ls('fdc-sort', S.sort === 'dl' ? null : S.sort);
      var g = $('[data-grid]'), l = list(); g.innerHTML = l.length ? l.map(cardHtml).join('') : '<div class="empty">Ничего не нашлось</div>'; bindCards();
    };
    var qi = $('[data-q]');
    if (qi) qi.oninput = function () {
      S.q = qi.value; var g = $('[data-grid]'), l = list();
      g.innerHTML = l.length ? l.map(cardHtml).join('') : '<div class="empty">Ничего не нашлось</div>'; bindCards();
    };
    bindCards();
    ticker();
    stSet(null);
    fpWatch(dz, IC.up.replace('width="24" height="24"', 'width="16" height="16"') + '<b>Загрузить файл закупки</b>', '', function () { fi.click(); });
  }
  function hstHtml() {
    var n = {}, all = 0, fr = 0; Object.keys(S.db).forEach(function (k) { if (nfOf(S.db[k]) !== (S.sec === 'nf')) return; var s = S.db[k].status || '-'; n[s] = (n[s] || 0) + 1; all++; if (S.db[k].fresh) fr++; });
    var keys = ST.map(function (x) { return x[0]; }).filter(function (k) { return n[k]; });
    if (!keys.length && !fr) return '';
    if (S.hst === 'new' ? !fr : S.hst && !n[S.hst]) S.hst = '';
    return '<div class="hst" data-hst>' + '<button data-h="" class="' + (!S.hst ? 'on' : '') + '">Все<b>' + all + '</b></button>' +
      (fr ? '<button data-h="new" class="nw' + (S.hst === 'new' ? ' on' : '') + '">Новые от Claude<b>' + fr + '</b></button>' : '') +
      keys.map(function (k) { return '<button data-h="' + k + '" class="' + k + (S.hst === k ? ' on' : '') + '">' + ST_K[k] + '<b>' + n[k] + '</b></button>'; }).join('') +
      (n['-'] ? '<button data-h="-" class="' + (S.hst === '-' ? 'on' : '') + '">Без статуса<b>' + n['-'] + '</b></button>' : '') + '</div>';
  }
  function bindCards() {
    $$('[data-sc]').forEach(function (b) { b.onclick = function () { S.sec = b.getAttribute('data-sc'); ls('fdc-sec', S.sec || null); S.hst = ''; home(true); }; });
    $$('[data-h]').forEach(function (b) { b.onclick = function () { S.hst = b.getAttribute('data-h'); $$('[data-h]').forEach(function (x) { x.classList.toggle('on', x === b); }); var g = $('[data-grid]'), l = list(); g.innerHTML = l.length ? l.map(cardHtml).join('') : '<div class="empty">Ничего не нашлось</div>'; bindCards(); }; }); $$('[data-open]').forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-open')); }; }); }

  /* ───────── расчёт контракта ───────── */
  function view(id, quiet) {
    var d = S.db[id]; if (!d) return go('');
    if (S.cur !== id) { S.tz = {}; if (!quiet) S.histNew = id; }
    S.cur = id;
    if (d.fresh) { delete d.fresh; touch(d); }
    var main = $('#fdc-main'), dl = deadline(d.deadline), c = calc(d);
    var url = d.url || 'https://zakupki.gov.ru/epz/order/extendedsearch/results.html?searchString=' + encodeURIComponent(d.number);
    main.innerHTML = '<div class="pg' + (quiet ? '' : S.dir < 0 ? ' back' : '') + '"' + (quiet ? ' style="animation:none"' : '') + '><div class="w">' +
      '<button class="backl" data-back>' + IC.back + 'Все расчёты</button>' +
      '<div class="head"><div class="tx"><h1>' + esc(d.title || 'Закупка ' + d.number) + '</h1><div class="meta">' +
      (d.customer ? '<span>' + esc(d.customer) + '</span>' : '') + '<span class="numc"><a class="lnk" href="' + esc(url) + '" target="_blank" rel="noopener">№ ' + esc(d.number) + '</a><button data-cpn title="Скопировать номер (только цифры)" aria-label="Скопировать номер">' + IC.cp + '</button></span>' +
 (d.added ? '<span class="dz" title="Когда закупка добавлена на сайт">разбор ' + esc(dtRu(d.added)) + '</span>' : '') +
      '<span data-stp class="pill st ' + (d.status || '') + '"' + (d.status ? '' : ' hidden') + '>' + esc(ST_K[d.status] || '') + '</span></div></div>' +
      '<button class="hbtn" data-info><i class="vd ' + esc(d.info && d.info.verdict && d.info.verdict.level || '') + '"></i>' + IC.info + 'Описание</button>' +
      (d.info && d.info.src === 'ai' ? '' : '<button class="hbtn ai" data-ai>' + IC.ai + 'Разбор ИИ</button>') +
      '<button class="ib" data-sum title="Скопировать сводку для MAX">' + IC.cp + '</button>' +
      '<button class="ib" data-exp title="Скачать файл с моими ценами">' + IC.dl + '</button><button class="ib" data-del title="Удалить расчёт">' + IC.del + '</button></div>' +
      kfHtml(d, dl) + wStripHtml(d) + stHtml(d) + outHtml(d) +
      '<section class="panel" style="' + (quiet ? 'animation:none' : '') + '">' +
      '<div class="cutrow"><span class="l">Снижение на торгах</span><label class="cutbox"><input data-cutn inputmode="decimal" value="' + fnum(d.cut || 0, 1) + '">%</label>' +
      '<div class="quick">' + [0, 5, 10, 15, 20, 25, 30].map(function (v) { return '<button data-q="' + v + '">' + v + '%</button>'; }).join('') + '</div></div>' +
      '<div class="rng"><div class="tr"></div><div class="be" data-be></div><input type="range" min="0" max="50" step="0.5" value="' + Math.min(50, d.cut || 0) + '" data-cut aria-label="Снижение"></div>' +
      '<div class="scale"><span>0%</span><span>10%</span><span>20%</span><span>30%</span><span>40%</span><span>50%</span></div>' +
      '<div class="bel" data-bel></div><div class="advc" data-advc></div><div class="tgm" data-tgm></div><div class="hcb" data-hc></div>' +
      '<div class="tiles">' +
      '<label class="tile edit" title="Можно вписать цену, по которой готовы подписать контракт"><small>Цена контракта</small><div class="tin"><input data-price inputmode="decimal"><span>₽</span></div><em data-k1></em></label>' +
      '<button class="tile" data-t="tax"><small data-taxl>Налог</small><b data-v="tax"></b><em>с суммы контракта</em></button>' +
      '<button class="tile" data-t="cost"><small>Закупка</small><b data-v="cost"></b><em data-k3></em></button>' +
      '<button class="tile big" data-t="profit"><small data-pl>Прибыль</small><b data-v="profit"></b><em data-v="margin"></em><em class="roi" data-v="roi" title="Сколько процентов прибыли на вложенные деньги: прибыль ÷ закупка"></em></button>' +
      '</div><div class="pm" data-pm></div><div data-warn></div></section>' +
      '<div class="lhd"><h2>Позиции <span class="mut" style="font-weight:600">' + d.items.length + '</span></h2>' +
      '<button class="btn sec cpl" data-cpl title="Скопировать список товаров для закупщика">' + IC.cp + '<span>Список</span></button>' +
      (d.items.length > 1 ? lsHtml() : '') +
      '<div class="seg" data-seg><i></i><button data-f="all">Все</button><button data-f="miss">Без цены<b data-cnt="miss"></b></button><button data-f="minus">В минус<b data-cnt="minus"></b></button></div></div>' +
      '<div class="lines" data-lines></div>' +
      '<p class="mut sm" style="margin-top:14px">Налог ' + fnum(c.tax * 100, 1) + '% считается с полной суммы контракта, НДС не вычитается, доставка в расчёт не входит. Расчёт сохраняется сам' + (connected() ? ' — на этом устройстве и в таблице.' : ' на этом устройстве.') + '</p>' +
      '</div></div>';
    if (quiet) $$('.panel', main).forEach(function (p) { p.style.animation = 'none'; });
    var cutR = $('[data-cut]'), cutN = $('[data-cutn]'), priceI = $('[data-price]');
    moneyIn(priceI);
    var setCut = function (v, from) {
      v = Math.max(0, Math.min(99, Math.round(v * 10) / 10)); d.cut = v;
      if (from !== 'r') cutR.value = Math.min(50, v);
      if (from !== 'n') cutN.value = fnum(v, 1);
      upd(from); touchSoon(d); lsSoon();
    };
    S.setCut = setCut;
    cutR.oninput = function () { setCut(Number(cutR.value), 'r'); };
    cutN.oninput = function () { var v = num(cutN.value); if (v !== null) setCut(v, 'n'); };
    cutN.onblur = function () { cutN.value = fnum(d.cut, 1); };
    $$('[data-q]', main.querySelector('.quick')).forEach(function (b) { b.onclick = function () { setCut(Number(b.getAttribute('data-q'))); }; });
    priceI.oninput = function () { var v = num(priceI.value), cc = calc(d); if (cc.um) return; if (v !== null && cc.sum > 0) setCut((1 - v / cc.sum) * 100, 'p'); };
    priceI.onblur = function () { upd(); };
    [priceI, cutN].forEach(function (i) { i.onkeydown = function (e) { if (e.key === 'Enter') i.blur(); }; });
    $('[data-back]').onclick = function () { go(''); }; backStick();
    $('[data-exp]').onclick = function () { exportFile(d); };
    $('[data-info]').onclick = function () { infoDlg(d); };
    $('[data-del]').onclick = function () { delDlg(d); };
    var aib = $('[data-ai]'); if (aib) aib.onclick = function () { aiStart(d); };
    wStripBind(d); outBind(d);
    $('[data-sum]').onclick = function () { copyText(sumText(d), 'Сводка скопирована — вставьте в MAX'); };
    $('[data-cpn]').onclick = function () { var n = String(d.number).replace(/\D/g, '') || String(d.number); copyText(n, 'Номер скопирован: ' + n); };
    $('[data-cpl]').onclick = function () { copyText(listText(d), 'Список товаров скопирован'); };
    var i2 = $('[data-info2]'); if (i2) i2.onclick = function () { infoDlg(d); };
    var nt = $('[data-note]'), ntFit = function () { nt.style.height = '34px'; nt.style.height = Math.min(240, nt.scrollHeight + 2) + 'px'; };
    nt.oninput = function () { d.note = nt.value.slice(0, 2000); ntFit(); touchSoon(d); }; ntFit();
    $$('[data-t]').forEach(function (b) { b.onclick = function () { tileDlg(b.getAttribute('data-t')); }; });
    $$('[data-f]').forEach(function (b) { b.onclick = function () { S.filter = b.getAttribute('data-f'); lines(true); seg(); }; });
    var lso = $('[data-lsort]'); if (lso) lso.onchange = function () { lsSet(lso.value); };
    var lsr = $('[data-lsre]'); if (lsr) lsr.onclick = function () { lines(true); };
    S.filter = S.filter || 'all';
    lines(!quiet); upd(); seg(true);
    ticker();
    if (S.histNew === id) { S.histNew = null; histAdd(d); }
    stSet(d);
    fpWatch($('.tiles', main), S.fpHtml || '', S.fpCls || '', function () { $('.panel').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); });
  }
  /* Главное на виду: срок подачи, до какого числа контракт, куда возить */
  function kfHtml(d, dl) {
    var t = termOf(d), pts = points(d), more = pts.length > 3 ? pts.length - 3 : 0;
    var IC_MAP = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
    var IC_RT = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16"/></svg>';
    return '<section class="kf">' +
      '<div class="kc' + (dl ? ' ' + dl.cls : '') + '"><small>Подача заявок до</small><b>' + (dl ? esc(dl.full) : '—') + '</b><em>' + (dl ? esc(dl.txt) : 'нет в файле') + '</em></div>' +
      '<div class="kc' + (t && t.gone ? ' gone' : '') + '"' + (t ? ' title="' + esc(t.src) + '"' : '') + '><small>Контракт действует до</small><b>' + (t ? esc(t.full) : '—') + '</b><em>' + (t ? esc(t.txt) : 'срок не указан — см. «Описание»') + '</em></div>' +
      '<div class="kc ad"><small>' + (pts.length ? 'Доставка · ' + pts.length + ' ' + plural(pts.length, 'адрес', 'адреса', 'адресов') : 'Доставка') + '</small>' +
      (pts.length ? pts.slice(0, 3).map(function (p, j) {
        return '<div class="ar"><span class="no">' + (j + 1) + '</span><div class="at"><b>' + esc(p.address || p.name) + '</b>' + (p.name && p.address || p.note ? '<span>' + esc([p.address ? p.name : '', p.note].filter(Boolean).join(' · ')) + '</span>' : '') + '</div>' +
          '<a class="ya" href="' + esc(yMap(p)) + '" target="_blank" rel="noopener" title="Открыть в Яндекс Картах">' + IC_MAP + '<span>Карта</span></a>' +
          '<a class="ya" href="' + esc(yRoute([p])) + '" target="_blank" rel="noopener" title="Маршрут от Мелитопольской, 1к2с2 в Яндекс Картах">' + IC_RT + '<span>Маршрут</span></a></div>';
      }).join('') + '<div class="arf">' + (more ? '<button class="lnkb" data-info2>ещё ' + more + ' ' + plural(more, 'адрес', 'адреса', 'адресов') + ' — в «Описании»</button>' : '') +
        (pts.length > 1 ? '<a class="lnkb" href="' + esc(yRoute(pts.slice(0, 8))) + '" target="_blank" rel="noopener">Маршрут по всем адресам ↗</a>' : '') + '</div>'
        : '<div class="mut sm" style="margin-top:6px">Адреса нет в файле — нажмите «Разбор ИИ» или пришлите архив в Claude.</div>') +
      '</div></section>';
  }
  function stHtml(d) {
    return '<div class="strow">' +
      '<textarea class="inp nt" data-note rows="1" placeholder="Заметка: с кем говорил, что уточнить, решение…">' + esc(d.note || '') + '</textarea></div>';
  }
  /* Сводка для MAX */
  function sumText(d) {
    var c = calc(d), dl = deadline(d.deadline), t = termOf(d), pts = points(d), L = [];
    L.push((d.title || 'Закупка') + ' — № ' + d.number);
    if (d.customer) L.push('Заказчик: ' + d.customer);
    L.push('НМЦК: ' + rub(d.nmck));
    if (dl) L.push('Подача до: ' + dl.full + ' (' + dl.txt + ')');
    if (t) L.push('Контракт до: ' + t.full);
    if (d.status) L.push('Статус: ' + ST_K[d.status]);
    L.push('');
    if (c.um) L.push('Цена за единицу: снижение ' + fnum(d.cut || 0, 1) + '% · количество не указано — выручка по заявкам ≈ ' + rub(c.rev) + ' (' + fnum(c.um.use, 0) + '% от НМЦК)');
    else L.push('Снижение ' + fnum(d.cut || 0, 1) + '% → цена ' + rub(c.rev));
    L.push('Закупка: ' + rub(c.cost) + (c.full ? '' : ' (цены у ' + c.known + ' из ' + d.items.length + ')') + ' · налог ' + fnum(c.tax * 100, 1) + '%: ' + rub(c.taxSum));
    if (c.unv) L.push('⚠ Цены за единицу не сверены с извещением — прибыль не считаю, заявку не подавать до сверки.');
    else L.push('Прибыль: ' + rub(c.profit) + ' · маржа ' + fnum(c.margin * 100, 1) + '%' + (c.roi !== null ? ' · ROI ' + fnum(c.roi * 100, 1) + '% на вложенные' : ''));
    var mo = monthsOf(d); if (mo) L.push('В месяц (' + mo.n + ' мес.): чистыми ' + rub(c.profit / mo.n) + ' · закупка ' + rub(c.cost / mo.n));
    if (c.be !== null) L.push(c.be > 0 ? 'Без убытка можно снижать до ' + fnum(Math.floor(c.be * 1000) / 10, 1) + '%' + (c.um ? '' : ' (мин. цена ' + rub(c.sum * (1 - c.be)) + ')') : 'Убыток даже без снижения');
    if (pts.length) { L.push(''); L.push('Доставка:'); pts.forEach(function (p, j) { L.push((j + 1) + ') ' + (p.address || p.name) + (p.note ? ' — ' + p.note : '')); }); }
    if (d.note) { L.push(''); L.push('Заметка: ' + d.note); }
    if (d.url) { L.push(''); L.push(d.url); }
    return L.join('\n');
  }
  function listText(d) {
    return (d.title || 'Закупка № ' + d.number) + '\n' + d.items.map(function (it, j) { return (j + 1) + '. ' + it.name + ' — ' + qty(it.quantity) + ' ' + it.unit + (it.purchase_price !== null ? ' (закупка ' + rubk(it.purchase_price) + ')' : ''); }).join('\n');
  }
  function touchSoon(d) { clearTimeout(S.timers.t); S.timers.t = setTimeout(function () { touch(d); }, 500); }
  function seg(instant) {
    var g = $('[data-seg]'); if (!g) return;
    var on = $('[data-f="' + S.filter + '"]', g) || $('[data-f]', g), i = $('i', g);
    $$('button', g).forEach(function (b) { b.classList.toggle('on', b === on); });
    if (instant) { i.style.transition = 'none'; }
    i.style.width = on.offsetWidth + 'px'; i.style.transform = 'translateX(' + (on.offsetLeft - 3) + 'px)';
    if (instant) { void i.offsetWidth; i.style.transition = ''; }
  }
  /* Сортировка позиций в расчёте (VER 68): выбор запоминается на устройстве (fdc-lsort). Порядок в самом расчёте
     (d.items, файл, список для закупщика) не меняется — только показ. LCOL — нажатие на заголовок столбца. */
  var LSORTS = [
    ['doc', 'Как в закупке'], ['az', 'Название А–Я'], ['za', 'Название Я–А'],
    ['price', 'НМЦК за ед. — дороже'], ['pricea', 'НМЦК за ед. — дешевле'], ['buy', 'Закупка за ед. — дороже'], ['buya', 'Закупка за ед. — дешевле'],
    ['sum', 'Сумма позиции — больше'], ['suma', 'Сумма позиции — меньше'], ['qty', 'Количество — больше'], ['qtya', 'Количество — меньше'],
    ['pr', 'Прибыль — больше'], ['pra', 'Прибыль — сначала убыток'], ['mar', 'Маржа % — выше'], ['mara', 'Маржа % — ниже']
  ];
  var LCOL = { name: ['az', 'za'], qty: ['qty', 'qtya'], price: ['price', 'pricea'], buy: ['buy', 'buya'], pr: ['pr', 'pra'] };
  function lsHtml() {
    return '<label class="srt' + (S.lsort !== 'doc' ? ' act' : '') + '" title="Сортировка позиций">' + IC.sort +
      '<select data-lsort aria-label="Сортировка позиций">' + LSORTS.map(function (x) { return '<option value="' + x[0] + '"' + (S.lsort === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>' +
      '<button class="lsre" data-lsre hidden title="Цены изменились — расставить строки заново">' + IC.sort + '<span>Обновить порядок</span></button>';
  }
  function lsSet(k) {
    S.lsort = k; ls('fdc-lsort', k === 'doc' ? null : k);
    var so = $('[data-lsort]'); if (so) { so.value = k; so.parentNode.classList.toggle('act', k !== 'doc'); }
    lines(true);
  }
  /* номера строк в нужном порядке; без значения (нет цены, прибыль не считается) — всегда в конце */
  function lsOrder(d, c) {
    var k = S.lsort, ix = d.items.map(function (x, i) { return i; });
    if (!k || k === 'doc') return ix;
    if (k === 'az' || k === 'za') {
      var nm = d.items.map(function (it) { return String(it.name || '').replace(/^[^0-9a-zа-яё]+/i, ''); });
      return ix.sort(function (a, b) { return nm[a].localeCompare(nm[b], 'ru', { numeric: true }) * (k === 'za' ? -1 : 1) || a - b; });
    }
    var asc = /a$/.test(k), f = asc ? k.slice(0, -1) : k;
    var v = d.items.map(function (it, i) {
      var l = c.lines[i], x = f === 'price' ? num(it.unit_price) : f === 'buy' ? it.purchase_price : f === 'sum' ? l.base :
        f === 'qty' ? (l.vol !== undefined ? l.vol : num(it.quantity)) : c.unv ? null : f === 'pr' ? l.pr : l.m;
      return typeof x === 'number' && isFinite(x) ? x : null;
    });
    return ix.sort(function (a, b) {
      if (v[a] === null || v[b] === null) return v[a] === v[b] ? a - b : v[a] === null ? 1 : -1;
      return (asc ? v[a] - v[b] : v[b] - v[a]) || a - b;
    });
  }
  /* строки стоят не по порядку? (цену вписали — строка сама не прыгает из-под рук, появляется «Обновить порядок») */
  function lsStale(d, c) {
    if (!S.lsort || S.lsort === 'doc') return false;
    var now = $$('.lr[data-i]').map(function (r) { return Number(r.getAttribute('data-i')); });
    var want = lsOrder(d, c).filter(function (i) { return now.indexOf(i) >= 0; });
    return now.join() !== want.join();
  }
  /* снижение меняют ползунком, вне таблицы — порядок обновляется сам */
  function lsSoon() {
    clearTimeout(S.timers.ls);
    S.timers.ls = setTimeout(function () {
      var d = S.db[S.cur], box = $('[data-lines]'); if (!d || !box || box.contains(document.activeElement)) return;
      if (lsStale(d, calc(d))) lines(false);
    }, 450);
  }
  function lsTh(col, t, right) {
    var p = LCOL[col], on = p.indexOf(S.lsort), asc = on >= 0 && (S.lsort === 'az' || /a$/.test(S.lsort) && S.lsort !== 'za');
    return '<div' + (right ? ' class="r"' : '') + '><button class="ths' + (on >= 0 ? ' on' : '') + (asc ? ' up' : '') + '" data-lcol="' + col + '" title="Сортировать: ' + esc(t.toLowerCase().replace('нмцк', 'НМЦК')) + '">' + t + IC.sdn + '</button></div>';
  }
  function lineVisible(it, l) {
    if (S.filter === 'miss') return it.purchase_price === null;
    if (S.filter === 'minus') return l.pr !== null && l.pr < 0;
    return true;
  }
  function srcHtml(it) {
    if (it.purchase_price === null) {
      var n = S.idx.length ? suggest(it, '', '', 5).length : 0;
      if (S.cur && nfOf(S.db[S.cur])) return '<button class="src find" data-pick><i class="d"></i><span>Найти цену в интернете</span></button>';
      return '<button class="src find" data-pick><i class="d"></i><span>' + (S.idx.length ? (n ? 'Подобрать · похожих ' + n + (n >= 5 ? '+' : '') : 'Найти цену') : 'Найти цену') + '</span></button>';
    }
    var s = it.src || { kind: 'hand' };
    var txt = s.kind === 'file' ? 'Из файла' : s.kind === 'hand' ? 'Вручную' : s.kind === 'web' ? s.name : s.kind === 'book' ? 'Моя цена' + (norm(s.name) !== norm(it.name) ? ': ' + s.name : '') : (s.auto ? 'Проверьте: ' : '') + s.name;
    var sub = s.kind === 'web' ? (it.web && it.web.n ? 'медиана по ' + it.web.n + ' · ' : '') + 'найдено ' + dRu(s.date) : s.kind === 'own' || s.kind === 'vend' ? s.who + (s.date ? ' · ' + dRu(s.date) : '') : s.kind === 'book' ? 'запомнена' + (s.date ? ' ' + dRu(s.date) : '') : '';
    var ubad = !s.conv && s.unit && it.unit && unitN(s.unit) !== unitN(it.unit);
    var warn = ubad ? ' title="Единица цены — «' + esc(s.unit) + '», в закупке — «' + esc(it.unit) + '»"' : ' title="' + esc(txt) + '"';
    return '<button class="src' + (s.auto ? ' auto' : '') + '" data-pick' + warn + '><i class="d"></i><div style="min-width:0"><span>' + esc(txt) + '</span>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></button>' +
      (s.kind === 'web' && /^https?:\/\//i.test(s.url || '') ? '<a class="buy" href="' + esc(s.url) + '" target="_blank" rel="noopener" title="Где купить: ' + esc(s.url) + '">Где купить: ' + esc(s.shop || webHost(s.url)) + ' ↗</a>' : '') +
      (s.conv ? '<span class="cvn">пересчёт: ' + esc(s.conv) + '</span>' : ubad ? '<span class="ul">цена за «' + esc(s.unit) + '», нужна за «' + esc(it.unit) + '»</span>' : '');
  }
  function lines(anim) {
    var d = S.db[S.cur], box = $('[data-lines]'); if (!d || !box) return;
    var c = calc(d), rows = [], j = 0;
    lsOrder(d, c).forEach(function (i) {
      var it = d.items[i];
      if (!lineVisible(it, c.lines[i])) return;
      rows.push('<div class="lr' + (anim ? ' in' : '') + '" data-i="' + i + '" style="' + (anim ? 'animation-delay:' + Math.min(j++ * 25, 350) + 'ms' : '') + '">' +
        '<div class="c1 nm">' + esc(it.name) + (it.note ? '<small>' + esc(it.note) + '</small>' : '') +
        (it.spec ? '<button class="tzb' + (S.tz[i] ? ' on' : '') + '" data-tz>Требования ТЗ ' + IC.down + '</button>' : '') + '</div>' +
        '<div class="c2"><span class="lb">Количество</span>' + (it.qe && c.um ? '<div class="qew"><input class="mi qi" data-qi inputmode="decimal" value="' + (qTyped(it) ? esc(qty(it.quantity)) : '') + '" placeholder="' + esc(qty(Math.round(c.lines[i].vol))) + '"><span>' + esc(it.unit) + '</span></div><small class="qen" data-qv title="Сколько привезёте за выручку этой позиции при текущем снижении">' + (qTyped(it) ? 'примерно' : 'по деньгам') + '</small>' :
          it.qe ? '<div class="qew"><input class="mi qi" data-qi inputmode="decimal" value="' + esc(qty(it.quantity)) + '"><span>' + esc(it.unit) + '</span></div><small class="qen" title="Заказчик не указал количество — впишите своё">примерно</small>' : qty(it.quantity) + ' ' + esc(it.unit)) + '</div>' +
        '<div class="c3 r"><span class="lb">НМЦК за ед.</span>' + rubk(it.unit_price) + '<div class="n2" data-after></div></div>' +
        '<div class="c4 pp"><span class="lb">Закупка за ед.</span><div class="miw"><input class="mi" data-pp inputmode="decimal" placeholder="нет цены" value="' + moneyShow(it.purchase_price) + '"></div><div data-src>' + srcHtml(it) + '</div></div>' +
        '<div class="c5 r pr"><span class="lb">Прибыль по строке</span><b data-lp></b><div class="n2" data-lm></div><div class="mb"><i data-lb></i></div></div>' +
        (it.spec ? '<div class="c6 tzw' + (S.tz[i] ? ' on' : '') + '"><div><div class="tz">' + esc(it.spec) + '</div></div></div>' : '') + '</div>');
    });
    box.innerHTML = '<div class="lr th">' + lsTh('name', 'Товар') + lsTh('qty', 'Количество') + lsTh('price', 'НМЦК за ед.', 1) + lsTh('buy', 'Закупка за ед.') + lsTh('pr', 'Прибыль по строке', 1) + '</div>' +
      (rows.length ? rows.join('') : '<div class="empty">' + (S.filter === 'miss' ? 'Все цены заполнены' : 'Убыточных позиций нет') + '</div>');
    $$('.lr[data-i]', box).forEach(bindLine);
    $$('[data-lcol]', box).forEach(function (b) {
      b.onclick = function () {
        var col = b.getAttribute('data-lcol'), p = LCOL[col], n = p.indexOf(S.lsort);
        lsSet(n < 0 ? p[0] : n === 0 ? p[1] : 'doc');
        var nb = $('[data-lcol="' + col + '"]'); if (nb) nb.focus({ preventScroll: true });
      };
    });
    updLines();
  }
  function bindLine(row) {
    var d = S.db[S.cur], i = Number(row.getAttribute('data-i')), it = d.items[i], inp = $('[data-pp]', row);
    moneyIn(inp);
    var qi = $('[data-qi]', row);
    if (qi) {
      qi.oninput = function () {
        var v = num(qi.value);
        if (v && v > 0) { it.quantity = v; it.qu = 1; upd(); touchSoon(d); }
        else if (!qi.value.trim() && qTyped(it) && qMode(d)) { delete it.qu; it.quantity = 1; upd(); touchSoon(d); }
      };
      qi.onblur = function () { if (qMode(d)) { qi.value = qTyped(it) ? qty(it.quantity) : ''; return; } qi.value = qty(it.quantity); };
      qi.onfocus = function () { qi.select(); };
      qi.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); var nx = row.nextElementSibling; while (nx && !$('[data-qi]', nx)) nx = nx.nextElementSibling; if (nx) $('[data-qi]', nx).focus(); else qi.blur(); } };
    }
    var tb = $('[data-tz]', row);
    if (tb) tb.onclick = function () { S.tz[i] = !S.tz[i]; tb.classList.toggle('on', S.tz[i]); $('.tzw', row).classList.toggle('on', S.tz[i]); };
    inp.oninput = function () {
      var v = num(inp.value);
      it.purchase_price = v === null ? null : v;
      if (v === null) { delete it.src; it.noAuto = true; } else { it.src = { kind: 'hand' }; delete it.noAuto; bookFromInput(d, it); }
      $('[data-src]', row).innerHTML = srcHtml(it); bindPick(row);
      upd(); touchSoon(d);
    };
    inp.onblur = function () { inp.value = moneyShow(it.purchase_price); setTimeout(function () { if (!document.body.contains(row)) return; $('[data-src]', row).innerHTML = srcHtml(it); bindPick(row); }, 1300); if (S.filter !== 'all') { lines(false); seg(); } };
    inp.onkeydown = function (e) {
      if (e.key !== 'Enter') return; e.preventDefault();
      var nx = row.nextElementSibling; while (nx && !$('[data-pp]', nx)) nx = nx.nextElementSibling;
      if (nx) { var ni = $('[data-pp]', nx); ni.focus(); ni.select(); } else inp.blur();
    };
    bindPick(row);
  }
  function bindPick(row) { var b = $('[data-pick]', row); if (b) b.onclick = function () { pickDlg(Number(row.getAttribute('data-i'))); }; }
  function upd(from) {
    var d = S.db[S.cur]; if (!d) return;
    var c = calc(d), M = $('#fdc-main');
    var bePct = c.be === null ? null : c.be * 100;
    /* полоса снижения: до точки безубыточности — цвет бренда, дальше — красный */
    var p = Math.min(50, d.cut) / 50 * 100, b = bePct === null ? 101 : Math.max(0, Math.min(100, bePct / 50 * 100));
    var tr = $('.rng .tr', M), ac = '#161616', bad = '#B5361F';
    tr.style.background = p <= b ? 'linear-gradient(90deg,' + ac + ' 0 ' + p + '%,#EFEFEA ' + p + '% ' + Math.min(b, 100) + '%,#F6DCD9 ' + Math.min(b, 100) + '% 100%)'
      : 'linear-gradient(90deg,' + ac + ' 0 ' + b + '%,' + bad + ' ' + b + '% ' + p + '%,#F6DCD9 ' + p + '% 100%)';
    var be = $('[data-be]', M); be.style.left = Math.min(100, b) + '%'; be.style.opacity = bePct === null || bePct > 50 || bePct < 0 ? '0' : '.7';
    var bel = $('[data-bel]', M);
    if (c.full && c.um) {
      bel.innerHTML = bePct <= 0 ? '<span class="neg">Убыток даже без снижения — закупка дороже, чем платит заказчик.</span>' :
        'Без убытка можно снижать цены за единицу до <b>' + fnum(Math.floor(bePct * 10) / 10, 1) + '%</b> · сумма контракта остаётся <b>' + rub(c.um.nmck) + '</b>, за неё повезёте больше товара';
    } else if (c.full) {
      bel.innerHTML = bePct <= 0 ? '<span class="neg">Убыток даже без снижения — закупка дороже контракта.</span>' :
        'Без убытка можно снижать до <b>' + fnum(Math.floor(bePct * 10) / 10, 1) + '%</b> · минимальная цена <b>' + rub(c.sum * (1 - bePct / 100)) + '</b>';
    } else bel.innerHTML = '<span>Не хватает закупочных цен у ' + c.miss + ' ' + plural(c.miss, 'позиции', 'позиций', 'позиций') + ' — порог без убытка появится, когда заполните все.</span>';
    var ac = $('[data-advc]', M);
    if (ac) { var ah = advCalcHtml(d, c); if (ac._h !== ah) { ac._h = ah; ac.innerHTML = ah; var ab = $('[data-advset]', ac); if (ab) ab.onclick = function () { if (S.setCut) S.setCut(Number(ab.getAttribute('data-advset'))); }; } }
    hcUpd(d, M);
    var tg = $('[data-tgm]', M), th = '';
    if (c.full && c.sum > 0) {
      th = '<span>Нужна маржа:</span>' + [5, 10, 15, 20].map(function (m) {
        var cut = c.cutFor(m / 100) * 100;
        cut = Math.floor(cut * 10) / 10;
        return cut < 0 ? '<button disabled title="Не получится даже без снижения">' + m + '% · нельзя</button>' : '<button data-tg="' + cut + '" title="Снижение до ' + fnum(cut, 1) + '% даст маржу ' + m + '%">' + m + '% → до −' + fnum(cut, 1) + '%</button>';
      }).join('');
    }
    if (tg._h !== th) { tg._h = th; tg.innerHTML = th; $$('[data-tg]', tg).forEach(function (b) { b.onclick = function () { if (S.setCut) S.setCut(Number(b.getAttribute('data-tg'))); }; }); }
    var priceI = $('[data-price]', M);
    priceI.readOnly = !!c.um;
    if (from !== 'p' && document.activeElement !== priceI) priceI.value = moneyShow(Math.round(c.rev));
    priceI.classList.toggle('long', priceI.value.length > 9);
    if (c.um) $('[data-k1]', M).textContent = 'по заявкам: ' + fnum(c.um.use, 0) + '% от ' + rub(c.um.nmck);
    else $('[data-k1]', M).textContent = Math.abs(c.sum - d.nmck) > Math.max(1, d.nmck * 0.002) ? 'позиции ' + rub(c.sum) + ', НМЦК ' + rub(d.nmck) : 'НМЦК ' + rub(d.nmck);
    $('[data-taxl]', M).textContent = 'Налог ' + fnum(c.tax * 100, 1) + '%';
    tw($('[data-v="tax"]', M), c.taxSum, rub);
    tw($('[data-v="cost"]', M), c.cost, rub);
    $('[data-k3]', M).textContent = c.full ? 'все ' + d.items.length + ' позиций' : c.known + ' из ' + d.items.length + ' позиций';
    var big = $('[data-t="profit"]', M);
    big.classList.toggle('pos', c.full && c.profit >= 0); big.classList.toggle('neg', c.profit < 0 && (c.full || c.known > 0));
    $('[data-pl]', M).textContent = c.full ? 'Прибыль' : 'Прибыль по ' + c.known + ' из ' + d.items.length;
    tw($('[data-v="profit"]', M), c.profit, rub);
    tw($('[data-v="margin"]', M), c.margin * 100, function (v) { return 'маржа ' + fnum(v, 1) + '% от выручки'; });
    var ro = $('[data-v="roi"]', M);
    if (ro) { ro.hidden = c.roi === null; if (c.roi !== null) tw(ro, c.roi * 100, function (v) { return 'ROI ' + fnum(v, 1) + '% на вложенные'; }); }
    if (c.unv) { /* цены не сверены — никаких цифр прибыли, чтобы по ним не подали заявку */
      var pv = $('[data-v="profit"]', M), mv = $('[data-v="margin"]', M);
      big.classList.remove('pos'); big.classList.add('neg');
      pv._v = undefined; pv.textContent = 'не считаю'; mv._v = undefined; mv.textContent = c.chk.st === 'bad' ? 'цены не совпадают с извещением' : 'цены не сверены с извещением';
      if (ro) ro.hidden = true;
      bel.innerHTML = '<span class="neg">Порог без убытка не считаю: ' + (c.chk.st === 'bad' ? 'цены в строках не совпадают с извещением' : 'цены за единицу не сверены с извещением') + ' — см. красную плашку ниже.</span>';
      tg._h = ''; tg.innerHTML = ''; if (ac) { ac._h = ''; ac.innerHTML = ''; }
    }
    var pm = $('[data-pm]', M), mo = monthsOf(d), ph;
    ph = mo ? '<button class="pmh" data-pmset title="Изменить число месяцев">В месяц · ' + mo.n + ' мес.' + (mo.own ? '' : ' <span>' + esc(mo.how) + '</span>') + ' <i>изменить</i></button>' +
      '<div class="pmc' + (c.profit < 0 ? ' neg' : ' pos') + '"><small>Чистыми в месяц</small><b>' + rub(c.profit / mo.n) + '</b></div>' +
      '<div class="pmc"><small>Закупка в месяц</small><b>' + rub(c.cost / mo.n) + '</b>' + (c.full ? '' : '<em>по ' + c.known + ' из ' + d.items.length + '</em>') + '</div>' +
      '<div class="pmc"><small>Выручка в месяц</small><b>' + rub(c.rev / mo.n) + '</b></div>'
      : '<button class="pmh" data-pmset>Посчитать в месяц — <i>впишите срок поставок</i></button>';
    if (c.unv) ph = '<div class="pmh">В месяц — появится после сверки цен с извещением</div>';
    if (pm._h !== ph) { pm._h = ph; pm.innerHTML = ph; var pms = $('[data-pmset]', pm); if (pms) pms.onclick = function () { monthsDlg(d); }; }
    $$('.tile b', M).forEach(function (b) { b.classList.toggle('long', b.textContent.length > 11); });
    var w = $('[data-warn]', M), wh = '';
    if (c.miss && S.idx.length) wh = '<div class="note"><span>Нет закупочной цены у ' + c.miss + ' ' + plural(c.miss, 'позиции', 'позиций', 'позиций') + '.</span><span class="sp"></span><button class="btn sec" data-showmiss style="height:34px">Показать</button></div>';
    else if (c.miss && !connected()) wh = '<div class="note info"><span>Подключите таблицу — закупочные цены с сайта документов подставятся сами.</span><span class="sp"></span><button class="btn sec" data-conn style="height:34px">Подключить</button></div>';
    var qes = d.items.filter(function (x) { return x.qe; }).length;
    if (c.um) {
      var ww = c.um.worst, wit = ww ? d.items[ww.i] : null, typed = d.items.filter(function (x) { return x.qe && qTyped(x); }).length;
      wh = '<div class="note um"><div class="umt"><b>Количество не указано — считаю по деньгам контракта.</b> Заказчик платит по цене за единицу и тратит до ' + rub(c.um.nmck) +
        '. Снижение уменьшает цены, а не сумму: за те же деньги вы привезёте больше товара. Выручка = НМЦК × освоение; деньги делятся между позициями ' +
        (typed ? 'по вашим примерным количествам (у остальных — средняя доля)' : 'поровну — впишите «примерно», если знаете, что берут больше') + '.</div>' +
        '<div class="umr"><span>Заказчик освоит:</span>' + [70, 80, 90, 100].map(function (u) { return '<button data-use="' + u + '" class="' + (Math.abs(c.um.use - u) < 0.01 ? 'on' : '') + '">' + u + '%</button>'; }).join('') +
        '<input class="mi" data-usei inputmode="decimal" value="' + fnum(c.um.use, 0) + '" title="Свой процент"><span>%</span><span class="sp"></span><button class="lnkb" data-qm="qty">считать по количеству</button></div>' +
        (ww && c.full ? '<div class="umw ' + (ww.m < 0 ? 'neg' : '') + '">Если будут заказывать в основном «' + esc(wit.name) + '» — маржа ' + fnum(ww.m * 100, 1) + '%' + (ww.m < 0 ? ' (в минус). Проверьте цену этой позиции: заказчик сам решает, что и сколько брать.' : '. Это худший случай по набору заказов.') + '</div>' : '') + '</div>' + wh;
    } else if (qes) wh = '<div class="note"><span>Заказчик не указал количество у ' + qes + ' ' + plural(qes, 'позиции', 'позиций', 'позиций') + ' (оплата по цене за единицу). Впишите примерное количество за весь срок — поле «примерно» в строке' + (d.info && d.info.src === 'ai' ? '' : ', или нажмите «Разбор ИИ» — он поищет объёмы в документах') + '.</span>' + (num(d.nmck) > 0 ? '<span class="sp"></span><button class="btn sec" data-qm="money" style="height:34px">Считать по деньгам контракта</button>' : '') + '</div>' + wh;
    if (c.unv) {
      var ck = c.chk, uv = ck.st === 'bad'
        ? '<b>Цены в строках не совпадают с извещением — не подавайте заявку.</b>Сумма цен за единицу в строках — <b style="display:inline">' + rubk(ck.s) + '</b>, а начальная сумма цен единиц' + (d.usrc ? ' (' + esc(d.usrc) + ')' : '') + ' — <b style="display:inline">' + rubk(ck.u) + '</b>, то есть в строках цены ' + (ck.r > 1 ? 'в ' + fnum(ck.r, 2) + ' раза выше' : 'в ' + fnum(1 / ck.r, 2) + ' раза ниже') + '. Скорее всего, в файл попали не те цены (например, из обоснования, а не начальные цены торгов). Снижение на торгах считают от суммы из извещения, поэтому прибыль по этим ценам неверная — я её не показываю. Попросите Claude переделать файл по ценам из извещения.'
        : '<b>Цены за единицу не сверены с извещением — прибыль не считаю.</b>В закупке по цене за единицу торгуются по сумме цен единиц, и снижение считают от неё. Найдите в извещении или протоколе строку «Начальная (максимальная) сумма цен единиц» и впишите её сюда — сайт сверит её с ценами в строках (сейчас их сумма ' + rubk(ck.s) + '). Пока суммы не совпадут, прибыль и порог без убытка не показываются.';
      wh = '<div class="note uv">' + uv + '<div class="uvr"><span>Сумма цен единиц из извещения:</span><input class="mi" data-usum inputmode="decimal" placeholder="например, 15 042,98" value="' + (ck.u ? moneyShow(ck.u) : '') + '"><button class="btn sec" data-usumok>Сверить</button></div>' +
        '<div class="uvx">Это защита после ошибки с зоопарком (декабрь 2026): там в файл попали цены в 1,84 раза выше настоящих.</div></div>' + wh;
    }
    var autos = d.items.filter(function (x) { return x.src && x.src.auto; }).length;
    if (autos) wh += '<div class="note info"><span>' + autos + ' ' + plural(autos, 'цена подобрана', 'цены подобраны', 'цен подобрано') + ' по похожему названию — проверьте (жёлтая подпись под ценой).</span></div>';
    if (w.innerHTML !== wh) {
      w.innerHTML = wh;
      var sm = $('[data-showmiss]', w); if (sm) sm.onclick = function () { S.filter = 'miss'; lines(true); seg(); $('[data-lines]').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); };
      var cn = $('[data-conn]', w); if (cn) cn.onclick = pstDlg;
      var usi = $('[data-usum]', w), uso = $('[data-usumok]', w);
      if (usi) { moneyIn(usi); var usGo = function () { var v = num(usi.value); if (!(v > 0)) { usi.focus(); return; } d.usum = v; d.usrc = 'вписано вручную'; touch(d); lines(false); upd(); var k2 = uChk(d); toast(k2 && k2.st === 'ok' ? 'Цены сходятся с извещением — прибыль посчитана' : 'Цены не совпадают с извещением — прибыль не показываю'); };
        uso.onclick = usGo; usi.onkeydown = function (e) { if (e.key === 'Enter') usGo(); }; }
      $$('[data-qm]', w).forEach(function (b) { b.onclick = function () { d.qm = b.getAttribute('data-qm'); touch(d); lines(false); upd(); }; });
      $$('[data-use]', w).forEach(function (b) { b.onclick = function () { d.use = Number(b.getAttribute('data-use')); touch(d); lines(false); upd(); }; });
      var ui = $('[data-usei]', w); if (ui) { ui.onchange = function () { var v = num(ui.value); if (v !== null && v > 0 && v <= 100) { d.use = v; touch(d); lines(false); upd(); } else ui.value = fnum(useOf(d), 0); }; ui.onkeydown = function (e) { if (e.key === 'Enter') ui.blur(); }; }
    }
    $('[data-cnt="miss"]', M).textContent = c.miss || '';
    $('[data-cnt="minus"]', M).textContent = c.minus || '';
    S.fpHtml = '<span>' + (c.full ? 'Прибыль' : 'Прибыль по ' + c.known + '/' + d.items.length) + '</span><b>' + rub(c.profit) + '</b><span class="fs">·</span><span>маржа ' + fnum(c.margin * 100, 1) + '%</span>' + (c.roi !== null ? '<span class="fs">·</span><span>ROI ' + fnum(c.roi * 100, 1) + '%</span>' : '') + '<span class="fs">·</span><span>−' + fnum(d.cut || 0, 1) + '%</span>';
    S.fpCls = c.profit < 0 && c.known ? 'neg' : c.full ? 'pos' : '';
    if (c.unv) { S.fpHtml = '<span>Цены не сверены с извещением</span><span class="fs">·</span><span>прибыль не считаю</span>'; S.fpCls = 'neg'; }
    if (S.cur) fpSet(S.fpHtml, S.fpCls);
    $$('.quick button', M).forEach(function (bb) { bb.classList.toggle('on', Number(bb.getAttribute('data-q')) === d.cut); });
    updLines(c);
  }
  function updLines(c) {
    var d = S.db[S.cur]; if (!d) return; c = c || calc(d);
    var re = $('[data-lsre]'); if (re) re.hidden = !lsStale(d, c);
    $$('.lr[data-i]').forEach(function (row) {
      var i = Number(row.getAttribute('data-i')), it = d.items[i], l = c.lines[i];
      var ae = $('[data-after]', row), ah = (d.cut ? '<span>после торгов <b>' + rubk(it.unit_price * c.k) + '</b></span>' : '') + '<span>минус налог ' + fnum(c.tax * 100, 0) + '% <b>' + rubk(it.unit_price * c.k * (1 - c.tax)) + '</b></span>';
      if (ae._h !== ah) { ae._h = ah; ae.innerHTML = ah; }
      var qv = $('[data-qv]', row), qi = $('[data-qi]', row);
      if (c.um && qv && l.vol !== undefined) { var vv = qty(Math.round(l.vol)); qv.textContent = qTyped(it) ? 'примерно' : 'по деньгам'; if (qi) qi.placeholder = vv; }
      var lp = $('[data-lp]', row), lm = $('[data-lm]', row), lb = $('[data-lb]', row);
      if (l.pr === null) { lp.className = 'mut'; lp._v = undefined; lp.textContent = '—'; lm.textContent = 'нет закупочной цены'; lb.style.width = '0'; return; }
      if (c.unv) { lp.className = 'mut'; lp._v = undefined; lp.textContent = '—'; lm.textContent = 'цены не сверены'; lb.style.width = '0'; return; }
      lp.className = l.pr < 0 ? 'neg' : 'pos';
      tw(lp, l.pr, rub);
      lm.textContent = 'маржа ' + fnum(l.m * 100, 1) + '%';
      lb.style.width = Math.min(100, Math.abs(l.m) * 250) + '%'; lb.className = l.pr < 0 ? 'neg' : '';
    });
  }

  /* ───────── окна ───────── */
  function sheet(html, onClose) {
    var ov = document.createElement('div'); ov.className = 'ov'; ov.innerHTML = '<div class="sh" role="dialog" aria-modal="true">' + html + '</div>';
    S.root.appendChild(ov);
    var close = function () {
      if (ov._c) return; ov._c = 1; ov.classList.add('out'); document.removeEventListener('keydown', key);
      setTimeout(function () { ov.remove(); }, 220); if (onClose) onClose();
    };
    var key = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    $$('[data-x]', ov).forEach(function (b) { b.onclick = close; });
    return { el: ov, close: close };
  }
  function pasteDlg() {
    var s = sheet('<div class="hd"><div class="tx"><h2>Вставить текст</h2><div class="mut sm" style="margin-top:4px">Скопируйте ответ ChatGPT или Claude с данными закупки целиком и вставьте сюда.</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd"><textarea class="inp" data-t placeholder="{ &quot;schema&quot;: &quot;frudom-contract-v1&quot;, … }"></textarea><div class="errt" data-e></div></div>' +
      '<div class="ft"><button class="btn gh" data-x>Отмена</button><button class="btn pri" data-ok>Открыть расчёт</button></div>');
    var t = $('[data-t]', s.el); setTimeout(function () { t.focus(); }, 60);
    $('[data-ok]', s.el).onclick = function () {
      try { var r = importData(parseText(t.value)); s.close(); toast(r.upd ? 'Расчёт обновлён' : 'Закупка добавлена'); go(r.d.number); }
      catch (e) { $('[data-e]', s.el).textContent = e.message; }
    };
  }
  /* ───────── описание контракта ───────── */
  var VLBL = { ok: 'Можно участвовать', care: 'Участвовать осторожно', bad: 'Лучше не участвовать' };
  function infoDlg(d) {
    var I = d.info || {}, dl = deadline(d.deadline), c = calc(d), facts = (I.facts || []).slice();
    var base = [{ k: 'Заказчик', v: d.customer }, { k: 'НМЦК', v: rub(d.nmck) }, { k: 'Подача заявок до', v: dl ? dl.full + ' · ' + dl.txt : '' }, { k: 'Позиций', v: d.items.length + ' · ' + qty(d.items.reduce(function (a, x) { return a + (unitN(x.unit) === 'кг' ? x.quantity : 0); }, 0)) + ' кг' }];
    facts = base.filter(function (x) { return x.v; }).concat(facts);
    var pts = (I.points || []).filter(function (p) { return p && (p.address || p.lat); });
    var v = I.verdict && I.verdict.text ? I.verdict : null;
    var flags = (I.flags || []).slice().sort(function (a, b) { var o = { red: 0, yellow: 1, green: 2 }; return (o[a.level] || 1) - (o[b.level] || 1); });
    var html = '<div class="hd"><div class="tx"><h2>' + esc(d.title || 'Закупка ' + d.number) + '</h2><div class="mut sm" style="margin-top:4px">№ ' + esc(d.number) + (d.url ? ' · <a class="lnk" href="' + esc(d.url) + '" target="_blank" rel="noopener">открыть закупку ↗</a>' : '') + '</div></div><button class="ib" data-x>' + IC.x + '</button></div><div class="bd">' +
      (v ? '<div class="vdb ' + esc(v.level || '') + '"><div><b>' + esc(VLBL[v.level] || 'Вывод') + '</b>' + esc(v.text) + '</div></div>' : '') +
      (I.summary ? '<div class="sum">' + esc(I.summary) + '</div>' : '') +
      (flags.length ? '<div class="h3">Подводные камни</div>' + flags.map(function (f, j) { return '<div class="flag ' + esc(f.level || 'yellow') + '" style="animation-delay:' + Math.min(j * 30, 300) + 'ms"><i></i><b>' + esc(f.title) + '</b>' + (f.why ? '<div>' + esc(f.why) + '</div>' : '') + '</div>'; }).join('') : '') +
      (pts.length ? '<div class="h3">Куда возить · ' + pts.length + ' ' + plural(pts.length, 'адрес', 'адреса', 'адресов') + '</div><div class="map" data-map><div class="ms"><span><span class="ld"></span> Загружаю карту…</span></div></div>' +
        '<div class="pts">' + pts.map(function (p, j) { return '<button class="pt" data-pt="' + j + '"><span class="no">' + (j + 1) + '</span><b>' + esc(p.name || 'Адрес ' + (j + 1)) + '</b><small>' + esc(p.address || '') + (p.note ? ' · ' + esc(p.note) : '') + '</small><a href="https://yandex.ru/maps/?text=' + encodeURIComponent(p.address || (p.lat + ',' + p.lng)) + '" target="_blank" rel="noopener">Яндекс Карты ↗</a></button>'; }).join('') + '</div>' : '') +
      '<div class="h3">Главные условия</div><div class="facts">' + facts.map(function (f, j) { return '<div class="fact" style="animation-delay:' + Math.min(j * 25, 300) + 'ms"><small>' + esc(f.k) + '</small><span>' + esc(f.v) + '</span></div>'; }).join('') + '</div>' +
      (I.sections || []).map(function (sc) { return sc && sc.items && sc.items.length ? '<div class="sec"><div class="h3">' + esc(sc.title) + '</div><ul>' + sc.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : ''; }).join('') +
      (!d.info || I.src === 'notice' ? '<div class="note info" style="margin-top:18px"><span>' + (I.src === 'notice' ? 'Это данные из извещения ЕИС — сайт прочитал их сам. Вывода и подводных камней из договора и ТЗ здесь пока нет.' : 'В файле этой закупки нет описания.') + '</span><span class="sp"></span><button class="btn sec" data-aigo style="height:34px">' + IC.ai + 'Разбор ИИ</button></div>' : '') +
      (I.ai ? '<div class="aimeta">Разбор ИИ: ' + esc((AI_MODELS.filter(function (x) { return x[0] === I.ai.model; })[0] || [0, I.ai.model])[1].split(' — ')[0]) + ' · ' + esc(dRu(I.ai.at)) + (I.ai.cost ? ' · ≈ $' + fnum(I.ai.cost, 2) : '') + (I.ai.skip && I.ai.skip.length ? ' · не прочитано: ' + esc(I.ai.skip.join(', ')) : '') + ' · <button class="lnkb" data-aigo>разобрать заново</button></div>' : '') +
      '</div>';
    var s = sheet(html); $('.sh', s.el).classList.add('wide');
    $$('[data-aigo]', s.el).forEach(function (b) { b.onclick = function () { s.close(); aiStart(d); }; });
    if (pts.length) setTimeout(function () { drawMap(d, pts, $('[data-map]', s.el), s.el); }, RM ? 0 : 380);
  }
  function leaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (S.lp) return S.lp;
    var load = function (base) {
      return new Promise(function (res, rej) {
        var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'leaflet.css'; document.head.appendChild(l);
        var sc = document.createElement('script'); sc.src = base + 'leaflet.js'; sc.onload = function () { window.L ? res(window.L) : rej(); }; sc.onerror = rej; document.head.appendChild(sc);
      });
    };
    S.lp = load('https://unpkg.com/leaflet@1.9.4/dist/').catch(function () { return load('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/'); });
    S.lp.catch(function () { S.lp = null; });
    return S.lp;
  }
  /* Координаты адреса: из файла, из памяти браузера или через OpenStreetMap (по одному запросу в секунду). */
  function geocode(p) {
    if (num(p.lat) !== null && num(p.lng) !== null) return Promise.resolve(p);
    var key = norm(p.address), G = {}; try { G = JSON.parse(ls('fdc-geo-v1') || '{}') || {}; } catch (e) { G = {}; }
    if (G[key]) { p.lat = G[key][0]; p.lng = G[key][1]; return Promise.resolve(p); }
    var wait = Math.max(0, (S.geoAt || 0) + 1100 - Date.now()); S.geoAt = Date.now() + wait;
    return new Promise(function (r) { setTimeout(r, wait); }).then(function () {
      return fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ru&accept-language=ru&q=' + encodeURIComponent(p.address));
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j[0]) { p.lat = Number(j[0].lat); p.lng = Number(j[0].lon); G[key] = [p.lat, p.lng]; try { localStorage.setItem('fdc-geo-v1', JSON.stringify(G)); } catch (e) { /* пусто */ } }
      return p;
    }).catch(function () { return p; });
  }
  function drawMap(d, pts, box, ov) {
    if (!box) return;
    var fail = function (t) { box.innerHTML = '<div class="ms">' + t + '</div>'; };
    var had = pts.map(function (p) { return num(p.lat) !== null; });
    leaflet().then(function (L) {
      return pts.reduce(function (ch, p) { return ch.then(function () { return geocode(p); }); }, Promise.resolve()).then(function () {
        if (!document.body.contains(box)) return;
        var ok = pts.filter(function (p) { return num(p.lat) !== null; });
        if (!ok.length) return fail('Не нашёл адреса на карте — откройте их в Яндекс Картах');
        box.innerHTML = '';
        var m = L.map(box, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: 'fdc-osm', attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m);
        var mk = [];
        pts.forEach(function (p, j) {
          if (num(p.lat) === null) return;
          var k = L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', html: '<div class="mk">' + (j + 1) + '</div>', iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(m)
            .bindPopup('<b>' + esc(p.name || '') + '</b><br>' + esc(p.address || ''));
          mk[j] = k;
        });
        var b = L.latLngBounds(ok.map(function (p) { return [p.lat, p.lng]; }));
        if (ok.length === 1) m.setView(b.getCenter(), 15); else m.fitBounds(b, { padding: [40, 40], maxZoom: 15 });
        setTimeout(function () { m.invalidateSize(); }, 60);
        $$('[data-pt]', ov).forEach(function (bt) {
          bt.onclick = function (e) { if (e.target.closest('a')) return; var j = Number(bt.getAttribute('data-pt')), k = mk[j]; if (!k) return; m.flyTo(k.getLatLng(), 16, { duration: RM ? 0 : .6 }); k.openPopup(); box.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); };
        });
        /* найденные координаты запоминаем в расчёте — на других устройствах карта откроется сразу */
        if (pts.some(function (p, j) { return !had[j] && num(p.lat) !== null; }) && d) touch(d);
      });
    }).catch(function () { fail('Карта не загрузилась — проверьте интернет. Адреса можно открыть в Яндекс Картах.'); });
  }
  /* Прошедшие закупки убираются сами через 2 дня после окончания приёма заявок.
   * Не трогаем «Участвуем», «Заявка подана», «Выиграли» — их удаляют только руками. */
  var KEEP_ST = { go: 1, sent: 1, won: 1 };
  function purgeOld(quiet) {
    var gone = [];
    Object.keys(S.db).forEach(function (k) {
      var d = S.db[k], dl = deadline(d.deadline);
      if (!dl || dl.left > -2 * 864e5 || KEEP_ST[d.status] || d.kept) return;
      /* (VER 73) с итогом торгов («Проиграли», снижение победителя) — ещё сутки после последней правки, чтобы успеть всё вписать */
      var oa = d.out && d.out.at ? Date.parse(d.out.at) : NaN; if (oa && Date.now() - oa < 864e5) return;
      delete S.db[k]; S.gone = S.gone || {}; S.gone[k] = 1; zipDrop(k); gone.push(k);
      /* (VER 73) итог сначала дописываем в таблицу: cdel кладёт в архив то, что лежит в таблице, иначе итог терялся */
      if (connected() && S.sync !== 'off') (d.out ? api('cput', { id: k, data: JSON.stringify(d) }) : Promise.resolve()).then(function () { return api('cdel', { id: k }); }).catch(function () { /* пусто */ });
    });
    if (!gone.length) return 0;
    saveLocal();
    if (!quiet) toast('Убраны прошедшие закупки: ' + gone.length + ' (приём заявок закончился больше 2 дней назад)');
    if (S.cur && !S.db[S.cur]) go(''); else if (!S.cur) home(true);
    return gone.length;
  }
  function delDlg(d) {
    var s = sheet('<div class="hd"><div class="tx"><h2>Удалить расчёт?</h2><div class="mut sm" style="margin-top:4px">' + esc(d.title || d.number) + '</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd mut">Расчёт пропадёт ' + (connected() ? 'на всех устройствах и из таблицы' : 'из этого браузера') + '. Файл закупки можно будет загрузить заново.</div>' +
      '<div class="ft"><button class="btn gh" data-x>Отмена</button><button class="btn pri" data-ok style="background:var(--bad)">Удалить</button></div>');
    $('[data-ok]', s.el).onclick = function () {
      delete S.db[d.number]; S.gone = S.gone || {}; S.gone[d.number] = 1; saveLocal(); zipDrop(d.number);
      if (connected()) api('cdel', { id: d.number }).catch(function () { });
      s.close(); toast('Расчёт удалён'); go('');
    };
  }
  function exportFile(d) {
    var out = JSON.parse(JSON.stringify(d));
    var blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'contract-' + d.number + '.json'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500); toast('Файл скачан');
  }
  function tileDlg(t) {
    var d = S.db[S.cur], c = calc(d);
    if (t === 'cost') { S.filter = c.miss ? 'miss' : 'all'; lines(true); seg(); $('[data-lines]').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); return; }
    var top = c.lines.map(function (l, i) { return { l: l, it: d.items[i], i: i }; }).filter(function (x) { return x.l.pr !== null; }).sort(function (a, b) { return a.l.pr - b.l.pr; });
    var rowLink = function (x) { return '<button class="opt" data-go="' + x.i + '"><div class="on1">' + esc(x.it.name) + '</div><div class="op ' + (x.l.pr < 0 ? 'neg' : 'pos') + '">' + rub(x.l.pr) + '<small class="mut">' + fnum(x.l.m * 100, 1) + '%</small></div><div class="on2">' + qty(x.it.quantity) + ' ' + esc(x.it.unit) + ' · закупка ' + rubk(x.it.purchase_price) + ' · продажа ' + rubk(x.it.unit_price * c.k) + '</div></button>'; };
    var html = '<div class="hd"><div class="tx"><h2>' + (t === 'tax' ? 'Налог' : 'Как получилась прибыль') + '</h2><div class="mut sm" style="margin-top:4px">Снижение ' + fnum(d.cut, 1) + '%</div></div><button class="ib" data-x>' + IC.x + '</button></div><div class="bd">' +
      '<div class="brk"><span>Цена контракта' + (c.full ? '' : ' (по позициям с ценой)') + '</span><b>' + rub(c.full ? c.rev : c.kRev) + '</b>' +
      '<span>− Налог ' + fnum(c.tax * 100, 1) + '% с суммы контракта</span><b>' + rub((c.full ? c.rev : c.kRev) * c.tax) + '</b>' +
      '<span>− Закупка</span><b>' + rub(c.cost) + '</b>' +
      '<span class="s">= Прибыль</span><b class="s ' + (c.profit < 0 ? 'neg' : 'pos') + '">' + rub(c.profit) + '</b></div>' +
      (t === 'tax' ? '<p class="mut sm" style="margin-top:16px">Налог ' + fnum(c.tax * 100, 1) + '% берётся с полной суммы контракта. НДС не вычитается — он считается отдельно.</p>' : '') +
      (!c.full ? '<p class="mut sm" style="margin-top:16px">Нет закупочной цены у ' + c.miss + ' ' + plural(c.miss, 'позиции', 'позиций', 'позиций') + ' — они в прибыль не вошли.</p>' : '') +
      (t === 'profit' && top.length ? '<div class="lab">Хуже всего</div>' + top.slice(0, 4).map(rowLink).join('') + (top.length > 4 ? '<div class="lab">Лучше всего</div>' + top.slice(-3).reverse().map(rowLink).join('') : '') : '') +
      '</div>';
    var s = sheet(html);
    $$('[data-go]', s.el).forEach(function (b) { b.onclick = function () { s.close(); focusLine(Number(b.getAttribute('data-go'))); }; });
  }
  function focusLine(i) {
    if (S.filter !== 'all') { S.filter = 'all'; lines(false); seg(); }
    var r = $('.lr[data-i="' + i + '"]'); if (!r) return;
    r.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    r.classList.add('flash'); setTimeout(function () { r.classList.remove('flash'); }, 1400);
  }
  function pickDlg(i) {
    var d = S.db[S.cur], it = d.items[i], c = calc(d), kind = '', q = '';
    if (!S.idx.length) {
      var s0 = sheet('<div class="hd"><div class="tx"><h2>' + esc(it.name) + '</h2></div><button class="ib" data-x>' + IC.x + '</button></div><div class="bd mut">' +
        (connected() ? (S.pst === 'load' ? 'Цены ещё загружаются…' : 'Цены с сайта документов не загрузились. Можно вписать цену вручную в поле строки.') :
          'Чтобы выбирать закупочные цены с сайта документов, подключите таблицу «Контракты ФД». Пока можно вписать цену вручную в поле строки.') + '</div>' +
        '<div class="ft"><button class="btn sec" data-web>' + IC.web + 'Найти в интернете</button><span class="sp" style="flex:1"></span><button class="btn gh" data-x>Закрыть</button>' + (connected() ? '<button class="btn pri" data-r>Загрузить цены</button>' : '<button class="btn pri" data-c>Подключить</button>') + '</div>');
      var r0 = $('[data-r]', s0.el), c0 = $('[data-c]', s0.el);
      if (r0) r0.onclick = function () { s0.close(); loadPrices(true); };
      if (c0) c0.onclick = function () { s0.close(); setTimeout(pstDlg, 230); };
      $('[data-web]', s0.el).onclick = function () { s0.close(); setTimeout(function () { webDlg(i); }, 230); };
      return;
    }
    var remember = true;
    var s = sheet('<div class="hd"><div class="tx"><h2>' + esc(it.name) + '</h2><div class="mut sm" style="margin-top:4px">' + qty(it.quantity) + ' ' + esc(it.unit) + ' · продажа ' + rubk(it.unit_price * c.k) + ' за ' + esc(it.unit || 'ед.') + ' после снижения</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd fix"><label class="find" style="max-width:none;margin:0">' + IC.find + '<input class="inp" data-s placeholder="Поиск товара в моих ценах и прайсах поставщиков"></label>' +
      '<div class="tabs"><button data-k="" class="on">Все</button><button data-k="book">Мои цены</button><button data-k="own">Документы ФД</button><button data-k="vend">Поставщики</button></div>' +
      '<button class="webq" data-web>' + IC.web + '<span>' + (WJ[wjKey(d.number, i)] && WJ[wjKey(d.number, i)].st === 'run' ? 'Claude ищет цену в интернете… — открыть' : it.web && it.web.price !== null ? 'Интернет: средняя оптовая <b>' + rubk(it.web.price) + '</b> / ' + esc(it.unit || 'ед.') + ' · ' + it.web.n + ' ' + plural(it.web.n, 'источник', 'источника', 'источников') + ' — открыть' : 'Найти среднюю оптовую цену в интернете (ИИ)') + '</span></button></div>' +
      '<div class="bd res" data-res></div>' +
      '<div class="ft"><label class="chk"><input type="checkbox" data-rem checked>Запомнить для таких позиций</label>' +
      (it.purchase_price !== null ? '<button class="btn gh dang" data-clr>Убрать цену</button>' : '') + '<button class="btn sec" data-hand>Ввести вручную</button></div>');
    var si = $('[data-s]', s.el), res = $('[data-res]', s.el), kb = -1, found = [];
    var draw = function () {
      found = suggest(it, q, kind, 60); kb = -1;
      var sell = it.unit_price * c.k * (1 - c.tax);
      res.innerHTML = found.length ? (q ? '' : '<div class="lab" style="margin-top:0">Похожие по названию</div>') + found.map(function (x, j) {
        var cc = x.c, cv = cConv(cc, it), pr = sell - cv.p, cur = it.src && it.src.key === cc.key;
        var um = cv.bad;
        return '<button class="opt' + (cur ? ' cur' : '') + '" data-j="' + j + '" style="animation-delay:' + Math.min(j * 18, 250) + 'ms"><div class="on1">' + esc(cc.name) + (cc.kind === 'vend' && cc.product && norm(cc.product) !== norm(cc.name) ? ' <span class="mut" style="font-weight:500">→ ' + esc(cc.product) + '</span>' : '') + '</div>' +
          '<div class="op">' + rubk(cv.p) + (cv.how ? '<span class="pu"> / ' + esc(it.unit) + '</span>' : '') + '<small class="' + (pr < 0 ? 'neg' : 'pos') + '">' + (pr >= 0 ? '+' : '') + fnum(pr, 2) + ' ₽ с ' + esc(it.unit || 'ед.') + '</small></div>' +
          '<div class="on2">' + esc(cc.who) + (cc.date ? ' · ' + dRu(cc.date) : '') + (cv.how ? ' · ' + esc(cv.how) : cc.unit ? ' · за ' + esc(cc.unit) : '') + (um ? ' <span class="ul">· другая единица, в названии нет веса</span>' : '') + '</div></button>';
      }).join('') : '<div class="empty">' + (q ? 'Ничего не нашлось. Попробуйте одно слово, например «' + esc((stems(it.name)[0] || '').slice(0, 5)) + '».' : 'Похожих товаров нет — найдите поиском или впишите цену вручную.') + '</div>';
      $$('[data-j]', res).forEach(function (b) { b.onclick = function () { pick(found[Number(b.getAttribute('data-j'))].c); }; });
    };
    var pick = function (cc) {
      it.purchase_price = cConv(cc, it).p; it.src = srcOf(cc, false, it); delete it.noAuto;
      if (cc.kind === 'book' && remember && norm(cc.name) !== norm(it.name)) { bookSet(it, cc.price); it.src.key = 'b|' + bookKey(it); }
      if (remember) { S.map[mapKey(it, true)] = cc.key; S.map[mapKey(it, false)] = cc.key; try { localStorage.setItem(LS.map, JSON.stringify(S.map)); } catch (e) { /* пусто */ } }
      s.close(); touch(d); refreshLine(i, true);
    };
    var tm;
    si.oninput = function () { clearTimeout(tm); tm = setTimeout(function () { q = si.value.trim(); draw(); }, 120); };
    si.onkeydown = function (e) {
      var opts = $$('[data-j]', res);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); kb = Math.max(0, Math.min(opts.length - 1, kb + (e.key === 'ArrowDown' ? 1 : -1))); opts.forEach(function (o, j) { o.classList.toggle('kb', j === kb); }); if (opts[kb]) opts[kb].scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter' && found.length) { e.preventDefault(); pick(found[Math.max(0, kb)].c); }
    };
    $$('[data-k]', s.el).forEach(function (b) { b.onclick = function () { kind = b.getAttribute('data-k'); $$('[data-k]', s.el).forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); }; });
    $('[data-rem]', s.el).onchange = function (e) { remember = e.target.checked; };
    var clr = $('[data-clr]', s.el); if (clr) clr.onclick = function () { it.purchase_price = null; delete it.src; it.noAuto = true; s.close(); touch(d); refreshLine(i); };
    $('[data-web]', s.el).onclick = function () { s.close(); setTimeout(function () { webDlg(i); }, 230); };
    $('[data-hand]', s.el).onclick = function () { s.close(); setTimeout(function () { var r = $('.lr[data-i="' + i + '"] [data-pp]'); if (r) { r.focus(); r.select(); } }, 240); };
    draw();
    if (window.innerWidth > 600) setTimeout(function () { si.focus(); }, 80);
  }
  function refreshLine(i, flash) {
    var d = S.db[S.cur], it = d.items[i], row = $('.lr[data-i="' + i + '"]');
    if (row) {
      var inp = $('[data-pp]', row); inp.value = moneyShow(it.purchase_price);
      if (flash) { inp.classList.remove('got'); void inp.offsetWidth; inp.classList.add('got'); }
      $('[data-src]', row).innerHTML = srcHtml(it); bindPick(row);
    }
    upd();
    if (S.filter !== 'all' && row && !lineVisible(it, calc(d).lines[i])) setTimeout(function () { lines(false); seg(); }, 450);
  }
  function pstDlg() {
    var who = S.who || '';
    var fixed = /^https:\/\//.test(String(window.FDC_API || '').trim());
    var own = S.prices ? (S.prices.items || []).length : 0, ven = S.prices ? (S.prices.vend || []).length : 0;
    var info = S.pst === 'err' ? '<div class="errt" style="margin-top:0">' + esc(S.perr || 'Нет связи со скриптом') + '</div>' : S.pst === 'ok' ? '<div class="note info" style="margin-top:0">С сайта документов: ' + own + ' · у поставщиков: ' + ven + (S.prices && S.prices.at ? ' · обновлено ' + new Date(S.prices.at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : '') + '</div>' +
      (S.perr ? '<div class="errt">Цены поставщиков: ' + esc(S.perr) + '</div>' : '') +
      (S.sync === 'off' ? '<div class="errt">Скрипт таблицы старый — расчёты пока хранятся только в этом браузере. Обновите Code.gs.</div>' : '') : '';
    var bks = Object.keys(S.book).filter(function (k) { return S.book[k] && S.book[k].price !== null && S.book[k].price !== undefined; })
      .sort(function (a, b) { return String(S.book[b].at).localeCompare(String(S.book[a].at)); });
    var bookHtml = '<div class="lab">Мои цены калькулятора · ' + bks.length + '</div>' +
      (bks.length ? '<div data-bkl>' + bks.map(function (k) { var b = S.book[k]; return '<div class="opt" style="grid-template-columns:minmax(0,1fr) auto auto;align-items:center"><div class="on1">' + esc(b.name) + '</div><div class="op">' + rubk(b.price) + '<small class="mut">за ' + esc(b.unit || 'ед.') + '</small></div><button class="ib" data-bkdel="' + esc(k) + '" title="Забыть эту цену">' + IC.x + '</button><div class="on2">запомнена ' + esc(dRu(b.date)) + '</div></div>'; }).join('') + '</div>'
        : '<div class="mut sm">Пока пусто. Впишите цену в строке товара — она запомнится и подставится в такие же позиции следующих закупок.</div>');
    var s = sheet('<div class="hd"><div class="tx"><h2>Закупочные цены</h2><div class="mut sm" style="margin-top:4px">Сначала — мои цены калькулятора (то, что вы вписывали руками). Если там нет — цены с сайта документов: склад, закупки, «Мой прайс», прайсы поставщиков.</div></div><button class="ib" data-x>' + IC.x + '</button></div>' +
      '<div class="bd">' + (connected() ? '<div class="mut sm" data-me style="margin-bottom:10px">Вы вошли как: <b>' + esc(whoName()) + '</b></div>' : '') + info +
      (connected() && S.pst === 'ok' ? '' :
        (fixed ? '' : '<label class="lab">Адрес скрипта таблицы «Контракты ФД»</label><input class="inp" data-api placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(S.api) + '">') +
        '<label class="lab">Кто входит</label><div class="stc" data-who>' + WHO.map(function (w) { return '<button type="button" data-w="' + w[0] + '" class="' + (who === w[0] ? 'on' : '') + '" aria-pressed="' + (who === w[0]) + '">' + esc(w[1]) + '</button>'; }).join('') + '</div>' +
        '<label class="lab">Пароль</label><input class="inp" data-pw type="password" autocomplete="current-password" placeholder="Пароль из листа «Настройки»">' +
        '<div class="mut sm" style="margin-top:8px">Пароль запоминается на этом устройстве. Расчёты тоже будут сохраняться в таблицу — их видно на телефоне и компьютере.</div>') +
      '<div class="errt" data-e></div>' + bookHtml + '</div>' +
      '<div class="ft">' + (connected() ? '<button class="btn gh" data-out>Выйти</button><span class="sp" style="flex:1"></span><button class="btn sec" data-r>' + IC.ref + 'Обновить цены</button>' : '') +
      (connected() && S.pst === 'ok' ? '<button class="btn pri" data-x>Готово</button>' : '<button class="btn pri" data-ok>Подключить</button>') + '</div>');
    var r = $('[data-r]', s.el); if (r) r.onclick = function () { s.close(); loadPrices(true); };
    $$('[data-bkdel]', s.el).forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-bkdel'); bookDel(k);
        var row = b.closest('.opt'); row.style.transition = 'opacity .3s,transform .3s'; row.style.opacity = '0'; row.style.transform = 'translateX(16px)';
        setTimeout(function () { row.remove(); }, 300);
        Object.keys(S.db).forEach(function (id) { var dd = S.db[id], ch = 0; dd.items.forEach(function (it) { if (it.src && it.src.kind === 'book' && it.src.key === 'b|' + k) { it.purchase_price = null; delete it.src; ch++; } }); if (ch) { fill(dd); dd.updated = nowIso(); push(id); } });
        saveLocal(); soft(); toast('Цена забыта');
      };
    });
    var out = $('[data-out]', s.el); if (out) out.onclick = function () { S.pass = ''; ls(LS.pass, null); S.prices = null; S.idx = []; S.byKey = {}; ls(LS.prices, null); idbSet('prices', 'null'); S.pst = 'off'; S.sync = 'local'; paintPst(); s.close(); toast('Вы вышли'); if (S.cur) view(S.cur, true); else home(true); };
    var ok = $('[data-ok]', s.el);
    if (ok) {
      $$('[data-w]', s.el).forEach(function (b) {
        b.onclick = function () {
          who = b.getAttribute('data-w');
          $$('[data-w]', s.el).forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
          $('[data-e]', s.el).textContent = ''; pw.value = ''; pw.focus();
        };
      });
      var pw = $('[data-pw]', s.el); setTimeout(function () { (pw || ok).focus(); }, 80);
      var go2 = function () {
        var ai = $('[data-api]', s.el), e = $('[data-e]', s.el);
        if (ai) { var u = ai.value.trim(); if (!/^https:\/\/script\.google\.com\//.test(u)) { e.textContent = 'Адрес должен начинаться с https://script.google.com/'; return; } S.api = u; ls(LS.api, u); }
        if (!S.api) { e.textContent = 'Нет адреса скрипта'; return; }
        S.pass = pw.value.trim(); if (!S.pass) { e.textContent = 'Введите пароль'; return; }
        S.who = who;
        ok.disabled = true; ok.innerHTML = '<span class="ld"></span>Проверяю';
        api('prices').then(function () {
          ls(LS.pass, S.pass); ls(LS.who, S.who || null); s.close(); toast(S.who === 'ai' ? 'Вы вошли как ИИ Агент' : 'Подключено'); loadPrices(); pull();
        }).catch(function (x) {
          ok.disabled = false; ok.textContent = 'Подключить'; if (x.message !== 'pass') { S.pass = ''; paintPst(); }
          e.textContent = x.message === 'pass' ? (who === 'ai' ? 'Пароль не подошёл. Пароль ИИ Агента — в таблице «Контракты ФД», лист «Настройки», строка «Пароль для ИИ Агента».' : 'Пароль не подошёл') : /Неизвестная команда/.test(x.message) ? OLD_SCRIPT :
            /Failed to fetch|NetworkError|Load failed|JSON|Unexpected token/i.test(x.message) ? 'Не удалось связаться со скриптом. Проверьте адрес и интернет.' : 'Скрипт ответил ошибкой: ' + x.message;
        });
      };
      ok.onclick = go2; if (pw) pw.onkeydown = function (ev) { if (ev.key === 'Enter') go2(); };
    }
  }

  /* ───────── переходы ───────── */
  function go(id) {
    var h = id ? '#c=' + encodeURIComponent(id) : '#';
    if (location.hash === h || (!id && !location.hash)) { route(); return; }
    location.hash = h;
  }
  function route() {
    var m = location.hash.match(/^#c=(.+)$/), id = m ? decodeURIComponent(m[1]) : '';
    S.dir = id ? 1 : -1;
    if (location.hash === '#history') { S.page = 'hist'; S.cur = null; navSync(); histView(); window.scrollTo(0, 0); return; }
    if (location.hash === '#pick') { S.page = 'pick'; S.cur = null; navSync(); pkView(); window.scrollTo(0, 0); pkLoad(); return; }
    if (location.hash === '#market') { S.page = 'mk'; S.cur = null; navSync(); mkView(); window.scrollTo(0, 0); mkLoad(); return; }
    if (location.hash === '#win') { S.page = 'win'; S.cur = null; navSync(); wView(); window.scrollTo(0, 0); if (!S.win) wLoad(); if (!S.mk || Date.now() - S.mk.at > 10 * 60e3) mkLoad(); return; }
    S.page = id && S.db[id] ? 'c' : 'home'; navSync();
    if (id && S.db[id]) { view(id); window.scrollTo(0, 0); }
    else { var was = S.cur; home(); if (!was) window.scrollTo(0, 0); else setTimeout(function () { var c = $('[data-open="' + (window.CSS && window.CSS.escape ? window.CSS.escape(was) : was) + '"]'); if (c) c.scrollIntoView({ block: 'center' }); }, 0); }
  }

  /* ───────── подборка: свежие закупки для участия (VER 44, 07.12.2026) ─────────
   * Claude раз в день в Chrome Даниила ищет в Контур.Закупках закупки Москвы и области на этапе подачи заявок
   * (office/pick-kontur.js) и приносит их сюда через адрес страницы: #pick=<gzip+base64 JSON> (данные остаются
   * в браузере, на сервер Tilda не уходят). Страница оставляет закупки, где есть наши позиции (ourGrp), и пишет их
   * в лист «Рынок» строками kind 'p' (mkput, Code.gs ≥ 12 — менять скрипт не нужно). Решение Даниила — поле my
   * (Беру / Думаю / Не интересно) через mkset. «В расчёт» делает из закупки файл frudom-contract-v1 → калькулятор. */
  var PKW = [['Беру', 'Беру'], ['Думаю', 'Думаю'], ['Не интересно', 'Не интересно']];
  function b64u(u8) { var s = '', i; for (i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function gzPack(obj) { return new Response(new Blob([JSON.stringify(obj)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer().then(function (a) { return b64u(new Uint8Array(a)); }); }
  function gzUnpack(s) { return new Response(new Blob([unb64u(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(JSON.parse); }
  /* ───────── итоги торгов и подсказка по снижению (VER 53, Code.gs v14, 14.12.2026) ─────────
   * Итог (d.out): {bid — наше снижение на торгах, %; wcut — снижение победителя, %; parts — участников; winner; at}.
   * Ставится в расчёте блоком «Итог торгов» (outHtml/outBind) вместе со статусом «Заявка подана / Выиграли / Проиграли».
   * Подсказка (advOf) собирается из трёх источников:
   *   1) «Рынок» — завершённые закупки других (лист «Рынок», kind 't'): снижение победителя (mkK), участники, заказчик, способ, НМЦК;
   *   2) наши итоги — расчёты с d.out (S.db) и архив на Диске (S.arch: статус, наше снижение, снижение победителя);
   *   3) наш порог без убытка — для расчёта calc().be, для закупки из «Подборки» — временный расчёт по её позициям с нашими ценами (pkBe).
   * Похожесть закупки: тот же заказчик (слова названия, номера должны совпасть) ×4, тот же способ ×1.6, НМЦК в пределах ×2 ×1.5.
   * Итог: обычное снижение победителя (взвешенная медиана) и «с запасом» (75-й перцентиль), шанс 0–100 и совет, какое снижение дать. */
  var ORG_W = ['государственное', 'муниципальное', 'бюджетное', 'автономное', 'казенное', 'казённое', 'учреждение', 'общеобразовательное', 'образовательное', 'дошкольное',
    'здравоохранения', 'города', 'москвы', 'московской', 'области', 'федеральное', 'унитарное', 'предприятие', 'филиал', 'гбуз', 'гбу', 'гбоу', 'гау', 'мбоу', 'мбдоу', 'мадоу', 'маоу',
    'гапоу', 'гбпоу', 'фгбу', 'фгбоу', 'фгау', 'гку', 'мку', 'мбу', 'мау', 'гуп', 'фгуп', 'ооо', 'имени', 'им', 'департамента', 'дзм', 'дтсзн', 'учреждения', 'общество', 'ограниченной', 'ответственностью'];
  function cusTok(s) {
    s = norm(s).replace(/ё/g, 'е').replace(/департамента здравоохранения города москвы/g, 'дзм');
    var w = s.split(/[^а-яa-z0-9]+/).filter(function (x) { return x && (x.length >= 3 || /\d/.test(x)) && ORG_W.indexOf(x) < 0; });
    return w;
  }
  function cusSame(a, b) {
    if (!a || !b || !a.length || !b.length) return false;
    var na = a.filter(function (x) { return /\d/.test(x); }), nb = b.filter(function (x) { return /\d/.test(x); });
    if ((na.length || nb.length) && na.sort().join() !== nb.sort().join()) return false;
    var A = {}; a.forEach(function (x) { A[x.slice(0, 6)] = 1; });
    var hit = b.filter(function (x) { return A[x.slice(0, 6)]; }).length;
    return hit / Math.max(a.length, b.length) >= 0.6;
  }
  function howOf(s) {
    s = norm(s);
    return /аукцион/.test(s) ? 'auc' : /котиров/.test(s) ? 'quo' : /конкурс/.test(s) ? 'con' : /запрос предлож/.test(s) ? 'req' : /единствен/.test(s) ? 'one' : '';
  }
  var HOW_N = { auc: 'аукцион', quo: 'котировки', con: 'конкурс', req: 'запрос предложений', one: 'у единственного' };
  function dHow(d) {
    var f = ((d.info && d.info.facts) || []).filter(function (x) { return /способ/i.test(x.k); })[0];
    return howOf((d.method || '') + ' ' + (f ? f.v : '') + ' ' + String(d.title || '').split('·')[0]);
  }
  /* выборка: рынок (S.mk или строки «Рынка», пришедшие с подборкой) + наши итоги */
  function advBase() {
    var mkT = (S.mk && S.mk.t) || S.mkT || {};
    var stamp = Object.keys(mkT).length + '|' + Object.keys(S.arch || {}).length + '|' + Object.keys(S.db).length;
    if (S.adv && S.adv.stamp === stamp) return S.adv;
    var L = [];
    Object.keys(mkT).forEach(function (id) {
      var t = mkT[id], k = mkK(t); if (!k) return;
      /* (VER 54) снижение < 0,5% при 2+ участниках — это закупка «по цене за единицу» (сумма контракта = НМЦК), снижение неизвестно — не берём;
       * при одном участнике — настоящий контракт без снижения (solo), в выборку снижения не идёт, но считается в долю «без конкурентов» */
      var cut = Math.max(0, (1 - k) * 100), pa = num(t.parts);
      if (cut < 0.5 && pa !== 1) return;
      L.push({ id: id, cut: cut, solo: pa === 1, how: howOf(t.how + ' ' + t.title), nm: num(t.nmck) || 0, parts: pa, ck: cusTok(t.cus), src: 'mk' });
    });
    var own = {};
    var addOwn = function (id, o) { if (!o || own[id]) return; o.id = id; own[id] = o; };
    Object.keys(S.db).forEach(function (id) {
      var d = S.db[id], o = d.out || {};
      if (d.status !== 'won' && d.status !== 'lost') return;
      addOwn(id, { r: d.status, bid: num(o.bid), wcut: num(o.wcut), parts: num(o.parts), ck: cusTok(d.customer), how: dHow(d), nm: num(d.nmck) || 0, t: d.title });
    });
    Object.keys(S.arch || {}).forEach(function (id) {
      var a = S.arch[id], r = a.status === 'Выиграли' ? 'won' : a.status === 'Проиграли' ? 'lost' : '';
      if (!r || own[id]) return;
      addOwn(id, { r: r, bid: num(a.bid), wcut: num(a.wcut), parts: num(a.parts), ck: cusTok(a.customer), how: howOf(a.method + ' ' + String(a.title || '').split('·')[0]), nm: num(a.nmck) || 0, t: a.title });
    });
    Object.keys(own).forEach(function (id) {
      var o = own[id], w = o.r === 'won' ? (o.bid !== null ? o.bid : o.wcut) : o.wcut;
      if (w !== null && w !== undefined && !L.some(function (x) { return x.id === id; })) L.push({ id: id, cut: w, how: o.how, nm: o.nm, parts: o.parts, ck: o.ck, src: 'own' });
    });
    S.adv = { stamp: stamp, L: L, own: own };
    return S.adv;
  }
  function wq(arr, q) { /* взвешенный перцентиль: arr [[значение, вес]] */
    arr = arr.slice().sort(function (a, b) { return a[0] - b[0]; });
    var tot = arr.reduce(function (s, x) { return s + x[1]; }, 0), acc = 0;
    for (var i = 0; i < arr.length; i++) { acc += arr[i][1]; if (acc >= tot * q) return arr[i][0]; }
    return arr.length ? arr[arr.length - 1][0] : null;
  }
  /* t: {id, cus, how, nm, be (наш порог без убытка, % или null)} */
  function advOf(t) {
    var B = advBase(), ck = cusTok(t.cus), smp = [], sameC = [], parts = [], all = 0, solo = 0;
    B.L.forEach(function (x) {
      if (x.id === t.id) return;
      var w = 1, sc = cusSame(ck, x.ck);
      if (sc) w *= 4;
      if (t.how && x.how) w *= t.how === x.how ? 1.6 : 0.6;
      if (t.nm && x.nm) { var r = x.nm / t.nm; w *= r >= 0.5 && r <= 2 ? 1.5 : r >= 0.2 && r <= 5 ? 1 : 0.5; }
      all += w; if (x.solo) { solo += w; return; }
      smp.push([x.cut, w]); if (sc) sameC.push(x.cut);
      if (x.parts !== null && x.parts !== undefined && x.parts > 0) parts.push([x.parts, w]);
    });
    var ownC = Object.keys(B.own).map(function (id) { return B.own[id]; }).filter(function (o) { return o.id !== t.id && cusSame(ck, o.ck); });
    var o = { n: smp.length, nC: sameC.length, own: ownC, solo: all ? solo / all : 0 };
    if (smp.length >= 5) { o.med = wq(smp, 0.5); o.hi = wq(smp, 0.75); }
    if (sameC.length) o.cMed = wq(sameC.map(function (x) { return [x, 1]; }), 0.5);
    if (parts.length >= 3) o.parts = wq(parts, 0.5);
    /* на сколько мы проигрывали этому заказчику: снижение победителя − наше */
    var gaps = ownC.filter(function (x) { return x.r === 'lost' && x.bid !== null && x.wcut !== null; }).map(function (x) { return x.wcut - x.bid; });
    if (gaps.length) o.gap = gaps.reduce(function (s, x) { return s + x; }, 0) / gaps.length;
    var target = o.cMed !== undefined && sameC.length >= 2 ? Math.max(o.cMed, o.med || 0) : o.hi;
    if (target !== undefined && target !== null) target = Math.round(Math.min(60, target + (o.gap > 0 ? Math.min(o.gap, 5) / 2 : 0)) * 2) / 2;
    o.target = target;
    var be = t.be;
    if (be !== null && be !== undefined && target !== undefined && target !== null) {
      o.room = be - target;
      var sc = 50 + o.room * 4;
      if (o.parts !== undefined) sc += o.parts <= 2 ? 10 : o.parts >= 6 ? -10 : 0;
      sc += Math.round(o.solo * 20);
      ownC.forEach(function (x) { sc += x.r === 'won' ? 8 : -3; });
      o.score = Math.max(0, Math.min(100, Math.round(sc)));
      o.lvl = o.score >= 65 ? 'hi' : o.score >= 40 ? 'mid' : 'lo';
      /* совет: если запас большой — можно дать больше обычного (ближе к своему порогу, но с маржой); если порога не хватает — честно сказать */
      /* совет — обычное снижение победителя «с запасом», не больше: лишнее снижение — потерянная маржа. Запас до порога показываем отдельно. */
      o.rec = o.room >= 0 ? Math.round(Math.max(0, Math.min(be - 0.5, target)) * 2) / 2 : null;
    }
    return o;
  }
  function advLine(o, be) {
    if (!o || (!o.n && !o.own.length)) return '';
    var P = [];
    if (o.med !== undefined) P.push('обычно выигрывают на <b>−' + fnum(o.med, 1) + '%</b>' + (o.hi !== undefined ? ', с запасом — <b>−' + fnum(o.hi, 1) + '%</b>' : '') + ' <span class="mut">(' + o.n + ' ' + plural(o.n, 'закупка', 'закупки', 'закупок') + ' на рынке)</span>');
    if (o.nC) P.push('у этого заказчика — <b>−' + fnum(o.cMed, 1) + '%</b> <span class="mut">(' + o.nC + ')</span>');
    if (o.parts !== undefined) P.push('участников обычно ' + fnum(o.parts, 0));
    if (o.solo >= 0.1) P.push('в ' + fnum(o.solo * 100, 0) + '% похожих был один участник — без снижения');
    if (o.own.length) { var w = o.own.filter(function (x) { return x.r === 'won'; }).length; P.push('ваши итоги у заказчика: побед ' + w + ', поражений ' + (o.own.length - w)); }
    if (o.gap > 0) P.push('в прошлый раз не хватило ≈ ' + fnum(o.gap, 1) + '%');
    if (be !== null && be !== undefined) P.push('вам без убытка примерно до <b>−' + fnum(Math.floor(be * 10) / 10, 1) + '%</b>' + (be > 50 ? ' <span class="neg">— подозрительно много, проверьте цены в расчёте</span>' : ''));
    return P.join(' · ');
  }
  var ADV_L = { hi: 'Шанс высокий', mid: 'Шанс средний', lo: 'Шанс низкий' };
  function advVerdict(o) {
    if (!o || o.score === undefined) return '';
    var t = o.rec !== null && o.rec !== undefined ? 'Советуем −' + fnum(o.rec, 1) + '%' + (o.room >= 3 ? ', запас до порога ещё ' + fnum(Math.floor(o.room * 10) / 10, 1) + '%' : ', запас небольшой') : 'Обычно выигрывают на −' + fnum(o.target, 1) + '% — это больше вашего порога без убытка';
    return '<span class="adv ' + o.lvl + '"><i></i>' + ADV_L[o.lvl] + '</span> <b>' + t + '</b>';
  }
  /* порог без убытка для закупки из «Подборки»: временный расчёт по её позициям с нашими ценами (как «В расчёт», но без сохранения) */
  /* порог без убытка по закупке из «Подборки» — дорогой подбор цен по всем товарам; запоминается на устройстве на сутки (IndexedDB 'pkbe') */
  function pkBeKey(r) { return r.id + '|' + S.idx.length + '|' + (r.items ? r.items.length : 0); }
  function pkBeHas(r) { return !S.idx.length || !r.items || !r.items.length || (S.pkBeC && S.pkBeC[pkBeKey(r)] !== undefined); }
  function pkBe(r) {
    if (!S.idx.length || !r.items || !r.items.length) return null;
    var key = pkBeKey(r); S.pkBeC = S.pkBeC || {};
    if (S.pkBeC[key] !== undefined) return S.pkBeC[key];
    var v = null;
    try {
      var d = normalize(pkContract(r)); d.cut = 0; fill(d);
      var c = calc(d), sumK = 0, costK = 0;
      d.items.forEach(function (it, i) { if (it.purchase_price !== null && it.purchase_price !== undefined) { sumK += c.lines[i].base; costK += it.quantity * it.purchase_price; } });
      /* хватает, если цены есть у позиций на ≥ 60% суммы; остальное считаем с той же наценкой */
      if (c.sum > 0 && sumK / c.sum >= 0.6) v = (1 - costK / ((1 - c.tax) * sumK)) * 100;
      if (v !== null) v = { be: Math.round(v * 10) / 10, cov: Math.round(sumK / c.sum * 100) };
    } catch (e) { v = null; }
    S.pkBeC[key] = v;
    idbLater('pkbe', function () { return JSON.stringify({ day: new Date().toISOString().slice(0, 10), v: S.pkBeC }); });
    return v;
  }
  /* досчитать пороги частями, не замораживая страницу; потом перерисовать */
  function pkBeRun(rows) {
    if (S.pkBeBusy) return; S.pkBeBusy = { done: 0, all: rows.length };
    var i = 0, step = function () {
      var t = Date.now();
      while (i < rows.length && Date.now() - t < 35) { pkBe(rows[i]); i++; }
      S.pkBeBusy.done = i;
      var el = $('[data-pkprog]'); if (el) { el.textContent = i + ' из ' + rows.length; var b = $('[data-pkbar]'); if (b) b.style.width = Math.round(i / rows.length * 100) + '%'; }
      if (i < rows.length) setTimeout(step, 0); else { S.pkBeBusy = null; S.pkAC = {}; if (S.page === 'pick') pkView(true); }
    };
    setTimeout(step, 0);
  }
  function pkAdv(r) {
    var b = pkBe(r);
    var o = advOf({ id: r.id, cus: r.c, how: howOf((r.how || '') + ' ' + (r.type || '')), nm: num(r.nmck) || 0, be: b ? b.be : null });
    o.beCov = b ? b.cov : null; o.be = b ? b.be : null;
    return o;
  }
  /* блок «Итог торгов» в расчёте */
  function outShow(d) { var dl = deadline(d.deadline); return d.status === 'go' || d.status === 'sent' || d.status === 'won' || d.status === 'lost' || (dl && dl.left < 0); }
  function outHtml(d) {
    if (!outShow(d)) return '<div data-out hidden></div>';
    var o = d.out || {}, w = S.win && S.win[d.number], wc = null;
    if (w && num(w.price) && num(w.nmck)) wc = Math.round((1 - num(w.price) / num(w.nmck)) * 1000) / 10;
    var b = function (k, t) { return '<button data-os="' + k + '" class="' + k + (d.status === k ? ' on' : '') + '">' + t + '</button>'; };
    var lost = d.status === 'lost', won = d.status === 'won';
    return '<div class="outb" data-out><div class="outh"><b>Итог торгов</b><div class="hst">' + b('sent', 'Заявка подана') + b('won', 'Выиграли') + b('lost', 'Проиграли') + b('skip', 'Не подавали') + '</div></div>' +
      '<div class="outf">' +
      '<label><small>Наше снижение на торгах</small><span class="cutbox"><input data-ob inputmode="decimal" placeholder="' + fnum(d.cut || 0, 1) + '" value="' + (o.bid !== undefined && o.bid !== null ? fnum(o.bid, 1) : '') + '">%</span></label>' +
      (won ? '' : '<label><small>Победитель снизил</small><span class="cutbox"><input data-ow inputmode="decimal" placeholder="' + (wc !== null ? fnum(wc, 1) : '') + '" value="' + (o.wcut !== undefined && o.wcut !== null ? fnum(o.wcut, 1) : '') + '">%</span></label>') +
      '<label><small>Участников</small><span class="cutbox"><input data-op inputmode="numeric" value="' + (o.parts ? o.parts : '') + '"></span></label>' +
      (lost ? '<label class="wide"><small>Кто выиграл</small><input class="inp" data-ow2 placeholder="' + esc(w && w.winner || 'Название или ИНН') + '" value="' + esc(o.winner || '') + '"></label>' : '') +
      '</div><p class="mut sm" style="margin:8px 0 0">Итоги копятся в архиве — по ним сайт подсказывает снижение и шанс в «Подборке».' + (wc !== null && (o.wcut === undefined || o.wcut === null) && !won ? ' По данным ЕИС победитель снизил на ' + fnum(wc, 1) + '%.' : '') + '</p></div>';
  }
  function outBind(d) {
    var box = $('[data-out]'); if (!box || box.hidden) return;
    var save = function () { d.out = d.out || {}; d.out.at = nowIso(); touchSoon(d); };
    $$('[data-os]', box).forEach(function (x) {
      x.onclick = function () {
        var k = x.getAttribute('data-os'); d.status = d.status === k ? '' : k; if (d.status) delete d.fresh;
        d.out = d.out || {};
        if ((k === 'won' || k === 'lost' || k === 'sent') && (d.out.bid === undefined || d.out.bid === null)) d.out.bid = d.cut || 0;
        if (k === 'won') { d.out.wcut = d.out.bid; d.out.winner = 'мы'; }
        if (k === 'lost') { var w = S.win && S.win[d.number]; if ((d.out.wcut === undefined || d.out.wcut === null) && w && num(w.price) && num(w.nmck)) d.out.wcut = Math.round((1 - num(w.price) / num(w.nmck)) * 1000) / 10; if (!d.out.winner && w && w.winner) d.out.winner = w.winner; if (d.out.winner === 'мы') d.out.winner = ''; }
        d.out.at = nowIso(); touch(d); S.adv = null;
        toast(d.status ? 'Статус: ' + ST_K[d.status] : 'Статус снят');
        view(d.number, true);
      };
    });
    var bi = $('[data-ob]', box), wi = $('[data-ow]', box), pi = $('[data-op]', box), wn = $('[data-ow2]', box);
    if (bi) bi.oninput = function () { d.out = d.out || {}; d.out.bid = num(bi.value); if (d.status === 'won') d.out.wcut = d.out.bid; save(); };
    if (wi) wi.oninput = function () { d.out = d.out || {}; d.out.wcut = num(wi.value); save(); };
    if (pi) pi.oninput = function () { d.out = d.out || {}; d.out.parts = num(pi.value); save(); };
    if (wn) wn.oninput = function () { d.out = d.out || {}; d.out.winner = wn.value.slice(0, 200); save(); };
  }
  /* подсказка в расчёте — под порогом без убытка */
  function advCalcHtml(d, c) {
    if (connected() && !S.archAt) archLoad();
    if (!S.mk && !S.mkT && connected() && !S.mkBusy) { S.mkBusy = 1; mkLoad().then(function () { S.mkBusy = 0; S.adv = null; if (S.cur === d.number) upd(); }); }
    var be = c.full && c.be !== null ? c.be * 100 : null;
    var o = advOf({ id: d.number, cus: d.customer, how: dHow(d), nm: num(d.nmck) || 0, be: be });
    var line = advLine(o, null); if (!line) return '';
    var v = advVerdict(o);
    var set = o.rec !== null && o.rec !== undefined ? o.rec : o.target;
    return (v ? v + ' ' : '') + (set !== null && set !== undefined && Math.abs(set - (d.cut || 0)) >= 0.5 ? '<button class="lnkb" data-advset="' + set + '">поставить −' + fnum(set, 1) + '%</button>' : '') + '<div class="mut sm">' + line + '</div>';
  }

  /* ───────── история заказчика (VER 62, 16.12.2026) ─────────
   * В расчёте под подсказкой — прошлые закупки этого же заказчика с похожими товарами: дата, НМЦК → цена победителя,
   * снижение, сколько было заявок, кто выиграл. Данные — строки «Рынка» kind 't' (тот же заказчик: ИНН cinn или cusSame).
   * Если истории нет или она старая — кнопка «Собрать историю в Контуре»: в лист «Рынок» пишется запрос kind 'q'
   * (key 'q:<номер>', data {id, cus, inn, words, title, at, st:'wait'}). Собирает Claude в Chrome Даниила
   * (office/hist-kontur.js, вход в Контур под ИП Байдаровым): window.fdcHistGo() уводит вкладку на
   * zakupki.kontur.ru/robots.txt#fdch=<запросы>, скрипт собирает завершённые закупки заказчика со всеми ставками
   * и возвращает их сюда: frudom.ru/contracts#hist=<gzip+base64url> → hcReceive пишет строки 't' (со ставками bids)
   * и отмечает запросы выполненными. ЕИС с 11.12.2026 закрыт проверкой браузера — офисный компьютер его не читает. */
  function hcInn(d) {
    var f = ((d.info && d.info.facts) || []).map(function (x) { return x.k + ' ' + x.v; }).join(' ') + ' ' + (d.customer || '');
    var m = f.match(/ИНН[^\d]{0,12}(\d{10})(?!\d)/); return m ? m[1] : '';
  }
  function hcTs(s) {
    s = String(s || ''); var m = s.match(/(\d{2})\.(\d{2})\.(\d{4})/);
    if (m) return Date.UTC(+m[3], +m[2] - 1, +m[1]);
    var t = Date.parse(s); return isNaN(t) ? 0 : t;
  }
  function hcDt(t) { var x = hcTs(t.pub || t.res); if (!x) return ''; var d = new Date(x), p = function (n) { return ('0' + n).slice(-2); }; return p(d.getUTCDate()) + '.' + p(d.getUTCMonth() + 1) + '.' + String(d.getUTCFullYear()).slice(2); }
  function hcGrp(d) { var g = {}; (d.items || []).forEach(function (it) { var x = ourGrp(it.name || ''); if (x) g[x] = 1; }); return g; }
  function hcRows(d) {
    var T = (S.mk && S.mk.t) || S.mkT || {}, ck = cusTok(d.customer || ''), inn = hcInn(d), G = hcGrp(d), anyG = Object.keys(G).length > 0;
    return Object.keys(T).map(function (k) { return T[k]; }).filter(function (t) {
      if (!t || t.id === d.number) return false;
      var same = (inn && t.cinn && t.cinn === inn) || cusSame(ck, cusTok(t.cus || ''));
      if (!same) return false;
      if (!anyG) return true;
      var tg = {}; (t.items || []).forEach(function (x) { if (x[5]) tg[x[5]] = 1; });
      if (!(t.items || []).length) { var g0 = ourGrp(t.title || ''); if (g0) tg[g0] = 1; }
      return Object.keys(G).some(function (g) { return tg[g]; }) || (num(t.share) || 0) > 0;
    }).sort(function (a, b) { return hcTs(b.pub || b.res) - hcTs(a.pub || a.res); });
  }
  function hcCut(t) { var k = mkK(t); return k ? Math.max(0, (1 - k) * 100) : null; }
  function hcMed(a) { a = a.slice().sort(function (x, y) { return x - y; }); if (!a.length) return null; var m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function hcThs(n) { n = num(n); if (n === null) return '—'; return n >= 1e6 ? fnum(n / 1e6, 2) + ' млн' : fnum(Math.round(n / 1000), 0) + ' тыс'; }
  function hcState(d) {
    var q = S.hq && S.hq[d.number]; if (!q) return '';
    if (q.st === 'wait') return 'Запрос на сбор записан ' + esc(dtRu(q.at)) + '. Напишите Claude: «собери историю заказчиков» — он соберёт в Контуре.';
    if (q.st === 'done') return 'Собрано ' + esc(dtRu(q.done)) + (q.n !== undefined ? ' · закупок заказчика найдено: ' + esc(String(q.n)) : '') + (q.err ? ' · ' + esc(q.err) : '');
    return '';
  }
  function hcHtml(d) {
    if (!d || !d.customer) return '';
    if (!connected()) return '';
    var L = hcRows(d), all = S.hcAll === d.number, show = all ? L : L.slice(0, 6);
    var cuts = L.map(hcCut).filter(function (x) { return x !== null; }), med = hcMed(cuts);
    var pa = L.map(function (t) { return num(t.parts); }).filter(function (x) { return x; }), pm = hcMed(pa);
    var q = S.hq && S.hq[d.number], wait = q && q.st === 'wait';
    var head = '<div class="hch"><b>История заказчика' + (L.length ? ' · ' + L.length : '') + '</b>' +
      (S.mk || S.mkT ? '' : '<span class="mut sm">загружаю…</span>') + '</div>';
    var sum = L.length ? '<p class="hcsum">' + (med !== null ? 'Победители у этого заказчика обычно снижают на <b>' + fnum(Math.round(med * 10) / 10, 1) + '%</b>' + (cuts.length > 1 ? ' (от ' + fnum(Math.round(Math.min.apply(null, cuts)), 0) + ' до ' + fnum(Math.round(Math.max.apply(null, cuts)), 0) + '%)' : '') : 'Снижение победителей неизвестно') +
      (pm ? ', заявок обычно <b>' + fnum(Math.round(pm), 0) + '</b>' : '') + '.</p>' : '<p class="mut sm" style="margin:0 0 6px">Прошлых закупок этого заказчика с похожими товарами в «Рынке» пока нет.</p>';
    var rows = show.map(function (t) {
      var c = hcCut(t), pc = mkPc(t);
      return '<button class="hcr" data-hct="' + esc(t.id) + '"><span class="d">' + esc(hcDt(t)) + '</span><span class="t">' + esc(t.title || t.id) + '</span>' +
        '<span class="c">' + (c !== null ? (c < 0.5 ? 'без снижения' : '−' + fnum(Math.round(c * 10) / 10, 1) + '%') : '—') + '</span>' +
        '<span class="s">' + hcThs(t.nmck) + ' → ' + (pc ? hcThs(pc) : '?') + (t.parts ? ' · заявок ' + esc(String(t.parts)) : '') + (t.win ? ' · ' + esc(mkShort(t.win)) : '') + '</span></button>';
    }).join('');
    var more = L.length > 6 ? '<button class="lnkb" data-hcall>' + (all ? 'Свернуть' : 'Показать все ' + L.length) + '</button>' : '';
    var st = hcState(d);
    var btn = wait ? '' : '<button class="lnkb" data-hcask>' + (q && q.st === 'done' ? 'Собрать заново в Контуре' : 'Собрать историю в Контуре') + '</button>';
    return head + sum + (rows ? '<div class="hcl">' + rows + '</div>' : '') + '<div class="hcf">' + more + btn + '</div>' + (st ? '<p class="mut sm" style="margin:6px 0 0">' + st + '</p>' : '');
  }
  function hcUpd(d, M) {
    var box = $('[data-hc]', M); if (!box) return;
    var h = hcHtml(d); if (box._h === h) return; box._h = h; box.innerHTML = h;
    $$('[data-hct]', box).forEach(function (el) { el.onclick = function () { hcOpen(el.getAttribute('data-hct')); }; });
    var a = $('[data-hcall]', box); if (a) a.onclick = function () { S.hcAll = S.hcAll === d.number ? '' : d.number; hcUpd(d, M); };
    var k = $('[data-hcask]', box); if (k) k.onclick = function () { hcAsk(d).then(function () { hcUpd(d, M); }); };
  }
  function hcOpen(id) {
    if (S.mk) return mkTn(id);
    mkTn(id);
    if (connected() && !S.mkBusy) { S.mkBusy = 1; mkLoad().then(function () { S.mkBusy = 0; }); }
  }
  function hcWords(d) {
    var its = (d.items || []).map(function (it) { return { n: String(it.name || ''), w: (num(it.quantity) || 1) * (num(it.unit_price) || 0), g: ourGrp(it.name || '') }; });
    var our = its.filter(function (x) { return x.g; }); if (our.length) its = our;
    return its.sort(function (a, b) { return b.w - a.w; }).slice(0, 8).map(function (x) { return x.n.split(/[,(]/)[0].trim().slice(0, 40); });
  }
  function hcAsk(d) {
    if (!connected()) { toast('Нужен пароль таблицы'); return Promise.resolve(); }
    var q = { id: d.number, cus: d.customer || '', inn: hcInn(d), words: hcWords(d), title: String(d.title || '').slice(0, 200), at: new Date().toISOString(), st: 'wait' };
    return api('mkput', { rows: [{ key: 'q:' + d.number, kind: 'q', inn: q.inn, name: String(q.cus).slice(0, 300), data: q }] }).then(function () {
      S.hq = S.hq || {}; S.hq[d.number] = q;
      toast('Запрос записан. Напишите Claude: «собери историю заказчиков»');
    }).catch(function (e) { toast('Не записалось: ' + e.message); });
  }
  /* для Claude: открытые запросы → вкладка Контура */
  window.fdcHistReady = function () { return !!(S.hq || S.pkErr); };
  window.fdcHistList = function () { var H = S.hq || {}; return JSON.stringify(Object.keys(H).map(function (k) { return H[k]; }).filter(function (q) { return q.st === 'wait'; })); };
  window.fdcHistGo = function (all) {
    var H = S.hq || {}, L = Object.keys(H).map(function (k) { return H[k]; }).filter(function (q) { return all || q.st === 'wait'; })
      .map(function (q) { return { id: q.id, cus: q.cus, inn: q.inn || '', words: q.words || [], title: q.title || '' }; });
    if (!L.length) return Promise.resolve(0);
    return gzPack(L).then(function (z) { location.href = 'https://zakupki.kontur.ru/robots.txt#fdch=' + z; return L.length; });
  };
  /* приём от Claude: #hist=… → строки «Рынка» kind 't' (со ставками) + запросы выполнены */
  function hcReceive(payload) {
    var R = window.__fdcHistRecv = { stage: 'распаковка', got: 0, saved: 0, err: '', done: false };
    var fin = function (e) { if (e) R.err = String(e.message || e); R.done = true; R.stage = e ? 'ошибка' : 'готово'; toast(e ? 'История заказчиков не сохранилась: ' + R.err : 'История заказчиков: закупок ' + R.got + ', запросов выполнено ' + (R.reqs || 0)); };
    if (!connected()) return fin(new Error('нет пароля таблицы'));
    var o;
    gzUnpack(payload).then(function (x) {
      o = x || {}; R.got = (o.rows || []).length; R.stage = 'чтение «Рынка»';
      return api('mklist');
    }).then(function (j) {
      var old = {}, oq = {};
      (j.rows || []).forEach(function (r) { if (r.kind === 't' && r.data && r.data.id) old[r.data.id] = r.data; if (r.kind === 'q' && r.data && r.data.id) oq[r.data.id] = r.data; });
      var rows = (o.rows || []).filter(function (r) { return r && r.id && /^[\w\-]{4,40}$/.test(r.id); }).map(function (r) {
        var m = Object.assign({}, old[r.id] || {}, r);
        if ((old[r.id] || {}).items && (old[r.id].items || []).length > (r.items || []).length) m.items = old[r.id].items;
        return { key: 't:' + r.id, kind: 't', inn: m.inn || '', name: String(m.title || '').slice(0, 300), data: m };
      });
      var now = new Date().toISOString();
      (o.reqs || []).forEach(function (q) {
        if (!q || !q.id) return;
        var b = Object.assign({}, oq[q.id] || { id: q.id, cus: q.cus || '' }, { st: 'done', done: now, n: q.n || 0, err: q.err || '' });
        rows.push({ key: 'q:' + q.id, kind: 'q', inn: b.inn || '', name: String(b.cus || '').slice(0, 300), data: b });
      });
      R.reqs = (o.reqs || []).length; R.stage = 'запись';
      var i = 0;
      var next = function () {
        if (i >= rows.length) return null;
        var part = rows.slice(i, i + 30); i += 30;
        return api('mkput', { rows: part }).then(function (j2) { R.saved += (j2.added || 0) + (j2.updated || 0); return next(); });
      };
      return next();
    }).then(function () { fin(); S.mk = null; S.mkT = null; S.adv = null; pkLoad(); }).catch(fin);
  }

  function pkNorm(r) {
    var its = (r.items || []).map(function (x) { return [x[0], x[1], x[2], x[3], x[4], ourGrp(x[0]) || '']; });
    var sm = function (x) { return num(x[4]) || (num(x[1]) || 0) * (num(x[3]) || 0); };
    var all = 0, our = 0, g = {}; its.forEach(function (x) { var w = sm(x); all += w; if (x[5]) { our += w; g[x[5]] = 1; } });
    var noSum = its.length && !all;
    if (noSum) { all = its.length; our = its.filter(function (x) { return x[5]; }).length; }
    r.items = its;
    r.share = all ? Math.round(our / all * 1000) / 10 : (its.length ? 0 : (ourGrp(r.t) ? null : 0));
    r.ourSum = noSum ? Math.round((num(r.nmck) || 0) * (all ? our / all : 0)) : Math.round(our);
    r.grp = Object.keys(OUR_G).filter(function (k) { return g[k]; });
    if (!its.length && ourGrp(r.t)) r.grp = [ourGrp(r.t)];
    r.noSum = !!noSum;
    r.left = r.dl ? (Date.parse(r.dl) - Date.now()) / 864e5 : null;
    return r;
  }
  function pkOur(r) { return r.grp && r.grp.length > 0; }
  function pkLoad(show) {
    if (!connected()) return Promise.resolve();
    S.pkErr = '';
    return api('mklist').then(function (j) {
      var T = {};
      var MT = {}, HQ = {};
      (j.rows || []).forEach(function (r) {
        if (r.kind === 'p' && r.data && r.data.id) T[r.data.id] = Object.assign(pkNorm(r.data), { my: r.my || '', note: r.note || '', _key: r.key });
        if (r.kind === 't' && r.data && r.data.id) { var t0 = mkNorm(r.data); if (!t0.skip) MT[t0.id] = t0; }
        if (r.kind === 'q' && r.data && r.data.id) HQ[r.data.id] = r.data;
      });
      S.hq = HQ; S.sent = j.seen || null;
      if (!S.mk) S.mkT = MT;
      S.pk = { t: T, at: Date.now() }; S.adv = null; navSync(); archLoad();
      if (S.page === 'pick') pkView(true);
      if (show) toast('Обновлено');
    }).catch(function (e) { S.pkErr = e.message === 'Неизвестная команда' ? 'old' : e.message; if (S.page === 'pick') pkView(true); });
  }
  /* приём от Claude: #pick=… → в лист «Рынок» (только закупки с нашими позициями) */
  function pkReceive(payload) {
    var R = window.__fdcRecv = { stage: 'распаковка', got: 0, our: 0, saved: 0, added: 0, err: '', done: false };
    var fin = function (e) { if (e) R.err = String(e.message || e); R.done = true; R.stage = e ? 'ошибка' : 'готово'; if (S.page === 'pick') pkView(true); toast(e ? 'Подборка не сохранилась: ' + R.err : 'Подборка: новых закупок ' + R.added + ', обновлено ' + (R.saved - R.added)); };
    if (!connected()) return fin(new Error('нет пароля таблицы'));
    gzUnpack(payload).then(function (o) {
      var rows = (o.rows || []).filter(function (r) { return r && r.id && /^[\w\-]{4,40}$/.test(r.id); });
      R.got = rows.length; R.kst = o.st || null;
      var keep = rows.filter(function (r) { var c = pkNorm(JSON.parse(JSON.stringify(r))); return pkOur(c); });
      R.our = keep.length; R.stage = 'запись';
      var out = keep.map(function (r) { return { key: 'p:' + r.id, kind: 'p', inn: r.inn || '', name: String(r.t || '').slice(0, 300), data: r }; });
      var i = 0;
      var next = function () {
        if (i >= out.length) { fin(); pkLoad(); return; }
        var part = out.slice(i, i + 30); i += 30;
        /* ответ таблицы иногда зависает навсегда — ждём 60 с и шлём пачку заново (mkput по ключу, повтор не задваивает) */
        var put = function (k) {
          var ac = window.AbortController ? new AbortController() : null, tm;
          var t = new Promise(function (_, no) { tm = setTimeout(function () { if (ac) ac.abort(); no(new Error('таблица не ответила')); }, 60000); });
          return Promise.race([api('mkput', { rows: part, _sig: ac && ac.signal }), t]).then(function (j) { clearTimeout(tm); return j; }, function (e) { clearTimeout(tm); if (k < 3 && e.message !== 'pass') { R.retry = (R.retry || 0) + 1; return put(k + 1); } throw e; });
        };
        return put(1).then(function (j) { R.saved += (j.added || 0) + (j.updated || 0); R.added += j.added || 0; return next(); });
      };
      return next();
    }).catch(fin);
  }
  /* для Claude: какие закупки уже собраны (их состав в Контуре повторно не открываем) → вкладка Контура */
  window.fdcPickGo = function () {
    var ids = S.pk ? Object.keys(S.pk.t).filter(function (k) { var r = S.pk.t[k]; return r.left === null || r.left > -1; }) : [];
    return gzPack(ids).then(function (z) { location.href = 'https://zakupki.kontur.ru/robots.txt#fdck=' + z; return ids.length; });
  };
  window.fdcPickReady = function () { return !!(S.pk || S.pkErr); };
  /* для Claude: короткий итог для сообщения Даниилу — новые сегодня с нашими позициями, крупные сверху */
  window.fdcPickToday = function () {
    var t = new Date().toISOString().slice(0, 10), L = S.pk ? Object.keys(S.pk.t).map(function (k) { return S.pk.t[k]; }) : [];
    var nw = L.filter(function (r) { return r.found === t && !r.my && pkOur(r) && (r.left === null || r.left > 0); }).sort(function (a, b) { return (num(b.ourSum) || 0) - (num(a.ourSum) || 0); });
    return JSON.stringify({ всего: L.length, новых: nw.length, recv: window.__fdcRecv || null, top: nw.slice(0, 8).map(function (r) { return [pkTitle(r), mkShort(r.c || ''), r.nmck, r.ourSum, r.share, pkDl(r)]; }) });
  };
  function pkTitle(r) { var h = r.how || ''; return (h ? h.charAt(0).toUpperCase() + h.slice(1) + ' · ' : '') + (r.t || r.id); }
  function pkLeft(r) {
    if (r.left === null) return '';
    if (r.left < 0) return '<span class="pill gone">приём закончен</span>';
    var d = Math.floor(r.left);
    return '<span class="pill' + (r.left < 2 ? ' hot' : r.left < 4 ? ' soon' : '') + '">' + (d < 1 ? 'меньше суток' : 'осталось ' + d + ' ' + plural(d, 'день', 'дня', 'дней')) + '</span>';
  }
  function plural(n, a, b, c) { n = Math.abs(n) % 100; var m = n % 10; return n > 10 && n < 20 ? c : m > 1 && m < 5 ? b : m === 1 ? a : c; }
  function pkDl(r) { return r.dl ? dtRu(r.dl) : ''; }
  function pkLaw(r) { return r.law === '44' || r.law === '223' ? r.law + '-ФЗ' : r.law === 'ком' ? 'коммерческая' : r.law === 'малая' ? 'малая закупка' : r.law || ''; }
  /* страницы: ‹ 1 2 3 … 9 › и «21–40 из 166» */
  function pagerHtml(pg, pages, a, b, total) {
    var nums = [], add = function (i) { if (nums.indexOf(i) < 0 && i >= 0 && i < pages) nums.push(i); };
    add(0); for (var i = pg - 2; i <= pg + 2; i++) add(i); add(pages - 1); nums.sort(function (x, y) { return x - y; });
    var h = '', prev = -1;
    nums.forEach(function (n) { if (prev >= 0 && n - prev > 1) h += '<span class="pgdots">…</span>'; h += '<button data-pg="' + n + '" class="' + (n === pg ? 'on' : '') + '">' + (n + 1) + '</button>'; prev = n; });
    return '<div class="pager"><button data-pg="' + (pg - 1) + '" class="pgar"' + (pg ? '' : ' disabled') + ' aria-label="Назад">‹</button>' + h +
      '<button data-pg="' + (pg + 1) + '" class="pgar"' + (pg < pages - 1 ? '' : ' disabled') + ' aria-label="Вперёд">›</button></div><div class="pginfo mut sm">' + a + '–' + b + ' из ' + total + '</div>';
  }
  function pkView(quiet, onlyBody) {
    var main = $('#fdc-main'); if (!main) return; S.cur = null;
    var f = S.pkf === undefined ? 'new' : S.pkf, q = norm(S.pkq || ''), so = S.pks || 'ch', minS = S.pkm === undefined ? 20 : S.pkm;
    var T = S.pk ? Object.keys(S.pk.t).map(function (k) { return S.pk.t[k]; }) : [];
    var live = T.filter(function (r) { return r.left === null || r.left > 0 || r.my === 'Беру'; });
    var fit = function (r) { return pkOur(r) && (minS <= 0 || r.share === null || (num(r.share) || 0) >= minS || (num(r.ourSum) || 0) >= 300000); };
    var base = live.filter(fit);
    var qf = function (r) { return !q || norm([r.t, r.c, r.id, r.place, (r.items || []).map(function (x) { return x[0]; }).join(' ')].join(' ')).indexOf(q) >= 0; };
    var found = q ? base.filter(qf) : base;
    var cnt = { new: 0, 'Беру': 0, 'Думаю': 0, 'Не интересно': 0, all: found.length };
    found.forEach(function (r) { if (!r.my) cnt.new++; else if (cnt[r.my] !== undefined) cnt[r.my]++; });
    var today = new Date().toISOString().slice(0, 10), fresh = base.filter(function (r) { return !r.my && r.found === today; }).length;
    var head = '<div class="bar" style="margin-top:28px"><h2>Подборка <span class="mut" data-pkcnt>' + (q ? found.length + ' из ' + base.length : base.length) + '</span></h2>' +
      '<label class="find">' + IC.find + '<input class="inp" type="search" enterkeyhint="search" data-pkq placeholder="Название, заказчик, товар, номер" value="' + esc(S.pkq || '') + '"></label></div>' +
      '<p class="mut sm" style="margin:0 0 14px">Закупки Москвы и области, где идёт приём заявок и есть наши позиции. Каждый день их ищет Claude в Контур.Закупках (там же ЕИС, коммерческие площадки и малые закупки). Отметьте «Беру» — и нажмите «В расчёт».' + (fresh ? ' <b>Сегодня новых: ' + fresh + '.</b>' : '') + '</p>';
    var body;
    if (S.pkErr === 'old') body = '<div class="woff bad"><i></i>В таблице старый скрипт. Нужен Code.gs версии 12 и «Новая версия» развертывания.</div>';
    else if (!connected()) body = '<div class="woff bad"><i></i>Нет связи с таблицей — нажмите кнопку справа вверху и введите пароль.</div>';
    else if (!S.pk) body = '<div class="empty">' + (S.pkErr ? 'Не загрузилось: ' + esc(S.pkErr) : 'Загружаю…') + '</div>';
    else {
      var R = window.__fdcRecv, rcv = R && !R.done ? '<div class="woff"><i></i>Сохраняю новую подборку: ' + esc(R.stage) + ' ' + R.saved + ' из ' + R.our + '…</div>' : '';
      var chip = function (k, t, n) { return '<button data-pkf="' + esc(k) + '" class="' + (f === k ? 'on' : '') + (k === 'new' && n ? ' nw' : '') + '">' + t + '<b>' + n + '</b></button>'; };
      var list = found.filter(function (r) { return f === 'all' ? true : f === 'new' ? !r.my : r.my === f; });
      var need = so === 'ch' ? list.filter(function (r) { return !pkBeHas(r); }) : [];
      if (need.length > 6 || S.pkBeBusy) { if (need.length) pkBeRun(need); }
      var calcing = !!S.pkBeBusy;
      if (!calcing) list.sort(function (a, b) { if (so === 'ch') { var sa = pkAdvC(a), sb = pkAdvC(b); return (sb.score === undefined ? -1 : sb.score) - (sa.score === undefined ? -1 : sa.score) || (num(b.ourSum) || 0) - (num(a.ourSum) || 0); } return so === 'new' ? String(b.found || '').localeCompare(String(a.found || '')) || dIso(b.pub).localeCompare(dIso(a.pub)) : so === 'our' ? (num(b.ourSum) || 0) - (num(a.ourSum) || 0) : so === 'share' ? (num(b.share) || 0) - (num(a.share) || 0) : so === 'nmck' ? (num(b.nmck) || 0) - (num(a.nmck) || 0) : (a.left === null ? 1e9 : a.left) - (b.left === null ? 1e9 : b.left); });
      var PP = 20, pages = Math.max(1, Math.ceil(list.length / PP)); S.pkPg = Math.min(Math.max(0, S.pkPg || 0), pages - 1);
      var from = S.pkPg * PP, shown = list.slice(from, from + PP);
      var sel = '<label class="mksort"><small>Порядок</small><select class="inp" data-pks>' + [['ch', 'Больше шансов выиграть'], ['dl', 'Скоро конец подачи'], ['new', 'Свежие'], ['our', 'Больше наших позиций'], ['share', 'Больше доля наших'], ['nmck', 'Больше НМЦК']].map(function (o) { return '<option value="' + o[0] + '"' + (so === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
      var ms = '<label class="mksort"><small>Наших позиций</small><select class="inp" data-pkm>' + [[20, 'от 20% закупки'], [50, 'от 50% закупки'], [0, 'хоть одна']].map(function (o) { return '<option value="' + o[0] + '"' + (minS === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
      body = rcv + '<div class="hst">' + chip('new', 'Новые', cnt.new) + chip('Беру', 'Беру', cnt['Беру']) + chip('Думаю', 'Думаю', cnt['Думаю']) + chip('Не интересно', 'Не интересно', cnt['Не интересно']) + chip('all', 'Все', cnt.all) + '</div>' +
        '<div class="mkbar">' + ms + sel + '</div>' +
        (calcing ? '<div class="pkcalc"><b>Считаю шансы выиграть: <span data-pkprog>' + S.pkBeBusy.done + ' из ' + S.pkBeBusy.all + '</span></b><span class="mut sm">Подбираю закупочные цены ко всем закупкам, чтобы отсортировать. Сегодня второй раз считать не придётся.</span><i><u data-pkbar style="width:' + Math.round(S.pkBeBusy.done / Math.max(1, S.pkBeBusy.all) * 100) + '%"></u></i></div>' :
        '<div class="mkl">' + (list.length ? shown.map(pkRow).join('') : '<div class="empty">' + (q ? (found.length ? 'В этой вкладке не нашлось — нажмите «Все»' : 'Ничего не нашлось по «' + esc(S.pkq) + '»') : T.length ? 'Здесь пусто' : 'Подборки ещё нет — Claude принесёт её при ближайшей проверке') + '</div>') + '</div>') +
        (pages > 1 && !calcing ? pagerHtml(S.pkPg, pages, from + 1, from + shown.length, list.length) : '') +
        '<div style="margin-top:22px;text-align:center"><button class="btn gh" data-pkre>Обновить</button></div>';
    }
    var qline = q ? '<p class="sm" style="margin:-6px 0 12px"><b>Найдено: ' + found.length + '</b> <button class="btn gh" data-pkqx style="padding:4px 12px;margin-left:8px">Сбросить поиск</button></p>' : '';
    var fq = $('[data-pkq]', main); if (fq && document.activeElement === fq) onlyBody = true; /* не выбивать человека из поля поиска */
    var pb = onlyBody && $('[data-pkbody]', main), pc = $('[data-pkcnt]', main);
    if (pb && pc) { pb.innerHTML = qline + body; pc.textContent = q ? found.length + ' из ' + base.length : String(base.length); }
    else main.innerHTML = '<div class="pg"' + (quiet ? ' style="animation:none"' : '') + '><div class="w">' + head + '<div data-pkbody>' + qline + body + '</div></div></div>';
    $$('[data-pkf]', main).forEach(function (b) { b.onclick = function () { S.pkf = b.getAttribute('data-pkf'); S.pkPg = 0; pkView(true); }; });
    var sl = $('[data-pks]', main); if (sl) sl.onchange = function () { S.pks = sl.value; S.pkPg = 0; pkView(true); };
    var mm = $('[data-pkm]', main); if (mm) mm.onchange = function () { S.pkm = +mm.value; S.pkPg = 0; pkView(true); };
    $$('[data-pg]', main).forEach(function (b) { b.onclick = function () {
      S.pkPg = Number(b.getAttribute('data-pg')); pkView(true);
      var l = $('.mkbar', main); if (l) window.scrollTo({ top: Math.max(0, l.getBoundingClientRect().top + window.pageYOffset - 90), behavior: 'smooth' });
    }; });
    var qi = $('[data-pkq]', main);
    if (qi && !qi._b) {
      qi._b = 1;
      /* поле поиска не перерисовывается — обновляется только список под ним (так клавиатура телефона не сбивается) */
      var go = function () { clearTimeout(S.pkqT); S.pkqT = setTimeout(function () { if (qi.value === (S.pkq || '')) return; S.pkq = qi.value; S.pkPg = 0; pkView(true, true); }, 250); };
      qi.addEventListener('input', go);
      qi.addEventListener('search', go);
      qi.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); qi.blur(); } };
    }
    var qx = $('[data-pkqx]', main); if (qx) qx.onclick = function () { S.pkq = ''; S.pkPg = 0; var n = $('[data-pkq]', main); if (n) n.value = ''; pkView(true, true); };
    var re = $('[data-pkre]', main); if (re) re.onclick = function () { pkLoad(true); };
    $$('[data-pkmy]', main).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var r = S.pk.t[b.getAttribute('data-pkid')]; if (r) pkSet(r, { my: r.my === b.getAttribute('data-pkmy') ? '' : b.getAttribute('data-pkmy') }); }; });
    $$('[data-pkt]', main).forEach(function (el) { el.onclick = function (e) { if (e.target.closest('a,button')) return; pkTn(el.getAttribute('data-pkt')); }; });
    fpWatch(null, '', '', null); stSet(null);
  }
  function pkSet(r, p) {
    Object.assign(r, p); navSync(); if (S.page === 'pick') pkView(true);
    return api('mkset', { key: r._key || 'p:' + r.id, patch: p }).catch(function () { toast('Не сохранилось — проверьте связь'); });
  }
  function pkAdvC(r) { S.pkAC = S.pkAC || {}; var k = r.id + '|' + (S.adv ? S.adv.stamp : '') + '|' + S.idx.length; if (!S.pkAC[k]) S.pkAC[k] = pkAdv(r); return S.pkAC[k]; }
  function pkAdvHtml(r) {
    var o = pkAdvC(r), line = advLine(o, o.be);
    if (!line) return '';
    return '<div class="pkadv">' + (advVerdict(o) || (o.be === null ? '<span class="mut">Порог без убытка не посчитан — у позиций нет наших цен.</span>' : '')) + '<div class="mut sm">' + line + (o.beCov !== null && o.beCov < 100 ? ' <span class="mut">(наши цены есть у ' + o.beCov + '% суммы)</span>' : '') + '</div></div>';
  }
  /* «Уже присылали» (VER 70): номер закупки был в сообщении тендерщика в Максе (лист «Из группы», Code.gs v16) */
  function pkSentOf(r) { return S.sent && r && r.id ? S.sent[String(r.id)] || null : null; }
  function pkSent(r) {
    var x = pkSentOf(r); if (!x) return '';
    var who = String(x[0] || '').split(' ')[0], when = dRu(x[1]);
    return '<span class="pill sent" title="' + esc(['Прислали в группу', x[0], dtRu(x[1]), x[2]].filter(Boolean).join(' · ')) + '">✓ Уже присылали' + (who || when ? ' · ' + esc([who, when].filter(Boolean).join(', ')) : '') + '</span>';
  }
  function pkGrp(r) { return (r.grp || []).map(function (g) { return '<span class="pill veg">' + esc(OUR_G[g] || g) + '</span>'; }).join(''); }
  /* «Уже смотрели» (VER 70): закупка из «Подборки» есть в расчётах, в архиве расчётов или в «Истории» — сверяем по номеру.
   * → { st — решение словами, at — когда открывали / добавили, k: 'db' | 'arch' | 'hist', unop — расчёт есть, но его не открывали } или null */
  function pkNumKey(x) { x = String(x || '').trim(); var n = x.replace(/\D/g, ''); return n.length >= 8 ? n : x.toLowerCase(); }
  function pkSeen(r) {
    var key = pkNumKey(r.id), by = function (o) { o = o || {}; if (o[r.id]) return o[r.id]; var k = Object.keys(o).filter(function (x) { return pkNumKey(x) === key; })[0]; return k ? o[k] : null; };
    var d = by(S.db), a = d ? null : by(S.arch), h = S.hist.filter(function (e) { return pkNumKey(e.k) === key; })[0];
    if (!d && !a && !h) return null;
    return { k: d ? 'db' : a ? 'arch' : 'hist', st: d ? ST_K[d.status] || '' : a ? a.status || '' : '', at: h ? h.at : d ? d.added || '' : '', unop: !!(d && d.fresh && !h) };
  }
  function pkSeenHtml(r) {
    var o = pkSeen(r); if (!o) return '';
    var dt = dtRu(o.at).slice(0, 10);
    return '<div class="pkseen"><span class="pill seen">✓ ' + (o.unop ? 'Уже в расчётах, ещё не открывали' : 'Уже смотрели' + (dt ? ' ' + dt : '')) + '</span><span class="mut sm">' +
      esc(o.st ? 'решение: ' + o.st : 'решение не отмечено') + (o.k === 'db' ? '' : ' · расчёт удалён') + '</span></div>';
  }
  function pkRow(r, i) {
    var seen = pkSeenHtml(r);
    return '<div class="mkc' + (seen ? ' seen' : '') + '" data-pkt="' + esc(r.id) + '" role="button" tabindex="0" style="animation-delay:' + Math.min((i || 0) * 15, 300) + 'ms">' +
      '<div class="mkh"><div><b>' + esc(pkTitle(r)) + '</b><small>' + esc(mkShort(r.c || '')) + ' · ' + esc(pkLaw(r)) + (r.place ? ' · ' + esc(String(r.place).slice(0, 70)) : '') + '</small></div>' +
      (r.my ? '<span class="pill' + (r.my === 'Беру' ? ' ok' : r.my === 'Не интересно' ? ' gone' : '') + '">' + esc(r.my) + '</span>' : (!seen && r.found === new Date().toISOString().slice(0, 10) ? '<span class="pill nw"><i></i>Новая</span>' : '')) + '</div>' +
      seen +
      '<div class="mkn"><span><small>НМЦК</small><b>' + (r.nmck ? rub(r.nmck) : '—') + '</b></span>' +
      '<span><small>Наши позиции</small><b class="pos">' + (r.items && r.items.length ? (r.noSum ? '≈ ' : '') + rub(num(r.ourSum) || 0) + ' <em>' + fnum(num(r.share) || 0, 0) + '%</em>' : 'состав не указан') + '</b></span>' +
      '<span><small>Подача до</small><b>' + esc(pkDl(r) || '—') + '</b></span></div>' +
      pkAdvHtml(r) +
      '<div class="pkf">' + pkLeft(r) + pkSent(r) + pkGrp(r) + '<span class="sp"></span>' + PKW.map(function (m) { return '<button class="pkb' + (r.my === m[0] ? ' on' : '') + '" data-pkmy="' + esc(m[0]) + '" data-pkid="' + esc(r.id) + '">' + m[1] + '</button>'; }).join('') + '</div></div>';
  }
  function pkContract(r) {
    var facts = [['Способ', r.type], ['Площадка', r.etp], ['Подача заявок до', pkDl(r)], ['Торги', r.torgi], ['Обеспечение заявки', r.bid ? rub(r.bid) : ''], ['Обеспечение контракта', r.ens ? rub(r.ens) : ''], ['Срок', r.term], ['Только СМП', r.smp ? 'да' : ''], ['Контакт заказчика', [r.who, r.tel, r.mail].filter(Boolean).join(', ')]].filter(function (x) { return x[1]; }).map(function (x) { return { k: x[0], v: String(x[1]) }; });
    return {
      schema: 'frudom-contract-v1', number: r.id, title: pkTitle(r), customer: r.c || '', nmck: num(r.nmck) || 0, tax_percent: 8, logistics: 0, deadline: r.dl || '', url: r.url || '',
      items: (r.items || []).map(function (x) { var q = num(x[1]), p = num(x[3]), s = num(x[4]); return { name: x[0], quantity: q || 1, unit: x[2] || 'шт', unit_price: p !== null ? p : (s && q ? Math.round(s / q * 100) / 100 : s || 0), purchase_price: null, qe: !q }; }),
      info: { summary: 'Закупка из подборки Claude (Контур.Закупки, ' + (r.found || '') + '). Состав и цены — с площадки; документы (ТЗ, проект контракта) посмотрите сами или загрузите архив для разбора ИИ.', facts: facts, points: r.place ? [{ name: 'Место поставки', address: r.place }] : [] },
      usum: (r.items || []).length && (r.items || []).every(function (x) { return !num(x[1]); }) ? Math.round((r.items || []).reduce(function (a, x) { return a + (num(x[3]) || 0); }, 0) * 100) / 100 : 0, usrc: 'цены с площадки (Контур.Закупки)'
    };
  }
  function pkTn(id) {
    var r = S.pk && S.pk.t[id]; if (!r) return;
    var facts = [['Подача заявок до', pkDl(r)], ['Торги', r.torgi], ['Опубликована', r.pub], ['Способ', r.type], ['Площадка', r.etp], ['НМЦК', r.nmck ? rub(r.nmck) : ''], ['Наши позиции', r.items && r.items.length ? rub(num(r.ourSum) || 0) + ' · ' + fnum(num(r.share) || 0, 1) + '%' : ''], ['Обеспечение заявки', r.bid ? rub(r.bid) : ''], ['Обеспечение контракта', r.ens ? rub(r.ens) : ''], ['Срок', r.term], ['Только для СМП', r.smp ? 'да' : ''], ['Куда возить', r.place], ['Контакт', [r.who, r.tel, r.mail].filter(Boolean).join(', ')], ['ИНН заказчика', r.inn]].filter(function (x) { return x[1]; });
    var its = r.items || [];
    var tbl = its.length ? '<div class="kpw"><table class="kpt wdt mkit"><thead><tr><th>Позиция</th><th class="n q">Кол-во</th><th class="n">Цена за ед.</th><th class="n sm">Сумма</th></tr></thead><tbody>' +
      its.map(function (x) { var p = num(x[3]), sm = num(x[4]) || (num(x[1]) || 0) * (p || 0), qq = x[1] !== null && x[1] !== undefined ? qty(x[1]) + ' ' + esc(x[2] || '') : ''; return '<tr class="' + (x[5] ? 'mko' : '') + '"><td>' + esc(x[0]) + (qq ? '<small class="mkq">' + qq + '</small>' : '') + (x[5] && OUR_G[x[5]] ? '<small class="wgr">' + esc(OUR_G[x[5]]) + '</small>' : '') + '</td><td class="n q">' + qq + '</td><td class="n">' + (p !== null ? rubk(p) : '') + '</td><td class="n sm">' + (sm ? rub(sm) : '') + '</td></tr>'; }).join('') +
      '</tbody></table></div>' + (r.nItems > its.length ? '<p class="mut sm">Показаны первые ' + its.length + ' из ' + r.nItems + ' позиций.</p>' : '') + '<p class="mut sm">Зелёным — наши позиции.</p>'
      : '<p class="mut sm">Состав на площадке не указан (часто у 223-ФЗ и коммерческих) — смотрите документы закупки.</p>';
    var s = sheet('<div class="hd"><div class="tx"><h2>' + esc(pkTitle(r)) + '</h2><div class="mut sm" style="margin-top:4px">' + esc(r.c || '') + ' · № ' + esc(r.id) + '</div></div><button class="ib" data-x>' + IC.x + '</button></div><div class="bd">' +
      pkSeenHtml(r) + '<div class="pkf" style="margin-bottom:12px">' + pkLeft(r) + pkSent(r) + pkGrp(r) + '</div>' +
      '<div class="facts">' + facts.map(function (x) { return '<div class="fact"><small>' + esc(x[0]) + '</small><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>' +
      '<div class="h3">Решение</div><div class="wmy">' + PKW.map(function (m) { return '<button data-pkmy2="' + esc(m[0]) + '" class="' + (r.my === m[0] ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<textarea class="inp nt" data-pknote rows="2" placeholder="Заметка: почему берём или нет…" style="margin-top:8px;width:100%">' + esc(r.note || '') + '</textarea>' +
      '<div class="h3">Состав закупки · ' + (r.nItems || its.length || 0) + '</div>' + tbl +
      '<p class="sm" style="margin-top:14px"><a class="lnk" href="' + esc(r.url || 'https://zakupki.kontur.ru/' + encodeURIComponent(r.id)) + '" target="_blank" rel="noopener">Контур ↗</a> · <a class="lnk" href="https://zakupki.gov.ru/epz/order/extendedsearch/results.html?searchString=' + encodeURIComponent(r.id) + '" target="_blank" rel="noopener">ЕИС ↗</a></p></div>' +
      '<div class="ft"><button class="btn gh" data-x>Закрыть</button><span style="flex:1"></span><button class="btn pri" data-pkcalc' + (its.length ? '' : ' disabled') + '>' + (S.db[r.id] ? 'Открыть расчёт' : 'В расчёт') + '</button></div>');
    $('.sh', s.el).classList.add('wide');
    $$('[data-pkmy2]', s.el).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-pkmy2'); pkSet(r, { my: r.my === v ? '' : v }); $$('[data-pkmy2]', s.el).forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-pkmy2') === r.my); }); }; });
    var nt = $('[data-pknote]', s.el), tm; if (nt) nt.oninput = function () { clearTimeout(tm); tm = setTimeout(function () { pkSet(r, { note: nt.value }); }, 900); };
    var cb = $('[data-pkcalc]', s.el); if (cb) cb.onclick = function () {
      if (!S.db[r.id]) { var res = importData(pkContract(r)); res.d.status = res.d.status || 'think'; touch(res.d); if (!r.my) pkSet(r, { my: 'Беру' }); toast('Закупка добавлена в расчёты'); }
      s.close(); go(r.id);
    };
  }

  /* ───────── рынок: победители похожих закупок (VER 39, 06.12.2026) ─────────
   * Лист «Рынок» (Code.gs ≥ 12, mklist/mkput/mkset): закупки (kind 't') и компании (kind 'c').
   * Закупки и их состав Claude собирает в Контур.Закупках, реквизиты и контакты — в Руспрофайле.
   * Компании складываются из закупок по ИНН победителя (mkAgg). «Наша работа» и заметка — у компании (mkset). */
  var MKW = [['', 'Не писали'], ['Перезвонить', 'Перезвонить'], ['Написали', 'Написали'], ['Договорились', 'Договорились'], ['Не интересно', 'Не интересно']];
  function mkPc(t) { var nm = num(t.nmck), c = num(t.cprice), p = num(t.price); if (c && nm && c > nm * 1.2) c = null; if (p && nm && p > nm * 1.2) p = null; return c || p || null; }
  function mkK(t) { var nm = num(t.nmck), pc = mkPc(t); var k = nm && pc ? pc / nm : null; return k && k >= 0.3 && k <= 1.2 ? k : null; }
  /* приводим закупку в порядок один раз при загрузке: убираем строку-шапку «ОКПД2», код ОКПД в начале названия,
   * заново определяем наши позиции; если у позиций нет сумм (у 223-ФЗ бывает) — доля наших считается по числу позиций (≈);
   * закупка, где продуктов меньше 20% (спортинвентарь, манекены, дороги), в «Рынок» не идёт (skip). */
  function mkNorm(t) {
    var its = (t.items || []).filter(function (x) { return x && x[0] && !/^(ОКПД ?2?|КТРУ|Наименование.*)$/i.test(String(x[0]).trim()); })
      .map(function (x) { var n = String(x[0]).replace(/^\s*\d{2}\.\d{2}(\.[\d]+)*\s*/, '').trim() || String(x[0]); var g = ourGrp(n) || ''; if (g && !(MKC[mkCat(n)] || {}).our) g = ''; return [n, x[1], x[2], x[3], x[4], g]; });
    t.items = its; t.nItems = (num(t.nItems) || 0) > 150 ? num(t.nItems) : its.length;
    var sm = function (x) { return num(x[4]) || (num(x[1]) || 0) * (num(x[3]) || 0); };
    var withSum = its.filter(function (x) { return sm(x) > 0; }).length;
    t.noSum = its.length > 0 && !withSum;
    var all = 0, our = 0, fd = 0, n = its.length;
    its.forEach(function (x) { var w = t.noSum ? 1 : sm(x); all += w; if (x[5]) our += w; if (mkCat(x[0]) !== 'other') fd += w; });
    if (n) {
      t.share = all ? Math.round(our / all * 1000) / 10 : 0;
      t.ourSum = t.noSum ? Math.round((num(t.nmck) || 0) * (all ? our / all : 0)) : Math.round(our);
      t.food = all ? fd / all : 0;
    } else t.food = 1;
    var tl = norm(t.title);
    t.skip = (n > 0 && t.food < 0.2) || (/спортивн|инвентар|оборудован|тренаж|манекен|видеонаблюд|монтаж|устройств|ремонт|строит|дорог|мебел|канцел|медицинск\S* изделий|расходн\S* материал/.test(tl) && !/продукт|питани|овощ|фрукт|ягод|бакале|молоч|мяс/.test(tl));
    return t;
  }
  function mkOurWin(t) { var k = mkK(t); return Math.round((num(t.ourSum) || 0) * (k || 1)); }
  function mkLoad(show) {
    if (!connected()) return Promise.resolve();
    S.mkErr = '';
    return api('mklist').then(function (j) {
      var T = {}, C = {}, HQ = {};
      (j.rows || []).forEach(function (r) {
        if (r.kind === 't' && r.data && r.data.id) { var t0 = mkNorm(r.data); if (!t0.skip) T[t0.id] = t0; }
        if (r.kind === 'c' && r.inn) C[r.inn] = Object.assign({}, r.data || {}, { inn: r.inn, name: r.name || (r.data || {}).name, my: r.my || '', note: r.note || '', _key: r.key });
        if (r.kind === 'q' && r.data && r.data.id) HQ[r.data.id] = r.data;
        if (r.kind === 'l' && r.data && r.data.id && !(S.ldp && S.ldp[r.data.id])) { S.ldp = S.ldp || {}; S.ldp[r.data.id] = r.data; }
      });
      S.mk = { t: T, c: C, at: Date.now() }; S.adv = null; S.hq = HQ;
      navSync(); if (S.page === 'mk') mkView(true); else if (S.page === 'win') wView(true);
      if (show) toast('Обновлено');
    }).catch(function (e) { S.mkErr = e.message === 'Неизвестная команда' ? 'old' : e.message; if (S.page === 'mk') mkView(true); else if (S.page === 'win') wView(true); });
  }
  /* компании из закупок: ИНН победителя → победы, суммы, заказчики, наши позиции */
  /* ───────── чем в основном занимается компания (VER 41, 06.12.2026) ─────────
   * Все позиции её выигранных закупок (не только наши) раскладываются по категориям (mkCat), вес — сумма позиции
   * по цене победителя (НМЦК × снижение). Закупка без состава — по словам названия, её цена делится поровну между
   * найденными в названии категориями. Наши категории (ours) — овощи, фрукты, зелень, соленья, сухофрукты, орехи. */
  var MK_CATS = [
    ['meat', 'Мясо и птица', '#B5523B'], ['fish', 'Рыба', '#3E7CA8'], ['milk', 'Молочка', '#8FA7C9'], ['egg', 'Яйца', '#D9B44A'],
    ['veg', 'Овощи', '#5E8B3A', 1], ['fruit', 'Фрукты и ягоды', '#C9762E', 1], ['green', 'Зелень', '#7DAE4B', 1], ['pickle', 'Соленья', '#8E9B3D', 1],
    ['dried', 'Сухофрукты', '#9A6B3F', 1], ['nuts', 'Орехи', '#7A5A3A', 1],
    ['frozen', 'Заморозка', '#7FB6C9'], ['bread', 'Хлеб и выпечка', '#C7A06A'], ['sweet', 'Кондитерка', '#C46A8C'], ['drink', 'Соки и напитки', '#E0923C'],
    ['cons', 'Консервация', '#9C7C5B'], ['groc', 'Бакалея', '#B8A26E'], ['baby', 'Детское питание', '#E6A3B8'], ['other', 'Прочее', '#A39E96']
  ];
  var MKC = {}; MK_CATS.forEach(function (c) { MKC[c[0]] = { k: c[0], n: c[1], col: c[2], our: !!c[3] }; });
  var MKC_RX = [
    ['egg', /(^|[^а-я])яйц|(^|[^а-я])яич|меланж/],
    ['baby', /детск\S* питан|для детского|детское пюре|молочн\S* смес|адаптирован/],
    ['fish', /рыб|минта|горбуш|сельд|скумбри|треск|хек|лосос|сёмг|семг|форел|кет[аы]([^а-я]|$)|судак|пикш|навага|мойв|кальмар|кревет|морепрод|икра (лосос|красн|осетр|кет)|шпрот|сайр|тунец|пангасиус/],
    ['meat', /шпик|сало (свин|соле)|говяд|свинин|баранин|телятин|конин|мяс|фарш|колбас|сосис|сардел|субпрод|бекон|ветчин|окорок(?!оч)|буженин|котлет|пельмен|тефтел|тушёнк|тушенк|(^|[^а-я])печень (говяж|свин|кур|индей)|(^|[^а-я])(кур(а|ы|ица|ицы|ицу|иное|иная|иные|иный|иного|иной)([^а-я]|$)|цыпл|бройлер|индейк|индюш|утк[аи]|гус[ья]|окорочк|грудк|голен|филе (кур|бедр|груд|индей))/],
    ['milk', /ацидофил|молок|молоч|кефир|ряженк|йогурт|творог|творож|сметан|сливк|сливоч|простокваш|снежок|варенец|айран|(^|[^а-я])тан[ае]?([^а-я]|$)|(^|[^а-я])сыр(ы|ок|ки|а|ов)?([^а-яё]|$)|сырн|брынз|масло сливоч|спред|маргарин/]
  ];
  var MKC_RX2 = [
    ['frozen', /замор|морожен(?!ое)/],
    ['bread', /галет|кулич|коржик|бараноч|хлеб|батон|булк|булоч|багет|лаваш|выпечк|сдоб|баранк|сушк|сухар|круассан|пирож(?!н)/],
    ['sweet', /цукат|карамел|глазур|изомальт|ксилит|патока|сироп|(^|[^а-я])желе|паста орехов|крекер|гематоген|пирожн|печенье|печенья|пряник|вафл|конфет|шокол|зефир|мармелад|пастил|торт|кекс|рулет бискв|халв|козинак|мороженое|джем|варень|повидл|конфитюр|мёд|(^|[^а-я])мед([^а-я]|$)|сгущ/],
    ['drink', /(^|[^а-я])(сок|соки|нектар|напит|морс|кисел|лимонад|квас)|вода (питьев|минерал|бутил)|компот(?!н)/],
    ['cons', /паста томат|икра из|консерв|горош|кукуруз|паштет|икра (кабач|баклаж|овощ)|пюре|маслин|оливк|томатн\S* паст|кетчуп|соус|майонез|лечо|аджик|ассорти овощ/],
    ['groc', /агар|кислота лимон|экстракт|семена|кунжут|мак пищ|кокос|пектин|пряност|бадьян|кардамон|корица|гвоздик|горчиц|хрен столов|аджик|круп|рис|греч|пшен|перлов|овсян|ячнев|манн|кускус|булгур|мука|макарон|вермишел|лапш|спагетт|рожк|сахар|(^|[^а-я])соль|масло|уксус|специ|приправ|перец (чёрн|черн|молот|душист)|лавров|дрожж|крахмал|желатин|разрыхл|ванил|хлопь|геркулес|толокн|фасол|горох|чечевиц|(^|[^а-я])нут([^а-я]|$)|(^|[^а-я])сода|чай|кофе|какао|цикори|кисель/]
  ];
  function mkCat(name) {
    var s = norm(name).replace(/ё/g, 'е'); if (!s) return 'other';
    if (/боксер|глазн\S* яблок|тренаж|манекен|муляж|игрушк/.test(s)) return 'other';
    for (var i = 0; i < MKC_RX.length; i++) if (MKC_RX[i][1].test(s)) return MKC_RX[i][0];
    var g = ourGrp(name); if (g && MKC[g]) return g;
    for (var j = 0; j < MKC_RX2.length; j++) if (MKC_RX2[j][1].test(s)) return MKC_RX2[j][0];
    if (/папай|маракуй|(^|[^а-я])личи|кумкват|карамбол|питай/.test(s)) return 'fruit';
    if (/фенхел|вешенк|опят|лисичк|белые грибы|(^|[^а-я])маш([^а-я]|$)/.test(s)) return 'veg';
    if (/овощ/.test(s)) return 'veg'; if (/фрукт|ягод/.test(s)) return 'fruit';
    return 'other';
  }
  /* категории из названия закупки без состава: «Поставка мяса, молочной продукции и овощей» → мясо, молочка, овощи */
  function mkTitleCats(title) {
    var s = norm(String(title || '').replace(/ё/g, 'е')).replace(/^.*?(поставк\S*|закупк\S*|приобретени\S*)\s+/, ''), out = {};
    s.split(/,|;| и |\(|\)| для | на /).forEach(function (f) { f = f.trim(); if (f.length < 3) return; var k = mkCat(f); if (k !== 'other') out[k] = 1; });
    var k = Object.keys(out); return k;
  }
  var MKPF = { at: 0, m: {} };
  function mkProfile(a) {
    var at = S.mk && S.mk.at; if (MKPF.at !== at) MKPF = { at: at, m: {} };
    if (MKPF.m[a.inn]) return MKPF.m[a.inn];
    var sum = {}, names = {}, tot = 0, guess = 0;
    a.ts.forEach(function (t) {
      var k = mkK(t) || 1, its = t.items || [];
      if (its.length) {
        var each = t.noSum ? (mkPc(t) || num(t.nmck) || 0) / its.length : 0;
        its.forEach(function (x) { var sm = t.noSum ? each : (num(x[4]) || (num(x[1]) || 0) * (num(x[3]) || 0)) * k; if (!(sm > 0)) return; var c = mkCat(x[0]); sum[c] = (sum[c] || 0) + sm; tot += sm; var nm = names[c] = names[c] || {}; var kk = String(x[0]).split(/\s*\(|,\s/)[0].trim().slice(0, 60); nm[kk] = (nm[kk] || 0) + sm; });
        /* часть позиций за пределами первых 150 — добавляем остаток контракта пропорционально уже найденному */
      } else {
        var pc = mkPc(t) || num(t.nmck) || 0; if (!pc) return;
        var cs = mkTitleCats(t.title); if (!cs.length) cs = ['other'];
        cs.forEach(function (c) { sum[c] = (sum[c] || 0) + pc / cs.length; }); tot += pc; guess += pc;
      }
    });
    var l = Object.keys(sum).map(function (c) { var nm = names[c] || {}; return { k: c, s: sum[c], p: tot ? sum[c] / tot : 0, top: Object.keys(nm).sort(function (x, y) { return nm[y] - nm[x]; }).slice(0, 4) }; })
      .sort(function (x, y) { return (x.k === 'other') - (y.k === 'other') || y.s - x.s; });
    var main = l.filter(function (x) { return x.k !== 'other'; });
    var our = l.filter(function (x) { return MKC[x.k].our; }).reduce(function (s, x) { return s + x.p; }, 0);
    var kind = !main.length ? '' : main[0].p >= 0.5 ? 'spec' : main[0].p >= 0.3 ? 'lead' : 'wide';
    var r = { l: l, tot: tot, our: our, guess: tot ? guess / tot : 0, main: main[0] ? main[0].k : '', kind: kind };
    MKPF.m[a.inn] = r; return r;
  }
  function mkPfLabel(pf) {
    if (!pf.main) return 'Профиль не ясен';
    var m = pf.l.filter(function (x) { return x.k !== 'other'; });
    if (pf.kind === 'spec') return 'В основном ' + MKC[pf.main].n.toLowerCase();
    if (pf.kind === 'lead') return 'Больше всего — ' + MKC[pf.main].n.toLowerCase() + (m[1] ? ', дальше ' + MKC[m[1].k].n.toLowerCase() : '');
    return 'Всё понемногу: ' + m.slice(0, 3).map(function (x) { return MKC[x.k].n.toLowerCase(); }).join(', ');
  }
  function mkPfBar(pf, big) {
    return '<div class="mkpb' + (big ? ' big' : '') + '">' + pf.l.filter(function (x) { return x.p >= 0.005; }).map(function (x) { return '<i style="flex:' + x.p.toFixed(4) + ';background:' + MKC[x.k].col + '" title="' + esc(MKC[x.k].n) + ' ' + fnum(x.p * 100, 0) + '%"></i>'; }).join('') + '</div>';
  }
  function mkPfShort(pf) {
    return pf.l.filter(function (x) { return x.p >= 0.05 && x.k !== 'other'; }).slice(0, 4).map(function (x) { return '<span class="mkpc' + (MKC[x.k].our ? ' our' : '') + '"><u style="background:' + MKC[x.k].col + '"></u>' + esc(MKC[x.k].n) + ' ' + fnum(x.p * 100, 0) + '%</span>'; }).join('');
  }
  function mkPfHtml(pf) {
    if (!pf.l.length) return '<p class="mut sm">Нет данных о составе закупок.</p>';
    return '<div class="mkpf"><b>' + esc(mkPfLabel(pf)) + '</b><span class="mut sm">Ваши категории — ' + fnum(pf.our * 100, 0) + '% их закупок</span></div>' + mkPfBar(pf, true) +
      '<div class="mkpl">' + pf.l.filter(function (x) { return x.p >= 0.005; }).map(function (x) { var c = MKC[x.k]; return '<div class="mkpr' + (c.our ? ' our' : '') + '"><u style="background:' + c.col + '"></u><div><b>' + esc(c.n) + (c.our ? ' <em>ваше</em>' : '') + '</b>' + (x.top.length ? '<small>' + esc(x.top.join(', ')) + '</small>' : '') + '</div><span>' + fnum(x.p * 100, x.p < 0.1 ? 1 : 0) + '%<small>' + rub(x.s) + '</small></span></div>'; }).join('') + '</div>' +
      '<p class="mut sm">Считается по всем позициям выигранных закупок, по цене победителя.' + (pf.guess > 0.05 ? ' ' + fnum(pf.guess * 100, 0) + '% суммы — закупки без состава, разложены по названию закупки (примерно).' : '') + '</p>';
  }
  function mkAgg() {
    var M = S.mk || { t: {}, c: {} }, A = {};
    Object.keys(M.t).forEach(function (id) {
      var t = M.t[id]; if (!t.inn) return;
      var a = A[t.inn] = A[t.inn] || { inn: t.inn, name: t.win || '', ts: [], sum: 0, our: 0, cus: {} };
      a.ts.push(t); a.sum += mkPc(t) || 0; a.our += mkOurWin(t); if (t.cus) a.cus[t.cus] = 1;
    });
    Object.keys(M.c).forEach(function (inn) { var c = M.c[inn]; var a = A[inn] = A[inn] || { inn: inn, name: c.name || '', ts: [], sum: 0, our: 0, cus: {} }; a.c = c; if (c.name) a.name = c.name; });
    return Object.keys(A).filter(function (k) { return A[k].ts.length; }).map(function (k) { var a = A[k]; a.ts.sort(function (x, y) { return dIso(y.pub).localeCompare(dIso(x.pub)); }); a.nc = Object.keys(a.cus).length; a.pf = mkProfile(a); return a; });
  }
  function dIso(s) { var m = String(s || '').match(/(\d{2})\.(\d{2})\.(\d{4})/); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  function mkShort(s) { return String(s || '').replace(/^(Федеральное|Государственное|Муниципальное)[^«"]*?(учреждение|предприятие)\s*/i, '').replace(/Общество с ограниченной ответственностью/i, 'ООО').trim() || s; }
  function mkCont(c) { return c && ((c.tel && c.tel.length) || (c.mail && c.mail.length)); }
  function mkView(quiet) {
    var main = $('#fdc-main'); if (!main) return; S.cur = null;
    var all = mkAgg(), f = S.mkf || '', q = norm(S.mkq || ''), so = S.mks || 'our', v = S.mkv || 'co';
    var cnt = { all: all.length, ct: 0, no: 0, wr: 0, deal: 0 };
    all.forEach(function (a) { var my = (a.c && a.c.my) || ''; if (mkCont(a.c)) cnt.ct++; if (!my) cnt.no++; if (my === 'Написали') cnt.wr++; if (my === 'Договорились') cnt.deal++; });
    var T = S.mk ? Object.keys(S.mk.t).map(function (k) { return S.mk.t[k]; }) : [];
    var tot = { n: T.length, sum: 0, our: 0 }; T.forEach(function (t) { tot.sum += mkPc(t) || 0; tot.our += mkOurWin(t); });
    var head = '<div class="bar" style="margin-top:28px"><h2>Рынок <span class="mut">' + all.length + '</span></h2>' +
      '<label class="find">' + IC.find + '<input class="inp" data-mkq placeholder="Компания, ИНН, заказчик, товар" value="' + esc(S.mkq || '') + '"></label></div>' +
      '<p class="mut sm" style="margin:0 0 14px">Кто выигрывает закупки, где есть наши позиции (овощи, фрукты, ягоды, зелень, соленья, сухофрукты, орехи) — Москва и область, завершённые закупки с 1 сентября 2026. Данные — Контур.Закупки и Руспрофайл.' + (S.mk && S.mk.at ? '' : '') + '</p>';
    var body;
    if (S.mkErr === 'old') body = '<div class="woff bad"><i></i>В таблице старый скрипт. Нужен Code.gs версии 12 и «Новая версия» развертывания.</div>';
    else if (!connected()) body = '<div class="woff bad"><i></i>Нет связи с таблицей — нажмите кнопку справа вверху и введите пароль.</div>';
    else if (!S.mk) body = '<div class="empty">' + (S.mkErr ? 'Не загрузилось: ' + esc(S.mkErr) : 'Загружаю…') + '</div>';
    else {
      var tiles = '<div class="mkt"><div><small>Компаний</small><b>' + fnum(all.length, 0) + '</b></div><div><small>Закупок</small><b>' + fnum(tot.n, 0) + '</b></div>' +
        '<div><small>Сумма контрактов</small><b>' + rub(tot.sum) + '</b></div><div><small>Наши позиции в них</small><b>' + rub(tot.our) + '</b></div></div>';
      var seg = '<div class="mkseg"><button data-mkv="co" class="' + (v === 'co' ? 'on' : '') + '">Компании</button><button data-mkv="tn" class="' + (v === 'tn' ? 'on' : '') + '">Закупки</button></div>';
      var list;
      if (v === 'tn') {
        var tl = T.filter(function (t) { return !q || norm([t.title, t.cus, t.win, t.inn, t.id, (t.items || []).map(function (x) { return x[0]; }).join(' ')].join(' ')).indexOf(q) >= 0; })
          .filter(function (t) { return (num(t.ourSum) || 0) > 0 || !t.nItems; })
          .sort(function (a, b) { return so === 'date' ? dIso(b.pub).localeCompare(dIso(a.pub)) : so === 'share' ? (num(b.share) || 0) - (num(a.share) || 0) : so === 'sum' ? (mkPc(b) || 0) - (mkPc(a) || 0) : mkOurWin(b) - mkOurWin(a); });
        S.mkLim = S.mkLim || 60;
        list = '<div class="mkl">' + (tl.length ? tl.slice(0, S.mkLim).map(mkTRow).join('') : '<div class="empty">Ничего не нашлось</div>') + '</div>' + (tl.length > S.mkLim ? '<div style="text-align:center;margin-top:14px"><button class="btn gh" data-mkmore>Показать ещё (' + (tl.length - S.mkLim) + ')</button></div>' : '');
      } else {
        var cl = all.filter(function (a) { var my = (a.c && a.c.my) || ''; return !f || (f === 'ct' ? mkCont(a.c) : f === 'no' ? !my : my === f); })
          .filter(function (a) { return !S.mkp || (a.pf && a.pf.main === S.mkp); })
          .filter(function (a) { return !q || norm([a.name, a.inn, Object.keys(a.cus).join(' '), a.ts.map(function (t) { return t.title; }).join(' '), a.pf ? a.pf.l.filter(function (x) { return x.p >= 0.1; }).map(function (x) { return MKC[x.k].n; }).join(' ') : ''].join(' ')).indexOf(q) >= 0; })
          .sort(function (x, y) { return so === 'wins' ? y.ts.length - x.ts.length : so === 'sum' ? y.sum - x.sum : so === 'date' ? dIso((y.ts[0] || {}).pub).localeCompare(dIso((x.ts[0] || {}).pub)) : y.our - x.our || y.ts.length - x.ts.length; });
        var chip = function (k, t, n) { return '<button data-mkf="' + k + '" class="' + (f === k ? 'on' : '') + '">' + t + '<b>' + n + '</b></button>'; };
        list = '<div class="hst">' + chip('', 'Все', cnt.all) + chip('ct', 'Есть контакты', cnt.ct) + chip('no', 'Не писали', cnt.no) + chip('Написали', 'Написали', cnt.wr) + chip('Договорились', 'Договорились', cnt.deal) + '</div>' +
          '<div class="mkl">' + (cl.length ? cl.map(mkCRow).join('') : '<div class="empty">Ничего не нашлось</div>') + '</div>';
      }
      var sel = '<label class="mksort"><small>Порядок</small><select class="inp" data-mks>' + [['our', 'Больше наших позиций'], ['wins', 'Больше побед'], ['sum', 'Больше сумма'], ['date', 'Свежие'], ['share', 'Больше доля наших']].filter(function (o) { return v === 'tn' ? o[0] !== 'wins' : o[0] !== 'share'; }).map(function (o) { return '<option value="' + o[0] + '"' + (so === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
      var pcnt = {}; all.forEach(function (a) { if (a.pf && a.pf.main) pcnt[a.pf.main] = (pcnt[a.pf.main] || 0) + 1; });
      if (S.mkp && !pcnt[S.mkp]) S.mkp = '';
      var psel = v === 'co' ? '<label class="mksort"><small>Чем занимается</small><select class="inp" data-mkp><option value="">Все (' + all.length + ')</option>' + MK_CATS.filter(function (c) { return pcnt[c[0]]; }).map(function (c) { return '<option value="' + c[0] + '"' + (S.mkp === c[0] ? ' selected' : '') + '>В основном ' + c[1].toLowerCase() + ' (' + pcnt[c[0]] + ')</option>'; }).join('') + '</select></label>' : '';
      body = tiles + '<div class="mkbar">' + seg + psel + sel + '</div>' + list + '<div style="margin-top:22px;text-align:center"><button class="btn gh" data-mkre>Обновить</button></div>';
    }
    main.innerHTML = '<div class="pg"' + (quiet ? ' style="animation:none"' : '') + '><div class="w">' + head + body + '</div></div>';
    $$('[data-mkf]', main).forEach(function (b) { b.onclick = function () { S.mkf = b.getAttribute('data-mkf'); mkView(true); }; });
    $$('[data-mkv]', main).forEach(function (b) { b.onclick = function () { S.mkv = b.getAttribute('data-mkv'); S.mkLim = 60; if (S.mkv === 'tn' && S.mks === 'wins') S.mks = 'our'; if (S.mkv === 'co' && S.mks === 'share') S.mks = 'our'; mkView(true); }; });
    var sl = $('[data-mks]', main); if (sl) sl.onchange = function () { S.mks = sl.value; mkView(true); };
    var ps = $('[data-mkp]', main); if (ps) ps.onchange = function () { S.mkp = ps.value; mkView(true); };
    var mo = $('[data-mkmore]', main); if (mo) mo.onclick = function () { S.mkLim = (S.mkLim || 60) + 60; mkView(true); };
    var qi = $('[data-mkq]', main); if (qi) qi.oninput = function () { S.mkq = qi.value; var p = qi.selectionStart; mkView(true); var n = $('[data-mkq]'); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (e) { /* пусто */ } } };
    var re = $('[data-mkre]', main); if (re) re.onclick = function () { mkLoad(true); };
    $$('[data-mkc]', main).forEach(function (el) { el.onclick = function (e) { if (e.target.closest('a')) return; mkCo(el.getAttribute('data-mkc')); }; });
    $$('[data-mkt]', main).forEach(function (el) { el.onclick = function (e) { if (e.target.closest('a')) return; mkTn(el.getAttribute('data-mkt')); }; });
    fpWatch(null, '', '', null); stSet(null);
  }
  function mkCRow(a, i) {
    var c = a.c || {}, my = c.my || '';
    var cus = Object.keys(a.cus).slice(0, 3).map(mkShort).join(' · ');
    var gs = {}; a.ts.forEach(function (t) { (t.items || []).forEach(function (x) { if (x[5]) gs[x[5]] = 1; }); });
    return '<div class="mkc" data-mkc="' + esc(a.inn) + '" role="button" tabindex="0" style="animation-delay:' + Math.min((i || 0) * 20, 300) + 'ms">' +
      '<div class="mkh"><div><b>' + esc(a.name || a.inn) + '</b><small>ИНН ' + esc(a.inn) + (c.city ? ' · ' + esc(c.city) : '') + (c.dir ? ' · ' + esc(c.dir) : '') + '</small></div>' +
      (my ? '<span class="pill' + (my === 'Договорились' ? ' ok' : '') + '">' + esc(my) + '</span>' : '') + '</div>' +
      '<div class="mkn"><span><small>Побед</small><b>' + a.ts.length + '</b></span><span><small>Контракты</small><b>' + rub(a.sum) + '</b></span><span><small>Наши позиции</small><b class="pos">' + rub(a.our) + '</b></span><span><small>Заказчиков</small><b>' + a.nc + '</b></span></div>' +
      (a.pf && a.pf.l.length ? '<div class="mkpw"><div class="mkpt"><b>' + esc(mkPfLabel(a.pf)) + '</b>' + mkPfShort(a.pf) + '</div>' + mkPfBar(a.pf) + '</div>' : '') +
      (cus ? '<div class="mut sm">Заказчики: ' + esc(cus) + (a.nc > 3 ? ' и ещё ' + (a.nc - 3) : '') + '</div>' : '') +
      (mkCont(c) ? '<div class="mkcn">' + (c.tel || []).slice(0, 2).map(function (t) { return '<a href="tel:' + esc(String(t).replace(/[^\d+]/g, '')) + '">' + esc(t) + '</a>'; }).join('') + (c.mail || []).slice(0, 2).map(function (m) { return '<a href="mailto:' + esc(m) + '">' + esc(m) + '</a>'; }).join('') + '</div>' : '<div class="mut sm">Контактов пока нет</div>') + '</div>';
  }
  function mkTRow(t, i) {
    var k = mkK(t);
    return '<div class="mkc" data-mkt="' + esc(t.id) + '" role="button" tabindex="0" style="animation-delay:' + Math.min((i || 0) * 15, 300) + 'ms">' +
      '<div class="mkh"><div><b>' + esc(t.title || t.id) + '</b><small>' + esc(mkShort(t.cus || '')) + ' · ' + esc(t.pub || '') + ' · ' + esc(t.law ? t.law + '-ФЗ' : '') + '</small></div></div>' +
      '<div class="mkn"><span><small>НМЦК</small><b>' + rub(num(t.nmck) || 0) + '</b></span><span><small>Цена победителя</small><b>' + (mkPc(t) ? rub(mkPc(t)) + (k ? ' <em>−' + fnum((1 - k) * 100, 1) + '%</em>' : '') : '—') + '</b></span>' +
      (t.nItems ? '<span><small>Наши позиции</small><b class="pos">' + (t.noSum ? '≈ ' : '') + rub(mkOurWin(t)) + ' <em>' + fnum(num(t.share) || 0, 1) + '%</em></b></span>' : '<span><small>Состав</small><b>не указан</b></span>') + '</div>' +
      '<div class="mut sm">Победитель: ' + esc(t.win || 'неизвестен') + (t.inn ? ' · ИНН ' + esc(t.inn) : '') + '</div></div>';
  }
  function mkLinks(t) {
    return '<a class="lnk" href="https://zakupki.kontur.ru/' + encodeURIComponent(t.id) + '" target="_blank" rel="noopener">Контур ↗</a>' +
      (t.reestr ? ' · <a class="lnk" href="https://zakupki.gov.ru/epz/contract/contractCard/common-info.html?reestrNumber=' + encodeURIComponent(t.reestr) + '" target="_blank" rel="noopener">контракт в ЕИС ↗</a>' : '') +
      ' · <a class="lnk" href="https://zakupki.gov.ru/epz/order/extendedsearch/results.html?searchString=' + encodeURIComponent(t.id) + '" target="_blank" rel="noopener">закупка в ЕИС ↗</a>';
  }
  function mkItems(t) {
    var k = mkK(t), its = t.items || [];
    if (!its.length) return '<p class="mut sm">Состав закупки не указан на площадке (часто у закупок по 223-ФЗ с ценами за единицу).</p>';
    return '<div class="kpw"><table class="kpt wdt mkit"><thead><tr><th>Позиция</th><th class="n q">Кол-во</th><th class="n">Начальная цена за ед.</th><th class="n w">' + (k ? 'После снижения −' + fnum((1 - k) * 100, 1) + '%' : 'У победителя') + '</th><th class="n sm">Сумма</th></tr></thead><tbody>' +
      its.map(function (x) { var p = num(x[3]), sm = num(x[4]) || (num(x[1]) || 0) * (p || 0), qq = x[1] !== null ? qty(x[1]) + ' ' + esc(x[2] || '') : ''; return '<tr class="' + (x[5] ? 'mko' : '') + '"><td>' + esc(x[0]) + (qq ? '<small class="mkq">' + qq + '</small>' : '') + (x[5] && OUR_G[x[5]] ? '<small class="wgr">' + esc(OUR_G[x[5]]) + '</small>' : '') + '</td><td class="n q">' + qq + '</td><td class="n">' + (p !== null ? rubk(p) : '') + '</td><td class="n w"><b>' + (p !== null && k ? rubk(Math.round(p * k * 100) / 100) : '—') + '</b></td><td class="n sm">' + rub(sm) + '</td></tr>'; }).join('') +
      '</tbody></table></div>' + (t.nItems > its.length ? '<p class="mut sm">Показаны первые ' + its.length + ' из ' + t.nItems + ' позиций.</p>' : '') +
      (t.noSum ? '<p class="mut sm">У позиций нет цен на площадке (так бывает по 223-ФЗ). Доля наших — по числу позиций, примерно.</p>' : '') +
      '<p class="mut sm">Зелёным — наши позиции. «Начальная цена» — из извещения (НМЦК), до торгов. «После снижения» — та же цена, уменьшенная на процент, с которым победитель забрал контракт (' + (k ? '× ' + fnum(k, 3) : 'нет цены контракта') + '). По 44-ФЗ после аукциона цены позиций в контракте обычно снижают так же пропорционально, но точные цены — только в самом контракте (ЕИС).</p>';
  }
  function mkTn(id, back) {
    var t = (S.mk && S.mk.t[id]) || (S.mkT && S.mkT[id]); if (!t) return;
    var k = mkK(t), pc = mkPc(t);
    var s = sheet('<div class="hd"><div class="tx">' + (back ? '<button class="lnkb" data-mkback>‹ ' + esc(back.name) + '</button>' : '') + '<h2>' + esc(t.title || t.id) + '</h2><div class="mut sm" style="margin-top:4px">' + esc(t.cus || '') + ' · № ' + esc(t.id) + '</div></div><button class="ib" data-x>' + IC.x + '</button></div><div class="bd">' +
      '<div class="facts">' + [['Опубликована', t.pub], ['Способ', [t.law ? t.law + '-ФЗ' : '', t.how || ''].filter(Boolean).join(', ')], ['Итоги', t.res], ['Контракт до', t.term], ['НМЦК', t.nmck ? rub(t.nmck) : ''], ['Цена победителя', pc ? rub(pc) + (k ? ' (−' + fnum((1 - k) * 100, 1) + '%)' : '') : ''], ['Контракт', t.reestr ? '№ ' + t.reestr + (t.cdate ? ' от ' + t.cdate : '') : ''], ['Участников', t.parts !== null && t.parts !== undefined ? String(t.parts) : ''], ['Наши позиции (НМЦК)', rub(num(t.ourSum) || 0) + ' · ' + fnum(num(t.share) || 0, 1) + '%'], ['Наши позиции (у победителя)', rub(mkOurWin(t))], ['Куда возить', t.place]].filter(function (x) { return x[1]; }).map(function (x) { return '<div class="fact"><small>' + esc(x[0]) + '</small><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>' +
      '<div class="h3">Победитель</div><div class="wwin"><b>' + esc(t.win || 'неизвестен') + '</b>' + (t.inn ? '<span>ИНН ' + esc(t.inn) + ' · <button class="lnkb" data-mkgo>карточка компании ›</button></span>' : '') + '</div>' +
      ((t.bids || []).length ? '<div class="h3">Заявки · ' + t.bids.length + '</div><div class="kpw"><table class="kpt wdt"><thead><tr><th>Место</th><th class="n">Цена</th><th class="n">Снижение</th></tr></thead><tbody>' +
        t.bids.map(function (x, i) { return '<tr><td>' + (i === 0 ? 'Победитель' : (i + 1) + '-е') + (x[3] ? ' · ' + esc(x[3]) : '') + '</td><td class="n">' + (num(x[1]) ? rub(num(x[1])) : '—') + '</td><td class="n">' + (num(x[2]) !== null ? '−' + fnum(num(x[2]), 1) + '%' : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
      '<div class="h3">Состав закупки · ' + (t.nItems || 0) + '</div>' + mkItems(t) +
      '<p class="sm" style="margin-top:14px">' + mkLinks(t) + '</p></div>');
    $('.sh', s.el).classList.add('wide');
    var g = $('[data-mkgo]', s.el); if (g) g.onclick = function () { s.close(); mkCo(t.inn); };
    var b = $('[data-mkback]', s.el); if (b) b.onclick = function () { s.close(); mkCo(back.inn); };
  }
  function mkCo(inn) {
    var a = mkAgg().filter(function (x) { return x.inn === inn; })[0]; if (!a) return;
    var c = a.c || {};
    var req = [['ИНН', a.inn], ['ОГРН', c.ogrn], ['Руководитель', c.dir], ['Адрес', c.addr], ['Зарегистрирована', c.reg], ['Вид деятельности', c.okved], ['Сотрудников', c.staff], ['Выручка', c.rev], ['Прибыль', c.profit], ['Статус', c.status]].filter(function (x) { return x[1]; });
    var cont = (c.tel || []).map(function (t) { return '<a href="tel:' + esc(String(t).replace(/[^\d+]/g, '')) + '">' + esc(t) + '</a>'; }).concat((c.mail || []).map(function (m) { return '<a href="mailto:' + esc(m) + '">' + esc(m) + '</a>'; })).concat((c.site || []).map(function (u) { return '<a href="' + esc(/^https?:/.test(u) ? u : 'https://' + u) + '" target="_blank" rel="noopener">' + esc(u) + '</a>'; }));
    var gs = {}; a.ts.forEach(function (t) { (t.items || []).forEach(function (x) { if (x[5]) { var s0 = num(x[4]) || 0; gs[x[0]] = (gs[x[0]] || 0) + s0 * (mkK(t) || 1); } }); });
    var top = Object.keys(gs).sort(function (x, y) { return gs[y] - gs[x]; }).slice(0, 12);
    var s = sheet('<div class="hd"><div class="tx"><h2>' + esc(a.name || a.inn) + '</h2><div class="mut sm" style="margin-top:4px">ИНН ' + esc(a.inn) + (c.rp ? ' · <a class="lnk" href="' + esc(c.rp) + '" target="_blank" rel="noopener">Руспрофайл ↗</a>' : '') + ' · <a class="lnk" href="https://zakupki.kontur.ru/participants/' + encodeURIComponent(a.inn) + '/Analysis" target="_blank" rel="noopener">все закупки в Контуре ↗</a></div></div><button class="ib" data-x>' + IC.x + '</button></div><div class="bd">' +
      '<div class="mkt"><div><small>Побед с сентября</small><b>' + a.ts.length + '</b></div><div><small>Сумма контрактов</small><b>' + rub(a.sum) + '</b></div><div><small>Наши позиции в них</small><b class="pos">' + rub(a.our) + '</b></div><div><small>Заказчиков</small><b>' + a.nc + '</b></div></div>' +
      '<div class="h3">Чем занимается</div>' + mkPfHtml(a.pf || mkProfile(a)) +
      '<div class="h3">Контакты</div>' + (cont.length ? '<div class="mkcn big">' + cont.join('') + '</div>' + (c.src ? '<p class="mut sm">' + esc(c.src) + '</p>' : '') : '<p class="mut sm">Контактов пока нет — их подтянет Claude из Руспрофайла.</p>') +
      (req.length ? '<div class="h3">Реквизиты</div><div class="facts">' + req.map(function (x) { return '<div class="fact"><small>' + esc(x[0]) + '</small><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>' : '') +
      '<div class="h3">Наша работа</div><div class="wmy">' + MKW.map(function (m) { return '<button data-mkmy="' + esc(m[0]) + '" class="' + ((c.my || '') === m[0] ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<textarea class="inp nt" data-mknote rows="2" placeholder="Заметка: с кем говорили, что ответили…" style="margin-top:8px;width:100%">' + esc(c.note || '') + '</textarea>' +
      mkPriceList(a) +
      '<div class="h3">Выигранные закупки · ' + a.ts.length + '</div><div class="mkl">' + a.ts.map(function (t, i) { return mkTRow(t, i); }).join('') + '</div>' +
      '</div><div class="ft"><button class="btn gh" data-mkcp>' + IC.cp + 'Письмо</button><span style="flex:1"></span><button class="btn gh" data-x>Закрыть</button></div>');
    $('.sh', s.el).classList.add('wide');
    $$('[data-mkt]', s.el).forEach(function (el) { el.onclick = function (e) { if (e.target.closest('a')) return; s.close(); mkTn(el.getAttribute('data-mkt'), { inn: a.inn, name: a.name || a.inn }); }; });
    $$('[data-mkpt]', s.el).forEach(function (el) { el.onclick = function () { s.close(); mkTn(el.getAttribute('data-mkpt'), { inn: a.inn, name: a.name || a.inn }); }; });
    var save = function (p) {
      var key = c._key || 'c:' + a.inn;
      var go = c._key ? Promise.resolve() : api('mkput', { rows: [{ key: key, kind: 'c', inn: a.inn, name: a.name, data: { name: a.name } }] }).then(function () { c._key = key; });
      return go.then(function () { return api('mkset', { key: key, patch: p }); }).then(function () {
        S.mk.c[a.inn] = Object.assign(S.mk.c[a.inn] || { inn: a.inn, name: a.name, _key: key }, p); if (S.page === 'mk') mkView(true);
      }).catch(function (e) { toast('Не сохранилось: ' + e.message); });
    };
    $$('[data-mkmy]', s.el).forEach(function (b) { b.onclick = function () { $$('[data-mkmy]', s.el).forEach(function (x) { x.classList.toggle('on', x === b); }); c.my = b.getAttribute('data-mkmy'); save({ my: c.my }); }; });
    var nt = $('[data-mknote]', s.el); nt.oninput = function () { clearTimeout(nt._t); nt._t = setTimeout(function () { c.note = nt.value.slice(0, 3000); save({ note: c.note }); }, 1200); };
    $('[data-mkcp]', s.el).onclick = function () { copyText(mkLetter(a, top, gs), 'Письмо скопировано'); };
  }
  /* по каким ценам компания продаёт наши товары заказчикам: начальная цена позиции × снижение контракта */
  function mkPriceList(a) {
    var L = [];
    a.ts.forEach(function (t) { var k = mkK(t); (t.items || []).forEach(function (x) { if (!x[5]) return; var p = num(x[3]); L.push({ n: x[0], q: num(x[1]), u: x[2] || '', p: p, w: p !== null && k ? Math.round(p * k * 100) / 100 : null, s: (num(x[4]) || 0) * (k || 1), c: mkShort(t.cus || ''), d: t.cdate || t.res || t.pub || '', id: t.id }); }); });
    if (!L.length) return '';
    L.sort(function (x, y) { return y.s - x.s; });
    var lim = 40;
    return '<div class="h3">По каким ценам они продают ваши товары · ' + L.length + '</div><div class="kpw"><table class="kpt wdt mkit"><thead><tr><th>Товар и заказчик</th><th class="n q">Кол-во</th><th class="n">Начальная цена</th><th class="n w">Продают по</th></tr></thead><tbody>' +
      L.slice(0, lim).map(function (r) { var qq = r.q !== null ? qty(r.q) + ' ' + esc(r.u) : ''; return '<tr class="mko" data-mkpt="' + esc(r.id) + '" style="cursor:pointer"><td>' + esc(r.n) + (qq ? '<small class="mkq">' + qq + '</small>' : '') + '<small class="wgr" style="color:var(--mut)">' + esc(r.c.slice(0, 70)) + (r.d ? ' · ' + esc(r.d) : '') + '</small></td><td class="n q">' + qq + '</td><td class="n">' + (r.p !== null ? rubk(r.p) : '—') + '</td><td class="n w"><b>' + (r.w !== null ? rubk(r.w) : '—') + '</b></td></tr>'; }).join('') +
      '</tbody></table></div>' + (L.length > lim ? '<p class="mut sm">Показаны ' + lim + ' самых крупных из ' + L.length + '.</p>' : '') +
      '<p class="mut sm">«Продают по» — начальная цена за единицу, уменьшенная на процент снижения их контракта. Ваша цена для них должна быть ниже. Нажмите на строку — откроется закупка.</p>';
  }
  function mkLetter(a, top, gs) {
    var cfg = kpCfg(), L = [];
    L.push('Тема: Овощи, фрукты, сухофрукты и орехи для ваших госконтрактов — «Фруктовый Дом»'); L.push('');
    L.push('Здравствуйте!'); L.push('');
    L.push('Мы — «Фруктовый Дом» (frudom.ru), поставщик овощей, фруктов, зелени, сухофруктов и орехов в Москве и области. Видим, что вы выигрываете контракты на поставку продуктов питания (' + a.ts.length + ' ' + plural(a.ts.length, 'контракт', 'контракта', 'контрактов') + ' с сентября), где есть наши позиции:'); L.push('');
    a.ts.filter(function (t) { return (num(t.ourSum) || 0) > 0; }).slice(0, 8).forEach(function (t) { L.push('• ' + mkShort(t.cus || '') + ' — ' + (t.title || '') + ' (наших позиций примерно на ' + rub(mkOurWin(t)) + ')'); });
    L.push('');
    if (top.length) { L.push('Можем взять на себя поставку: ' + top.slice(0, 8).join(', ') + '.'); L.push(''); }
    L.push('Условия:');
    L.push('• Цены ниже цен ваших контрактов (обычно на ' + fnum(cfg.disc, 0) + '%), фиксируем на ' + cfg.fix + ' дней.');
    if (cfg.pay) L.push('• Отсрочка: платите после оплаты заказчиком, но не позже ' + cfg.pay + ' дней.');
    L.push('• Доставка прямо заказчикам по адресам контрактов, с разгрузкой. Сорта, фасовка и сроки годности — строго по техзаданию.');
    L.push('• Мы — малый бизнес (СМП): договор с нами засчитывается в субподряд по ч. 5 ст. 30 44-ФЗ.'); L.push('');
    L.push('Готовы прислать прайс и договор, обсудить по телефону.'); L.push('');
    L.push(cfg.sign || '');
    return L.join('\n');
  }

  /* ───────── запуск ───────── */
  function start() { idbBoot().then(start2); }
  /* перед запуском достаём расчёты и цены из IndexedDB; старые копии из localStorage переносим туда */
  function idbBoot() {
    return Promise.all([idbGet('db'), idbGet('prices'), idbGet('pkbe'), idbGet('ldb')]).then(function (r) {
      try { if (r[3]) S.ldb = JSON.parse(r[3]); } catch (e) { S.ldb = null; }
      IDB.boot = { db: r[0], prices: r[1] };
      try { var b = r[2] && JSON.parse(r[2]); if (b && b.day === new Date().toISOString().slice(0, 10) && b.v) S.pkBeC = b.v; } catch (e) { /* пусто */ }
    }, function () { IDB.boot = {}; });
  }
  function start2() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    if (!document.querySelector('link[data-fdc-font]')) {
      var pc = document.createElement('link'); pc.rel = 'preconnect'; pc.href = 'https://fonts.gstatic.com'; pc.crossOrigin = ''; document.head.appendChild(pc);
      var fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.setAttribute('data-fdc-font', '1');
      fl.href = 'https://fonts.googleapis.com/css2?family=Onest:wght@400..800&family=Inter:wght@300;400;600;700&display=swap';
      document.head.appendChild(fl);
    }
    var host = document.getElementById('fdc-root');
    if (!host) { host = document.createElement('div'); host.id = 'fdc-root'; document.body.appendChild(host); }
    host.innerHTML = '<div id="fdc"></div>'; S.root = host.firstChild;
    S.root.addEventListener('contextmenu', ctxOn);
    document.addEventListener('mousedown', function (e) { if (S.ctx && !e.target.closest('.cmenu')) ctxClose(); }, true);
    window.addEventListener('scroll', function (e) { if (S.ctx && (e.target === document || e.target === window) && Math.abs(window.scrollY - S.ctxY) > 40) ctxClose(); }, true); window.addEventListener('resize', function () { ctxClose(); }); window.addEventListener('blur', function () { ctxClose(); });
    window.addEventListener('hashchange', function () { ctxClose(); });
    S.api = String(window.FDC_API || '').trim(); if (!/^https:\/\//.test(S.api)) S.api = ls(LS.api);
    /* старый адрес скрипта (Code.gs v1, другой проект) → новый (18.11.2026) */
    if (MOVED[S.api]) S.api = MOVED[S.api];
    S.pass = ls(LS.pass); S.who = ls(LS.who) === 'ai' ? 'ai' : '';
    S.sec = ls('fdc-sec') === 'nf' ? 'nf' : '';
    S.sort = ls('fdc-sort') || 'dl'; if (!SORTS.some(function (x) { return x[0] === S.sort; })) S.sort = 'dl';
    S.lsort = ls('fdc-lsort') || 'doc'; if (!LSORTS.some(function (x) { return x[0] === S.lsort; })) S.lsort = 'doc';
    var th = ls('fdc-theme'); S.dark = th ? th === 'dark' : !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    S.root.classList.toggle('dark', S.dark);
    var B = IDB.boot || {};
    try { S.db = JSON.parse(B.db || '{}') || {}; } catch (e) { S.db = {}; }
    Object.keys(S.db).forEach(function (k) { var x = S.db[k]; if (x && x.fresh && x.status) delete x.fresh; });
    /* старая копия в localStorage: берём то, чего нет или что новее, и переносим в базу */
    try {
      var lsDb = JSON.parse(ls(LS.db) || '{}') || {}, mv = 0;
      Object.keys(lsDb).forEach(function (k) { var a = S.db[k], b = lsDb[k]; if (b && (!a || String(b.updated || '') > String(a.updated || ''))) { S.db[k] = b; mv++; } });
      if (mv || ls(LS.db)) saveLocal();
    } catch (e) { /* пусто */ }
    try { S.map = JSON.parse(ls(LS.map) || '{}') || {}; } catch (e) { S.map = {}; }
    /* расчёты из прошлого калькулятора (calculator.html) */
    try {
      var old = JSON.parse(ls(LS.old) || '{}') || {}, moved = 0;
      Object.keys(old).forEach(function (k) { if (!S.db[k]) { try { S.db[k] = normalize(old[k]); moved++; } catch (e) { /* пусто */ } } });
      if (moved) saveLocal();
    } catch (e) { /* пусто */ }
    try { S.book = JSON.parse(ls(LS.book) || '{}') || {}; } catch (e) { S.book = {}; }
    try { S.hist = JSON.parse(ls(LS.hist) || '[]') || []; } catch (e) { S.hist = []; }
    S.histClr = ls('fdc-hist-clr');
    try { var pc = JSON.parse(B.prices || ls(LS.prices) || 'null'); if (pc && connected()) { S.prices = pc; S.pst = 'ok'; if (!B.prices) idbLater('prices', function () { return JSON.stringify(S.prices); }); } } catch (e) { /* пусто */ }
    window.addEventListener('pagehide', function () { if (IDB.t.db) saveLocal(true); if (IDB.t.prices) idbLater('prices', function () { return JSON.stringify(S.prices); }, true); });
    buildIdx();
    if (!connected()) S.pst = S.api ? 'pass' : 'off';
    var pin = location.hash.match(/^#pick=([\w\-]+)/); if (pin) { S.pickIn = pin[1]; try { history.replaceState(null, '', location.pathname + location.search + '#pick'); } catch (e) { location.hash = '#pick'; } }
    var hin = location.hash.match(/^#hist=([\w\-]+)/); if (hin) { S.histIn = hin[1]; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; } }
    shell(); route(); takeShare(); purgeOld();
    if (S.pickIn) pkReceive(S.pickIn); else if (S.histIn) hcReceive(S.histIn); else if (connected()) pkLoad();
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); S.bip = e; if (S.page === 'home') home(true); });
    window.addEventListener('hashchange', route);
    window.addEventListener('resize', function () { seg(true); });
    if (connected()) {
      var fresh = S.prices && Date.now() - (S.prices.at || 0) < 10 * 60e3;
      if (!fresh) loadPrices(); else paintPst();
      pull();
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden || !connected()) return;
      if (!S.prices || Date.now() - (S.prices.at || 0) > 10 * 60e3) loadPrices();
      pull();
    });
  }
  window.FDC = { ver: VER };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
