(function (global) {
  "use strict";

  const DENOMS = [10, 50, 100, 500];

  const PRESET_PROBLEMS = {
    p1: {
      id: "p1",
      label: "(1)",
      text: "10円硬貨 4枚，50円硬貨 1枚，100円硬貨 3枚",
      counts: { 10: 4, 50: 1, 100: 3, 500: 0 },
      defaultInspectAmount: 150
    },
    p2: {
      id: "p2",
      label: "(2)",
      text: "10円硬貨 2枚，50円硬貨 3枚，100円硬貨 3枚",
      counts: { 10: 2, 50: 3, 100: 3, 500: 0 },
      defaultInspectAmount: 100
    },
    p3: {
      id: "p3",
      label: "(3)",
      text: "10円硬貨 7枚，50円硬貨 1枚，100円硬貨 3枚",
      counts: { 10: 7, 50: 1, 100: 3, 500: 0 },
      defaultInspectAmount: 100
    }
  };

  function cloneGroups(groups) {
    return groups.map(function (g) {
      return {
        denom: g.denom,
        count: g.count,
        sources: g.sources.map(function (s) {
          return { fromDenom: s.fromDenom, addedCount: s.addedCount };
        })
      };
    });
  }

  /**
   * 現在の硬貨構成（またはグループ配列）から作れる全金額を列挙する
   */
  function computeAmountMapFromGroups(groups) {
    const active = groups.filter(function (g) {
      return g.count > 0;
    });
    const waysByAmount = new Map();
    const currentCombo = {};
    let totalWaysAll = 1;
    for (let i = 0; i < active.length; i++) {
      totalWaysAll *= active[i].count + 1;
    }

    function dfs(idx, sum) {
      if (idx === active.length) {
        if (sum === 0) return;
        const snapshot = {};
        for (let i = 0; i < active.length; i++) {
          const d = active[i].denom;
          if (currentCombo[d] > 0) {
            snapshot[d] = currentCombo[d];
          }
        }
        if (!waysByAmount.has(sum)) {
          waysByAmount.set(sum, []);
        }
        waysByAmount.get(sum).push(snapshot);
        return;
      }
      const d = active[idx].denom;
      const maxC = active[idx].count;
      for (let c = 0; c <= maxC; c++) {
        currentCombo[d] = c;
        dfs(idx + 1, sum + d * c);
      }
    }

    dfs(0, 0);

    let maxAmount = 0;
    for (let i = 0; i < active.length; i++) {
      maxAmount += active[i].denom * active[i].count;
    }

    const duplicateAmounts = [];
    waysByAmount.forEach(function (ways, amt) {
      if (ways.length >= 2) {
        duplicateAmounts.push(amt);
      }
    });
    duplicateAmounts.sort(function (a, b) {
      return a - b;
    });

    const totalWays = totalWaysAll - 1;
    const uniqueCount = waysByAmount.size;

    return {
      waysByAmount: waysByAmount,
      totalWays: totalWays,
      uniqueCount: uniqueCount,
      duplicateExcess: totalWays - uniqueCount,
      duplicateAmounts: duplicateAmounts,
      maxAmount: maxAmount
    };
  }

  function countsToGroups(counts) {
    const groups = [];
    for (let i = 0; i < DENOMS.length; i++) {
      const d = DENOMS[i];
      const c = Number(counts[d] || 0);
      if (c > 0) {
        groups.push({
          denom: d,
          count: c,
          sources: [{ fromDenom: d, addedCount: c }]
        });
      }
    }
    return groups;
  }

  function computeAmountMap(counts) {
    return computeAmountMapFromGroups(countsToGroups(counts));
  }

  /**
   * 小さい硬貨から順に上限チェックし、重複があれば上の硬貨を両替してまとめる
   */
  function computeExchangeStages(counts) {
    const initialGroups = countsToGroups(counts);
    const activeGroups = [];
    const stages = [];

    for (let i = 0; i < initialGroups.length; i++) {
      const incoming = initialGroups[i];
      if (activeGroups.length > 0) {
        const prev = activeGroups[activeGroups.length - 1];
        const prevMax = prev.denom * prev.count;
        if (prevMax >= incoming.denom) {
          const factor = incoming.denom / prev.denom;
          const added = incoming.count * factor;
          const beforeGroups = cloneGroups(activeGroups).concat(
            initialGroups.slice(i).map(function (g) {
              return cloneGroups([g])[0];
            })
          );

          prev.count += added;
          prev.sources.push({
            fromDenom: incoming.denom,
            addedCount: added,
            origCount: incoming.count
          });

          const afterGroups = cloneGroups(activeGroups).concat(
            initialGroups.slice(i + 1).map(function (g) {
              return cloneGroups([g])[0];
            })
          );

          stages.push({
            stageIndex: stages.length + 1,
            fromDenom: incoming.denom,
            fromCount: incoming.count,
            toDenom: prev.denom,
            addedCount: added,
            triggerMax: prevMax,
            newTargetCount: prev.count,
            beforeGroups: beforeGroups,
            afterGroups: afterGroups,
            afterMap: computeAmountMapFromGroups(afterGroups)
          });
          continue;
        }
      }
      activeGroups.push({
        denom: incoming.denom,
        count: incoming.count,
        sources: incoming.sources.map(function (s) {
          return { fromDenom: s.fromDenom, addedCount: s.addedCount };
        })
      });
    }

    const finalGroups = activeGroups;
    let formulaProduct = 1;
    for (let i = 0; i < finalGroups.length; i++) {
      formulaProduct *= finalGroups[i].count + 1;
    }
    const formulaCount = finalGroups.length > 0 ? formulaProduct - 1 : 0;

    return {
      initialGroups: initialGroups,
      finalGroups: finalGroups,
      stages: stages,
      formulaCount: formulaCount
    };
  }

  function formatGroupFormula(groups) {
    const parts = [];
    for (let i = 0; i < groups.length; i++) {
      parts.push("(" + groups[i].count + " + 1)");
    }
    if (parts.length === 0) return "0";
    return parts.join(" × ") + " − 1";
  }

  function analyzeCoins(counts) {
    const originalMap = computeAmountMap(counts);
    const exchange = computeExchangeStages(counts);
    const finalMap =
      exchange.stages.length > 0
        ? exchange.stages[exchange.stages.length - 1].afterMap
        : originalMap;

    const consistent =
      exchange.formulaCount === originalMap.uniqueCount &&
      finalMap.uniqueCount === originalMap.uniqueCount &&
      finalMap.duplicateExcess === 0;

    return {
      counts: Object.assign({ 10: 0, 50: 0, 100: 0, 500: 0 }, counts),
      originalMap: originalMap,
      exchange: exchange,
      finalMap: finalMap,
      consistent: consistent
    };
  }

  function formatCountsText(counts) {
    const parts = [];
    for (let i = 0; i < DENOMS.length; i++) {
      const d = DENOMS[i];
      if (counts[d] > 0) {
        parts.push(d + "円硬貨 " + counts[d] + "枚");
      }
    }
    return parts.join("，");
  }

  /**
   * 各問題ごとのステップ解説データを構築する
   */
  function buildSteps(problem, analysis) {
    const counts = analysis.counts;
    const orig = analysis.originalMap;
    const ex = analysis.exchange;
    const finalGroups = ex.finalGroups;
    const formulaStr = formatGroupFormula(finalGroups);

    if (problem.id === "p1") {
      return [
        {
          title: "各硬貨の枚数とつくれる最大金額を確認する",
          guide: "まずは小さい硬貨から順に，上の硬貨の金額に届くか確認します。",
          coinMode: "original",
          revealStats: false,
          bodyHtml:
            "<p>10円硬貨 4枚で最大 <span class=\"math-num\">40</span>円（50円未満），50円硬貨 1枚で <span class=\"math-num\">50</span>円（100円未満）です。</p>" +
            "<p>どの硬貨も上の硬貨の金額以上にならないため，同じ金額になる別の組み合わせ（重複）は <span class=\"math-num\">0</span>通り です。</p>"
        },
        {
          title: "「0枚」も含めた出し方の総数を考える",
          guide: "各硬貨を「0枚〜手持ちの枚数」まで選ぶ組み合わせを考えます。",
          coinMode: "original",
          revealStats: false,
          bodyHtml:
            "<p>重複がないので，硬貨の出し方の違いがそのまま金額の違いになります。</p>" +
            "<p>・10円硬貨（4枚）：0〜4枚の <span class=\"math-num\">4 + 1 = 5</span> 通り<br>" +
            "・50円硬貨（1枚）：0〜1枚の <span class=\"math-num\">1 + 1 = 2</span> 通り<br>" +
            "・100円硬貨（3枚）：0〜3枚の <span class=\"math-num\">3 + 1 = 4</span> 通り</p>"
        },
        {
          title: "0円（すべて0枚）を除いて計算する",
          guide: "「すべて0枚」の1通りを引くと，ちょうど支払える金額の総数が求まります。",
          coinMode: "original",
          revealStats: true,
          bodyHtml:
            "<p>すべて0枚（0円）になる <span class=\"math-num\">1</span> 通りだけを除きます。</p>" +
            "<div class=\"math-line\">(4 + 1) × (1 + 1) × (3 + 1) − 1 = 5 × 2 × 4 − 1 = 39</div>" +
            "<div class=\"final-answer-block\"><span class=\"final-answer-label\">答え</span><span class=\"final-answer-value\">39 通り</span></div>"
        }
      ];
    }

    if (problem.id === "p2") {
      return [
        {
          title: "そのまま掛け算すると何が起きるか確認する",
          guide: "右のマップでオレンジ色の「×2」タイル（100円など）を確認してみましょう。",
          coinMode: "original",
          revealStats: true,
          bodyHtml:
            "<p>重複を気にせずそのまま計算すると，<span class=\"math-num\">(2 + 1) × (3 + 1) × (3 + 1) − 1 = 47</span> 通りになります。</p>" +
            "<p>しかし <span class=\"math-num\">50 × 3 = 150 ≧ 100</span> なので，たとえば <span class=\"math-num\">100円×1</span> と <span class=\"math-num\">50円×2</span> のように同じ金額が重複してしまいます。</p>"
        },
        {
          title: "100円硬貨を50円硬貨に両替する",
          guide: "50円硬貨だけで100円以上にできるため，100円硬貨をすべて50円硬貨にくずします。",
          coinMode: "stage-1",
          revealStats: true,
          bodyHtml:
            "<p>10円硬貨は2枚（最大 <span class=\"math-num\">20</span>円 &lt; 50円）なので重複しません。</p>" +
            "<p>一方，50円硬貨が3枚で100円以上つくれるため，<span class=\"math-num\">100円硬貨 3枚</span> を <span class=\"math-num\">50円硬貨 6枚</span> に両替します。</p>" +
            "<p>すると手持ちは <strong>10円硬貨 2枚，50円硬貨 <span class=\"math-num\">3 + 6 = 9</span>枚</strong> と同じ金額が作れる状態になります。</p>"
        },
        {
          title: "重複のない状態で計算する",
          guide: "右のマップで「元の硬貨」と「両替後」を切り替えて，作れる金額が全く同じことを確認しましょう。",
          coinMode: "stage-1",
          revealStats: true,
          bodyHtml:
            "<p>両替後の 10円 2枚（最大20円 &lt; 50円）と 50円 9枚には重複がありません。</p>" +
            "<div class=\"math-line\">(2 + 1) × (9 + 1) − 1 = 3 × 10 − 1 = 29</div>" +
            "<div class=\"final-answer-block\"><span class=\"final-answer-label\">答え</span><span class=\"final-answer-value\">29 通り</span></div>"
        }
      ];
    }

    if (problem.id === "p3") {
      return [
        {
          title: "そのまま計算した場合の重複を確認する",
          guide: "小さい硬貨から順に，上の硬貨の金額に届くか確認します。",
          coinMode: "original",
          revealStats: true,
          bodyHtml:
            "<p>そのまま計算すると <span class=\"math-num\">(7 + 1) × (1 + 1) × (3 + 1) − 1 = 63</span> 通りですが，多くの重複が含まれます。</p>" +
            "<p>まず最小の10円硬貨を見ると，<span class=\"math-num\">10 × 7 = 70 ≧ 50</span> なので50円と重複します。</p>"
        },
        {
          title: "第1段階：50円硬貨を10円硬貨に両替する",
          guide: "50円1枚を10円5枚にくずすと，10円硬貨が合計12枚になります。",
          coinMode: "stage-1",
          revealStats: true,
          bodyHtml:
            "<p>50円硬貨 <span class=\"math-num\">1枚</span> を 10円硬貨 <span class=\"math-num\">5枚</span> に両替すると，<strong>10円硬貨 <span class=\"math-num\">7 + 5 = 12</span>枚，100円硬貨 3枚</strong> になります。</p>" +
            "<div class=\"warn-callout\">" +
            "<strong>【よくある誤答】ここで止めて 51通り にしてしまうミス！</strong><br>" +
            "10円12枚と100円3枚で <span class=\"math-num\">(12 + 1) × (3 + 1) − 1 = 51</span> 通りとすると誤りです。<br>" +
            "なぜなら <span class=\"math-num\">10 × 12 = 120 ≧ 100</span> なので，さらに100円と重複しているからです。" +
            "<div><button id=\"btnTrapDemo\" class=\"trap-demo-btn\" type=\"button\">「51通り」でまだ重複する9か所を見る</button></div>" +
            "</div>"
        },
        {
          title: "第2段階（連鎖両替）：100円硬貨も10円硬貨に両替する",
          guide: "増えた10円硬貨12枚が100円以上に届くため，100円硬貨もすべて10円に両替します。",
          coinMode: "stage-2",
          revealStats: true,
          bodyHtml:
            "<p>10円硬貨が <span class=\"math-num\">12</span>枚（最大 <span class=\"math-num\">120</span>円 ≧ 100円）あるため，今度は <span class=\"math-num\">100円硬貨 3枚</span> も <span class=\"math-num\">10円硬貨 30枚</span> に両替できます。</p>" +
            "<p>最終的に <strong>10円硬貨が <span class=\"math-num\">7 + 5 + 30 = 42</span>枚</strong> と同じ金額が作れることになります。</p>"
        },
        {
          title: "42枚分の金額を数えて答えを求める",
          guide: "10円から420円まで10円きざみですべての金額が1通りずつ作れます。",
          coinMode: "stage-2",
          revealStats: true,
          bodyHtml:
            "<p>10円硬貨 42枚で 0円を除いて 1枚〜42枚 の出し方があります。</p>" +
            "<div class=\"math-line\">(42 + 1) − 1 = 42</div>" +
            "<div class=\"final-answer-block\"><span class=\"final-answer-label\">答え</span><span class=\"final-answer-value\">42 通り</span></div>"
        }
      ];
    }

    // 自由設定問題用の動的ステップ
    const steps = [];
    const naiveCalc = formatGroupFormula(ex.initialGroups);
    steps.push({
      title: "元の硬貨と単純計算の総数を確認する",
      guide: "小さい硬貨から順に，上の硬貨の金額以上に届く箇所がないか確認します。",
      coinMode: "original",
      revealStats: ex.stages.length > 0,
      bodyHtml:
        "<p>手持ちの硬貨は <strong>" + formatCountsText(counts) + "</strong> です。</p>" +
        "<p>重複を考えずに組み合わせを数えると <span class=\"math-num\">" + naiveCalc + " = " + orig.totalWays + "</span> 通りです。" +
        (ex.stages.length === 0
          ? "どの硬貨も上の硬貨の金額に届かないため，重複はありません。"
          : "右のマップでは重複する金額が <span class=\"math-num\">" + orig.duplicateExcess + "</span> 通り分含まれています。") +
        "</p>"
    });

    for (let s = 0; s < ex.stages.length; s++) {
      const st = ex.stages[s];
      steps.push({
        title: "両替 " + (s + 1) + "：" + st.fromDenom + "円硬貨を" + st.toDenom + "円硬貨にくずす",
        guide: st.toDenom + "円硬貨の合計が " + st.triggerMax + "円 ≧ " + st.fromDenom + "円 なので両替します。",
        coinMode: "stage-" + (s + 1),
        revealStats: true,
        bodyHtml:
          "<p><span class=\"math-num\">" + st.toDenom + "</span>円硬貨だけで最大 <span class=\"math-num\">" + st.triggerMax + "</span>円（≧ <span class=\"math-num\">" + st.fromDenom + "</span>円）を作れるため，</p>" +
          "<p><span class=\"math-num\">" + st.fromDenom + "円硬貨 " + st.fromCount + "枚</span> を <span class=\"math-num\">" + st.toDenom + "円硬貨 " + st.addedCount + "枚</span> に両替すると，" + st.toDenom + "円硬貨は合計 <span class=\"math-num\">" + st.newTargetCount + "枚</span> になります。</p>"
      });
    }

    const finalText = finalGroups
      .map(function (g) {
        return g.denom + "円硬貨 " + g.count + "枚";
      })
      .join("，");

    steps.push({
      title: "重複のない状態で答えを求める",
      guide: "0円（すべて0枚）の1通りを引いて答えを求めます。",
      coinMode: ex.stages.length > 0 ? "stage-" + ex.stages.length : "original",
      revealStats: true,
      bodyHtml:
        "<p>整理後の構成（<strong>" + finalText + "</strong>）には金額の重複がありません。</p>" +
        "<div class=\"math-line\">" + formulaStr + " = " + analysis.finalMap.uniqueCount + "</div>" +
        "<div class=\"final-answer-block\"><span class=\"final-answer-label\">答え</span><span class=\"final-answer-value\">" + analysis.finalMap.uniqueCount + " 通り</span></div>"
    });

    return steps;
  }

  // Node.js テスト用にエクスポート
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      PRESET_PROBLEMS: PRESET_PROBLEMS,
      computeAmountMap: computeAmountMap,
      computeExchangeStages: computeExchangeStages,
      analyzeCoins: analyzeCoins,
      buildSteps: buildSteps
    };
    return;
  }

  // =========================================================================
  // ブラウザ UI ロジック
  // =========================================================================
  const THEME_STORAGE_KEY = "math_counting_theme";

  const state = {
    activeTopic: "coin", // "coin" | "perm" | "room"
    theme: "light",
    problemId: "p1",
    customCounts: { 10: 4, 50: 2, 100: 1, 500: 2 },
    problem: null,
    analysis: null,
    steps: [],
    currentStep: 0,
    mapView: "original", // "original" | "exchanged"
    spoilerRevealed: false,
    pickMode: false,
    pickedMap: {}, // "denom-index": denom
    selectedAmount: 100,
    showTrapHighlight: false
  };

  function getActiveProblemObj() {
    if (state.problemId === "custom") {
      return {
        id: "custom",
        label: "自由設定",
        text: formatCountsText(state.customCounts),
        counts: Object.assign({}, state.customCounts),
        defaultInspectAmount: null
      };
    }
    return PRESET_PROBLEMS[state.problemId];
  }

  function createCoinSvg(denom, size) {
    const px = size || 30;
    if (denom === 10) {
      return (
        '<svg width="' + px + '" height="' + px + '" viewBox="0 0 40 40" aria-hidden="true">' +
        '<defs><radialGradient id="g10" cx="35%" cy="30%" r="70%">' +
        '<stop offset="0%" stop-color="#f5b887"/><stop offset="65%" stop-color="#c97236"/><stop offset="100%" stop-color="#8c4418"/>' +
        '</radialGradient></defs>' +
        '<circle cx="20" cy="20" r="18.5" fill="url(#g10)" stroke="#7c3812" stroke-width="1.6"/>' +
        '<circle cx="20" cy="20" r="15" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>' +
        '<text x="20" y="24.5" text-anchor="middle" font-family="KaTeX_Main, Century, Times New Roman, serif" font-size="13.5" font-weight="700" fill="#fffaf0">10</text>' +
        "</svg>"
      );
    }
    if (denom === 50) {
      // 50円玉は中央に穴あき（evenoddマスク）
      return (
        '<svg width="' + px + '" height="' + px + '" viewBox="0 0 40 40" aria-hidden="true">' +
        '<defs><radialGradient id="g50" cx="32%" cy="28%" r="72%">' +
        '<stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#94a3b8"/>' +
        '</radialGradient></defs>' +
        '<path fill-rule="evenodd" d="M20 1.5 A18.5 18.5 0 1 0 20 38.5 A18.5 18.5 0 1 0 20 1.5 Z M20 15.2 A4.8 4.8 0 1 1 20 24.8 A4.8 4.8 0 1 1 20 15.2 Z" fill="url(#g50)" stroke="#64748b" stroke-width="1.5"/>' +
        '<circle cx="20" cy="20" r="4.8" fill="none" stroke="#64748b" stroke-width="1.2"/>' +
        '<text x="20" y="12.2" text-anchor="middle" font-family="KaTeX_Main, Century, Times New Roman, serif" font-size="9" font-weight="700" fill="#1e293b">50</text>' +
        "</svg>"
      );
    }
    if (denom === 100) {
      return (
        '<svg width="' + px + '" height="' + px + '" viewBox="0 0 40 40" aria-hidden="true">' +
        '<defs><radialGradient id="g100" cx="35%" cy="30%" r="70%">' +
        '<stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#dbe2ea"/><stop offset="100%" stop-color="#94a3b8"/>' +
        '</radialGradient></defs>' +
        '<circle cx="20" cy="20" r="18.5" fill="url(#g100)" stroke="#64748b" stroke-width="1.6"/>' +
        '<circle cx="20" cy="20" r="15.2" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="1"/>' +
        '<text x="20" y="24.2" text-anchor="middle" font-family="KaTeX_Main, Century, Times New Roman, serif" font-size="11.5" font-weight="700" fill="#1e293b">100</text>' +
        "</svg>"
      );
    }
    return (
      '<svg width="' + px + '" height="' + px + '" viewBox="0 0 40 40" aria-hidden="true">' +
      '<defs><radialGradient id="g500" cx="35%" cy="30%" r="70%">' +
      '<stop offset="0%" stop-color="#fef08a"/><stop offset="65%" stop-color="#eab308"/><stop offset="100%" stop-color="#a16207"/>' +
      '</radialGradient></defs>' +
      '<circle cx="20" cy="20" r="18.5" fill="url(#g500)" stroke="#854d0e" stroke-width="1.6"/>' +
      '<circle cx="20" cy="20" r="15.2" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>' +
      '<text x="20" y="24.2" text-anchor="middle" font-family="KaTeX_Main, Century, Times New Roman, serif" font-size="11.5" font-weight="700" fill="#422006">500</text>' +
      "</svg>"
    );
  }

  function getDisplayedStageInfo() {
    const step = state.steps[state.currentStep];
    const ex = state.analysis.exchange;
    if (!step || step.coinMode === "original" || ex.stages.length === 0) {
      return {
        isExchanged: false,
        stageIndex: 0,
        groups: ex.initialGroups,
        stage: null,
        mapObj: state.analysis.originalMap
      };
    }
    const idx = Math.min(Number(step.coinMode.replace("stage-", "")), ex.stages.length);
    const stage = ex.stages[idx - 1];
    return {
      isExchanged: true,
      stageIndex: idx,
      groups: stage.afterGroups,
      stage: stage,
      mapObj: stage.afterMap
    };
  }

  function formatComboHtml(combo) {
    const pills = [];
    for (let i = 0; i < DENOMS.length; i++) {
      const d = DENOMS[i];
      if (combo[d] > 0) {
        pills.push('<span class="coin-pill c' + d + '">' + d + "円 × " + combo[d] + "</span>");
      }
    }
    return pills.join(" ");
  }

  function renderProblemBanner() {
    const el = document.getElementById("problemSubText");
    el.innerHTML =
      '<span class="prob-sub-label">' +
      state.problem.label +
      '</span><span class="prob-sub-body">' +
      state.problem.text +
      "</span>";
  }

  function renderCoinStage() {
    const stageInfo = getDisplayedStageInfo();
    const badgeEl = document.getElementById("coinStateBadge");
    const noticeEl = document.getElementById("exchangeNotice");
    const groupsEl = document.getElementById("coinGroups");
    const pickBtn = document.getElementById("btnPickMode");
    const pickStatus = document.getElementById("pickStatusBar");

    if (stageInfo.isExchanged) {
      badgeEl.textContent = "両替後（段階 " + stageInfo.stageIndex + "）";
      badgeEl.classList.add("is-exchanged");
      const st = stageInfo.stage;
      noticeEl.innerHTML =
        '<span>両替実行：</span><span class="math-num">' +
        st.fromDenom +
        "円 × " +
        st.fromCount +
        "枚 → " +
        st.toDenom +
        "円 × " +
        st.addedCount +
        "枚</span><span>（" +
        st.toDenom +
        "円は合計 <span class=\"math-num\">" +
        st.newTargetCount +
        "枚</span>）</span>";
      noticeEl.classList.remove("is-hidden");
    } else {
      badgeEl.textContent = "元の硬貨";
      badgeEl.classList.remove("is-exchanged");
      noticeEl.classList.add("is-hidden");
    }

    const canPick = state.pickMode && !stageInfo.isExchanged;
    pickBtn.classList.toggle("active", canPick);
    pickBtn.disabled = stageInfo.isExchanged;
    pickBtn.title = stageInfo.isExchanged
      ? "「元の硬貨」を表示しているステップで試し選びができます"
      : "硬貨をクリックして金額を試せます";

    const groups = stageInfo.groups;
    let html = "";

    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      const nextGroup = i + 1 < groups.length ? groups[i + 1] : null;
      const maxVal = g.denom * g.count;
      const hasOverlap = nextGroup ? maxVal >= nextGroup.denom : false;
      const isWide = g.count > 10;

      let statusHtml = "";
      if (nextGroup) {
        if (hasOverlap) {
          statusHtml =
            '<span class="overlap-tag warn">最大 <span class="math-num">' +
            maxVal +
            "</span>円 ≧ " +
            nextGroup.denom +
            "円（重複あり）</span>";
        } else {
          statusHtml =
            '<span class="overlap-tag ok">最大 <span class="math-num">' +
            maxVal +
            "</span>円 &lt; " +
            nextGroup.denom +
            "円（重複なし）</span>";
        }
      } else {
        statusHtml = '<span class="overlap-tag ok">最大額の硬貨</span>';
      }

      // 個別の硬貨アイコンを描画（元の色＋両替由来マーク）
      let coinsHtml = "";
      let flatIdx = 0;
      const coinSize = g.count > 20 ? 24 : 29;
      for (let s = 0; s < g.sources.length; s++) {
        const src = g.sources[s];
        const srcClass = src.fromDenom !== g.denom ? " src-" + src.fromDenom : "";
        for (let k = 0; k < src.addedCount; k++) {
          const key = g.denom + "-" + flatIdx;
          const isPicked = canPick && Boolean(state.pickedMap[key]);
          const cls =
            "coin-btn" +
            srcClass +
            (canPick ? " pickable" : "") +
            (isPicked ? " picked" : "");
          coinsHtml +=
            '<button type="button" class="' +
            cls +
            '" data-coin-key="' +
            key +
            '" data-coin-denom="' +
            g.denom +
            '" aria-label="' +
            g.denom +
            '円硬貨">' +
            createCoinSvg(g.denom, coinSize) +
            "</button>";
          flatIdx++;
        }
      }

      let sourceBreakdownHtml = "";
      if (g.sources.length > 1) {
        const pills = g.sources.map(function (src) {
          const colorMap = { 10: "#c97236", 50: "#0ea5e9", 100: "#0f766e", 500: "#d97706" };
          const label =
            src.fromDenom === g.denom
              ? "元の" + g.denom + "円 " + src.addedCount + "枚"
              : src.fromDenom + "円から " + src.addedCount + "枚";
          return (
            '<span class="src-pill"><span class="src-dot" style="background:' +
            (colorMap[src.fromDenom] || "#64748b") +
            '"></span>' +
            label +
            "</span>"
          );
        });
        sourceBreakdownHtml = '<div class="coin-source-breakdown">' + pills.join("") + "</div>";
      }

      html +=
        '<div class="coin-group-card' +
        (hasOverlap ? " is-overlap" : "") +
        (isWide ? " is-wide" : "") +
        '">' +
        '<div class="coin-group-head">' +
        '<span class="coin-denom-title"><span class="math-num">' +
        g.denom +
        "</span>円硬貨</span>" +
        '<span class="coin-count-badge">' +
        g.count +
        "枚</span>" +
        "</div>" +
        '<div class="coin-group-meta">' +
        statusHtml +
        "</div>" +
        '<div class="coin-tray">' +
        coinsHtml +
        "</div>" +
        sourceBreakdownHtml +
        "</div>";
    }

    groupsEl.innerHTML = html;

    if (canPick) {
      pickStatus.classList.remove("is-hidden");
      let sum = 0;
      Object.keys(state.pickedMap).forEach(function (k) {
        if (state.pickedMap[k]) sum += state.pickedMap[k];
      });
      document.getElementById("pickSumValue").textContent = sum + "円";
      const ways = sum > 0 ? state.analysis.originalMap.waysByAmount.get(sum) || [] : [];
      const altEl = document.getElementById("pickAltNote");
      if (ways.length >= 2) {
        altEl.textContent = "同じ " + sum + "円 の出し方が合計 " + ways.length + "通りあります！";
      } else if (sum > 0) {
        altEl.textContent = "この金額の出し方は 1通り のみです";
      } else {
        altEl.textContent = "硬貨をクリックして金額を作ってみましょう";
      }
    } else {
      pickStatus.classList.add("is-hidden");
    }
  }

  function renderStepsBoard() {
    const board = document.getElementById("stepsBoard");
    const progressLabel = document.getElementById("stepProgressLabel");
    progressLabel.textContent = "ステップ " + (state.currentStep + 1) + " / " + state.steps.length;

    let html = "";
    for (let i = 0; i <= state.currentStep; i++) {
      const st = state.steps[i];
      const isActive = i === state.currentStep;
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
        "</div>" +
        "</div>" +
        '<div class="step-card-body">' +
        st.bodyHtml +
        "</div>" +
        "</article>";
    }
    board.innerHTML = html;

    const trapBtn = document.getElementById("btnTrapDemo");
    if (trapBtn) {
      trapBtn.classList.toggle("active", state.showTrapHighlight);
      trapBtn.addEventListener("click", function () {
        state.showTrapHighlight = !state.showTrapHighlight;
        if (state.showTrapHighlight) {
          state.mapView = "exchanged";
          state.selectedAmount = 100;
        }
        renderAll();
      });
    }

    // 最新のステップが見えるようにスクロール
    board.scrollTop = board.scrollHeight;
  }

  function renderRightMapAndInspector() {
    const stageInfo = getDisplayedStageInfo();
    const step = state.steps[state.currentStep];
    const ex = state.analysis.exchange;
    const origMap = state.analysis.originalMap;
    const toggleWrap = document.getElementById("mapViewToggle");
    const spoilerBtn = document.getElementById("btnToggleSpoiler");

    const canToggleView = stageInfo.isExchanged;
    toggleWrap.classList.toggle("is-hidden", !canToggleView);

    const activeView = canToggleView ? state.mapView : "original";
    const activeMap = activeView === "exchanged" ? stageInfo.mapObj : origMap;

    const segButtons = toggleWrap.querySelectorAll(".seg-btn");
    segButtons.forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-map-view") === activeView);
    });

    const statsVisible = state.spoilerRevealed || (step && step.revealStats);
    spoilerBtn.textContent = statsVisible ? "金額数値を隠す" : "金額数値を表示";
    spoilerBtn.classList.toggle("active", state.spoilerRevealed);

    document.getElementById("statTotalWays").textContent = statsVisible
      ? activeMap.totalWays + "通り"
      : "？通り";
    document.getElementById("statDuplicates").textContent = statsVisible
      ? activeMap.duplicateExcess + "通り"
      : "？通り";
    document.getElementById("statUniqueCount").textContent = statsVisible
      ? activeMap.uniqueCount + "通り"
      : "？通り";

    // 10円きざみグリッド構築
    const gridWrap = document.getElementById("amountGridWrap");
    const maxAmt = origMap.maxAmount;
    const maxHundred = Math.floor(maxAmt / 100) * 100;

    let gridHtml = '<div class="amount-grid">';
    gridHtml += '<div class="grid-col-head"></div>';
    for (let t = 0; t < 100; t += 10) {
      gridHtml += '<div class="grid-col-head">+' + (t < 10 ? "0" + t : t) + "</div>";
    }

    for (let h = 0; h <= maxHundred; h += 100) {
      gridHtml += '<div class="grid-row-head">' + h + "〜</div>";
      for (let t = 0; t < 100; t += 10) {
        const amt = h + t;
        if (amt === 0) {
          gridHtml +=
            '<button type="button" class="amount-tile is-zero" data-amt="0" title="0円（除外）">0(除外)</button>';
          continue;
        }
        if (amt > maxAmt) {
          gridHtml += '<div class="amount-tile" style="opacity:0.25;cursor:default;">—</div>';
          continue;
        }
        const ways = activeMap.waysByAmount.get(amt) || [];
        const isSelected = state.selectedAmount === amt;
        const isTrap =
          state.showTrapHighlight &&
          state.problemId === "p3" &&
          stageInfo.stageIndex === 1 &&
          ways.length >= 2;

        let cls = "amount-tile";
        if (ways.length >= 2) cls += " is-dup";
        else if (ways.length === 1) cls += " is-unique";
        if (isTrap) cls += " is-trap-highlight";
        if (isSelected) cls += " is-selected";

        const badge =
          ways.length >= 2 ? '<span class="dup-badge">×' + ways.length + "</span>" : "";

        gridHtml +=
          '<button type="button" class="' +
          cls +
          '" data-amt="' +
          amt +
          '">' +
          amt +
          badge +
          "</button>";
      }
    }
    gridHtml += "</div>";
    gridWrap.innerHTML = gridHtml;

    // インスペクター描画
    renderInspector(stageInfo, activeMap);
  }

  function renderInspector(stageInfo, activeMap) {
    const insEl = document.getElementById("amountInspector");
    const amt = state.selectedAmount;

    if (amt === 0) {
      insEl.innerHTML =
        '<div class="inspector-head"><span class="inspector-amount">0円</span><span class="inspector-tag none">除外</span></div>' +
        '<div class="inspector-note">硬貨を1枚も使わない「0円」は支払い金額に含めないため，最後に 1通り を引きます。</div>';
      return;
    }

    const origWays = state.analysis.originalMap.waysByAmount.get(amt) || [];
    const curWays = stageInfo.mapObj.waysByAmount.get(amt) || [];

    let tagHtml = '<span class="inspector-tag none">作れない</span>';
    if (origWays.length >= 2) {
      tagHtml = '<span class="inspector-tag dup">元の硬貨では ' + origWays.length + "通り（重複）</span>";
    } else if (origWays.length === 1) {
      tagHtml = '<span class="inspector-tag unique">1通りで作れる</span>';
    }

    let bodyHtml = "";
    if (origWays.length === 0) {
      bodyHtml =
        '<div class="inspector-note">手持ちの硬貨ではちょうど <span class="math-num">' +
        amt +
        "</span>円 を作ることができません（10円や50円の端数が不足しています）。</div>";
    } else {
      bodyHtml += '<div class="inspector-ways">';
      for (let i = 0; i < origWays.length; i++) {
        bodyHtml +=
          '<div class="way-row"><span class="way-index">(' +
          (i + 1) +
          ")</span>" +
          formatComboHtml(origWays[i]) +
          "</div>";
      }
      bodyHtml += "</div>";

      if (stageInfo.isExchanged && curWays.length > 0) {
        bodyHtml +=
          '<div class="inspector-note"><strong>現在の両替後の出し方（' +
          curWays.length +
          "通り）：</strong> " +
          curWays
            .map(function (w) {
              return formatComboHtml(w);
            })
            .join(" ／ ") +
          "</div>";
      }
    }

    insEl.innerHTML =
      '<div class="inspector-head"><span class="inspector-amount">' +
      amt +
      "円 の出し方</span>" +
      tagHtml +
      "</div>" +
      bodyHtml;
  }

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    state.theme = next;
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
      localStorage.setItem("math_theme", next);
    } catch (err) {}
    const btn = document.getElementById("btnToggleTheme");
    if (btn) {
      btn.textContent = next === "dark" ? "☀ ライト" : "🌙 ダーク";
      btn.classList.toggle("active", next === "dark");
    }
  }

  function initTheme() {
    let saved = "light";
    try {
      const val = localStorage.getItem(THEME_STORAGE_KEY) || localStorage.getItem("math_theme");
      if (val === "dark" || val === "light") saved = val;
    } catch (err) {}
    applyTheme(saved);
  }

  const TOPIC_DOM = {
    coin: { sub: "coinSubTabs", banner: "coinBanner", ws: "coinWorkspace" },
    perm: { sub: "permSubTabs", banner: "permBanner", ws: "permWorkspace", modKey: "PermApp" },
    room: { sub: "roomSubTabs", banner: "roomBanner", ws: "roomWorkspace", modKey: "RoomApp" },
    circ: { sub: "circSubTabs", banner: "circBanner", ws: "circWorkspace", modKey: "CircApp" },
    ring: { sub: "ringSubTabs", banner: "ringBanner", ws: "ringWorkspace", modKey: "RingApp" },
    bead: { sub: "beadSubTabs", banner: "beadBanner", ws: "beadWorkspace", modKey: "BeadApp" },
    prism: { sub: "prismSubTabs", banner: "prismBanner", ws: "prismWorkspace", modKey: "PrismApp" },
    word: { sub: "wordSubTabs", banner: "wordBanner", ws: "wordWorkspace", modKey: "WordApp" },
    symbead: { sub: "symBeadSubTabs", banner: "symBeadBanner", ws: "symBeadWorkspace", modKey: "SymBeadApp" },
    dice: { sub: "diceSubTabs", banner: "diceBanner", ws: "diceWorkspace", modKey: "DiceApp" }
  };

  function getActiveModule(topic) {
    const cfg = TOPIC_DOM[topic];
    return cfg && cfg.modKey ? global[cfg.modKey] : null;
  }

  function getFooterState() {
    const mod = getActiveModule(state.activeTopic);
    if (mod) return mod.getStepInfo();
    const cur = state.currentStep;
    return {
      currentStep: cur,
      totalSteps: state.steps.length,
      guide: (state.steps[cur] && state.steps[cur].guide) || ""
    };
  }

  function renderFooter() {
    const dotsEl = document.getElementById("stepDots");
    const counterEl = document.getElementById("stepCounter");
    const guideEl = document.getElementById("guideBar");
    const btnReset = document.getElementById("btnReset");
    const btnPrev = document.getElementById("btnPrevStep");
    const btnNext = document.getElementById("btnNextStep");
    const btnShowAll = document.getElementById("btnShowAll");

    const info = getFooterState();
    let dotsHtml = "";
    for (let i = 0; i < info.totalSteps; i++) {
      const cls =
        "step-dot" +
        (i === info.currentStep ? " is-active" : i < info.currentStep ? " is-done" : "");
      dotsHtml +=
        '<button type="button" class="' +
        cls +
        '" data-step-idx="' +
        i +
        '" aria-label="ステップ ' +
        (i + 1) +
        '"></button>';
    }
    dotsEl.innerHTML = dotsHtml;

    counterEl.textContent = info.currentStep + 1 + " / " + info.totalSteps;
    guideEl.textContent = info.guide || "";

    const atStart = info.currentStep === 0;
    const atEnd = info.currentStep >= info.totalSteps - 1;
    btnReset.disabled = atStart;
    btnPrev.disabled = atStart;
    btnNext.disabled = atEnd;
    btnShowAll.disabled = atEnd;
  }

  global.updateSharedFooter = renderFooter;

  function switchTopic(topic) {
    state.activeTopic = topic;
    const isCoin = topic === "coin";

    document.querySelectorAll(".topic-btn[data-topic]").forEach(function (btn) {
      const active = btn.getAttribute("data-topic") === topic;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    Object.keys(TOPIC_DOM).forEach(function (key) {
      const cfg = TOPIC_DOM[key];
      const show = key === topic;
      document.getElementById(cfg.sub).classList.toggle("is-hidden", !show);
      document.getElementById(cfg.banner).classList.toggle("is-hidden", !show);
      document.getElementById(cfg.ws).classList.toggle("is-hidden", !show);
    });
    document.getElementById("btnToggleSpoiler").classList.toggle("is-hidden", !isCoin);

    if (isCoin) {
      renderAll();
    } else {
      const mod = getActiveModule(topic);
      if (mod) {
        mod.refresh();
        renderFooter();
      }
    }
  }

  function stepCurrentTopic(idx) {
    const mod = getActiveModule(state.activeTopic);
    if (mod) {
      mod.goToStep(idx);
    } else {
      goToStep(idx);
    }
  }

  function renderHeaderTabs() {
    document.querySelectorAll(".prob-tab").forEach(function (tab) {
      const pid = tab.getAttribute("data-prob");
      if (pid) {
        const active = pid === state.problemId;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      } else if (tab.id === "btnOpenCustom") {
        tab.classList.toggle("active", state.problemId === "custom");
      }
    });
  }

  function renderAll() {
    renderHeaderTabs();
    renderProblemBanner();
    renderCoinStage();
    renderStepsBoard();
    renderRightMapAndInspector();
    renderFooter();
  }

  function loadProblem(problemId) {
    state.problemId = problemId;
    state.problem = getActiveProblemObj();
    state.analysis = analyzeCoins(state.problem.counts);
    state.steps = buildSteps(state.problem, state.analysis);
    state.currentStep = 0;
    state.mapView = "original";
    state.pickMode = false;
    state.pickedMap = {};
    state.showTrapHighlight = false;

    if (state.problem.defaultInspectAmount) {
      state.selectedAmount = state.problem.defaultInspectAmount;
    } else if (state.analysis.originalMap.duplicateAmounts.length > 0) {
      state.selectedAmount = state.analysis.originalMap.duplicateAmounts[0];
    } else {
      const firstAmt = Array.from(state.analysis.originalMap.waysByAmount.keys())[0];
      state.selectedAmount = firstAmt || 0;
    }

    renderAll();
  }

  function goToStep(idx) {
    const clamped = Math.max(0, Math.min(state.steps.length - 1, idx));
    state.currentStep = clamped;
    const step = state.steps[clamped];
    if (step && step.coinMode !== "original") {
      state.mapView = "exchanged";
      state.pickMode = false;
    } else {
      state.mapView = "original";
    }
    if (state.problemId !== "p3" || clamped !== 1) {
      state.showTrapHighlight = false;
    }
    renderAll();
  }

  function openCustomModal() {
    document.getElementById("input10").value = state.customCounts[10];
    document.getElementById("input50").value = state.customCounts[50];
    document.getElementById("input100").value = state.customCounts[100];
    document.getElementById("input500").value = state.customCounts[500];
    document.getElementById("customErrorMsg").classList.add("is-hidden");
    document.getElementById("customModal").classList.add("is-open");
  }

  function closeCustomModal() {
    document.getElementById("customModal").classList.remove("is-open");
  }

  function clampInput(id, min, max) {
    const el = document.getElementById(id);
    const val = Math.max(min, Math.min(max, parseInt(el.value || "0", 10)));
    el.value = isNaN(val) ? min : val;
    return Number(el.value);
  }

  function bindEvents() {
    // トピック切り替え
    document.querySelectorAll(".topic-btn[data-topic]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTopic(btn.getAttribute("data-topic"));
      });
    });

    // 問題タブ
    document.querySelectorAll("#coinSubTabs .prob-tab[data-prob]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadProblem(btn.getAttribute("data-prob"));
      });
    });

    // ヘッダー操作
    document.getElementById("btnOpenCustom").addEventListener("click", openCustomModal);
    document.getElementById("btnToggleSpoiler").addEventListener("click", function () {
      state.spoilerRevealed = !state.spoilerRevealed;
      renderRightMapAndInspector();
    });
    document.getElementById("btnToggleTheme").addEventListener("click", function () {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });
    document.getElementById("btnFullscreen").addEventListener("click", function () {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen().catch(function () {});
      }
    });

    // 試し選びモード
    document.getElementById("btnPickMode").addEventListener("click", function () {
      state.pickMode = !state.pickMode;
      renderCoinStage();
    });
    document.getElementById("btnResetPick").addEventListener("click", function () {
      state.pickedMap = {};
      renderCoinStage();
    });

    document.getElementById("coinGroups").addEventListener("click", function (e) {
      const btn = e.target.closest(".coin-btn.pickable");
      if (!btn) return;
      const key = btn.getAttribute("data-coin-key");
      const denom = Number(btn.getAttribute("data-coin-denom"));
      if (state.pickedMap[key]) {
        delete state.pickedMap[key];
      } else {
        state.pickedMap[key] = denom;
      }
      let sum = 0;
      Object.keys(state.pickedMap).forEach(function (k) {
        if (state.pickedMap[k]) sum += state.pickedMap[k];
      });
      if (sum > 0) {
        state.selectedAmount = sum;
      }
      renderCoinStage();
      renderRightMapAndInspector();
    });

    // 右パネル: マップ表示切り替え & タイル選択
    document.getElementById("mapViewToggle").addEventListener("click", function (e) {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      state.mapView = btn.getAttribute("data-map-view");
      renderRightMapAndInspector();
    });

    document.getElementById("amountGridWrap").addEventListener("click", function (e) {
      const tile = e.target.closest(".amount-tile[data-amt]");
      if (!tile) return;
      state.selectedAmount = Number(tile.getAttribute("data-amt"));
      renderRightMapAndInspector();
    });

    // フッター操作
    document.getElementById("btnReset").addEventListener("click", function () {
      stepCurrentTopic(0);
    });
    document.getElementById("btnPrevStep").addEventListener("click", function () {
      const info = getFooterState();
      stepCurrentTopic(info.currentStep - 1);
    });
    document.getElementById("btnNextStep").addEventListener("click", function () {
      const info = getFooterState();
      stepCurrentTopic(info.currentStep + 1);
    });
    document.getElementById("btnShowAll").addEventListener("click", function () {
      const info = getFooterState();
      stepCurrentTopic(info.totalSteps - 1);
    });
    document.getElementById("stepDots").addEventListener("click", function (e) {
      const dot = e.target.closest(".step-dot[data-step-idx]");
      if (!dot) return;
      stepCurrentTopic(Number(dot.getAttribute("data-step-idx")));
    });

    // 自由設定モーダル
    document.getElementById("btnCloseCustom").addEventListener("click", closeCustomModal);
    document.getElementById("btnCancelCustom").addEventListener("click", closeCustomModal);
    document.getElementById("customModal").addEventListener("click", function (e) {
      if (e.target.id === "customModal") closeCustomModal();
    });

    document.querySelectorAll(".step-adj").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const denom = btn.getAttribute("data-denom");
        const delta = Number(btn.getAttribute("data-delta"));
        const input = document.getElementById("input" + denom);
        const min = Number(input.min);
        const max = Number(input.max);
        const cur = parseInt(input.value || "0", 10);
        input.value = Math.max(min, Math.min(max, (isNaN(cur) ? 0 : cur) + delta));
      });
    });

    const CUSTOM_PRESETS = {
      p500: { 10: 4, 50: 2, 100: 1, 500: 2 },
      pChain: { 10: 5, 50: 2, 100: 5, 500: 1 },
      pClean: { 10: 3, 50: 1, 100: 4, 500: 1 }
    };
    document.querySelectorAll(".preset-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        const p = CUSTOM_PRESETS[chip.getAttribute("data-preset")];
        if (!p) return;
        document.getElementById("input10").value = p[10];
        document.getElementById("input50").value = p[50];
        document.getElementById("input100").value = p[100];
        document.getElementById("input500").value = p[500];
      });
    });

    document.getElementById("btnApplyCustom").addEventListener("click", function () {
      const c10 = clampInput("input10", 0, 15);
      const c50 = clampInput("input50", 0, 10);
      const c100 = clampInput("input100", 0, 10);
      const c500 = clampInput("input500", 0, 5);
      if (c10 + c50 + c100 + c500 === 0) {
        document.getElementById("customErrorMsg").classList.remove("is-hidden");
        return;
      }
      state.customCounts = { 10: c10, 50: c50, 100: c100, 500: c500 };
      closeCustomModal();
      loadProblem("custom");
    });

    // 問題一覧モーダル
    const topicModal = document.getElementById("topicListModal");
    document.getElementById("btnOpenTopicList").addEventListener("click", function () {
      topicModal.classList.add("is-open");
    });
    document.getElementById("btnCloseTopicList").addEventListener("click", function () {
      topicModal.classList.remove("is-open");
    });
    topicModal.addEventListener("click", function (e) {
      if (e.target.id === "topicListModal") topicModal.classList.remove("is-open");
    });
    document.querySelectorAll("[data-jump-topic]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = btn.getAttribute("data-jump-topic");
        topicModal.classList.remove("is-open");
        switchTopic(target);
      });
    });

    // キーボードショートカット
    document.addEventListener("keydown", function (e) {
      const coinModalOpen = document.getElementById("customModal").classList.contains("is-open");
      const listModalOpen = topicModal.classList.contains("is-open");
      const activeModals = Object.keys(TOPIC_DOM)
        .map(function (k) {
          return getActiveModule(k);
        })
        .filter(function (m) {
          return m && m.isModalOpen && m.isModalOpen();
        });
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (coinModalOpen || listModalOpen || activeModals.length > 0) {
        if (e.key === "Escape") {
          if (coinModalOpen) closeCustomModal();
          if (listModalOpen) topicModal.classList.remove("is-open");
          activeModals.forEach(function (m) {
            m.closeModal();
          });
        }
        return;
      }
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      const info = getFooterState();
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        stepCurrentTopic(info.currentStep + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepCurrentTopic(info.currentStep - 1);
      } else if (e.key === "r" || e.key === "R") {
        stepCurrentTopic(0);
      } else if (e.key === "a" || e.key === "A") {
        stepCurrentTopic(info.totalSteps - 1);
      } else if (e.key === "d" || e.key === "D") {
        applyTheme(state.theme === "dark" ? "light" : "dark");
      } else if (e.key === "f" || e.key === "F") {
        document.getElementById("btnFullscreen").click();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    bindEvents();
    Object.keys(TOPIC_DOM).forEach(function (k) {
      const mod = getActiveModule(k);
      if (mod && mod.init) mod.init();
    });
    loadProblem("p1");
    switchTopic("coin");
  });
})(typeof window !== "undefined" ? window : globalThis);
