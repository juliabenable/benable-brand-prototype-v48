/* One platform only: say what it costs before the brand commits (week of Nov 23 study, PROPOSED).
 *
 * Tony, standup Nov 24: "maybe we have a warning when they go to change that ... this will cut your
 * creator population a lot"; Julia: "increase friction ... and make the consequence clear, but
 * eventually we want the client to be able to do whatever they want."
 *
 *   ?platform=note      A: a note appears under the choice once it is narrowed
 *   ?platform=confirm   B: a pop-up asks before the switch (keeping both is the main button)
 *   ?platform=pool      C: a live "creators we can match" line that drops when narrowed
 *   ?platform=off       today's behaviour
 *
 * Dec 3: B is the default (Julia: "start on both"). After a yes, A's note stays under the choice so
 * the cost and the way back stay in view. Still PROPOSED until Julia rules.
 *
 * The choice is kept for the visit (sessionStorage) so it survives moving between screens.
 * POOL numbers are demo values: the real split per brand has to come from matching (Logan).
 */
const KEY = 'nfPlatformWarn2';
const MODES = ['note', 'confirm', 'pool', 'off'];
export function platformMode() {
  if (typeof window === 'undefined') return 'off';
  const q = new URLSearchParams(window.location.search).get('platform');
  if (MODES.includes(q)) { try { sessionStorage.setItem(KEY, q); } catch (e) { /* demo */ } return q; }
  try { const s = sessionStorage.getItem(KEY); if (MODES.includes(s)) return s; } catch (e) { /* demo */ }
  return 'confirm';
}

/* ?platformlook=scare: louder pop-up (Julia Dec 3: "a tad more pazzaz ... scare them a bit more").
 * The creator crowd is illustrative: no counts shown until matching gives a real split (Logan). */
const LOOK_KEY = 'nfPlatformLook';
export function platformLook() {
  if (typeof window === 'undefined') return 'calm';
  const q = new URLSearchParams(window.location.search).get('platformlook');
  if (q === 'scare' || q === 'calm') { try { sessionStorage.setItem(LOOK_KEY, q); } catch (e) { /* demo */ } return q; }
  try { if (sessionStorage.getItem(LOOK_KEY) === 'scare') return 'scare'; } catch (e) { /* demo */ }
  return 'calm';
}

const SCARE = {
  title: (name) => `${short(name)} only cuts your creator pool`,
  points: [['users', 'Fewer creators'], ['clock', 'Slower to fill'], ['down', 'Less engagement']],
  caption: (name) => `${name === 'Instagram only' ? 'TikTok' : 'Instagram'}-first creators drop out`,
  go: (name) => `Use ${short(name)} only anyway`,
};
const ICON = {
  users: '<path d="M7 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2.5 15c0-2.5 2-4.2 4.5-4.2s4.5 1.7 4.5 4.2M12 9h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  clock: '<circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5"/><path d="M10 6v4l2.5 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  down: '<path d="M3 6l5 5 3-3 6 6M17 10v4h-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
};
const CROWD = ['#F9D7C6','#D9D1FB','#CDEBD9','#FBE3A9','#C9E3F8','#F6CFE0','#E3DACB','#D2EFEA','#F3D4D4','#DCDCF5','#FCE0C4','#CFE6C8','#E9D2F4','#C8DFF0','#F7DCC0','#D6EBD8','#F2D0DA','#DAD4F0'];
const GONE = new Set([1, 3, 4, 7, 9, 10, 13, 15, 16]);

const POOL = { both: 212, 'Instagram only': 118, 'TikTok only': 94 };
const nameOf = (card) => (card.classList.contains('draft-post-platform-chip') ? card.textContent.trim() : 'both');
const short = (name) => name.replace(' only', '');

export const COPY = {
  note: (name) => `${name} narrows who we can match. Expect a smaller pool of creators, a slower fill and slightly lower engagement.`,
  noteBack: "Switch back to creator's choice",
  title: (name) => `Go ${short(name)} only?`,
  body: 'Campaigns do best when creators post where they perform best. With one platform:',
  points: (name) => [
    `Fewer creators to match: only those whose main platform is ${short(name)}`,
    'Your campaign takes longer to fill',
    'Slightly lower engagement on average',
  ],
  keep: 'Keep both platforms',
  go: (name) => `Use ${short(name)} only`,
  pool: (n) => `About ${n} creators match this campaign`,
  poolDrop: (n, name) => `About ${n} creators match this campaign, down from ${POOL.both} with ${short(name)} only`,
};

function render(group, name, mode, pickBoth) {
  group.querySelectorAll('.nfw').forEach((el) => el.remove());
  if ((mode === 'note' || mode === 'confirm') && name !== 'both') {
    const el = document.createElement('p');
    el.className = 'nfw nfw-note';
    el.innerHTML = `<svg class="nfw-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.3"/><path d="M8 7.2v3.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="8" cy="5" r=".8" fill="currentColor"/></svg><span><span class="nfw-txt"></span> <button type="button" class="nfw-link"></button></span>`;
    el.querySelector('.nfw-txt').textContent = COPY.note(name);
    el.querySelector('button').textContent = COPY.noteBack;
    el.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); pickBoth(); });
    group.appendChild(el);
  }
  if (mode === 'pool') {
    const el = document.createElement('p');
    el.className = `nfw nfw-pool${name === 'both' ? '' : ' is-down'}`;
    const n = POOL[name] || POOL.both;
    el.innerHTML = name === 'both'
      ? `<b>About ${n} creators</b> match this campaign`
      : `<b>About ${n} creators</b> match this campaign, <span>down from ${POOL.both}</span> with ${short(name)} only`;
    group.appendChild(el);
  }
}

function confirm(name, onGo) {
  const wrap = document.createElement('div');
  wrap.className = 'nfw-scrim';
  wrap.innerHTML = `
    <div class="nfw-dlg" role="dialog" aria-modal="true" aria-labelledby="nfwTitle">
      <div class="nfw-head"><h2 id="nfwTitle"></h2><button type="button" class="nfw-x" aria-label="Close"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button></div>
      <div class="nfw-main"><p class="nfw-body"></p><ul></ul></div>
      <div class="nfw-foot"><button type="button" class="nfw-keep"></button><button type="button" class="nfw-go"></button></div>
    </div>`;
  const scare = platformLook() === 'scare';
  if (scare) {
    const other = name === 'Instagram only' ? 'tt' : 'ig';
    wrap.querySelector('.nfw-dlg').classList.add('nfw-scare');
    wrap.querySelector('.nfw-head').outerHTML = `<div class="nfw-hero"><button type="button" class="nfw-x" aria-label="Close"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>
      <div class="nfw-crowd" aria-hidden="true">${CROWD.map((c, i) => `<span class="nfw-av${GONE.has(i) ? ' is-gone' : ''}" style="--c:${c};--d:${(GONE.has(i) ? [...GONE].indexOf(i) : 0) * 70 + 450}ms"><svg viewBox="0 0 20 20"><circle cx="10" cy="7.5" r="3.3"/><path d="M3.8 17.5c.6-3.3 3.1-5 6.2-5s5.6 1.7 6.2 5Z"/></svg>${GONE.has(i) ? `<i class="nfw-badge nfw-badge--${other}"></i>` : ''}</span>`).join('')}</div>
      <p class="nfw-cap"></p><h2 id="nfwTitle"></h2></div>`;
    wrap.querySelector('.nfw-cap').textContent = SCARE.caption(name);
    wrap.querySelector('h2').textContent = SCARE.title(name);
    wrap.querySelector('.nfw-body').remove();
    wrap.querySelector('ul').innerHTML = SCARE.points.map(([ic, t]) => `<li><span class="nfw-ic"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">${ICON[ic]}</svg></span><span>${t}</span></li>`).join('');
    wrap.querySelector('.nfw-keep').textContent = COPY.keep;
    wrap.querySelector('.nfw-go').textContent = SCARE.go(name);
  } else {
  wrap.querySelector('h2').textContent = COPY.title(name);
  wrap.querySelector('.nfw-body').textContent = COPY.body;
  wrap.querySelector('ul').innerHTML = COPY.points(name).map((p) => `<li>${p}</li>`).join('');
  wrap.querySelector('.nfw-keep').textContent = COPY.keep;
  wrap.querySelector('.nfw-go').textContent = COPY.go(name);
  }
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  wrap.querySelector('.nfw-keep').addEventListener('click', close);
  wrap.querySelector('.nfw-x').addEventListener('click', close);
  wrap.querySelector('.nfw-go').addEventListener('click', () => { close(); onGo(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add('in'));
  wrap.querySelector('.nfw-keep').focus();
}

/* Called by NewFlow's platform handler. `apply(card)` performs the selection. */
export function choosePlatform(card, platforms, apply) {
  const mode = platformMode();
  const group = card.closest('.draft-post-platform-group') || card.parentElement;
  const name = nameOf(card);
  const both = platforms.find((c) => !c.classList.contains('draft-post-platform-chip'));
  const done = (c) => { apply(c); render(group, nameOf(c), mode, () => done(both)); };
  if (mode === 'confirm' && name !== 'both' && card.getAttribute('aria-pressed') !== 'true') return confirm(name, () => done(card));
  done(card);
}
export function initPlatform(platforms) {
  const mode = platformMode();
  if (mode === 'off' || !platforms.length) return;
  const group = platforms[0].closest('.draft-post-platform-group') || platforms[0].parentElement;
  const sel = platforms.find((c) => c.getAttribute('aria-pressed') === 'true') || platforms[0];
  const both = platforms.find((c) => !c.classList.contains('draft-post-platform-chip'));
  render(group, nameOf(sel), mode, () => both && both.click());
}
