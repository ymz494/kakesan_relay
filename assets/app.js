const $ = id => document.getElementById(id); const stages = ['位の意味', '10倍・20倍', '分けて計算', '面積モデル', '筆算の意味', 'まちがい探し', '筆算チャレンジ', '3けたへ']; const shorts = ['位', '10倍', '分ける', '面積', '筆算', '発見', '挑戦', '3けた'];
const key = 'kakesan-run-v2';
const emptyRecord = () => ({ done: [], attempts: {}, hints: {} });
const fresh = () => ({ at: 0, ...emptyRecord(), sound: false, set: 'base', archives: [] });

function recordsTogether(first, second) {
    const record = { done: [...new Set([...first.done, ...second.done])] };
    for (const field of ['attempts', 'hints']) {
        record[field] = { ...first[field] };
        for (const [i, count] of Object.entries(second[field])) {
            record[field][i] = (record[field][i] || 0) + count;
        }
    }
    return record;
}

function migrateProgress(saved) {
    // These question numbers changed meaning or difficulty in the first set.
    const changed = [29, 30];
    function select(record, keep) {
        return {
            done: record.done.filter(keep),
            attempts: Object.fromEntries(Object.entries(record.attempts).filter(([i]) => keep(Number(i)))),
            hints: Object.fromEntries(Object.entries(record.hints).filter(([i]) => keep(Number(i))))
        };
    }
    const history = saved.history || emptyRecord();
    const wasChanged = i => changed.includes(i);
    const unchanged = i => !wasChanged(i);
    const current = select(saved, unchanged);
    const nextUnsolved = changed.find(i => i <= saved.at && !current.done.includes(i));
    return {
        ...fresh(),
        ...current,
        at: nextUnsolved ?? saved.at,
        sound: saved.sound,
        archives: [
            ['legacy', select(recordsTogether(history, saved), wasChanged)],
            ['base', select(history, unchanged)]
        ]
    };
}

let state = fresh();
let Q = buildQuestions(state.set);
try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Array.isArray(saved.done) && Number.isInteger(saved.at) && saved.at >= 0 && saved.at < Q.length) {
        state = saved.set === undefined ? migrateProgress(saved) : { ...state, ...saved };
        if (state.set !== 'base') Q = buildQuestions(state.set);
    }
} catch { }
let solved = false, hintN = 0, lastCheer = -1, toastTimer, cheerTimer;
const save = () => { try { localStorage.setItem(key, JSON.stringify(state)) } catch { } };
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
function showWritten(q, root) {
    const w = q.written;
    const box = document.createElement('div');
    box.className = 'written';
    box.style.setProperty('--cols', w.cols);

    function row(items, symbol = '', line = false) {
        const r = document.createElement('div');
        r.className = 'wrow' + (line ? ' line' : '');
        const sign = document.createElement('span');
        sign.className = 'symbol';
        sign.textContent = symbol;
        r.append(sign);
        for (let i = items.length; i < w.cols; i++) r.append(document.createElement('span'));
        for (const item of items) {
            if (item instanceof HTMLElement) {
                r.append(item);
            } else {
                const digit = document.createElement('span');
                digit.className = 'digit';
                digit.textContent = item;
                r.append(digit);
            }
        }
        box.append(r);
    }

    const places = ['一', '十', '百', '千', '万', '十万'].slice(0, w.cols).reverse().map(name => {
        const place = document.createElement('span');
        place.className = 'place';
        place.textContent = name + 'の位';
        return place;
    });
    row(places);
    row(digits(w.a));
    row(digits(w.b), '×');
    w.wr.forEach((partial, i) => {
        if (partial.placeInput !== undefined) {
            const place = i === 0 ? '一の位' : '十の位';
            const label = document.createElement('label');
            label.className = 'wlabel wplace';
            const input = blank(partial.placeInput, true);
            input.setAttribute('aria-label', `${i + 1}行目、上の数の${place}`);
            label.append(`${i + 1}行目（${place}）　${w.b} × `, input);
            box.append(label);
        } else if (partial.label) {
            const label = document.createElement('div');
            label.className = 'wlabel';
            label.textContent = partial.label;
            box.append(label);
        }

        const items = partial.inds.map(index => blank(index, true));
        for (let j = 0; j < partial.shift; j++) {
            const zero = document.createElement('span');
            zero.className = 'fixed';
            zero.textContent = '0';
            zero.title = '位をそろえるための0';
            items.push(zero);
        }
        row(items, i === w.wr.length - 1 && i > 0 ? '+' : '', i === 0);
    });
    row(w.final.map(index => blank(index, true)), '', true);
    root.append(box);
    const tip = document.createElement('p');
    tip.className = 'prompt';
    tip.textContent = 'うすい0は位をそろえる目印。学校の筆算では省略してもいいよ。';
    root.append(tip);
}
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
function finish() { $('form').hidden = true; $('eyebrow').hidden = $('questionTitle').hidden = $('prompt').hidden = true; if ($('panel').querySelector('.finishpanel')) return; let box = document.createElement('div'); box.className = 'finishpanel'; box.innerHTML = `<strong>🏁 ゴール！</strong><h2>駆け算クリア！</h2><p>${Q.length}問、最後まで考えぬいたね。<br>かけ算のしくみを自分の力で見つけたよ！</p><div class="actions"><button id="finishReport" class="outline">学習記録</button><button id="again" class="primary">もう一度走る</button></div>`; $('panel').append(box); $('finishReport').onclick = report; $('again').onclick = resetConfirm; progress() }
function dialog(content) { $('dialogBody').innerHTML = content; if (!$('dialog').open) $('dialog').showModal() }
function recordsBySet() {
    const entries = new Map(state.archives);
    const previous = entries.get(state.set) || emptyRecord();
    entries.delete(state.set);
    entries.set(state.set, recordsTogether(previous, state));
    return entries;
}

function learningRecord() {
    return [...recordsBySet().values()].reduce(recordsTogether, emptyRecord());
}

function reviewQuestions() {
    const groups = [];
    for (const [set, record] of recordsBySet()) {
        if (!record.done.length && !Object.keys(record.attempts).length) continue;
        const questions = set === state.set ? Q : buildQuestions(set);
        groups.push({ set, record, questions });
    }

    if (!groups.length) {
        dialog('<h2>もんだいを見直す</h2><p>答え合わせをしたもんだいが、ここに表示されるよ。</p>');
        return;
    }

    dialog('<h2>もんだいを見直す</h2><div id="questionHistory" class="question-history"></div>');
    const history = $('questionHistory');
    groups.forEach(({ set, record, questions }, groupIndex) => {
        if (groups.length > 1) {
            const heading = document.createElement('h3');
            heading.textContent = set === state.set ? 'いまの問題セット' : `以前の問題セット ${groupIndex + 1}`;
            history.append(heading);
        }
        questions.forEach((q, i) => {
            if (!record.done.includes(i) && !record.attempts[i]) return;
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
        });
    });
}
function report() {
    const record = learningRecord();
    const rows = stageItems.map((ids, stage) => {
        const correct = ids.filter(i => record.done.includes(i)).length;
        const retries = ids.reduce((sum, i) => sum + (record.attempts[i] || 0), 0);
        const hints = ids.reduce((sum, i) => sum + (record.hints[i] || 0), 0);
        return `<tr><td>${stages[stage]}</td><td>${correct}/${ids.length}</td><td>${retries}</td><td>${hints}</td></tr>`;
    }).join('');
    const review = Q.flatMap((_, i) =>
        record.attempts[i] || record.hints[i] ? [`第${i + 1}問`] : []
    ).join('、');
    dialog(`<h2>学習記録</h2><p>これまでの挑戦をまとめた記録です。</p><table class="report"><thead><tr><th>ステージ</th><th>正解済</th><th>再挑戦</th><th>ヒント</th></tr></thead><tbody>${rows}</tbody></table><p>見直し候補：${review || 'まだありません。'}</p><p>记录只保存在当前浏览器。错误次数与提示使用次数并不等同于能力水平。</p>`);
}
function resetConfirm() {
    dialog('<h2>1問目から始める</h2><p>学習記録を残したまま、1問目から始めるよ。</p><div class="actions"><button id="confirmReset" class="outline">同じ問題でもう一度</button><button id="newSet" class="primary">新しい問題をつくる</button></div>');
    $('confirmReset').onclick = () => restart(state.set);
    $('newSet').onclick = () => {
        const used = recordsBySet();
        let set = seedCount + Math.floor(Math.random() * seedCount);
        while (used.has(set)) set = seedCount + ((set + 1) >>> 0);
        restart(set);
    };
}

function restart(set) {
    const records = recordsBySet();
    for (const [id, record] of records) {
        if (!record.done.length && !Object.keys(record.attempts).length && !Object.keys(record.hints).length) {
            records.delete(id);
        }
    }
    Q = buildQuestions(set);
    state = { ...fresh(), sound: state.sound, set, archives: [...records] };
    save();
    $('dialog').close();
    render();
}
$('restart').onclick = resetConfirm;
$('reviewQuestions').onclick = reviewQuestions;
$('review').onclick = report; $('parents').onclick = () => { dialog(`<h2>保護者の方へ</h2><p>全${Q.length}問・${stages.length}段階。まず位値、次に分配律、面積モデル、筆算、誤り発見、3桁への転移を学びます。正解まで何度でも挑戦できます。時間制限・減点はありません。</p><p>建议每天10～15分钟。遇到笔算错误时，请让孩子解释这一行实际乘以几。竖式中的浅色0是位值支架，可在学校格式中省略。</p><div class="actions"><button id="parentReport" class="outline">学習記録</button><button id="parentReset" class="outline">最初から</button></div>`); $('parentReport').onclick = report; $('parentReset').onclick = resetConfirm }; $('closeDialog').onclick = () => $('dialog').close(); function soundLabel() { $('sound').textContent = '音 ' + (state.sound ? 'ON' : 'OFF'); $('sound').setAttribute('aria-pressed', state.sound) } $('sound').onclick = () => { state.sound = !state.sound; save(); soundLabel(); if (state.sound) play(true) }; soundLabel(); render();
