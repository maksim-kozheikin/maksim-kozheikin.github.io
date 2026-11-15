const screen = document.body.dataset.screen;
const params = new URLSearchParams(location.search);
const savedPharmacy = sessionStorage.getItem('pharmacy-pickup-selected') === 'true';
const cartCount = document.querySelector('.ph-cart-link');
if (cartCount) {
  const buttons = [...document.querySelectorAll('[data-add]')];
  const selected = new Set(params.get('state') === 'filled' ? buttons.map(button => button.dataset.add) : params.has('motion') ? [] : JSON.parse(sessionStorage.getItem('pharmacy-cart-selection') || '[]'));
  if (savedPharmacy) cartCount.href = 'selected.html';
  const prices = [539, 1375, 229];
  const dock = cartCount.closest('.ph-cart-dock');
  const updateCart = () => {
    dock.hidden = !selected.size;
    dock.closest('.ph-home').toggleAttribute('data-cart-filled', !!selected.size);
    cartCount.querySelector('[data-count]').textContent = selected.size + (selected.size === 1 ? ' product' : ' products');
    const total = [...selected].reduce((sum, id) => sum + prices[id], 0);
    cartCount.querySelector('[data-total]').textContent = 'from ' + total.toLocaleString('ru-RU') + ' ₽';
    buttons.forEach(button => {
      const added = selected.has(button.dataset.add);
      button.setAttribute('aria-pressed', added);
      (button.querySelector('p') || button).textContent = added ? 'Added' : 'Add to cart';
    });
  };
  buttons.forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.add;
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    if (!params.has('motion')) sessionStorage.setItem('pharmacy-cart-selection', JSON.stringify([...selected]));
    updateCart();
  }));
  for (const heart of document.querySelectorAll('.ph-feed :is([data-name="Glyph 28 / Heart"], [data-name="Favorite 24px"]) img')) {
    heart.src = 'media/169338-imgFavorite24Px.svg';
  }
  updateCart();
}

const picker = document.querySelector('.ph-picker iframe');
if (picker) {
  const step = params.get('step');
  const back = params.get('return') === 'selected' ? 'selected.html' : 'cart.html';
  const mapStep = step => '?step=' + step + (back === 'selected.html' ? '&return=selected' : '');
  const defaultZoom = 1.48;
  const frame = ['details', 'stock'].includes(step) ? '117364' : '117715';
  picker.src = '../pharmacy-storyboard/' + frame + '.html';
  picker.addEventListener('load', () => {
    const doc = picker.contentDocument;
    if (params.has('sheet-preview')) {
      document.documentElement.classList.add('ph-sheet-preview');
      doc.documentElement.classList.add('ph-sheet-preview');
    }
    const pin = [...doc.querySelectorAll('[data-name="Map Pin Detailed Analyzes Pharmacy"]')]
      .find(node => [...node.querySelectorAll('p')].some(p => p.textContent.trim() === '3 of 4'));
    const favoriteKey = params.has('motion') ? 'pharmacy-motion-favorite' : 'pharmacy-prechistenka-favorite';
    let saved = params.has('favorite') || sessionStorage.getItem(favoriteKey) === 'true';
    const on = new URL('media/favorite-red.svg', location.href).href;
    const heart = doc.createElement('img');
    heart.className = 'ph-pin-heart';
    heart.src = new URL('../pharmacy-storyboard/media/117715-imgHeart1.svg', location.href).href;
    heart.alt = '';
    heart.hidden = !saved;
    const badge = pin?.querySelector('[data-name="content"]');
    badge?.classList.add('ph-pin-badge');
    pin?.classList.add('ph-primary-pin');
    if (pin && frame === '117715') {
      pin.classList.add('ph-primary-pin-map');
      pin.style.zIndex = '1';
    } else {
      pin?.classList.add('ph-primary-pin-detail');
    }
    badge?.querySelector('[data-name="в наличии"]')?.classList.add('ph-pin-count');
    pin?.append(heart);
    const activate = (element, name, callback) => {
      if (!element) return;
      element.setAttribute('role', 'button');
      element.setAttribute('aria-label', name);
      element.tabIndex = 0;
      element.addEventListener('click', callback);
      element.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); callback(); }
      });
    };
    const mapArt = doc.querySelector('[data-name="map"], [data-name="map 1"]');
    mapArt.classList.add('ph-map-zoom');
    mapArt.querySelector('img').src = new URL('../pharmacy-storyboard/media/pharmacy-city.svg', location.href).href;
    if (frame === '117715') {
      const detailArt = doc.createElement('div');
      detailArt.className = 'ph-primary-pin ph-primary-pin-detail ph-map-pin-art';
      detailArt.setAttribute('aria-hidden', 'true');
      const useDetailArt = source => {
        if (pin.hasAttribute('data-detail-art')) return;
        const selected = source.querySelector('.ph-primary-pin-detail');
        for (const child of selected.children) {
          if (!child.matches('.ph-pin-heart')) detailArt.append(doc.importNode(child, true));
        }
        pin.append(detailArt);
        pin.setAttribute('data-detail-art', '');
      };
      const left = doc.querySelector('[data-name="Top navigation"] [data-name="_Left"]');
      const backLink = doc.createElement('a');
      backLink.href = new URL(back, location.href).href;
      backLink.target = '_parent';
      backLink.className = 'ph-map-back';
      backLink.setAttribute('aria-label', 'Back to cart');
      const arrow = doc.createElement('img');
      arrow.src = new URL('media/171086-imgNavbarBack24Px.svg', location.href).href;
      arrow.alt = '';
      backLink.append(arrow);
      left.replaceChildren(backLink);
      const prompt = [...doc.querySelectorAll('p')].find(node => node.textContent.trim() === 'Select a clinic to continue');
      if (prompt) prompt.textContent = 'Select a pharmacy to continue';
      const plus = doc.querySelector('[data-name="Icons/plus"]')?.parentElement;
      const minus = doc.querySelector('[data-name="Icons/minus"]')?.parentElement;
      const origin = { x: 112, y: 136.08 };
      const markers = [...doc.querySelectorAll('[data-name^="Map Pin"][style*="position:absolute"], [data-name^="Map Pin"][style*="position: absolute"]')]
        .filter(marker => marker !== pin)
        .map(marker => {
          const rect = marker.getBoundingClientRect();
          const map = mapArt.getBoundingClientRect();
          return { marker, x: rect.left - map.left + rect.width / 2 - origin.x, y: rect.bottom - map.top - origin.y };
        });
      let zoom = 1;
      const setZoom = value => {
        zoom = Math.max(1, Math.min(1.65, value));
        mapArt.style.setProperty('--map-zoom', zoom);
        for (const { marker, x, y } of markers) {
          marker.classList.add('ph-zoom-marker');
          marker.style.transform = 'translate(' + x * (zoom - 1) + 'px, ' + y * (zoom - 1) + 'px)';
        }
      };
      activate(plus, 'Increase map zoom', () => setZoom(zoom + .15));
      activate(minus, 'Decrease map zoom', () => setZoom(zoom - .15));
      const detailUrl = () => mapStep('details') + '&zoom=1.65';
      let incoming;
      let incomingReady;
      const reduced = doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!params.has('motion') && !reduced) {
        incoming = document.createElement('iframe');
        incoming.className = 'ph-preview-incoming';
        incoming.title = 'Pharmacy details preview';
        incoming.setAttribute('aria-hidden', 'true');
        incoming.tabIndex = -1;
        incoming.src = detailUrl() + '&sheet-preview';
        incomingReady = new Promise(resolve => incoming.addEventListener('load', resolve, { once: true }));
        picker.after(incoming);
      }
      activate(pin, 'Open pharmacy details', async () => {
        if (pin.hasAttribute('data-zooming')) return;
        pin.setAttribute('data-zooming', '');
        if (!incoming) { location.replace(detailUrl()); return; }
        await incomingReady;
        const panel = incoming.contentDocument.querySelector('iframe').contentDocument;
        const sheet = panel.querySelector('.ph-stock-sheet');
        await panel.fonts.ready;
        useDetailArt(panel);
        incoming.style.visibility = 'visible';
        setZoom(1.65);
        pin.style.setProperty('--ph-pin-magnify', 1.5837);
        pin.style.setProperty('--ph-pin-multiplier', 1 / 1.5837);
        doc.documentElement.style.setProperty('--ph-nav-hide', '100%');
        doc.documentElement.style.setProperty('--ph-map-status-fill', 0);
        doc.documentElement.style.setProperty('--ph-map-extras', 0);
        await sheet.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], {
          duration: 850, easing: 'cubic-bezier(.32, .72, 0, 1)', fill: 'both'
        }).finished;
        location.replace(detailUrl());
      });
      if (params.has('motion')) {
        doc.documentElement.classList.add('ph-map-capture');
        doc.defaultView.seekMapZoom = setZoom;
        doc.defaultView.useDetailPinArt = useDetailArt;
      }
      if (!params.has('motion')) {
        mapArt.querySelector('img').decode().catch(() => {}).then(() => {
          const view = doc.defaultView;
          view.requestAnimationFrame(() => view.requestAnimationFrame(() => {
            setZoom(defaultZoom);
            if (view.matchMedia('(prefers-reduced-motion: reduce)').matches) doc.documentElement.style.setProperty('--ph-blue-pins', 1);
            else view.setTimeout(() => doc.documentElement.style.setProperty('--ph-blue-pins', 1), 850);
          }));
        });
      }
    }
    if (frame === '117364') {
      mapArt.querySelector("img").style.transition = "none";

      const selectedZoom = Number(params.get('zoom')) || 1.65;
      mapArt.style.setProperty('--map-zoom', Math.max(1, Math.min(1.65, selectedZoom)));
      const sheetContent = doc.querySelector('[data-name="ContainerBottomSheet"] > [data-name="Content"]');
      const sheet = sheetContent.parentElement;
      const footer = sheetContent.querySelector('[data-name="BottomPanel Choice"]');
      const scrim = doc.createElement('div');
      scrim.className = 'ph-sheet-scrim';
      sheet.prepend(scrim);
      const content = doc.createElement('div');
      content.className = 'ph-sheet-scroll';
      content.tabIndex = 0;
      content.setAttribute('aria-label', 'Pharmacy details');
      for (const node of [...sheetContent.children]) if (node !== footer) content.append(node);
      sheetContent.prepend(content);
      sheetContent.classList.add('ph-sheet-content');
      sheet.classList.add('ph-stock-sheet');
      footer.classList.add('ph-sheet-footer');
      const button = footer.querySelector('[data-name="Cart button"]').lastElementChild;
      activate(button, 'Select pharmacy', () => {
        if (!params.has('motion')) sessionStorage.setItem('pharmacy-pickup-selected', 'true');
        location.replace('selected.html?scroll=end');
      });
      const dismiss = href => {
        if (sheet.hasAttribute('data-closing')) return;
        sheet.setAttribute('data-closing', '');
        setTimeout(() => { location.replace(href); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300);
      };
      const closeSheet = () => dismiss(mapStep('map'));
      activate(sheet.querySelector('[data-name="Switcher/close-banner"]'), 'Close pharmacy details', closeSheet);
      scrim.addEventListener('click', closeSheet);
      let expansion = step === 'stock' ? 1 : 0;
      const expand = value => {
        expansion = Math.min(1, Math.max(0, value));
        const rail = sheetContent.querySelector('.ph-sheet-chips');
        const gap = parseFloat(doc.defaultView.getComputedStyle(sheetContent).rowGap) || 0;
        const contentStyle = doc.defaultView.getComputedStyle(content);
        const itemsHeight = [...content.children].reduce((height, item) => height + item.offsetHeight, 0)
          + (content.children.length - 1) * (parseFloat(contentStyle.rowGap) || 0)
          + (parseFloat(contentStyle.paddingBottom) || 0);
        const fullHeight = itemsHeight + footer.offsetHeight + (rail?.offsetHeight || 0) + gap * 2;
        const available = sheet.clientHeight - sheet.firstElementChild.nextElementSibling.offsetHeight;
        const collapsedHeight = Math.min(available, Math.max(155, (rail?.offsetHeight || 0) + footer.offsetHeight + gap * 2 + 40));
        const height = collapsedHeight + (Math.min(available, Math.max(collapsedHeight, fullHeight)) - collapsedHeight) * expansion;
        sheet.style.setProperty('--ph-expansion', expansion);
        sheetContent.style.setProperty('--ph-sheet-height', height + 'px');
        footer.toggleAttribute('data-scroll-end', expansion >= 1);
      };
      expand(expansion);
      const grabber = sheet.querySelector('[data-name="Resize Indicator/Light"]');
      activate(grabber, 'Expand pharmacy details', () => expand(expansion > .5 ? 0 : 1));
      grabber.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        const initialY = event.clientY;
        const initialExpansion = expansion;
        let dragged = false;
        const move = next => {
          dragged ||= Math.abs(initialY - next.clientY) > 4;
          if (dragged) expand(initialExpansion + (initialY - next.clientY) / 77);
        };
        grabber.setPointerCapture(event.pointerId);
        grabber.addEventListener('pointermove', move);
        grabber.addEventListener('lostpointercapture', () => {
          grabber.removeEventListener('pointermove', move);
          if (dragged) {
            expand(expansion > .35 ? 1 : 0);
            grabber.addEventListener('click', click => click.stopImmediatePropagation(), { once: true, capture: true });
          }
        }, { once: true });
      });
      content.addEventListener('wheel', event => {
        if (event.deltaY > 0 && !event.shiftKey && expansion < 1 && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          event.preventDefault();
          expand(expansion + event.deltaY / 180);
        }
      }, { passive: false });
      content.addEventListener('scroll', () => {
        if (!params.has('motion') && content.scrollTop > 12 && expansion < 1) expand(1);
      }, { passive: true });
      if (params.has('motion')) doc.defaultView.seekPharmacySheet = expand;
      const rail = doc.querySelector('[data-name="ContainerChips"]');
      if (rail) {
        const asset = file => new URL('media/2712-' + file + '.svg', location.href).href;
        const rows = [
          [['30', 'imgIconsPill', 'bonus'], ['Ready in 3 mins', 'imgIconsLightning', 'medium'], ['2.4 km', 'imgIconsLocation', 'regular']],
          [['+7 (496) 356-34-34', 'imgIconsPhone', 'regular'], ['Park Kultury', 'imgIconsMetro', 'regular']],
          [['Mon–Fri: 08:00–21:00 • Sat–Sun: 09:00–19:00', 'imgIconsTime', 'details']]
        ];
        const icon = file => '<img alt="" src="' + asset(file) + '">';
        rail.innerHTML = rows.map(row => '<div class="ph-chip-row">' + row.map(([label, image, kind]) => {
          const text = '<span class="ph-chip-label">' + label + '</span>';
          const content = kind === 'bonus' ? text + icon(image) : icon(image) + text;
          const dots = image === 'imgIconsMetro' ? '<span class="ph-metro-dots" aria-hidden="true"></span>' : '';
          const arrow = kind === 'details' ? icon('img16PxArrowDropdown32SDefault') : '';
          return '<span class="ph-map-chip ' + kind + '">' + content + dots + arrow + '</span>';
        }).join('') + '</div>').join('');
        rail.classList.add('ph-sheet-chips');
        rail.setAttribute('aria-label', 'Pharmacy information');
        content.before(rail);

      }
      expand(expansion);
      const updateSheet = () => footer.toggleAttribute('data-scroll-end', expansion >= 1);
      content.addEventListener('scroll', updateSheet, { passive: true });
      const sheetResize = new ResizeObserver(() => { expand(expansion); updateSheet(); });
      sheetResize.observe(content);
      sheetResize.observe(content.firstElementChild);
      const favorite = button?.previousElementSibling;
      if (favorite && pin) {
        const symbol = favorite.querySelector('img');
        const off = symbol.src;
        const update = () => {
          favorite.setAttribute('aria-pressed', saved);
          symbol.src = saved ? on : off;
          heart.hidden = !saved;
        };
        activate(favorite, 'Favorite pharmacy', () => {
          saved = !saved;
          sessionStorage.setItem(favoriteKey, saved);
          update();
          if (saved && !params.has('motion') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            heart.animate([{ scale: .8, opacity: 0 }, { scale: 1.12, opacity: 1, offset: .75 }, { scale: 1, opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.23, 1, .32, 1)' });
          }
        });
        update();
      }
    }
    doc.fonts.ready.then(() => {
      const ctx = doc.createElement('canvas').getContext('2d');
      for (const label of doc.querySelectorAll('.ph-chip-label, .ph-pin-count p, .ph-pin-badge [data-name="цена"] p')) {
        const container = label.closest('.ph-map-chip, .ph-pin-count, .ph-pin-badge');
        const style = doc.defaultView.getComputedStyle(label);
        ctx.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
        const sample = ctx.measureText(label.textContent.trim());
        const baselineMarker = doc.createElement('span');
        baselineMarker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        label.style.translate = 'none';
        label.append(baselineMarker);
        const baseline = baselineMarker.getBoundingClientRect().top;
        baselineMarker.remove();
        label.style.removeProperty('translate');
        const box = container.getBoundingClientRect();
        const glyphCenter = baseline + (sample.actualBoundingBoxDescent - sample.actualBoundingBoxAscent) / 2;
        label.style.setProperty('--optical-center', (box.top + box.height / 2 - glyphCenter) + 'px');
      }
      doc.documentElement.dataset.chipAlignment = 'ready';
    });
    [...doc.querySelectorAll('p, span')].forEach(node => {
      const label = node.textContent.trim();
      const price = /^(?:from )?[\d\s]+ ₽$/.test(label);
      if (node.children.length === 0 && (label === '3 of 4' || label === '3 из 4')) node.textContent = '3 of 3';
      if (frame === '117364' && node.children.length === 0 && node.textContent.trim() === '3 of 3' && node.closest('[data-name="Order list"]')) node.classList.add('ph-stock-complete');
      if (label === '22/39 Zubovsky Blvd (entrance from Prechistenka St)') node.textContent = '22/39 Zubovsky Boulevard';
      if (node.children.length === 0 && (label === '3 500 ₽' || label === 'from 3 500 ₽')) node.textContent = '2 143 ₽';
      if (frame === '117364' && node.children.length === 0 && price && node.closest('[data-name="item"]')) node.textContent = '';
    });
    if (frame === '117364') {
      mapArt.querySelector("img").style.transition = "none";

      const rows = [...doc.querySelectorAll('[data-name="item"]')].filter(row => row.querySelector('img'));
      const products = [['Normotim lozenges','539 ₽'],['Heptral 400 mg','1 375 ₽'],['Rancofor Rino nasal spray','229 ₽']];
      rows.forEach((row, i) => {
        if (i >= products.length) { row.hidden = true; return; }
        const [title, price] = products[i];
        const img = row.querySelector('img');
        img.src = new URL('media/169338-imgImg' + (i || '') + '.png', location.href).href;
        row.querySelectorAll('img[src*="imgImg"]').forEach(other => { if (other !== img) other.hidden = true; });
        img.style.cssText = 'width:100%;height:100%;object-fit:contain';
        img.closest('[data-name="img"]')?.classList.add('ph-sheet-product-photo');
        const paragraphs = [...row.querySelectorAll('p')];
        if (paragraphs[0]) paragraphs[0].textContent = title;
        if (paragraphs[1]) paragraphs[1].textContent = price;
        if (paragraphs[2]) { paragraphs[2].textContent = '1 pc.'; paragraphs[2].style.color = '#717171'; }
        const bonus = row.querySelector('[data-name="bonus"]');
        const bonusLabel = bonus?.querySelector('p');
        if (bonusLabel) {
          bonus.classList.add('ph-map-chip', 'bonus', 'ph-product-bonus');
          bonusLabel.classList.add('ph-chip-label');
          bonusLabel.textContent = ['5', '13', '2'][i];
        }
      });
    }
  });
}

const pay = document.querySelector('[aria-label="Pay for the order"]');
function showPharmacyPayment(state) {
  pay.dataset.payment = state;
  pay.querySelector('[data-pay-label]').textContent = { idle: 'Pay', pending: 'Paying…', paid: 'Paid' }[state];
  pay.setAttribute('aria-busy', String(state === 'pending'));
}
if (pay) {
  if (params.has('motion')) window.showPharmacyPayment = showPharmacyPayment;
  pay.addEventListener('click', event => {
    event.preventDefault();
    if (pay.dataset.payment && pay.dataset.payment !== 'idle') return;
    showPharmacyPayment('pending');
    setTimeout(() => showPharmacyPayment('paid'), 700);
    window.setTimeout(() => {
      sessionStorage.removeItem('pharmacy-cart-selection');
      sessionStorage.removeItem('pharmacy-pickup-selected');
      location.assign(pay.href);
    }, 1400);
  });
}

const pickupTrigger = document.querySelector('[data-pickup-preview]');
if (pickupTrigger) {
  const sheet = document.querySelector('.ph-pickup-sheet');
  pickupTrigger.addEventListener('click', event => {
    event.preventDefault();
    sheet.showModal();
  });
  if (params.has('pickup')) sheet.showModal();
}

const rating = document.querySelector('.ph-rating-options');
if (rating) {
  const dialog = rating.closest('dialog');
  const trigger = document.querySelector('.ph-order-rating');
  const valueLabel = trigger.querySelector('.ph-rating-value');
  const options = [...rating.querySelectorAll('button')];
  const render = value => {
    const hearts = [...valueLabel.querySelectorAll('.ph-rating-static img')];
    hearts.forEach((heart, index) => heart.toggleAttribute('data-filled', index < value));
    trigger.setAttribute('aria-label', value ? 'Rate your order, ' + value + ' out of 5' : 'Rate your order');
    for (const option of options) {
      const score = Number(option.dataset.rating);
      option.toggleAttribute('data-filled', score <= value);
      option.setAttribute('aria-pressed', String(score === value));
    }
  };
  render(params.has('motion') ? 0 : Number(sessionStorage.getItem('pharmacy-order-rating')));
  trigger.addEventListener('click', () => {
    dialog.removeAttribute('data-closing');
    dialog.showModal();
  });
  if (params.has('motion')) window.seekOrderRating = (value, progress) => {
    render(value);
    if (progress > 0 && !dialog.open) dialog.showModal();
    if (progress === 0 && dialog.open) dialog.close();
    dialog.style.animation = 'none';
    dialog.style.transform = 'translateY(' + ((1 - progress) * 100) + '%)';
    dialog.style.setProperty('--rating-dim', .28 * progress);
  };
  const closeRating = () => {
    if (dialog.hasAttribute('data-closing')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dialog.close();
      return;
    }
    dialog.setAttribute('data-closing', '');
    dialog.addEventListener('animationend', () => dialog.close(), { once: true });
  };
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeRating();
  });
  dialog.querySelector('form')?.addEventListener('submit', event => {
    event.preventDefault();
    closeRating();
  });
  rating.addEventListener('click', event => {
    const option = event.target.closest('[data-rating]');
    if (!option) return;
    const value = Number(option.dataset.rating);
    sessionStorage.setItem('pharmacy-order-rating', value);
    render(value);
    closeRating();
  });
}

const scanForm = document.querySelector('.ph-scan-form');
if (scanForm) {
  const beams = [...document.querySelectorAll('.ph-scan-beam')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dialog = scanForm.closest('dialog');
  const stage = window.frameElement?.closest('.phone') || dialog;
  const front = 'perspective(700px) rotateY(0deg) translateX(0)';
  const towardCashier = 'perspective(700px) rotateY(-28deg) translateX(8px)';
  const scanDuration = 2480;
  function scanAnimations() {
    const animations = [];
    if (!reduced) {
      animations.push(stage.animate([
        { transform: front, offset: 0, easing: 'cubic-bezier(.23, 1, .32, 1)' },
        { transform: towardCashier, offset: 520 / scanDuration },
        { transform: towardCashier, offset: 1970 / scanDuration, easing: 'cubic-bezier(.23, 1, .32, 1)' },
        { transform: front, offset: 1 }
      ], { duration: scanDuration, fill: 'both' }));
    }
    const travel = beams[0].parentElement.offsetHeight - beams[0].offsetHeight;
    const paths = [[0, 1], [1, 0], [.48, .92]];
    beams.forEach((beam, index) => {
      const [start, end] = reduced ? [.4 + index * .1, .4 + index * .1] : paths[index];
      animations.push(beam.animate([
        { transform: 'translateY(' + start * travel + 'px)', opacity: 0 },
        { opacity: 1, offset: .16 },
        { opacity: 1, offset: .76 },
        { transform: 'translateY(' + end * travel + 'px)', opacity: 0 }
      ], { duration: 1150, delay: 550 + index * 120, easing: 'linear', fill: 'both' }));
    });
    return animations;
  }

  scanForm.addEventListener('submit', async event => {
    event.preventDefault();
    dialog.setAttribute('data-scanning', '');
    dialog.querySelectorAll('button').forEach(button => { button.disabled = true; });
    const animations = scanAnimations();
    await animations.at(-1).finished;
    await Promise.all(animations.map(animation => animation.finished));
    location.assign(scanForm.action);
  });

  dialog.addEventListener('cancel', event => {
    if (dialog.hasAttribute('data-scanning')) event.preventDefault();
  });
  if (params.has('motion')) {
    scanForm.style.visibility = 'hidden';
    const animations = scanAnimations();
    animations.forEach(animation => animation.pause());
    window.seekPickupScan = time => {
      animations.forEach(animation => { animation.currentTime = time; });
    };
    window.seekPickupScan(0);
  }
}

const scroller = document.querySelector('.ph-feed, .ph-cart-scroll, .ph-order-scroll');
if (scroller) {
  const footer = document.querySelector('.ph-tabbar, .ph-cart-footer');
  const home = document.querySelector('.ph-home');
  const dock = home?.querySelector('.entry-search-dock');
  const updateScroll = () => {
    const remaining = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
    footer?.toggleAttribute('data-scroll-end', remaining <= 2);
    home?.toggleAttribute('data-at-end', remaining <= 2);
    if (dock) {
      home.toggleAttribute('data-scrolled', scroller.scrollTop > 1);
      if (dock.classList.contains('ph-demo-search')) {
        home.toggleAttribute('data-search-pinned', dock.hasAttribute('data-pinned'));
        return;
      }
      const stickyTop = parseFloat(getComputedStyle(dock).top);
      home.toggleAttribute('data-search-pinned', dock.getBoundingClientRect().top <= scroller.getBoundingClientRect().top + stickyTop + .25);
    }
  };
  scroller.addEventListener('scroll', updateScroll, { passive: true });
  if (home && params.has('motion')) window.syncPharmacyHomeScroll = updateScroll;
  addEventListener('resize', updateScroll);
  addEventListener('load', () => {
    if (params.get('scroll') === 'end') scroller.scrollTop = scroller.scrollHeight;
    else if (params.get('scroll') === 'popular') scroller.scrollTop = document.querySelector('#popular').offsetTop - 130;
    else if (params.get('scroll') === 'featured' && home) scroller.scrollTop = home.querySelector('[data-shelf]').offsetTop - 145;
    updateScroll();
  }, { once: true });
}
