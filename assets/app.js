const $ = id => document.getElementById(id); const stages = ['位の意味', '10倍・20倍', '分けて計算', '面積モデル', '筆算の意味', 'まちがい探し', '筆算チャレンジ', '3けたへ']; const shorts = ['位', '10倍', '分ける', '面積', '筆算', '発見', '挑戦', '3けた']; const Q = [];
function eq(s, title, prompt, rows, answers, hints, extra = {}) { Q.push({ s, title, prompt, rows, answers, hints, ...extra }) }
const E = (...r) => r;
eq(0, '十の位を見つけよう', '十の位と一の位に分けよう。', E('34 = {0} + 4'), [30], ['34は、3つの十と4つの一。', '十が3つでいくつ？']);
eq(0, '一の位を見つけよう', '残りはいくつかな？', E('56 = 50 + {0}'), [6], ['50は十の位の数。']);
eq(0, '百・十・一', '百の位、十の位、一の位の順に書こう。', E('247 = {0} + {1} + {2}'), [200, 40, 7], ['左から百、十、一。', '2は百が2つという意味。']);
for (const [n, a, place] of [[43, 40, '十'], [345, 40, '十'], [453, 400, '百']]) eq(0, '4はどんな数？', `${n} の中の「4」が表す数は？`, E(`${n} の 4 → {0}`), [a], [`4は${place}の位にいるよ。`]);
for (const [a, b] of [[3, 2], [3, 20], [30, 2], [30, 20], [23, 2], [23, 20]]) eq(1, '数の大きさを考えよう', '0の数だけでなく、位の意味を考えてね。', E(`${a} × ${b} = {0}`), [a * b], [b >= 10 ? `${b}は十が${b / 10}つ。` : a >= 10 ? `${a}を${b}つ分と考えよう。` : '同じ数をたしてみよう。', a >= 10 && b >= 10 ? '十×十は百になるよ。' : b >= 10 ? 'まず一の位の数でかけて、その答えを10倍しよう。' : '十と一に分けてもいいよ。']);
eq(2, '十と一に分ける', 'それぞれの積を求めよう。', E('24 × 3', '= 20 × 3 + 4 × 3', '= {0} + {1}', '= {2}'), [60, 12, 72], ['20が3つ、4が3つ。']);
eq(2, 'かける数を分ける', '12を10と2に分けて考えよう。', E('13 × 12', '= 13 × 10 + 13 × 2', '= {0} + {1}', '= {2}'), [130, 26, 156], ['13が10こ分と2こ分。']);
eq(2, '自分で分けよう', '23を十の位、一の位の順に分けよう。', E('24 × 23', '= 24 × {0} + 24 × {1}', '= {2} + {3}', '= {4}'), [20, 3, 480, 72, 552], ['23は十が2つと一が3つ。', '24×20と24×3を別々に計算。']);
eq(2, '分け方を考えよう', '14を十の位、一の位の順に分けて計算。', E('32 × 14', '= 32 × {0} + 32 × {1}', '= {2} + {3}', '= {4}'), [10, 4, 320, 128, 448], ['かける数を分けても、合わせれば同じ答え。']);
for (const [a, b] of [[12, 13], [24, 32], [36, 25]]) { let x = a - a % 10, y = a % 10, u = b - b % 10, v = b % 10; eq(3, '4つの部分に分けよう', '長方形を4つに分けた図だよ。全部の部分を計算しよう。', E(`${a} × ${b} = {4}`), [x * u, y * u, x * v, y * v, a * b], ['上と左の数をそれぞれかけよう。', '4つの部分の積を全部たそう。'], { area: [x, y, u, v] }) }
function written(s, a, b, mode = 'full') { const ds = String(b).split('').reverse().map(Number); const vals = ds.map((d, i) => a * d * 10 ** i); let answers = []; let wr = vals.map((val, i) => { const chars = String(a * ds[i]).split(''); const inds = chars.map(c => { answers.push(+c); return answers.length - 1 }); return { inds, shift: i, label: mode === 'meaning' ? `${a} × ${ds[i] * 10 ** i}` : '' } }); let final = String(a * b).split('').map(c => { answers.push(+c); return answers.length - 1 }); eq(s, mode === 'meaning' ? '筆算の一行ずつの意味' : '筆算で計算しよう', mode === 'meaning' ? '右の式が表す数を考えて、1マスに1けたずつ入れよう。' : '1マスに1けたずつ。位をそろえて計算しよう。', [], answers, [`${b}の一の位から、${a}にかけよう。`, '十の位の部分積は10倍、百の位は100倍。最後に部分積をたそう。'], { written: { a, b, wr, final, cols: Math.max(String(a * b).length, String(a).length, String(b).length, ds.length), mode } }) }
written(4, 23, 12, 'meaning'); written(4, 24, 13, 'meaning'); written(4, 32, 21, 'meaning');
eq(5, 'まちがいを発見！', '2行目の本当の値と正しい答えを入れよう。', E('23 × 10 = {0}', '23 × 14 = {1}'), [230, 322], ['2行目は23×1ではなく、23×10。'], { example: '   23\n×  14\n─────\n   92\n+  23\n─────\n  115' });
eq(5, '行の順番に注意！', '1行目と2行目の正しい値、そして答えを入れよう。', E('32 × 3 = {0}', '32 × 20 = {1}', '32 × 23 = {2}'), [96, 640, 736], ['一の位の3と、十の位の2が表す20を区別しよう。'], { example: '   32\n×  23\n─────\n   64\n+ 96 \n─────\n 1024' });
eq(5, 'どっちの順番でもいい？', 'Aさん：23×10を先に計算。Bさん：23×4を先に計算。二人とも最後にたしたよ。', E('正しい人は？ {0}'), [3], ['たし算は順番を変えても答えが同じ。'], { note: '1 = Aさんだけ　2 = Bさんだけ　3 = 二人とも' });
for (const [a, b] of [[12, 23], [21, 34], [16, 13], [24, 32], [47, 36], [68, 57], [35, 20], [40, 23], [99, 99]]) written(6, a, b);
for (const [a, b] of [[123, 12], [23, 123], [24, 103], [24, 132]]) { const vals = String(b).split('').map((d, i) => Number(d) * 10 ** (String(b).length - i - 1)); let ans = []; let r = [`${a} × ${b}`]; r.push('= ' + vals.map((v, i) => `${a} × {${i}}`).join(' + ')); ans.push(...vals); r.push('= ' + vals.map((v, i) => `{${i + vals.length}}`).join(' + ')); ans.push(...vals.map(v => a * v)); r.push(`= {${ans.length}}`); ans.push(a * b); eq(7, '3けたでも同じしくみ', 'かける数を大きい位から分けよう。0の位も忘れずに。', r, ans, ['百、十、一の位に分けると今までと同じ。', 'それぞれの部分積を求めて全部たそう。']) }
const key = 'kakesan-run-v2';
const emptyRecord = () => ({ done: [], attempts: {}, hints: {} });
const fresh = () => ({ at: 0, ...emptyRecord(), sound: false, history: emptyRecord() });
let state = fresh(); try { let t = JSON.parse(localStorage.getItem(key)); if (t && Array.isArray(t.done) && Number.isInteger(t.at) && t.at >= 0 && t.at < Q.length) state = { ...state, ...t } } catch { }; let solved = false, hintN = 0, lastCheer = -1, toastTimer, cheerTimer; const save = () => { try { localStorage.setItem(key, JSON.stringify(state)) } catch { } };
function blank(i, digit = false, answer) { let el = document.createElement('input'); el.className = 'blank' + (!digit && String(answer).length >= 4 ? ' wide' : ''); el.type = 'text'; el.inputMode = 'numeric'; el.autocomplete = 'off'; el.setAttribute('aria-label', `空欄 ${i + 1}`); el.dataset.i = i; if (digit) { el.maxLength = 1; el.dataset.digit = '1' } el.addEventListener('input', () => { el.value = el.value.replace(/[０-９]/g, c => String(c.charCodeAt(0) - 65296)).replace(/\D/g, '').slice(0, digit ? 1 : 7); el.classList.remove('bad', 'good'); if (digit && el.value) { let all = fields(), n = all.indexOf(el); if (all[n + 1]) all[n + 1].focus() } }); return el }
function fields() { return [...$('work').querySelectorAll('input')].sort((a, b) => +a.dataset.i - +b.dataset.i) }

$('work').addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const horizontal = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
    const vertical = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
    if (!horizontal && !vertical) return;

    const inputs = fields().filter(input => !input.disabled);
    const index = inputs.indexOf(event.target);
    if (index === -1) return;

    const source = event.target.getBoundingClientRect();
    let target;
    let nearestRow = Infinity;
    let nearestColumn = Infinity;
    for (const input of inputs) {
        if (input === event.target) continue;
        const rect = input.getBoundingClientRect();
        const dx = (rect.left + rect.width / 2) - (source.left + source.width / 2);
        const dy = (rect.top + rect.height / 2) - (source.top + source.height / 2);
        const sameRow = Math.abs(dy) < Math.min(rect.height, source.height) / 2;
        const column = horizontal ? dx * horizontal : Math.abs(dx);
        const row = dy * vertical;
        if (horizontal ? !sameRow || column <= 0 : sameRow || row <= 0) continue;
        if (row < nearestRow || (row === nearestRow && column < nearestColumn)) {
            target = input;
            nearestRow = row;
            nearestColumn = column;
        }
    }

    // Let horizontal keys continue in answer order when the layout wraps.
    if (!target && horizontal) target = inputs[index + horizontal];
    if (!target) return;
    event.preventDefault();
    target.focus();
});

function addEq(row, root, answers) { let r = document.createElement('div'); r.className = 'eq'; for (let part of row.split(/(\{\d+\})/)) { let m = part.match(/^\{(\d+)\}$/); if (m) r.append(blank(+m[1], false, answers[+m[1]])); else if (part) { let span = document.createElement('span'); span.textContent = part; r.append(span) } } root.append(r) }
function showWritten(q, root) { let w = q.written; let box = document.createElement('div'); box.className = 'written'; box.style.setProperty('--cols', w.cols); function row(items, symbol = '', line = false) { let r = document.createElement('div'); r.className = 'wrow' + (line ? ' line' : ''); let a = document.createElement('span'); a.className = 'symbol'; a.textContent = symbol; r.append(a); for (let j = 0; j < w.cols - items.length; j++)r.append(document.createElement('span')); for (let it of items) { if (it instanceof HTMLElement) r.append(it); else { let d = document.createElement('span'); d.className = 'digit'; d.textContent = it; r.append(d) } } box.append(r) } let places = ['一', '十', '百', '千', '万', '十万'].slice(0, w.cols).reverse().map(x => { let t = document.createElement('span'); t.className = 'place'; t.textContent = x + 'の位'; return t }); row(places); row(String(w.a).split('')); row(String(w.b).split(''), '×'); w.wr.forEach((r, i) => { let items = r.inds.map(n => blank(n, true)); for (let j = 0; j < r.shift; j++) { let zero = document.createElement('span'); zero.className = 'fixed'; zero.textContent = '0'; zero.title = '位をそろえるための0'; items.push(zero) } if (r.label) { let label = document.createElement('div'); label.className = 'wlabel'; label.textContent = r.label; box.append(label) } row(items, i === w.wr.length - 1 && i > 0 ? '+' : '', i === 0) }); row(w.final.map(n => blank(n, true)), '', true); root.append(box); let tip = document.createElement('p'); tip.className = 'prompt'; tip.textContent = 'うすい0は位をそろえる目印。学校の筆算では省略してもいいよ。'; root.append(tip) }
const stageItems = stages.map((_, stage) => Q.flatMap((q, i) => q.s === stage ? [i] : []));
const stageFills = stageItems.map(() => {
    const track = document.createElement('span');
    const fill = document.createElement('i');
    track.append(fill);
    $('stageProgress').append(track);
    return fill;
});

function progress() {
    const count = state.done.length;
    const fraction = count / Q.length;
    $('counter').textContent = `正解済み ${count} / ${Q.length}問`;
    $('percent').textContent = Math.round(fraction * 100) + '%';
    $('stageProgress').setAttribute('aria-valuemax', Q.length);
    $('stageProgress').setAttribute('aria-valuenow', count);
    $('runner').style.transform = `translate(${38 + 463 * fraction}px,161px)`;
    $('scene').classList.toggle('finished', count === Q.length);
    $('stages').replaceChildren();
    let unlocked = true;
    stageItems.forEach((items, stage) => {
        const completed = items.filter(i => state.done.includes(i)).length;
        const passed = completed === items.length;
        const active = Q[state.at].s === stage;
        stageFills[stage].style.width = `${completed / items.length * 100}%`;

        const button = document.createElement('button');
        button.type = 'button';
        button.innerHTML = `${stage + 1}<small>${shorts[stage]}</small>`;
        button.className = active ? 'active' : passed ? 'passed' : '';
        button.setAttribute('aria-label', `${stages[stage]} 正解済み ${completed}/${items.length}問`);
        if (active) button.setAttribute('aria-current', 'step');
        button.disabled = !unlocked;
        button.onclick = () => {
            state.at = items.find(i => !state.done.includes(i)) ?? items[0];
            save();
            render();
        };
        $('stages').append(button);
        unlocked = unlocked && passed;
    });
}
function render() {
    clearTimeout(cheerTimer); clearTimeout(toastTimer); $('cheer').setAttribute('hidden', ''); $('burst').hidden = true; const q = Q[state.at]; solved = false; hintN = 0; $('eyebrow').textContent = `ステージ ${q.s + 1} / ${stages.length}　・　第 ${state.at + 1} 問`; $('questionTitle').textContent = q.title; $('prompt').textContent = q.prompt; $('work').replaceChildren(); $('feedback').textContent = ''; $('feedback').className = 'feedback'; $('hint').hidden = true; $('check').hidden = false; $('next').hidden = true; $('hintBtn').disabled = false; $('form').hidden = false; let old = $('panel').querySelector('.finishpanel'); if (old) old.remove(); $('eyebrow').hidden = $('questionTitle').hidden = $('prompt').hidden = false;
    renderWork(q, $('work'));
    progress();
    if (state.done.length === Q.length) {
        finish();
        return;
    }
    fields()[0]?.focus();
}
function renderWork(q, root) {
    if (q.example) { let ex = document.createElement('div'); ex.className = 'example'; ex.textContent = q.example; root.append(ex) } if (q.note) { let note = document.createElement('p'); note.className = 'prompt'; note.textContent = q.note; root.append(note) } if (q.area) { let [x, y, u, v] = q.area, g = document.createElement('div'); g.className = 'area';['', x, y, u, 0, 1, v, 2, 3].forEach((n, i) => { let t = document.createElement('div'); if ([4, 5, 7, 8].includes(i)) { t.className = 'tile'; let factors = [[x, u], [y, u], [x, v], [y, v]][n]; let cap = document.createElement('span'); cap.textContent = factors.join(' × '); t.append(cap, blank(n, false, q.answers[n])) } else { t.className = 'axis'; t.textContent = n } g.append(t) }); root.append(g) } if (q.written) showWritten(q, root); let equations = document.createElement('div'); equations.className = 'equations'; q.rows.forEach(r => addEq(r, equations, q.answers)); root.append(equations);
}
const cheers = ['いいぞ！その調子！', 'あせらずいこう！', 'ナイスチャレンジ！', 'もう一回、いける！', '見直し、かっこいい！', '待ってるよー！', '考える力、育ってる！', '一緒にゴールしよう！', 'おっ！発見のチャンス！', '君のバトン、楽しみ！'];
function showCheer() { let i = Math.floor(Math.random() * cheers.length); if (i === lastCheer) i = (i + 1) % cheers.length; lastCheer = i; $('bubble').textContent = cheers[i]; $('cheer').removeAttribute('hidden'); $('cheer').classList.remove('pop'); void $('cheer').getBoundingClientRect(); $('cheer').classList.add('pop'); clearTimeout(cheerTimer); cheerTimer = setTimeout(() => $('cheer').setAttribute('hidden', ''), 5000) }
let audio; function play(ok) { if (!state.sound) return; try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume().catch(() => { }); let notes = ok ? [523, 659, 784] : [392, 440]; notes.forEach((f, i) => { let o = audio.createOscillator(), g = audio.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, audio.currentTime + i * .1); g.gain.exponentialRampToValueAtTime(.09, audio.currentTime + i * .1 + .02); g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + i * .1 + .16); o.connect(g).connect(audio.destination); o.start(audio.currentTime + i * .1); o.stop(audio.currentTime + i * .1 + .18) }) } catch { } }
$('form').addEventListener('submit', e => { e.preventDefault(); if (solved) return; let q = Q[state.at], fs = fields(); if (fs.some(x => !x.value)) { let first = fs.find(x => !x.value); first.focus(); $('feedback').textContent = 'まだ空いているマスがあるよ。'; $('feedback').className = 'feedback retry'; return } let ok = fs.every((x, i) => Number(x.value) === q.answers[i]); fs.forEach((x, i) => { let good = Number(x.value) === q.answers[i]; x.classList.toggle('good', good); x.classList.toggle('bad', !good); if (ok) x.disabled = true }); if (ok) { solved = true; $('cheer').setAttribute('hidden', ''); let newly = !state.done.includes(state.at); if (newly) state.done.push(state.at); $('feedback').textContent = 'せいかい！ ' + (newly ? 'ゴールに一歩近づいたよ！' : 'もう一度できたね！'); $('feedback').className = 'feedback ok'; $('check').hidden = true; $('next').hidden = false; $('next').textContent = state.done.length === Q.length ? 'ゴール！ →' : 'つぎへ →'; $('hintBtn').disabled = true; $('burst').textContent = newly ? 'ナイス！ +1' : 'ナイス！'; $('burst').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('burst').hidden = true, 1600); play(true); save(); progress(); $('next').focus({ preventScroll: true }) } else { state.attempts[state.at] = (state.attempts[state.at] || 0) + 1; save(); $('feedback').textContent = '色のついたマスをもう一度見てみよう。'; $('feedback').className = 'feedback retry'; showCheer(); play(false); let bad = fs.find(x => x.classList.contains('bad')); if (bad) { bad.focus({ preventScroll: true }); bad.select() } } });
$('next').onclick = () => { if (!solved) return; if (state.done.length === Q.length) { finish(); return } let n = Q.findIndex((q, j) => j > state.at && !state.done.includes(j)); if (n < 0) n = Q.findIndex((q, j) => !state.done.includes(j)); state.at = n; save(); render() }; $('hintBtn').onclick = () => { let q = Q[state.at]; state.hints[state.at] = (state.hints[state.at] || 0) + 1; save(); $('hint').hidden = false; $('hint').textContent = 'ヒント：' + q.hints[Math.min(hintN, q.hints.length - 1)]; hintN++ };
function finish() { $('form').hidden = true; $('eyebrow').hidden = $('questionTitle').hidden = $('prompt').hidden = true; if ($('panel').querySelector('.finishpanel')) return; let box = document.createElement('div'); box.className = 'finishpanel'; box.innerHTML = '<strong>🏁 ゴール！</strong><h2>駆け算クリア！</h2><p>38問、最後まで考えぬいたね。<br>かけ算のしくみを自分の力で見つけたよ！</p><div class="actions"><button id="finishReport" class="outline">学習記録</button><button id="again" class="primary">もう一度走る</button></div>'; $('panel').append(box); $('finishReport').onclick = report; $('again').onclick = resetConfirm; progress() }
function dialog(content) { $('dialogBody').innerHTML = content; if (!$('dialog').open) $('dialog').showModal() }
function learningRecord() {
    const record = {
        done: [...new Set([...state.history.done, ...state.done])],
        attempts: {},
        hints: {}
    };
    for (const field of ['attempts', 'hints']) {
        record[field] = { ...state.history[field] };
        for (const [i, count] of Object.entries(state[field])) {
            record[field][i] = (record[field][i] || 0) + count;
        }
    }
    return record;
}

function reviewQuestions() {
    const record = learningRecord();
    const answered = Q.map((q, i) => ({ q, i }))
        .filter(({ i }) => record.done.includes(i) || record.attempts[i] > 0);

    if (!answered.length) {
        dialog('<h2>もんだいを見直す</h2><p>答え合わせをしたもんだいが、ここに表示されるよ。</p>');
        return;
    }

    dialog('<h2>もんだいを見直す</h2><div id="questionHistory" class="question-history"></div>');
    const history = $('questionHistory');
    for (const { q, i } of answered) {
        const item = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = `第${i + 1}問　${q.title}（${record.done.includes(i) ? '正解済み' : '挑戦済み'}）`;
        const prompt = document.createElement('p');
        prompt.className = 'prompt';
        prompt.textContent = q.prompt;
        const answer = document.createElement('div');
        const label = document.createElement('p');
        label.textContent = '正しい答え';
        renderWork(q, answer);
        for (const input of answer.querySelectorAll('input')) {
            input.value = q.answers[input.dataset.i];
            input.readOnly = true;
            input.classList.add('good');
        }
        item.append(summary, prompt, label, answer);
        history.append(item);
    }
}
function report() {
    const record = learningRecord();
    const rows = stageItems.map((ids, stage) => {
        const correct = ids.filter(i => record.done.includes(i)).length;
        const retries = ids.reduce((sum, i) => sum + (record.attempts[i] || 0), 0);
        const hints = ids.reduce((sum, i) => sum + (record.hints[i] || 0), 0);
        return `<tr><td>${stages[stage]}</td><td>${correct}/${ids.length}</td><td>${retries}</td><td>${hints}</td></tr>`;
    }).join('');
    const review = Q.flatMap((q, i) =>
        record.attempts[i] || record.hints[i] ? [`第${i + 1}問（${q.title}）`] : []
    ).join('、');
    dialog(`<h2>学習記録</h2><p>これまでの挑戦をまとめた記録です。</p><table class="report"><thead><tr><th>ステージ</th><th>正解済</th><th>再挑戦</th><th>ヒント</th></tr></thead><tbody>${rows}</tbody></table><p>見直し候補：${review || 'まだありません。'}</p><p>记录只保存在当前浏览器。错误次数与提示使用次数并不等同于能力水平。</p>`);
}
function resetConfirm() {
    dialog('<h2>1問目からやり直す？</h2><p>これまでの学習記録を残して、1問目から始めるよ。</p><button id="confirmReset" class="primary">やり直す</button>');
    $('confirmReset').onclick = () => {
        state = { ...fresh(), sound: state.sound, history: learningRecord() };
        save();
        $('dialog').close();
        render();
    };
}
$('restart').onclick = resetConfirm;
$('reviewQuestions').onclick = reviewQuestions;
$('review').onclick = report; $('parents').onclick = () => { dialog('<h2>保護者の方へ</h2><p>全38問・8段階。まず位値、次に分配律、面積モデル、筆算、誤り発見、3桁への転移を学びます。正解まで何度でも挑戦できます。時間制限・減点はありません。</p><p>建议每天10～15分钟。遇到笔算错误时，请让孩子解释这一行实际乘以几。竖式中的浅色0是位值支架，可在学校格式中省略。</p><div class="actions"><button id="parentReport" class="outline">学習記録</button><button id="parentReset" class="outline">最初から</button></div>'); $('parentReport').onclick = report; $('parentReset').onclick = resetConfirm }; $('closeDialog').onclick = () => $('dialog').close(); function soundLabel() { $('sound').textContent = '音 ' + (state.sound ? 'ON' : 'OFF'); $('sound').setAttribute('aria-pressed', state.sound) } $('sound').onclick = () => { state.sound = !state.sound; save(); soundLabel(); if (state.sound) play(true) }; soundLabel(); render();
