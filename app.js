{
  const $ = id => document.getElementById(id), KEY = 'py-trail-v1', esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), rich = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const strip = s => s.replace(/#.*/g, ''), real = LESSONS.filter(l => !l.free), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // saved work: { lectureId: { code, plan, done, d (first finished), t (last change) }, _plan: study days }
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}').work || {}; } catch (e) { }
  const local = () => { try { localStorage.setItem(KEY, JSON.stringify({ work: saved })); } catch (e) { } }, isDone = l => !!(saved[l.id] && saved[l.id].done);
  let cur = null, loading = false, timer = 0, marks = [], hinted = -1, store = null, sending = false, sendTimer = 0, film = null; const touched = new Set(), dirty = new Set();
  const save = (id, x) => { saved[id] = { ...saved[id], ...x, t: Date.now() }; touched.add(id); local(); push(id); };

  // ---------- editor ----------
  const box = $('code'); let cm = null;
  if (window.CodeMirror) { cm = CodeMirror.fromTextArea(box, { mode: 'python', lineNumbers: true, indentUnit: 4, autoCloseBrackets: true, matchBrackets: true, styleActiveLine: true, inputStyle: 'contenteditable', extraKeys: { Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    '), 'Shift-Tab': 'indentLess', 'Ctrl-/': 'toggleComment', 'Cmd-/': 'toggleComment', 'Ctrl-Enter': () => run(), 'Cmd-Enter': () => run(), Esc: () => $('run').focus(), Backspace: c => { const p = c.getCursor(), b = c.getLine(p.line).slice(0, p.ch); if (!c.somethingSelected() && b.length && /^ +$/.test(b) && b.length % 4 === 0) c.deleteH(-4, 'char'); else return CodeMirror.Pass; } } }); cm.getInputField().setAttribute('aria-label', 'Python code. Press Escape, then Tab, to leave the editor'); cm.on('change', () => edited()); } else box.addEventListener('input', () => edited());
  const code = () => cm ? cm.getValue() : box.value, put = s => { if (cm) cm.setValue(s); else box.value = s; };
  const mark = (n, k = 'badline') => { if (!cm) return; marks.forEach(([h, c]) => cm.removeLineClass(h, 'background', c)); marks = []; if (n) { const l = Math.min(n, cm.lineCount()) - 1; marks.push([cm.addLineClass(l, 'background', k), k]); cm.scrollIntoView({ line: l, ch: 0 }, 50); } };
  function steps() { const c = strip(code()), ok = cur.steps.map(s => s[1].test(c)), now = ok.indexOf(false); [...$('steps').children].forEach((li, i) => { li.className = ok[i] ? 'ok' : i === now ? 'now' : ''; li.firstChild.setAttribute('aria-label', ok[i] ? 'Done' : 'To do'); }); $('hint').disabled = now < 0; if (hinted >= 0 && hinted !== now) { hinted = -1; $('tip').hidden = true; } return now; }
  function live() { const e = PyRunner.check(code()); if (!film) mark(e && e.line); $('live').className = e ? 'bad' : ''; $('live').textContent = e ? `Line ${e.line}: ${e.msg}` : cur.steps.length && steps() < 0 ? 'All steps are there. Press Check answer.' : 'No syntax errors so far.'; }
  function edited() { if (loading) return; stopFilm(true); steps(); save(cur.id, { code: code() }); clearTimeout(timer); timer = setTimeout(live, 700); }
  const trouble = r => { mark(r.line); $('live').className = 'bad'; $('live').textContent = `Line ${r.line}: ${r.err}`; return `<p class="err">Line ${r.line}: ${esc(r.err)}</p>`; };
  function run() { stopFilm(); clearTimeout(timer); live(); const r = PyRunner.run(code()); $('out').innerHTML = (r.out ? `<pre>${esc(r.out)}</pre>` : r.err ? '' : '<p>The program ran and printed nothing.</p>') + (r.err ? trouble(r) : ''); $('out').scrollTop = 0; }
  function check() {
    stopFilm(); clearTimeout(timer); live(); const r = PyRunner.run(code()); if (r.err) { $('out').innerHTML = (r.out ? `<pre>${esc(r.out)}</pre>` : '') + trouble(r); return; }
    let err = null; const rows = cur.tests.map(([e, x, pre]) => { const g = r.test(pre, e), ok = !g.err && g.v === x, what = pre ? `${pre}; then ${e}` : e; if (g.err) err = err || g; return { ok, h: `<li class="${ok ? 'pass' : 'fail'}"><b>${ok ? 'Pass' : 'Fail'}</b> <code>${esc(what)}</code> ${ok ? `gives <code>${esc(x)}</code>` : `<br>Expected <code>${esc(x)}</code>, got <code>${esc(g.err || g.v)}</code>`}</li>` }; });
    const n = rows.filter(x => x.ok).length, all = n === rows.length, first = all && !isDone(cur), nx = LESSONS[LESSONS.indexOf(cur) + 1];
    if (all) { save(cur.id, { code: code(), done: true, d: (saved[cur.id] || {}).d || Date.now() }); list(); after(); $('live').className = ''; $('live').textContent = 'All checks passed.'; if (first) party(); }
    $('out').innerHTML = `<h3>${all ? 'Solved. One stop higher.' : `${n} of ${rows.length} checks pass`}</h3>${err ? trouble(err) : ''}${all ? `<div class="row">${nx ? `<button id="go" class="big">Next: ${esc(nx.name)}</button>` : ''}</div>` : '<p>Pick one failing line, trace it by hand, or put it in a print at the bottom and press Watch it run.</p>'}<ul>${rows.map(x => x.h).join('')}</ul>`; $('out').scrollTop = 0; if ($('go')) $('go').onclick = () => open(nx.id);
  }
  function party() { if (calm) return; const c = ['#ffd23f', '#ff6b4a', '#22a2a0', '#f7b0d0', '#8fd8f0']; $('party').innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 5]};--x:${Math.random() * 160 - 80}px;--r:${Math.random() * 900}deg;animation-duration:${1.3 + Math.random() * 1.3}s;animation-delay:${Math.random() * .35}s"></i>`).join(''); setTimeout(() => { $('party').innerHTML = ''; }, 3200); }

  // ---------- watch it run ----------
  function stopFilm(clear) { if (!film) return; clearInterval(film.tick); film = null; mark(0); if (clear) $('out').innerHTML = '<p>You changed the code. Press Run or Watch it run again.</p>'; }
  function watch() {
    stopFilm(); clearTimeout(timer); live(); const src = code(), r = PyRunner.run(src, { trace: true }); if (r.syntax || !r.trace.length) { $('out').innerHTML = r.err ? trouble(r) : '<p>There is nothing to watch yet.</p>'; return; }
    // begin at the first step inside a function, where the thinking happens
    let at = r.trace.findIndex(s => s.depth > 0); film = { r, i: Math.max(0, at), ptr: PyRunner.pointers(src), tick: 0 };
    $('out').innerHTML = `<div id="player"><button id="pb" aria-label="Step back">Back</button><button id="pp">Play</button><button id="pn" aria-label="Step forward">Step</button><input type="range" id="pr" min="0" max="${r.trace.length - 1}" aria-label="Position in the program"></div><p id="ps"></p><div id="pv"></div>`; $('out').scrollTop = 0;
    const go = i => { film.i = Math.max(0, Math.min(r.trace.length - 1, i)); frame(); }, halt = () => { clearInterval(film.tick); film.tick = 0; $('pp').textContent = 'Play'; };
    $('pb').onclick = () => { halt(); go(film.i - 1); }; $('pn').onclick = () => { halt(); go(film.i + 1); }; $('pr').oninput = e => { halt(); go(+e.target.value); };
    $('pp').onclick = () => { if (film.tick) return halt(); if (film.i >= r.trace.length - 1) go(Math.max(0, at)); $('pp').textContent = 'Pause'; film.tick = setInterval(() => { if (!film) return; if (film.i >= r.trace.length - 1) halt(); else go(film.i + 1); }, 900); }; frame();
  }
  function tree(t) { // in-order x position, depth as y
    let x = 0; const N = [], E = []; (function w(n, d) { if (!n) return null; const l = w(n.l, d + 1), me = { x: 0, y: d * 58 + 24, v: n.v, id: n.id }; me.x = x++ * 46 + 26; const r = w(n.r, d + 1); [l, r].forEach(k => k && E.push([me, k])); N.push(me); return me; })(t.a, 0);
    const W = x * 46 + 8, H = Math.max(...N.map(n => n.y)) + 26; return `<svg class="treev" viewBox="0 0 ${W} ${H}" style="max-width:${W * 1.25}px" role="img" aria-label="Tree">${E.map(([a, b]) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`).join('')}${N.map(n => `<g class="${n.id === t.id ? 'me' : ''}"><circle cx="${n.x}" cy="${n.y}" r="19"/><text x="${n.x}" y="${n.y + 5}">${esc(n.v)}</text></g>`).join('')}</svg>`;
  }
  function draw(n, v, o, vars) {
    const cell = (x, i, was, ptrs, lab) => `<div class="cell${ptrs.length ? ' at' : ''}${was ? ' new' : ''}"><span>${esc(x)}</span>${lab === null ? '' : `<small>${esc(lab)}</small>`}${ptrs.map(p => `<em>${esc(p)}</em>`).join('')}</div>`;
    if (v.t === 'list' || v.t === 'queue' || v.t === 'tuple' || v.t === 'text') {
      if (!v.n) return '<div class="val">empty</div>'; const names = [...new Set(film.ptr.filter(p => p[0] === n).map(p => p[1]))]; if (names.includes('mid')) names.push('low', 'high'); const val = Object.fromEntries(vars.filter(([k, x]) => names.includes(k) && x.i !== undefined).map(([k, x]) => [k, x.i])), same = o && o.t === v.t && !v.g;
      if (v.g) return `<div>${v.a.map((r, y) => `<div class="cells">${r.map((x, i) => cell(x, i, o && o.g && o.a[y] && o.a[y][i] !== x, val.r === y && val.c === i ? ['r, c'] : [], null)).join('')}</div>`).join('')}</div>`;
      return `<div class="cells">${v.a.map((x, i) => cell(x, i, same && o.a[i] !== x, Object.keys(val).filter(k => val[k] === i), v.t === 'queue' ? (i ? '' : 'front') : i)).join('')}${v.n > v.a.length ? '<div class="val">…</div>' : ''}</div>`;
    }
    if (v.t === 'dict') return v.n ? `<div class="cells wrap">${v.a.map(([k, x]) => cell(k + ': ' + x, 0, o && o.t === 'dict' && !o.a.some(e => e[0] === k && e[1] === x), [], null)).join('')}</div>` : '<div class="val">empty</div>';
    if (v.t === 'set') return v.n ? `<div class="cells wrap">${v.a.map(x => cell(x, 0, o && o.t === 'set' && !o.a.includes(x), [], null)).join('')}</div>` : '<div class="val">empty</div>';
    if (v.t === 'tree') return tree(v); if (v.t === 'obj') return `<div class="val">${esc(v.c)} (${v.a.map(([k, x]) => esc(k + ' = ' + x)).join(', ')})</div>`; return `<div class="val">${esc(v.s)}</div>`;
  }
  function frame() {
    const { r, i } = film, s = r.trace[i], f = s.frames[s.frames.length - 1], p = r.trace[i - 1], pf = p && p.frames[p.frames.length - 1], last = i === r.trace.length - 1; $('pr').value = i; mark(s.line, 'watchline'); $('pb').disabled = !i; $('pn').disabled = last;
    const txt = s.ret ? `Step ${i + 1} of ${r.trace.length}. ${f.name} gives back ${s.ret.s || (s.ret.t === 'list' ? '[' + s.ret.a.join(', ') + ']' : 'its answer')}.` : s.end ? `Step ${i + 1} of ${r.trace.length}. Finished.` : `Step ${i + 1} of ${r.trace.length}. Line ${s.line} runs next.`; $('ps').textContent = txt;
    const before = Object.fromEntries(pf && pf.name === f.name && p.depth === s.depth ? pf.vars : []), printed = r.out.slice(0, s.out);
    $('pv').innerHTML = (s.depth ? `<div class="chain">${s.frames.map(x => `<span>${esc(x.name)}${x.args === null ? '' : '(' + esc(x.args) + ')'}</span>`).join('')}</div>` : '') + (f.vars.length ? f.vars.map(([n, v]) => { const o = before[n], hot = pf && pf.name === f.name && p.depth === s.depth && JSON.stringify(o) !== JSON.stringify(v); return `<div class="var${hot ? ' hot' : ''}"><b>${esc(n)}</b>${draw(n, v, o, f.vars)}</div>`; }).join('') : '<p>No variables yet.</p>') + (printed ? `<div class="var"><b>printed</b><pre>${esc(printed)}</pre></div>` : '') + (last && r.err ? `<p class="err">Line ${r.line}: ${esc(r.err)}</p>` : '') + (last && r.full ? '<p>This program is long, so the viewer stops here.</p>' : '');
  }

  // ---------- lecture ----------
  function tab(t) { ['learn', 'think', 'prac'].forEach(k => { $(k).hidden = k !== t; }); $('tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); $('guide').scrollTop = 0; if (innerWidth < 641) scrollTo(0, 0); }
  const example = (c, i) => `<div class="eg"><pre tabindex="0">${esc(c)}</pre><button data-i="${i}">Run this example</button><output hidden></output></div>`;
  function wire(el, src) { el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const L = src(b.dataset.i), r = PyRunner.run(L), o = b.nextElementSibling; o.hidden = false; o.textContent = (r.out + (r.err || '')).trim(); }); }
  function after() { const l = cur; $('after').innerHTML = isDone(l) ? (l.short ? `<div class="card"><p><b>Now that you built it yourself, the Python shortcut</b></p><pre tabindex="0">${esc(l.short[0])}</pre><p>${esc(l.short[1])}</p></div>` : '') + `<p><b>Think further.</b> ${esc(l.ask)}</p>` : ''; }
  function fill() {
    const l = cur; if (l.free) { $('learn').innerHTML = $('think').innerHTML = ''; return; } const q = l.q, C = CHAPTERS[l.ch];
    $('learn').innerHTML = `<dl id="words">${l.w.map(([e, z]) => `<div><dt>${esc(e)}</dt><dd lang="zh">${esc(z)}</dd></div>`).join('')}</dl>${l.learn.map(([p, c], i) => `<p>${rich(p)}</p>${c ? example(c, i) : ''}`).join('')}<p class="cue"><b>When to think of this pattern</b>${esc(l.cue)}</p><div class="card"><p><b>Quick question.</b> ${esc(q.p)}</p>${q.c ? `<pre tabindex="0">${esc(q.c)}</pre>` : ''}${q.o.map((o, i) => `<button data-o="${i}">${esc(o)}</button>`).join('')}<p id="why" role="status" hidden></p></div><button id="toplan" class="big">Go to the plan</button>`;
    wire($('learn'), i => l.learn[i][1]); $('toplan').onclick = () => tab('think');
    $('learn').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const ok = +b.dataset.o === q.a; b.className = ok ? 'right' : 'wrong'; $('why').hidden = false; $('why').textContent = ok ? 'Right. ' + q.y : 'Not quite. Trace it once more and try again.'; });
    $('think').innerHTML = `<p style="font-size:18.5px;font-weight:700">${esc(l.task)}</p><p>Before you type any code, say how you would do it by hand. Short sentences are enough, in English or Chinese.</p><label for="own"><b>My plan</b></label><textarea class="own" id="own" placeholder="First I would…"></textarea><div class="row"><button id="cmp">Compare with one good plan</button></div><div class="card" id="idealbox" hidden><ol id="ideal">${l.plan.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="small">Yours may differ. Does it cover the empty list and the first item, too?</p></div><button id="tocode" class="big">Go to the code</button>`;
    $('own').value = (saved[l.id] && saved[l.id].plan) || ''; $('own').oninput = e => save(l.id, { plan: e.target.value }); $('cmp').onclick = () => { $('idealbox').hidden = false; }; $('tocode').onclick = () => { tab('prac'); if (cm && innerWidth > 640) cm.focus(); };
  }
  function setCode() { loading = true; stopFilm(); const s = saved[cur.id]; put(s && typeof s.code === 'string' ? s.code : cur.start); if (cm) { cm.clearHistory(); const n = cm.getValue().split('\n').findIndex(x => /your code here/.test(x)); cm.setCursor(n < 0 ? 0 : n + 1, 99); cm.refresh(); } loading = false; steps(); live(); }
  function list() { $('pick').innerHTML = CHAPTERS.map((c, i) => `<optgroup label="${esc(c.name)}">${real.filter(l => l.ch === i).map(l => `<option value="${l.id}">${l.no}. ${esc(l.name)}${isDone(l) ? ' (done)' : ''}</option>`).join('')}</optgroup>`).join('') + '<option value="playground">Playground</option>'; if (cur) $('pick').value = cur.id; const n = real.filter(isDone).length; $('count').textContent = `${n} of ${real.length} stops reached`; $('bar').firstChild.style.width = n / real.length * 100 + '%'; }
  function open(id) {
    clearTimeout(timer); cur = LESSONS.find(l => l.id === id) || LESSONS[0]; hinted = -1; const i = LESSONS.indexOf(cur), c = CHAPTERS[cur.ch]; show('desk');
    $('stage').innerHTML = cur.free ? 'Free practice' : `<i style="--c:${c.col}"></i>Lecture ${cur.no} of ${real.length}, camp ${cur.ch + 1}: ${esc(c.name)}`; $('name').textContent = cur.name; $('task').textContent = cur.task; $('tip').hidden = true; $('sol').textContent = 'Show solution'; $('help').hidden = $('ticknote').hidden = $('steps').hidden = $('check').hidden = $('tabs').hidden = !!cur.free;
    $('steps').innerHTML = cur.steps.map(s => `<li><svg viewBox="0 0 24 24" role="img"><circle cx="12" cy="12" r="9.500"/><path d="M7 12.500l3.500 3.500 6.500-7"/></svg><span>${rich(s[0])}</span></li>`).join('');
    fill(); after(); $('prev').disabled = !i; $('next').disabled = i === LESSONS.length - 1; $('out').innerHTML = '<p>Press <b>Run</b> to see what your program prints, or <b>Watch it run</b> to follow it line by line.</p>'; setCode(); list(); tab(cur.free || saved[cur.id] && saved[cur.id].code ? 'prac' : saved[cur.id] && saved[cur.id].plan ? 'think' : 'learn'); if (location.hash.slice(1) !== cur.id) history.replaceState(null, '', '#' + cur.id);
  }

  // ---------- map and calendar ----------
  const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), wd = d => (d.getDay() + 6) % 7, nice = (d, o) => d.toLocaleDateString('en-GB', o || { weekday: 'long', day: 'numeric', month: 'long' });
  const prefs = () => { try { const p = JSON.parse(saved._plan.code); if (Array.isArray(p.days) && p.days.length) return p; } catch (e) { } return { days: [0, 1, 2, 3, 4], from: '' }; };
  function show(v) { $('plan').hidden = v !== 'plan'; $('desk').hidden = v === 'plan'; $('planb').hidden = v === 'plan'; if (v !== 'plan' && cm) cm.refresh(); if (v === 'plan') stopFilm(); }
  function map(n) {
    const t = $('trail'), L = t.getTotalLength(), pos = i => t.getPointAtLength(L * (.012 + .955 * i / (real.length - 1))), at = n ? n.no - 1 : real.length - 1;
    $('stops').innerHTML = real.map((l, i) => { const p = pos(i); return `<g data-l="${l.id}" class="${n && l.id === n.id ? 'now' : isDone(l) ? 'ok' : ''}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><title>${l.no}. ${esc(l.name)}</title><circle r="10.500"/><text y="3.700">${l.no}</text></g>`; }).join(''); $('stops').querySelectorAll('g').forEach(g => g.onclick = () => open(g.dataset.l));
    const far = L * (.012 + .955 * at / (real.length - 1)); $('walked').setAttribute('d', at ? 'M' + Array.from({ length: 160 }, (_, i) => { const p = t.getPointAtLength(far * i / 159); return p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join('L') : ''); const p = pos(at); $('hiker').setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y - 11).toFixed(1)}) scale(1.15)`);
  }
  function plan() {
    const p = prefs(), now = shift(new Date(), 0), at = {}, when = {}; let first = now; real.filter(isDone).forEach(l => { const s = saved[l.id], d = shift(new Date(s.d || s.t || Date.now()), 0); (at[iso(d)] = at[iso(d)] || []).push(l); if (d < first) first = d; });
    let d = at[iso(now)] ? shift(now, 1) : now; if (p.from) { const [y, m, z] = p.from.split('-').map(Number), f = new Date(y, m - 1, z); if (f > d) d = f; } const rest = real.filter(l => !isDone(l)); let end = now; rest.forEach(l => { while (!p.days.includes(wd(d))) d = shift(d, 1); (at[iso(d)] = at[iso(d)] || []).push(l); when[l.id] = end = d; d = shift(d, 1); });
    const n = rest[0], stop = shift(end, 6 - wd(end)); let c = shift(first, -wd(first)), h = DAY.map(x => `<div class="wd">${x}</div>`).join('');
    for (let k = 0; c <= stop; c = shift(c, 1), k++) { const a = at[iso(c)] || [], t = iso(c) === iso(now); h += `<div class="${a.length ? '' : 'none'}${t ? ' is' : ''}"><span class="d"><span class="m">${nice(c, { weekday: 'short' })} </span>${!k || c.getDate() === 1 ? nice(c, { day: 'numeric', month: 'short' }) : c.getDate()}${!k || c.getDate() === 1 ? '' : `<span class="m"> ${nice(c, { month: 'short' })}</span>`}${t ? ' today' : ''}</span>${a.map(l => `<button data-l="${l.id}" style="--c:${CHAPTERS[l.ch].col}" class="${isDone(l) ? 'ok' : ''}">${l.no}. ${esc(l.name)}${isDone(l) ? ' (done)' : ''}</button>`).join('')}</div>`; }
    $('cal').innerHTML = h; $('cal').querySelectorAll('button').forEach(b => b.onclick = () => open(b.dataset.l));
    if (n) { const t = iso(when[n.id]) === iso(now), s = saved[n.id]; $('when').textContent = t ? `Today, ${nice(now)}` : `Next, on ${nice(when[n.id])}`; $('tname').textContent = n.name; $('tinfo').textContent = `Lecture ${n.no} of ${real.length}, about 25 to 35 minutes.`; $('go1').textContent = s && (s.code || s.plan) ? 'Continue' : 'Start lecture ' + n.no; $('go1').onclick = () => open(n.id); $('ends').textContent = `At this pace you reach the summit on ${nice(end, { day: 'numeric', month: 'long', year: 'numeric' })}. If you miss a day, the plan moves forward by itself.`; }
    else { $('when').textContent = 'You are at the top'; $('tname').textContent = 'Summit reached'; $('tinfo').textContent = 'All 28 lectures are done. Repeat the ones that felt hard, or keep playing.'; $('go1').textContent = 'Open the playground'; $('go1').onclick = () => open('playground'); $('ends').textContent = ''; }
    $('days').querySelectorAll('input').forEach((x, i) => { x.checked = p.days.includes(i); }); if (document.activeElement !== $('from')) $('from').value = p.from || iso(now); map(n);
    $('camps').querySelector('ol').innerHTML = CHAPTERS.map((c, i) => { const L = real.filter(l => l.ch === i); return `<li style="--c:${c.col}"><b>${esc(c.name)}</b><p>${esc(c.can)}</p><small>${L.filter(isDone).length} of ${L.length} done</small></li>`; }).join('');
  }
  $('days').insertAdjacentHTML('beforeend', DAY.map((x, i) => `<label><input type="checkbox" id="day${i}">${x}</label>`).join(''));
  $('set').onchange = () => { const days = DAY.map((_, i) => i).filter(i => $('day' + i).checked); if (days.length) save('_plan', { code: JSON.stringify({ days, from: $('from').value }) }); plan(); };
  const openPlan = () => { show('plan'); plan(); $('plan').scrollTop = 0; if (location.hash !== '#map') history.replaceState(null, '', '#map'); };

  // ---------- buttons ----------
  $('planb').onclick = openPlan; $('run').onclick = run; $('check').onclick = check; $('watch').onclick = watch; $('pick').onchange = e => open(e.target.value); $('prev').onclick = () => open(LESSONS[LESSONS.indexOf(cur) - 1].id); $('next').onclick = () => open(LESSONS[LESSONS.indexOf(cur) + 1].id); $('tabs').onclick = e => { if (e.target.dataset.t) tab(e.target.dataset.t); };
  const tip = s => { $('tip').firstChild.textContent = s; $('tip').hidden = false; };
  $('hint').onclick = () => { const n = steps(); if (n < 0) return; hinted = n; tip(cur.steps[n][2]); $('sol').textContent = 'Show solution'; };
  $('sol').onclick = () => { const on = $('sol').textContent === 'Hide solution'; hinted = -1; tip(cur.sol); $('tip').hidden = on; $('sol').textContent = on ? 'Show solution' : 'Hide solution'; };
  $('reset').onclick = () => { const old = code(); if (old === cur.start) return; put(cur.start); $('out').innerHTML = '<p>Back to the starting code. <button id="undo">Undo</button></p>'; $('undo').onclick = () => { put(old); $('out').innerHTML = '<p>Your code is back.</p>'; }; };
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.defaultPrevented && !$('desk').hidden) { e.preventDefault(); run(); } });
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'map') openPlan(); else if (LESSONS.some(l => l.id === h)) open(h); });

  // ---------- keep each person's work with the page ----------
  function push(id) { dirty.add(id); clearTimeout(sendTimer); sendTimer = setTimeout(flush, 1500); }
  async function flush() { if (!store || sending || !dirty.size) return; sending = true; const id = [...dirty][0]; dirty.delete(id); let ok = true; try { const s = saved[id]; await store(id).set({ code: typeof s.code === 'string' ? s.code : null, plan: s.plan || '', done: !!s.done, d: s.d || 0, t: s.t || 0 }); } catch (e) { ok = false; dirty.add(id); } sending = false; if (dirty.size) sendTimer = setTimeout(flush, ok ? 200 : 15000); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  async function connect() {
    try {
      if (!window.claude || !claude.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; const snap = await db.collection('data/users/' + id).get(); if (snap.metadata && snap.metadata.fromCache) return;
      const seen = new Set(); let fresh = false; snap.docs.forEach(x => { const v = x.data(), m = saved[x.id]; seen.add(x.id); if (!m || (v.t || 0) > (m.t || 0) && !touched.has(x.id)) { saved[x.id] = { code: typeof v.code === 'string' ? v.code : undefined, plan: v.plan, done: v.done || !!(m && m.done), d: v.d || (m && m.d) || 0, t: v.t }; if (x.id === cur.id) fresh = true; } else { if (v.done && !m.done) { m.done = true; m.d = v.d; } if ((m.t || 0) > (v.t || 0)) dirty.add(x.id); } });
      Object.keys(saved).forEach(k => { if (!seen.has(k)) dirty.add(k); }); store = k => db.doc('data/users/' + id + '/' + k); if (fresh && !$('desk').hidden) open(cur.id); list(); if (!$('plan').hidden) plan(); local(); flush();
    } catch (e) { }
  }
  const start = d => { if (d && d.work) for (const k in d.work) if (!saved[k] || (d.work[k].t || 0) >= (saved[k].t || 0)) saved[k] = d.work[k]; const h = location.hash.slice(1); if (LESSONS.some(l => l.id === h)) open(h); else { cur = real.find(l => !isDone(l)) || LESSONS[0]; list(); openPlan(); } connect(); };
  const hot = window.claude && claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ work: saved })); if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
