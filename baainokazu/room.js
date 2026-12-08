(function (global) {
  "use strict";

  const ROOM_NAMES = ["A", "B", "C"];

  function nCr(n, k) {
    if (k < 0 || k > n) return 0;
    if (k === 0 || k === n) return 1;
    let r = Math.min(k, n - k);
    let num = 1;
    let den = 1;
    for (let i = 1; i <= r; i++) {
      num *= n - r + i;
      den *= i;
    }
    return Math.round(num / den);
  }

  function powerExpansion(base, exp) {
    const parts = [];
    for (let i = 0; i < exp; i++) {
      parts.push(String(base));
    }
    return parts.join(" × ");
  }

  function powerHtml(base, exp) {
    return (
      '<span class="math-num">' +
      base +
      '<sup class="pow-sup">' +
      exp +
      "</sup></span>"
    );
  }

  function roomListText(r) {
    return ROOM_NAMES.slice(0, r).join("，");
  }

  /**
   * 問題 [41]（重複順列：n人をr個の部屋に入れる）を一般の (n, r, allowEmpty) で解く
   */
  function solveRoomProblem(n, r, allowEmpty) {
    const peopleCount = Number(n);
    const roomCount = Number(r);
    const totalWays = Math.pow(roomCount, peopleCount);

    let emptyCases = 0;
    if (roomCount === 2) {
      emptyCases = peopleCount >= 1 ? 2 : 0;
    } else if (roomCount === 3) {
      emptyCases = peopleCount >= 1 ? 3 * Math.pow(2, peopleCount) - 3 : 0;
    } else {
      // 一般の r 部屋に対する包除原理
      let sum = 0;
      for (let k = 1; k < roomCount; k++) {
        const sign = k % 2 === 1 ? 1 : -1;
        sum += sign * nCr(roomCount, k) * Math.pow(roomCount - k, peopleCount);
      }
      emptyCases = sum;
    }

    const answer = allowEmpty ? totalWays : Math.max(0, totalWays - emptyCases);
    const impossible = !allowEmpty && peopleCount < roomCount;

    const growthSteps = [];
    for (let k = 1; k <= peopleCount; k++) {
      growthSteps.push({
        k: k,
        exprHtml: powerHtml(roomCount, k),
        value: Math.pow(roomCount, k)
      });
    }

    const distribution = [];
    if (roomCount === 2) {
      for (let a = peopleCount; a >= 0; a--) {
        const b = peopleCount - a;
        distribution.push({
          a: a,
          b: b,
          ways: nCr(peopleCount, a),
          isEmpty: a === 0 || b === 0
        });
      }
    }

    return {
      n: peopleCount,
      r: roomCount,
      allowEmpty: Boolean(allowEmpty),
      totalWays: totalWays,
      emptyCases: emptyCases,
      answer: answer,
      impossible: impossible,
      growthSteps: growthSteps,
      distribution: distribution,
      wrongPower: Math.pow(peopleCount, roomCount),
      expansion: powerExpansion(roomCount, peopleCount)
    };
  }

  function buildRoomSteps(n, r, allowEmpty, sol) {
    const roomsLabel = roomListText(r);

    if (allowEmpty) {
      return [
        {
          title: "「選ぶ側（人）」と「選ばれる側（部屋）」を整理する",
          guide: "1人ひとりがそれぞれ部屋を選ぶイメージを左の図で確認しましょう。",
          highlightGrowthTo: 1,
          bodyHtml:
            "<p><span class=\"math-num\">" +
            n +
            "</span>人のそれぞれが，部屋 <span class=\"math-num\">" +
            roomsLabel +
            "</span> のどれか1つに入ります。</p>" +
            "<p>「1つの部屋に何人でも入れる（1人も入らない部屋があってもよい）」ので，人ごとに別々の部屋を自由に選べます。</p>"
        },
        {
          title: "1人あたりの選び方が何通りか数える",
          guide: "1人目・2人目…と増えても，それぞれの選択肢はいつも " + r + "通り です。",
          highlightGrowthTo: Math.min(3, n),
          bodyHtml:
            "<p>1人目の入り方は <span class=\"math-num\">" +
            roomsLabel +
            "</span> の <span class=\"math-num\">" +
            r +
            "</span> 通り，2人目も同じく <span class=\"math-num\">" +
            r +
            "</span> 通りです。</p>" +
            "<p>このように <span class=\"math-num\">" +
            n +
            "</span>人全員にそれぞれ <span class=\"math-num\">" +
            r +
            "</span> 通りの選び方があります。</p>"
        },
        {
          title: "なぜ " + n + " の " + r + "乗 ではなく " + r + " の " + n + "乗 になるのか",
          guide: "「選ぶ側が底か指数か」で迷いやすいポイントです。右下の比較も確認しましょう。",
          highlightGrowthTo: n,
          bodyHtml:
            "<p>よくある迷いとして「<span class=\"math-num\">" +
            n +
            "</span> と <span class=\"math-num\">" +
            r +
            "</span>，どっちが指数？」という点があります。</p>" +
            "<div class=\"warn-callout\">" +
            "<strong>【見分け方】</strong> 1人が同時に複数の部屋へは入れませんが，1つの部屋には何人でも入れます。<br>" +
            "そのため「人1人につき <span class=\"math-num\">" +
            r +
            "</span> 通り」を <span class=\"math-num\">" +
            n +
            "</span> 回掛ける " +
            powerHtml(r, n) +
            " が正しくなります（" +
            powerHtml(n, r) +
            ' <span class="math-num">= ' +
            sol.wrongPower +
            "</span> は誤り）。" +
            "</div>"
        },
        {
          title: "積の法則で答えを求める",
          guide: r + " を " + n + "回掛けて答えを求めます。",
          highlightGrowthTo: n,
          bodyHtml:
            "<p>よって求める入れ方は，次の通りです。</p>" +
            '<div class="math-line">' +
            powerHtml(r, n) +
            ' <span class="math-num">= ' +
            sol.expansion +
            " = " +
            sol.answer +
            "</span></div>" +
            '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
            sol.answer +
            " 通り</span></div>"
        }
      ];
    }

    // allowEmpty === false（発展：空室なし）
    if (sol.impossible) {
      return [
        {
          title: "部屋数と人数を比べる",
          guide: "すべての部屋に少なくとも1人入れるには，部屋数以上の人数が必要です。",
          highlightGrowthTo: n,
          bodyHtml:
            "<p>部屋が <span class=\"math-num\">" +
            r +
            "</span> 個あるのに，人が <span class=\"math-num\">" +
            n +
            "</span> 人しかいないため，どの部屋にも1人以上入れることはできません。</p>" +
            '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">0 通り</span></div>'
        }
      ];
    }

    const emptyDetail =
      r === 2
        ? "「全員が部屋A（Bが空室）」と「全員が部屋B（Aが空室）」の <span class=\"math-num\">2</span> 通りがあります。"
        : "少なくとも1部屋が空室になるのは，「3部屋のうち2部屋だけを使う（空室1つ以上）」場合で，<span class=\"math-num\">3 × 2<sup class=\"pow-sup\">" +
          n +
          "</sup> − 3 = " +
          sol.emptyCases +
          "</span> 通りあります。";

    return [
      {
        title: "まず「空室があってもよい」全体を求める",
        guide: "「少なくとも1人は入る」問題は，全体から空室ができる場合を引くのが近道です。",
        highlightGrowthTo: n,
        bodyHtml:
          "<p>空室があってもよい場合の全体の入れ方は，基本と同様に " +
          powerHtml(r, n) +
          ' <span class="math-num">= ' +
          sol.totalWays +
          "</span> 通りです。</p>"
      },
      {
        title: "条件に合わない「空室ができる場合」を数える",
        guide: "全員が同じ部屋に偏ってしまうケースを除きます。",
        highlightGrowthTo: n,
        bodyHtml:
          "<p>" +
          emptyDetail +
          "</p>" +
          '<div><button id="btnRoomEmptyDemo" class="trap-demo-btn" type="button">空室の例を部屋図に表示する</button></div>'
      },
      {
        title: "全体から空室ができる場合を引く（余事象）",
        guide: "全体の総数から空室になる通り数を引き算します。",
        highlightGrowthTo: n,
        bodyHtml:
          "<p>どの部屋にも少なくとも1人入る入れ方は，全体から空室ができる場合を除いて求めます。</p>" +
          '<div class="math-line">' +
          powerHtml(r, n) +
          ' <span class="math-num">− ' +
          sol.emptyCases +
          " = " +
          sol.totalWays +
          " − " +
          sol.emptyCases +
          " = " +
          sol.answer +
          "</span></div>"
      },
      {
        title: "答えを確認する",
        guide: "空室なしの場合の答えが求まりました。",
        highlightGrowthTo: n,
        bodyHtml:
          "<p>したがって，求める入れ方は次の通りです。</p>" +
          '<div class="math-line">' +
          sol.totalWays +
          " − " +
          sol.emptyCases +
          " = " +
          sol.answer +
          "</div>" +
          '<div class="final-answer-block"><span class="final-answer-label">答え</span><span class="final-answer-value">' +
          sol.answer +
          " 通り</span></div>"
      }
    ];
  }

  function getMaxTreeDepth(n, r) {
    return r === 2 ? Math.min(n, 4) : Math.min(n, 3);
  }

  /**
   * 横向き樹形図のノード・枝座標データを生成する
   */
  function buildTreeLayoutData(n, r, depth) {
    const d = Math.max(1, Math.min(getMaxTreeDepth(n, r), Number(depth || 1)));
    const leafCount = Math.pow(r, d);
    let rowH = 20;
    if (r === 2) {
      rowH = d === 1 ? 46 : d === 2 ? 34 : d === 3 ? 25 : 18;
    } else {
      rowH = d === 1 ? 38 : d === 2 ? 24 : 18;
    }

    const topPad = 28;
    const botPad = 30;
    const rootX = 24;
    const colGap = r === 2 ? (d <= 2 ? 96 : d === 3 ? 82 : 68) : d <= 2 ? 90 : 76;
    const hasMore = n > d;
    const lastColX = rootX + d * colGap;
    const contX = hasMore ? lastColX + 86 : lastColX;
    const svgWidth = Math.max(440, (hasMore ? contX + 120 : lastColX + 120));
    const svgHeight = topPad + leafCount * rowH + botPad;
    const rootY = topPad + (leafCount * rowH) / 2;

    const nodes = [];
    const edges = [];
    const colCenters = [];

    for (let lvl = 1; lvl <= d; lvl++) {
      const count = Math.pow(r, lvl);
      const span = leafCount / count;
      const x = rootX + lvl * colGap;
      colCenters.push({ lvl: lvl, x: x, count: count });

      for (let idx = 0; idx < count; idx++) {
        const roomIdx = idx % r;
        const parentIdx = Math.floor(idx / r);
        const y = topPad + (idx + 0.5) * span * rowH;

        const pathArr = [];
        let tmp = idx;
        for (let k = lvl; k >= 1; k--) {
          pathArr.unshift(tmp % r);
          tmp = Math.floor(tmp / r);
        }

        const parentX = lvl === 1 ? rootX : rootX + (lvl - 1) * colGap;
        const parentSpan = leafCount / Math.pow(r, lvl - 1);
        const parentY =
          lvl === 1 ? rootY : topPad + (parentIdx + 0.5) * parentSpan * rowH;

        const pathKey = pathArr.join(",");
        const isTopEdge = idx === 0;
        const isBottomEdge = idx === count - 1;

        nodes.push({
          lvl: lvl,
          idx: idx,
          roomIdx: roomIdx,
          roomName: ROOM_NAMES[roomIdx],
          x: x,
          y: y,
          pathArr: pathArr,
          pathKey: pathKey,
          isLeaf: lvl === d,
          isTopBranch: isTopEdge,
          isBottomBranch: isBottomEdge
        });

        edges.push({
          lvl: lvl,
          x1: parentX,
          y1: parentY,
          x2: x,
          y2: y,
          roomIdx: roomIdx,
          pathArr: pathArr,
          pathKey: pathKey,
          isTopBranch: isTopEdge,
          isBottomBranch: isBottomEdge
        });
      }
    }

    return {
      n: n,
      r: r,
      depth: d,
      leafCount: leafCount,
      hasMore: hasMore,
      rootX: rootX,
      rootY: rootY,
      lastColX: lastColX,
      contX: contX,
      svgWidth: svgWidth,
      svgHeight: svgHeight,
      topPad: topPad,
      botPad: botPad,
      colCenters: colCenters,
      nodes: nodes,
      edges: edges
    };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      nCr: nCr,
      solveRoomProblem: solveRoomProblem,
      buildRoomSteps: buildRoomSteps,
      buildTreeLayoutData: buildTreeLayoutData
    };
    return;
  }

  // =========================================================================
  // ブラウザ UI コントローラー
  // =========================================================================
  const rState = {
    n: 7,
    r: 2,
    allowEmpty: true,
    solution: null,
    steps: [],
    currentStep: 0,
    assignments: [], // length n, values 0..r-1
    emptyDemoActive: false,
    rightViewMode: "tree", // "tree" | "bars"
    treeDepth: 4,
    manualTreeDepth: false
  };

  function makeDefaultAssignments(n, r) {
    const arr = [];
    for (let i = 0; i < n; i++) {
      arr.push(i % r);
    }
    return arr;
  }

  function renderRoomBanner() {
    const roomsLabel = roomListText(rState.r);
    const clause = rState.allowEmpty
      ? "ただし，1人も入らない部屋があってもよいものとする。"
      : "ただし，どの部屋にも少なくとも1人は入るものとする。";

    document.getElementById("roomMainLead").textContent =
      rState.n + "人を，" + rState.r + "つの部屋 " + roomsLabel + " に入れる方法は何通りあるか。" + clause;

    document.getElementById("roomSubText").innerHTML =
      '<span class="prob-sub-label">' +
      (rState.allowEmpty ? "基本（空室あり）" : "発展（空室なし）") +
      '</span><span class="prob-sub-body">' +
      rState.n +
      "人・" +
      rState.r +
      "部屋（" +
      roomsLabel +
      "）</span>";
  }

  function renderRoomVisualStage() {
    const roomsEl = document.getElementById("roomBoxes");
    const togglesEl = document.getElementById("roomPersonToggles");
    const codeEl = document.getElementById("roomAssignCode");
    const statusEl = document.getElementById("roomVisualStatus");

    // 部屋ごとに人を集計
    const buckets = [];
    for (let rIdx = 0; rIdx < rState.r; rIdx++) {
      buckets.push([]);
    }
    for (let i = 0; i < rState.n; i++) {
      const rm = Math.min(rState.r - 1, Math.max(0, rState.assignments[i] || 0));
      buckets[rm].push(i + 1);
    }

    const emptyRooms = [];
    let boxesHtml = "";
    for (let rIdx = 0; rIdx < rState.r; rIdx++) {
      const rName = ROOM_NAMES[rIdx];
      const members = buckets[rIdx];
      const isEmpty = members.length === 0;
      if (isEmpty) emptyRooms.push(rName);

      const warnEmpty = isEmpty && !rState.allowEmpty;
      const chipsHtml = isEmpty
        ? '<div class="room-empty-note">' + (warnEmpty ? "0人（空室 NG）" : "0人（空室 OK）") + "</div>"
        : members
            .map(function (num) {
              return (
                '<span class="room-person-chip room-' +
                rName +
                '">人<span class="math-num">' +
                num +
                "</span></span>"
              );
            })
            .join("");

      boxesHtml +=
        '<div class="room-box room-' +
        rName +
        (warnEmpty ? " is-empty-ng" : isEmpty ? " is-empty-ok" : "") +
        '">' +
        '<div class="room-box-head">' +
        '<span class="room-name">部屋 <span class="math-num">' +
        rName +
        "</span></span>" +
        '<span class="room-count-badge">' +
        members.length +
        "人</span>" +
        "</div>" +
        '<div class="room-box-body">' +
        chipsHtml +
        "</div></div>";
    }
    roomsEl.innerHTML = boxesHtml;

    // 1人ずつの切替ボタン
    let togglesHtml = "";
    const codeParts = [];
    for (let i = 0; i < rState.n; i++) {
      const rm = Math.min(rState.r - 1, Math.max(0, rState.assignments[i] || 0));
      const rName = ROOM_NAMES[rm];
      codeParts.push('<span class="code-letter room-' + rName + '">' + rName + "</span>");
      togglesHtml +=
        '<button type="button" class="person-room-btn room-' +
        rName +
        '" data-person-idx="' +
        i +
        '" title="クリックで部屋を切り替え">' +
        '<span class="prb-person">人' +
        (i + 1) +
        "</span>" +
        '<span class="prb-room math-num">' +
        rName +
        "</span></button>";
    }
    togglesEl.innerHTML = togglesHtml;
    codeEl.innerHTML =
      '<span class="code-caption">今の選び方：</span>' + codeParts.join('<span class="code-dot">・</span>');

    if (!rState.allowEmpty && emptyRooms.length > 0) {
      statusEl.className = "lab-status is-ng";
      statusEl.innerHTML =
        '<span class="lab-mark">✕ 空室あり</span><span class="lab-reason">部屋 ' +
        emptyRooms.join("，") +
        " が 0人 のため条件を満たしていません。</span>";
    } else if (rState.allowEmpty && emptyRooms.length > 0) {
      statusEl.className = "lab-status is-ok";
      statusEl.innerHTML =
        '<span class="lab-mark">◯ 条件OK（空室あり）</span><span class="lab-reason">部屋 ' +
        emptyRooms.join("，") +
        " は 0人 ですが，「1人も入らない部屋があってもよい」ので数に含めます。</span>";
    } else {
      statusEl.className = "lab-status is-ok";
      statusEl.innerHTML =
        '<span class="lab-mark">◯ 条件OK</span><span class="lab-reason">すべての部屋に1人以上入っています。</span>';
    }
  }

  function renderRoomStepsBoard() {
    const board = document.getElementById("roomStepsBoard");
    const progressLabel = document.getElementById("roomStepProgressLabel");
    progressLabel.textContent =
      "ステップ " + (rState.currentStep + 1) + " / " + rState.steps.length;

    let html = "";
    for (let i = 0; i <= rState.currentStep; i++) {
      const st = rState.steps[i];
      const isActive = i === rState.currentStep;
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

    const demoBtn = document.getElementById("btnRoomEmptyDemo");
    if (demoBtn) {
      demoBtn.classList.toggle("active", rState.emptyDemoActive);
      demoBtn.addEventListener("click", function () {
        rState.emptyDemoActive = true;
        rState.assignments = new Array(rState.n).fill(0); // 全員部屋A
        renderRoomVisualStage();
        renderRoomGrowthPanel();
        renderRoomDetailPanel();
        renderRoomStepsBoard();
      });
    }

    board.scrollTop = board.scrollHeight;
  }

  function getAutoTreeDepth(stepIdx) {
    const maxD = getMaxTreeDepth(rState.n, rState.r);
    if (stepIdx <= 0) return Math.min(maxD, 2);
    if (stepIdx === 1) return Math.min(maxD, 3);
    return maxD;
  }

  function isPrefixMatch(pathArr, assignments) {
    for (let i = 0; i < pathArr.length; i++) {
      if ((assignments[i] || 0) !== pathArr[i]) return false;
    }
    return true;
  }

  function renderRoomTreeSvg() {
    const sol = rState.solution;
    const layout = buildTreeLayoutData(rState.n, rState.r, rState.treeDepth);
    const showExclusion = !rState.allowEmpty && rState.r === 2 && (rState.currentStep >= 1 || layout.depth >= 2);
    const nodeR = layout.depth >= 4 || (rState.r === 3 && layout.depth >= 3) ? 7.5 : 10;
    const nodeFont = layout.depth >= 4 || (rState.r === 3 && layout.depth >= 3) ? 9.5 : 11;

    let svg =
      '<div class="room-tree-wrap">' +
      '<svg class="room-tree-svg" viewBox="0 0 ' +
      layout.svgWidth +
      " " +
      layout.svgHeight +
      '" width="' +
      layout.svgWidth +
      '" height="' +
      layout.svgHeight +
      '" role="img" aria-label="部屋分けの樹形図">';

    // 列見出し（人1, 人2, ...）
    for (let i = 0; i < layout.colCenters.length; i++) {
      const col = layout.colCenters[i];
      svg +=
        '<text class="tree-col-label" x="' +
        col.x +
        '" y="16" text-anchor="middle">人' +
        col.lvl +
        "</text>";
    }
    if (layout.hasMore) {
      svg +=
        '<text class="tree-col-label" x="' +
        layout.contX +
        '" y="16" text-anchor="middle">… → 人' +
        rState.n +
        "</text>";
    }

    // 枝（曲線）
    for (let i = 0; i < layout.edges.length; i++) {
      const e = layout.edges[i];
      const active = isPrefixMatch(e.pathArr, rState.assignments);
      const excluded = showExclusion && (e.isTopBranch || e.isBottomBranch);
      const midX = (e.x1 + e.x2) / 2;
      const dStr =
        "M " +
        e.x1 +
        " " +
        e.y1 +
        " C " +
        midX +
        " " +
        e.y1 +
        ", " +
        midX +
        " " +
        e.y2 +
        ", " +
        e.x2 +
        " " +
        e.y2;
      const cls =
        "tree-edge room-" +
        ROOM_NAMES[e.roomIdx] +
        (active ? " is-active-path" : "") +
        (excluded ? " is-excluded-path" : "");
      svg += '<path class="' + cls + '" d="' + dStr + '" />';
    }

    // 省略後の継続線（n > depth のとき）
    if (layout.hasMore) {
      const leaves = layout.nodes.filter(function (nd) {
        return nd.isLeaf;
      });
      const sampleIndices = [0, leaves.length - 1];
      for (let i = 0; i < leaves.length; i++) {
        if (isPrefixMatch(leaves[i].pathArr, rState.assignments) && sampleIndices.indexOf(i) === -1) {
          sampleIndices.push(i);
        }
      }
      for (let s = 0; s < sampleIndices.length; s++) {
        const lf = leaves[sampleIndices[s]];
        if (!lf) continue;
        const active = isPrefixMatch(lf.pathArr, rState.assignments);
        const excluded = showExclusion && (lf.isTopBranch || lf.isBottomBranch);
        svg +=
          '<line class="tree-cont-line' +
          (active ? " is-active-path" : "") +
          (excluded ? " is-excluded-path" : "") +
          '" x1="' +
          (lf.x + nodeR + 3) +
          '" y1="' +
          lf.y +
          '" x2="' +
          (layout.contX - 18) +
          '" y2="' +
          lf.y +
          '" />';
        svg +=
          '<text class="tree-dots-text" x="' +
          (layout.contX - 8) +
          '" y="' +
          (lf.y + 3.5) +
          '">⋯</text>';
      }

      const midY = layout.rootY;
      svg +=
        '<text class="tree-summary-pow" x="' +
        (layout.contX + 46) +
        '" y="' +
        (midY - 6) +
        '" text-anchor="middle">' +
        rState.r +
        "の" +
        rState.n +
        "乗</text>";
      svg +=
        '<text class="tree-summary-val" x="' +
        (layout.contX + 46) +
        '" y="' +
        (midY + 14) +
        '" text-anchor="middle">' +
        (rState.allowEmpty ? sol.totalWays + "通り" : sol.answer + "通り") +
        "</text>";
    }

    // 除外ラベル（発展：空室なし & 2部屋）
    if (showExclusion) {
      const topLeaf = layout.nodes.find(function (nd) {
        return nd.isLeaf && nd.isTopBranch;
      });
      const botLeaf = layout.nodes.find(function (nd) {
        return nd.isLeaf && nd.isBottomBranch;
      });
      const labelX = layout.hasMore ? layout.contX + 10 : layout.lastColX + nodeR + 8;
      if (topLeaf) {
        svg +=
          '<text class="tree-excl-label" x="' +
          labelX +
          '" y="' +
          (topLeaf.y + 3.5) +
          '">✕ 全員A(除外)</text>';
      }
      if (botLeaf) {
        svg +=
          '<text class="tree-excl-label" x="' +
          labelX +
          '" y="' +
          (botLeaf.y + 3.5) +
          '">✕ 全員B(除外)</text>';
      }
    }

    // ルートノード
    svg += '<circle class="tree-root" cx="' + layout.rootX + '" cy="' + layout.rootY + '" r="5" />';

    // 枝ノード（クリック可能）
    for (let i = 0; i < layout.nodes.length; i++) {
      const nd = layout.nodes[i];
      const active = isPrefixMatch(nd.pathArr, rState.assignments);
      const excluded = showExclusion && (nd.isTopBranch || nd.isBottomBranch);
      const gCls =
        "tree-node room-" +
        nd.roomName +
        (active ? " is-active-path" : "") +
        (excluded ? " is-excluded-path" : "");
      svg +=
        '<g class="' +
        gCls +
        '" data-tree-path="' +
        nd.pathKey +
        '" role="button" tabindex="0" aria-label="人' +
        nd.lvl +
        "を部屋" +
        nd.roomName +
        'にする">' +
        '<circle class="tree-node-circle" cx="' +
        nd.x +
        '" cy="' +
        nd.y +
        '" r="' +
        nodeR +
        '" />' +
        '<text class="tree-node-text" x="' +
        nd.x +
        '" y="' +
        (nd.y + nodeFont * 0.36) +
        '" font-size="' +
        nodeFont +
        '" text-anchor="middle">' +
        nd.roomName +
        "</text></g>";
    }

    // 下段の積の法則カウント行
    const botY = layout.svgHeight - 10;
    for (let i = 0; i < layout.colCenters.length; i++) {
      const col = layout.colCenters[i];
      svg +=
        '<text class="tree-bot-count" x="' +
        col.x +
        '" y="' +
        botY +
        '" text-anchor="middle">' +
        col.count +
        "通り</text>";
      if (i + 1 < layout.colCenters.length) {
        const nextCol = layout.colCenters[i + 1];
        svg +=
          '<text class="tree-bot-mult" x="' +
          (col.x + nextCol.x) / 2 +
          '" y="' +
          botY +
          '" text-anchor="middle">×' +
          rState.r +
          "</text>";
      }
    }
    if (layout.hasMore) {
      svg +=
        '<text class="tree-bot-mult" x="' +
        (layout.lastColX + layout.contX) / 2 +
        '" y="' +
        botY +
        '" text-anchor="middle">×' +
        rState.r +
        "…</text>";
      svg +=
        '<text class="tree-bot-count is-final" x="' +
        (layout.contX + 46) +
        '" y="' +
        botY +
        '" text-anchor="middle">計 ' +
        sol.totalWays +
        "通り</text>";
    }

    svg += "</svg></div>";
    return svg;
  }

  function renderRoomGrowthPanel() {
    const wrap = document.getElementById("roomGrowthBody");
    const depthWrap = document.getElementById("roomTreeDepthControls");
    const titleEl = document.getElementById("roomRightTopTitle");
    const toggleWrap = document.getElementById("roomRightModeToggle");
    const sol = rState.solution;
    const step = rState.steps[rState.currentStep];
    const maxD = getMaxTreeDepth(rState.n, rState.r);

    toggleWrap.querySelectorAll(".seg-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-room-view") === rState.rightViewMode);
    });

    if (rState.rightViewMode === "tree") {
      titleEl.textContent = "樹形図（枝分かれ）";
      depthWrap.classList.remove("is-hidden");
      let dHtml = "";
      for (let d = 1; d <= maxD; d++) {
        dHtml +=
          '<button type="button" class="mini-btn tree-depth-btn' +
          (rState.treeDepth === d ? " active" : "") +
          '" data-tree-depth="' +
          d +
          '">' +
          d +
          "人目</button>";
      }
      depthWrap.innerHTML = dHtml;
      wrap.innerHTML =
        renderRoomTreeSvg() +
        '<div class="tree-caption">枝の先（<span class="math-num">A・B' +
        (rState.r === 3 ? "・C" : "") +
        "</span>）をクリックすると左の部屋図に反映されます。</div>";
      return;
    }

    titleEl.textContent = "人数が増えたときの通り数の増え方";
    depthWrap.classList.add("is-hidden");
    const limitK = step ? step.highlightGrowthTo : rState.n;
    const maxVal = sol.totalWays || 1;

    let html = '<div class="growth-list">';
    for (let i = 0; i < sol.growthSteps.length; i++) {
      const g = sol.growthSteps[i];
      const active = g.k <= limitK;
      const pct = Math.max(4, Math.round((g.value / maxVal) * 100));
      html +=
        '<div class="growth-row' +
        (active ? " is-active" : "") +
        '">' +
        '<span class="growth-person">' +
        g.k +
        "人目まで</span>" +
        '<span class="growth-bar-track"><span class="growth-bar-fill" style="width:' +
        pct +
        '%"></span></span>' +
        '<span class="growth-expr">' +
        (active ? g.exprHtml + ' <span class="math-num">= ' + g.value + "通り</span>" : "？") +
        "</span></div>";
    }
    html += "</div>";
    wrap.innerHTML = html;
  }

  function renderRoomDetailPanel() {
    const wrap = document.getElementById("roomDetailBody");
    const sol = rState.solution;

    // 現在の部屋Aの人数（r === 2のとき行ハイライト用）
    let curA = 0;
    for (let i = 0; i < rState.n; i++) {
      if ((rState.assignments[i] || 0) === 0) curA++;
    }

    let distHtml = "";
    if (rState.r === 2) {
      distHtml +=
        '<div class="dist-section">' +
        '<div class="dist-head"><span>部屋A・Bの人数の内訳（行をクリックで左の図に反映）</span><span class="math-num">合計 ' +
        sol.totalWays +
        "通り</span></div>" +
        '<div class="dist-table">';
      for (let i = 0; i < sol.distribution.length; i++) {
        const row = sol.distribution[i];
        const excluded = !rState.allowEmpty && row.isEmpty;
        const isCurrent = row.a === curA;
        distHtml +=
          '<button type="button" class="dist-row' +
          (isCurrent ? " is-current" : "") +
          (excluded ? " is-excluded" : row.isEmpty ? " is-empty-row" : "") +
          '" data-dist-a="' +
          row.a +
          '">' +
          '<span class="dist-counts math-num">A: ' +
          row.a +
          "人 ／ B: " +
          row.b +
          "人</span>" +
          '<span class="dist-ways math-num">' +
          row.ways +
          "通り" +
          (row.isEmpty ? (excluded ? "（除外）" : "（空室あり）") : "") +
          "</span></button>";
      }
      distHtml += "</div></div>";
    } else {
      distHtml =
        '<div class="dist-section"><div class="dist-head"><span>3部屋（A, B, C）の分け方</span><span class="math-num">全体 ' +
        sol.totalWays +
        "通り</span></div>" +
        '<p class="dist-note">各人が A，B，C の3通りを選べるため，全体は ' +
        powerHtml(3, rState.n) +
        ' <span class="math-num">= ' +
        sol.totalWays +
        "</span> 通りです。" +
        (rState.allowEmpty
          ? ""
          : ' 空室が出る <span class="math-num">' + sol.emptyCases + "</span> 通りを除くと <span class=\"math-num\">" + sol.answer + "</span> 通りになります。") +
        "</p></div>";
    }

    const compareHtml =
      '<div class="mistake-card">' +
      '<div class="mistake-title">間違いやすい比較：' +
      powerHtml(rState.r, rState.n) +
      " と " +
      powerHtml(rState.n, rState.r) +
      "</div>" +
      '<div class="mistake-wrong math-num">誤答例：' +
      rState.n +
      "<sup>" +
      rState.r +
      "</sup> = " +
      sol.wrongPower +
      " 通り（人と部屋が逆！）</div>" +
      '<div class="mistake-reason">「1人につき ' +
      rState.r +
      " 通りの部屋」が " +
      rState.n +
      " 人分あるので，同じ " +
      rState.r +
      " を " +
      rState.n +
      " 回掛ける " +
      powerHtml(rState.r, rState.n) +
      ' <span class="math-num">= ' +
      sol.totalWays +
      "</span> が正解です。</div></div>";

    wrap.innerHTML = distHtml + compareHtml;
  }

  function renderRoomTabs() {
    document.querySelectorAll("#roomSubTabs .prob-tab[data-room-mode]").forEach(function (btn) {
      const mode = btn.getAttribute("data-room-mode");
      const active = (mode === "allow" && rState.allowEmpty) || (mode === "noempty" && !rState.allowEmpty);
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function renderRoomAll() {
    renderRoomTabs();
    renderRoomBanner();
    renderRoomVisualStage();
    renderRoomStepsBoard();
    renderRoomGrowthPanel();
    renderRoomDetailPanel();
  }

  function loadRoomProblem(allowEmpty) {
    rState.allowEmpty = Boolean(allowEmpty);
    rState.solution = solveRoomProblem(rState.n, rState.r, rState.allowEmpty);
    rState.steps = buildRoomSteps(rState.n, rState.r, rState.allowEmpty, rState.solution);
    rState.currentStep = 0;
    rState.assignments = makeDefaultAssignments(rState.n, rState.r);
    rState.emptyDemoActive = false;
    rState.manualTreeDepth = false;
    rState.treeDepth = getAutoTreeDepth(0);
    renderRoomAll();
    if (global.updateSharedFooter) {
      global.updateSharedFooter();
    }
  }

  function goToRoomStep(idx) {
    const clamped = Math.max(0, Math.min(rState.steps.length - 1, idx));
    rState.currentStep = clamped;
    if (!rState.manualTreeDepth) {
      rState.treeDepth = getAutoTreeDepth(clamped);
    }
    renderRoomStepsBoard();
    renderRoomGrowthPanel();
    if (global.updateSharedFooter) {
      global.updateSharedFooter();
    }
  }

  function openRoomCustomModal() {
    document.getElementById("inputRoomPeople").value = rState.n;
    document.getElementById("inputRoomCount").value = rState.r;
    document.getElementById("roomCustomModal").classList.add("is-open");
  }

  function closeRoomCustomModal() {
    document.getElementById("roomCustomModal").classList.remove("is-open");
  }

  function bindRoomEvents() {
    document.querySelectorAll("#roomSubTabs .prob-tab[data-room-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadRoomProblem(btn.getAttribute("data-room-mode") === "allow");
      });
    });

    document.getElementById("btnOpenRoomCustom").addEventListener("click", openRoomCustomModal);
    document.getElementById("btnCloseRoomCustom").addEventListener("click", closeRoomCustomModal);
    document.getElementById("btnCancelRoomCustom").addEventListener("click", closeRoomCustomModal);
    document.getElementById("roomCustomModal").addEventListener("click", function (e) {
      if (e.target.id === "roomCustomModal") closeRoomCustomModal();
    });

    document.querySelectorAll(".room-step-adj").forEach(function (btn) {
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

    const ROOM_PRESETS = {
      default41: { n: 7, r: 2 },
      small: { n: 4, r: 2 },
      three: { n: 5, r: 3 }
    };
    document.querySelectorAll("[data-room-preset]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        const p = ROOM_PRESETS[chip.getAttribute("data-room-preset")];
        if (!p) return;
        document.getElementById("inputRoomPeople").value = p.n;
        document.getElementById("inputRoomCount").value = p.r;
      });
    });

    document.getElementById("btnApplyRoomCustom").addEventListener("click", function () {
      const nVal = Math.max(1, Math.min(8, parseInt(document.getElementById("inputRoomPeople").value || "7", 10)));
      const rVal = Math.max(2, Math.min(3, parseInt(document.getElementById("inputRoomCount").value || "2", 10)));
      rState.n = isNaN(nVal) ? 7 : nVal;
      rState.r = isNaN(rVal) ? 2 : rVal;
      closeRoomCustomModal();
      loadRoomProblem(rState.allowEmpty);
    });

    // 1人ずつの部屋切り替え
    document.getElementById("roomPersonToggles").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-person-idx]");
      if (!btn) return;
      const idx = Number(btn.getAttribute("data-person-idx"));
      rState.assignments[idx] = ((rState.assignments[idx] || 0) + 1) % rState.r;
      rState.emptyDemoActive = false;
      renderRoomVisualStage();
      renderRoomGrowthPanel();
      renderRoomDetailPanel();
    });

    document.getElementById("btnRoomRandom").addEventListener("click", function () {
      for (let i = 0; i < rState.n; i++) {
        rState.assignments[i] = Math.floor(Math.random() * rState.r);
      }
      rState.emptyDemoActive = false;
      renderRoomVisualStage();
      renderRoomGrowthPanel();
      renderRoomDetailPanel();
    });

    document.getElementById("btnRoomAllA").addEventListener("click", function () {
      rState.assignments = new Array(rState.n).fill(0);
      rState.emptyDemoActive = true;
      renderRoomVisualStage();
      renderRoomGrowthPanel();
      renderRoomDetailPanel();
    });

    document.getElementById("btnRoomReset").addEventListener("click", function () {
      rState.assignments = makeDefaultAssignments(rState.n, rState.r);
      rState.emptyDemoActive = false;
      renderRoomVisualStage();
      renderRoomGrowthPanel();
      renderRoomDetailPanel();
    });

    document.getElementById("roomRightModeToggle").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-room-view]");
      if (!btn) return;
      rState.rightViewMode = btn.getAttribute("data-room-view");
      renderRoomGrowthPanel();
    });

    document.getElementById("roomTreeDepthControls").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-tree-depth]");
      if (!btn) return;
      rState.manualTreeDepth = true;
      rState.treeDepth = Number(btn.getAttribute("data-tree-depth"));
      renderRoomGrowthPanel();
    });

    document.getElementById("roomGrowthBody").addEventListener("click", function (e) {
      const node = e.target.closest("[data-tree-path]");
      if (!node) return;
      const pathArr = node.getAttribute("data-tree-path").split(",").map(Number);
      for (let i = 0; i < pathArr.length; i++) {
        rState.assignments[i] = pathArr[i];
      }
      rState.emptyDemoActive = false;
      renderRoomVisualStage();
      renderRoomGrowthPanel();
      renderRoomDetailPanel();
    });

    document.getElementById("roomDetailBody").addEventListener("click", function (e) {
      const row = e.target.closest("[data-dist-a]");
      if (!row) return;
      const aCount = Number(row.getAttribute("data-dist-a"));
      const next = [];
      for (let i = 0; i < rState.n; i++) {
        next.push(i < aCount ? 0 : 1);
      }
      rState.assignments = next;
      rState.emptyDemoActive = false;
      renderRoomVisualStage();
      renderRoomGrowthPanel();
      renderRoomDetailPanel();
    });
  }

  global.RoomApp = {
    init: function () {
      bindRoomEvents();
      loadRoomProblem(true);
    },
    getStepInfo: function () {
      const cur = rState.currentStep;
      return {
        currentStep: cur,
        totalSteps: rState.steps.length,
        guide: (rState.steps[cur] && rState.steps[cur].guide) || ""
      };
    },
    goToStep: goToRoomStep,
    refresh: renderRoomAll,
    isModalOpen: function () {
      return document.getElementById("roomCustomModal").classList.contains("is-open");
    },
    closeModal: closeRoomCustomModal
  };
})(typeof window !== "undefined" ? window : globalThis);
