/* The approval goal, visible from the first second.
 *
 * DECIDED (Julia, Dec 3 2026): brands approve about 3x their spots, and the goal sits at the top of
 * the popup from the start (Tony, standup Dec 3: "raise that number and have it be the big alert").
 * History: Aug 10 "approve at least 20 of these 40" (Tony) · Oct 16 "Invite at least X to fill your
 * N spots" · Oct 28 2x · Nov 24 "number up top" · Dec 3 3x.
 *
 *   (default)      A: the goal line pinned under the popup's header, amber while short
 *   ?target=off    hide it (the old bottom note comes back)
 *   ?target=prod   production today (2x, footer note), for comparison
 *   ?target=foot   B: the goal beside the Approve button, and Send asks once when short (Nov 25 study)
 *   ?target=hold   C: A + "Not a Fit" becomes "Keep as backup" (Nov 25 study)
 *   ?x=3           creators to approve per spot (default 3)
 *   ?look=card     (default) a white goal card pinned at the top of the list: goal, why, 61 / 75, bar
 *   ?look=box      Julia's Dec 3 brief to Amine: box up top, no bar, orange + tag under 3x, orange footer tag too
 *   ?look=headline the goal IS the headline; counter in the header
 *   ?look=pill     one sentence under the headline + an amber "Approve 5 more" pill in the header
 *   ?look=clean    one sentence + quiet header counter (Julia: not clear enough)
 *   ?look=strip    full-width strip with a progress line, amber while short (Julia: not clean)
 *
 * Reads app.js / mock-api.js through the page (api, the Approve label); changes neither file.
 */
(() => {
  const q = new URLSearchParams(location.search);
  const mode = q.get('target') || 'top';
  /* ?target=prod: what production shows today, copied from benable-ui
     lib/inviteReview.js poolNote() + InviteCreatorsModal.svelte .icm-foot__note (read Dec 3 2026) */
  if (mode === 'prod') {
    const note = document.getElementById('poolNote');
    const supply = api.groups().reduce((n, g) => n + g.creators.length, 0);
    const spots = api.campaign.spots;
    const needed = spots * 2;
    const spotsText = `${spots} ${spots === 1 ? 'spot' : 'spots'}`;
    const paint = () => {
      const kept = api.approvedCount();
      let out = null;
      if (supply * 10 >= spots * 22) {
        if (kept < needed) out = { tone: 'warning', text: `Approve at least ${needed} creators for your ${spotsText}, since about 50% accept invites.` };
      } else if (kept <= needed) out = { tone: 'muted', text: `Approve as many creators as possible to fit your ${spotsText}.` };
      note.hidden = !out;
      note.classList.toggle('prod-warning', !!out && out.tone === 'warning');
      if (out) note.textContent = out.text;
    };
    new MutationObserver(paint).observe(document.querySelector('#approve .js-approve'), { childList: true, characterData: true, subtree: true });
    paint();
    return;
  }
  if (!['top', 'foot', 'hold'].includes(mode) || api.campaign.mode === 'rematch') return;

  const SPOTS = api.campaign.spots;
  const PER_SPOT = Math.min(6, Math.max(1, Number(q.get('x')) || 3));
  const GOAL = Math.ceil(SPOTS * PER_SPOT);
  const modal = document.getElementById('modal');

  /* ---- Dec 3 looks for A. ?look=card (default) | headline | pill | clean | strip ---- */
  const LOOK = q.get('look') || 'card';
  if (mode === 'top' && LOOK !== 'strip') {
    const total = api.groups().reduce((n, g) => n + g.creators.length, 0);
    const spotsText = `${SPOTS} ${SPOTS === 1 ? 'spot' : 'spots'}`;
    const ratio = `About 1 in ${PER_SPOT} creators says yes, so you need ${PER_SPOT} per spot.`;
    modal.classList.add('tg-look', `tgl-${LOOK}`);
    document.getElementById('poolNote').hidden = true;
    const head = modal.querySelector('.m-head');
    const lede = modal.querySelector('.m-lede');
    const headline = document.getElementById('headline');
    let el;
    if (LOOK === 'card') {
      lede.textContent = 'Remove anyone who isn\'t a fit, or prioritize who gets invited first.';
      el = document.createElement('div');
      el.className = 'tg-card';
      el.innerHTML = `
        <div class="tg-card-top">
          <div><p class="tg-card-goal">Approve at least ${GOAL} creators</p><p class="tg-card-why">to fill your ${spotsText}. ${ratio}</p></div>
          <div class="tg-card-num"><b class="tg-n"></b><span> / ${GOAL}</span></div>
        </div>
        <div class="tg-card-track" aria-hidden="true"><i class="tg-card-fill"></i></div>
        <p class="tg-card-state" aria-live="polite"></p>`;
      modal.querySelector('.m-body').prepend(el);
      // Once the card scrolls away, the same count shows in the header so it never leaves view
      const mini = document.createElement('p');
      mini.className = 'tg-count tg-mini';
      head.appendChild(mini);
      el.mini = mini;
      new IntersectionObserver(([e]) => mini.classList.toggle('is-on', !e.isIntersecting),
        { root: modal.querySelector('.m-body'), threshold: 0, rootMargin: '-60px 0px 0px 0px' }).observe(el);
    } else if (LOOK === 'box') {
      // Julia's brief to Amine (Dec 3 call): 3x is a minimum, not a finish line. No bar, no "61 / 66".
      // A box up top; it turns orange under 3x, and the orange footer tag layers on as well.
      lede.textContent = 'Remove anyone who isn\'t a fit, or prioritize who gets invited first.';
      el = document.createElement('div');
      el.className = `tg-box tg-box--${q.get('box') || 'info'}`;   // ?box=info|icon|grey|purple|white
      el.innerHTML = `
        <svg class="tg-box-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>
        <div class="tg-box-text">
          <p class="tg-box-goal">Approve at least ${GOAL} creators</p>
          <p class="tg-box-why">The more you approve, the faster your ${spotsText} fill. About 1 in ${PER_SPOT} creators says yes.</p>
        </div>
        <span class="tg-box-tag" aria-live="polite"></span>`;
      if (el.classList.contains('tg-box--info')) {
        // Info box (Julia, Dec 3: one text size, reads like an info note, not a headline + subline)
        el.innerHTML = `
          <svg class="tg-info-i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r="1.1" fill="currentColor" stroke="none"/></svg>
          <svg class="tg-info-w" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17.2" r="1" fill="currentColor" stroke="none"/></svg>
          <p class="tg-info-text" aria-live="polite"></p>`;
      }
      modal.querySelector('.m-intro').after(el);   // under "Great news" (Julia, Dec 3)
    } else if (LOOK === 'headline') {
      headline.textContent = `Approve at least ${GOAL} creators to fill your ${spotsText}`;
      lede.textContent = `We've selected ${total} for you. ${ratio} Remove anyone who isn't a fit.`;
      el = document.createElement('p');
      el.className = 'tg-count';
      head.appendChild(el);
    } else if (LOOK === 'pill') {
      lede.innerHTML = `Approve at least <b>${GOAL}</b> to fill your ${spotsText}. ${ratio} Remove anyone who isn't a fit.`;
      el = document.createElement('p');
      el.className = 'tg-pill';
      head.appendChild(el);
    } else {
      lede.innerHTML = `Approve at least <b>${GOAL}</b> to fill your ${spotsText}. ${ratio} Remove anyone who isn't a fit.`;
      el = document.createElement('p');
      el.className = 'tg-count';
      head.appendChild(el);
    }
    el.setAttribute('aria-live', 'polite');
    const paint = () => {
      const n = api.approvedCount();
      const short = n < GOAL;
      const allIn = short && n === total && total < GOAL;
      const toGo = GOAL - n;
      el.classList.toggle('is-short', short && !allIn);
      el.classList.toggle('is-met', !short);
      if (LOOK === 'card') {
        el.querySelector('.tg-n').textContent = n;
        el.querySelector('.tg-card-fill').style.width = `${Math.min(100, (n / GOAL) * 100)}%`;
        el.querySelector('.tg-card-state').textContent = allIn ? `Everyone's approved. We'll find ${GOAL - total} more creators for you.`
          : short ? `${toGo} more to go` : 'Goal reached. Approve more if you like them.';
        el.mini.classList.toggle('is-short', short && !allIn);
        el.mini.innerHTML = `<b>${n}</b> / ${GOAL} approved${short ? ` · ${toGo} to go` : ' <i aria-hidden="true">✓</i>'}`;
      } else if (LOOK === 'box') {
        const tag = el.querySelector('.tg-box-tag');
        if (tag) { tag.hidden = !short || allIn; tag.textContent = `${toGo} under the minimum`; }
        const info = el.querySelector('.tg-info-text');
        if (info) info.innerHTML = short && !allIn
          ? `You're ${toGo} under the minimum. Approve at least <b>${GOAL} creators</b> to fill your ${spotsText}.`
          : `Approve at least <b>${GOAL} creators</b> to fill your ${spotsText}. The more you approve, the faster they fill.`;
        const note = document.getElementById('poolNote');
        note.hidden = !short;
        note.classList.toggle('prod-warning', short && !allIn);
        note.textContent = allIn ? `Everyone's approved. We'll find ${GOAL - total} more creators for you.`
          : `Approve at least ${GOAL} creators for your ${spotsText}, since about 1 in ${PER_SPOT} accept invites.`;
      } else if (LOOK === 'pill') {
        el.textContent = allIn ? `All ${n} approved` : short ? `Approve ${toGo} more` : `✓ ${GOAL} reached`;
      } else {
        el.innerHTML = allIn ? `<b>${n}</b> approved · we'll find ${GOAL - total} more`
          : `<b>${n}</b> / ${GOAL} approved${short ? '' : ' <i aria-hidden="true">✓</i>'}`;
      }
    };
    new MutationObserver(paint).observe(modal.querySelector('.groups'), { childList: true, subtree: true });
    new MutationObserver(paint).observe(document.querySelector('#approve .js-approve'), { childList: true, characterData: true, subtree: true });
    paint();
    return;
  }

  const total = api.groups().reduce((n, g) => n + g.creators.length, 0);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  modal.classList.add('tg', `tg-${mode}`);

  /* ---- C only: who was removed for good (everyone else marked Not a Fit is a backup) ---- */
  const KEY = `invite-creators:removed:${SPOTS}:${total}`;
  let removed = new Set();
  try { removed = new Set(JSON.parse(sessionStorage.getItem(KEY) || '[]')); } catch (e) { /* fresh */ }
  if (q.get('fresh')) removed = new Set();
  const saveRemoved = () => { try { sessionStorage.setItem(KEY, JSON.stringify([...removed])); } catch (e) { /* demo only */ } };
  const all = () => api.groups().flatMap(g => g.creators);
  const backups = () => (mode === 'hold' ? all().filter(c => c.notFit && !removed.has(c.id)).length : 0);

  /* ---- the line itself ---- */
  const why = `About 1 in ${PER_SPOT} invited creators says yes, so we ask for ${PER_SPOT} per spot. ${SPOTS} ${SPOTS === 1 ? 'spot' : 'spots'} × ${PER_SPOT} = ${GOAL}.`;
  const tooFew = total < GOAL;
  const bar = document.createElement('div');
  bar.className = 'tg-bar';
  bar.innerHTML = `
    <div class="tg-text">
      <p class="tg-main"><span class="tg-need">Approve at least <b>${GOAL}</b> to fill your ${plural(SPOTS, 'spot', 'spots')}</span>
        <button class="tg-why" type="button" aria-label="Why ${GOAL}?">?<span class="tg-tip" role="tooltip">${why}</span></button></p>
      <p class="tg-state" aria-live="polite"></p>
    </div>
    <div class="tg-track" aria-hidden="true"><i class="tg-fill"></i><i class="tg-back"></i><i class="tg-mark"></i></div>`;
  if (mode === 'foot') {
    const foot = modal.querySelector('.m-foot');
    document.getElementById('poolNote').hidden = true;
    foot.insertBefore(bar, foot.firstChild);
  } else {
    modal.querySelector('.m-head').after(bar);
    document.getElementById('poolNote').hidden = true;
  }
  const pct = n => `${Math.min(100, (n / Math.max(total, GOAL)) * 100)}%`;
  bar.querySelector('.tg-mark').style.left = pct(GOAL);

  function render() {
    const n = api.approvedCount();
    const b = backups();
    const short = GOAL - n;
    bar.querySelector('.tg-fill').style.width = pct(n);
    bar.querySelector('.tg-back').style.left = pct(n);
    bar.querySelector('.tg-back').style.width = `calc(${pct(n + b)} - ${pct(n)})`;
    bar.classList.toggle('is-short', short > 0);
    const state = bar.querySelector('.tg-state');
    if (short > 0) {
      state.textContent = mode === 'hold' && b
        ? `${short} short. ${plural(b, 'backup covers', 'backups cover')} ${b >= short ? 'it' : `${b} of them`} if spots stay open.`
        : (tooFew && n === total ? `All ${total} approved. We'll find ${GOAL - total} more for you.` : `${n} approved · ${short} to go`);
    } else {
      state.textContent = short === 0 ? `${n} approved · goal reached` : `${n} approved · ${-short} over the goal`;
    }
  }

  /* ---- C: rows read "Backup" until removed for good ---- */
  function patchRows() {
    if (mode !== 'hold') return;
    modal.querySelectorAll('.nc.card [data-act=notfit]').forEach(btn => { if (btn.textContent !== 'Keep as backup') btn.textContent = 'Keep as backup'; });
    modal.querySelectorAll('.nc.row').forEach(row => {
      const id = row.dataset.id;
      const gone = removed.has(id);
      const want = gone ? 'gone' : (row.dataset.tgAsk ? 'ask' : 'backup');
      if (row.dataset.tg === want) return;
      row.dataset.tg = want;
      const chip = row.querySelector('.r-chip');
      const text = row.querySelector('.r-text');
      text.querySelectorAll('.tg-x').forEach(el => el.remove());
      const whyBtn = text.querySelector('.r-why, .r-sent');
      if (whyBtn) whyBtn.hidden = !gone;
      if (chip) chip.textContent = gone ? 'Not a Fit' : 'Backup';
      if (want === 'backup') {
        text.insertAdjacentHTML('beforeend', '<span class="tg-x tg-cap">Invited only if spots are still open</span><button class="tg-x tg-rm" type="button" data-tg="ask">Remove instead</button>');
      } else if (want === 'ask') {
        const name = row.querySelector('.r-name').textContent.split(' ')[0];
        text.insertAdjacentHTML('beforeend', `<span class="tg-x tg-cap">${name} won't be invited, even if spots stay open.</span><button class="tg-x tg-rm tg-yes" type="button" data-tg="yes">Remove</button><button class="tg-x tg-rm" type="button" data-tg="no">Keep as backup</button>`);
      }
    });
  }
  modal.addEventListener('click', e => {
    const btn = e.target.closest('[data-tg]');
    if (!btn || !btn.closest('.nc.row')) return;
    const row = btn.closest('.nc.row');
    const id = row.dataset.id;
    if (btn.dataset.tg === 'ask') modal.querySelectorAll(`.nc.row[data-id="${id}"]`).forEach(r => { r.dataset.tgAsk = '1'; });
    else {
      modal.querySelectorAll(`.nc.row[data-id="${id}"]`).forEach(r => { delete r.dataset.tgAsk; });
      if (btn.dataset.tg === 'yes') { removed.add(id); saveRemoved(); }
    }
    patchRows();
    render();
  });
  // Undo on a row brings the creator all the way back
  modal.addEventListener('click', e => {
    const undo = e.target.closest('[data-act=undo]');
    if (undo) { removed.delete(undo.closest('.nc').dataset.id); saveRemoved(); }
  }, true);

  /* ---- B and C: what the Send pop-up says ---- */
  const sum = document.getElementById('sum');
  function patchSummary() {
    const view = sum.querySelector('.sum-view');
    if (!view || view.dataset.tg || !view.querySelector('.sum-send') || view.querySelector('.sum-done')) return;
    view.dataset.tg = '1';
    const short = GOAL - api.approvedCount();
    const b = backups();
    const sub = view.querySelector('.sum-sub');
    if (mode === 'hold' && b && sub) sub.insertAdjacentHTML('beforeend', ` <span class="tg-sumline">${plural(b, 'backup is', 'backups are')} invited only if spots are still open.</span>`);
    if (mode === 'foot' && short > 0) {
      view.classList.add('tg-short');
      view.querySelector('.sum-title').textContent = `You're ${short} short of a full campaign`;
      sub.innerHTML = `You approved <b>${plural(api.approvedCount(), 'creator', 'creators')}</b>. Campaigns like yours need <b>${GOAL}</b> to fill ${plural(SPOTS, 'spot', 'spots')}. With fewer, it fills slower and may not fill.`;
      const send = view.querySelector('.sum-send');
      const back = view.querySelector('.sum-back');
      back.textContent = `Approve ${short} more`;
      send.textContent = 'Send anyway';
      back.classList.add('tg-primary');
      send.classList.add('tg-quiet');
      view.querySelector('.sum-foot').insertBefore(back, send);
    }
  }

  new MutationObserver(() => { render(); patchRows(); }).observe(modal.querySelector('.groups'), { childList: true, subtree: true });
  new MutationObserver(() => render()).observe(document.querySelector('#approve .js-approve'), { childList: true, characterData: true, subtree: true });
  new MutationObserver(() => patchSummary()).observe(sum, { childList: true, subtree: true });
  render();
  patchRows();
})();
