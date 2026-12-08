(function (global) {
  "use strict";

  function factorial(n) {
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  }

  function factorialExpansion(n) {
    if (n <= 1) return "1";
    const parts = [];
    for (let i = n; i >= 1; i--) parts.push(String(i));
    return parts.join(" × ");
  }

  // ★絶対ルール: 分数の分母と分子は周囲の文字と同じフォントサイズ (1em)
  function fracHtml(numHtml, denHtml) {
    return (
      '<span class="math-frac"><span class="math-frac-num">' +
      numHtml +
      '</span><span class="math-frac-den">' +
      denHtml +
      "</span></span>"
    );
  }

  function nCrHtml(n, r) {
    return (
      '<span class="npr-wrap math-num"><sub class="npr-sub">' +
      n +
      '</sub><span class="npr-p">C</span><sub class="npr-sub">' +
      r +
      "</sub></span>"
    );
  }

  // =========================================================================
  // [37] 8人が手をつないで輪を作る（基本の円順列）
  // =========================================================================
  function solveRingProblem(n) {
    const count = Number(n);
    const totalLinear = factorial(count);
    const answer = factorial(count - 1);
    return {
      n: count,
      totalLinear: totalLinear,
      answer: answer,
      formulaFracHtml:
        fracHtml(
          '<span class="math-num">' + count + "!</span>",
          '<span class="math-num">' + count + "</span>"
        ) +
        '<span class="math-num"> = (' +
        count +
        " − 1)! = " +
        (count - 1) +
        "! = " +
        answer +
        "</span>",
      formulaSimpleHtml:
        '<span class="math-num">(' +
        count +
        " − 1)! = " +
        (count - 1) +
        "! = " +
        answer +
        "</span>"
    };
  }

  function buildRingSteps(n, sol) {
    return [
      {
        title: "まず" + n + "人を1列に並べると考える",
        guide: "いきなり輪にせず，まずは1列の順列 " + n + "! 通りを考えます。",
        showPin: false,
        bodyHtml:
          "<p>" +
          n +
          '人が1列に並ぶ方法は <span class="math-num">' +
          n +
          "! = " +
          sol.totalLinear +
          "</span> 通りです。</p>"
      },
      {
        title: "回転して重なる「" + n + "通り」は同じ輪とみなす",
        guide: "右上のシフト一覧をクリックすると，すべて同じ1つの輪になることが確かめられます。",
        showPin: true,
        bodyHtml:
          "<p>輪の形では，全員が同じ向きに1つずつずれても（回転しても）手をつなぐ相手は変わりません。</p>" +
          "<p>1つの輪につき <strong><span class=\"math-num\">" +
          n +
          "</span> 通り</strong> ずつ同じ並びが重なるため，" +
          n +
          " で割ります。</p>" +
          '<div class="math-line">' +
          fracHtml(
            '<span class="math-num">' + n + "!</span>",
            '<span class="math-num">' + n + "</span>"
          ) +
          ' <span class="math-num">= (' +
          n +
          " − 1)!</span></div>"
      },
      {
        title: "「1人を固定する」考え方で確かめる",
        guide: "「人1」を12時の位置に固定すると，残りの" + (n - 1) + "人は普通の1列と同じです。",
        showPin: true,
        bodyHtml:
          "<p>1人（<strong>人1</strong>）の位置を固定して回転の基準にすると，残りの <span class=\"math-num\">" +
          (n - 1) +
          "</span> 人の並び方だけが輪の違いになります。</p>" +
          '<p>したがって <span class="math-num">(' + n + " − 1)! = " + (n - 1) + "!</span> 通りです。</p>"
      },
      {
        title: "計算して答えを求める",
        guide: "人は表裏をひっくり返せないので，÷2 はしません。",
        showPin: true,
        bodyHtml:
          "<p>よって求める輪の作り方は，次の通りです。</p>" +
          '<div class="math-line">' +
          sol.formulaSimpleHtml +
          "</div>" +
          '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
          sol.answer +
          " 通り</span></div>"
      }
    ];
  }

  // =========================================================================
  // [46] 色の異なる7個の玉を糸でつないで首飾りにする（じゅず順列）
  // =========================================================================
  const BEAD_COLORS = [
    { id: 0, name: "赤", fill: "#dc2626", stroke: "#991b1b", text: "#ffffff" },
    { id: 1, name: "橙", fill: "#ea580c", stroke: "#9a3412", text: "#ffffff" },
    { id: 2, name: "黄", fill: "#eab308", stroke: "#a16207", text: "#1e293b" },
    { id: 3, name: "緑", fill: "#16a34a", stroke: "#166534", text: "#ffffff" },
    { id: 4, name: "水", fill: "#0ea5e9", stroke: "#0369a1", text: "#ffffff" },
    { id: 5, name: "青", fill: "#2563eb", stroke: "#1e3a8a", text: "#ffffff" },
    { id: 6, name: "紫", fill: "#9333ea", stroke: "#6b21a8", text: "#ffffff" },
    { id: 7, name: "桃", fill: "#ec4899", stroke: "#9d174d", text: "#ffffff" }
  ];

  function solveBeadProblem(n) {
    const count = Number(n);
    const circularCount = factorial(count - 1);
    const answer = Math.floor(circularCount / 2);
    return {
      n: count,
      circularCount: circularCount,
      answer: answer,
      formulaHtml:
        fracHtml(
          '<span class="math-num">(' + count + " − 1)!</span>",
          '<span class="math-num">2</span>'
        ) +
        " = " +
        fracHtml(
          '<span class="math-num">' + (count - 1) + "!</span>",
          '<span class="math-num">2</span>'
        ) +
        " = " +
        fracHtml(
          '<span class="math-num">' + circularCount + "</span>",
          '<span class="math-num">2</span>'
        ) +
        '<span class="math-num"> = ' +
        answer +
        "</span>"
    };
  }

  function buildBeadSteps(n, sol) {
    return [
      {
        title: "まず「円順列」として並べる",
        guide: "糸を通す前にテーブルの上に輪に並べた場合（回転のみ同じ）を数えます。",
        bodyHtml:
          "<p>色の異なる <span class=\"math-num\">" +
          n +
          "</span> 個の玉を円形に並べる円順列は，</p>" +
          '<p><span class="math-num">(' +
          n +
          " − 1)! = " +
          (n - 1) +
          "! = " +
          sol.circularCount +
          "</span> 通りです。</p>"
      },
      {
        title: "首飾りは「裏返す」ことができる！",
        guide: "「裏返す（表 ↔ 裏）」ボタンで，時計回りと反時計回りが同じ首飾りになるか確認しましょう。",
        bodyHtml:
          "<p>首飾りは手に取って <strong>裏返す（ひっくり返す）</strong> ことができます。</p>" +
          "<p>そのため，右上の図のように「時計回りの並び」と「反時計回りの並び」の <strong><span class=\"math-num\">2</span>通りが同じ1つの首飾り</strong> になります。</p>" +
          '<div><button id="btnBeadFlipStep" class="trap-demo-btn" type="button">裏返してペアを確かめる</button></div>'
      },
      {
        title: "2通りずつ重なるので 2 で割る（じゅず順列）",
        guide: "「円順列 ÷ 2」がじゅず順列の基本式です。",
        bodyHtml:
          "<p>互いに裏返しの関係にある <span class=\"math-num\">2</span> 通りを1つと数えるので，円順列の総数を <span class=\"math-num\">2</span> で割ります。</p>" +
          '<div class="math-line">' +
          fracHtml(
            '<span class="math-num">(' + n + " − 1)!</span>",
            '<span class="math-num">2</span>'
          ) +
          " = " +
          fracHtml(
            '<span class="math-num">' + sol.circularCount + "</span>",
            '<span class="math-num">2</span>'
          ) +
          "</div>"
      },
      {
        title: "計算して答えを求める",
        guide: "[37] の「手をつなぐ輪」は裏返せないから ÷2 しない，という違いが重要です。",
        bodyHtml:
          "<p>よって求める首飾りの作り方は，次の通りです。</p>" +
          '<div class="math-line">' +
          sol.formulaHtml +
          "</div>" +
          '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
          sol.answer +
          " 通り</span></div>"
      }
    ];
  }

  // =========================================================================
  // [47] 正三角柱の5つの面を青，白，赤，黄，緑の5色すべてを使って塗り分ける
  // =========================================================================
  const PRISM_COLORS = [
    { id: "青", name: "青", fill: "#2563eb", stroke: "#1e40af", text: "#ffffff" },
    { id: "白", name: "白", fill: "#f8fafc", stroke: "#64748b", text: "#0f172a" },
    { id: "赤", name: "赤", fill: "#dc2626", stroke: "#991b1b", text: "#ffffff" },
    { id: "黄", name: "黄", fill: "#eab308", stroke: "#a16207", text: "#1e293b" },
    { id: "緑", name: "緑", fill: "#16a34a", stroke: "#166534", text: "#ffffff" }
  ];

  const PRISM_COLOR_MAP = {};
  for (let i = 0; i < PRISM_COLORS.length; i++) {
    PRISM_COLOR_MAP[PRISM_COLORS[i].id] = PRISM_COLORS[i];
  }

  function applyPrismRotation(st, action) {
    if (action === "rot120") {
      return {
        top: st.top,
        bottom: st.bottom,
        sides: [st.sides[1], st.sides[2], st.sides[0]]
      };
    }
    if (action === "flipUD") {
      // 側面0を通る水平軸まわりに180°反転（立体回転として同一）
      return {
        top: st.bottom,
        bottom: st.top,
        sides: [st.sides[0], st.sides[2], st.sides[1]]
      };
    }
    if (action === "reverseSides") {
      // 上下を固定したまま側面の回り方だけを逆にする（回転では作れない別物！）
      return {
        top: st.top,
        bottom: st.bottom,
        sides: [st.sides[0], st.sides[2], st.sides[1]]
      };
    }
    return { top: st.top, bottom: st.bottom, sides: st.sides.slice() };
  }

  function stateToKey(st) {
    return st.top + "|" + st.bottom + "|" + st.sides.join(",");
  }

  /**
   * D3（3回転 × 2上下反転 = 6通り）の同値類における正規キーを返す
   */
  function canonicalPrismKey(st) {
    const variants = [];
    let cur = { top: st.top, bottom: st.bottom, sides: st.sides.slice() };
    for (let r = 0; r < 3; r++) {
      variants.push(stateToKey(cur));
      variants.push(stateToKey(applyPrismRotation(cur, "flipUD")));
      cur = applyPrismRotation(cur, "rot120");
    }
    variants.sort();
    return variants[0];
  }

  /**
   * 5C2 × (3-1)! = 10 × 2 = 20 通りの代表一覧を生成する
   */
  function generateAll20PrismColorings() {
    const names = PRISM_COLORS.map(function (c) {
      return c.id;
    });
    const list = [];
    let idx = 1;
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        const topC = names[i];
        const botC = names[j];
        const rem = names.filter(function (c) {
          return c !== topC && c !== botC;
        });
        const st1 = { top: topC, bottom: botC, sides: [rem[0], rem[1], rem[2]] };
        const st2 = { top: topC, bottom: botC, sides: [rem[0], rem[2], rem[1]] };
        list.push({
          index: idx++,
          pairIndex: list.length / 2,
          variant: 1,
          pairLabel: topC + "・" + botC,
          state: st1,
          key: canonicalPrismKey(st1)
        });
        list.push({
          index: idx++,
          pairIndex: (list.length - 1) / 2,
          variant: 2,
          pairLabel: topC + "・" + botC,
          state: st2,
          key: canonicalPrismKey(st2)
        });
      }
    }
    return list;
  }

  function solvePrismProblem(method) {
    if (method === "m2") {
      return {
        method: "m2",
        answer: 20,
        formulaHtml:
          fracHtml('<span class="math-num">5!</span>', '<span class="math-num">6</span>') +
          " = " +
          fracHtml('<span class="math-num">120</span>', '<span class="math-num">6</span>') +
          '<span class="math-num"> = 20</span>'
      };
    }
    return {
      method: "m1",
      answer: 20,
      formulaHtml:
        nCrHtml(5, 2) +
        '<span class="math-num"> × (3 − 1)! = </span>' +
        fracHtml('<span class="math-num">5 × 4</span>', '<span class="math-num">2 × 1</span>') +
        '<span class="math-num"> × 2! = 10 × 2 = 20</span>'
    };
  }

  function buildPrismSteps(method, sol) {
    if (method === "m2") {
      return [
        {
          title: "まず5つの面を区別して5色を並べる",
          guide: "上・下・側面3つをすべて固定して別々の場所と考えると 5! 通りです。",
          bodyHtml:
            "<p>三角柱を動かさず5つの面を区別して塗ると，<span class=\"math-num\">5! = 120</span> 通りです。</p>"
        },
        {
          title: "1つの塗り方につき回転で同じになる向きが「6通り」",
          guide: "「↻ 120° 回転」「↕ 上下反転」を押して，すべて同じ塗り方になることを確認しましょう。",
          bodyHtml:
            "<p>正三角柱を空間内で回転させると，同じ形に重なる置き方が <strong>上底の向き <span class=\"math-num\">2</span>通り（上か下か）× 側面の回転 <span class=\"math-num\">3</span>通り = <span class=\"math-num\">6</span>通り</strong> あります。</p>"
        },
        {
          title: "同じもの6通りずつで割る",
          guide: "120 ÷ 6 を計算して重複を除きます。",
          bodyHtml:
            "<p>1つの塗り方につき <span class=\"math-num\">6</span> 通りずつ重複しているので，<span class=\"math-num\">6</span> で割ります。</p>" +
            '<div class="math-line">' +
            fracHtml('<span class="math-num">5!</span>', '<span class="math-num">6</span>') +
            " = " +
            fracHtml('<span class="math-num">120</span>', '<span class="math-num">6</span>') +
            "</div>"
        },
        {
          title: "答えを求める",
          guide: "どちらの解法でも 20通り で一致します。",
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
        title: "まず上下の2つの三角形（底面）の色を2色選ぶ",
        guide: "上下をひっくり返せるため，選ぶのは「順列 P」ではなく「組合せ C」です！",
        bodyHtml:
          "<p>正三角柱は上下にひっくり返すと上底と下底が入れ替わるため，上下2面に使う2色の選び方は順番を区別せず <strong>組合せ</strong> になります。</p>" +
          '<div class="math-line">' +
          nCrHtml(5, 2) +
          " = " +
          fracHtml('<span class="math-num">5 × 4</span>', '<span class="math-num">2 × 1</span>') +
          '<span class="math-num"> = 10</span> 通り</div>'
      },
      {
        title: "残りの3色を3つの側面に塗る（円順列）",
        guide: "底面の2色が決まったら，側面3つは120°ずつ回る「3個の円順列」になります。",
        bodyHtml:
          "<p>上底と下底の色が決まると，あとは縦の軸まわりに回転しても同じになるため，残り3色を側面に塗る方法は <strong>3個の円順列</strong> です。</p>" +
          '<p><span class="math-num">(3 − 1)! = 2! = 2</span> 通りあります。</p>'
      },
      {
        title: "なぜ「底面2色を決めたあと」はもう ÷2 しないのか",
        guide: "「↕ 上下反転」を押すと，底面の色が入れ替わると同時に側面も逆回りになるのがポイントです！",
        bodyHtml:
          "<p>上と下の2色が異なるため，ひっくり返すと「上と下の色」が逆になります。そのため <span class=\"math-num\">(3 − 1)! = 2</span> 通りの「側面を逆回りにする」2つは<strong>別々の塗り方</strong>になります。</p>"
      },
      {
        title: "積の法則で答えを求める",
        guide: "右の一覧の 10組 × 2通り = 20通り と完全に一致します。",
        bodyHtml:
          "<p>よって求める塗り分け方は，次の通りです。</p>" +
          '<div class="math-line">' +
          sol.formulaHtml +
          "</div>" +
          '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">20 通り</span></div>'
        }
    ];
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      solveRingProblem: solveRingProblem,
      solveBeadProblem: solveBeadProblem,
      solvePrismProblem: solvePrismProblem,
      applyPrismRotation: applyPrismRotation,
      canonicalPrismKey: canonicalPrismKey,
      generateAll20PrismColorings: generateAll20PrismColorings
    };
    return;
  }

  // =========================================================================
  // [37] RingApp ブラウザコントローラー
  // =========================================================================
  const ringState = {
    n: 8,
    sol: null,
    steps: [],
    currentStep: 0,
    order: [],
    rotShift: 0
  };

  function resetRingOrder() {
    ringState.order = [];
    for (let i = 1; i <= ringState.n; i++) ringState.order.push(i);
    ringState.rotShift = 0;
  }

  function renderRingAll() {
    document.getElementById("ringMainLead").textContent =
      ringState.n + "人が手をつないで輪を作る方法は何通りあるか。";
    document.getElementById("ringSubText").innerHTML =
      '<span class="prob-sub-label">基本</span><span class="prob-sub-body">' +
      ringState.n +
      "人の円順列</span>";

    // 左 SVG 描画
    const n = ringState.n;
    const step = ringState.steps[ringState.currentStep];
    const showPin = step ? step.showPin : false;
    const cx = 190;
    const cy = 122;
    const radius = 86;
    const rotDeg = ringState.rotShift * (360 / n);

    let svg =
      '<svg class="circ-table-svg" viewBox="0 0 380 244" width="380" height="244" role="img" aria-label="手をつないだ輪の図">' +
      '<circle class="ring-rope" cx="' +
      cx +
      '" cy="' +
      cy +
      '" r="' +
      radius +
      '" />' +
      '<text class="circ-table-center-text" x="' +
      cx +
      '" y="' +
      (cy - 2) +
      '" text-anchor="middle">手をつなぐ輪</text>' +
      '<text class="circ-table-sub-text" x="' +
      cx +
      '" y="' +
      (cy + 15) +
      '" text-anchor="middle">' +
      n +
      "人</text>";

    for (let i = 0; i < n; i++) {
      const deg = i * (360 / n) + rotDeg - 90;
      const rad = (deg * Math.PI) / 180;
      const x = cx + radius * Math.cos(rad);
      const y = cy + radius * Math.sin(rad);
      const personNum = ringState.order[i];
      const isPin = personNum === 1;
      svg +=
        '<g class="circ-seat ' +
        (isPin ? "is-adult" : "is-child") +
        '">' +
        '<circle class="circ-seat-circle" cx="' +
        x.toFixed(1) +
        '" cy="' +
        y.toFixed(1) +
        '" r="16" />' +
        '<text class="circ-seat-label" x="' +
        x.toFixed(1) +
        '" y="' +
        (y + 4).toFixed(1) +
        '" text-anchor="middle">人' +
        personNum +
        "</text></g>";

      if (showPin && isPin) {
        const px = x + (x >= cx ? 23 : -23);
        const py = y + (y >= cy ? 20 : -18);
        svg +=
          '<text class="circ-pin-label" x="' +
          px.toFixed(1) +
          '" y="' +
          py.toFixed(1) +
          '" text-anchor="middle">固定</text>';
      }
    }
    svg += "</svg>";
    document.getElementById("ringVisualBody").innerHTML = svg;

    // ステップ表示
    document.getElementById("ringStepProgressLabel").textContent =
      "ステップ " + (ringState.currentStep + 1) + " / " + ringState.steps.length;
    let sHtml = "";
    for (let i = 0; i <= ringState.currentStep; i++) {
      const st = ringState.steps[i];
      sHtml +=
        '<article class="step-card' +
        (i === ringState.currentStep ? " is-active" : "") +
        '">' +
        '<div class="step-card-head"><span class="step-num-tag">STEP ' +
        (i + 1) +
        '</span><div class="step-card-title">' +
        st.title +
        '</div></div><div class="step-card-body">' +
        st.bodyHtml +
        "</div></article>";
    }
    const board = document.getElementById("ringStepsBoard");
    board.innerHTML = sHtml;
    board.scrollTop = board.scrollHeight;

    // 右上: 回転シフト一覧
    const activeShift = ((ringState.rotShift % n) + n) % n;
    let listHtml = '<div class="shift-list">';
    for (let s = 0; s < n; s++) {
      const seq = [];
      for (let i = 0; i < n; i++) {
        seq.push(ringState.order[(i - s + n) % n]);
      }
      listHtml +=
        '<button type="button" class="dist-row shift-row' +
        (s === activeShift ? " is-current" : "") +
        '" data-ring-shift="' +
        s +
        '">' +
        '<span class="math-num">回転 ' +
        s +
        '：' +
        seq.join(" − ") +
        "</span>" +
        '<span class="shift-tag">同じ1つの輪</span></button>';
    }
    listHtml += "</div>";
    document.getElementById("ringShiftBody").innerHTML = listHtml;

    // 右下: 計算と比較
    const sol = ringState.sol;
    const isFinal = ringState.currentStep === ringState.steps.length - 1;
    let bHtml =
      '<div class="factor-cards">' +
      '<div class="factor-card is-revealed"><div class="factor-label">1列の並び方</div>' +
      '<div class="factor-expr math-num">' +
      n +
      "! = " +
      sol.totalLinear +
      '</div><div class="factor-meaning">いったん全員を区別して並べる</div></div>' +
      '<div class="factor-card ' +
      (ringState.currentStep >= 1 ? "is-revealed" : "is-masked") +
      '"><div class="factor-label">回転の重なりで割る</div>' +
      '<div class="factor-expr">' +
      (ringState.currentStep >= 1 ? sol.formulaFracHtml : "？") +
      '</div><div class="factor-meaning">1つの輪に ' +
      n +
      " 通りの1列が対応</div></div></div>";

    if (isFinal) {
      bHtml +=
        '<div class="breakdown-total"><div class="math-line">' +
        sol.formulaSimpleHtml +
        '</div><div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
        sol.answer +
        " 通り</span></div></div>";
    }
    bHtml +=
      '<div class="mistake-card"><div class="mistake-title">首飾り（[46] じゅず順列）との違い</div>' +
      '<div class="mistake-reason">人が手をつなぐ輪は <strong>裏返すことができない</strong> ため，2で割らずに (' +
      n +
      " − 1)! のまま計算します。</div></div>";
    document.getElementById("ringBreakdownBody").innerHTML = bHtml;
  }

  function loadRing() {
    ringState.sol = solveRingProblem(ringState.n);
    ringState.steps = buildRingSteps(ringState.n, ringState.sol);
    ringState.currentStep = 0;
    resetRingOrder();
    renderRingAll();
    if (global.updateSharedFooter) global.updateSharedFooter();
  }

  function bindRingEvents() {
    document.getElementById("btnRingRotLeft").addEventListener("click", function () {
      ringState.rotShift -= 1;
      renderRingAll();
    });
    document.getElementById("btnRingRotRight").addEventListener("click", function () {
      ringState.rotShift += 1;
      renderRingAll();
    });
    document.getElementById("btnRingShuffle").addEventListener("click", function () {
      const rest = ringState.order.slice(1);
      for (let i = rest.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = rest[i];
        rest[i] = rest[j];
        rest[j] = tmp;
      }
      ringState.order = [1].concat(rest);
      renderRingAll();
    });
    document.getElementById("btnRingReset").addEventListener("click", function () {
      resetRingOrder();
      renderRingAll();
    });
    document.getElementById("ringShiftBody").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-ring-shift]");
      if (!btn) return;
      ringState.rotShift = Number(btn.getAttribute("data-ring-shift"));
      renderRingAll();
    });

    document.getElementById("btnOpenRingCustom").addEventListener("click", function () {
      document.getElementById("inputRingN").value = ringState.n;
      document.getElementById("ringCustomModal").classList.add("is-open");
    });
    document.getElementById("btnCloseRingCustom").addEventListener("click", function () {
      document.getElementById("ringCustomModal").classList.remove("is-open");
    });
    document.getElementById("btnCancelRingCustom").addEventListener("click", function () {
      document.getElementById("ringCustomModal").classList.remove("is-open");
    });
    document.getElementById("ringCustomModal").addEventListener("click", function (e) {
      if (e.target.id === "ringCustomModal") {
        document.getElementById("ringCustomModal").classList.remove("is-open");
      }
    });
    document.querySelectorAll(".ring-step-adj").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const input = document.getElementById("inputRingN");
        const cur = parseInt(input.value || "8", 10);
        input.value = Math.max(3, Math.min(10, cur + Number(btn.getAttribute("data-delta"))));
      });
    });
    document.getElementById("btnApplyRingCustom").addEventListener("click", function () {
      const val = Math.max(3, Math.min(10, parseInt(document.getElementById("inputRingN").value || "8", 10)));
      ringState.n = isNaN(val) ? 8 : val;
      document.getElementById("ringCustomModal").classList.remove("is-open");
      loadRing();
    });
  }

  global.RingApp = {
    init: function () {
      bindRingEvents();
      loadRing();
    },
    getStepInfo: function () {
      return {
        currentStep: ringState.currentStep,
        totalSteps: ringState.steps.length,
        guide: (ringState.steps[ringState.currentStep] && ringState.steps[ringState.currentStep].guide) || ""
      };
    },
    goToStep: function (idx) {
      ringState.currentStep = Math.max(0, Math.min(ringState.steps.length - 1, idx));
      renderRingAll();
      if (global.updateSharedFooter) global.updateSharedFooter();
    },
    refresh: renderRingAll,
    isModalOpen: function () {
      return document.getElementById("ringCustomModal").classList.contains("is-open");
    },
    closeModal: function () {
      document.getElementById("ringCustomModal").classList.remove("is-open");
    }
  };

  // =========================================================================
  // [46] BeadApp ブラウザコントローラー（首飾り・じゅず順列）
  // =========================================================================
  const beadState = {
    n: 7,
    sol: null,
    steps: [],
    currentStep: 0,
    beads: [], // array of color indices 0..n-1
    rotShift: 0,
    flipped: false
  };

  function resetBeads() {
    beadState.beads = [];
    for (let i = 0; i < beadState.n; i++) beadState.beads.push(i);
    beadState.rotShift = 0;
    beadState.flipped = false;
  }

  function getDisplayedBeads(isMirrored) {
    const n = beadState.n;
    const base = beadState.beads.slice();
    if (!isMirrored) return base;
    // 先頭(12時)を軸に左右反転 = 1..n-1 を逆順
    return [base[0]].concat(base.slice(1).reverse());
  }

  function buildBeadSvg(order, rotShift, size, showAxis) {
    const n = order.length;
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.34;
    const beadR = size >= 200 ? 15.5 : 10.5;
    const fontSz = size >= 200 ? 11.5 : 8.5;
    const rotDeg = rotShift * (360 / n);

    let svg =
      '<svg class="bead-svg" viewBox="0 0 ' +
      size +
      " " +
      size +
      '" width="' +
      size +
      '" height="' +
      size +
      '">';
    if (showAxis) {
      svg +=
        '<line class="bead-axis" x1="' +
        cx +
        '" y1="12" x2="' +
        cx +
        '" y2="' +
        (size - 12) +
        '" />';
    }
    svg += '<circle class="bead-thread" cx="' + cx + '" cy="' + cy + '" r="' + r + '" />';

    for (let i = 0; i < n; i++) {
      const deg = i * (360 / n) + rotDeg - 90;
      const rad = (deg * Math.PI) / 180;
      const x = cx + r * Math.cos(rad);
      const y = cy + r * Math.sin(rad);
      const col = BEAD_COLORS[order[i]];
      svg +=
        '<circle cx="' +
        x.toFixed(1) +
        '" cy="' +
        y.toFixed(1) +
        '" r="' +
        beadR +
        '" fill="' +
        col.fill +
        '" stroke="' +
        col.stroke +
        '" stroke-width="1.8" />' +
        '<text x="' +
        x.toFixed(1) +
        '" y="' +
        (y + fontSz * 0.36).toFixed(1) +
        '" text-anchor="middle" font-family="BIZ UDPMincho, Yu Mincho, serif" font-size="' +
        fontSz +
        '" font-weight="700" fill="' +
        col.text +
        '">' +
        col.name +
        "</text>";
    }
    svg += "</svg>";
    return svg;
  }

  function renderBeadAll() {
    document.getElementById("beadMainLead").textContent =
      "色の異なる" + beadState.n + "個の玉を糸でつないで首飾りにする方法は何通りあるか。";
    document.getElementById("beadSubText").innerHTML =
      '<span class="prob-sub-label">じゅず順列</span><span class="prob-sub-body">' +
      beadState.n +
      "個の玉</span>";

    const curOrder = getDisplayedBeads(beadState.flipped);
    document.getElementById("beadVisualBody").innerHTML = buildBeadSvg(
      curOrder,
      beadState.rotShift,
      236,
      true
    );

    const flipBtn = document.getElementById("btnBeadFlip");
    flipBtn.classList.toggle("active", beadState.flipped);
    flipBtn.textContent = beadState.flipped ? "⇄ 表に戻す（現在：裏）" : "⇄ 裏返す（現在：表）";

    const seqText = curOrder
      .map(function (cIdx) {
        return BEAD_COLORS[cIdx].name;
      })
      .join(" → ");
    document.getElementById("beadFlipNote").innerHTML =
      '<span>現在：<strong>' +
      (beadState.flipped ? "裏向き" : "表向き") +
      "</strong>（時計回り：" +
      seqText +
      "）</span>";

    // ステップ
    document.getElementById("beadStepProgressLabel").textContent =
      "ステップ " + (beadState.currentStep + 1) + " / " + beadState.steps.length;
    let sHtml = "";
    for (let i = 0; i <= beadState.currentStep; i++) {
      const st = beadState.steps[i];
      sHtml +=
        '<article class="step-card' +
        (i === beadState.currentStep ? " is-active" : "") +
        '">' +
        '<div class="step-card-head"><span class="step-num-tag">STEP ' +
        (i + 1) +
        '</span><div class="step-card-title">' +
        st.title +
        '</div></div><div class="step-card-body">' +
        st.bodyHtml +
        "</div></article>";
    }
    const board = document.getElementById("beadStepsBoard");
    board.innerHTML = sHtml;
    const stepFlipBtn = document.getElementById("btnBeadFlipStep");
    if (stepFlipBtn) {
      stepFlipBtn.classList.toggle("active", beadState.flipped);
      stepFlipBtn.addEventListener("click", function () {
        beadState.flipped = !beadState.flipped;
        renderBeadAll();
      });
    }
    board.scrollTop = board.scrollHeight;

    // 右上: 表・裏ペア比較
    const frontOrder = getDisplayedBeads(false);
    const backOrder = getDisplayedBeads(true);
    document.getElementById("beadCompareBody").innerHTML =
      '<div class="bead-pair-grid">' +
      '<div class="bead-pair-card' +
      (!beadState.flipped ? " is-active" : "") +
      '">' +
      '<div class="bead-pair-title">表向き（時計回り）</div>' +
      buildBeadSvg(frontOrder, 0, 148, false) +
      '<div class="bead-pair-seq">' +
      frontOrder.map(function (c) { return BEAD_COLORS[c].name; }).join("・") +
      "</div></div>" +
      '<div class="bead-pair-eq">⇄<br><span>裏返すと<br>一致！</span></div>' +
      '<div class="bead-pair-card' +
      (beadState.flipped ? " is-active" : "") +
      '">' +
      '<div class="bead-pair-title">裏返し（反時計回り）</div>' +
      buildBeadSvg(backOrder, 0, 148, false) +
      '<div class="bead-pair-seq">' +
      backOrder.map(function (c) { return BEAD_COLORS[c].name; }).join("・") +
      "</div></div></div>";

    // 右下: 計算と解説
    const sol = beadState.sol;
    const isFinal = beadState.currentStep === beadState.steps.length - 1;
    let bHtml =
      '<div class="factor-cards">' +
      '<div class="factor-card is-revealed"><div class="factor-label">まず円順列</div>' +
      '<div class="factor-expr math-num">(' +
      beadState.n +
      " − 1)! = " +
      sol.circularCount +
      '</div><div class="factor-meaning">裏返しを別のものと数えた場合</div></div>' +
      '<div class="factor-card ' +
      (beadState.currentStep >= 2 ? "is-revealed" : "is-masked") +
      '"><div class="factor-label">裏返しで 2 で割る</div>' +
      '<div class="factor-expr">' +
      (beadState.currentStep >= 2 ? sol.formulaHtml : "？") +
      '</div><div class="factor-meaning">表と裏の2通りが同じ首飾り</div></div></div>';

    if (isFinal) {
      bHtml +=
        '<div class="breakdown-total"><div class="math-line">' +
        sol.formulaHtml +
        '</div><div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
        sol.answer +
        " 通り</span></div></div>";
    }
    bHtml +=
      '<div class="mistake-card"><div class="mistake-title">見分け方：裏返せるか・裏返せないか</div>' +
      '<div class="mistake-reason">首飾り・腕輪のように <strong>裏返せるもの</strong> は ÷2（じゅず順列），人・座る席のように <strong>裏返せないもの</strong> は ÷2 しない（円順列）と覚えましょう。</div></div>';
    document.getElementById("beadBreakdownBody").innerHTML = bHtml;
  }

  function loadBead() {
    beadState.sol = solveBeadProblem(beadState.n);
    beadState.steps = buildBeadSteps(beadState.n, beadState.sol);
    beadState.currentStep = 0;
    resetBeads();
    renderBeadAll();
    if (global.updateSharedFooter) global.updateSharedFooter();
  }

  function bindBeadEvents() {
    document.getElementById("btnBeadRotLeft").addEventListener("click", function () {
      beadState.rotShift -= 1;
      renderBeadAll();
    });
    document.getElementById("btnBeadRotRight").addEventListener("click", function () {
      beadState.rotShift += 1;
      renderBeadAll();
    });
    document.getElementById("btnBeadFlip").addEventListener("click", function () {
      beadState.flipped = !beadState.flipped;
      renderBeadAll();
    });
    document.getElementById("btnBeadShuffle").addEventListener("click", function () {
      const rest = beadState.beads.slice(1);
      for (let i = rest.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = rest[i];
        rest[i] = rest[j];
        rest[j] = tmp;
      }
      beadState.beads = [beadState.beads[0]].concat(rest);
      renderBeadAll();
    });

    document.getElementById("btnOpenBeadCustom").addEventListener("click", function () {
      document.getElementById("inputBeadN").value = beadState.n;
      document.getElementById("beadCustomModal").classList.add("is-open");
    });
    document.getElementById("btnCloseBeadCustom").addEventListener("click", function () {
      document.getElementById("beadCustomModal").classList.remove("is-open");
    });
    document.getElementById("btnCancelBeadCustom").addEventListener("click", function () {
      document.getElementById("beadCustomModal").classList.remove("is-open");
    });
    document.getElementById("beadCustomModal").addEventListener("click", function (e) {
      if (e.target.id === "beadCustomModal") {
        document.getElementById("beadCustomModal").classList.remove("is-open");
      }
    });
    document.querySelectorAll(".bead-step-adj").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const input = document.getElementById("inputBeadN");
        const cur = parseInt(input.value || "7", 10);
        input.value = Math.max(3, Math.min(8, cur + Number(btn.getAttribute("data-delta"))));
      });
    });
    document.getElementById("btnApplyBeadCustom").addEventListener("click", function () {
      const val = Math.max(3, Math.min(8, parseInt(document.getElementById("inputBeadN").value || "7", 10)));
      beadState.n = isNaN(val) ? 7 : val;
      document.getElementById("beadCustomModal").classList.remove("is-open");
      loadBead();
    });
  }

  global.BeadApp = {
    init: function () {
      bindBeadEvents();
      loadBead();
    },
    getStepInfo: function () {
      return {
        currentStep: beadState.currentStep,
        totalSteps: beadState.steps.length,
        guide: (beadState.steps[beadState.currentStep] && beadState.steps[beadState.currentStep].guide) || ""
      };
    },
    goToStep: function (idx) {
      beadState.currentStep = Math.max(0, Math.min(beadState.steps.length - 1, idx));
      renderBeadAll();
      if (global.updateSharedFooter) global.updateSharedFooter();
    },
    refresh: renderBeadAll,
    isModalOpen: function () {
      return document.getElementById("beadCustomModal").classList.contains("is-open");
    },
    closeModal: function () {
      document.getElementById("beadCustomModal").classList.remove("is-open");
    }
  };

  // =========================================================================
  // [47] PrismApp ブラウザコントローラー（正三角柱の塗り分け）
  // =========================================================================
  const prismState = {
    method: "m1",
    sol: null,
    steps: [],
    currentStep: 0,
    catalog: [],
    cur: { top: "青", bottom: "白", sides: ["赤", "黄", "緑"] },
    lastActionMsg: "同じ塗り方（下の20通り一覧と連動しています）",
    lastActionChanged: false
  };

  function findCatalogEntry(st) {
    const key = canonicalPrismKey(st);
    for (let i = 0; i < prismState.catalog.length; i++) {
      if (prismState.catalog[i].key === key) return prismState.catalog[i];
    }
    return prismState.catalog[0];
  }

  function renderPrismSvg(st) {
    const cTop = PRISM_COLOR_MAP[st.top];
    const cBot = PRISM_COLOR_MAP[st.bottom];
    const cLeft = PRISM_COLOR_MAP[st.sides[0]];
    const cRight = PRISM_COLOR_MAP[st.sides[1]];
    const cBack = PRISM_COLOR_MAP[st.sides[2]];

    // 立体感のある等角図風正三角柱 SVG (380 x 226)
    return (
      '<svg class="prism-svg" viewBox="0 0 380 226" width="380" height="226" role="img" aria-label="正三角柱の塗り分け図">' +
      // 奥側の側面（点線プレビュー＋色チップ）
      '<polygon points="108,68 188,26 268,68 268,162 188,120 108,162" fill="none" stroke="rgba(148,163,184,0.35)" stroke-dasharray="4 3"/>' +
      // 左手前の側面 (sides[0])
      '<polygon points="108,68 188,96 188,188 108,160" fill="' +
      cLeft.fill +
      '" stroke="' +
      cLeft.stroke +
      '" stroke-width="2"/>' +
      '<text x="148" y="132" text-anchor="middle" font-family="BIZ UDPMincho, Yu Mincho, serif" font-size="13" font-weight="700" fill="' +
      cLeft.text +
      '">手前左：' +
      cLeft.name +
      "</text>" +
      // 右手前の側面 (sides[1])
      '<polygon points="188,96 268,68 268,160 188,188" fill="' +
      cRight.fill +
      '" stroke="' +
      cRight.stroke +
      '" stroke-width="2"/>' +
      '<text x="228" y="132" text-anchor="middle" font-family="BIZ UDPMincho, Yu Mincho, serif" font-size="13" font-weight="700" fill="' +
      cRight.text +
      '">手前右：' +
      cRight.name +
      "</text>" +
      // 上底の正三角形 (top)
      '<polygon points="188,26 268,68 188,96 108,68" fill="none" />' +
      '<polygon points="188,24 268,68 108,68" fill="' +
      cTop.fill +
      '" stroke="' +
      cTop.stroke +
      '" stroke-width="2"/>' +
      // 上底前傾を見やすくする三角柱（上三角の頂点: 奥188,24 左108,68 右268,68 だと手前頂点も必要。正三角柱は手前に1辺ではなく手前1頂点！）
      "</svg>"
    );
  }

  // 上で気づいた通り、手前に縦辺がある向き（手前左・手前右の2側面＋奥の1側面）なら
  // 上底の3頂点は：奥左(108,68)・手前(188,96)・奥右(268,68)！
  // つまり上底の三角形は (108,68), (268,68), (188,96)！
  function renderPrismSvgAccurate(st) {
    const cTop = PRISM_COLOR_MAP[st.top];
    const cBot = PRISM_COLOR_MAP[st.bottom];
    const cLeft = PRISM_COLOR_MAP[st.sides[0]];
    const cRight = PRISM_COLOR_MAP[st.sides[1]];
    const cBack = PRISM_COLOR_MAP[st.sides[2]];

    return (
      '<svg class="prism-svg" viewBox="0 0 390 226" width="390" height="226" role="img" aria-label="正三角柱の5面塗り分け図">' +
      // 左手前側面 (108,58)-(188,92)-(188,178)-(108,144)
      '<polygon points="108,58 188,92 188,178 108,144" fill="' +
      cLeft.fill +
      '" stroke="' +
      cLeft.stroke +
      '" stroke-width="2" />' +
      '<text x="148" y="122" text-anchor="middle" font-family="BIZ UDPMincho, Yu Mincho, serif" font-size="13" font-weight="700" fill="' +
      cLeft.text +
      '">左：' +
      cLeft.name +
      "</text>" +
      // 右手前側面 (188,92)-(268,58)-(268,144)-(188,178)
      '<polygon points="188,92 268,58 268,144 188,178" fill="' +
      cRight.fill +
      '" stroke="' +
      cRight.stroke +
      '" stroke-width="2" />' +
      '<text x="228" y="122" text-anchor="middle" font-family="BIZ UDPMincho, Yu Mincho, serif" font-size="13" font-weight="700" fill="' +
      cRight.text +
      '">右：' +
      cRight.name +
      "</text>" +
      // 上底三角形 (108,58)-(268,58)-(188,92)
      '<polygon points="108,58 268,58 188,92" fill="' +
      cTop.fill +
      '" stroke="' +
      cTop.stroke +
      '" stroke-width="2" />' +
      '<text x="188" y="73" text-anchor="middle" font-family="BIZ UDPMincho, Yu Mincho, serif" font-size="12.5" font-weight="700" fill="' +
      cTop.text +
      '">上：' +
      cTop.name +
      "</text>" +
      // 下底の隠し辺（点線）
      '<line x1="108" y1="144" x2="268" y2="144" stroke="rgba(100,116,139,0.55)" stroke-width="1.5" stroke-dasharray="4 3" />' +
      // 奥の側面バッジ
      '<line x1="188" y1="58" x2="188" y2="26" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="3 2" />' +
      '<rect x="148" y="6" width="80" height="24" rx="6" fill="' +
      cBack.fill +
      '" stroke="' +
      cBack.stroke +
      '" stroke-width="1.8" />' +
      '<text x="188" y="22" text-anchor="middle" font-family="BIZ UDPMincho, Yu Mincho, serif" font-size="12" font-weight="700" fill="' +
      cBack.text +
      '">奥面：' +
      cBack.name +
      "</text>" +
      // 下底バッジ
      '<line x1="188" y1="178" x2="188" y2="195" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="3 2" />' +
      '<rect x="148" y="195" width="80" height="24" rx="6" fill="' +
      cBot.fill +
      '" stroke="' +
      cBot.stroke +
      '" stroke-width="1.8" />' +
      '<text x="188" y="211" text-anchor="middle" font-family="BIZ UDPMincho, Yu Mincho, serif" font-size="12" font-weight="700" fill="' +
      cBot.text +
      '">下面：' +
      cBot.name +
      "</text>" +
      "</svg>"
    );
  }

  function renderPrismAll() {
    document.querySelectorAll("#prismSubTabs .prob-tab[data-prism-method]").forEach(function (btn) {
      const active = btn.getAttribute("data-prism-method") === prismState.method;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    document.getElementById("prismSubText").innerHTML =
      '<span class="prob-sub-label">' +
      (prismState.method === "m1" ? "解法1" : "解法2") +
      '</span><span class="prob-sub-body">' +
      (prismState.method === "m1"
        ? "底面2色を選んで側面を円順列（₅C₂ × 2!）"
        : "5! を回転の重なり6で割る（5! ÷ 6）") +
      "</span>";

    const entry = findCatalogEntry(prismState.cur);
    document.getElementById("prismVisualBody").innerHTML = renderPrismSvgAccurate(prismState.cur);

    const statusEl = document.getElementById("prismActionNote");
    statusEl.className = "lab-status " + (prismState.lastActionChanged ? "is-ng" : "is-ok");
    statusEl.innerHTML =
      '<span class="lab-mark">#' +
      entry.index +
      " / 20</span><span class=\"lab-reason\">" +
      prismState.lastActionMsg +
      "</span>";

    // ステップ
    document.getElementById("prismStepProgressLabel").textContent =
      "ステップ " + (prismState.currentStep + 1) + " / " + prismState.steps.length;
    let sHtml = "";
    for (let i = 0; i <= prismState.currentStep; i++) {
      const st = prismState.steps[i];
      sHtml +=
        '<article class="step-card' +
        (i === prismState.currentStep ? " is-active" : "") +
        '">' +
        '<div class="step-card-head"><span class="step-num-tag">STEP ' +
        (i + 1) +
        '</span><div class="step-card-title">' +
        st.title +
        '</div></div><div class="step-card-body">' +
        st.bodyHtml +
        "</div></article>";
    }
    const board = document.getElementById("prismStepsBoard");
    board.innerHTML = sHtml;
    board.scrollTop = board.scrollHeight;

    // 右上: 全20通りギャラリー（10ペア × 2パターン）
    let gHtml = '<div class="prism-gallery-grid">';
    for (let p = 0; p < prismState.catalog.length; p += 2) {
      const e1 = prismState.catalog[p];
      const e2 = prismState.catalog[p + 1];
      gHtml += '<div class="prism-pair-row">';
      gHtml +=
        '<span class="prism-pair-head">上下：' +
        e1.pairLabel +
        "</span>";
      [e1, e2].forEach(function (item) {
        const isActive = item.key === entry.key;
        const dots = item.state.sides
          .map(function (cName) {
            const c = PRISM_COLOR_MAP[cName];
            return (
              '<span class="prism-mini-dot" style="background:' +
              c.fill +
              ";border-color:" +
              c.stroke +
              ";color:" +
              c.text +
              '">' +
              c.name +
              "</span>"
            );
          })
          .join("");
        gHtml +=
          '<button type="button" class="prism-item-btn' +
          (isActive ? " is-current" : "") +
          '" data-prism-idx="' +
          (item.index - 1) +
          '">' +
          '<span class="prism-item-num math-num">#' +
          item.index +
          '</span><span class="prism-item-dots">' +
          dots +
          "</span></button>";
      });
      gHtml += "</div>";
    }
    gHtml += "</div>";
    document.getElementById("prismGalleryBody").innerHTML = gHtml;

    // 右下: 計算まとめと誤答注意
    const sol = prismState.sol;
    const isFinal = prismState.currentStep === prismState.steps.length - 1;
    let bHtml = "";
    if (isFinal) {
      bHtml +=
        '<div class="breakdown-total"><div class="math-line">' +
        sol.formulaHtml +
        '</div><div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">20 通り</span></div></div>';
    }
    bHtml +=
      '<div class="mistake-card"><div class="mistake-title">よくある2つの誤答に注意！</div>' +
      '<div class="mistake-wrong math-num">誤答①：₅C₂ × 1 = 10通り ／ 誤答②：₅P₂ × 2! = 40通り</div>' +
      '<div class="mistake-reason">上下2面を決めると側面は <strong>(3−1)! = 2通り</strong> に減ります（40通りにはならない）。また「上下2色が違う」ので側面の逆回りは別物になり，10通りにはなりません。</div></div>';
    document.getElementById("prismBreakdownBody").innerHTML = bHtml;
  }

  function loadPrismMethod(method) {
    prismState.method = method;
    prismState.sol = solvePrismProblem(method);
    prismState.steps = buildPrismSteps(method, prismState.sol);
    prismState.currentStep = 0;
    renderPrismAll();
    if (global.updateSharedFooter) global.updateSharedFooter();
  }

  function bindPrismEvents() {
    document.querySelectorAll("#prismSubTabs .prob-tab[data-prism-method]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadPrismMethod(btn.getAttribute("data-prism-method"));
      });
    });

    document.getElementById("btnPrismRot120").addEventListener("click", function () {
      const before = findCatalogEntry(prismState.cur).index;
      prismState.cur = applyPrismRotation(prismState.cur, "rot120");
      const after = findCatalogEntry(prismState.cur).index;
      prismState.lastActionChanged = before !== after;
      prismState.lastActionMsg = "120°回転：見た目が変わっても同じ塗り方（#" + after + "）のままです！";
      renderPrismAll();
    });

    document.getElementById("btnPrismFlipUD").addEventListener("click", function () {
      const before = findCatalogEntry(prismState.cur).index;
      prismState.cur = applyPrismRotation(prismState.cur, "flipUD");
      const after = findCatalogEntry(prismState.cur).index;
      prismState.lastActionChanged = before !== after;
      prismState.lastActionMsg = "上下反転：上底・下底と同時に側面も逆順になるため同じ塗り方（#" + after + "）です！";
      renderPrismAll();
    });

    document.getElementById("btnPrismReverseSides").addEventListener("click", function () {
      const before = findCatalogEntry(prismState.cur).index;
      prismState.cur = applyPrismRotation(prismState.cur, "reverseSides");
      const after = findCatalogEntry(prismState.cur).index;
      prismState.lastActionChanged = before !== after;
      prismState.lastActionMsg =
        "側面だけ逆回り：上下が同じまま側面の順番だけ逆にしたので，別の塗り方（#" +
        before +
        " → #" +
        after +
        "）に変わりました！";
      renderPrismAll();
    });

    document.getElementById("btnPrismReset").addEventListener("click", function () {
      prismState.cur = { top: "青", bottom: "白", sides: ["赤", "黄", "緑"] };
      prismState.lastActionChanged = false;
      prismState.lastActionMsg = "初期状態（#1）に戻しました。";
      renderPrismAll();
    });

    document.getElementById("prismGalleryBody").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-prism-idx]");
      if (!btn) return;
      const item = prismState.catalog[Number(btn.getAttribute("data-prism-idx"))];
      if (!item) return;
      prismState.cur = {
        top: item.state.top,
        bottom: item.state.bottom,
        sides: item.state.sides.slice()
      };
      prismState.lastActionChanged = false;
      prismState.lastActionMsg = "一覧から #" + item.index + "（上下：" + item.pairLabel + "）を表示しました。";
      renderPrismAll();
    });
  }

  global.PrismApp = {
    init: function () {
      prismState.catalog = generateAll20PrismColorings();
      bindPrismEvents();
      loadPrismMethod("m1");
    },
    getStepInfo: function () {
      return {
        currentStep: prismState.currentStep,
        totalSteps: prismState.steps.length,
        guide: (prismState.steps[prismState.currentStep] && prismState.steps[prismState.currentStep].guide) || ""
      };
    },
    goToStep: function (idx) {
      prismState.currentStep = Math.max(0, Math.min(prismState.steps.length - 1, idx));
      renderPrismAll();
      if (global.updateSharedFooter) global.updateSharedFooter();
    },
    refresh: renderPrismAll,
    isModalOpen: function () {
      return false;
    },
    closeModal: function () {}
  };
})(typeof window !== "undefined" ? window : globalThis);
