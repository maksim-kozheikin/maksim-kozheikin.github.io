const stage = document.querySelector('.stage');
const mockup = document.querySelector('.mockup');
const phone = document.querySelector('.phone');
const tap = document.querySelector('.tap');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scenes = [
  ['home', 'home.html', 0],
  ['cart', 'cart.html', 13.03],
  ['map', 'choose.html?step=map', 15.74],
  ['details', 'choose.html?step=details', 18.70],
  ['checkout', 'selected.html', 24.12],
  ['placed', 'placed.html', 26.75],
  ['preparing', 'preparing.html', 28.15],
  ['transit', 'transit.html', 29.55],
  ['ready', 'ready.html', 30.95],
  ['pickup', 'ready.html?pickup&motion', 32.80],
  ['collected', 'collected.html?motion', 36.23],
  ['loop', 'home.html', 40.33]
];

new ResizeObserver(() => {
  mockup.style.transform = 'translate(-50%, -50%) scale(' + stage.clientHeight * .82 / 812 + ')';
}).observe(stage);

const frames = {};
const clip = value => Math.min(1, Math.max(0, value));
const ease = value => {
  const t = clip(value);
  return t * t * t * (10 - 15 * t + 6 * t * t);
};
const ramp = (time, start, end) => ease((time - start) / (end - start));
const tapActions = [
  [4.29, 'home', '[data-add="0"]'],
  [7.48, 'home', '[data-shelf] [data-add="2"]'],
  [9.52, 'home', '#popular [data-add="1"]'],
  [12.55, 'home', '.ph-cart-link'],
  [15.17, 'cart', '[href^="choose.html"]'],
  [17.67, 'map', '[aria-label="Open pharmacy details"]'],
  [20.79, 'details', '[aria-label="Favorite pharmacy"]'],
  [23.15, 'details', '[aria-label="Select pharmacy"]'],
  [25.43, 'checkout', '[aria-label="Pay for the order"]'],
  [32.44, 'ready', '[data-pickup-preview]'],
  [36.80, 'collected', '.ph-order-rating'],
  [37.96, 'collected', '[data-rating="5"]'],
  [39.72, 'collected', '.ph-order-back'],
];

async function loadScene([name, path]) {
  const frame = document.createElement('iframe');
  frame.title = name;
  frame.style.visibility = 'hidden';
  if (name === 'home' || name === 'loop') {
    frame.style.width = '414px';
    frame.style.height = Math.round(812 * 414 / 375) + 'px';
    frame.style.scale = String(375 / 414);
    frame.style.transformOrigin = 'top left';
  }
  const loaded = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }));
  frame.src = ['home.html', 'selected.html'].includes(path) ? path + '?motion' : path.startsWith('choose.html?') ? path + '&motion' : path;
  frames[name] = frame;
  phone.prepend(frame);
  await loaded;
  await frame.contentDocument.fonts.ready;
  frame.contentDocument.documentElement.classList.add('ph-capture');
  if (['placed', 'preparing', 'transit'].includes(name)) frame.contentDocument.querySelector('.ph-next').hidden = true;
  if (['map', 'details'].includes(name)) {
    const map = frame.contentDocument.querySelector('iframe');
    if (!map.contentDocument?.querySelector('[aria-label="Open pharmacy details"], .ph-sheet-scroll')) {
      await new Promise(resolve => map.addEventListener('load', resolve, { once: true }));
    }
    await map.contentDocument.fonts.ready;
    if (name === 'map') map.contentDocument.querySelector('.ph-map-zoom img').style.transition = 'none';
  }
}

const doc = name => frames[name].contentDocument;
const map = name => doc(name).querySelector('iframe').contentDocument;
const setScroll = (element, value) => { element.scrollTop = value; };
const maxScroll = element => element.scrollHeight - element.clientHeight;
const isMap = name => ['map', 'details'].includes(name);
let favoriteShown;
let pressedTarget;
let readyTransition;
let homeShelfOffsets;
let homeSearch;

function draw(time) {
  const index = scenes.findLastIndex(([, , start]) => time >= start);
  const [active, , start] = scenes[index];
  const selectionStart = 17.87;
  const selectionEnd = 18.70;
  const outgoing = scenes[index - 1]?.[0];
  const transition = reduced ? 1 : ramp(time, start, start + .43);
  const back = active === 'loop' || active === 'checkout';
  const slide = back || ['cart', 'map', 'checkout', 'placed'].includes(active);
  for (const [name, frame] of Object.entries(frames)) {
    const statusChange = ['preparing', 'transit', 'ready'].includes(active);
    const leaving = name === outgoing && transition < 1 && !statusChange;
    const entering = name === active;
    const selecting = time >= selectionStart && time < selectionEnd;
    const mapUnderSheet = active === 'details' || (active === 'checkout' && transition < 1);
    const mapLayer = name === 'map' && mapUnderSheet;
    const sheetLayer = name === 'details';
    frame.style.visibility = entering || leaving || mapLayer || (selecting && sheetLayer) ? 'visible' : 'hidden';
    if (sheetLayer) {
      frame.contentDocument.documentElement.classList.add('ph-sheet-preview');
      map('details').documentElement.classList.add('ph-sheet-preview', 'ph-motion-sheet');
      frame.style.background = 'transparent';
    }
    frame.style.zIndex = sheetLayer ? 4 : mapLayer ? 3 : leaving && back ? 3 : entering ? 2 : 1;
    frame.style.opacity = entering && outgoing && !slide && !statusChange && !['pickup','details'].includes(active) ? transition : 1;
    const offset = mapLayer && active === 'checkout' ? 414 * transition
      : entering && slide ? (1 - transition) * (back ? -88 : 414)
      : leaving && slide ? transition * (back ? 414 : -88) : 0;
    frame.style.transform = offset ? 'translateX(' + offset + 'px)' : 'none';
  }

  const pickupSheet = doc('pickup').querySelector('.ph-pickup-sheet');
  pickupSheet.style.animation = 'none';
  pickupSheet.style.opacity = active === 'pickup' ? transition : 1;
  pickupSheet.style.scale = String(.97 + .03 * transition);
  pickupSheet.style.setProperty('--pickup-dim', active === 'pickup' ? .8 * transition : .8);

  const home = doc('home');
  const feed = home.querySelector('.ph-feed');
  const products = home.querySelectorAll('[data-add]');
  const [featuredOffset, recentOffset, popularOffset] = homeShelfOffsets;
  const browse = ramp(time, 1, 3.75);

  for (const button of products) {
    const added = time >= [4.45, 9.68, 7.64][Number(button.dataset.add)];
    if ((button.getAttribute('aria-pressed') === 'true') !== added) button.click();
  }
  const cartDock = home.querySelector('.ph-cart-dock');
  const cartReveal = reduced ? 1 : ramp(time, 4.45, 4.86);
  cartDock.style.setProperty('--cart-reveal', cartReveal);
  const recent = ramp(time, 6.32, 7.0);
  const popular = ramp(time, 8.25, 9.0);
  const shelf = (featuredOffset * (1 - recent) + recentOffset * recent) * (1 - popular) + popularOffset * popular;
  const scrollToEnd = ramp(time, 10.27, 11.85);
  const scroll = shelf * browse * (1 - scrollToEnd) + maxScroll(feed) * scrollToEnd;
  setScroll(feed, scroll);
  const searchY = Math.max(homeSearch.pinned, homeSearch.initial - scroll);
  homeSearch.element.style.transform = 'translate3d(0,' + searchY + 'px,0)';
  homeSearch.element.toggleAttribute('data-pinned', searchY === homeSearch.pinned);
  home.defaultView.syncPharmacyHomeScroll();

  const cart = doc('cart').querySelector('.ph-cart-scroll');
  setScroll(cart, maxScroll(cart) * ramp(time, 14.16, 14.62));

  const zoomAmount = ramp(time, 16.22, 17.0);
  const mapDoc = map('map');
  const selectionZoom = reduced ? Number(time >= selectionStart) : ramp(time, selectionStart, selectionEnd);
  mapDoc.defaultView.seekMapZoom(1 + zoomAmount * .48 + selectionZoom * .17);
  const mapPin = mapDoc.querySelector('.ph-primary-pin-map');
  const pinScale = 1 + .5837 * selectionZoom;
  mapPin.style.setProperty('--ph-pin-magnify', pinScale);
  mapPin.style.setProperty('--ph-pin-multiplier', 1 / 1.5837);
  mapDoc.documentElement.style.setProperty('--ph-nav-hide', (100 * selectionZoom) + '%');
  mapDoc.documentElement.style.setProperty('--ph-map-status-fill', 1 - selectionZoom);
  mapDoc.documentElement.style.setProperty('--ph-map-extras', 1 - ramp(selectionZoom, .08, .83));
  mapDoc.documentElement.style.setProperty('--ph-blue-pins', reduced ? Number(time >= 17.0) : ramp(time, 17.0, 17.23));

  const pharmacy = map('details');

  const expansion = reduced ? Number(time >= 21.67) : ramp(time, 21.67, 22.60);
  frames.details.contentDocument.querySelector('iframe').contentWindow.seekPharmacySheet(expansion);

  const favorite = time >= 20.96 && time < 40.33;
  const heart = pharmacy.querySelector('.ph-primary-pin .ph-pin-heart');
  if (favorite !== favoriteShown) {
    const button = pharmacy.querySelector('[aria-label="Favorite pharmacy"]');
    if ((button.getAttribute('aria-pressed') === 'true') !== favorite) button.click();
    favoriteShown = favorite;
  }
  const heartReveal = reduced ? 1 : ramp(time, 20.96, 21.21);
  heart.style.opacity = String(heartReveal);
  heart.style.scale = String(.8 + .2 * heartReveal);
  const mapHeart = mapDoc.querySelector('.ph-primary-pin-map .ph-pin-heart');
  mapHeart.hidden = !favorite;
  mapHeart.style.opacity = String(heartReveal);
  mapHeart.style.scale = heart.style.scale;

  const sheet = pharmacy.querySelector('.ph-stock-sheet');
  const sheetOpen = selectionZoom;
  sheet.style.setProperty('--ph-sheet-offset', (340 * (1 - sheetOpen)) + 'px');
  sheet.style.setProperty('--ph-motion-dim', .38 * expansion * sheetOpen);
  const ratingProgress = reduced ? Number(time >= 37.25 && time < 38.39)
    : ramp(time, 37.25, 37.78) * (1 - ramp(time, 38.39, 38.93));
  frames.collected.contentWindow.seekOrderRating(time >= 38.12 ? 5 : 0, ratingProgress);

  const orderStages = ['placed', 'preparing', 'transit', 'ready'];
  orderStages.forEach((name, stage) => {
    const segments = [...doc(name).querySelectorAll('[data-name="Statuses"] > div')].filter(el => el.className.includes('h-[2px]'));
    const arrival = scenes.find(([id]) => id === orderStages[stage + 1])?.[2];
    segments.forEach((segment, position) => {
      segment.classList.add('ph-motion-segment');
      const fill = position < stage ? 1 : position === stage && arrival ? ramp(time, arrival - .54, arrival) : 0;
      segment.style.setProperty('--segment-fill', reduced ? +Boolean(fill >= 1) : fill);
    });
  });
  const { header, previous, code, following, offset } = readyTransition;
  const statusMix = reduced ? 1 : ramp(time, 30.95, 31.29);
  const codeMix = reduced ? 1 : ramp(time, 31.15, 31.74);
  const revealEdge = offset * (1 - codeMix);
  header.style.opacity = statusMix;
  header.firstElementChild.style.opacity = reduced ? 1 : ramp(time, 31.10, 31.31);
  previous.style.opacity = reduced ? 0 : 1 - ramp(time, 30.95, 31.10);
  code.style.opacity = reduced ? 1 : ramp(time, 31.18, 31.48);
  code.style.clipPath = 'inset(0 0 ' + revealEdge + 'px round 12px)';
  code.style.visibility = codeMix === 0 ? 'hidden' : 'visible';
  for (const card of following) card.style.transform = 'translateY(' + (-offset * (1 - codeMix)) + 'px)';

  const checkout = doc('checkout').querySelector('.ph-cart-scroll');
  setScroll(checkout, maxScroll(checkout));

  const pay = doc('checkout').querySelector('[aria-label="Pay for the order"]');
  const payment = time >= 26.02 ? 'paid' : time >= 25.61 ? 'pending' : 'idle';
  if (pay.dataset.payment !== payment) frames.checkout.contentWindow.showPharmacyPayment(payment);
  frames.pickup.contentWindow.seekPickupScan(Math.max(0, (time - 33.35) * 1000));

  pressedTarget?.removeAttribute('data-demo-press');
  pressedTarget?.style.removeProperty('--press-depth');
  pressedTarget = null;
  tap.hidden = true;
  const action = tapActions.find(([at, name]) => name === active && time >= at - .10 && time < at + .38);
  if (action) {
    const [at, name, selector] = action;
    const element = (isMap(name) ? map(name) : doc(name)).querySelector(selector);
    if (element) {
      const depth = ramp(time, at, at + .10) - ramp(time, at + .22, at + .38);
      element.setAttribute('data-demo-press', '');
      element.style.setProperty('--press-depth', depth);
      pressedTarget = element;
      const rect = element.getBoundingClientRect();
      const scale = name === 'home' ? 375 / 414 : isMap(name) ? 1.674 : 1;
      const progress = 1 - (1 - clip((time - at + .10) / .38)) ** 3;
      tap.hidden = reduced || element.hasAttribute('data-pickup-preview');
      tap.style.transform = 'translate(' + (rect.x + rect.width / 2) * scale + 'px,' + (rect.y + rect.height / 2) * scale + 'px) translate(-50%, -50%) scale(' + (.58 + progress * .62) + ')';
      tap.style.opacity = String((1 - ramp(time, at + .03, at + .28)) * ramp(time, at - .10, at - .035));
    }
  }
}

window.pharmacyReady = (async () => {
  sessionStorage.removeItem('pharmacy-motion-favorite');
  await Promise.all(scenes.map(loadScene));
  const home = doc('home');
  const feed = home.querySelector('.ph-feed');
  await Promise.all([...feed.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
  const feedTop = feed.getBoundingClientRect().top;
  const search = home.querySelector('.entry-search-dock');
  const searchStyle = home.defaultView.getComputedStyle(search);
  homeSearch = { element: search, initial: search.getBoundingClientRect().top - feedTop, pinned: parseFloat(searchStyle.top) };
  const placeholder = home.createElement('div');
  placeholder.style.height = search.offsetHeight + 'px';
  placeholder.style.marginBottom = searchStyle.marginBottom;
  search.replaceWith(placeholder);
  search.classList.add('ph-demo-search');
  feed.after(search);
  homeShelfOffsets = ['[data-shelf] [data-add="0"]', '[data-shelf] [data-add="2"]', '#popular [data-add="1"]']
    .map(selector => home.querySelector(selector).getBoundingClientRect().top - feedTop - 530);
  map('map').defaultView.useDetailPinArt(map('details'));
  const ready = doc('ready');
  const header = ready.querySelector('[data-node-id="9:24111"]');
  const previous = ready.importNode(doc('transit').querySelector('[data-name="Status"] > [data-name="Content"]'), true);
  previous.setAttribute('aria-hidden', 'true');
  previous.classList.add('ph-previous-order-status');
  header.after(previous);
  const code = ready.querySelector('.ph-pickup-reveal');
  const siblings = [...code.parentElement.children];
  const following = siblings.slice(siblings.indexOf(code) + 1);
  readyTransition = { header, previous, code, following, offset: following[0].offsetTop - code.offsetTop };
  draw(0);
  await new Promise(resolve => requestAnimationFrame(resolve));
  if (!new URLSearchParams(location.search).has('capture')) {
    let start;
    function play(now) {
      start ??= now;
      draw(((now - start) / 1000) % 41.6);
      requestAnimationFrame(play);
    }
    requestAnimationFrame(play);
  }
})();
window.seekPharmacy = draw;
