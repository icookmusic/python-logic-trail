{
  const $ = id => document.getElementById(id), KEY = 'py-trail-v1', esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), rich = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const ALL = [...LESSONS, ...HUB], home = l => l.f ? HUB : LESSONS;
  HUB.forEach((q, i) => { q.no = i + 1; q.steps = []; });
  const strip = s => s.replace(/#.*/g, ''), real = LESSONS.filter(l => !l.free), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // saved work: { lectureId: { code, plan, done, d (first finished), t (last change) }, _plan: study days }
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}').work || {}; } catch (e) { }
  let kept = true; const local = () => { try { localStorage.setItem(KEY, JSON.stringify({ work: saved })); kept = true; } catch (e) { kept = false; } saveNote(); }, isDone = l => !!(saved[l.id] && saved[l.id].done);
  let cur = null, loading = false, timer = 0, marks = [], hinted = -1, store = null, sending = false, sendTimer = 0, film = null; const touched = new Set(), dirty = new Set();
  const save = (id, x) => { saved[id] = { ...saved[id], ...x, t: Date.now() }; touched.add(id); local(); push(id); };

  // finished: d is the study day (can be corrected by hand), dt the time of the last change to it
  const finish = (l, day) => { save(l.id, { done: true, d: day || Date.now(), dt: Date.now() }); refresh(); }, unfinish = l => { save(l.id, { done: false, d: 0, dt: Date.now() }); refresh(); };
  function refresh() { list(); if (cur) { after(); record(); } if (!$('plan').hidden) plan(); if (!$('hub').hidden) hub(); }
  function saveNote() { const s = $('savest'); s.className = !store && !kept ? 'bad' : ''; s.textContent = store ? 'Saved to your account' : kept ? 'Saved in this browser' : 'Not saved: this browser blocks storage'; }

  // ---------- editor ----------
  const box = $('code'); let cm = null;
  if (window.CodeMirror) { cm = CodeMirror.fromTextArea(box, { mode: 'python', lineNumbers: true, indentUnit: 4, autoCloseBrackets: true, matchBrackets: true, styleActiveLine: true, inputStyle: 'contenteditable', extraKeys: { Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    '), 'Shift-Tab': 'indentLess', 'Ctrl-/': 'toggleComment', 'Cmd-/': 'toggleComment', 'Ctrl-Enter': () => run(), 'Cmd-Enter': () => run(), Esc: () => $('run').focus(), Backspace: c => { const p = c.getCursor(), b = c.getLine(p.line).slice(0, p.ch); if (!c.somethingSelected() && b.length && /^ +$/.test(b) && b.length % 4 === 0) c.deleteH(-4, 'char'); else return CodeMirror.Pass; } } }); cm.getInputField().setAttribute('aria-label', 'Python code. Press Escape, then Tab, to leave the editor'); cm.on('change', () => edited()); } else box.addEventListener('input', () => edited());
  const code = () => cm ? cm.getValue() : box.value, put = s => { if (cm) cm.setValue(s); else box.value = s; };
  const mark = (n, k = 'badline') => { if (!cm) return; marks.forEach(([h, c]) => cm.removeLineClass(h, 'background', c)); marks = []; if (n) { const l = Math.min(n, cm.lineCount()) - 1; marks.push([cm.addLineClass(l, 'background', k), k]); cm.scrollIntoView({ line: l, ch: 0 }, 50); } };
  function steps() { const c = strip(code()), ok = cur.steps.map(s => s[1].test(c)), now = ok.indexOf(false); [...$('steps').children].forEach((li, i) => { li.className = ok[i] ? 'ok' : i === now ? 'now' : ''; li.firstChild.setAttribute('aria-label', ok[i] ? 'Done' : 'To do'); }); if (!cur.f) $('hint').disabled = now < 0; if (hinted >= 0 && hinted !== now) { hinted = -1; $('tip').hidden = true; } return now; }
  function live() { if (code() === cur.start && !cur.free) { mark(0); $('live').className = ''; $('live').textContent = 'Write your code inside the function, then press Run.'; return; } const e = PyRunner.check(code()); if (!film) mark(e && e.line); $('live').className = e ? 'bad' : ''; $('live').textContent = e ? `Line ${e.line}: ${e.msg}` : cur.steps.length && steps() < 0 ? 'All steps are there. Press Check answer.' : 'No syntax errors so far.'; }
  function edited() { if (loading) return; stopFilm(true); steps(); save(cur.id, { code: code() }); clearTimeout(timer); timer = setTimeout(live, 700); }
  const trouble = r => { mark(r.line); $('live').className = 'bad'; $('live').textContent = `Line ${r.line}: ${r.err}`; return `<p class="err">Line ${r.line}: ${esc(r.err)}</p>`; };
  function run() { stopFilm(); clearTimeout(timer); live(); const r = PyRunner.run(code()), won = !r.err && !cur.free && !isDone(cur) && grade(r).every(x => x.ok); $('out').innerHTML = (won ? '<h3>Solved</h3><p>Your code also passes every check. Recorded for today.</p>' : '') + (r.out ? `<pre>${esc(r.out)}</pre>` : r.err ? '' : '<p>The program ran and printed nothing.</p>') + (r.err ? trouble(r) : ''); $('out').scrollTop = 0; if (won) { save(cur.id, { code: code() }); finish(cur); party(); } }
  const grade = r => cur.tests.map(([e, x, pre]) => { const g = r.test(pre, e); return { e, x, pre, g, ok: !g.err && (g.v === x || r.test(pre, `(${e}) == (${x})`).v === 'True') }; });
  function check() {
    stopFilm(); clearTimeout(timer); live(); const r = PyRunner.run(code()); if (r.err) { $('out').innerHTML = (r.out ? `<pre>${esc(r.out)}</pre>` : '') + trouble(r); return; }
    let err = null; const rows = grade(r).map(({ e, x, pre, g, ok }) => { const what = pre ? `${pre}; then ${e}` : e; if (g.err) err = err || g; return { ok, h: `<li class="${ok ? 'pass' : 'fail'}"><b>${ok ? 'Pass' : 'Fail'}</b> <code>${esc(what)}</code> ${ok ? `gives <code>${esc(x)}</code>` : `<br>Expected <code>${esc(x)}</code>, got <code>${esc(g.err || g.v)}</code>`}</li>` }; });
    const n = rows.filter(x => x.ok).length, all = n === rows.length, first = all && !isDone(cur), nx = cur.f ? HUB.filter(q => q.f === cur.f && !isDone(q) && q !== cur)[0] : LESSONS[LESSONS.indexOf(cur) + 1];
    if (all) { save(cur.id, { code: code() }); if (first) finish(cur); $('live').className = ''; $('live').textContent = 'All checks passed.'; if (first) party(); }
    $('out').innerHTML = `<h3>${all ? (cur.f ? 'Solved.' : 'Solved. One stop higher.') : `${n} of ${rows.length} checks pass`}</h3>${err ? trouble(err) : ''}${all ? `<div class="row">${nx ? `<button id="go" class="big">Next: ${esc(nx.name)}</button>` : ''}${cur.f ? '<button id="gohub">All questions</button>' : ''}</div>` : '<p>Pick one failing line, trace it by hand, or put it in a print at the bottom and press Watch it run.</p>'}<ul>${rows.map(x => x.h).join('')}</ul>`; $('out').scrollTop = 0; if ($('go')) $('go').onclick = () => open(nx.id); if ($('gohub')) $('gohub').onclick = openHub;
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

  // ---------- symbols ----------
  // fresh[lecture id] = for each piece of code, the symbols that appear there for the first time in the course
  const fresh = {}, known = {}; { const seen = new Set(), pick = c => c ? SymbolReader.ids(c).filter(i => !seen.has(i) && seen.add(i)) : []; LESSONS.filter(l => !l.free).forEach(l => { const F = fresh[l.id] = { learn: l.learn.map(x => pick(x[1])), quiz: pick(l.q.c), code: pick(l.sol) }; [...F.learn, F.quiz, F.code].flat().forEach(i => { known[i] = l.no; }); F.short = l.short ? SymbolReader.ids(l.short[0]).filter(i => !seen.has(i)) : []; }); }
  const paint = c => SymbolReader.read(c).map(([s, id, kind]) => id || kind ? `<span class="sy ${id ? 'k-' + SYMBOLS[id][0] : 'k-own'}" data-s="${id || kind}">${esc(s)}</span>` : esc(s)).join('');
  const entry = id => { const [, look, zh, eg, res] = SYMBOLS[id]; return `<li><b class="look">${esc(look)}</b><div><p>${rich(zh)}</p><div class="mini"><pre tabindex="0">${esc(eg)}</pre><pre tabindex="0" aria-label="结果">${esc(res)}</pre></div></div></li>`; };
  const explain = (ids, title) => ids.length ? `<div class="syms" lang="zh"><p><b>${title}</b></p><ul>${ids.map(entry).join('')}</ul></div>` : '';
  const OWN = { name: '是一个变量名，由写代码的人自己取，换个名字也可以。它里面存着什么，要看上面的代码。', func: '是自己取的函数名或对象名，不是 Python 自带的。它做什么，要看 def 或 class 下面怎么写。' };
  document.addEventListener('click', e => { // a click on a symbol opens its meaning under the code, a second click closes it
    const t = e.target.closest('.sy'); if (!t || String(getSelection())) return; const pre = t.closest('pre'), old = pre.nextElementSibling, on = t.classList.contains('on'); pre.querySelectorAll('.on').forEach(x => x.classList.remove('on')); if (old && old.classList.contains('meaning')) old.remove(); if (on) return;
    t.classList.add('on'); const id = t.dataset.s, d = document.createElement('div'); d.className = 'meaning syms'; d.lang = 'zh'; d.setAttribute('role', 'status'); d.innerHTML = `<ul>${OWN[id] ? `<li><b class="look">${esc(t.textContent)}</b><div><p>${OWN[id]}</p></div></li>` : entry(id)}</ul>`; pre.after(d);
  });
  function book() {
    const s = $('symq').value.trim().toLowerCase(), mine = s || $('desk').hidden ? [] : SymbolReader.ids(code()).filter(i => SYMBOLS[i]), all = Object.keys(SYMBOLS).filter(i => !s || (i + ' ' + SYMBOLS[i].slice(1, 4).join(' ')).toLowerCase().includes(s)).sort((a, b) => s ? (SYMBOLS[b][1].toLowerCase().includes(s) - SYMBOLS[a][1].toLowerCase().includes(s)) : 0);
    $('symlist').innerHTML = explain(mine, '你现在的代码里用到的') + (s ? explain(all, `找到 ${all.length} 个`) || '<p lang="zh">没有找到。试试只输入符号本身，比如 // 或 len。</p>' : Object.entries(GROUPS).map(([g, n]) => explain(all.filter(i => SYMBOLS[i][0] === g), n)).join('')); $('symlist').scrollTop = 0;
  }
  $('symb').onclick = () => { $('symq').value = ''; book(); $('symbook').showModal(); }; $('symq').oninput = book; $('symx').onclick = () => $('symbook').close(); $('symbook').onclick = e => { if (e.target === $('symbook')) $('symbook').close(); };

  // ---------- lecture ----------
  function tab(t) { ['learn', 'think', 'prac'].forEach(k => { $(k).hidden = k !== t; }); $('tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); $('guide').scrollTop = 0; if (innerWidth < 641) scrollTo(0, 0); }
  const example = (c, i) => `<div class="eg"><pre tabindex="0">${paint(c)}</pre><button data-i="${i}">Run this example</button><output hidden></output></div>`;
  function wire(el, src) { el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const L = src(b.dataset.i), r = PyRunner.run(L), o = b.nextElementSibling; o.hidden = false; o.textContent = (r.out + (r.err || '')).trim(); }); }
  let shown = 0;
  function hintList() { const l = cur; if (!l.f) { $('hintlist').innerHTML = ''; $('hint').textContent = 'Hint for this step'; return; } $('hintlist').innerHTML = l.hints.slice(0, shown).map(([t, c]) => `<div><p>${esc(t)}</p><div class="eg"><pre tabindex="0">${paint(c)}</pre></div>${explain(SymbolReader.ids(c).filter(i => !(known[i] <= LESSONS.find(x => x.id === l.les).no)), '这里的新符号')}</div>`).join(''); $('hint').disabled = shown >= l.hints.length; $('hint').textContent = shown >= l.hints.length ? 'No more hints' : `Hint ${shown + 1} of ${l.hints.length}`; }
  function after() { const l = cur; $('after').innerHTML = isDone(l) ? (l.short ? `<div class="card"><p><b>Now that you built it yourself, the Python shortcut</b></p><pre tabindex="0">${paint(l.short[0])}</pre><p>${esc(l.short[1])}</p></div>${explain(fresh[l.id].short, '这个写法里的新符号')}` : '') + `<p><b>Think further.</b> ${esc(l.ask)}</p>` : ''; }
  function record() {
    const l = cur, el = $('rec'); el.hidden = !!l.free; if (l.free) return; const what = l.f ? 'question' : 'lecture';
    if (isDone(l)) { const s = saved[l.id]; el.innerHTML = `<p><b>Done. It is in your study log.</b></p><div class="row"><label for="recd">Study day</label><input type="date" id="recd" max="${iso(new Date())}" value="${iso(new Date(s.d || s.t))}"><button id="recu">Not done yet</button></div>`; $('recd').onchange = e => { const [y, m, d] = e.target.value.split('-').map(Number); if (y > 2000) finish(l, new Date(y, m - 1, d, 12).getTime()); }; $('recu').onclick = () => unfinish(l); }
    else { el.innerHTML = `<p>This ${what} is recorded by itself when your code passes. Finished it another way, or on another device?</p><div class="row"><button id="recb">Mark as done</button></div>`; $('recb').onclick = () => finish(l); }
  }
  function fill() {
    const l = cur; if (l.free) { $('learn').innerHTML = $('think').innerHTML = ''; return; } if (l.f) { const t = LESSONS.find(x => x.id === l.les); $('learn').innerHTML = `<dl id="words">${l.w.map(([e, z]) => `<div><dt>${esc(e)}</dt><dd lang="zh">${esc(z)}</dd></div>`).join('')}</dl>${l.story.map(p => `<p>${rich(p)}</p>`).join('')}<pre class="rule" tabindex="0">${esc(l.rule)}</pre><div class="card"><p><b>Your task</b></p><p>${rich(l.task)}</p><pre tabindex="0">${l.tests.slice(0, 2).map(([e, x]) => `${esc(e)}\n→ ${esc(x)}`).join('\n\n')}</pre></div><p>Which pattern fits? Decide first, then look.</p><div class="row"><button id="showpat">Show the pattern</button></div><p class="cue" id="patbox" hidden><b>${esc(l.pat)}</b>Closest lecture: ${t.no}, ${esc(t.name)}.</p><button id="toplan" class="big">Go to the plan</button>`; $('showpat').onclick = () => { $('patbox').hidden = false; }; $('toplan').onclick = () => tab('think'); think(); return; }
    const q = l.q;
    $('learn').innerHTML = `<dl id="words">${l.w.map(([e, z]) => `<div><dt>${esc(e)}</dt><dd lang="zh">${esc(z)}</dd></div>`).join('')}</dl><p class="small" lang="zh">看不懂哪个符号，就点一下代码里的它。写代码时，点上面的「符号」查词典。</p>${l.learn.map(([p, c], i) => `<p>${rich(p)}</p>${c ? example(c, i) + explain(fresh[l.id].learn[i], '这段代码里的新符号') : ''}`).join('')}<p class="cue"><b>When to think of this pattern</b>${esc(l.cue)}</p><div class="card"><p><b>Quick question.</b> ${esc(q.p)}</p>${q.c ? `<pre tabindex="0">${paint(q.c)}</pre>` : ''}${q.o.map((o, i) => `<button data-o="${i}">${esc(o)}</button>`).join('')}<p id="why" role="status" hidden></p></div>${explain([...fresh[l.id].quiz, ...fresh[l.id].code], '写这一课的代码还会用到')}<button id="toplan" class="big">Go to the plan</button>`;
    wire($('learn'), i => l.learn[i][1]); $('toplan').onclick = () => tab('think');
    $('learn').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const ok = +b.dataset.o === q.a; b.className = ok ? 'right' : 'wrong'; $('why').hidden = false; $('why').textContent = ok ? 'Right. ' + q.y : 'Not quite. Trace it once more and try again.'; });
    think();
  }
  function think() {
    const l = cur; $('think').innerHTML = `<p style="font-size:18.5px;font-weight:700">${esc(l.task)}</p><p>Before you type any code, say how you would do it by hand. Short sentences are enough, in English or Chinese.</p><label for="own"><b>My plan</b></label><textarea class="own" id="own" placeholder="First I would…"></textarea><div class="row"><button id="cmp">Compare with one good plan</button></div><div class="card" id="idealbox" hidden><ol id="ideal">${l.plan.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="small">Yours may differ. Does it also cover the smallest possible input?</p></div><button id="tocode" class="big">Go to the code</button>`;
    $('own').value = (saved[l.id] && saved[l.id].plan) || ''; $('own').oninput = e => save(l.id, { plan: e.target.value }); $('cmp').onclick = () => { $('idealbox').hidden = false; }; $('tocode').onclick = () => { tab('prac'); if (cm && innerWidth > 640) cm.focus(); };
  }
  function setCode() { loading = true; stopFilm(); const s = saved[cur.id]; put(s && typeof s.code === 'string' ? s.code : cur.start); if (cm) { cm.clearHistory(); const n = cm.getValue().split('\n').findIndex(x => /your code here/.test(x)); cm.setCursor(n < 0 ? 0 : n + 1, 99); cm.refresh(); } loading = false; steps(); live(); }
  function list() { $('pick').innerHTML = CHAPTERS.map((c, i) => `<optgroup label="${esc(c.name)}">${real.filter(l => l.ch === i).map(l => `<option value="${l.id}">${l.no}. ${esc(l.name)}${isDone(l) ? ' (done)' : ''}</option>`).join('')}</optgroup>`).join('') + '<option value="playground">Playground</option>' + Object.entries(FIELDS).map(([k, F]) => `<optgroup label="Questions: ${esc(F.name)}">${HUB.filter(q => q.f === k).map(q => `<option value="${q.id}">${esc(q.name)}${isDone(q) ? ' (done)' : ''}</option>`).join('')}</optgroup>`).join(''); if (cur) $('pick').value = cur.id; const n = real.filter(isDone).length; $('count').textContent = `${n} of ${real.length} stops reached`; $('bar').firstChild.style.width = n / real.length * 100 + '%'; }
  function open(id) {
    clearTimeout(timer); cur = ALL.find(l => l.id === id) || LESSONS[0]; hinted = -1; shown = 0; const set = home(cur), i = set.indexOf(cur), c = CHAPTERS[cur.ch], F = FIELDS[cur.f]; show('desk');
    $('stage').innerHTML = cur.free ? 'Free practice' : F ? `<i style="--c:${F.col}"></i>${esc(F.name)}, level ${cur.lv}` : `<i style="--c:${c.col}"></i>Lecture ${cur.no} of ${real.length}, camp ${cur.ch + 1}: ${esc(c.name)}`; $('name').textContent = cur.name; $('task').textContent = cur.task; $('tip').hidden = true; $('sol').textContent = 'Show solution'; $('help').hidden = $('check').hidden = $('tabs').hidden = !!cur.free; $('ticknote').hidden = $('steps').hidden = !!(cur.free || F); $('tabs').firstElementChild.textContent = F ? 'Problem' : 'Learn';
    $('steps').innerHTML = cur.steps.map(s => `<li><svg viewBox="0 0 24 24" role="img"><circle cx="12" cy="12" r="9.500"/><path d="M7 12.500l3.500 3.500 6.500-7"/></svg><span>${rich(s[0])}</span></li>`).join('');
    fill(); after(); record(); hintList(); $('prev').disabled = !i; $('next').disabled = i === set.length - 1; $('out').innerHTML = '<p>Press <b>Run</b> to see what your program prints, or <b>Watch it run</b> to follow it line by line.</p>'; setCode(); list(); tab(cur.free || saved[cur.id] && saved[cur.id].code ? 'prac' : saved[cur.id] && saved[cur.id].plan ? 'think' : 'learn'); if (location.hash.slice(1) !== cur.id) history.replaceState(null, '', '#' + cur.id);
  }

  // ---------- map and calendar ----------
  const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), wd = d => (d.getDay() + 6) % 7, nice = (d, o) => d.toLocaleDateString('en-GB', o || { weekday: 'long', day: 'numeric', month: 'long' });
  function show(v) { ['plan', 'hub', 'desk'].forEach(k => { $(k).hidden = k !== v; }); const inHub = v === 'hub' || v === 'desk' && cur && cur.f; $('planb').setAttribute('aria-pressed', v === 'plan'); $('hubb').setAttribute('aria-pressed', v === 'hub'); $('hubb').textContent = inHub && v === 'desk' ? 'Back to hub' : 'Question hub'; if (v === 'desk') { if (cm) cm.refresh(); } else stopFilm(); }
  function map(n) {
    const t = $('trail'), L = t.getTotalLength(), pos = i => t.getPointAtLength(L * (.012 + .955 * i / (real.length - 1))), at = n ? n.no - 1 : real.length - 1;
    $('stops').innerHTML = real.map((l, i) => { const p = pos(i); return `<g data-l="${l.id}" class="${n && l.id === n.id ? 'now' : isDone(l) ? 'ok' : ''}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><title>${l.no}. ${esc(l.name)}</title><circle r="10.500"/><text y="3.700">${l.no}</text></g>`; }).join(''); $('stops').querySelectorAll('g').forEach(g => g.onclick = () => open(g.dataset.l));
    const far = L * (.012 + .955 * at / (real.length - 1)); $('walked').setAttribute('d', at ? 'M' + Array.from({ length: 160 }, (_, i) => { const p = t.getPointAtLength(far * i / 159); return p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join('L') : ''); const p = pos(at); $('hiker').setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y - 11).toFixed(1)}) scale(1.15)`);
  }
  let month = null; // first day of the month on show, null for the current one
  function plan() {
    const now = shift(new Date(), 0), at = {}; let first = now; ALL.filter(l => !l.free && isDone(l)).forEach(l => { const s = saved[l.id], d = shift(new Date(s.d || s.t || Date.now()), 0); (at[iso(d)] = at[iso(d)] || []).push(l); if (d < first) first = d; });
    Object.values(at).forEach(L => L.sort((x, y) => (saved[x.id].d || 0) - (saved[y.id].d || 0)));
    const next = real.find(l => !isDone(l)), today = at[iso(now)] || [], m = month || new Date(now.getFullYear(), now.getMonth(), 1), end = new Date(m.getFullYear(), m.getMonth() + 1, 0);
    let streak = 0; for (let d = today.length ? now : shift(now, -1); at[iso(d)]; d = shift(d, -1)) streak++;
    const days = Object.keys(at).length, L = real.filter(isDone).length, Q = HUB.filter(isDone).length; $('stats').innerHTML = [[L, L === 1 ? 'lecture' : 'lectures'], [Q, Q === 1 ? 'question' : 'questions'], [days, days === 1 ? 'study day' : 'study days'], [streak, streak === 1 ? 'day in a row' : 'days in a row']].map(([n, t]) => `<span><b>${n}</b>${t}</span>`).join('');
    let h = DAY.map(x => `<div class="wd">${x}</div>`).join('');
    for (let c = shift(m, -wd(m)), stop = shift(end, 6 - wd(end)); c <= stop; c = shift(c, 1)) { const a = at[iso(c)] || [], t = iso(c) === iso(now), out = c.getMonth() !== m.getMonth(); h += `<div class="${a.length || t ? '' : 'none'}${t ? ' is' : ''}${out ? ' out' : ''}"><span class="d"><span class="m">${nice(c, { weekday: 'short' })} </span>${c.getDate() === 1 ? nice(c, { day: 'numeric', month: 'short' }) : c.getDate()}${c.getDate() === 1 ? '' : `<span class="m"> ${nice(c, { month: 'short' })}</span>`}${t ? ' today' : ''}</span>${a.map(l => `<button data-l="${l.id}" style="--c:${l.f ? FIELDS[l.f].col : CHAPTERS[l.ch].col}" class="ok">${l.f ? '' : l.no + '. '}${esc(l.name)}</button>`).join('')}${t && next ? `<button data-l="${next.id}" class="nx">Next: ${next.no}. ${esc(next.name)}</button>` : ''}</div>`; }
    $('cal').innerHTML = h; $('cal').querySelectorAll('button').forEach(b => b.onclick = () => open(b.dataset.l)); $('mname').textContent = nice(m, { month: 'long', year: 'numeric' });
    $('mprev').disabled = m <= new Date(first.getFullYear(), first.getMonth(), 1); $('mnext').disabled = m >= new Date(now.getFullYear(), now.getMonth(), 1); const go = n => () => { month = new Date(m.getFullYear(), m.getMonth() + n, 1); if (iso(month) === iso(new Date(now.getFullYear(), now.getMonth(), 1))) month = null; plan(); }; $('mprev').onclick = go(-1); $('mnext').onclick = go(1);
    $('when').textContent = `Today, ${nice(now)}`; const tl = today.length ? ` You finished ${today.length} today.` : '';
    if (next) { const s = saved[next.id]; $('tname').textContent = next.name; $('tinfo').textContent = `Lecture ${next.no} of ${real.length}, about 25 to 35 minutes.${tl}`; $('go1').textContent = s && (s.code || s.plan) ? 'Continue lecture ' + next.no : 'Start lecture ' + next.no; $('go1').onclick = () => open(next.id); }
    else { $('tname').textContent = 'Summit reached'; $('tinfo').textContent = 'All 28 lectures are done. The question hub has more to solve.'; $('go1').textContent = 'Open the question hub'; $('go1').onclick = openHub; }
    map(next);
    $('camps').querySelector('ol').innerHTML = CHAPTERS.map((c, i) => { const L = real.filter(l => l.ch === i); return `<li style="--c:${c.col}"><b>${esc(c.name)}</b><p>${esc(c.can)}</p><small>${L.filter(isDone).length} of ${L.length} done</small></li>`; }).join('');
  }
  const openPlan = () => { month = null; show('plan'); plan(); $('plan').scrollTop = 0; if (location.hash !== '#map') history.replaceState(null, '', '#map'); };

  // ---------- question hub ----------
  const ART = {
    math: '<rect width="300" height="120" fill="#4d8fe0"/><path d="M0 96h300M44 0v120" stroke="#ffffff66" stroke-width="2"/><path d="M44 96C110 92 150 74 180 46s50-34 120-40v90z" fill="#ffffff33"/><path d="M44 96C110 92 150 74 180 46s50-34 120-40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M180 46v50h52" fill="none" stroke="#ffd23f" stroke-width="4"/><circle cx="180" cy="46" r="8" fill="#ffd23f"/><circle cx="96" cy="38" r="22" fill="none" stroke="#fff" stroke-width="5"/><path d="M96 38l15-15" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>',
    fin: '<rect width="300" height="120" fill="#f4b41a"/><path d="M0 104h300v16H0z" fill="#c98a08"/>' + [[52, 2], [112, 4], [172, 3], [232, 6]].map(([x, n]) => Array.from({ length: n }, (_, i) => `<g transform="translate(${x} ${98 - i * 14})"><path d="M-24 0v8c0 5 48 5 48 0V0z" fill="#d6950d"/><ellipse rx="24" ry="7" fill="#fff0b8"/></g>`).join('')).join(''),
    env: '<rect width="300" height="120" fill="#8fd6cf"/><circle cx="246" cy="28" r="15" fill="#fff3c4"/><path d="M0 72 60 34l42 30 52-44 60 50 40-18 46 26v60H0z" fill="#2f9d92"/><path d="M0 92c60-20 110 4 160-8s90-14 140 2v34H0z" fill="#167a74"/><path d="M150 66c30 14-34 22 6 32s10 14-22 22h92c10-14-20-16-30-26s18-18-46-28z" fill="#e6fbff"/><path d="M52 92l12-34 12 34zM76 98l9-26 9 26zM262 94l11-32 11 32z" fill="#0b4a50"/>'
  };
  let field = '';
  function hub() {
    $('fields').innerHTML = Object.entries(FIELDS).map(([k, F]) => { const L = HUB.filter(q => q.f === k); return `<button data-f="${k}" aria-pressed="${field === k}"><svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[k]}</svg><span><b>${esc(F.name)} <small lang="zh">${esc(F.zh)}</small></b>${esc(F.about)}<i>${L.filter(isDone).length} of ${L.length} solved</i></span></button>`; }).join('');
    $('fields').querySelectorAll('button').forEach(b => b.onclick = () => { field = field === b.dataset.f ? '' : b.dataset.f; hub(); $('fields').querySelector(`[data-f="${b.dataset.f}"]`).focus({ preventScroll: true }); });
    const lv = $('flv').value, st = $('fst').value, s = $('fse').value.trim().toLowerCase(), L = HUB.filter(q => (!field || q.f === field) && (!lv || q.lv === +lv) && (!st || (st === 'done') === isDone(q)) && (!s || [q.name, q.task, ...q.story, ...q.w.flat(), FIELDS[q.f].name, FIELDS[q.f].zh].join(' ').toLowerCase().includes(s))).sort((a, b) => field ? a.lv - b.lv : a.lv - b.lv || HUB.indexOf(a) - HUB.indexOf(b));
    $('fno').textContent = `${L.length} ${L.length === 1 ? 'question' : 'questions'}`;
    $('cards').innerHTML = L.map(q => { const v = saved[q.id], t = LESSONS.find(x => x.id === q.les); return `<button data-q="${q.id}" style="--c:${FIELDS[q.f].col}"><span class="top"><span>${esc(FIELDS[q.f].name)}</span><span class="peaks" role="img" aria-label="Level ${q.lv} of 3">${[1, 2, 3].map(i => `<svg viewBox="0 0 20 15" class="${i <= q.lv ? 'on' : ''}"><path d="M0 15 10 0l10 15z"/></svg>`).join('')}</span></span><b>${esc(q.name)}</b><span class="pt">Best after lecture ${t.no}, ${esc(t.name)}</span>${isDone(q) ? '<span class="st">Solved</span>' : v && (v.code || v.plan) ? '<span class="st">Started</span>' : ''}</button>`; }).join('') || '<p>No question fits these filters.</p>';
    $('cards').querySelectorAll('button').forEach(b => b.onclick = () => open(b.dataset.q));
  }
  const openHub = () => { show('hub'); hub(); $('hub').scrollTop = 0; if (innerWidth < 641) scrollTo(0, 0); if (location.hash !== '#hub') history.replaceState(null, '', '#hub'); };
  ['flv', 'fst'].forEach(k => { $(k).onchange = hub; }); $('fse').oninput = hub; $('hubb').onclick = openHub;

  // ---------- buttons ----------
  $('planb').onclick = openPlan; $('run').onclick = run; $('check').onclick = check; $('watch').onclick = watch; $('pick').onchange = e => open(e.target.value); $('prev').onclick = () => open(home(cur)[home(cur).indexOf(cur) - 1].id); $('next').onclick = () => open(home(cur)[home(cur).indexOf(cur) + 1].id); $('tabs').onclick = e => { if (e.target.dataset.t) tab(e.target.dataset.t); };
  const tip = s => { $('tip').firstChild.textContent = s; $('tip').hidden = false; };
  $('hint').onclick = () => { if (cur.f) { shown++; hintList(); $('hintlist').lastChild.scrollIntoView({ block: 'nearest' }); return; } const n = steps(); if (n < 0) return; hinted = n; tip(cur.steps[n][2]); $('sol').textContent = 'Show solution'; };
  $('sol').onclick = () => { const on = $('sol').textContent === 'Hide solution'; hinted = -1; tip(cur.sol); $('tip').hidden = on; $('sol').textContent = on ? 'Show solution' : 'Hide solution'; };
  $('reset').onclick = () => { const old = code(); if (old === cur.start) return; put(cur.start); $('out').innerHTML = '<p>Back to the starting code. <button id="undo">Undo</button></p>'; $('undo').onclick = () => { put(old); $('out').innerHTML = '<p>Your code is back.</p>'; }; };
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.defaultPrevented && !$('desk').hidden) { e.preventDefault(); run(); } });
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'map') openPlan(); else if (h === 'hub') openHub(); else if (ALL.some(l => l.id === h)) open(h); });

  // ---------- keep each person's work with the page ----------
  function push(id) { dirty.add(id); clearTimeout(sendTimer); sendTimer = setTimeout(flush, 1500); }
  async function flush() { if (!store || sending || !dirty.size) return; sending = true; const id = [...dirty][0]; dirty.delete(id); let ok = true; try { const s = saved[id]; await store(id).set({ code: typeof s.code === 'string' ? s.code : null, plan: s.plan || '', done: !!s.done, d: s.d || 0, dt: s.dt || 0, t: s.t || 0 }); } catch (e) { ok = false; dirty.add(id); } sending = false; if (dirty.size) sendTimer = setTimeout(flush, ok ? 200 : 15000); }
  // join two copies of one lecture: the newer code wins, and separately the newer change to "done"
  const join = (m, v) => { const n = (v.t || 0) > (m.t || 0) ? v : m, k = x => x.dt || x.d || 0, f = k(v) > k(m) ? v : m; return { code: typeof n.code === 'string' ? n.code : undefined, plan: n.plan, t: n.t || 0, done: !!f.done, d: f.d || 0, dt: f.dt || 0 }; };
  const same = (x, y) => (x.t || 0) === (y.t || 0) && !!x.done === !!y.done && (x.d || 0) === (y.d || 0);
  let joining = false;
  async function connect() {
    if (store || joining || !window.claude || !claude.use) return; joining = true;
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = db && user && await user.id(); if (!id) return;
      const col = db.collection('data/users/' + id); let snap = await col.get(); for (let i = 0; i < 5 && snap.metadata && snap.metadata.fromCache; i++) { await new Promise(r => setTimeout(r, 1500)); snap = await col.get(); } if (snap.metadata && snap.metadata.fromCache) return;
      const seen = new Set(); let fresh = false; snap.docs.forEach(x => { const v = x.data(), m = saved[x.id] || {}, j = join(m, v); seen.add(x.id); if (x.id === (cur && cur.id) && j.t !== (m.t || 0) && !touched.has(x.id)) fresh = true; saved[x.id] = j; if (!same(j, v)) dirty.add(x.id); });
      Object.keys(saved).forEach(k => { if (!seen.has(k)) dirty.add(k); }); store = k => db.doc('data/users/' + id + '/' + k); if (fresh && !$('desk').hidden) open(cur.id); local(); refresh(); flush();
    } catch (e) { } finally { joining = false; if (!store) setTimeout(connect, 30000); }
  }
  // another tab changed something, a new day began, or the person came back to this tab
  addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { const w = JSON.parse(e.newValue).work || {}; for (const k in w) { const j = join(saved[k] || {}, w[k]); if (cur && k === cur.id && !$('desk').hidden && saved[k]) { j.code = saved[k].code; } saved[k] = j; } refresh(); } catch (x) { } });
  let day = iso(new Date()); const newDay = () => { if (iso(new Date()) !== day) { day = iso(new Date()); refresh(); } }; setInterval(newDay, 30000);
  addEventListener('focus', newDay); document.addEventListener('visibilitychange', () => { if (!document.hidden) { newDay(); connect(); } });
  const start = d => { if (d && d.work) for (const k in d.work) if (!saved[k] || (d.work[k].t || 0) >= (saved[k].t || 0)) saved[k] = d.work[k]; local(); const h = location.hash.slice(1); if (ALL.some(l => l.id === h)) open(h); else { cur = real.find(l => !isDone(l)) || LESSONS[0]; $('prev').disabled = cur === LESSONS[0]; list(); h === 'hub' ? openHub() : openPlan(); } connect(); };
  const hot = window.claude && claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ work: saved })); if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
