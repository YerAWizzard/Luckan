/**
 * Layoutkontrollerna för qa:shots (Visual QA). En enda funktion, measureLayout, körs i sidan och ger mått och fel; settle
 * och measureSettled väntar in animationer och text som växer innan måtten tas. Lägg nya kontroller här, inte i engångsskript.
 *
 * Kontrollerna (felrubrik före |): hscroll, utanför-skärmen, utanför-förälder (barn utanför närmaste ram), klippt (text
 * som skärs av overflow), brutet-ord (ord som bryts mitt i), knapptext-radbruten (korta knapptexter på flera rader),
 * brutet namn, överlapp (knappar och text som ligger över varandra), nära-ram / för liten padding (text och knappar mot
 * stegets, voucherns eller popupens ram), förvrängd-bild, trasig-bild samt bild och kort (bredd, glipa, ram, hörn).
 * Avsiktliga undantag (stegprickar, platsmarkörer, livlinor, gåvor, svarsrutor) listas i EXEMPT nedan, inte per lucka.
 */

/** Körs i webbläsaren (page.evaluate): måste vara självständig. */
export function measureLayout() {
  const px = (n) => Math.round(n * 10) / 10;
  const R = Math.round;
  /** Komponenter där flera rader, klippning eller läge utanför rutan är avsikten. */
  const EXEMPT = /explore-pin|ah-lifeline|bins-box|ah-gift|ds-choice|ah-option|adventure__nav|find-scene|hw-card__hat/;
  const sheet = document.querySelector('.sheet') ?? document.documentElement;
  const root = document.querySelector('.adventure') ?? sheet;
  const box = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return undefined;
    const r = el.getBoundingClientRect();
    const c = getComputedStyle(el);
    const same = (l) => (new Set(l).size === 1 ? l[0] : l.join('/'));
    const sides = ['Top', 'Right', 'Bottom', 'Left'];
    const border = same(sides.map((s) => `${c[`border${s}Width`]} ${c[`border${s}Color`]}`));
    const radius = same(['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map((s) => c[`border${s}Radius`]));
    return `x ${px(r.left)} y ${px(r.top)} ${px(r.width)}×${px(r.height)}, ram ${border}, hörn ${radius}, padding ${c.padding}`;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const c = getComputedStyle(el);
    if (!(r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.opacity !== '0')) return false;
    // Ett barn i ett helt genomskinligt omslag (t.ex. figur som ännu inte klivit fram) syns inte heller.
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).opacity === '0') return false;
    return true;
  };
  const name = (el) => (el.getAttribute('aria-label') || el.textContent || el.className || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
  const skip = (el) => el.closest('[aria-hidden="true"], .test-tools, .sr-only, .visually-hidden') || el.closest('svg');
  const boxed = (el) => {
    const c = getComputedStyle(el);
    return (parseFloat(c.borderLeftWidth) > 0 && c.borderLeftStyle !== 'none') || (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent');
  };
  const issues = [];

  if (sheet.scrollWidth > sheet.clientWidth + 1) issues.push(`horisontell scroll: ${sheet.scrollWidth} > ${sheet.clientWidth}`);

  // Knappar: utanför skärmen och för små klickytor på mobil.
  // Avstängda knappar (löst pussel, besökta platser) går inte att trycka på: ingen klickyta att mäta.
  const controls = [...document.querySelectorAll('.sheet button, .sheet a[href]')].filter((el) => visible(el) && !el.disabled && !/^(Autofyll|Slutför|Nollställ)/.test(el.textContent.trim()));
  for (const el of controls) {
    const r = el.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1) issues.push(`utanför skärmen: ${name(el)}`);
    // Texten är bredare än sin egen ruta (t.ex. ett långt ord i ett runt pyntepillret) och går ut ur kanten.
    if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX === 'visible' && el.textContent.trim()) issues.push(`text större än rutan: ${name(el)}`);
    // Länkar mitt i löpande text (t.ex. en adress i en beskrivning) är undantagna: de ska inte bli 44 px höga.
    const inline = el.matches('a') && getComputedStyle(el).display === 'inline' && el.parentElement?.textContent.trim() !== el.textContent.trim();
    // Stegprickorna är avsiktligt smalare (26 px) när luckan har över 20 steg, så att raderna blir få (adventure.css).
    const manySteps = el.parentElement?.matches('.adventure__nav') && el.parentElement.children.length > 20 && r.width >= 24 && r.height >= 34;
    if (!inline && !manySteps && innerWidth < 768 && Math.min(r.width, r.height) < 34) issues.push(`liten klickyta ${px(r.width)}×${px(r.height)}: ${name(el)}`);
  }

  for (const el of root.querySelectorAll('*')) {
    if (el instanceof SVGElement || skip(el) || !visible(el)) continue;
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const exempt = el.closest('.adventure__nav, .explore-pin, .ah-lifeline, .bins-box, .ah-gift, .find-scene, .hw-card__hat') ?? (EXEMPT.test(el.className) ? el : null);
    const content = el.matches('button, a.btn, input, textarea, select, img, video, h1, h2, h3, h4, p, li, figcaption, label, .ds-line, .ds-message') || (el.childElementCount === 0 && el.textContent.trim());

    // Barn utanför närmaste inramade förälder (sidled och, om föräldern inte klipper, uppåt och nedåt).
    if (content && !exempt && c.position !== 'absolute' && c.position !== 'fixed') {
      let p = el.parentElement;
      while (p && p !== sheet && !boxed(p)) p = p.parentElement;
      if (p && p !== sheet) {
        const b = p.getBoundingClientRect();
        const pc = getComputedStyle(p);
        const d = { vänster: b.left - r.left, höger: r.right - b.right };
        if (pc.overflowX === 'visible') for (const [k, v] of Object.entries(d)) if (v > 2) issues.push(`utanför sin ruta (${k} ${R(v)} px): ${name(el)}`);
        if (pc.overflowY === 'visible' && r.bottom - b.bottom > 2) issues.push(`utanför sin ruta (nederkant ${R(r.bottom - b.bottom)} px): ${name(el)}`);
      }
    }
    // Text som klipps av overflow.
    if (!exempt && (c.overflow === 'hidden' || c.overflowY === 'hidden' || c.overflowX === 'hidden') && el.textContent.trim() && el.clientHeight > 4 && (el.scrollHeight > el.clientHeight + 4 || el.scrollWidth > el.clientWidth + 4) && el.matches('h1, h2, h3, h4, p, li, button, figcaption, span, label'))
      issues.push(`text klipps: ${name(el)} (${el.scrollWidth}×${el.scrollHeight} i ${el.clientWidth}×${el.clientHeight})`);
    // Ord som bryts mitt i.
    if (!exempt && el.matches('button, a, h1, h2, h3, h4, p, li, figcaption, label, span, strong, b, em, div')) {
      for (const n of el.childNodes) {
        if (n.nodeType !== 3) continue;
        for (const m of n.textContent.matchAll(/[^\s\-–—/­…]{4,}/g)) {
          const rg = document.createRange();
          rg.setStart(n, m.index);
          rg.setEnd(n, m.index + m[0].length);
          const tops = new Set([...rg.getClientRects()].filter((q) => q.width > 1).map((q) => R(q.top / 6)));
          if (tops.size > 1) issues.push(`ord bryts mitt i: "${m[0]}" i ${name(el)}`);
        }
      }
    }
    // Korta knapptexter på flera rader.
    // Luckornas knappar i kalendern (aria-label "Lucka N, …") är bildytor med siffra, inte textknappar.
    if (!exempt && el.matches('button, .btn') && !/^Lucka /.test(el.getAttribute('aria-label') ?? '') && !el.querySelector('img, br, small, div') && el.textContent.trim().length < 26) {
      const rg = document.createRange();
      rg.selectNodeContents(el);
      const lines = [...rg.getClientRects()].filter((q) => q.width > 1 && q.height > 1);
      const lh = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.3;
      const h = lines.length ? Math.max(...lines.map((q) => q.bottom)) - Math.min(...lines.map((q) => q.top)) : 0;
      if (h > lh * 1.6) issues.push(`knapptext på flera rader: ${name(el)}`);
    }
    if (el.tagName === 'IMG' && el.complete && !el.naturalWidth) issues.push(`trasig bild: ${el.getAttribute('src')}`);
    if (el.tagName === 'IMG' && el.naturalWidth && c.objectFit === 'fill' && r.width > 40) {
      const a = el.naturalWidth / el.naturalHeight;
      const b = el.clientWidth / el.clientHeight;
      if (Math.abs(a / b - 1) > 0.06) issues.push(`förvrängd bild: ${a.toFixed(2)} mot ${b.toFixed(2)}: ${el.getAttribute('src')}`);
    }
  }

  // Namn bryts aldrig över flera rader när de är ett enda ord. Raderna räknas på textens egna rektanglar, inte på
  // elementets höjd (en figurtext som sträcks till grannens höjd är ingen radbrytning).
  const textLines = (el) => {
    const rg = document.createRange();
    rg.selectNodeContents(el);
    return new Set([...rg.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top / 4))).size;
  };
  for (const el of document.querySelectorAll('.ds-dialog__speaker, .ds-conversation__cast figcaption'))
    if (visible(el) && !/\s/.test(el.textContent.trim()) && textLines(el) > 1) issues.push(`brutet namn: ${name(el)}`);

  // Knappar och text som ligger över varandra (utanför absolut, fast och sticky placerade lager).
  const items = [...root.querySelectorAll('button, a.btn, h3, h4, p, figcaption, .ds-message, .ds-dialog')].filter((e) => visible(e) && !skip(e) && !e.closest('.explore-pin, .adventure__nav, .ah-gift, .find-scene'));
  const floating = (e) => {
    for (let p = e; p && p !== root; p = p.parentElement) {
      const q = getComputedStyle(p).position;
      if (q === 'absolute' || q === 'fixed' || q === 'sticky') return true;
    }
    return false;
  };
  const lay = items.filter((e) => !floating(e));
  for (let i = 0; i < lay.length; i++)
    for (let j = i + 1; j < lay.length; j++) {
      const a = lay[i];
      const b = lay[j];
      if (a.contains(b) || b.contains(a)) continue;
      const x = a.getBoundingClientRect();
      const y = b.getBoundingClientRect();
      const w = Math.min(x.right, y.right) - Math.max(x.left, y.left);
      const h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top);
      if (w > 3 && h > 3) issues.push(`överlapp: ${name(a)} med ${name(b)} (${R(w)}×${R(h)})`);
    }

  // Knappar och text mot ramen de ligger i (steget, vouchern, popupen): minst 16 px på alla sidor.
  for (const ram of document.querySelectorAll('.adventure__step, .voucher, [role="dialog"].pv-popup, dialog[open]')) {
    const f = ram.getBoundingClientRect();
    const rc = getComputedStyle(ram);
    if (!visible(ram) || (rc.borderTopWidth === '0px' && rc.borderBottomWidth === '0px' && rc.backgroundImage === 'none')) continue;
    for (const el of ram.querySelectorAll('button, a.btn, h2, h3, p, li')) {
      if (!visible(el) || !el.textContent.trim() || getComputedStyle(el).position === 'absolute' || el.closest('[aria-hidden="true"]')) continue;
      const k = el.getBoundingClientRect();
      const c = getComputedStyle(el);
      const p = (s) => (el.matches('button, a.btn') ? 0 : parseFloat(c[`padding${s}`]));
      const e = { left: k.left + p('Left'), right: k.right - p('Right'), top: k.top + p('Top'), bottom: k.bottom - p('Bottom') };
      const sida = { vänster: e.left - f.left, höger: f.right - e.right, överkant: e.top - f.top, nederkant: f.bottom - e.bottom };
      const kort = Object.entries(sida).filter(([, v]) => v < 16);
      if (kort.length) issues.push(`${Object.values(sida).some((v) => v < 2) ? 'ligger på ramen' : 'för liten padding'}: ${name(el)} (${kort.map(([s, v]) => `${s} ${px(v)} px`).join(', ')})`);
    }
  }

  // Bild och kort är ett kort (design-system.css): samma kanter, ram och hörn, ingen glipa.
  const bild = document.querySelector('.live-stage--banner, .adv-banner');
  const kort = document.querySelector('.adventure__step.has-banner');
  if (bild && kort) {
    const [b, k] = [bild.getBoundingClientRect(), kort.getBoundingClientRect()];
    const [cb, ck] = [getComputedStyle(bild), getComputedStyle(kort)];
    if (Math.abs(b.left - k.left) > 1 || Math.abs(b.right - k.right) > 1) issues.push(`bild och kort linjerar inte: ${px(b.left)}–${px(b.right)} mot ${px(k.left)}–${px(k.right)}`);
    if (k.top - b.bottom > 1) issues.push(`glipa mellan bild och kort: ${px(k.top - b.bottom)} px`);
    if (cb.borderLeft !== ck.borderLeft || cb.borderRight !== ck.borderRight) issues.push(`bild och kort har olika ram: ${cb.borderLeft} mot ${ck.borderLeft}`);
    if (cb.borderTopLeftRadius !== ck.borderBottomLeftRadius || cb.borderTopRightRadius !== ck.borderBottomRightRadius) issues.push(`bild och kort har olika hörn: ${cb.borderTopLeftRadius} mot ${ck.borderBottomLeftRadius}`);
  }
  return { scroll: `${Math.round(sheet.scrollHeight)}/${sheet.clientHeight}`, bild: box('.live-stage--banner, .adv-banner'), panel: box('.adventure__step'), issues: [...new Set(issues)] };
}

/** Väntar tills animationer (med slut) är klara och sidan inte ändrats på 400 ms, högst ms. Kör alltid innan måtten tas. */
export async function settle(page, ms = 6000) {
  await page.evaluate(async (max) => {
    const t0 = performance.now();
    let quiet = t0;
    const mo = new MutationObserver(() => (quiet = performance.now()));
    mo.observe(document.body, { subtree: true, childList: true, characterData: true });
    while (performance.now() - t0 < max) {
      const running = document.getAnimations().filter((a) => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime));
      if (!running.length && performance.now() - quiet > 400) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    mo.disconnect();
  }, ms);
}

/**
 * Mäter när sidan har lugnat sig. Med grow > 0 följer den dessutom stegets text och höjd i grow sekunder och mäter på nytt
 * varje gång något växer (repliker som kommer, resultat som visas), så att fel som bara uppstår när dialogen vuxit fångas.
 */
export async function measureSettled(page, { grow = 0, stopAt = '' } = {}) {
  await settle(page);
  const first = await page.evaluate(measureLayout);
  if (grow > 0) {
    const later = await page.evaluate(async ({ src, ms, stopAt }) => {
      const measure = (0, eval)(`(${src})`);
      const found = new Set();
      const sig = () => {
        const s = document.querySelector('.adventure__step');
        return s ? `${s.textContent.length}:${Math.round(s.getBoundingClientRect().height)}` : '';
      };
      let last = sig();
      const t0 = performance.now();
      while (performance.now() - t0 < ms) {
        await new Promise((r) => setTimeout(r, 200));
        if (stopAt && document.querySelector(stopAt)) break;
        const now = sig();
        if (now === last) continue;
        last = now;
        await new Promise((r) => setTimeout(r, 450));
        for (const i of measure().issues) found.add(`${i} [när texten växte]`);
        last = sig();
      }
      return [...found];
    }, { src: measureLayout.toString(), ms: grow * 1000, stopAt });
    const seen = new Set(first.issues.map((i) => i.replace(/ \[när texten växte\]$/, '')));
    first.issues = [...first.issues, ...later.filter((i) => !seen.has(i.replace(/ \[när texten växte\]$/, '')))];
  }
  return first;
}
