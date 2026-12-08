(function (global) {
  "use strict";

  const CIRC_SUBPROBLEMS = {
    c1: {
      id: "c1",
      label: "(1)",
      title: "大人2人が隣り合う。"
    },
    c2: {
      id: "c2",
      label: "(2)",
      title: "大人2人が向かい合う。"
    }
  };

  function factorial(n) {
    let res = 1;
    for (let i = 2; i <= n; i++) {
      res *= i;
    }
    return res;
  }

  function factorialExpansion(n) {
    if (n <= 1) return "1";
    const parts = [];
    for (let i = n; i >= 1; i--) {
      parts.push(String(i));
    }
    return parts.join(" × ");
  }

  /**
   * 問題 [43]（大人2人 + 子ども c 人 の円順列）を解く
   */
  function solveCircProblem(subId, childrenCount) {
    const c = Number(childrenCount);
    const totalPeople = c + 2;

    if (subId === "c1") {
      const units = c + 1; // 大人2人の組(1) + 子どもc人
      const circUnits = units - 1; // = c
      const fCirc = factorial(circUnits);
      const fAdults = 2;
      const answer = fCirc * fAdults;

      return {
        subId: subId,
        c: c,
        totalPeople: totalPeople,
        impossible: false,
        answer: answer,
        factors: [
          {
            id: "circ",
            label: "かたまりの円順列",
            exprHtml: '<span class="math-num">(' + units + " − 1)! = " + circUnits + "!</span>",
            detail: factorialExpansion(circUnits),
            value: fCirc,
            meaning: "〔大人2人の組〕と子ども" + c + "人の計" + units + "個を円形に並べる"
          },
          {
            id: "adults",
            label: "大人2人の並び方",
            exprHtml: '<span class="math-num">2!</span>',
            detail: "2 × 1",
            value: fAdults,
            meaning: "かたまりの中で「大1・大2」か「大2・大1」かを決める"
          }
        ],
        formulaHtml:
          '<span class="math-num">(' +
          units +
          " − 1)! × 2! = " +
          circUnits +
          "! × 2! = " +
          fCirc +
          " × 2 = " +
          answer +
          "</span>",
        mistakeInfo: {
          title: "よくある誤答：1列と混同する・2!を掛け忘れる",
          wrongFormula:
            units +
            "! × 2! = " +
            factorial(units) * 2 +
            " 通り ／ " +
            circUnits +
            "! = " +
            fCirc +
            " 通り",
          reason:
            "円形に並べるので 1つ分減らして (" +
            units +
            " − 1)! にし，さらに大人の組の中の入替 2! を掛けます。"
        }
      };
    }

    // c2: 大人2人が向かい合う
    const impossible = c % 2 !== 0;
    const fChildren = impossible ? 0 : factorial(c);
    const answer = impossible ? 0 : fChildren;

    return {
      subId: subId,
      c: c,
      totalPeople: totalPeople,
      impossible: impossible,
      answer: answer,
      factors: impossible
        ? [
            {
              id: "parity",
              label: "座席の対称性",
              exprHtml: '<span class="math-num">0</span>',
              detail: "合計 " + totalPeople + "人（奇数）",
              value: 0,
              meaning: "席が奇数個のため，真向かいになる席が存在しません"
            }
          ]
        : [
            {
              id: "adults_opp",
              label: "大人2人の配置（固定）",
              exprHtml: '<span class="math-num">1</span>',
              detail: "大1を固定 → 大2は真向かいのみ",
              value: 1,
              meaning: "大1を12時の席に固定すると，大2は6時の席1か所に決まる（180°回転で同じになるため ×2! しない）"
            },
            {
              id: "children_seats",
              label: "子ども" + c + "人の並び方",
              exprHtml: '<span class="math-num">' + c + "!</span>",
              detail: factorialExpansion(c),
              value: fChildren,
              meaning: "大1・大2で位置の基準が決まったので，残り" + c + "席は普通の順列と同じ"
            }
          ],
      formulaHtml: impossible
        ? '<span class="math-num">0</span>'
        : '<span class="math-num">1 × ' + c + "! = " + answer + "</span>",
      mistakeInfo: impossible
        ? {
            title: "注意ポイント：合計人数が奇数のとき真向かいは作れない",
            wrongFormula: "—",
            reason:
              "大人2人＋子ども" +
              c +
              "人＝" +
              totalPeople +
              "人（奇数）の円卓では，どの席にもちょうど180°反対の席がありません。"
          }
        : {
            title: "よくある誤答：「大1と大2の入替 × 2!」を掛けてしまう",
            wrongFormula: c + "! × 2! = " + fChildren * 2 + " 通り",
            reason:
              "「大1が上・大2が下」を 180°回転すると「大2が上・大1が下」にピッタリ重なるため，同じ1通りと数えます！"
          }
    };
  }

  /**
   * 円形の席配列 arr = [{ id, type: "A"|"C", num }] が条件を満たすか判定する
   */
  function checkCircularArrangement(arr, subId) {
    const n = arr.length;
    const adultIdxs = [];
    for (let i = 0; i < n; i++) {
      if (arr[i].type === "A") adultIdxs.push(i);
    }
    if (adultIdxs.length !== 2) {
      return { ok: false, reason: "大人が2人ではありません。", badIndices: [] };
    }
    const i1 = adultIdxs[0];
    const i2 = adultIdxs[1];
    const diff = Math.abs(i1 - i2);
    const circDist = Math.min(diff, n - diff);

    if (subId === "c1") {
      if (circDist === 1) {
        return {
          ok: true,
          reason: "大人2人が隣り合って座っています（円周上で隣どうし）。",
          badIndices: []
        };
      }
      return {
        ok: false,
        reason: "大人2人の間に子どもが入っており，隣り合っていません。",
        badIndices: [i1, i2]
      };
    }

    // c2: 向かい合う
    if (n % 2 !== 0) {
      return {
        ok: false,
        reason: "合計が奇数人（" + n + "人）のため，ちょうど向かい合う席がありません。",
        badIndices: [i1, i2]
      };
    }
    if (circDist === n / 2) {
      return {
        ok: true,
        reason: "大人2人が円の中心をはさんでちょうど向かい合っています。",
        badIndices: []
      };
    }
    return {
      ok: false,
      reason: "大人2人が真向かい（180°反対）に座っていません。",
      badIndices: [i1, i2]
    };
  }

  function buildCircSteps(subId, c, sol) {
    if (subId === "c1") {
      const units = c + 1;
      return [
        {
          title: "大人2人を「1つの大きなかたまり」と考える",
          guide: "円順列でも「隣り合う」ときは，まず1つの組にまとめるのが基本です。",
          highlightMode: "group",
          showPin: false,
          bodyHtml:
            "<p>大人2人が離れないように，<strong>〔大人2人の組〕</strong> を1人とみなします。</p>" +
            "<p>すると，円卓に並べる対象は「大人の組（1つ）」と「子ども" +
            c +
            "人」の合計 <span class=\"math-num\">1 + " +
            c +
            " = " +
            units +
            "</span> 個になります。</p>"
        },
        {
          title: units + "個の円順列を求める（(" + units + " − 1)! 通り）",
          guide: "回転して一致する並びを同じとみなすため，1つ固定して残りを並べます。",
          highlightMode: "group",
          showPin: true,
          bodyHtml:
            "<p>" +
            units +
            '個の円順列なので，<span class="math-num">(' +
            units +
            " − 1)! = " +
            c +
            "! = " +
            sol.factors[0].value +
            "</span> 通りです。</p>" +
            "<p>上の図の「↺ 左回転」「↻ 右回転」で，回しても同じ並びになることを確かめられます。</p>"
        },
        {
          title: "大人2人のかたまりの中の並び方を決める（2! 通り）",
          guide: "「大人を入替 (2!)」ボタンで，右隣か左隣かの2通りを確認しましょう。",
          highlightMode: "group",
          showPin: true,
          bodyHtml:
            "<p>〔大人2人の組〕の中で「大1が左・大2が右」と「大2が左・大1が右」の <span class=\"math-num\">2! = 2</span> 通りがあります。</p>"
        },
        {
          title: "積の法則で答えを求める",
          guide: "かたまりの円順列 × 大人の入れ替え を計算します。",
          highlightMode: "group",
          showPin: true,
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

    // c2
    if (sol.impossible) {
      return [
        {
          title: "座席の数が奇数か偶数かを確認する",
          guide: "真向かいに座るには，テーブルの合計人数が偶数である必要があります。",
          highlightMode: "opposite",
          showPin: true,
          bodyHtml:
            "<p>大人2人と子ども" +
            c +
            "人で合計 <span class=\"math-num\">" +
            sol.totalPeople +
            "</span> 人（奇数）です。</p>" +
            "<p>奇数角形の席には真向かいの位置が存在しないため，大人2人が向かい合うことはできません。</p>" +
            '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">0 通り</span></div>'
        }
      ];
    }

    return [
      {
        title: "まず大人1人（大1）を基準の席に固定する",
        guide: "円順列では「1人をどこかの席に固定する」と回転の重複がなくなります。",
        highlightMode: "opposite",
        showPin: true,
        bodyHtml:
          "<p>回転すると同じ並びになるため，まず <strong>大1</strong> を12時の席に固定して基準にします。</p>"
      },
      {
        title: "もう1人の大人（大2）の位置は「1通り」に決まる",
        guide: "「180° 回転で確認」ボタンを押すと，×2! をしない理由が一発でわかります！",
        highlightMode: "opposite",
        showPin: true,
        bodyHtml:
          "<p>大1が12時の席に決まると，向かい合う <strong>大2</strong> の席は6時の席の <strong><span class=\"math-num\">1</span>通り</strong> だけに決まります。</p>" +
          '<div class="warn-callout">' +
          "<strong>【最重要ポイント】なぜ「× 2!」をしないの？</strong><br>" +
          "「大1が上・大2が下」の円卓を <strong>180°回転</strong> すると，「大2が上・大1が下」とまったく同じ並びになるからです！" +
          '<div><button id="btnCircRotate180Step" class="trap-demo-btn" type="button">180°回転して確かめる</button></div>' +
          "</div>"
      },
      {
        title: "残りの" + c + "席に子ども" + c + "人を並べる（" + c + "! 通り）",
        guide: "大1・大2が固定されたので，残りの" + c + "席はすべて区別できる席になります。",
        highlightMode: "opposite",
        showPin: true,
        bodyHtml:
          "<p>大1と大2の位置が決まって回転の基準ができたため，残りの子ども" +
          c +
          '人は普通の1列と同じように <span class="math-num">' +
          c +
          "! = " +
          sol.factors[1].value +
          "</span> 通りに並べられます。</p>"
      },
      {
        title: "答えを求める",
        guide: "向かい合う配置（1通り）× 子どもの並び方（" + c + "! 通り）を計算します。",
        highlightMode: "opposite",
        showPin: true,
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
      solveCircProblem: solveCircProblem,
      checkCircularArrangement: checkCircularArrangement,
      buildCircSteps: buildCircSteps
    };
    return;
  }

  // =========================================================================
  // ブラウザ UI コントローラー
  // =========================================================================
  const cState = {
    subId: "c1",
    c: 8,
    solution: null,
    steps: [],
    currentStep: 0,
    seats: [], // length c + 2, clockwise from seat 0 (12 o'clock)
    rotationSteps: 0, // integer steps of 360/N degrees
    labSelectedIdx: null,
    rot180Note: false
  };

  function makeOkSeats(subId, c) {
    const total = c + 2;
    const arr = new Array(total);
    if (subId === "c1") {
      arr[0] = { id: "A1", type: "A", num: 1 };
      arr[1] = { id: "A2", type: "A", num: 2 };
      for (let i = 0; i < c; i++) {
        arr[2 + i] = { id: "C" + (i + 1), type: "C", num: i + 1 };
      }
      return arr;
    }
    // c2: 大1を0番、大2を真向かい（floor(total/2)）に配置
    const opp = Math.floor(total / 2);
    let childNum = 1;
    for (let i = 0; i < total; i++) {
      if (i === 0) arr[i] = { id: "A1", type: "A", num: 1 };
      else if (i === opp) arr[i] = { id: "A2", type: "A", num: 2 };
      else arr[i] = { id: "C" + childNum, type: "C", num: childNum++ };
    }
    return arr;
  }

  function makeNgSeats(subId, c) {
    const total = c + 2;
    const arr = new Array(total);
    if (subId === "c1") {
      // 大人2人が離れている例
      arr[0] = { id: "A1", type: "A", num: 1 };
      arr[1] = { id: "C1", type: "C", num: 1 };
      arr[2] = { id: "A2", type: "A", num: 2 };
      for (let i = 1; i < c; i++) {
        arr[2 + i] = { id: "C" + (i + 1), type: "C", num: i + 1 };
      }
      return arr;
    }
    // c2: 隣り合っている例（向かい合っていない）
    arr[0] = { id: "A1", type: "A", num: 1 };
    arr[1] = { id: "A2", type: "A", num: 2 };
    for (let i = 0; i < c; i++) {
      arr[2 + i] = { id: "C" + (i + 1), type: "C", num: i + 1 };
    }
    return arr;
  }

  function shuffleChildrenInSeats() {
    const children = cState.seats.filter(function (p) {
      return p.type === "C";
    });
    for (let i = children.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = children[i];
      children[i] = children[j];
      children[j] = tmp;
    }
    let ci = 0;
    cState.seats = cState.seats.map(function (p) {
      return p.type === "C" ? children[ci++] : p;
    });
  }

  function swapAdultsInSeats() {
    const idxs = [];
    for (let i = 0; i < cState.seats.length; i++) {
      if (cState.seats[i].type === "A") idxs.push(i);
    }
    if (idxs.length === 2) {
      const tmp = cState.seats[idxs[0]];
      cState.seats[idxs[0]] = cState.seats[idxs[1]];
      cState.seats[idxs[1]] = tmp;
    }
  }

  function renderCircBanner() {
    document.getElementById("circMainLead").textContent =
      "大人2人と子ども" + cState.c + "人が円形のテーブルに着席するとき，次のような並び方は何通りあるか。";
    const sub = CIRC_SUBPROBLEMS[cState.subId];
    document.getElementById("circSubText").innerHTML =
      '<span class="prob-sub-label">' +
      sub.label +
      '</span><span class="prob-sub-body">' +
      sub.title +
      "</span>";
  }

  function renderCircVisualStage() {
    const bodyEl = document.getElementById("circVisualBody");
    const actionsEl = document.getElementById("circVisualActions");
    const noteEl = document.getElementById("circRotationNote");
    const n = cState.seats.length;
    const step = cState.steps[cState.currentStep];
    const showPin = step ? step.showPin : false;
    const rotDeg = ((cState.rotationSteps * (360 / n)) % 360 + 360) % 360;

    // 操作ボタン
    let btnsHtml =
      '<button class="mini-btn" id="btnCircRotLeft" type="button">↺ 左回転</button>' +
      '<button class="mini-btn" id="btnCircRotRight" type="button">↻ 右回転</button>';
    if (cState.subId === "c1") {
      btnsHtml +=
        '<button class="mini-btn" id="btnCircSwapAdults" type="button">大人を入替 (2!)</button>';
    } else if (!cState.solution.impossible) {
      btnsHtml +=
        '<button class="mini-btn' +
        (cState.rot180Note ? " active" : "") +
        '" id="btnCircRot180" type="button">180° 回転で確認</button>';
    }
    btnsHtml += '<button class="mini-btn" id="btnCircShuffleKids" type="button">子どもを並び替え</button>';
    actionsEl.innerHTML = btnsHtml;

    // SVG 円形テーブル
    const cx = 190;
    const cy = 124;
    const tableR = 54;
    const seatR = 90;

    const adultIdxs = [];
    for (let i = 0; i < n; i++) {
      if (cState.seats[i].type === "A") adultIdxs.push(i);
    }

    const posList = [];
    for (let i = 0; i < n; i++) {
      const deg = i * (360 / n) + rotDeg - 90;
      const rad = (deg * Math.PI) / 180;
      posList.push({
        x: cx + seatR * Math.cos(rad),
        y: cy + seatR * Math.sin(rad),
        deg: deg
      });
    }

    const judge = checkCircularArrangement(cState.seats, cState.subId);
    const badSet = new Set(judge.badIndices);

    let svg =
      '<svg class="circ-table-svg" viewBox="0 0 380 248" width="380" height="248" role="img" aria-label="円形テーブルの着席図">' +
      '<circle class="circ-table-rim" cx="' +
      cx +
      '" cy="' +
      cy +
      '" r="' +
      tableR +
      '" />' +
      '<text class="circ-table-center-text" x="' +
      cx +
      '" y="' +
      (cy - 3) +
      '" text-anchor="middle">円形テーブル</text>' +
      '<text class="circ-table-sub-text" x="' +
      cx +
      '" y="' +
      (cy + 15) +
      '" text-anchor="middle">計 ' +
      n +
      "人</text>";

    // (1) 隣り合うアーク / (2) 向かい合う直径線
    if (cState.subId === "c1" && adultIdxs.length === 2 && judge.ok) {
      const p1 = posList[adultIdxs[0]];
      const p2 = posList[adultIdxs[1]];
      svg +=
        '<line class="circ-adj-link" x1="' +
        p1.x.toFixed(1) +
        '" y1="' +
        p1.y.toFixed(1) +
        '" x2="' +
        p2.x.toFixed(1) +
        '" y2="' +
        p2.y.toFixed(1) +
        '" />';
    } else if (cState.subId === "c2" && adultIdxs.length === 2 && judge.ok) {
      const p1 = posList[adultIdxs[0]];
      const p2 = posList[adultIdxs[1]];
      svg +=
        '<line class="circ-opp-link" x1="' +
        p1.x.toFixed(1) +
        '" y1="' +
        p1.y.toFixed(1) +
        '" x2="' +
        p2.x.toFixed(1) +
        '" y2="' +
        p2.y.toFixed(1) +
        '" />';
    }

    // 席ノード
    for (let i = 0; i < n; i++) {
      const person = cState.seats[i];
      const pos = posList[i];
      const isAdult = person.type === "A";
      const isBad = badSet.has(i);
      const cls =
        "circ-seat " +
        (isAdult ? "is-adult" : "is-child") +
        (isBad ? " is-bad" : "");

      svg +=
        '<g class="' +
        cls +
        '">' +
        '<circle class="circ-seat-circle" cx="' +
        pos.x.toFixed(1) +
        '" cy="' +
        pos.y.toFixed(1) +
        '" r="16.5" />' +
        '<text class="circ-seat-label" x="' +
        pos.x.toFixed(1) +
        '" y="' +
        (pos.y + 4).toFixed(1) +
        '" text-anchor="middle">' +
        (isAdult ? "大" : "子") +
        person.num +
        "</text></g>";
    }

    // 固定ピン表示
    if (showPin && adultIdxs.length > 0) {
      const pAnchor = posList[adultIdxs[0]];
      const pinX = pAnchor.x + (pAnchor.x >= cx ? 24 : -24);
      const pinY = pAnchor.y + (pAnchor.y >= cy ? 20 : -18);
      svg +=
        '<text class="circ-pin-label" x="' +
        pinX.toFixed(1) +
        '" y="' +
        pinY.toFixed(1) +
        '" text-anchor="middle">基準</text>';
    }

    svg += "</svg>";
    bodyEl.innerHTML = svg;

    // 回転メッセージ
    if (cState.rot180Note && cState.subId === "c2") {
      noteEl.className = "circ-rot-note is-highlight";
      noteEl.innerHTML =
        "180°回転すると「大1と大2」の位置が入れ替わった形と完全に一致するため，<strong>× 2! はしません</strong>。";
    } else if (rotDeg !== 0) {
      noteEl.className = "circ-rot-note";
      noteEl.innerHTML =
        '現在 <span class="math-num">' +
        Math.round(rotDeg) +
        "°</span> 回転中：回転しても「隣り合い・向かい合い」の位置関係は同じ並び方とみなします。";
    } else {
      noteEl.className = "circ-rot-note";
      noteEl.innerHTML = "円形テーブルなので，回転して重なる並び方は同じ1通りとして数えます。";
    }

    document.getElementById("btnCircRotLeft").addEventListener("click", function () {
      cState.rotationSteps -= 1;
      cState.rot180Note = false;
      renderCircVisualStage();
    });
    document.getElementById("btnCircRotRight").addEventListener("click", function () {
      cState.rotationSteps += 1;
      cState.rot180Note = false;
      renderCircVisualStage();
    });
    const swapBtn = document.getElementById("btnCircSwapAdults");
    if (swapBtn) {
      swapBtn.addEventListener("click", function () {
        swapAdultsInSeats();
        renderCircVisualStage();
        renderCircLab();
      });
    }
    const rot180Btn = document.getElementById("btnCircRot180");
    if (rot180Btn) {
      rot180Btn.addEventListener("click", function () {
        cState.rotationSteps += n / 2;
        cState.rot180Note = !cState.rot180Note;
        renderCircVisualStage();
      });
    }
    document.getElementById("btnCircShuffleKids").addEventListener("click", function () {
      shuffleChildrenInSeats();
      renderCircVisualStage();
      renderCircLab();
    });
  }

  function renderCircStepsBoard() {
    const board = document.getElementById("circStepsBoard");
    const progressLabel = document.getElementById("circStepProgressLabel");
    progressLabel.textContent =
      "ステップ " + (cState.currentStep + 1) + " / " + cState.steps.length;

    let html = "";
    for (let i = 0; i <= cState.currentStep; i++) {
      const st = cState.steps[i];
      const isActive = i === cState.currentStep;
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

    const rotBtn = document.getElementById("btnCircRotate180Step");
    if (rotBtn) {
      rotBtn.classList.toggle("active", cState.rot180Note);
      rotBtn.addEventListener("click", function () {
        cState.rotationSteps += cState.seats.length / 2;
        cState.rot180Note = true;
        renderCircVisualStage();
        renderCircStepsBoard();
      });
    }

    board.scrollTop = board.scrollHeight;
  }

  function renderCircLab() {
    const rowEl = document.getElementById("circLabRow");
    const statusEl = document.getElementById("circLabStatus");
    const judge = checkCircularArrangement(cState.seats, cState.subId);
    const badSet = new Set(judge.badIndices);

    rowEl.innerHTML = cState.seats
      .map(function (person, idx) {
        const isAdult = person.type === "A";
        const cls =
          "person-chip " +
          (isAdult ? "is-adult-chip" : "is-child-chip") +
          " is-selectable" +
          (cState.labSelectedIdx === idx ? " is-selected" : "") +
          (badSet.has(idx) ? " is-bad" : "");
        return (
          '<button type="button" class="' +
          cls +
          '" data-circ-seat-idx="' +
          idx +
          '">' +
          '<span class="circ-seat-num">席' +
          (idx + 1) +
          "</span>" +
          '<span class="person-label">' +
          (isAdult ? "大" : "子") +
          '<span class="math-num">' +
          person.num +
          "</span></span></button>"
        );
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

  function renderCircBreakdown() {
    const wrap = document.getElementById("circBreakdownBody");
    const sol = cState.solution;
    const revealed = cState.currentStep === 0 ? 1 : cState.currentStep >= 2 ? sol.factors.length : 1;

    let cardsHtml = '<div class="factor-cards">';
    for (let i = 0; i < sol.factors.length; i++) {
      const f = sol.factors[i];
      const isShown = i < revealed || cState.currentStep === cState.steps.length - 1;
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

    const isFinal = cState.currentStep === cState.steps.length - 1;
    let totalHtml = "";
    if (isFinal) {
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

  function renderCircTabs() {
    document.querySelectorAll("#circSubTabs .prob-tab[data-circ-sub]").forEach(function (btn) {
      const active = btn.getAttribute("data-circ-sub") === cState.subId;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function renderCircAll() {
    renderCircTabs();
    renderCircBanner();
    renderCircVisualStage();
    renderCircStepsBoard();
    renderCircLab();
    renderCircBreakdown();
  }

  function loadCircSubproblem(subId) {
    cState.subId = subId;
    cState.solution = solveCircProblem(subId, cState.c);
    cState.steps = buildCircSteps(subId, cState.c, cState.solution);
    cState.currentStep = 0;
    cState.seats = makeOkSeats(subId, cState.c);
    cState.rotationSteps = 0;
    cState.labSelectedIdx = null;
    cState.rot180Note = false;
    renderCircAll();
    if (global.updateSharedFooter) {
      global.updateSharedFooter();
    }
  }

  function goToCircStep(idx) {
    const clamped = Math.max(0, Math.min(cState.steps.length - 1, idx));
    cState.currentStep = clamped;
    renderCircVisualStage();
    renderCircStepsBoard();
    renderCircBreakdown();
    if (global.updateSharedFooter) {
      global.updateSharedFooter();
    }
  }

  function openCircCustomModal() {
    document.getElementById("inputCircChildren").value = cState.c;
    document.getElementById("circCustomModal").classList.add("is-open");
  }

  function closeCircCustomModal() {
    document.getElementById("circCustomModal").classList.remove("is-open");
  }

  function bindCircEvents() {
    document.querySelectorAll("#circSubTabs .prob-tab[data-circ-sub]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadCircSubproblem(btn.getAttribute("data-circ-sub"));
      });
    });

    document.getElementById("btnOpenCircCustom").addEventListener("click", openCircCustomModal);
    document.getElementById("btnCloseCircCustom").addEventListener("click", closeCircCustomModal);
    document.getElementById("btnCancelCircCustom").addEventListener("click", closeCircCustomModal);
    document.getElementById("circCustomModal").addEventListener("click", function (e) {
      if (e.target.id === "circCustomModal") closeCircCustomModal();
    });

    document.querySelectorAll(".circ-step-adj").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const input = document.getElementById("inputCircChildren");
        const delta = Number(btn.getAttribute("data-delta"));
        const min = Number(input.min);
        const max = Number(input.max);
        const cur = parseInt(input.value || "8", 10);
        input.value = Math.max(min, Math.min(max, (isNaN(cur) ? min : cur) + delta));
      });
    });

    const CIRC_PRESETS = {
      default43: 8,
      small: 4,
      odd: 3
    };
    document.querySelectorAll("[data-circ-preset]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        const cVal = CIRC_PRESETS[chip.getAttribute("data-circ-preset")];
        if (cVal !== undefined) {
          document.getElementById("inputCircChildren").value = cVal;
        }
      });
    });

    document.getElementById("btnApplyCircCustom").addEventListener("click", function () {
      const input = document.getElementById("inputCircChildren");
      const val = Math.max(2, Math.min(8, parseInt(input.value || "8", 10)));
      cState.c = isNaN(val) ? 8 : val;
      closeCircCustomModal();
      loadCircSubproblem(cState.subId);
    });

    // 席の入れ替え
    document.getElementById("circLabRow").addEventListener("click", function (e) {
      const chip = e.target.closest("[data-circ-seat-idx]");
      if (!chip) return;
      const idx = Number(chip.getAttribute("data-circ-seat-idx"));
      if (cState.labSelectedIdx === null) {
        cState.labSelectedIdx = idx;
      } else if (cState.labSelectedIdx === idx) {
        cState.labSelectedIdx = null;
      } else {
        const tmp = cState.seats[cState.labSelectedIdx];
        cState.seats[cState.labSelectedIdx] = cState.seats[idx];
        cState.seats[idx] = tmp;
        cState.labSelectedIdx = null;
      }
      renderCircVisualStage();
      renderCircLab();
    });

    document.getElementById("btnCircOk").addEventListener("click", function () {
      cState.seats = makeOkSeats(cState.subId, cState.c);
      cState.labSelectedIdx = null;
      renderCircVisualStage();
      renderCircLab();
    });
    document.getElementById("btnCircNg").addEventListener("click", function () {
      cState.seats = makeNgSeats(cState.subId, cState.c);
      cState.labSelectedIdx = null;
      renderCircVisualStage();
      renderCircLab();
    });
    document.getElementById("btnCircShift").addEventListener("click", function () {
      // 時計回りに1席分データをシフトしつつ回転角を戻す（実質同じ円順列）
      const last = cState.seats.pop();
      cState.seats.unshift(last);
      cState.labSelectedIdx = null;
      renderCircVisualStage();
      renderCircLab();
    });
  }

  global.CircApp = {
    init: function () {
      bindCircEvents();
      loadCircSubproblem("c1");
    },
    getStepInfo: function () {
      const cur = cState.currentStep;
      return {
        currentStep: cur,
        totalSteps: cState.steps.length,
        guide: (cState.steps[cur] && cState.steps[cur].guide) || ""
      };
    },
    goToStep: goToCircStep,
    refresh: renderCircAll,
    isModalOpen: function () {
      return document.getElementById("circCustomModal").classList.contains("is-open");
    },
    closeModal: closeCircCustomModal
  };
})(typeof window !== "undefined" ? window : globalThis);
