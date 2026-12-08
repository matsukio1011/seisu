(function (global) {
  "use strict";

  const PERM_SUBPROBLEMS = {
    s1: {
      id: "s1",
      label: "(1)",
      getTitle: function (g) {
        return "女子" + g + "人が続いて並ぶ。";
      }
    },
    s2: {
      id: "s2",
      label: "(2)",
      getTitle: function (g, b) {
        return "女子" + g + "人，男子" + b + "人がそれぞれ続いて並ぶ。";
      }
    },
    s3: {
      id: "s3",
      label: "(3)",
      getTitle: function () {
        return "両端が男子である。";
      }
    },
    s4: {
      id: "s4",
      label: "(4)",
      getTitle: function () {
        return "どの男子も隣り合わない。";
      }
    }
  };

  function factorial(n) {
    let res = 1;
    for (let i = 2; i <= n; i++) {
      res *= i;
    }
    return res;
  }

  function permCount(n, r) {
    if (r < 0 || r > n) return 0;
    let res = 1;
    for (let i = 0; i < r; i++) {
      res *= n - i;
    }
    return res;
  }

  function nPrHtml(n, r) {
    return (
      '<span class="npr-wrap math-num"><sub class="npr-sub">' +
      n +
      '</sub><span class="npr-p">P</span><sub class="npr-sub">' +
      r +
      "</sub></span>"
    );
  }

  function factorialExpansion(n) {
    if (n <= 1) return "1";
    const parts = [];
    for (let i = n; i >= 1; i--) {
      parts.push(String(i));
    }
    return parts.join(" × ");
  }

  function permExpansion(n, r) {
    if (r <= 0) return "1";
    if (r > n) return "0";
    const parts = [];
    for (let i = 0; i < r; i++) {
      parts.push(String(n - i));
    }
    return parts.join(" × ");
  }

  /**
   * 問題 [32] の (1)〜(4) を一般の人数 (g, b) で厳密に解く
   */
  function solvePermProblem(subId, girlsCount, boysCount) {
    const g = Number(girlsCount);
    const b = Number(boysCount);

    if (subId === "s1") {
      const blocks = b + 1;
      const fBlocks = factorial(blocks);
      const fGirls = factorial(g);
      const answer = fBlocks * fGirls;
      return {
        subId: subId,
        g: g,
        b: b,
        answer: answer,
        impossible: false,
        factors: [
          {
            id: "blocks",
            label: "かたまりの並び方",
            exprHtml: '<span class="math-num">' + blocks + "!</span>",
            detail: factorialExpansion(blocks),
            value: fBlocks,
            meaning: "女子" + g + "人（1かたまり）と男子" + b + "人の計" + blocks + "個を並べる"
          },
          {
            id: "girls",
            label: "女子の並び方",
            exprHtml: '<span class="math-num">' + g + "!</span>",
            detail: factorialExpansion(g),
            value: fGirls,
            meaning: "女子" + g + "人のかたまりの中の順番を決める"
          }
        ],
        formulaHtml:
          '<span class="math-num">' +
          blocks +
          "! × " +
          g +
          "! = " +
          fBlocks +
          " × " +
          fGirls +
          " = " +
          answer +
          "</span>",
        mistakeInfo: {
          title: "よくある誤答：「女子の内部の並び（" + g + "!）」を掛け忘れる",
          wrongFormula: blocks + "! = " + fBlocks + " 通り",
          reason:
            "女子" +
            g +
            "人を1つの組にまとめたあと，その組の中で女子同士の順番が " +
            g +
            "! = " +
            fGirls +
            " 通りあります。"
        }
      };
    }

    if (subId === "s2") {
      const fGroups = 2;
      const fGirls = factorial(g);
      const fBoys = factorial(b);
      const answer = fGroups * fGirls * fBoys;
      return {
        subId: subId,
        g: g,
        b: b,
        answer: answer,
        impossible: false,
        factors: [
          {
            id: "groups",
            label: "2つの組の並び方",
            exprHtml: '<span class="math-num">2!</span>',
            detail: "2 × 1",
            value: fGroups,
            meaning: "〔女子の組〕と〔男子の組〕の左右の順番（女・男 ／ 男・女）"
          },
          {
            id: "girls",
            label: "女子の並び方",
            exprHtml: '<span class="math-num">' + g + "!</span>",
            detail: factorialExpansion(g),
            value: fGirls,
            meaning: "女子" + g + "人のかたまりの中の順番"
          },
          {
            id: "boys",
            label: "男子の並び方",
            exprHtml: '<span class="math-num">' + b + "!</span>",
            detail: factorialExpansion(b),
            value: fBoys,
            meaning: "男子" + b + "人のかたまりの中の順番"
          }
        ],
        formulaHtml:
          '<span class="math-num">2! × ' +
          g +
          "! × " +
          b +
          "! = 2 × " +
          fGirls +
          " × " +
          fBoys +
          " = " +
          answer +
          "</span>",
        mistakeInfo: {
          title: "よくある誤答：組の入れ替え「× 2!」を忘れてしまう",
          wrongFormula: g + "! × " + b + "! = " + fGirls * fBoys + " 通り",
          reason:
            "「女子が左・男子が右」だけでなく「男子が左・女子が右」もあるため，組の並び方 2! = 2 を掛ける必要があります。"
        }
      };
    }

    if (subId === "s3") {
      const impossible = b < 2;
      const endsVal = permCount(b, 2);
      const midCount = g + b - 2;
      const midVal = impossible ? 0 : factorial(midCount);
      const answer = endsVal * midVal;
      return {
        subId: subId,
        g: g,
        b: b,
        answer: answer,
        impossible: impossible,
        factors: impossible
          ? [
              {
                id: "ends",
                label: "両端の選び方",
                exprHtml: nPrHtml(b, 2),
                detail: "男子が2人未満",
                value: 0,
                meaning: "男子が" + b + "人しかいないため，両端（2席）を男子にできません"
              }
            ]
          : [
              {
                id: "ends",
                label: "両端（男子2人）",
                exprHtml: nPrHtml(b, 2),
                detail: permExpansion(b, 2),
                value: endsVal,
                meaning: "男子" + b + "人から2人を選び，左端・右端に並べる"
              },
              {
                id: "middle",
                label: "間の" + midCount + "人の並び方",
                exprHtml: '<span class="math-num">' + midCount + "!</span>",
                detail: factorialExpansion(midCount),
                value: midVal,
                meaning: "残った男子" + (b - 2) + "人と女子" + g + "人の計" + midCount + "人を間に並べる"
              }
            ],
        formulaHtml: impossible
          ? '<span class="math-num">0</span>'
          : nPrHtml(b, 2) +
            ' × <span class="math-num">' +
            midCount +
            "! = " +
            endsVal +
            " × " +
            midVal +
            " = " +
            answer +
            "</span>",
        mistakeInfo: impossible
          ? {
              title: "注意ポイント：男子が2人未満だと条件を満たせない",
              wrongFormula: "—",
              reason: "両端に異なる男子2人を置く必要があるため，男子が1人以下のときは 0通り です。"
            }
          : {
              title: "よくある誤答：間を「女子だけ（" + g + "!）」にしてしまう",
              wrongFormula:
                b + "P2 × " + g + "! = " + endsVal * factorial(g) + " 通り",
              reason:
                "両端に男子2人を置いても，まだ男子が " +
                (b - 2) +
                "人 残っています。女子" +
                g +
                "人と合わせて " +
                midCount +
                "人 を並べるので " +
                midCount +
                "! です。"
            }
      };
    }

    // s4: どの男子も隣り合わない
    const gaps = g + 1;
    const impossible = b > gaps;
    const fGirls = factorial(g);
    const pGaps = permCount(gaps, b);
    const answer = impossible ? 0 : fGirls * pGaps;
    const totalAll = factorial(g + b);
    const allBoysTogether = factorial(g + 1) * factorial(b);
    const wrongComplement = totalAll - allBoysTogether;

    return {
      subId: subId,
      g: g,
      b: b,
      answer: answer,
      impossible: impossible,
      factors: [
        {
          id: "girls",
          label: "先に女子を並べる",
          exprHtml: '<span class="math-num">' + g + "!</span>",
          detail: factorialExpansion(g),
          value: fGirls,
          meaning: "まず女子" + g + "人を1列に並べると，すき間が " + gaps + "か所 できる"
        },
        {
          id: "gaps",
          label: "すき間に男子を入れる",
          exprHtml: nPrHtml(gaps, b),
          detail: impossible ? "すき間不足 (" + gaps + " < " + b + ")" : permExpansion(gaps, b),
          value: pGaps,
          meaning: impossible
            ? "すき間 " + gaps + "か所 に対して男子が " + b + "人 いるため必ず隣り合う"
            : gaps + "か所のすき間から" + b + "か所を選び男子を1人ずつ並べる"
        }
      ],
      formulaHtml: impossible
        ? '<span class="math-num">0</span>'
        : '<span class="math-num">' +
          g +
          "! × </span>" +
          nPrHtml(gaps, b) +
          '<span class="math-num"> = ' +
          fGirls +
          " × " +
          pGaps +
          " = " +
          answer +
          "</span>",
      mistakeInfo: {
        title: "よくある誤答：全体から「男子" + b + "人が連続」を引く",
        wrongFormula:
          (g + b) + "! − " + (g + 1) + "! × " + b + "! = " + wrongComplement + " 通り",
        reason:
          b >= 3
            ? "「" +
              b +
              "人全員が連続」だけを引いても，「2人だけ隣り合い，残り1人が離れている」並び方が残ってしまいます。"
            : "隣り合わない条件は「先に他の人を並べてすき間に入れる」のが基本です。"
      }
    };
  }

  /**
   * 具体的な並び配列 [ { id, type: "G"|"B", num } ] が条件を満たすか判定し、違反インデックスも返す
   */
  function checkArrangement(arr, subId) {
    const n = arr.length;
    if (subId === "s1") {
      const girlIdxs = [];
      for (let i = 0; i < n; i++) {
        if (arr[i].type === "G") girlIdxs.push(i);
      }
      if (girlIdxs.length === 0) {
        return { ok: true, reason: "条件を満たしています。", badIndices: [] };
      }
      const span = girlIdxs[girlIdxs.length - 1] - girlIdxs[0] + 1;
      if (span === girlIdxs.length) {
        return {
          ok: true,
          reason: "女子" + girlIdxs.length + "人が途切れず続いて並んでいます。",
          badIndices: []
        };
      }
      const bad = [];
      for (let i = girlIdxs[0]; i <= girlIdxs[girlIdxs.length - 1]; i++) {
        if (arr[i].type === "B") bad.push(i);
      }
      return {
        ok: false,
        reason: "女子のまとまりの中に男子が割り込んでいます。",
        badIndices: bad
      };
    }

    if (subId === "s2") {
      const girlIdxs = [];
      const boyIdxs = [];
      for (let i = 0; i < n; i++) {
        if (arr[i].type === "G") girlIdxs.push(i);
        else boyIdxs.push(i);
      }
      const gOk =
        girlIdxs.length <= 1 ||
        girlIdxs[girlIdxs.length - 1] - girlIdxs[0] + 1 === girlIdxs.length;
      const bOk =
        boyIdxs.length <= 1 ||
        boyIdxs[boyIdxs.length - 1] - boyIdxs[0] + 1 === boyIdxs.length;
      if (gOk && bOk) {
        return {
          ok: true,
          reason: "女子の組と男子の組がそれぞれ続いて並んでいます。",
          badIndices: []
        };
      }
      const bad = [];
      if (!gOk && girlIdxs.length > 0) {
        for (let i = girlIdxs[0]; i <= girlIdxs[girlIdxs.length - 1]; i++) {
          if (arr[i].type === "B") bad.push(i);
        }
      }
      if (!bOk && boyIdxs.length > 0) {
        for (let i = boyIdxs[0]; i <= boyIdxs[boyIdxs.length - 1]; i++) {
          if (arr[i].type === "G") bad.push(i);
        }
      }
      return {
        ok: false,
        reason: "女子と男子が混ざっており，それぞれの組に分かれていません。",
        badIndices: bad
      };
    }

    if (subId === "s3") {
      if (n < 2) {
        return { ok: false, reason: "人数が足りません。", badIndices: [] };
      }
      const bad = [];
      if (arr[0].type !== "B") bad.push(0);
      if (arr[n - 1].type !== "B") bad.push(n - 1);
      if (bad.length === 0) {
        return {
          ok: true,
          reason: "左端も右端も男子になっています。",
          badIndices: []
        };
      }
      return {
        ok: false,
        reason: "両端（または片端）に女子が並んでいます。",
        badIndices: bad
      };
    }

    // s4: どの男子も隣り合わない
    const badSet = new Set();
    for (let i = 0; i < n - 1; i++) {
      if (arr[i].type === "B" && arr[i + 1].type === "B") {
        badSet.add(i);
        badSet.add(i + 1);
      }
    }
    if (badSet.size === 0) {
      return {
        ok: true,
        reason: "どの男子の間にも女子がいて，男子どうしが隣り合っていません。",
        badIndices: []
      };
    }
    return {
      ok: false,
      reason: "赤く表示した男子どうしが隣り合ってしまっています。",
      badIndices: Array.from(badSet)
    };
  }

  function buildPermSteps(subId, g, b, sol) {
    if (subId === "s1") {
      return [
        {
          title: "女子" + g + "人を「1つの大きなかたまり」と考える",
          guide: "「続いて並ぶ」ときは，その人たちを1つのまとまり（袋）に入れるのが基本です。",
          visualMode: "grouped",
          revealFactors: 0,
          bodyHtml:
            "<p>女子" +
            g +
            "人が離れないように，<strong>〔女子" +
            g +
            "人の組〕</strong> を1人とみなします。</p>" +
            "<p>すると，並べる対象は「女子の組（1つ）」と「男子" +
            b +
            "人」の合計 <span class=\"math-num\">1 + " +
            b +
            " = " +
            (b + 1) +
            "</span> 個になります。</p>"
        },
        {
          title: "かたまりのまま " + (b + 1) + "個を1列に並べる",
          guide: "下の「かたまりごと並び替え」ボタンを押して，4! 通りの動きを確認してみましょう。",
          visualMode: "grouped",
          revealFactors: 1,
          bodyHtml:
            "<p>女子の組と男子" +
            b +
            "人を1列に並べるので，<span class=\"math-num\">" +
            (b + 1) +
            "! = " +
            sol.factors[0].value +
            "</span> 通りです。</p>"
        },
        {
          title: "女子" + g + "人のかたまりの中の並び方を決める",
          guide: "かたまりの中身（女1〜女" + g + "）の順番も変えられるので，" + g + "! を掛けます。",
          visualMode: "grouped",
          revealFactors: 2,
          bodyHtml:
            "<p>かたまりの位置が決まったそれぞれの並び方に対して，女子" +
            g +
            "人の並び方が <span class=\"math-num\">" +
            g +
            "! = " +
            sol.factors[1].value +
            "</span> 通りずつあります。</p>"
        },
        {
          title: "積の法則で答えを求める",
          guide: "かたまりの並び方と，かたまりの中の並び方を掛け合わせます。",
          visualMode: "grouped",
          revealFactors: 2,
          bodyHtml:
            "<p>よって求める並び方は，次の通りです。</p>" +
            '<div class="math-line">' +
            sol.formulaHtml +
            "</div>" +
            '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
            sol.answer +
            " 通り</span></div>"
        }
      ];
    }

    if (subId === "s2") {
      return [
        {
          title: "女子の組と男子の組をそれぞれ1かたまりにする",
          guide: "女子と男子がどちらも「続いて並ぶ」ので，2つの組にまとめます。",
          visualMode: "two-blocks",
          revealFactors: 0,
          bodyHtml:
            "<p><strong>〔女子" +
            g +
            "人の組〕</strong> と <strong>〔男子" +
            b +
            "人の組〕</strong> の2つのかたまりを作ります。</p>"
        },
        {
          title: "2つの組の並び方を決める（2! 通り）",
          guide: "「女子が左・男子が右」と「男子が左・女子が右」の2通りがあります。",
          visualMode: "two-blocks",
          revealFactors: 1,
          bodyHtml:
            "<p>2つのかたまりの並べ方は <span class=\"math-num\">2! = 2</span> 通りです。</p>" +
            '<div class="warn-callout"><strong>【よくあるミス】</strong> この <span class="math-num">2!</span> を掛け忘れないように注意しましょう。</div>'
        },
        {
          title: "それぞれの組の中の並び方を決める",
          guide: "女子" + g + "人と男子" + b + "人それぞれの内部の順番を考えます。",
          visualMode: "two-blocks",
          revealFactors: 3,
          bodyHtml:
            "<p>女子" +
            g +
            "人の並び方は <span class=\"math-num\">" +
            g +
            "! = " +
            sol.factors[1].value +
            "</span> 通り，男子" +
            b +
            "人の並び方は <span class=\"math-num\">" +
            b +
            "! = " +
            sol.factors[2].value +
            "</span> 通りです。</p>"
        },
        {
          title: "積の法則で答えを求める",
          guide: "2つの組の並び × 女子の並び × 男子の並び を計算します。",
          visualMode: "two-blocks",
          revealFactors: 3,
          bodyHtml:
            "<p>すべて掛け合わせると，求める並び方は次の通りです。</p>" +
            '<div class="math-line">' +
            sol.formulaHtml +
            "</div>" +
            '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
            sol.answer +
            " 通り</span></div>"
        }
      ];
    }

    if (subId === "s3") {
      if (sol.impossible) {
        return [
          {
            title: "両端に男子を2人並べる条件を確認する",
            guide: "男子が2人未満のときは両端を男子にすることができません。",
            visualMode: "ends",
            revealFactors: 1,
            bodyHtml:
              "<p>両端（左端と右端）に異なる男子を2人並べる必要がありますが，男子が <span class=\"math-num\">" +
              b +
              "</span> 人しかいません。</p>" +
              '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">0 通り</span></div>'
          }
        ];
      }
      const midCount = g + b - 2;
      return [
        {
          title: "制限のある「両端」を先に決める",
          guide: "条件が厳しい場所（両端）から先に人を入れるのが順列の鉄則です。",
          visualMode: "ends",
          revealFactors: 0,
          bodyHtml:
            "<p>条件がついている「左端」と「右端」の2か所に，先に男子を入れます。</p>"
        },
        {
          title: "男子" + b + "人から2人を選んで両端に並べる",
          guide: "左端と右端の区別があるので，組合せではなく順列 P を使います。",
          visualMode: "ends",
          revealFactors: 1,
          bodyHtml:
            "<p>男子" +
            b +
            "人から2人を取り出して両端に並べる方法は " +
            nPrHtml(b, 2) +
            ' <span class="math-num">= ' +
            sol.factors[0].value +
            "</span> 通りです。</p>"
        },
        {
          title: "残りの" + midCount + "人を間に並べる",
          guide: "両端に使わなかった残りの男子も，女子と一緒に間へ並びます。",
          visualMode: "ends",
          revealFactors: 2,
          bodyHtml:
            "<p>両端に男子2人が入ったあと，残っているのは <strong>女子" +
            g +
            "人＋残りの男子" +
            (b - 2) +
            "人＝計 " +
            midCount +
            "人</strong> です。</p>" +
            "<p>この" +
            midCount +
            '人を間の' +
            midCount +
            'か所に並べる方法は <span class="math-num">' +
            midCount +
            "! = " +
            sol.factors[1].value +
            "</span> 通りです。</p>" +
            '<div class="warn-callout"><strong>【よくあるミス】</strong> 残った男子を忘れて <span class="math-num">' +
            g +
            "!</span> にしてしまわないよう注意！</div>"
        },
        {
          title: "積の法則で答えを求める",
          guide: "両端の決め方と，間の並べ方を掛け合わせます。",
          visualMode: "ends",
          revealFactors: 2,
          bodyHtml:
            "<p>よって求める並び方は，次の通りです。</p>" +
            '<div class="math-line">' +
            sol.formulaHtml +
            "</div>" +
            '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
            sol.answer +
            " 通り</span></div>"
        }
      ];
    }

    // s4
    const gaps = g + 1;
    if (sol.impossible) {
      return [
        {
          title: "女子を並べてすき間の数を数える",
          guide: "女子" + g + "人のすき間は " + gaps + "か所 しかありません。",
          visualMode: "gaps",
          revealFactors: 2,
          bodyHtml:
            "<p>女子" +
            g +
            "人を並べるとすき間は両端を含めて <span class=\"math-num\">" +
            gaps +
            "</span> か所できますが，男子が <span class=\"math-num\">" +
            b +
            "</span> 人いるため，どう並べても必ず隣り合う男子ができます。</p>" +
            '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">0 通り</span></div>'
        }
      ];
    }

    return [
      {
        title: "まず制限のない女子" + g + "人を1列に並べる",
        guide: "「隣り合わない」ときは，まず他の人（女子）を並べてすき間を作ります。",
        visualMode: "gaps-girls",
        revealFactors: 1,
        bodyHtml:
          "<p>どの男子も隣り合わないようにするため，先に女子" +
          g +
          "人を1列に並べます。</p>" +
          "<p>女子" +
          g +
          '人の並び方は <span class="math-num">' +
          g +
          "! = " +
          sol.factors[0].value +
          "</span> 通りです。</p>"
      },
      {
        title: "両端と女子の間にできる「" + gaps + "か所のすき間」を確認する",
        guide: "女子" + g + "人の間（" + (g - 1) + "か所）＋左端・右端（2か所）で合計 " + gaps + "か所 です。",
        visualMode: "gaps",
        revealFactors: 1,
        bodyHtml:
          "<p>女子" +
          g +
          "人が並ぶと，<strong>両端と女子どうしの間</strong> に合計 <span class=\"math-num\">" +
          g +
          " + 1 = " +
          gaps +
          "</span> か所のすき間（▲1〜▲" +
          gaps +
          "）ができます。</p>"
      },
      {
        title: gaps + "か所のすき間に男子" + b + "人を1人ずつ入れる",
        guide: "男子に区別があるので，異なるすき間を順番に選んで入れます（順列 P）。",
        visualMode: "gaps",
        revealFactors: 2,
        bodyHtml:
          "<p>この " +
          gaps +
          "か所のすき間から" +
          b +
          "か所を選んで男子" +
          b +
          "人を入れる方法は " +
          nPrHtml(gaps, b) +
          ' <span class="math-num">= ' +
          sol.factors[1].value +
          "</span> 通りです。</p>" +
          (b >= 3
            ? '<div class="warn-callout">' +
              "<strong>【よくある誤答】</strong> 全体から「男子" +
              b +
              "人すべてが連続する」を引くのは誤り！<br>" +
              "「2人だけ隣り合い，1人が離れる」場合（例：男1 男2 女1 男3 …）が残ってしまいます。" +
              '<div><button id="btnPermCounterexample" class="trap-demo-btn" type="button">2人だけ隣り合う反例を実験室に表示する</button></div>' +
              "</div>"
            : "")
      },
      {
        title: "積の法則で答えを求める",
        guide: "女子の並び方 × すき間への入れ方 を計算します。",
        visualMode: "gaps",
        revealFactors: 2,
        bodyHtml:
          "<p>よって求める並び方は，次の通りです。</p>" +
          '<div class="math-line">' +
          sol.formulaHtml +
          "</div>" +
          '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
          sol.answer +
          " 通り</span></div>"
      }
    ];
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      factorial: factorial,
      permCount: permCount,
      solvePermProblem: solvePermProblem,
      checkArrangement: checkArrangement,
      buildPermSteps: buildPermSteps
    };
    return;
  }

  // =========================================================================
  // ブラウザ UI コントローラー
  // =========================================================================
  const pState = {
    subId: "s1",
    g: 5,
    b: 3,
    solution: null,
    steps: [],
    currentStep: 0,
    // ビジュアルステージ用並び状態
    girlsOrder: [1, 2, 3, 4, 5],
    boysOrder: [1, 2, 3],
    s1BlockIndex: 0, // 女子かたまりが先頭〜末尾のどこにあるか
    s2GirlsFirst: true,
    s3MidOrder: [], // ["G1","G2",...,"B3"]
    s4GapChoices: [0, 2, 4],
    // 実験室（右パネル上）
    labOrder: [],
    labSelectedIdx: null,
    counterexampleActive: false
  };

  function makePeople(g, b) {
    const girls = [];
    for (let i = 1; i <= g; i++) {
      girls.push({ id: "G" + i, type: "G", num: i });
    }
    const boys = [];
    for (let i = 1; i <= b; i++) {
      boys.push({ id: "B" + i, type: "B", num: i });
    }
    return { girls: girls, boys: boys };
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function resetVisualAndLab() {
    const g = pState.g;
    const b = pState.b;
    pState.girlsOrder = [];
    for (let i = 1; i <= g; i++) pState.girlsOrder.push(i);
    pState.boysOrder = [];
    for (let i = 1; i <= b; i++) pState.boysOrder.push(i);
    pState.s1BlockIndex = 0;
    pState.s2GirlsFirst = true;

    // (3) 間の人: 女子全員 + 男子3番目以降
    pState.s3MidOrder = [];
    for (let i = 1; i <= g; i++) pState.s3MidOrder.push({ id: "G" + i, type: "G", num: i });
    for (let i = 3; i <= b; i++) pState.s3MidOrder.push({ id: "B" + i, type: "B", num: i });

    // (4) すき間位置 (0..g の範囲から最大 b 個)
    pState.s4GapChoices = [];
    for (let i = 0; i < b && i <= g; i++) {
      pState.s4GapChoices.push(Math.min(g, i * 2) % (g + 1));
    }
    // 重複なしに並べる
    const used = new Set();
    const cleanGaps = [];
    for (let i = 0; i <= g && cleanGaps.length < b; i += 2) {
      used.add(i);
      cleanGaps.push(i);
    }
    for (let i = 0; i <= g && cleanGaps.length < b; i++) {
      if (!used.has(i)) {
        used.add(i);
        cleanGaps.push(i);
      }
    }
    pState.s4GapChoices = cleanGaps;

    pState.labOrder = makeOkExample(pState.subId, g, b);
    pState.labSelectedIdx = null;
    pState.counterexampleActive = false;
  }

  function makeOkExample(subId, g, b) {
    const { girls, boys } = makePeople(g, b);
    if (subId === "s1" || subId === "s2") {
      return girls.concat(boys);
    }
    if (subId === "s3") {
      if (b < 2) return girls.concat(boys);
      return [boys[0]].concat(girls).concat(boys.slice(2)).concat([boys[1]]);
    }
    // s4: 交互に配置（女子のすき間に入れる）
    const res = [];
    let bi = 0;
    for (let gi = 0; gi < girls.length; gi++) {
      if (bi < boys.length && gi === 0) {
        res.push(boys[bi++]);
      }
      res.push(girls[gi]);
      if (bi < boys.length) {
        res.push(boys[bi++]);
      }
    }
    while (bi < boys.length) {
      res.push(boys[bi++]);
    }
    return res;
  }

  function makeNgExample(subId, g, b) {
    const { girls, boys } = makePeople(g, b);
    if (subId === "s1") {
      // 女子の間に男子を1人入れる
      return [girls[0], boys[0]].concat(girls.slice(1)).concat(boys.slice(1));
    }
    if (subId === "s2") {
      return [girls[0], boys[0]].concat(girls.slice(1)).concat(boys.slice(1));
    }
    if (subId === "s3") {
      return girls.concat(boys);
    }
    // s4: 男1・男2が隣り合い、男3だけ離れている反例
    if (b >= 3 && g >= 1) {
      return [boys[0], boys[1], girls[0], boys[2]]
        .concat(girls.slice(1))
        .concat(boys.slice(3));
    }
    return boys.concat(girls);
  }

  function createPersonChipHtml(person, options) {
    const opts = options || {};
    const isGirl = person.type === "G";
    const cls =
      "person-chip " +
      (isGirl ? "is-girl" : "is-boy") +
      (opts.selectable ? " is-selectable" : "") +
      (opts.selected ? " is-selected" : "") +
      (opts.bad ? " is-bad" : "") +
      (opts.compact ? " is-compact" : "");

    const svg =
      '<svg class="person-svg" viewBox="0 0 24 24" aria-hidden="true">' +
      '<circle cx="12" cy="7.5" r="4.2" fill="currentColor"/>' +
      '<path d="M4.5 20.5c0-4.1 3.35-6.8 7.5-6.8s7.5 2.7 7.5 6.8" fill="currentColor"/>' +
      "</svg>";

    const tag = opts.selectable ? "button" : "div";
    const attrs = opts.selectable
      ? ' type="button" data-lab-idx="' + opts.idx + '"'
      : "";

    return (
      "<" +
      tag +
      ' class="' +
      cls +
      '"' +
      attrs +
      ">" +
      svg +
      '<span class="person-label">' +
      (isGirl ? "女" : "男") +
      '<span class="math-num">' +
      person.num +
      "</span></span></" +
      tag +
      ">"
    );
  }

  function renderPermBanner() {
    document.getElementById("permMainLead").textContent =
      "女子" + pState.g + "人，男子" + pState.b + "人が1列に並ぶとき，次の並び方は何通りあるか。";
    const sub = PERM_SUBPROBLEMS[pState.subId];
    document.getElementById("permSubText").innerHTML =
      '<span class="prob-sub-label">' +
      sub.label +
      '</span><span class="prob-sub-body">' +
      sub.getTitle(pState.g, pState.b) +
      "</span>";
  }

  function renderPermVisualStage() {
    const stageEl = document.getElementById("permVisualBody");
    const actionsEl = document.getElementById("permVisualActions");
    const step = pState.steps[pState.currentStep];
    const mode = step ? step.visualMode : "grouped";
    const g = pState.g;
    const b = pState.b;

    if (mode === "grouped") {
      // (1) 女子かたまり＋男子
      actionsEl.innerHTML =
        '<button class="mini-btn" id="btnP1MoveBlock" type="button">かたまりごと並び替え</button>' +
        '<button class="mini-btn" id="btnP1ShuffleGirls" type="button">女子の中を並び替え</button>';

      const girlChips = pState.girlsOrder
        .map(function (num) {
          return createPersonChipHtml({ id: "G" + num, type: "G", num: num });
        })
        .join("");
      const blockHtml =
        '<div class="group-box is-girl-box">' +
        '<div class="group-box-tag">女子' +
        g +
        "人の組（1かたまり）</div>" +
        '<div class="group-box-items">' +
        girlChips +
        "</div></div>";

      const items = [];
      for (let i = 0; i < b; i++) {
        items.push(
          createPersonChipHtml({
            id: "B" + pState.boysOrder[i],
            type: "B",
            num: pState.boysOrder[i]
          })
        );
      }
      const pos = Math.min(pState.s1BlockIndex, items.length);
      items.splice(pos, 0, blockHtml);

      stageEl.innerHTML = '<div class="perm-lineup">' + items.join("") + "</div>";

      document.getElementById("btnP1MoveBlock").addEventListener("click", function () {
        pState.s1BlockIndex = (pState.s1BlockIndex + 1) % (b + 1);
        pState.boysOrder = shuffleArray(pState.boysOrder);
        renderPermVisualStage();
      });
      document.getElementById("btnP1ShuffleGirls").addEventListener("click", function () {
        pState.girlsOrder = shuffleArray(pState.girlsOrder);
        renderPermVisualStage();
      });
      return;
    }

    if (mode === "two-blocks") {
      // (2) 女子組・男子組の2ブロック
      actionsEl.innerHTML =
        '<button class="mini-btn" id="btnP2SwapBlocks" type="button">左右の組を入替 (2!)</button>' +
        '<button class="mini-btn" id="btnP2ShuffleGirls" type="button">女子の中を並び替え</button>' +
        '<button class="mini-btn" id="btnP2ShuffleBoys" type="button">男子の中を並び替え</button>';

      const gBox =
        '<div class="group-box is-girl-box"><div class="group-box-tag">女子' +
        g +
        '人の組</div><div class="group-box-items">' +
        pState.girlsOrder
          .map(function (num) {
            return createPersonChipHtml({ id: "G" + num, type: "G", num: num });
          })
          .join("") +
        "</div></div>";

      const bBox =
        '<div class="group-box is-boy-box"><div class="group-box-tag">男子' +
        b +
        '人の組</div><div class="group-box-items">' +
        pState.boysOrder
          .map(function (num) {
            return createPersonChipHtml({ id: "B" + num, type: "B", num: num });
          })
          .join("") +
        "</div></div>";

      stageEl.innerHTML =
        '<div class="perm-lineup">' +
        (pState.s2GirlsFirst ? gBox + bBox : bBox + gBox) +
        "</div>";

      document.getElementById("btnP2SwapBlocks").addEventListener("click", function () {
        pState.s2GirlsFirst = !pState.s2GirlsFirst;
        renderPermVisualStage();
      });
      document.getElementById("btnP2ShuffleGirls").addEventListener("click", function () {
        pState.girlsOrder = shuffleArray(pState.girlsOrder);
        renderPermVisualStage();
      });
      document.getElementById("btnP2ShuffleBoys").addEventListener("click", function () {
        pState.boysOrder = shuffleArray(pState.boysOrder);
        renderPermVisualStage();
      });
      return;
    }

    if (mode === "ends") {
      // (3) 両端が男子
      if (b < 2) {
        actionsEl.innerHTML = "";
        stageEl.innerHTML =
          '<div class="perm-empty-msg">男子が2人未満のため，両端を男子にすることができません。</div>';
        return;
      }
      actionsEl.innerHTML =
        '<button class="mini-btn" id="btnP3SwapEnds" type="button">両端の男子を変える</button>' +
        '<button class="mini-btn" id="btnP3ShuffleMid" type="button">間の' +
        (g + b - 2) +
        "人を並び替え</button>";

      const leftBoy = { id: "B" + pState.boysOrder[0], type: "B", num: pState.boysOrder[0] };
      const rightBoy = { id: "B" + pState.boysOrder[1], type: "B", num: pState.boysOrder[1] };
      const midPeople = [];
      for (let i = 0; i < pState.s3MidOrder.length; i++) {
        const p = pState.s3MidOrder[i];
        if (p.type === "B") {
          const restIdx = i - g + 2;
          const bNum = pState.boysOrder[restIdx] || p.num;
          midPeople.push({ id: "B" + bNum, type: "B", num: bNum });
        } else {
          midPeople.push(p);
        }
      }

      const seats = [leftBoy].concat(midPeople).concat([rightBoy]);
      const seatsHtml = seats
        .map(function (person, idx) {
          const isEnd = idx === 0 || idx === seats.length - 1;
          return (
            '<div class="seat-slot' +
            (isEnd ? " is-end-seat" : "") +
            '">' +
            '<div class="seat-label">' +
            (idx === 0 ? "左端" : idx === seats.length - 1 ? "右端" : idx + 1 + "番") +
            "</div>" +
            createPersonChipHtml(person) +
            "</div>"
          );
        })
        .join("");

      stageEl.innerHTML = '<div class="perm-lineup is-seats">' + seatsHtml + "</div>";

      document.getElementById("btnP3SwapEnds").addEventListener("click", function () {
        pState.boysOrder = shuffleArray(pState.boysOrder);
        renderPermVisualStage();
      });
      document.getElementById("btnP3ShuffleMid").addEventListener("click", function () {
        pState.s3MidOrder = shuffleArray(pState.s3MidOrder);
        renderPermVisualStage();
      });
      return;
    }

    // (4) gaps / gaps-girls
    const showBoysInGaps = mode === "gaps" && b <= g + 1;
    actionsEl.innerHTML =
      '<button class="mini-btn" id="btnP4ShuffleGirls" type="button">女子を並び替え</button>' +
      (showBoysInGaps
        ? '<button class="mini-btn" id="btnP4ShuffleGaps" type="button">すき間の入れ方を変える</button>'
        : "");

    const gapToBoy = {};
    if (showBoysInGaps) {
      for (let i = 0; i < b; i++) {
        const gapPos = pState.s4GapChoices[i];
        gapToBoy[gapPos] = { id: "B" + pState.boysOrder[i], type: "B", num: pState.boysOrder[i] };
      }
    }

    let lineupHtml = "";
    for (let idx = 0; idx <= g; idx++) {
      const boyInGap = gapToBoy[idx];
      lineupHtml +=
        '<div class="gap-slot' +
        (boyInGap ? " is-filled" : "") +
        '">' +
        '<div class="gap-num">▲' +
        (idx + 1) +
        "</div>" +
        (boyInGap ? createPersonChipHtml(boyInGap, { compact: true }) : '<span class="gap-empty">すき間</span>') +
        "</div>";

      if (idx < g) {
        lineupHtml += createPersonChipHtml({
          id: "G" + pState.girlsOrder[idx],
          type: "G",
          num: pState.girlsOrder[idx]
        });
      }
    }

    stageEl.innerHTML = '<div class="perm-lineup is-gaps">' + lineupHtml + "</div>";

    document.getElementById("btnP4ShuffleGirls").addEventListener("click", function () {
      pState.girlsOrder = shuffleArray(pState.girlsOrder);
      renderPermVisualStage();
    });
    const gapBtn = document.getElementById("btnP4ShuffleGaps");
    if (gapBtn) {
      gapBtn.addEventListener("click", function () {
        const allGaps = [];
        for (let i = 0; i <= g; i++) allGaps.push(i);
        pState.s4GapChoices = shuffleArray(allGaps).slice(0, b);
        pState.boysOrder = shuffleArray(pState.boysOrder);
        renderPermVisualStage();
      });
    }
  }

  function renderPermStepsBoard() {
    const board = document.getElementById("permStepsBoard");
    const progressLabel = document.getElementById("permStepProgressLabel");
    progressLabel.textContent =
      "ステップ " + (pState.currentStep + 1) + " / " + pState.steps.length;

    let html = "";
    for (let i = 0; i <= pState.currentStep; i++) {
      const st = pState.steps[i];
      const isActive = i === pState.currentStep;
      html +=
        '<article class="step-card' +
        (isActive ? " is-active" : "") +
        '">' +
        '<div class="step-card-head">' +
        '<span class="step-num-tag">STEP ' +
        (i + 1) +
        "</span>" +
        '<div class="step-card-title">' +
        st.title +
        "</div></div>" +
        '<div class="step-card-body">' +
        st.bodyHtml +
        "</div></article>";
    }
    board.innerHTML = html;

    const ceBtn = document.getElementById("btnPermCounterexample");
    if (ceBtn) {
      ceBtn.classList.toggle("active", pState.counterexampleActive);
      ceBtn.addEventListener("click", function () {
        pState.counterexampleActive = true;
        pState.labOrder = makeNgExample("s4", pState.g, pState.b);
        pState.labSelectedIdx = null;
        renderPermLab();
        renderPermStepsBoard();
      });
    }
    board.scrollTop = board.scrollHeight;
  }

  function renderPermLab() {
    const rowEl = document.getElementById("permLabRow");
    const statusEl = document.getElementById("permLabStatus");
    const judge = checkArrangement(pState.labOrder, pState.subId);
    const badSet = new Set(judge.badIndices);

    rowEl.innerHTML = pState.labOrder
      .map(function (person, idx) {
        return createPersonChipHtml(person, {
          selectable: true,
          selected: pState.labSelectedIdx === idx,
          bad: badSet.has(idx),
          idx: idx
        });
      })
      .join("");

    statusEl.className = "lab-status " + (judge.ok ? "is-ok" : "is-ng");
    statusEl.innerHTML =
      '<span class="lab-mark">' +
      (judge.ok ? "◯ 条件を満たしています" : "✕ 条件を満たしていません") +
      '</span><span class="lab-reason">' +
      judge.reason +
      "</span>";
  }

  function renderPermBreakdown() {
    const wrap = document.getElementById("permBreakdownBody");
    const sol = pState.solution;
    const step = pState.steps[pState.currentStep];
    const revealed = step ? step.revealFactors : 0;

    let cardsHtml = '<div class="factor-cards">';
    for (let i = 0; i < sol.factors.length; i++) {
      const f = sol.factors[i];
      const isShown = i < revealed;
      cardsHtml +=
        '<div class="factor-card' +
        (isShown ? " is-revealed" : " is-masked") +
        '">' +
        '<div class="factor-label">' +
        f.label +
        "</div>" +
        '<div class="factor-expr">' +
        (isShown ? f.exprHtml + ' <span class="math-num">= ' + f.value + "</span>" : "？") +
        "</div>" +
        '<div class="factor-detail">' +
        (isShown ? f.detail : "ステップを進めると表示されます") +
        "</div>" +
        '<div class="factor-meaning">' +
        f.meaning +
        "</div></div>";
    }
    cardsHtml += "</div>";

    const isFinalStep = pState.currentStep === pState.steps.length - 1;
    let totalHtml = "";
    if (isFinalStep) {
      totalHtml =
        '<div class="breakdown-total">' +
        '<div class="math-line">' +
        sol.formulaHtml +
        "</div>" +
        '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
        sol.answer +
        " 通り</span></div>" +
        "</div>";
    }

    const mistakeHtml =
      '<div class="mistake-card">' +
      '<div class="mistake-title">' +
      sol.mistakeInfo.title +
      "</div>" +
      '<div class="mistake-wrong math-num">誤答例：' +
      sol.mistakeInfo.wrongFormula +
      "</div>" +
      '<div class="mistake-reason">' +
      sol.mistakeInfo.reason +
      "</div></div>";

    wrap.innerHTML = cardsHtml + totalHtml + mistakeHtml;
  }

  function renderPermTabs() {
    document.querySelectorAll("#permSubTabs .prob-tab[data-perm-sub]").forEach(function (btn) {
      const sid = btn.getAttribute("data-perm-sub");
      const active = sid === pState.subId;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function renderPermAll() {
    renderPermTabs();
    renderPermBanner();
    renderPermVisualStage();
    renderPermStepsBoard();
    renderPermLab();
    renderPermBreakdown();
  }

  function loadPermSubproblem(subId) {
    pState.subId = subId;
    pState.solution = solvePermProblem(subId, pState.g, pState.b);
    pState.steps = buildPermSteps(subId, pState.g, pState.b, pState.solution);
    pState.currentStep = 0;
    resetVisualAndLab();
    renderPermAll();
    if (global.updateSharedFooter) {
      global.updateSharedFooter();
    }
  }

  function goToPermStep(idx) {
    const clamped = Math.max(0, Math.min(pState.steps.length - 1, idx));
    pState.currentStep = clamped;
    renderPermVisualStage();
    renderPermStepsBoard();
    renderPermBreakdown();
    if (global.updateSharedFooter) {
      global.updateSharedFooter();
    }
  }

  function openPermCustomModal() {
    document.getElementById("inputGirls").value = pState.g;
    document.getElementById("inputBoys").value = pState.b;
    document.getElementById("permCustomModal").classList.add("is-open");
  }

  function closePermCustomModal() {
    document.getElementById("permCustomModal").classList.remove("is-open");
  }

  function bindPermEvents() {
    document.querySelectorAll("#permSubTabs .prob-tab[data-perm-sub]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadPermSubproblem(btn.getAttribute("data-perm-sub"));
      });
    });

    document.getElementById("btnOpenPermCustom").addEventListener("click", openPermCustomModal);
    document.getElementById("btnClosePermCustom").addEventListener("click", closePermCustomModal);
    document.getElementById("btnCancelPermCustom").addEventListener("click", closePermCustomModal);
    document.getElementById("permCustomModal").addEventListener("click", function (e) {
      if (e.target.id === "permCustomModal") closePermCustomModal();
    });

    document.querySelectorAll(".perm-step-adj").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = btn.getAttribute("data-target");
        const delta = Number(btn.getAttribute("data-delta"));
        const input = document.getElementById(target);
        const min = Number(input.min);
        const max = Number(input.max);
        const cur = parseInt(input.value || "1", 10);
        input.value = Math.max(min, Math.min(max, (isNaN(cur) ? min : cur) + delta));
      });
    });

    const PERM_PRESETS = {
      default32: { g: 5, b: 3 },
      small: { g: 3, b: 2 },
      impossible: { g: 2, b: 4 }
    };
    document.querySelectorAll("[data-perm-preset]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        const p = PERM_PRESETS[chip.getAttribute("data-perm-preset")];
        if (!p) return;
        document.getElementById("inputGirls").value = p.g;
        document.getElementById("inputBoys").value = p.b;
      });
    });

    document.getElementById("btnApplyPermCustom").addEventListener("click", function () {
      const gEl = document.getElementById("inputGirls");
      const bEl = document.getElementById("inputBoys");
      const gVal = Math.max(1, Math.min(6, parseInt(gEl.value || "5", 10)));
      const bVal = Math.max(1, Math.min(5, parseInt(bEl.value || "3", 10)));
      pState.g = isNaN(gVal) ? 5 : gVal;
      pState.b = isNaN(bVal) ? 3 : bVal;
      closePermCustomModal();
      loadPermSubproblem(pState.subId);
    });

    // 実験室でのクリック入れ替え
    document.getElementById("permLabRow").addEventListener("click", function (e) {
      const chip = e.target.closest("[data-lab-idx]");
      if (!chip) return;
      const idx = Number(chip.getAttribute("data-lab-idx"));
      if (pState.labSelectedIdx === null) {
        pState.labSelectedIdx = idx;
      } else if (pState.labSelectedIdx === idx) {
        pState.labSelectedIdx = null;
      } else {
        const tmp = pState.labOrder[pState.labSelectedIdx];
        pState.labOrder[pState.labSelectedIdx] = pState.labOrder[idx];
        pState.labOrder[idx] = tmp;
        pState.labSelectedIdx = null;
        pState.counterexampleActive = false;
      }
      renderPermLab();
    });

    document.getElementById("btnLabOk").addEventListener("click", function () {
      pState.labOrder = makeOkExample(pState.subId, pState.g, pState.b);
      pState.labSelectedIdx = null;
      pState.counterexampleActive = false;
      renderPermLab();
    });
    document.getElementById("btnLabNg").addEventListener("click", function () {
      pState.labOrder = makeNgExample(pState.subId, pState.g, pState.b);
      pState.labSelectedIdx = null;
      renderPermLab();
    });
    document.getElementById("btnLabReset").addEventListener("click", function () {
      const { girls, boys } = makePeople(pState.g, pState.b);
      pState.labOrder = girls.concat(boys);
      pState.labSelectedIdx = null;
      pState.counterexampleActive = false;
      renderPermLab();
    });
  }

  global.PermApp = {
    init: function () {
      bindPermEvents();
      loadPermSubproblem("s1");
    },
    getStepInfo: function () {
      const cur = pState.currentStep;
      return {
        currentStep: cur,
        totalSteps: pState.steps.length,
        guide: (pState.steps[cur] && pState.steps[cur].guide) || ""
      };
    },
    goToStep: goToPermStep,
    refresh: renderPermAll,
    isModalOpen: function () {
      return document.getElementById("permCustomModal").classList.contains("is-open");
    },
    closeModal: closePermCustomModal
  };
})(typeof window !== "undefined" ? window : globalThis);
