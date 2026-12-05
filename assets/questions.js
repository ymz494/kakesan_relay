const digits = number => String(number).split('').map(Number);
const seedCount = 2 ** 32;
const range = (min, max) => Array.from({ length: max - min + 1 }, (_, i) => min + i);
const twoDigits = range(11, 69).filter(n => n % 10);
const threeDigits = range(111, 399).filter(n => n % 10 && Math.floor(n / 10) % 10);

function multiplicationCarries(number, digit) {
    let carry = 0;
    let count = 0;
    for (const place of digits(number).reverse()) {
        carry = Math.floor((place * digit + carry) / 10);
        count += Number(carry > 0);
    }
    return count;
}

function additionCarries(a, b) {
    let carry = 0;
    let count = 0;
    while (a || b) {
        carry = Math.floor((a % 10 + b % 10 + carry) / 10);
        count += carry;
        a = Math.floor(a / 10);
        b = Math.floor(b / 10);
    }
    return count;
}

function easyPartialProducts(number, places) {
    return digits(places).every(digit => multiplicationCarries(number, digit) <= 1);
}

function practiceCarries(top, bottom) {
    const [tens, ones] = digits(top);
    return multiplicationCarries(bottom, ones) + multiplicationCarries(bottom, tens)
        + additionCarries(bottom * ones, bottom * tens * 10);
}

function writtenQuestion(a, b, mode) {
    const split = mode === 'places' ? a : b;
    const factor = mode === 'places' ? b : a;
    const answers = [];
    const addAnswer = value => answers.push(value) - 1;
    const wr = digits(split).reverse().map((digit, shift) => ({
        shift,
        placeInput: mode === 'places' ? addAnswer(digit) : undefined,
        label: mode === 'meaning' ? `${factor} × ${digit * 10 ** shift}` : '',
        inds: digits(factor * digit).map(addAnswer)
    }));
    const final = digits(a * b).map(addAnswer);
    const placeHints = [
        `1行目は、下の${b}に上の${a}の一の位をかけよう。`,
        `2行目は、下の${b}に上の${a}の十の位をかけよう。十の位の分だから、一つ左にずらしてからたすよ。`
    ];
    return {
        title: mode === 'meaning' ? '筆算の一行ずつの意味' : mode === 'places' ? '一の位・十の位と筆算' : '筆算で計算しよう',
        prompt: mode === 'meaning' ? '右の式が表す数を考えて、1マスに1けたずつ入れよう。'
            : mode === 'places' ? '上の数を一の位、十の位の順に分けよう。各行で下の数にかける数字を入れてから、部分積を書こう。'
                : '1マスに1けたずつ。位をそろえて計算しよう。',
        rows: [],
        answers,
        hints: mode === 'places' ? placeHints : [
            `下の${b}の一の位から、上の${a}にかけよう。`,
            '十の位の部分積は10倍、百の位は100倍。最後に部分積をたそう。'
        ],
        written: { a, b, wr, final, cols: Math.max(final.length, digits(a).length, digits(b).length) }
    };
}

function buildQuestions(set) {
    const questions = [];
    const legacy = set === 'legacy';
    const generated = Number.isInteger(set);
    let randomState = set >>> 0;
    // A saved set number reproduces its questions for both progress and review.
    function choose(original, values) {
        if (!generated) return original;
        randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
        return values[Math.floor(randomState / seedCount * values.length)];
    }
    function pair(original, first, second, matches = easyPartialProducts) {
        if (!generated) return original;
        const candidates = first.flatMap(a => second.filter(b => matches(a, b)).map(b => [a, b]));
        return choose(original, candidates);
    }
    function eq(s, title, prompt, rows, answers, hints, extra = {}) {
        questions.push({ s, title, prompt, rows, answers, hints, ...extra });
    }
    function written(s, [a, b], mode) {
        questions.push({ s, ...writtenQuestion(a, b, mode) });
    }

    let a = choose(34, twoDigits);
    let b;
    let tens = a - a % 10;
    let ones = a % 10;
    eq(0, '十の位を見つけよう', '十の位と一の位に分けよう。', [`${a} = {0} + ${ones}`], [tens],
        [`${a}は、${tens / 10}つの十と${ones}つの一。`, `十が${tens / 10}つでいくつ？`]);

    a = choose(56, twoDigits);
    tens = a - a % 10;
    eq(0, '一の位を見つけよう', '残りはいくつかな？', [`${a} = ${tens} + {0}`], [a % 10], [`${tens}は十の位の数。`]);

    a = choose(247, threeDigits);
    const [hundredsDigit, tensDigit, onesDigit] = digits(a);
    eq(0, '百・十・一', '百の位、十の位、一の位の順に書こう。', [`${a} = {0} + {1} + {2}`],
        [hundredsDigit * 100, tensDigit * 10, onesDigit], ['左から百、十、一。', `${hundredsDigit}は百が${hundredsDigit}つという意味。`]);

    const target = choose(4, range(2, 8));
    const otherDigits = range(1, 9).filter(n => n !== target);
    for (const [original, width, place, name] of [[43, 2, 1, '十'], [345, 3, 1, '十'], [453, 3, 2, '百']]) {
        const n = generated ? Number(Array.from({ length: width }, (_, i) =>
            width - i - 1 === place ? target : choose(1, otherDigits)).join('')) : original;
        eq(0, `${target}はどんな数？`, `${n} の中の「${target}」が表す数は？`, [`${n} の ${target} → {0}`],
            [target * 10 ** place], [`${target}は${name}の位にいるよ。`]);
    }

    const [combined, times] = pair([23, 2], twoDigits, range(2, 4));
    const small = combined % 10;
    for (const [a, b] of [[small, times], [small, 10 * times], [10 * small, times],
        [10 * small, 10 * times], [combined, times], [combined, 10 * times]]) {
        eq(1, '数の大きさを考えよう', '0の数だけでなく、位の意味を考えてね。', [`${a} × ${b} = {0}`], [a * b], [
            b >= 10 ? `${b}は十が${b / 10}つ。` : a >= 10 ? `${a}を${b}つ分と考えよう。` : '同じ数をたしてみよう。',
            a >= 10 && b >= 10 ? '十×十は百になるよ。'
                : b >= 10 ? `まず${b / 10}をかけて、その答えを10倍しよう。` : '十と一に分けてもいいよ。'
        ]);
    }

    [a, b] = pair([24, 3], twoDigits, range(2, 4));
    tens = a - a % 10;
    ones = a % 10;
    eq(2, '十と一に分ける', 'それぞれの積を求めよう。', [`${a} × ${b}`, `= ${tens} × ${b} + ${ones} × ${b}`, '= {0} + {1}', '= {2}'],
        [tens * b, ones * b, a * b], [`${tens}が${b}つ、${ones}が${b}つ。`]);

    function decompose(s, [a, b], title, prompt, hints, showPlaces = false) {
        const values = digits(b).map((digit, i, places) => digit * 10 ** (places.length - i - 1));
        const answers = showPlaces ? [] : [...values];
        const split = values.map((value, i) => `${a} × ${showPlaces ? value : `{${i}}`}`);
        const products = values.map((_, i) => `{${i + answers.length}}`);
        answers.push(...values.map(value => a * value), a * b);
        eq(s, title, prompt, [`${a} × ${b}`, '= ' + split.join(' + '), '= ' + products.join(' + '), `= {${answers.length - 1}}`],
            answers, hints);
    }

    [a, b] = pair([13, 12], twoDigits, range(11, 19));
    decompose(2, [a, b], 'かける数を分ける', `${b}を10と${b % 10}に分けて考えよう。`,
        [`${a}が10こ分と${b % 10}こ分。`], true);
    [a, b] = pair([24, 23], twoDigits, twoDigits);
    decompose(2, [a, b], '自分で分けよう', `${b}を十の位、一の位の順に分けよう。`,
        [`${b}は十が${Math.floor(b / 10)}つと一が${b % 10}つ。`, `${a}×${b - b % 10}と${a}×${b % 10}を別々に計算。`]);
    [a, b] = pair([32, 14], twoDigits, twoDigits);
    decompose(2, [a, b], '分け方を考えよう', `${b}を十の位、一の位の順に分けて計算。`,
        ['かける数を分けても、合わせれば同じ答え。']);

    const smallFactors = twoDigits.filter(n => n < 35 && n % 10 <= 4);
    for (const original of [[12, 13], [24, 32], [36, 25]]) {
        [a, b] = pair(original, smallFactors, smallFactors);
        const [x, y, u, v] = [a - a % 10, a % 10, b - b % 10, b % 10];
        eq(3, '4つの部分に分けよう', '長方形を4つに分けた図だよ。全部の部分を計算しよう。',
            [`${a} × ${b} = {4}`], [x * u, y * u, x * v, y * v, a * b],
            ['上と左の数をそれぞれかけよう。', '4つの部分の積を全部たそう。'], { area: [x, y, u, v] });
    }

    for (const original of [[23, 12], [24, 13], [32, 21]]) {
        written(4, pair(original, smallFactors, smallFactors), 'meaning');
    }

    function incorrectExample(a, b, first, second, total) {
        const width = Math.max(String(a * b).length, String(total).length) + 1;
        const line = '─'.repeat(width + 1);
        return [` ${String(a).padStart(width)}`, `×${String(b).padStart(width)}`, line,
            ` ${String(first).padStart(width)}`, `+${String(second).padStart(width)}`, line,
            ` ${String(total).padStart(width)}`].join('\n');
    }

    [a, b] = pair([23, 14], twoDigits, range(12, 19));
    ones = b % 10;
    eq(5, 'まちがいを発見！', '2行目の本当の値と正しい答えを入れよう。',
        [`${a} × 10 = {0}`, `${a} × ${b} = {1}`], [a * 10, a * b], [`2行目は${a}×1ではなく、${a}×10。`],
        { example: incorrectExample(a, b, a * ones, a, a * ones + a) });

    [a, b] = pair([32, 23], twoDigits, twoDigits.filter(n => n >= 21 && n % 10 !== Math.floor(n / 10)));
    tens = b - b % 10;
    ones = b % 10;
    eq(5, '行の順番に注意！', '1行目と2行目の正しい値、そして答えを入れよう。',
        [`${a} × ${ones} = {0}`, `${a} × ${tens} = {1}`, `${a} × ${b} = {2}`],
        [a * ones, a * tens, a * b], [`一の位の${ones}と、十の位の${tens / 10}が表す${tens}を区別しよう。`],
        { example: incorrectExample(a, b, a * tens / 10, a * ones * 10, a * (tens / 10 + ones * 10)) });

    [a, b] = pair([23, 14], twoDigits, range(12, 19));
    eq(5, 'どっちの順番でもいい？', `Aさん：${a}×10を先に計算。Bさん：${a}×${b % 10}を先に計算。二人とも最後にたしたよ。`,
        ['正しい人は？ {0}'], [3], ['たし算は順番を変えても答えが同じ。'], { note: '1 = Aさんだけ　2 = Bさんだけ　3 = 二人とも' });

    for (const original of [[12, 23], [21, 34], [16, 13], [24, 32]]) {
        written(6, pair(original, smallFactors, twoDigits));
    }
    if (legacy) {
        written(6, [47, 36]);
        written(6, [68, 57]);
    } else {
        const splitFactors = twoDigits.filter(n => n % 10 !== Math.floor(n / 10));
        written(6, pair([23, 21], splitFactors, twoDigits, (a, b) => practiceCarries(a, b) === 0), 'places');
        written(6, pair([35, 21], splitFactors, twoDigits, (a, b) => practiceCarries(a, b) === 1), 'places');
    }
    written(6, pair([35, 20], twoDigits, [20, 30, 40, 50]));
    written(6, pair([40, 23], [20, 30, 40, 50, 60], twoDigits));
    // Previously saved sets keep their original 99 × 99 question.
    const squareFactor = generated && set >= seedCount ? choose(99, [77, 88, 99]) : 99;
    written(6, [squareFactor, squareFactor]);

    const threeWithZero = range(102, 309).filter(n => n % 100 > 0 && n % 100 < 10);
    for (const factors of [
        pair([123, 12], threeDigits, smallFactors),
        pair([23, 123], smallFactors, threeDigits),
        pair([24, 103], smallFactors, threeWithZero),
        pair([24, 132], smallFactors, threeDigits)
    ]) {
        decompose(7, factors, '3けたでも同じしくみ', 'かける数を大きい位から分けよう。0の位も忘れずに。',
            ['大きい位から分けると今までと同じ。', 'それぞれの部分積を求めて全部たそう。']);
    }
    if (!legacy) {
        written(7, pair([213, 12], threeDigits, smallFactors));
        written(7, pair([21, 132], smallFactors, threeDigits));
    }
    return questions;
}
