(function (global) {
  "use strict";

  function factorial(n) {
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  }

  function nCr(n, r) {
    if (r < 0 || r > n) return 0;
    let k = Math.min(r, n - r);
    let num = 1;
    let den = 1;
    for (let i = 1; i <= k; i++) {
      num *= n - k + i;
      den *= i;
    }
    return Math.round(num / den);
  }

  function fracHtml(numHtml, denHtml) {
    return (
      '<span class="math-frac"><span class="math-frac-num">' +
      numHtml +
      '</span><span class="math-frac-den">' +
      denHtml +
      "</span></span>"
    );
  }

  function combHtml(n, r) {
    return (
      '<span class="npr-wrap math-num"><sub class="npr-sub">' +
      n +
      '</sub><span class="npr-p">C</span><sub class="npr-sub">' +
      r +
      "</sub></span>"
    );
  }

  function repCombHtml(n, r) {
    return (
      '<span class="npr-wrap math-num"><sub class="npr-sub">' +
      n +
      '</sub><span class="npr-p">H</span><sub class="npr-sub">' +
      r +
      "</sub></span>"
    );
  }

  // =========================================================================
  // [63] YOKOHAMA の8文字順列
  // =========================================================================
  function solveWordProblem(subId) {
    if (subId === "w1") {
      return {
        subId: "w1",
        evenWays: 6,
        oddWays: 24,
        answer: 144,
        formulaHtml:
          fracHtml('<span class="math-num">4!</span>', '<span class="math-num">2! 2!</span>') +
          '<span class="math-num"> × 4! = 6 × 24 = 144</span>'
      };
    }
    return {
      subId: "w2",
      answer: 420,
      formulaHtml:
        fracHtml('<span class="math-num">8!</span>', '<span class="math-num">4! 2! 2!</span>') +
        '<span class="math-num"> = 420</span>'
    };
  }

  function checkWordArrangement(letters, subId) {
    if (subId === "w1") {
      const bad = [];
      for (let i = 0; i < letters.length; i++) {
        const ch = letters[i];
        const isEvenPos = (i + 1) % 2 === 0; // 2,4,6,8番目 (index 1,3,5,7)
        const isVowel = ch === "O" || ch === "A";
        if (isEvenPos !== isVowel) {
          bad.push(i);
        }
      }
      if (bad.length === 0) {
        return {
          ok: true,
          reason: "O と A がすべて偶数番目（2, 4, 6, 8番目）に入っています。",
          badIndices: []
        };
      }
      return {
        ok: false,
        reason: "赤く表示した文字は偶数・奇数の条件を満たしていません。",
        badIndices: bad
      };
    }

    // w2: Y, K, H, M がこの順
    const targetOrder = ["Y", "K", "H", "M"];
    const found = [];
    const foundIdxs = [];
    for (let i = 0; i < letters.length; i++) {
      if (targetOrder.indexOf(letters[i]) !== -1) {
        found.push(letters[i]);
        foundIdxs.push(i);
      }
    }
    const bad = [];
    for (let k = 0; k < found.length; k++) {
      if (found[k] !== targetOrder[k]) bad.push(foundIdxs[k]);
    }
    if (bad.length === 0) {
      return {
        ok: true,
        reason: "Y → K → H → M が左からこの順に並んでいます（間に O や A が入ってもOK）。",
        badIndices: []
      };
    }
    return {
      ok: false,
      reason: "Y → K → H → M の順番が崩れています（現在：" + found.join(" → ") + "）。",
      badIndices: bad
    };
  }

  function buildWordSteps(subId, sol) {
    if (subId === "w1") {
      return [
        {
          title: "偶数番目と奇数番目の席を分けて考える",
          guide: "左の図で青色の枠がついた偶数番目（2, 4, 6, 8番目）を確認しましょう。",
          showBoxMode: false,
          bodyHtml:
            "<p>8文字の席を「偶数番目（2, 4, 6, 8）」の4か所と「奇数番目（1, 3, 5, 7）」の4か所に分けます。</p>" +
            "<p><strong>O，O，A，A</strong> の4文字はすべて偶数番目に入ります。</p>"
        },
        {
          title: "偶数番目（O, O, A, A）の並べ方を求める",
          guide: "O が2個，A が2個ある「同じものを含む順列」です。",
          showBoxMode: false,
          bodyHtml:
            "<p>偶数番目の4か所に O 2個，A 2個を並べる方法は，</p>" +
            '<div class="math-line">' +
            fracHtml('<span class="math-num">4!</span>', '<span class="math-num">2! 2!</span>') +
            '<span class="math-num"> = 6</span> 通り</div>'
        },
        {
          title: "奇数番目（Y, K, H, M）の並べ方を求める",
          guide: "残った異なる4文字を奇数番目の4か所に並べます。",
          showBoxMode: false,
          bodyHtml:
            "<p>奇数番目の4か所に異なる4文字 Y, K, H, M を並べる方法は，</p>" +
            '<div class="math-line">4! = 24 通り</div>'
        },
        {
          title: "積の法則で答えを求める",
          guide: "偶数番目の決め方 × 奇数番目の決め方 を計算します。",
          showBoxMode: false,
          bodyHtml:
            '<div class="math-line">' +
            sol.formulaHtml +
            "</div>" +
            '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">144 通り</span></div>'
        }
      ];
    }

    return [
      {
        title: "順序が決まっている文字 Y, K, H, M を「同じ文字 □」にする",
        guide: "上の「Y,K,H,M を「□」にする」ボタンで，なぜ同じ文字に置き換えられるか確かめましょう。",
        showBoxMode: false,
        bodyHtml:
          "<p>Y, K, H, M の順番があらかじめ決まっているため，いったん <strong>4つとも同じ文字 □</strong> に置き換えます。</p>"
      },
      {
        title: "□ 4個，O 2個，A 2個 の合計8個を並べる",
        guide: "左から4つの □ に自動的に Y, K, H, M を入れれば1対1に対応します！",
        showBoxMode: true,
        bodyHtml:
          "<p>□ がどこに並んでも，左から順に <strong>Y → K → H → M</strong> と書き直せばちょうど1通りの正しい並びになります。</p>" +
          "<p>したがって「□ 4個，O 2個，A 2個」の同じものを含む順列と同じ数になります。</p>"
      },
      {
        title: "同じものを含む順列の式を立てる",
        guide: "8! を同じものの個数の階乗（4! 2! 2!）で割ります。",
        showBoxMode: true,
        bodyHtml:
          '<div class="math-line">' +
          fracHtml('<span class="math-num">8!</span>', '<span class="math-num">4! 2! 2!</span>') +
          " = " +
          fracHtml('<span class="math-num">8 × 7 × 6 × 5</span>', '<span class="math-num">2 × 1 × 2 × 1</span>') +
          "</div>"
      },
      {
        title: "計算して答えを求める",
        guide: "Y, K, H, M が隣り合う必要はない（間に O や A が入ってもよい）点も確認しましょう。",
        showBoxMode: false,
        bodyHtml:
          '<div class="math-line">' +
          sol.formulaHtml +
          "</div>" +
          '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">420 通り</span></div>'
      }
    ];
  }

  // =========================================================================
  // [66] 白玉1個，赤玉4個，青玉6個の環状首飾り（左右対称を含むじゅず順列）
  // =========================================================================
  function isMirrorSymmetric(beads10) {
    for (let i = 0; i < 5; i++) {
      if (beads10[i] !== beads10[9 - i]) return false;
    }
    return true;
  }

  function checkSymBead(beads10, subId) {
    let redCount = 0;
    for (let i = 0; i < beads10.length; i++) {
      if (beads10[i] === "R") redCount++;
    }
    if (redCount !== 4) {
      return { ok: false, reason: "赤玉が4個ではありません。", badIndices: [] };
    }
    if (subId === "b1") {
      return {
        ok: true,
        reason: isMirrorSymmetric(beads10)
          ? "左右対称なので，裏返してもまったく同じ円順列（1通り）です。"
          : "左右非対称なので，裏返すと別の円順列とペア（2個で1通り）になります。",
        badIndices: []
      };
    }

    // b2: 白玉を挟んだ円周上でどの2個の赤玉も隣り合わない
    // 白玉は index -1 (0番と9番の間) に固定されているので、beads10 内の隣接だけ見ればよい
    const bad = [];
    for (let i = 0; i < beads10.length - 1; i++) {
      if (beads10[i] === "R" && beads10[i + 1] === "R") {
        if (bad.indexOf(i) === -1) bad.push(i);
        if (bad.indexOf(i + 1) === -1) bad.push(i + 1);
      }
    }
    if (bad.length === 0) {
      return {
        ok: true,
        reason: isMirrorSymmetric(beads10)
          ? "赤玉は隣り合っておらず，さらに左右対称（ペアなし）です。"
          : "赤玉は隣り合っておらず，左右非対称（裏返しとペア）です。",
        badIndices: []
      };
    }
    return {
      ok: false,
      reason: "隣り合っている赤玉があります。",
      badIndices: bad
    };
  }

  /**
   * 対称な10玉パターン一覧を生成する（(1)は10通り、(2)は3通り）
   */
  function generateSymmetricBeads(subId) {
    const res = [];
    // 右半分 5個 (index 0..4) に R を2個、B を3個置く全10通り
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        const right = ["B", "B", "B", "B", "B"];
        right[i] = "R";
        right[j] = "R";
        const full = right.concat(right.slice().reverse());
        if (subId === "b2") {
          // 赤玉が隣り合わないかチェック (i+1 !== j かつ j !== 4 すなわち最下部の対称点4+5で隣り合わない)
          if (j === i + 1 || j === 4) continue;
        }
        res.push({
          index: res.length + 1,
          right: right,
          beads10: full
        });
      }
    }
    return res;
  }

  function solveSymBeadProblem(subId) {
    if (subId === "b1") {
      return {
        subId: "b1",
        circular: 210,
        symmetric: 10,
        asymmetricPairs: 100,
        answer: 110,
        formulaHtml:
          '<span class="math-num">10 + </span>' +
          fracHtml('<span class="math-num">210 − 10</span>', '<span class="math-num">2</span>') +
          '<span class="math-num"> = 10 + 100 = 110</span>'
      };
    }
    return {
      subId: "b2",
      circular: 35,
      symmetric: 3,
      asymmetricPairs: 16,
      answer: 19,
      formulaHtml:
        '<span class="math-num">3 + </span>' +
        fracHtml('<span class="math-num">35 − 3</span>', '<span class="math-num">2</span>') +
        '<span class="math-num"> = 3 + 16 = 19</span>'
    };
  }

  function buildSymBeadSteps(subId, sol) {
    if (subId === "b1") {
      return [
        {
          title: "1個だけの「白玉」を12時の位置に固定して円順列を数える",
          guide: "同じ色の玉があるときも，1個しかない白玉を固定すれば残りの1列になります。",
          bodyHtml:
            "<p>1個しかない白玉を12時に固定すると，残り10か所に赤玉4個・青玉6個を並べる円順列は，</p>" +
            '<div class="math-line">' +
            fracHtml('<span class="math-num">10!</span>', '<span class="math-num">4! 6!</span>') +
            '<span class="math-num"> = 210</span> 通り</div>'
        },
        {
          title: "裏返しても同じ形になる「左右対称」を数える",
          guide: "「対称な例を見る」と「裏返す」を押して，対称な10通りがペアを持たないことを確認しましょう。",
          bodyHtml:
            "<p>白い軸の左右で同じ並びになるときは，裏返しても同じ1通りになるため <strong>2で割ってはいけません</strong>。</p>" +
            "<p>右半分5か所に赤2個・青3個を置けば左半分も自動決定するため，左右対称なものは，</p>" +
            '<div class="math-line">' +
            fracHtml('<span class="math-num">5!</span>', '<span class="math-num">2! 3!</span>') +
            '<span class="math-num"> = 10</span> 通り</div>'
        },
        {
          title: "左右非対称のものだけを 2 で割る",
          guide: "210 − 10 = 200 通りが「表と裏で2個1組」になる非対称な並びです。",
          bodyHtml:
            "<p>非対称な <span class=\"math-num\">210 − 10 = 200</span> 通りは裏返しで2通りずつ重なるため 2 で割り，対称な 10 通りを足します。</p>"
        },
        {
          title: "計算して答えを求める",
          guide: "単純に 210 ÷ 2 = 105 とすると誤りになるので要注意です！",
          bodyHtml:
            '<div class="math-line">' +
            sol.formulaHtml +
            "</div>" +
            '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">110 通り</span></div>'
        }
      ];
    }

    return [
      {
        title: "白1個＋青6個の間の「7か所のすき間」に赤4個を入れる（円順列）",
        guide: "白を12時に固定した輪で，7か所のすき間に赤4個を入れます。",
        bodyHtml:
          "<p>赤玉が隣り合わないように，白玉1個と青玉6個の間の <strong><span class=\"math-num\">7</span>か所のすき間</strong> から4か所を選びます。</p>" +
          '<div class="math-line">' +
          combHtml(7, 4) +
          " = " +
          combHtml(7, 3) +
          " = " +
          fracHtml('<span class="math-num">7 × 6 × 5</span>', '<span class="math-num">3 × 2 × 1</span>') +
          '<span class="math-num"> = 35</span> 通り</div>'
      },
      {
        title: "その中で「左右対称」なものを数える",
        guide: "右下の「対称3通り」をクリックして，すき間□4（真下）に赤を入れられない理由を確認しましょう。",
        bodyHtml:
          "<p>真下のすき間（□4）に赤玉を1個入れると残りが3個（奇数）になり左右対称にできません。</p>" +
          "<p>よって左右3か所ずつのすき間から右側の <strong><span class=\"math-num\">3</span>か所中 <span class=\"math-num\">2</span>か所</strong> を選ぶ（左側は鏡映し）ので，</p>" +
          '<div class="math-line">' +
          combHtml(3, 2) +
          '<span class="math-num"> = 3</span> 通り</div>'
      },
      {
        title: "非対称な 35 − 3 = 32 通りを 2 で割る",
        guide: "奇数の 35 をそのまま 2 で割れない点からも，対称分を引く必要性がわかります！",
        bodyHtml:
          "<p>非対称な <span class=\"math-num\">35 − 3 = 32</span> 通りは2個1組になるため 2 で割り，対称な 3 通りを足します。</p>"
      },
      {
        title: "計算して答えを求める",
        guide: "答えは 19通り になります。",
        bodyHtml:
          '<div class="math-line">' +
          sol.formulaHtml +
          "</div>" +
          '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">19 通り</span></div>'
      }
    ];
  }

  // =========================================================================
  // [70] 1個のさいころを3回投げて出る目の数 a, b, c
  // =========================================================================
  function generateDiceTuples(subId) {
    const res = [];
    for (let a = 1; a <= 6; a++) {
      for (let b = a; b <= 6; b++) {
        for (let c = b; c <= 6; c++) {
          if (subId === "d1" && !(a < b && b < c)) continue;
          let kind = "diff";
          if (a === b && b === c) kind = "same3";
          else if (a === b || b === c) kind = "same2";
          res.push({ a: a, b: b, c: c, kind: kind });
        }
      }
    }
    return res;
  }

  /**
   * (a, b, c) (1 <= a <= b <= c <= 6) を ○ 3個と仕切り | 5本（長さ8の配列）に変換する
   */
  function diceToStarsAndBars(a, b, c) {
    const tokens = [];
    const counts = [0, 0, 0, 0, 0, 0, 0];
    counts[a]++;
    counts[b]++;
    counts[c]++;
    for (let face = 1; face <= 6; face++) {
      for (let k = 0; k < counts[face]; k++) {
        tokens.push({ type: "star", face: face });
      }
      if (face < 6) {
        tokens.push({ type: "bar", afterFace: face });
      }
    }
    return tokens;
  }

  function solveDiceProblem(subId) {
    if (subId === "d1") {
      return {
        subId: "d1",
        answer: 20,
        formulaHtml:
          combHtml(6, 3) +
          '<span class="math-num"> = </span>' +
          fracHtml('<span class="math-num">6 × 5 × 4</span>', '<span class="math-num">3 × 2 × 1</span>') +
          '<span class="math-num"> = 20</span>'
      };
    }
    return {
      subId: "d2",
      answer: 56,
      formulaHtml:
        repCombHtml(6, 3) +
        '<span class="math-num"> = </span>' +
        combHtml(8, 3) +
        '<span class="math-num"> = </span>' +
        fracHtml('<span class="math-num">8 × 7 × 6</span>', '<span class="math-num">3 × 2 × 1</span>') +
        '<span class="math-num"> = 56</span>'
    };
  }

  function buildDiceSteps(subId, sol) {
    const varA = '<span class="math-var">a</span>';
    const varB = '<span class="math-var">b</span>';
    const varC = '<span class="math-var">c</span>';

    if (subId === "d1") {
      return [
        {
          title: "大小が決まっているときは「3つの目を選ぶだけ」",
          guide: "「1〜6から異なる3つを選べば，小さい順に自動的に a, b, c が決まる」のがポイントです。",
          bodyHtml:
            "<p>" +
            varA +
            " &lt; " +
            varB +
            " &lt; " +
            varC +
            " より，3つの目はすべて異なり，小さい順に " +
            varA +
            "，" +
            varB +
            "，" +
            varC +
            " と自動的に決まります。</p>"
        },
        {
          title: "順列 P ではなく「組合せ C」を使う",
          guide: "たとえば {2, 5, 6} を選べば (a,b,c)=(2,5,6) の1通りだけに対応します。",
          bodyHtml:
            "<p>1〜6の6個の数から異なる3個を選ぶ <strong>組合せ</strong> に1対1で対応するため，" +
            combHtml(6, 3) +
            " で求めます。</p>"
        },
        {
          title: "計算して答えを求める",
          guide: "右の一覧の20組と一致します。どれかクリックしてさいころを確認してみましょう。",
          bodyHtml:
            '<div class="math-line">' +
            sol.formulaHtml +
            "</div>" +
            '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">20 通り</span></div>'
        }
      ];
    }

    return [
      {
        title: "同じ目を含めてよい「重複組合せ」と考える",
        guide: varA + " ≦ " + varB + " ≦ " + varC + " では，(2, 2, 5) や (4, 4, 4) のように同じ目もOKです。",
        bodyHtml:
          "<p>" +
          varA +
          " ≦ " +
          varB +
          " ≦ " +
          varC +
          " では同じ目を選んでもよいため，1〜6の6種類から重複を許して3個選ぶ <strong>重複組合せ</strong> " +
          repCombHtml(6, 3) +
          " になります。</p>"
      },
      {
        title: "「○ 3個」と「仕切り | 5本」のモデルに直す",
        guide: "左下の ○ と | の図で，3個のさいころと仕切り5本がどう対応するか確認しましょう。",
        bodyHtml:
          "<p>1〜6の6つの部屋を分ける <strong>仕切り <span class=\"math-num\">|</span> は <span class=\"math-num\">6 − 1 = 5</span> 本</strong> です。</p>" +
          "<p>3個の <span class=\"math-num\">○</span> と5本の <span class=\"math-num\">|</span>（計 <span class=\"math-num\">3 + 5 = 8</span> か所）の並べ方と1対1に対応します。</p>"
      },
      {
        title: "組合せの式で計算する（₈C₃）",
        guide: "8か所から ○ を置く3か所を選べば，残りの5か所が自動的に仕切りになります。",
        bodyHtml:
          '<div class="math-line">' +
          repCombHtml(6, 3) +
          " = " +
          combHtml("6 + 3 − 1", 3) +
          " = " +
          combHtml(8, 3) +
          " = " +
          fracHtml('<span class="math-num">8 × 7 × 6</span>', '<span class="math-num">3 × 2 × 1</span>') +
          "</div>"
      },
      {
        title: "答えを求める（場合分けでも確かめよう）",
        guide: "「3つ異なる(20) ＋ 2つ同じ(30) ＋ 3つ同じ(6) = 56」でも一致します！",
        bodyHtml:
          '<div class="math-line">' +
          sol.formulaHtml +
          "</div>" +
          '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">56 通り</span></div>'
      }
    ];
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      solveWordProblem: solveWordProblem,
      checkWordArrangement: checkWordArrangement,
      solveSymBeadProblem: solveSymBeadProblem,
      generateSymmetricBeads: generateSymmetricBeads,
      checkSymBead: checkSymBead,
      isMirrorSymmetric: isMirrorSymmetric,
      solveDiceProblem: solveDiceProblem,
      generateDiceTuples: generateDiceTuples,
      diceToStarsAndBars: diceToStarsAndBars
    };
    return;
  }

  // =========================================================================
  // [63] WordApp ブラウザコントローラー
  // =========================================================================
  const wordState = {
    subId: "w1",
    sol: null,
    steps: [],
    currentStep: 0,
    letters: ["Y", "O", "K", "O", "H", "A", "M", "A"],
    boxMode: false,
    selectedIdx: null
  };

  function makeWordOk(subId) {
    if (subId === "w1") return ["Y", "O", "K", "O", "H", "A", "M", "A"];
    return ["Y", "O", "K", "A", "O", "H", "A", "M"];
  }

  function makeWordNg(subId) {
    if (subId === "w1") return ["O", "Y", "K", "O", "H", "A", "M", "A"];
    return ["K", "O", "Y", "O", "H", "A", "M", "A"];
  }

  function renderWordAll() {
    document.querySelectorAll("#wordSubTabs .prob-tab[data-word-sub]").forEach(function (btn) {
      const active = btn.getAttribute("data-word-sub") === wordState.subId;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    document.getElementById("wordSubText").innerHTML =
      '<span class="prob-sub-label">' +
      (wordState.subId === "w1" ? "(1)" : "(2)") +
      '</span><span class="prob-sub-body">' +
      (wordState.subId === "w1"
        ? "O と A が必ず偶数番目にあるものは何通りあるか。"
        : "Y，K，H，M がこの順にあるものは何通りあるか。") +
      "</span>";

    // 左操作ボタン
    const actionsEl = document.getElementById("wordVisualActions");
    if (wordState.subId === "w1") {
      actionsEl.innerHTML =
        '<button class="mini-btn" id="btnWordShufEven" type="button">偶数番目 (O,A) 入替</button>' +
        '<button class="mini-btn" id="btnWordShufOdd" type="button">奇数番目 (Y,K,H,M) 入替</button>';
    } else {
      actionsEl.innerHTML =
        '<button class="mini-btn' +
        (wordState.boxMode ? " active" : "") +
        '" id="btnWordBoxToggle" type="button">' +
        (wordState.boxMode ? "□ を Y,K,H,M に戻す" : "Y,K,H,M を「□」にする") +
        "</button>" +
        '<button class="mini-btn" id="btnWordShufAll" type="button">正しい並びをシャッフル</button>';
    }

    const judge = checkWordArrangement(wordState.letters, wordState.subId);
    const badSet = new Set(judge.badIndices);
    const orderedSet = ["Y", "K", "H", "M"];

    let slotsHtml = '<div class="word-slots">';
    for (let i = 0; i < wordState.letters.length; i++) {
      const ch = wordState.letters[i];
      const isEven = (i + 1) % 2 === 0;
      const isConson = orderedSet.indexOf(ch) !== -1;
      const displayCh = wordState.subId === "w2" && wordState.boxMode && isConson ? "□" : ch;
      const cls =
        "word-slot" +
        (wordState.subId === "w1" && isEven ? " is-even-slot" : "") +
        (isConson ? " is-ykhm" : " is-oa") +
        (badSet.has(i) ? " is-bad" : "");
      slotsHtml +=
        '<div class="' +
        cls +
        '">' +
        '<span class="word-pos math-num">' +
        (i + 1) +
        (wordState.subId === "w1" ? (isEven ? "偶" : "奇") : "") +
        "</span>" +
        '<span class="word-char math-num">' +
        displayCh +
        "</span></div>";
    }
    slotsHtml += "</div>";
    document.getElementById("wordVisualBody").innerHTML = slotsHtml;

    // 左ステップ
    document.getElementById("wordStepProgressLabel").textContent =
      "ステップ " + (wordState.currentStep + 1) + " / " + wordState.steps.length;
    let sHtml = "";
    for (let i = 0; i <= wordState.currentStep; i++) {
      const st = wordState.steps[i];
      sHtml +=
        '<article class="step-card' +
        (i === wordState.currentStep ? " is-active" : "") +
        '">' +
        '<div class="step-card-head"><span class="step-num-tag">STEP ' +
        (i + 1) +
        '</span><div class="step-card-title">' +
        st.title +
        '</div></div><div class="step-card-body">' +
        st.bodyHtml +
        "</div></article>";
    }
    const board = document.getElementById("wordStepsBoard");
    board.innerHTML = sHtml;
    board.scrollTop = board.scrollHeight;

    // 右上 入れ替え実験室
    document.getElementById("wordLabRow").innerHTML = wordState.letters
      .map(function (ch, idx) {
        const isConson = orderedSet.indexOf(ch) !== -1;
        const cls =
          "word-lab-chip " +
          (isConson ? "is-ykhm" : "is-oa") +
          (wordState.selectedIdx === idx ? " is-selected" : "") +
          (badSet.has(idx) ? " is-bad" : "");
        return (
          '<button type="button" class="' +
          cls +
          '" data-word-idx="' +
          idx +
          '">' +
          '<span class="word-lab-pos math-num">' +
          (idx + 1) +
          '</span><span class="word-lab-ch math-num">' +
          ch +
          "</span></button>"
        );
      })
      .join("");

    const stEl = document.getElementById("wordLabStatus");
    stEl.className = "lab-status " + (judge.ok ? "is-ok" : "is-ng");
    stEl.innerHTML =
      '<span class="lab-mark">' +
      (judge.ok ? "◯ 条件OK" : "✕ 条件NG") +
      '</span><span class="lab-reason">' +
      judge.reason +
      "</span>";

    // 右下 計算まとめ
    const sol = wordState.sol;
    const isFinal = wordState.currentStep === wordState.steps.length - 1;
    let bHtml = "";
    if (wordState.subId === "w1") {
      bHtml +=
        '<div class="factor-cards">' +
        '<div class="factor-card is-revealed"><div class="factor-label">偶数番目 (O,O,A,A)</div>' +
        '<div class="factor-expr">' +
        fracHtml('<span class="math-num">4!</span>', '<span class="math-num">2! 2!</span>') +
        '<span class="math-num"> = 6</span></div><div class="factor-meaning">2,4,6,8番目の並び方</div></div>' +
        '<div class="factor-card ' +
        (wordState.currentStep >= 2 ? "is-revealed" : "is-masked") +
        '"><div class="factor-label">奇数番目 (Y,K,H,M)</div>' +
        '<div class="factor-expr math-num">' +
        (wordState.currentStep >= 2 ? "4! = 24" : "？") +
        '</div><div class="factor-meaning">1,3,5,7番目の並び方</div></div></div>';
    } else {
      bHtml +=
        '<div class="factor-cards">' +
        '<div class="factor-card is-revealed"><div class="factor-label">同じ文字に置き換え</div>' +
        '<div class="factor-expr math-num">□×4，O×2，A×2</div>' +
        '<div class="factor-meaning">順番が決まった4文字は □ 4個とみなせる</div></div>' +
        '<div class="factor-card ' +
        (wordState.currentStep >= 2 ? "is-revealed" : "is-masked") +
        '"><div class="factor-label">同じものを含む順列</div>' +
        '<div class="factor-expr">' +
        (wordState.currentStep >= 2 ? sol.formulaHtml : "？") +
        '</div><div class="factor-meaning">□の箇所に左から Y,K,H,M を1通りに入れる</div></div></div>';
    }
    if (isFinal) {
      bHtml +=
        '<div class="breakdown-total"><div class="math-line">' +
        sol.formulaHtml +
        '</div><div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
        sol.answer +
        " 通り</span></div></div>";
    }
    bHtml +=
      '<div class="mistake-card"><div class="mistake-title">よくある注意点</div>' +
      '<div class="mistake-reason">' +
      (wordState.subId === "w1"
        ? "偶数番目の O と A に「同じもの（Oが2個，Aが2個）」があるのを忘れず 2!2! で割りましょう。"
        : "「順序が指定された4文字は隣り合う必要がない」ため，4つを1かたまりにするのではなく <strong>同じ文字 □ 4個</strong> として扱います。") +
      "</div></div>";
    document.getElementById("wordBreakdownBody").innerHTML = bHtml;

    // 左ボタンイベント再バインド
    const btnEven = document.getElementById("btnWordShufEven");
    if (btnEven) {
      btnEven.addEventListener("click", function () {
        const evens = [1, 3, 5, 7].map(function (idx) { return wordState.letters[idx]; });
        for (let i = evens.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = evens[i]; evens[i] = evens[j]; evens[j] = tmp;
        }
        [1, 3, 5, 7].forEach(function (idx, k) { wordState.letters[idx] = evens[k]; });
        renderWordAll();
      });
    }
    const btnOdd = document.getElementById("btnWordShufOdd");
    if (btnOdd) {
      btnOdd.addEventListener("click", function () {
        const odds = [0, 2, 4, 6].map(function (idx) { return wordState.letters[idx]; });
        for (let i = odds.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = odds[i]; odds[i] = odds[j]; odds[j] = tmp;
        }
        [0, 2, 4, 6].forEach(function (idx, k) { wordState.letters[idx] = odds[k]; });
        renderWordAll();
      });
    }
    const btnBox = document.getElementById("btnWordBoxToggle");
    if (btnBox) {
      btnBox.addEventListener("click", function () {
        wordState.boxMode = !wordState.boxMode;
        renderWordAll();
      });
    }
    const btnShufAll = document.getElementById("btnWordShufAll");
    if (btnShufAll) {
      btnShufAll.addEventListener("click", function () {
        // O, O, A, A と □, □, □, □ の位置をランダムにして □ に Y,K,H,M を左から詰める
        const pool = ["□", "□", "□", "□", "O", "O", "A", "A"];
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
        }
        const seq = ["Y", "K", "H", "M"];
        let si = 0;
        wordState.letters = pool.map(function (x) { return x === "□" ? seq[si++] : x; });
        renderWordAll();
      });
    }
  }

  function loadWordSub(subId) {
    wordState.subId = subId;
    wordState.sol = solveWordProblem(subId);
    wordState.steps = buildWordSteps(subId, wordState.sol);
    wordState.currentStep = 0;
    wordState.letters = makeWordOk(subId);
    wordState.boxMode = false;
    wordState.selectedIdx = null;
    renderWordAll();
    if (global.updateSharedFooter) global.updateSharedFooter();
  }

  function bindWordEvents() {
    document.querySelectorAll("#wordSubTabs .prob-tab[data-word-sub]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadWordSub(btn.getAttribute("data-word-sub"));
      });
    });
    document.getElementById("wordLabRow").addEventListener("click", function (e) {
      const chip = e.target.closest("[data-word-idx]");
      if (!chip) return;
      const idx = Number(chip.getAttribute("data-word-idx"));
      if (wordState.selectedIdx === null) {
        wordState.selectedIdx = idx;
      } else if (wordState.selectedIdx === idx) {
        wordState.selectedIdx = null;
      } else {
        const tmp = wordState.letters[wordState.selectedIdx];
        wordState.letters[wordState.selectedIdx] = wordState.letters[idx];
        wordState.letters[idx] = tmp;
        wordState.selectedIdx = null;
      }
      renderWordAll();
    });
    document.getElementById("btnWordOk").addEventListener("click", function () {
      wordState.letters = makeWordOk(wordState.subId);
      wordState.selectedIdx = null;
      renderWordAll();
    });
    document.getElementById("btnWordNg").addEventListener("click", function () {
      wordState.letters = makeWordNg(wordState.subId);
      wordState.selectedIdx = null;
      renderWordAll();
    });
  }

  global.WordApp = {
    init: function () {
      bindWordEvents();
      loadWordSub("w1");
    },
    getStepInfo: function () {
      return {
        currentStep: wordState.currentStep,
        totalSteps: wordState.steps.length,
        guide: (wordState.steps[wordState.currentStep] && wordState.steps[wordState.currentStep].guide) || ""
      };
    },
    goToStep: function (idx) {
      wordState.currentStep = Math.max(0, Math.min(wordState.steps.length - 1, idx));
      const st = wordState.steps[wordState.currentStep];
      wordState.boxMode = wordState.subId === "w2" && st && st.showBoxMode;
      renderWordAll();
      if (global.updateSharedFooter) global.updateSharedFooter();
    },
    refresh: renderWordAll,
    isModalOpen: function () { return false; },
    closeModal: function () {}
  };

  // =========================================================================
  // [66] SymBeadApp ブラウザコントローラー
  // =========================================================================
  const symState = {
    subId: "b1",
    sol: null,
    steps: [],
    currentStep: 0,
    beads10: ["R", "B", "R", "B", "B", "B", "B", "R", "B", "R"],
    flipped: false,
    symList: []
  };

  function getAsymExample(subId) {
    if (subId === "b1") return ["R", "R", "R", "B", "B", "B", "B", "B", "B", "R"];
    return ["R", "B", "R", "B", "R", "B", "B", "R", "B", "B"];
  }

  function renderSymBeadSvg(beads10, flipped) {
    const viewBeads = flipped ? beads10.slice().reverse() : beads10;
    const cx = 135;
    const cy = 122;
    const r = 92;
    let svg =
      '<svg class="bead-svg" viewBox="0 0 270 244" width="270" height="244" role="img" aria-label="11個の首飾り図">' +
      '<line class="bead-axis" x1="' + cx + '" y1="10" x2="' + cx + '" y2="234" />' +
      '<circle class="bead-thread" cx="' + cx + '" cy="' + cy + '" r="' + r + '" />';

    // 11個（index 0が12時の白玉、1..10が時計回りの赤/青玉）
    for (let k = 0; k < 11; k++) {
      const deg = k * (360 / 11) - 90;
      const rad = (deg * Math.PI) / 180;
      const x = cx + r * Math.cos(rad);
      const y = cy + r * Math.sin(rad);
      const kind = k === 0 ? "W" : viewBeads[k - 1];
      let fill = "#f8fafc", stroke = "#475569", text = "#0f172a", label = "白";
      if (kind === "R") { fill = "#dc2626"; stroke = "#991b1b"; text = "#ffffff"; label = "赤"; }
      else if (kind === "B") { fill = "#2563eb"; stroke = "#1e3a8a"; text = "#ffffff"; label = "青"; }
      svg +=
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="13.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8" />' +
        '<text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" font-family="BIZ UDPMincho, Yu Mincho, serif" font-size="10.5" font-weight="700" fill="' + text + '">' + label + "</text>";
    }
    svg += "</svg>";
    return svg;
  }

  function renderSymBeadAll() {
    document.querySelectorAll("#symBeadSubTabs .prob-tab[data-sym-sub]").forEach(function (btn) {
      const active = btn.getAttribute("data-sym-sub") === symState.subId;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    document.getElementById("symBeadSubText").innerHTML =
      '<span class="prob-sub-label">' +
      (symState.subId === "b1" ? "(1)" : "(2)") +
      '</span><span class="prob-sub-body">' +
      (symState.subId === "b1"
        ? "作り方は全部で何通りあるか。"
        : "どの2個の赤玉も隣り合わないことにすると，作り方は何通りあるか。") +
      "</span>";

    document.getElementById("symBeadVisualBody").innerHTML = renderSymBeadSvg(
      symState.beads10,
      symState.flipped
    );

    const flipBtn = document.getElementById("btnSymFlip");
    flipBtn.classList.toggle("active", symState.flipped);
    flipBtn.textContent = symState.flipped ? "⇄ 表に戻す（現在：裏）" : "⇄ 裏返す（左右反転）";

    const isSym = isMirrorSymmetric(symState.beads10);
    const judge = checkSymBead(symState.beads10, symState.subId);
    const noteEl = document.getElementById("symBeadStatus");
    noteEl.className = "lab-status " + (!judge.ok ? "is-ng" : isSym ? "is-ok" : "is-ok");
    noteEl.innerHTML =
      '<span class="lab-mark">' +
      (isSym ? "左右対称（ペアなし＝1通り）" : "左右非対称（裏返しと2個1組）") +
      '</span><span class="lab-reason">' +
      judge.reason +
      "</span>";

    // ステップ
    document.getElementById("symBeadStepProgressLabel").textContent =
      "ステップ " + (symState.currentStep + 1) + " / " + symState.steps.length;
    let sHtml = "";
    for (let i = 0; i <= symState.currentStep; i++) {
      const st = symState.steps[i];
      sHtml +=
        '<article class="step-card' +
        (i === symState.currentStep ? " is-active" : "") +
        '"><div class="step-card-head"><span class="step-num-tag">STEP ' +
        (i + 1) +
        '</span><div class="step-card-title">' +
        st.title +
        '</div></div><div class="step-card-body">' +
        st.bodyHtml +
        "</div></article>";
    }
    const board = document.getElementById("symBeadStepsBoard");
    board.innerHTML = sHtml;
    board.scrollTop = board.scrollHeight;

    // 右上 対称パターン全一覧
    const curKey = symState.beads10.join("");
    let gHtml = '<div class="sym-list-grid">';
    for (let i = 0; i < symState.symList.length; i++) {
      const item = symState.symList[i];
      const active = item.beads10.join("") === curKey;
      const dots = item.right
        .map(function (c) {
          return '<span class="sym-dot ' + (c === "R" ? "is-r" : "is-b") + '">' + (c === "R" ? "赤" : "青") + "</span>";
        })
        .join("");
      gHtml +=
        '<button type="button" class="sym-pattern-btn' +
        (active ? " is-current" : "") +
        '" data-sym-idx="' +
        i +
        '">' +
        '<span class="math-num">#' +
        item.index +
        '</span><span class="sym-dots-wrap">' +
        dots +
        "</span><span class=\"sym-mirror-tag\">↔鏡映し</span></button>";
    }
    gHtml += "</div>";
    document.getElementById("symGalleryBody").innerHTML = gHtml;

    // 右下 計算まとめ
    const sol = symState.sol;
    const isFinal = symState.currentStep === symState.steps.length - 1;
    let bHtml =
      '<div class="factor-cards">' +
      '<div class="factor-card is-revealed"><div class="factor-label">円順列の総数</div>' +
      '<div class="factor-expr math-num">' +
      sol.circular +
      ' 通り</div><div class="factor-meaning">白を固定した円順列</div></div>' +
      '<div class="factor-card ' +
      (symState.currentStep >= 1 ? "is-revealed" : "is-masked") +
      '"><div class="factor-label">左右対称の個数</div>' +
      '<div class="factor-expr math-num">' +
      (symState.currentStep >= 1 ? sol.symmetric + " 通り" : "？") +
      '</div><div class="factor-meaning">裏返しても同じ形（2で割らない）</div></div></div>';

    if (isFinal) {
      bHtml +=
        '<div class="breakdown-total"><div class="math-line">' +
        sol.formulaHtml +
        '</div><div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
        sol.answer +
        " 通り</span></div></div>";
    }
    bHtml +=
      '<div class="mistake-card"><div class="mistake-title">よくある誤答：全体をそのまま 2 で割る</div>' +
      '<div class="mistake-wrong math-num">' +
      (symState.subId === "b1" ? "210 ÷ 2 = 105 通り" : "35 ÷ 2 = 17.5（割り切れない！）") +
      '</div><div class="mistake-reason">左右対称のものは裏返しても1通りしかないため，対称分を引いてから 2 で割ります。</div></div>';
    document.getElementById("symBeadBreakdownBody").innerHTML = bHtml;
  }

  function loadSymBeadSub(subId) {
    symState.subId = subId;
    symState.sol = solveSymBeadProblem(subId);
    symState.steps = buildSymBeadSteps(subId, symState.sol);
    symState.currentStep = 0;
    symState.symList = generateSymmetricBeads(subId);
    symState.beads10 = symState.symList[0].beads10.slice();
    symState.flipped = false;
    renderSymBeadAll();
    if (global.updateSharedFooter) global.updateSharedFooter();
  }

  function bindSymBeadEvents() {
    document.querySelectorAll("#symBeadSubTabs .prob-tab[data-sym-sub]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadSymBeadSub(btn.getAttribute("data-sym-sub"));
      });
    });
    document.getElementById("btnSymFlip").addEventListener("click", function () {
      symState.flipped = !symState.flipped;
      renderSymBeadAll();
    });
    document.getElementById("btnSymExSym").addEventListener("click", function () {
      symState.beads10 = symState.symList[0].beads10.slice();
      symState.flipped = false;
      renderSymBeadAll();
    });
    document.getElementById("btnSymExAsym").addEventListener("click", function () {
      symState.beads10 = getAsymExample(symState.subId);
      symState.flipped = false;
      renderSymBeadAll();
    });
    document.getElementById("symGalleryBody").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-sym-idx]");
      if (!btn) return;
      const item = symState.symList[Number(btn.getAttribute("data-sym-idx"))];
      if (!item) return;
      symState.beads10 = item.beads10.slice();
      symState.flipped = false;
      renderSymBeadAll();
    });
  }

  global.SymBeadApp = {
    init: function () {
      bindSymBeadEvents();
      loadSymBeadSub("b1");
    },
    getStepInfo: function () {
      return {
        currentStep: symState.currentStep,
        totalSteps: symState.steps.length,
        guide: (symState.steps[symState.currentStep] && symState.steps[symState.currentStep].guide) || ""
      };
    },
    goToStep: function (idx) {
      symState.currentStep = Math.max(0, Math.min(symState.steps.length - 1, idx));
      renderSymBeadAll();
      if (global.updateSharedFooter) global.updateSharedFooter();
    },
    refresh: renderSymBeadAll,
    isModalOpen: function () { return false; },
    closeModal: function () {}
  };

  // =========================================================================
  // [70] DiceApp ブラウザコントローラー
  // =========================================================================
  const diceState = {
    subId: "d1",
    sol: null,
    steps: [],
    currentStep: 0,
    vals: [1, 3, 5],
    tuples: [],
    filter: "all"
  };

  const DIE_PIPS = {
    1: [[25, 25]],
    2: [[14, 14], [36, 36]],
    3: [[14, 14], [25, 25], [36, 36]],
    4: [[14, 14], [36, 14], [14, 36], [36, 36]],
    5: [[14, 14], [36, 14], [25, 25], [14, 36], [36, 36]],
    6: [[14, 12], [36, 12], [14, 25], [36, 25], [14, 38], [36, 38]]
  };

  function createDieSvg(val, isRedPip) {
    const pips = DIE_PIPS[val] || [];
    const pipColor = val === 1 ? "#dc2626" : isRedPip ? "#1d4ed8" : "#0f172a";
    let svg =
      '<svg class="die-svg" viewBox="0 0 50 50" width="48" height="48" aria-hidden="true">' +
      '<rect class="die-face" x="2" y="2" width="46" height="46" rx="9" />';
    for (let i = 0; i < pips.length; i++) {
      svg +=
        '<circle cx="' +
        pips[i][0] +
        '" cy="' +
        pips[i][1] +
        '" r="' +
        (val === 1 ? 6 : 4.2) +
        '" fill="' +
        pipColor +
        '" />';
    }
    svg += "</svg>";
    return svg;
  }

  function renderDiceAll() {
    document.querySelectorAll("#diceSubTabs .prob-tab[data-dice-sub]").forEach(function (btn) {
      const active = btn.getAttribute("data-dice-sub") === diceState.subId;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const vA = '<span class="math-var">a</span>';
    const vB = '<span class="math-var">b</span>';
    const vC = '<span class="math-var">c</span>';

    document.getElementById("diceSubText").innerHTML =
      '<span class="prob-sub-label">' +
      (diceState.subId === "d1" ? "(1)" : "(2)") +
      '</span><span class="prob-sub-body">' +
      (diceState.subId === "d1"
        ? vA + " &lt; " + vB + " &lt; " + vC
        : vA + " ≦ " + vB + " ≦ " + vC) +
      "</span>";

    // 3つのさいころ描画
    const [a, b, c] = diceState.vals;
    const varNames = ["a", "b", "c"];
    const cmp1 = diceState.subId === "d1" ? "&lt;" : "≦";
    let diceHtml = '<div class="dice-row">';
    for (let i = 0; i < 3; i++) {
      diceHtml +=
        '<button type="button" class="die-btn" data-die-idx="' +
        i +
        '" title="クリックで目を +1">' +
        '<span class="die-var math-var">' +
        varNames[i] +
        " = " +
        '<span class="math-num">' +
        diceState.vals[i] +
        "</span></span>" +
        createDieSvg(diceState.vals[i], i === 1) +
        "</button>";
      if (i < 2) {
        diceHtml += '<span class="die-op math-num">' + cmp1 + "</span>";
      }
    }
    diceHtml += "</div>";

    const ok = diceState.subId === "d1" ? a < b && b < c : a <= b && b <= c;
    if (ok && diceState.subId === "d2") {
      const tokens = diceToStarsAndBars(a, b, c);
      diceHtml += '<div class="stars-bars-box"><div class="sb-caption">○ 3個と仕切り | 5本（1の目〜6の目の部屋）：</div><div class="sb-tokens">';
      for (let i = 0; i < tokens.length; i++) {
        if (tokens[i].type === "star") {
          diceHtml += '<span class="sb-star">○<sub class="sb-sub">' + tokens[i].face + "</sub></span>";
        } else {
          diceHtml += '<span class="sb-bar">|</span>';
        }
      }
      diceHtml += "</div></div>";
    } else if (ok && diceState.subId === "d1") {
      let strip = '<div class="stars-bars-box"><div class="sb-caption">1〜6から選んだ3つの目：</div><div class="sb-faces">';
      for (let f = 1; f <= 6; f++) {
        const picked = f === a || f === b || f === c;
        strip += '<span class="sb-face-pill' + (picked ? " is-picked" : "") + '">' + f + "</span>";
      }
      strip += "</div></div>";
      diceHtml += strip;
    }

    document.getElementById("diceVisualBody").innerHTML = diceHtml;

    const stEl = document.getElementById("diceVisualStatus");
    stEl.className = "lab-status " + (ok ? "is-ok" : "is-ng");
    stEl.innerHTML =
      '<span class="lab-mark">' +
      (ok ? "◯ 条件OK" : "✕ 条件NG") +
      '</span><span class="lab-reason">' +
      (ok
        ? "(" + a + ", " + b + ", " + c + ") は条件を満たしています。"
        : "(" +
          a +
          ", " +
          b +
          ", " +
          c +
          ") は " +
          (diceState.subId === "d1" ? "a < b < c" : "a ≦ b ≦ c") +
          " を満たしていません。") +
      "</span>";

    // ステップ
    document.getElementById("diceStepProgressLabel").textContent =
      "ステップ " + (diceState.currentStep + 1) + " / " + diceState.steps.length;
    let sHtml = "";
    for (let i = 0; i <= diceState.currentStep; i++) {
      const st = diceState.steps[i];
      sHtml +=
        '<article class="step-card' +
        (i === diceState.currentStep ? " is-active" : "") +
        '"><div class="step-card-head"><span class="step-num-tag">STEP ' +
        (i + 1) +
        '</span><div class="step-card-title">' +
        st.title +
        '</div></div><div class="step-card-body">' +
        st.bodyHtml +
        "</div></article>";
    }
    const board = document.getElementById("diceStepsBoard");
    board.innerHTML = sHtml;
    board.scrollTop = board.scrollHeight;

    // 右上 組み合わせ一覧
    const filterWrap = document.getElementById("diceFilterControls");
    filterWrap.classList.toggle("is-hidden", diceState.subId !== "d2");
    if (diceState.subId === "d2") {
      filterWrap.querySelectorAll("[data-dice-filter]").forEach(function (btn) {
        btn.classList.toggle("active", btn.getAttribute("data-dice-filter") === diceState.filter);
      });
    }

    const filtered = diceState.tuples.filter(function (t) {
      if (diceState.subId === "d1" || diceState.filter === "all") return true;
      return t.kind === diceState.filter;
    });

    let listHtml = '<div class="dice-tuple-grid">';
    for (let i = 0; i < filtered.length; i++) {
      const t = filtered[i];
      const active = t.a === a && t.b === b && t.c === c;
      listHtml +=
        '<button type="button" class="dice-tuple-btn' +
        (active ? " is-current" : "") +
        '" data-da="' +
        t.a +
        '" data-db="' +
        t.b +
        '" data-dc="' +
        t.c +
        '">(' +
        t.a +
        "," +
        t.b +
        "," +
        t.c +
        ")</button>";
    }
    listHtml += "</div>";
    document.getElementById("diceGalleryBody").innerHTML = listHtml;

    // 右下 計算まとめ
    const sol = diceState.sol;
    const isFinal = diceState.currentStep === diceState.steps.length - 1;
    let bHtml = "";
    if (isFinal) {
      bHtml +=
        '<div class="breakdown-total"><div class="math-line">' +
        sol.formulaHtml +
        '</div><div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
        sol.answer +
        " 通り</span></div></div>";
    }
    bHtml +=
      '<div class="mistake-card"><div class="mistake-title">よくある誤答に注意！</div>' +
      '<div class="mistake-wrong math-num">' +
      (diceState.subId === "d1"
        ? "誤答：₆P₃ = 120通り（順番を掛けてしまう）"
        : "誤答：仕切りを6本にして ₉C₃ = 84通り（正しくは 6 − 1 = 5本）") +
      '</div><div class="mistake-reason">' +
      (diceState.subId === "d1"
        ? "大小が決まっているときは選ぶだけで順番が1通りに決まるので C を使います。"
        : "6種類を分ける仕切りは <strong>5本</strong> です。また「3つ異なる(20)＋2つ同じ(30)＋3つ同じ(6) = 56」と別解で検算できます。") +
      "</div></div>";
    document.getElementById("diceBreakdownBody").innerHTML = bHtml;
  }

  function loadDiceSub(subId) {
    diceState.subId = subId;
    diceState.sol = solveDiceProblem(subId);
    diceState.steps = buildDiceSteps(subId, diceState.sol);
    diceState.currentStep = 0;
    diceState.tuples = generateDiceTuples(subId);
    diceState.vals = subId === "d1" ? [1, 3, 5] : [2, 2, 5];
    diceState.filter = "all";
    renderDiceAll();
    if (global.updateSharedFooter) global.updateSharedFooter();
  }

  function bindDiceEvents() {
    document.querySelectorAll("#diceSubTabs .prob-tab[data-dice-sub]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadDiceSub(btn.getAttribute("data-dice-sub"));
      });
    });
    document.getElementById("diceVisualBody").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-die-idx]");
      if (!btn) return;
      const idx = Number(btn.getAttribute("data-die-idx"));
      diceState.vals[idx] = (diceState.vals[idx] % 6) + 1;
      renderDiceAll();
    });
    document.getElementById("diceFilterControls").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-dice-filter]");
      if (!btn) return;
      diceState.filter = btn.getAttribute("data-dice-filter");
      renderDiceAll();
    });
    document.getElementById("diceGalleryBody").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-da]");
      if (!btn) return;
      diceState.vals = [
        Number(btn.getAttribute("data-da")),
        Number(btn.getAttribute("data-db")),
        Number(btn.getAttribute("data-dc"))
      ];
      renderDiceAll();
    });
  }

  global.DiceApp = {
    init: function () {
      bindDiceEvents();
      loadDiceSub("d1");
    },
    getStepInfo: function () {
      return {
        currentStep: diceState.currentStep,
        totalSteps: diceState.steps.length,
        guide: (diceState.steps[diceState.currentStep] && diceState.steps[diceState.currentStep].guide) || ""
      };
    },
    goToStep: function (idx) {
      diceState.currentStep = Math.max(0, Math.min(diceState.steps.length - 1, idx));
      renderDiceAll();
      if (global.updateSharedFooter) global.updateSharedFooter();
    },
    refresh: renderDiceAll,
    isModalOpen: function () { return false; },
    closeModal: function () {}
  };
})(typeof window !== "undefined" ? window : globalThis);
