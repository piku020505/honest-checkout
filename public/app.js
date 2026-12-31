import { SECTIONS, MENU, ADDONS, RAILS, PAIRS, PLACES } from './menu.js';

const FEES = [['Delivery charge', 35], ['Handling charge', 13]], F = 48, MIN = 99, MAX = 4000, ETA = 18, TRIP = 45000;
const $ = (s, el = document) => el.querySelector(s), app = $('#app'), dlg = $('#dlg'), byId = Object.fromEntries(MENU.map(i => [i.id, i]));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ---------- study: who is counted, and what is sent ---------- */
const Q = new URLSearchParams(location.search), test = Q.has('preview');
let store = {}, old = false;
try { store = JSON.parse(localStorage.getItem('snack3') || '{}'); old = !!(localStorage.getItem('snack') || localStorage.getItem('snack2')) } catch {}
if (test) store = {};
let id = store.id;
if (!id) { id = [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join(''); if (test && Q.get('preview')) id = (Q.get('preview') === 'upfront' ? '1' : '0') + id.slice(1) }
const up = parseInt(id[0], 16) % 2 === 1, again = (!!store.done || old) && !test;
const save = o => { Object.assign(store, { id }, o); if (!test) try { localStorage.setItem('snack3', JSON.stringify(store)) } catch {} };
const post = o => { if (test || again) return; const d = JSON.stringify({ id, ...o }); if (!(navigator.sendBeacon && navigator.sendBeacon('/api/event', new Blob([d], { type: 'application/json' })))) fetch('/api/event', { method: 'POST', headers: { 'content-type': 'application/json' }, body: d, keepalive: true }).catch(() => {}) };
let t0, first = null, sent = false; const ans = { guess: null, clear: null, again: null }; // first = the decision that counts
function finish() { if (sent || !first) return; sent = true; post({ type: 'finish', placed: first.placed, basket: first.goods, ...ans, secs: Math.min(7200, Math.round((Date.now() - t0) / 1000)) }); save({ done: true }) }
addEventListener('pagehide', finish);

/* ---------- cart ---------- */
let cart = (store.cart || []).filter(l => byId[l.id]), place = PLACES[store.place || 0], veg = !!store.veg, pay = 'upi', drop = '', note = '', now = null;
const unit = l => byId[l.id].price + l.x.reduce((s, k) => s + ADDONS[k][1], 0), goods = () => cart.reduce((s, l) => s + unit(l) * l.q, 0), count = () => cart.reduce((s, l) => s + l.q, 0), qty = k => cart.filter(l => l.id === k).reduce((s, l) => s + l.q, 0);
const key = l => [l.id, l.sp, ...l.x].join('|');
function add(l, n = 1) {
  if (goods() + unit(l) * n > MAX) { toast('That is the most we can carry in one order'); return false }
  const o = cart.find(c => key(c) === key(l)); if (o) o.q += n; else cart.push({ ...l, q: n }); save({ cart }); return true;
}
function less(k) { const i = cart.findIndex(c => key(c) === k); if (i < 0) return; if (--cart[i].q < 1) cart.splice(i, 1); save({ cart }) }
const plain = i => ({ id: i.id, sp: i.spice ? 'Medium' : '', x: [] });
const extras = l => [l.sp && l.sp !== 'Medium' ? l.sp : '', ...l.x.map(k => ADDONS[k][0])].filter(Boolean).join(', ');

/* ---------- small pieces ---------- */
const svg = (d, s = 22, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>', find: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/>', back: '<path d="M19 12H5m6-6-6 6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', next: '<path d="m9 6 6 6-6 6"/>', home: '<path d="M4 11 12 4l8 7v8.500a.5.5 0 0 1-.5.5H14.500v-6h-5v6H4.500a.5.5 0 0 1-.5-.5z"/>', bag: '<path d="M6 8h12l1 12H5zM9 8V7a3 3 0 0 1 6 0v1"/>', user: '<circle cx="12" cy="8" r="3.7"/><path d="M4.5 20c.8-3.7 3.8-5.5 7.5-5.500s6.7 1.8 7.5 5.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.500V12l3 2"/>', cash: '<rect x="3" y="6.5" width="18" height="11" rx="1.5"/><circle cx="12" cy="12" r="2.5"/>', phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>', walk: '<circle cx="13" cy="4.5" r="1.7"/><path d="m9 21 2.5-6L9.5 12l1-4.5 3 1L15 11l3 1M12 15l3 2 1 4M10.5 7.5 7 9.500V13"/>', tick: '<path d="m5 12.5 4.5 4.500L19 7.5"/>' };
const ic = (n, s, w) => svg(IC[n], s, w);
const mark = '<svg class="mk" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="7"><circle cx="32" cy="32" r="25"/><path d="M32 17v15l-7-10"/></g></svg>', logo = `<span class="logo">${mark}elevenish</span>`;
const dot = i => `<i class="dt ${i.d}" role="img" aria-label="${i.d === 'v' ? 'Vegetarian' : 'Contains egg or meat'}"></i>`;
const pic = (i, big, eager) => `<img src="/img/${i.id}${big ? '-l' : ''}.jpg" alt="" width="360" height="360" ${eager ? '' : 'loading="lazy"'} decoding="async">`;
const stIn = i => { const n = qty(i.id); return n ? `<span class="st on"><button data-a="less" data-i="${i.id}" aria-label="Remove one ${i.name}">−</button><b>${n}</b><button data-a="more" data-i="${i.id}" aria-label="Add one more ${i.name}">+</button></span>` : `<button class="st" data-a="more" data-i="${i.id}" aria-label="Add ${i.name}">Add</button>` };
const step = i => `<span class="sw" data-st="${i.id}">${stIn(i)}</span>`;
const row = i => `<article class="row"><button class="hit" data-a="item" data-i="${i.id}" aria-label="${i.name}, details"></button><div class="tx">${dot(i)}<h3>${i.name}</h3><p class="pr">₹${i.price}</p><p class="ds">${i.about}</p></div><div class="ph">${pic(i)}${step(i)}</div></article>`;
const card = i => `<article class="card"><button class="hit" data-a="item" data-i="${i.id}" aria-label="${i.name}, details"></button><div class="ph">${pic(i)}${step(i)}</div><h3>${i.name}</h3><p class="pr">₹${i.price}</p></article>`;
const list = f => MENU.filter(i => (!veg || i.d === 'v') && f(i));
const feeLine = () => up ? '<p class="fee">₹35 delivery + ₹13 handling on every order</p>' : '';
const vegSwitch = () => `<button class="sw-v" data-a="veg" role="switch" aria-checked="${veg}"><i></i>Veg only</button>`;
let tt; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600) }

/* ---------- navigation ---------- */
let view = 'welcome', homeY = 0, term = '', timer;
const TITLES = { home: 'Elevenish: late-night food', search: 'Search', cart: 'Your cart', track: 'Your order', orders: 'Your orders', you: 'You', thanks: 'Thank you', welcome: 'Elevenish: late-night food' };
function go(v, replace) { if (view === 'home' && !(first && !sent)) homeY = scrollY; history[replace ? 'replaceState' : 'pushState']({ v }, ''); draw(v) }
addEventListener('popstate', e => {
  if (dlg.open) { dlg.close(); return }
  if (first && !sent) { history.pushState({ v: 'track' }, ''); toast('Three quick questions first'); return } // the choice is made, so there is no going back to the cart
  const v = e.state?.v || 'welcome'; draw(v === 'cart' && !count() ? 'home' : v === 'welcome' && t0 ? 'home' : v === 'track' && !now ? 'home' : v);
});
function draw(v) {
  clearInterval(timer); if (v !== view) $('#toast').classList.remove('on'); view = v; document.title = TITLES[v]; document.body.dataset.v = v;
  app.innerHTML = VIEWS[v](); refresh(); const tp = $('.top'); if (tp) document.documentElement.style.setProperty('--top', tp.offsetHeight + 'px'); ON[v]?.();
  scrollTo(0, v === 'home' ? homeY : 0);
  const h = $('[data-f]'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
}
function open(html, cls = '') { dlg.className = cls; dlg.innerHTML = html; history.pushState({ v: view, sheet: 1 }, ''); dlg.showModal() }
const shut = () => dlg.open && history.back();
dlg.addEventListener('cancel', e => { e.preventDefault(); shut() });
dlg.addEventListener('click', e => { if (e.target === dlg) shut() });

/* ---------- frame around the main screens ---------- */
const nav = [['home', 'Home', 'home'], ['search', 'Search', 'find'], ['orders', 'Orders', 'bag'], ['you', 'You', 'user']];
const frame = (v, body, side = '') => `<header class="top"><div class="in"><button class="lg" data-a="go" data-v="home" aria-label="Elevenish home">${logo}</button><button class="adr" data-a="place"><b>${ETA} minutes</b><span>${ic('pin', 14)}<em>${place[0]}, ${place[1]}</em>${ic('down', 14)}</span></button>${v === 'search' ? `<label class="find">${ic('find', 20)}<input id="s" type="search" placeholder="Momos, chai, something sweet" aria-label="Search the menu" autocomplete="off" value="${esc(term)}"></label>` : `<button class="find" data-a="go" data-v="search">${ic('find', 20)}<span>Search for momos, chai or fries</span></button>`}<nav class="dn" aria-label="Main">${nav.slice(2).map(n => `<button data-a="go" data-v="${n[0]}" ${v === n[0] ? 'aria-current="page"' : ''}>${ic(n[2], 20)}${n[1]}</button>`).join('')}</nav></div></header>${feeLine()}
<div class="page ${side ? 'sided' : ''}">${side}<main>${body}</main><aside class="mini" aria-label="Your cart"></aside></div><div class="bar"></div>
<nav class="tabs" aria-label="Main">${nav.map(n => `<button data-a="go" data-v="${n[0]}" ${v === n[0] ? 'aria-current="page"' : ''}>${ic(n[2], 23, v === n[0] ? 2.4 : 1.9)}${n[1]}</button>`).join('')}</nav>`;
const sub = (t, body, foot = '') => `<header class="hd"><button data-a="back" aria-label="Back">${ic('back')}</button><h1 data-f>${t}</h1></header>${body}${foot}`;

// Redraws only what a cart change touches, so photos and scroll position stay put.
function refresh() {
  app.querySelectorAll('[data-st]').forEach(e => e.innerHTML = stIn(byId[e.dataset.st]));
  const n = count(), g = goods(), lo = g < MIN, bar = $('.bar'), mini = $('.mini'), total = g + (up ? F : 0), live = now && !now.end ? `<button class="live" data-a="go" data-v="track"><span class="pulse"></span><span><b>${now.placed ? 'Order on its way' : 'Walking to the canteen'}</b><small data-eta></small></span>${ic('next', 20)}</button>` : '';
  const label = lo ? `Add ₹${MIN - g} more to order` : 'View cart';
  if (bar) bar.innerHTML = n ? `<button class="cb" data-a="cart" ${lo ? 'disabled' : ''}><span class="th">${cart.slice(-3).map(l => pic(byId[l.id], 0, 1)).join('')}</span><span class="t"><b>₹${total}</b><small>${n} item${n > 1 ? 's' : ''}${up ? ', charges included' : ''}</small></span><span class="r">${label}${lo ? '' : ic('next', 18, 2.4)}</span></button>` : live;
  if (mini) mini.innerHTML = `<h2>Your cart</h2>${n ? `<div class="ls">${cart.map(line).join('')}</div><div class="sum"><span>${n} item${n > 1 ? 's' : ''}${up ? ', charges included' : ''}</span><b>₹${total}</b></div><button class="go" data-a="cart" ${lo ? 'disabled' : ''}>${label}</button>` : `<p class="mt">Nothing here yet. The smallest order is ₹${MIN}.</p>${live}`}`;
}
const line = l => { const i = byId[l.id], k = esc(key(l)); return `<div class="li">${pic(i, 0, 1)}<div><b>${i.name}</b>${extras(l) ? `<small>${extras(l)}</small>` : ''}<span class="p">₹${unit(l) * l.q}</span></div><span class="st on"><button data-a="l-" data-k="${k}" aria-label="Remove one ${i.name}">−</button><b>${l.q}</b><button data-a="l+" data-k="${k}" aria-label="Add one more ${i.name}">+</button></span></div>` };

/* ---------- screens ---------- */
const VIEWS = {
  welcome: () => `<div class="wel"><div class="shot"><img src="/img/hero.jpg" alt="A plate of noodles with carrot and coriander" width="1024" height="640">${logo}</div><div class="say"><h1 data-f>It's 11 pm and you're hungry</h1><p>You're in your hostel room and dinner was hours ago. You open Elevenish to see what they have. There is also a night canteen ten minutes away on foot, with the same food at the same prices.</p><p>Order the way you normally would, or decide not to.</p><button class="go" data-a="start">I'm 18 or over. Open the app</button><p class="fine">This is a student study and the app is a mock-up. You won't pay and no food will come. I save what you choose, with no name, phone number or account. It takes about a minute, and you can close the page whenever you like.${again ? ' You have been here before, so this round won\'t be counted.' : ''}</p></div></div>`,

  home: () => { const secs = SECTIONS.map(s => [...s, list(i => i.s === s[0])]);
    return frame('home', `<h1 class="vh" data-f>Menu</h1><section class="hero"><img src="/img/hero.jpg" alt="" width="1024" height="640"><div><h2>The kitchen is open till 4 am</h2><p>Cooked after you order and brought to your gate.</p></div></section>
<section class="cats" aria-label="Sections">${secs.map(s => `<button data-a="sec" data-s="${s[0]}"><img src="/img/${s[2]}.jpg" alt="" width="72" height="72"><span>${s[1].replace(' and pasta', '').replace(' and parathas', '')}</span></button>`).join('')}</section>
${RAILS.map(r => [r[0], list(r[1])]).filter(r => r[1].length > 1).map(r => `<section class="rail"><h2>${r[0]}</h2><div>${r[1].map(card).join('')}</div></section>`).join('')}
<div class="mh"><h2>Full menu</h2>${vegSwitch()}</div>${secs.map(s => `<section class="sec" id="sec-${s[0]}"><h2>${s[1]} <span>${s[3].length}</span></h2><div class="rows">${s[3].map(row).join('')}</div></section>`).join('')}<p class="end">Elevenish is a mock-up made for a student study. Nothing is sold or delivered.</p>`,
      `<nav class="side" aria-label="Menu sections">${secs.map(s => `<button data-a="sec" data-s="${s[0]}"><img src="/img/${s[2]}.jpg" alt="" width="36" height="36">${s[1]}</button>`).join('')}</nav>`) },

  search: () => frame('search', '<h1 class="vh">Search</h1><div id="res"></div>'),

  cart: () => sub('Your cart', '<main class="ck"></main>'),

  track: () => now.placed ? sub('Order ' + now.no, `<main class="trk">${map(true)}<div class="info"><p class="big" data-eta aria-live="off"></p><ol class="steps">${['Order accepted', 'In the kitchen', 'With the rider', 'At your gate'].map(s => `<li>${s}</li>`).join('')}</ol><section class="bx"><h2>${now.count} item${now.count > 1 ? 's' : ''}</h2>${now.lines.map(l => `<p class="ol"><span>${l.q} × ${byId[l.id].name}</span></p>`).join('')}<p class="qt">Going to ${now.place}</p></section><p class="fine">This is a mock-up, so the trip is sped up and nothing will arrive.</p></div></main>${sent ? '' : questions()}`)
    : sub('Night canteen', `<main class="trk">${map(false)}<div class="info"><p class="big" data-eta></p><p>You left the app and set off on foot. Your order was not placed.</p><p class="fine">The walk is sped up.</p></div></main>${sent ? '' : questions()}`),

  thanks: () => { const g = ans.guess, d = Math.abs(g - F); return `<main class="thx">${logo}<h1 data-f>Thank you. The charges were ₹${F}.</h1><p>${d === 0 ? 'You remembered them exactly.' : `You said ₹${g}, which is ₹${d} ${g > F ? 'too high' : 'too low'}.`} They added ${Math.round(100 * F / first.goods)}% to your food.</p><p>Half the people who open this app see the charges on the menu. The other half first see them in the cart, which is how a student study of three Indian delivery apps found them in 2026. You saw them ${up ? 'on the menu' : 'in the cart'}. Your bill would have been the same either way.</p><p>I'm testing whether showing charges early makes people order less. I couldn't tell you that at the start because you would have looked for them.</p><p><b>Please don't tell friends what it is about before they try it.</b></p><button class="go" data-a="share">Share the link</button><button class="alt" data-a="go" data-v="track">${first.placed ? 'Track my order' : 'Back to my walk'}</button><p class="fine"><a href="/plan">See the study plan and how many people have taken part</a></p></main>` },

  orders: () => frame('orders', `<h1 class="pt" data-f>Your orders</h1>${(store.orders || []).length ? store.orders.map((o, n) => `<section class="bx od"><div class="ot"><b>${o.no}</b><span>${new Date(o.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span></div>${o.lines.filter(l => byId[l.id]).map(l => `<p class="ol"><span>${l.q} × ${byId[l.id].name}</span><span>₹${unit(l) * l.q}</span></p>`).join('')}<p class="ol tot"><span>Total with charges</span><span>₹${o.goods + F}</span></p><button class="alt" data-a="re" data-n="${n}">Order again</button></section>`).join('') : `<div class="none">${ic('bag', 40, 1.5)}<h2>No orders yet</h2><p>What you order tonight will show up here.</p><button class="alt" data-a="go" data-v="home">See the menu</button></div>`}`),

  you: () => frame('you', `<h1 class="pt" data-f>You</h1><section class="bx set"><button data-a="place">${ic('pin')}<span><b>Delivery address</b><small>${place[0]}, ${place[1]}</small></span>${ic('next', 18)}</button><div>${ic('user')}<span><b>Food preference</b><small>Hides dishes with egg or meat</small></span>${vegSwitch()}</div><button data-a="go" data-v="orders">${ic('bag')}<span><b>Your orders</b><small>${(store.orders || []).length || 'None'} so far</small></span>${ic('next', 18)}</button></section><section class="bx"><h2>About this app</h2><p>Elevenish is a mock-up built for a student study on delivery apps. There is no kitchen and no rider, and nothing you do here costs money.</p><p>The study saves a random ID, whether you ordered, the food total, your answers to three questions and how long you took. Your address choice and order history stay on this device.</p></section>`),
};

const ON = {
  home() { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) app.querySelectorAll('.side button').forEach(b => b.classList.toggle('on', 'sec-' + b.dataset.s === e.target.id)) }), { rootMargin: '-25% 0px -65% 0px' }); app.querySelectorAll('.sec').forEach(s => io.observe(s)); tick() },
  search() { const i = $('#s'), show = () => { term = i.value; const t = term.trim().toLowerCase(), L = t ? list(x => t.split(/\s+/).every(w => (x.name + ' ' + x.about + ' ' + SECTIONS.find(s => s[0] === x.s)[1]).toLowerCase().includes(w))) : [];
      $('#res').innerHTML = !t ? `<h2 class="sh">Try one of these</h2><div class="chips">${['Momos', 'Chai', 'Cheese', 'Chicken', 'Chocolate', 'Rice', 'Paneer', 'Mango'].map(c => `<button data-a="term">${c}</button>`).join('')}</div><h2 class="sh">Browse</h2><div class="tiles">${SECTIONS.map(s => `<button data-a="term" data-t="${s[1].split(/,| and/)[0]}"><img src="/img/${s[2]}.jpg" alt="" width="180" height="120"><span>${s[1]}</span></button>`).join('')}</div>`
        : L.length ? `<p class="sh" role="status">${L.length} dish${L.length > 1 ? 'es' : ''}</p><div class="rows">${L.map(row).join('')}</div>` : `<div class="none">${ic('find', 40, 1.5)}<h2>Nothing matches “${esc(term.trim())}”</h2><p>${veg ? 'Veg only is switched on. Turn it off to see everything.' : 'Try a dish or an ingredient, like paneer.'}</p>${veg ? vegSwitch() : ''}</div>` };
    i.oninput = show; show(); i.focus() },
  cart() { drawCart() },
  track() { tick(); if (!sent) wire() },
  thanks() {}, orders() { tick() }, you() { tick() },
};

function drawCart() {
  if (!count()) return go('home', true);
  const g = goods(), lo = g < MIN, P = PAIRS.map(k => byId[k]).filter(i => !qty(i.id) && (!veg || i.d === 'v')).slice(0, 5);
  $('.ck').innerHTML = `<div class="c1"><section class="bx"><p class="eta">${ic('clock', 18)} Arriving in ${ETA} minutes</p>${cart.map(line).join('')}<button class="txt" data-a="home">Add more items</button></section>
<section class="bx bill"><h2>Bill details</h2><p><span>Item total</span><span>₹${g}</span></p>${FEES.map(f => `<p><span>${f[0]}</span><span>₹${f[1]}</span></p>`).join('')}<p class="t"><span>To pay</span><span>₹${g + F}</span></p></section>
${P.length ? `<section class="rail"><h2>Goes well with this</h2><div>${P.map(card).join('')}</div></section>` : ''}
<section class="bx"><h2>Delivery</h2><button class="ad" data-a="place">${ic('pin')}<span><b>${place[0]}</b><small>${place[1]}</small></span><u>Change</u></button><div class="chips" role="group" aria-label="Delivery instructions">${['Call when you arrive', 'Leave at the gate', "Don't call"].map(c => `<button data-a="drop" aria-pressed="${drop === c}">${c}</button>`).join('')}</div><label class="nt">Note for the kitchen<input id="nt" maxlength="80" placeholder="Less oil, no onion" value="${esc(note)}"></label></section>
<section class="bx"><h2>Pay on delivery</h2><div class="pay" role="radiogroup" aria-label="How to pay">${[['upi', 'UPI to the rider', "Scan the rider's code at the gate", 'phone'], ['cash', 'Cash', 'Keep change if you can', 'cash']].map(p => `<button role="radio" data-a="pay" data-p="${p[0]}" aria-checked="${pay === p[0]}">${ic(p[3])}<span><b>${p[1]}</b><small>${p[2]}</small></span><i></i></button>`).join('')}</div><p class="fine">This is a mock-up. Nothing is charged.</p></section></div>
<div class="ft"><div class="f1"><span>To pay</span><b>₹${g + F}</b></div><button class="go" data-a="order" ${lo ? 'disabled' : ''}>${lo ? `Add ₹${MIN - g} more to order` : `Place order · ₹${g + F}`}</button><button class="alt" data-a="leave" ${lo ? 'disabled' : ''}>Don't order, walk to the canteen (₹${g})</button></div>`;
  $('#nt').oninput = e => note = e.target.value;
}

function itemSheet(i) {
  let n = 1, l = plain(i);
  const sum = () => { $('#ad').innerHTML = `Add to cart · ₹${unit(l) * n}`; $('#nq').textContent = n };
  open(`<div class="sh-i"><button class="cl" data-a="shut" aria-label="Close">${ic('x')}</button><img class="big" src="/img/${i.id}-l.jpg" alt="${esc(i.name)}" width="760" height="760"><div class="bd"><div class="nm">${dot(i)}<h2>${i.name}</h2></div><p class="qt">${i.size}</p><p>${i.about}</p><p class="qt">Allergens: ${i.has}</p>
${i.spice ? `<fieldset><legend>How spicy?</legend><div class="chips">${['Mild', 'Medium', 'Spicy'].map(s => `<label><input type="radio" name="sp" value="${s}" ${s === 'Medium' ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></fieldset>` : ''}
${i.x.length ? `<fieldset><legend>Extras</legend>${i.x.filter(k => !veg || k !== 'egg').map(k => `<label class="ex"><span>${ADDONS[k][0]}</span><span>${ADDONS[k][1] ? '+ ₹' + ADDONS[k][1] : 'Free'}</span><input type="checkbox" value="${k}"></label>`).join('')}</fieldset>` : ''}</div>
<div class="fx"><span class="st on lgx"><button id="n-" aria-label="One less">−</button><b id="nq">1</b><button id="n+" aria-label="One more">+</button></span><button class="go" id="ad"></button></div></div>`, 'sheet');
  sum();
  dlg.onchange = e => { if (e.target.name === 'sp') l.sp = e.target.value; else if (e.target.type === 'checkbox') l.x = [...dlg.querySelectorAll('[type=checkbox]:checked')].map(c => c.value); sum() };
  document.getElementById('n-').onclick = () => { n = Math.max(1, n - 1); sum() }; document.getElementById('n+').onclick = () => { n = Math.min(10, n + 1); sum() };
  $('#ad').onclick = () => { if (add(l, n)) { shut(); view === 'cart' ? drawCart() : refresh(); toast(`${i.name} added`) } };
}
const placeSheet = () => open(`<div class="sh-p"><div class="ph2"><h2>Deliver to</h2><button class="cl" data-a="shut" aria-label="Close">${ic('x')}</button></div>${PLACES.map((p, n) => `<button class="ad" data-a="setplace" data-n="${n}" aria-pressed="${p === place}">${ic('pin')}<span><b>${p[0]}</b><small>${p[1]}</small></span>${p === place ? ic('tick') : ''}</button>`).join('')}</div>`, 'sheet');

/* ---------- after the decision ---------- */
function decide(placed) {
  const o = { placed, goods: goods(), count: count(), lines: cart, place: place[0], at: Date.now(), no: 'E' + String(Date.now()).slice(-5) };
  if (!first) first = o; now = o; cart = []; homeY = 0; term = ''; save({ cart, orders: placed ? [{ no: o.no, at: o.at, goods: o.goods, lines: o.lines }, ...(store.orders || [])].slice(0, 5) : store.orders || [] });
  note = ''; drop = '';
  if (sent) return go('track', true);
  app.innerHTML = `<div class="wait" role="status">${mark}<p>${placed ? 'Sending your order to the kitchen' : 'Closing your cart'}</p></div>`; setTimeout(() => { if (now === o) { o.at = Date.now(); go('track', true) } }, 900);
}
// The street map is drawn, not real. The rider and the walker follow the same kind of path.
function map(ride) {
  const road = ride ? 'M58 212V150H172V84H300V48' : 'M300 48V112H214V196H96';
  const R = 'M-10 150H420M-10 84H420M172-10V260M300-10V260M58-10V260M-10 212H420M214 84V260M372 84V260M-10 30H172';
  const B = [[70, 96, 40, 42], [118, 96, 42, 26], [118, 128, 42, 12], [184, 96, 20, 42], [226, 96, 62, 20], [226, 122, 28, 16], [262, 122, 26, 16], [312, 96, 48, 42], [70, 162, 48, 38], [126, 162, 34, 38], [184, 162, 20, 38], [312, 162, 48, 16], [312, 184, 48, 16], [70, 42, 90, 30], [184, 10, 50, 28], [184, 46, 50, 26], [242, 10, 46, 62], [312, 60, 80, 12], [-5, 96, 50, 42], [-5, 162, 50, 38], [226, 224, 60, 30], [70, 224, 90, 30], [312, 224, 48, 30]];
  return `<figure class="map"><svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${ride ? 'Map with the rider on the way to your gate' : 'Map with your walk to the canteen'}"><rect x="-200" y="-100" width="800" height="500" fill="#e9ebf0"/><rect x="226" y="162" width="62" height="38" rx="4" fill="#cfe3d2"/><g fill="#dcdfe7">${B.map(b => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="2"/>`).join('')}</g><path d="${R}" stroke="#d3d7e0" stroke-width="11" fill="none"/><path d="${R}" stroke="#fff" stroke-width="9" fill="none"/><path d="${road}" stroke="#2436b8" stroke-opacity=".28" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path id="rt" d="${road}" stroke="#2436b8" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><g font-size="9.5" font-weight="600" fill="#3b3f4c" stroke="#fff" stroke-width="3" paint-order="stroke">${ride ? `<text x="68" y="231">Kitchen</text><text x="309" y="42">${now.place}</text>` : '<text x="309" y="42">Your hostel</text><text x="70" y="215">Night canteen</text>'}</g><g fill="#fff" stroke="#14161f" stroke-width="3"><circle cx="${ride ? 58 : 300}" cy="${ride ? 212 : 48}" r="4.5"/><circle cx="${ride ? 300 : 96}" cy="${ride ? 48 : 196}" r="4.5" fill="#14161f"/></g><g id="rd"><circle r="11" fill="#2436b8" stroke="#fff" stroke-width="2.5"/>${ride ? '<path d="M-4.5 3.500a2 2 0 1 0 .01 0M4.5 3.500a2 2 0 1 0 .01 0M-4.5 3l2-5h3.500l3.5 5M1-2l1.5-2.500h2" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -1.5)"/>' : '<circle r="3.5" fill="#fff"/>'}</g></svg></figure>`;
}
function tick() {
  const f = () => {
    if (!now) return clearInterval(timer);
    const p = Math.min(1, (Date.now() - now.at) / TRIP), full = now.placed ? ETA : 10, left = Math.max(1, Math.ceil(full * (1 - p))), move = now.placed ? Math.max(0, (p - .4) / .6) : p, t = p === 1 ? (now.placed ? 'Your order has arrived' : 'You reached the canteen') : now.placed ? `Arriving in ${left} min` : `${left} min walk left`;
    app.querySelectorAll('[data-eta]').forEach(e => { if (e.textContent !== t) e.textContent = t });
    const r = $('#rt'); if (r) { const L = r.getTotalLength(), q = r.getPointAtLength(L * move); $('#rd').setAttribute('transform', `translate(${q.x} ${q.y})`); r.style.strokeDasharray = `${L * move} ${L}` }
    const s = p === 1 ? 3 : p > .4 ? 2 : p > .08 ? 1 : 0; app.querySelectorAll('.steps li').forEach((e, n) => { e.className = n < s || p === 1 ? 'ok' : n === s ? 'at' : ''; n === s ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current') });
    if (p === 1) { clearInterval(timer); now.end = true; if (view !== 'track') refresh() }
  };
  clearInterval(timer); timer = setInterval(f, 200); f();
}
const scale = (k, t) => `<fieldset><legend>${t}</legend><div class="sc" data-k="${k}">${[1, 2, 3, 4, 5].map(n => `<button type="button" aria-pressed="false" aria-label="${n} of 5" data-n="${n}">${n}</button>`).join('')}</div><div class="en"><span>Disagree</span><span>Agree</span></div></fieldset>`;
const questions = () => `<section class="ask" aria-labelledby="qh"><h2 id="qh">Three questions while you ${now.placed ? 'wait' : 'walk'}</h2><label for="gu">From memory, how much were the delivery and handling charges together?</label><div class="rs">₹<input id="gu" type="number" min="0" max="999" inputmode="numeric" placeholder="0"></div>${scale('clear', 'The app was clear about what I would pay.')}${scale('again', 'I would use this app again.')}<button class="go" id="dn" disabled>Finish</button></section>`;
function wire() {
  document.body.classList.add('asking');
  const ck = () => { const v = $('#gu').value; ans.guess = v !== '' && +v >= 0 && +v <= 999 ? Math.round(+v) : null; $('#dn').disabled = ans.guess === null || !ans.clear || !ans.again };
  $('#gu').oninput = ck;
  $('.ask').addEventListener('click', e => { const n = e.target.dataset?.n; if (!n) return; const r = e.target.parentNode; ans[r.dataset.k] = +n; r.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === e.target)); ck() });
  $('#dn').onclick = () => { finish(); document.body.classList.remove('asking'); go('thanks', true) };
}

/* ---------- taps ---------- */
const ACT = {
  start() { t0 = Date.now(); if (!store.started) { post({ type: 'start' }); save({ started: true }) } homeY = 0; go('home') },
  go(b) { if (b.dataset.v === view) return scrollTo({ top: 0, behavior: 'smooth' }); if (b.dataset.v === 'track' && !now) return; go(b.dataset.v) },
  home() { go('home') }, back() { if (view === 'track') { if (first && !sent) return toast('Three quick questions first'); go('home') } else history.back() },
  cart() { go('cart') }, shut, place: placeSheet, item(b) { itemSheet(byId[b.dataset.i]) },
  setplace(b) { place = PLACES[b.dataset.n]; save({ place: +b.dataset.n }); shut(); view === 'cart' ? drawCart() : (homeY = scrollY, draw(view)) },
  more(b) { const i = byId[b.dataset.i], last = cart.filter(l => l.id === i.id).pop(); add(last ? { id: last.id, sp: last.sp, x: last.x } : plain(i)); after(b, 'more') },
  less(b) { const last = cart.filter(l => l.id === b.dataset.i).pop(); if (last) less(key(last)); after(b, 'less') },
  'l+'(b) { const l = cart.find(c => key(c) === b.dataset.k); if (l) add({ id: l.id, sp: l.sp, x: l.x }); after(b) }, 'l-'(b) { less(b.dataset.k); after(b) },
  veg() { veg = !veg; save({ veg }); homeY = scrollY; draw(view) },
  sec(b) { $('#sec-' + b.dataset.s).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) },
  term(b) { const i = $('#s'); i.value = b.dataset.t || b.textContent; i.oninput() },
  drop(b) { drop = drop === b.textContent ? '' : b.textContent; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.textContent === drop)) },
  pay(b) { pay = b.dataset.p; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)) },
  order() { decide(true) }, leave() { decide(false) },
  re(b) { store.orders[b.dataset.n].lines.filter(l => byId[l.id]).forEach(l => add({ id: l.id, sp: l.sp, x: l.x }, l.q)); go(goods() < MIN ? 'home' : 'cart') },
  async share(b) { const u = location.origin + '/'; try { if (navigator.share) await navigator.share({ title: 'Elevenish', text: 'Can you do this one-minute food order for a student study?', url: u }); else { await navigator.clipboard.writeText(u); b.textContent = 'Link copied' } } catch (e) { if (e.name !== 'AbortError') b.textContent = u } },
};
function after(b, a) {
  const sel = b.dataset.k ? `[data-a="${b.dataset.a}"][data-k="${CSS.escape(b.dataset.k)}"]` : `[data-st="${b.dataset.i}"]`, box = b.closest('.mini,.rail,.sec,#res,.c1');
  const idx = box ? [...app.querySelectorAll('.mini,.rail,.sec,#res,.c1')].indexOf(box) : 0;
  view === 'cart' ? drawCart() : refresh();
  const nb = [...app.querySelectorAll('.mini,.rail,.sec,#res,.c1')][idx], e = nb && $(sel, nb); const f = e && (e.dataset.st ? $(`[data-a="${a}"]`, e) || $('button', e) : e); f?.focus({ preventScroll: true });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a](b) });

history.replaceState({ v: 'welcome' }, ''); draw('welcome');
