/* ==========================================================================
   AMD-Pro Interactive Application Controller
   - Curriculum Reader (6 Chapters, File Tree Inspector, Anti-Pattern Matrix)
   - Multiple-Choice Engine (Single / List View, Auto-Grading, Option Rationales)
   - Case Study & Practical Engine (Editors, Rubric Self-Scoring, Critical Gate)
   - 100-Point Certification Verdict & 4-Pillar Mastery Breakdown
   ========================================================================== */

(function () {
  "use strict";

  var STORAGE_KEY = "amd_pro_webapp_state_v1";

  var defaultState = {
    activeView: "curriculum",
    heroDismissed: false,
    examineeName: "",
    currSubTab: "chapters",
    activeChapter: 1,
    completedChapters: {},
    currAdoptChecks: {}, // { "1_0": true, ... }
    currQuickAnswers: {}, // { ch1_qc1: "B", ... }
    activeFileIndex: 0,

    mcqMode: "single", // "single" | "list"
    activeMcqIndex: 0,
    mcqAnswers: {}, // { Q1: "B", ... }
    mcqGraded: false,

    pracSubTab: "cases", // "cases" | "handson"
    caseTexts: { case1: "", case2: "" },
    caseReveal: { case1: false, case2: false },
    casePromptPreview: { case1: false, case2: false },
    caseRubricScores: {}, // { c1_r1: 0, ... }

    activeDeliverableId: "prac_agents",
    pracTexts: {}, // { prac_agents: "...", ... }
    pracRefReveal: {}, // { prac_agents: false, ... }
    pracPromptPreview: false,
    pracChecklist: {}, // { p_c1: true, ... }
    criticalDefects: {} // { crit_1: false, ... }
  };

  var state = loadState();

  function loadState() {
    var base = cloneDefault();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return base;
      var merged = Object.assign({}, base, parsed);
      // Deep-merge nested maps so partial updates never drop default keys
      [
        "completedChapters",
        "currAdoptChecks",
        "currQuickAnswers",
        "mcqAnswers",
        "caseTexts",
        "caseReveal",
        "casePromptPreview",
        "caseRubricScores",
        "pracTexts",
        "pracRefReveal",
        "pracChecklist",
        "criticalDefects"
      ].forEach(function (k) {
        merged[k] = Object.assign({}, base[k], parsed[k] || {});
      });
      return merged;
    } catch (e) {
      return base;
    }
  }

  function cloneDefault() {
    return JSON.parse(JSON.stringify(defaultState));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors in private browsing
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     Score Calculation (100 Points + Dynamic 4 Pillars + Pass/Fail Gates)
     ------------------------------------------------------------------------ */
  function formatPts(val) {
    var rounded = Math.round(val * 10) / 10;
    return rounded % 1 === 0 ? String(Math.round(rounded)) : rounded.toFixed(1);
  }

  function computeScores() {
    var exam = window.AMD_PRO.exam;
    var mcqMax = (exam.blueprint && exam.blueprint.mcqMaxPoints) || 40;
    var mcqTotalCount = exam.mcq.length || 1;
    var mcqUnitPoints = mcqMax / mcqTotalCount;

    var pillarEarned = { p1: 0, p2: 0, p3: 0, p4: 0 };
    var pillarMax = { p1: 0, p2: 0, p3: 0, p4: 0 };

    // 1. MCQ (40 pts dynamically scaled across exam.mcq.length)
    var mcqCorrectCount = 0;
    var mcqAnswered = 0;
    exam.mcq.forEach(function (q) {
      pillarMax[q.pillarId] = (pillarMax[q.pillarId] || 0) + mcqUnitPoints;
      var picked = state.mcqAnswers[q.id];
      if (picked) mcqAnswered += 1;
      if (state.mcqGraded && picked === q.correct) {
        mcqCorrectCount += 1;
        pillarEarned[q.pillarId] = (pillarEarned[q.pillarId] || 0) + mcqUnitPoints;
      }
    });
    var mcqScore = state.mcqGraded
      ? Math.round((mcqCorrectCount / mcqTotalCount) * mcqMax)
      : 0;

    // 2. Case Studies (dynamic across exam.cases, clamped to each rubric max)
    var caseScoresById = {};
    var caseTotal = 0;
    var caseMaxTotal = 0;
    exam.cases.forEach(function (c) {
      var cScore = 0;
      caseMaxTotal += Number(c.maxPoints || 0);
      c.rubric.forEach(function (r) {
        pillarMax[r.pillarId] = (pillarMax[r.pillarId] || 0) + r.max;
        var rawPt = Number(state.caseRubricScores[r.id] || 0);
        var pts = Math.min(r.max, Math.max(0, isNaN(rawPt) ? 0 : rawPt));
        cScore += pts;
        pillarEarned[r.pillarId] = (pillarEarned[r.pillarId] || 0) + pts;
      });
      caseScoresById[c.id] = cScore;
      caseTotal += cScore;
    });

    // 3. Practical Checklist (dynamic across exam.practical.checklist) + Critical Defects
    var pracScore = 0;
    var pracMaxTotal = Number(exam.practical.maxPoints || 30);
    exam.practical.checklist.forEach(function (item) {
      pillarMax[item.pillarId] = (pillarMax[item.pillarId] || 0) + item.points;
      if (state.pracChecklist[item.id]) {
        pracScore += item.points;
        pillarEarned[item.pillarId] = (pillarEarned[item.pillarId] || 0) + item.points;
      }
    });

    var triggeredCriticals = [];
    exam.practical.criticalDefects.forEach(function (cd) {
      if (state.criticalDefects[cd.id]) {
        triggeredCriticals.push(cd);
      }
    });

    var totalScore = mcqScore + caseTotal + pracScore;
    var gateTotalPass = totalScore >= exam.blueprint.passTotalThreshold;
    var gatePracPass = pracScore >= exam.blueprint.passPracticalThreshold;
    var gateCritPass = triggeredCriticals.length === 0;

    var hasAnyAttempt =
      state.mcqGraded ||
      caseTotal > 0 ||
      pracScore > 0 ||
      triggeredCriticals.length > 0;

    var overallPass = gateTotalPass && gatePracPass && gateCritPass;

    return {
      mcqMax: mcqMax,
      mcqTotalCount: mcqTotalCount,
      mcqCorrectCount: mcqCorrectCount,
      mcqScore: mcqScore,
      mcqAnswered: mcqAnswered,
      caseScoresById: caseScoresById,
      caseMaxTotal: caseMaxTotal,
      caseTotal: caseTotal,
      pracMaxTotal: pracMaxTotal,
      pracScore: pracScore,
      totalScore: totalScore,
      triggeredCriticals: triggeredCriticals,
      gateTotalPass: gateTotalPass,
      gatePracPass: gatePracPass,
      gateCritPass: gateCritPass,
      hasAnyAttempt: hasAnyAttempt,
      overallPass: overallPass,
      pillarEarned: pillarEarned,
      pillarMax: pillarMax
    };
  }

  /* ------------------------------------------------------------------------
     Header & Sticky Score Strip Updater
     ------------------------------------------------------------------------ */
  function renderHeaderStrip() {
    var s = computeScores();
    var doneChapters = Object.keys(state.completedChapters).filter(function (k) {
      return state.completedChapters[k];
    }).length;

    var tabMcqTitle = document.querySelector("#tab-mcq > span:first-child");
    if (tabMcqTitle) tabMcqTitle.textContent = "2. 選択式" + s.mcqTotalCount + "問";

    document.getElementById("nav-sub-curr").textContent = "読了 " + doneChapters + "/6回";
    document.getElementById("nav-sub-mcq").textContent =
      (state.mcqGraded ? s.mcqScore : "未採点") + " / " + s.mcqMax + "点";
    document.getElementById("nav-sub-prac").textContent =
      s.caseTotal + s.pracScore + " / " + (s.caseMaxTotal + s.pracMaxTotal) + "点";
    document.getElementById("nav-sub-total").textContent = s.totalScore + " / 100点";

    document.getElementById("strip-mcq").textContent = s.mcqScore;
    document.getElementById("strip-case").textContent = s.caseTotal;
    document.getElementById("strip-prac").textContent = s.pracScore;
    document.getElementById("strip-total").textContent = s.totalScore;

    var chip = document.getElementById("strip-verdict");
    chip.className = "verdict-chip";
    if (!s.gateCritPass) {
      chip.classList.add("fail");
      chip.textContent = "足切り不合格（重大欠陥あり）";
    } else if (!s.hasAnyAttempt) {
      chip.classList.add("pending");
      chip.textContent = "学習・受験中";
    } else if (s.overallPass) {
      chip.classList.add("pass");
      chip.textContent = "合格圏達成 (" + s.totalScore + "点)";
    } else {
      chip.classList.add("fail");
      chip.textContent = "合格基準未達 (" + s.totalScore + "/75点)";
    }
  }

  /* ------------------------------------------------------------------------
     View Switching & Onboarding Hero Sync
     ------------------------------------------------------------------------ */
  function renderHeroVisibility() {
    var hero = document.getElementById("onboarding-hero");
    var toggleBtn = document.getElementById("btn-toggle-hero");
    if (!hero) return;
    hero.classList.toggle("collapsed", !!state.heroDismissed);
    if (toggleBtn) {
      toggleBtn.textContent = state.heroDismissed ? "導入ガイドを表示" : "導入ガイドを隠す";
      toggleBtn.setAttribute("aria-expanded", state.heroDismissed ? "false" : "true");
    }
  }

  function resetExamOnly() {
    var def = cloneDefault();
    state.mcqAnswers = def.mcqAnswers;
    state.mcqGraded = false;
    state.activeMcqIndex = 0;
    state.caseTexts = def.caseTexts;
    state.caseReveal = def.caseReveal;
    state.casePromptPreview = def.casePromptPreview;
    state.caseRubricScores = def.caseRubricScores;
    state.pracTexts = def.pracTexts;
    state.pracRefReveal = def.pracRefReveal;
    state.pracPromptPreview = false;
    state.pracChecklist = def.pracChecklist;
    state.criticalDefects = def.criticalDefects;
    saveState();
    renderMcq();
    renderPracticalView();
    renderDashboard();
    renderHeaderStrip();
    window.AMD_PRO.toolkit.showToast("🔄 学習の読了進捗を保持したまま、模擬検定の回答・スコアをリセットしました");
  }

  function switchMainView(viewName, skipScroll) {
    state.activeView = viewName;
    saveState();

    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      var isTarget = btn.getAttribute("data-view") === viewName;
      btn.classList.toggle("active", isTarget);
      btn.setAttribute("aria-selected", isTarget ? "true" : "false");
      btn.setAttribute("tabindex", isTarget ? "0" : "-1");
    });
    document.querySelectorAll(".view-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "view-" + viewName);
    });

    if (viewName === "dashboard") {
      renderDashboard();
    }
    if (!skipScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  /* ------------------------------------------------------------------------
     VIEW 1: Curriculum Renderer
     ------------------------------------------------------------------------ */
  function renderCurriculum() {
    var curr = window.AMD_PRO.curriculum;

    // 1. Pillars Grid & Progress
    var doneCount = curr.chapters.filter(function (ch) {
      return !!state.completedChapters[ch.num];
    }).length;
    var pct = Math.round((doneCount / curr.chapters.length) * 100);
    document.getElementById("curriculum-progress-badge").textContent =
      "読了 " + doneCount + " / " + curr.chapters.length + " 回 (" + pct + "%)";
    document.getElementById("curriculum-progress-bar").style.width = pct + "%";

    var pillarsHtml = curr.pillars
      .map(function (p) {
        return (
          '<div class="pillar-card">' +
          '<span class="badge ' + p.badgeClass + '">出題比率 ' + escapeHtml(p.weight) + "</span>" +
          "<h3>" + escapeHtml(p.title) + "</h3>" +
          "<p>" + escapeHtml(p.summary) + "</p>" +
          "</div>"
        );
      })
      .join("");
    document.getElementById("pillars-overview-grid").innerHTML = pillarsHtml;

    // Sub-tabs state
    document.querySelectorAll("[data-curr-tab]").forEach(function (btn) {
      var t = btn.getAttribute("data-curr-tab");
      btn.classList.toggle("active", t === state.currSubTab);
    });
    document.getElementById("curr-panel-chapters").style.display =
      state.currSubTab === "chapters" ? "block" : "none";
    document.getElementById("curr-panel-explorer").style.display =
      state.currSubTab === "explorer" ? "block" : "none";
    document.getElementById("curr-panel-antipatterns").style.display =
      state.currSubTab === "antipatterns" ? "block" : "none";

    renderChapterSection();
    renderFileExplorer();
    renderAntiPatternsAndBlueprint();
  }

  function renderChapterSection() {
    var curr = window.AMD_PRO.curriculum;
    var navHtml = curr.chapters
      .map(function (ch) {
        var isDone = !!state.completedChapters[ch.num];
        var isActive = ch.num === state.activeChapter;
        var shortTitle = ch.title.replace(/^第\d+回：/, "").split("——")[0].trim();
        return (
          '<button type="button" class="chapter-nav-btn ' +
          (isActive ? "active" : "") +
          '" data-ch-num="' +
          ch.num +
          '">' +
          '<div class="chapter-nav-top">' +
          "<span>第" + ch.num + "回</span>" +
          (isDone ? '<span class="badge badge-done">読了 ✓</span>' : "<span>未読</span>") +
          "</div>" +
          '<div class="chapter-nav-title">' + escapeHtml(shortTitle) + "</div>" +
          "</button>"
        );
      })
      .join("");
    document.getElementById("chapter-nav-list").innerHTML = navHtml;

    var ch =
      curr.chapters.find(function (c) {
        return c.num === state.activeChapter;
      }) || curr.chapters[0];
    var isDone = !!state.completedChapters[ch.num];
    var badgeClass = "badge-" + ch.pillarId;

    // Deep-dive paragraphs
    var deepDiveHtml = "";
    if (ch.deepDive && ch.deepDive.length) {
      deepDiveHtml =
        '<div class="chapter-block">' +
        "<h4>📖 実践アーキテクチャ解説（なぜ破綻し、どう構造で防ぐか）</h4>" +
        '<div class="deep-dive-box">' +
        ch.deepDive
          .map(function (p) {
            return "<p>" + escapeHtml(p) + "</p>";
          })
          .join("") +
        "</div>" +
        "</div>";
    }

    // Complete copyable artifacts (or fallback codeExample)
    var artifactsHtml = "";
    if (ch.artifacts && ch.artifacts.length) {
      artifactsHtml =
        '<div class="chapter-block">' +
        "<h4>💻 実践スクリプト・制御ファイル完全実装（コピペ利用可）</h4>" +
        ch.artifacts
          .map(function (art, aIdx) {
            return (
              '<div class="artifact-card">' +
              '<div class="artifact-header">' +
              '<div class="artifact-title-group">' +
              '<span class="mono artifact-filename">' +
              escapeHtml(art.filename) +
              "</span>" +
              '<span class="artifact-badge">' +
              escapeHtml(art.badge) +
              "</span>" +
              "</div>" +
              '<button type="button" class="btn-copy-code" data-copy-artifact="' +
              ch.num +
              ":" +
              aIdx +
              '">📋 コピー</button>' +
              "</div>" +
              '<div class="artifact-desc">' +
              escapeHtml(art.description) +
              "</div>" +
              "<pre><code>" +
              escapeHtml(art.code) +
              "</code></pre>" +
              "</div>"
            );
          })
          .join("") +
        "</div>";
    } else if (ch.codeExample) {
      artifactsHtml =
        '<div class="chapter-block">' +
        "<h4>📄 ファイル設計・プロンプト／ルール断片</h4>" +
        "<pre><code>" +
        escapeHtml(ch.codeExample) +
        "</code></pre>" +
        "</div>";
    }

    // Hands-on steps
    var handsOnInner = "";
    if (ch.handsOnSteps && ch.handsOnSteps.length) {
      handsOnInner =
        '<ol class="handson-steps">' +
        ch.handsOnSteps
          .map(function (step) {
            return "<li>" + escapeHtml(step) + "</li>";
          })
          .join("") +
        "</ol>";
    } else {
      handsOnInner = escapeHtml(ch.handsOn || "");
    }

    // Practical Adoption Checklist
    var adoptionHtml = "";
    if (ch.adoptionChecklist && ch.adoptionChecklist.length) {
      state.currAdoptChecks = state.currAdoptChecks || {};
      var checkedCount = 0;
      var adoptItems = ch.adoptionChecklist
        .map(function (text, idx) {
          var key = ch.num + "_" + idx;
          var checked = !!state.currAdoptChecks[key];
          if (checked) checkedCount += 1;
          return (
            '<label class="checklist-item ' +
            (checked ? "checked" : "") +
            '">' +
            '<input type="checkbox" data-curr-adopt="' +
            key +
            '" ' +
            (checked ? "checked" : "") +
            ">" +
            "<span>" +
            escapeHtml(text) +
            "</span>" +
            "</label>"
          );
        })
        .join("");

      adoptionHtml =
        '<div class="chapter-block">' +
        '<div class="flex-between" style="margin-bottom:0.45rem;">' +
        '<h4 style="margin:0;">✅ 実務導入セルフチェックリスト</h4>' +
        '<span class="badge ' +
        (checkedCount === ch.adoptionChecklist.length ? "badge-done" : "badge-p2") +
        '">導入達成 ' +
        checkedCount +
        " / " +
        ch.adoptionChecklist.length +
        "</span>" +
        "</div>" +
        '<div class="adoption-box">' +
        adoptItems +
        "</div>" +
        "</div>";
    }

    // Quick Comprehension Mini-Quizzes (1-2 questions)
    var quickCheckHtml = "";
    if (ch.quickChecks && ch.quickChecks.length) {
      state.currQuickAnswers = state.currQuickAnswers || {};
      var qcCards = ch.quickChecks
        .map(function (qc, qIdx) {
          var picked = state.currQuickAnswers[qc.id] || "";
          var optBtns = qc.options
            .map(function (opt) {
              var cls = ["qc-opt-btn"];
              if (picked) {
                if (opt.key === qc.correct) cls.push("qc-correct");
                else if (opt.key === picked && picked !== qc.correct) cls.push("qc-wrong");
              }
              return (
                '<button type="button" class="' +
                cls.join(" ") +
                '" data-qc-id="' +
                qc.id +
                '" data-qc-opt="' +
                opt.key +
                '">' +
                "<strong>" +
                opt.key +
                ".</strong>" +
                "<span>" +
                escapeHtml(opt.text) +
                "</span>" +
                "</button>"
              );
            })
            .join("");

          var fb = "";
          if (picked) {
            var isRight = picked === qc.correct;
            fb =
              '<div class="qc-feedback">' +
              "<strong>" +
              (isRight ? "✅ 正解！" : "❌ 再確認（正解は " + qc.correct + "）") +
              "</strong> " +
              escapeHtml(qc.explanation) +
              "</div>";
          }

          return (
            '<div class="quickcheck-card">' +
            '<p class="qc-question">Q' +
            (qIdx + 1) +
            ". " +
            escapeHtml(qc.question) +
            "</p>" +
            '<div class="qc-options">' +
            optBtns +
            "</div>" +
            fb +
            "</div>"
          );
        })
        .join("");

      quickCheckHtml =
        '<div class="chapter-block">' +
        "<h4>💡 理解度クイックチェック（タップで即時判定）</h4>" +
        '<div class="quickcheck-grid">' +
        qcCards +
        "</div>" +
        "</div>";
    }

    var detailHtml =
      '<div class="chapter-detail-header">' +
      '<div class="flex-between">' +
      '<span class="badge ' + badgeClass + '">' + escapeHtml(ch.pillarLabel) + "</span>" +
      '<button type="button" id="btn-toggle-ch-done" class="btn ' +
      (isDone ? "btn-success" : "btn-secondary") +
      '" style="padding:0.35rem 0.75rem; font-size:0.8rem;">' +
      (isDone ? "✓ 読了済み（クリックで解除）" : "この回を読了にする") +
      "</button>" +
      "</div>" +
      '<h3 class="chapter-detail-title">' + escapeHtml(ch.title) + "</h3>" +
      "</div>" +
      deepDiveHtml +
      '<div class="chapter-block">' +
      "<h4>🎯 学習目標（受講後にできるようになること）</h4>" +
      '<ul class="clean-list">' +
      ch.objectives
        .map(function (o) {
          return "<li>" + escapeHtml(o) + "</li>";
        })
        .join("") +
      "</ul>" +
      "</div>" +
      '<div class="chapter-block">' +
      "<h4>🧱 扱う主要概念・アーキテクチャ原則</h4>" +
      '<div class="concept-cards">' +
      ch.concepts
        .map(function (c) {
          return (
            '<div class="concept-item"><strong>' +
            escapeHtml(c.name) +
            "</strong><p>" +
            escapeHtml(c.detail) +
            "</p></div>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      artifactsHtml +
      '<div class="chapter-block">' +
      "<h4>🛠️ 実践ハンズオン手順（手を動かして検証するステップ）</h4>" +
      '<div class="handson-box">' + handsOnInner + "</div>" +
      "</div>" +
      '<div class="chapter-block">' +
      "<h4>⚠️ よくある失敗パターン（アンチパターン）</h4>" +
      '<div class="antipattern-list">' +
      ch.antiPatterns
        .map(function (ap) {
          return (
            '<div class="antipattern-item"><strong>❌ ' +
            escapeHtml(ap.name) +
            "</strong>：" +
            escapeHtml(ap.symptom) +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      adoptionHtml +
      quickCheckHtml +
      '<div class="flex-between" style="padding-top:0.75rem; border-top:1px solid var(--border-light);">' +
      (ch.num > 1
        ? '<button type="button" class="btn btn-secondary" data-ch-jump="' +
          (ch.num - 1) +
          '">← 第' +
          (ch.num - 1) +
          "回へ</button>"
        : "<span></span>") +
      (ch.num < curr.chapters.length
        ? '<button type="button" class="btn btn-primary" data-ch-jump="' +
          (ch.num + 1) +
          '">第' +
          (ch.num + 1) +
          "回へ進む →</button>"
        : '<button type="button" class="btn btn-primary" id="btn-go-mcq-from-curr">選択式' +
          window.AMD_PRO.exam.mcq.length +
          "問に挑戦する →</button>") +
      "</div>";

    document.getElementById("chapter-detail-card").innerHTML = detailHtml;
  }

  function renderFileExplorer() {
    var files = window.AMD_PRO.curriculum.referenceFiles;
    var listHtml = files
      .map(function (f, idx) {
        return (
          '<button type="button" class="file-tree-btn ' +
          (idx === state.activeFileIndex ? "active" : "") +
          '" data-file-idx="' +
          idx +
          '">' +
          '<span class="mono" style="font-weight:700;">' + escapeHtml(f.path) + "</span>" +
          '<span class="file-layer-tag">' + escapeHtml(f.layer) + "</span>" +
          "</button>"
        );
      })
      .join("");
    document.getElementById("file-tree-list").innerHTML = listHtml;

    var f = files[state.activeFileIndex] || files[0];
    var inspectorHtml =
      '<div class="flex-between">' +
      '<h4 style="margin:0; font-size:1.05rem;" class="mono">' + escapeHtml(f.path) + "</h4>" +
      '<span class="badge badge-p2">' + escapeHtml(f.layer) + "</span>" +
      "</div>" +
      '<div class="meta-kv-grid">' +
      '<div class="meta-kv"><span>更新頻度・サイズ規律</span>' + escapeHtml(f.frequency) + "</div>" +
      '<div class="meta-kv"><span>混ぜてはいけない内容（汚染防止）</span>' + escapeHtml(f.forbidden) + "</div>" +
      "</div>" +
      '<p style="font-size:0.88rem; margin:0.5rem 0;"><strong>役割：</strong>' +
      escapeHtml(f.purpose) +
      "</p>" +
      "<pre><code>" + escapeHtml(f.snippet) + "</code></pre>";
    document.getElementById("file-inspector").innerHTML = inspectorHtml;
  }

  function renderAntiPatternsAndBlueprint() {
    var matrix = window.AMD_PRO.curriculum.antiPatternMatrix;
    document.getElementById("antipattern-tbody").innerHTML = matrix
      .map(function (row) {
        return (
          "<tr>" +
          '<td data-label="領域"><strong>' + escapeHtml(row.pillar) + "</strong></td>" +
          '<td data-label="アンチパターン">❌ ' + escapeHtml(row.bad) + "</td>" +
          '<td data-label="引き起こされる症状" style="color:var(--danger);">' + escapeHtml(row.symptom) + "</td>" +
          '<td data-label="構造的ベストプラクティス" style="color:var(--success); font-weight:600;">✓ ' +
          escapeHtml(row.good) +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    var bp = window.AMD_PRO.exam.blueprint.matrix;
    document.getElementById("blueprint-tbody").innerHTML = bp
      .map(function (r) {
        return (
          "<tr>" +
          '<td data-label="コアテーマ"><strong>' + escapeHtml(r.pillar) + "</strong></td>" +
          '<td data-label="対応回">' + escapeHtml(r.chapters) + "</td>" +
          '<td data-label="選択式 (40点)">' + escapeHtml(r.mcq) + "</td>" +
          '<td data-label="ケース記述 (30点)">' + escapeHtml(r.casePts) + "</td>" +
          '<td data-label="実技課題 (30点)">' + escapeHtml(r.pracPts) + "</td>" +
          '<td data-label="配点合計"><strong>' + escapeHtml(r.total) + "</strong></td>" +
          "</tr>"
        );
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     VIEW 2: Multiple-Choice Quiz Renderer (Dynamic N Questions -> 40 Points)
     ------------------------------------------------------------------------ */
  function renderMcq() {
    var questions = window.AMD_PRO.exam.mcq;
    var s = computeScores();
    var passMcqGoal = Math.round(s.mcqMax * 0.75);

    var mcqHeading = document.querySelector("#view-mcq .quiz-toolbar .section-title");
    if (mcqHeading) {
      mcqHeading.textContent =
        "知識・判断問題（選択式 全" + questions.length + "問 ／ " + s.mcqMax + "点満点換算）";
    }

    // Mode toggle buttons
    document.querySelectorAll("[data-mcq-mode]").forEach(function (btn) {
      var mode = btn.getAttribute("data-mcq-mode");
      if (mode === "list") btn.textContent = "全" + questions.length + "問一覧";
      btn.classList.toggle("active", mode === state.mcqMode);
    });

    // Result Banner
    var bannerEl = document.getElementById("mcq-result-banner");
    if (state.mcqGraded) {
      var correctCount = s.mcqCorrectCount;
      var accuracyPct = Math.round((correctCount / questions.length) * 100);
      var isGood = s.mcqScore >= passMcqGoal;
      bannerEl.style.display = "block";
      bannerEl.innerHTML =
        '<div class="callout-alert ' +
        (isGood ? "pass" : "fail") +
        '">' +
        "<strong>採点結果：" +
        s.mcqScore +
        " / " +
        s.mcqMax +
        " 点（正解 " +
        correctCount +
        " / " +
        questions.length +
        " 問・正答率 " +
        accuracyPct +
        "%）</strong><br>" +
        (isGood
          ? "選択式パートの合格目安（75%＝" +
            passMcqGoal +
            "点以上）をクリアしています！各選択肢の誤答理由も確認し、ケース＆実技パートへ進みましょう。"
          : "合格目安（" +
            passMcqGoal +
            "点以上）まであと " +
            (passMcqGoal - s.mcqScore) +
            " 点です。下の解説で「なぜ誤答選択肢では実務トラブルを防げないのか」を復習しましょう。") +
        "</div>";
    } else {
      bannerEl.style.display = "none";
      bannerEl.innerHTML = "";
    }

    document.getElementById("mcq-answered-count").textContent =
      "回答済み: " + s.mcqAnswered + " / " + questions.length + " 問";

    // Stepper Pills
    var stepperHtml = questions
      .map(function (q, idx) {
        var picked = state.mcqAnswers[q.id];
        var cls = ["q-step-pill"];
        if (state.mcqMode === "single" && idx === state.activeMcqIndex) cls.push("current");
        if (state.mcqGraded) {
          cls.push(picked === q.correct ? "correct" : "wrong");
        } else if (picked) {
          cls.push("answered");
        }
        var label = "Q" + q.num;
        if (state.mcqGraded) {
          label += picked === q.correct ? "○" : "×";
        } else if (picked) {
          label += "・" + picked;
        }
        return (
          '<button type="button" class="' +
          cls.join(" ") +
          '" data-q-idx="' +
          idx +
          '">' +
          label +
          "</button>"
        );
      })
      .join("");
    document.getElementById("mcq-stepper").innerHTML = stepperHtml;

    // Questions List (1 or all 10)
    var listToRender =
      state.mcqMode === "single"
        ? [questions[state.activeMcqIndex] || questions[0]]
        : questions;

    var cardsHtml = listToRender
      .map(function (q) {
        return renderSingleQuestionCard(q, questions.length);
      })
      .join("");

    document.getElementById("mcq-questions-container").innerHTML = cardsHtml;
  }

  function renderSingleQuestionCard(q, totalCount) {
    var picked = state.mcqAnswers[q.id] || "";
    var badgeClass = "badge-" + q.pillarId;
    var statusBadge = "";
    if (state.mcqGraded) {
      var ok = picked === q.correct;
      statusBadge = ok
        ? '<span class="badge badge-done">正解 ✓</span>'
        : '<span class="badge badge-danger">不正解（正解: ' + q.correct + "）</span>";
    }

    var choicesHtml = q.choices
      .map(function (c) {
        var isPicked = picked === c.key;
        var cls = ["choice-label"];
        if (state.mcqGraded) {
          if (c.key === q.correct) cls.push("graded-correct");
          else if (isPicked && c.key !== q.correct) cls.push("graded-wrong-picked");
        } else if (isPicked) {
          cls.push("selected");
        }

        return (
          '<label class="' +
          cls.join(" ") +
          '">' +
          '<input type="radio" name="mcq_' +
          q.id +
          '" value="' +
          c.key +
          '" data-qid="' +
          q.id +
          '" ' +
          (isPicked ? "checked" : "") +
          ">" +
          '<span class="choice-key">' +
          c.key +
          ".</span>" +
          "<span>" +
          escapeHtml(c.text) +
          "</span>" +
          "</label>"
        );
      })
      .join("");

    var expHtml = "";
    if (state.mcqGraded) {
      var optRows = ["A", "B", "C", "D"]
        .map(function (k) {
          var isCorr = k === q.correct;
          return (
            '<div class="exp-option-row ' +
            (isCorr ? "is-correct-opt" : "") +
            '">' +
            "<strong>" +
            k +
            "：</strong>" +
            escapeHtml(q.optionNotes[k]) +
            "</div>"
          );
        })
        .join("");

      expHtml =
        '<div class="explanation-panel">' +
        "<div><strong>【正解：" +
        q.correct +
        "】解説：</strong>" +
        escapeHtml(q.explanation) +
        "</div>" +
        '<div class="exp-why-wrong">' +
        '<div style="font-weight:700; margin-bottom:0.4rem;">各選択肢の正誤・不適切理由：</div>' +
        optRows +
        "</div>" +
        "</div>";
    }

    var singleNavHtml = "";
    if (state.mcqMode === "single") {
      var prevIdx = q.num - 2;
      var nextIdx = q.num;
      singleNavHtml =
        '<div class="flex-between" style="margin-top:1rem; padding-top:0.75rem; border-top:1px solid var(--border-light);">' +
        (prevIdx >= 0
          ? '<button type="button" class="btn btn-secondary" data-q-idx="' +
            prevIdx +
            '">← 前の問題 (Q' +
            (prevIdx + 1) +
            ")</button>"
          : "<span></span>") +
        (nextIdx < totalCount
          ? '<button type="button" class="btn btn-primary" data-q-idx="' +
            nextIdx +
            '">次の問題 (Q' +
            (nextIdx + 1) +
            ") →</button>"
          : '<button type="button" class="btn btn-success" id="btn-grade-mcq-bottom">全' +
            totalCount +
            "問を採点する ✓</button>") +
        "</div>";
    }

    return (
      '<article class="question-card" id="card-' +
      q.id +
      '">' +
      '<div class="q-meta">' +
      '<span class="badge ' +
      badgeClass +
      '">' +
      escapeHtml(q.pillarLabel) +
      "</span>" +
      '<div style="display:flex; gap:0.4rem; align-items:center;">' +
      statusBadge +
      '<span style="font-size:0.78rem; color:var(--text-muted); font-weight:700;">均等配点（全' +
      totalCount +
      "問＝40点）</span>" +
      "</div>" +
      "</div>" +
      '<h3 class="q-title">問' +
      q.num +
      "：" +
      escapeHtml(q.title) +
      "</h3>" +
      '<div class="q-scenario">' +
      escapeHtml(q.scenario) +
      "</div>" +
      '<div class="choices-list">' +
      choicesHtml +
      "</div>" +
      expHtml +
      singleNavHtml +
      "</article>"
    );
  }

  /* ------------------------------------------------------------------------
     VIEW 3: Case Studies (30 pts) & Practical Assessment (30 pts)
     ------------------------------------------------------------------------ */
  function renderPracticalView() {
    document.querySelectorAll("[data-prac-tab]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-prac-tab") === state.pracSubTab);
    });
    document.getElementById("prac-panel-cases").style.display =
      state.pracSubTab === "cases" ? "block" : "none";
    document.getElementById("prac-panel-handson").style.display =
      state.pracSubTab === "handson" ? "block" : "none";

    renderCasesSection();
    renderHandsOnSection();
  }

  function renderCasesSection() {
    var cases = window.AMD_PRO.exam.cases;
    var s = computeScores();
    var perCaseNote =
      cases.length > 0 &&
      cases.every(function (c) {
        return c.maxPoints === cases[0].maxPoints;
      })
        ? "各" + cases[0].maxPoints + "点 ＝ "
        : "";

    var html =
      '<div class="card">' +
      '<div class="flex-between">' +
      "<div>" +
      '<h2 class="section-title">ケーススタディ記述式（全' +
      cases.length +
      "問 ／ " +
      perCaseNote +
      s.caseMaxTotal +
      "点満点）</h2>" +
      '<p class="section-desc">解答を記述したあと、模範解答との照合または「AI採点プロンプト」で別セッションVerifierに客観採点させられます。</p>' +
      "</div>" +
      '<div class="btn-group-wrap">' +
      '<button type="button" class="btn btn-verifier" style="font-size:0.8rem; padding:0.42rem 0.8rem;" data-copy-case-prompt="all">🤖 ' +
      cases.length +
      "問まとめてAI採点プロンプトをコピー</button>" +
      '<span class="badge badge-p3" style="font-size:0.85rem; padding:0.3rem 0.75rem;">現在 ' +
      s.caseTotal +
      " / " +
      s.caseMaxTotal +
      " 点</span>" +
      "</div>" +
      "</div>" +
      "</div>";

    cases.forEach(function (c) {
      var userText = state.caseTexts[c.id] || "";
      var isRevealed = !!state.caseReveal[c.id];
      var showPrompt = !!(state.casePromptPreview && state.casePromptPreview[c.id]);
      var promptPreviewText = showPrompt
        ? window.AMD_PRO.toolkit.buildCaseGradingPrompt(c.id, state)
        : "";
      var caseEarned = s.caseScoresById[c.id] || 0;

      var rubricRowsHtml = c.rubric
        .map(function (r) {
          var rawPt = Number(state.caseRubricScores[r.id] || 0);
          var currentPt = Math.min(r.max, Math.max(0, isNaN(rawPt) ? 0 : rawPt));
          var btns = r.steps
            .map(function (pt) {
              return (
                '<button type="button" class="pt-btn ' +
                (currentPt === pt ? "active" : "") +
                '" data-rubric-id="' +
                r.id +
                '" data-rubric-pt="' +
                pt +
                '">' +
                pt +
                "点</button>"
              );
            })
            .join("");

          return (
            '<div class="rubric-row">' +
            '<div class="rubric-info">' +
            '<div class="rubric-title">' +
            escapeHtml(r.title) +
            "（最大 " +
            r.max +
            "点）</div>" +
            '<div class="rubric-criteria">加点基準：' +
            escapeHtml(r.criteria) +
            "</div>" +
            '<div class="rubric-penalty">' +
            escapeHtml(r.penalty) +
            "</div>" +
            "</div>" +
            '<div class="point-selector">' +
            btns +
            "</div>" +
            "</div>"
          );
        })
        .join("");

      html +=
        '<article class="card">' +
        '<div class="flex-between" style="margin-bottom:0.5rem;">' +
        '<span class="badge badge-p2">' +
        escapeHtml(c.themes) +
        "</span>" +
        '<span style="font-weight:800; font-size:0.9rem; color:var(--brand-ink);">自己採点: ' +
        caseEarned +
        " / " +
        c.maxPoints +
        " 点</span>" +
        "</div>" +
        '<h3 class="section-title" style="margin-bottom:0.65rem;">' +
        escapeHtml(c.title) +
        "</h3>" +
        '<div style="font-size:0.88rem;"><strong>【前提・プロジェクト状況】</strong>' +
        '<ul class="clean-list" style="margin-top:0.35rem;">' +
        c.situation
          .map(function (line) {
            return "<li>" + escapeHtml(line) + "</li>";
          })
          .join("") +
        "</ul></div>" +
        '<div class="case-log-box"><strong>【インシデントログ・制約条件】</strong>' +
        '<ul class="clean-list" style="margin-top:0.3rem;">' +
        c.incidentLog
          .map(function (line) {
            return "<li>" + escapeHtml(line) + "</li>";
          })
          .join("") +
        "</ul></div>" +
        '<pre style="background:#1e293b;"><code>' +
        escapeHtml(c.promptQuestion) +
        "</code></pre>" +
        '<div style="margin-top:0.85rem;">' +
        '<div class="flex-between" style="margin-bottom:0.35rem;">' +
        '<label for="ta-' +
        c.id +
        '" style="font-weight:700; font-size:0.86rem;">あなたの解答記述欄（自動保存）：</label>' +
        '<span id="charcount-' +
        c.id +
        '" style="font-size:0.76rem; color:var(--text-muted);">' +
        userText.length +
        " 文字</span>" +
        "</div>" +
        '<textarea id="ta-' +
        c.id +
        '" class="answer-textarea" data-case-input="' +
        c.id +
        '" placeholder="' +
        escapeHtml(c.placeholder) +
        '">' +
        escapeHtml(userText) +
        "</textarea>" +
        "</div>" +
        '<div class="verifier-box">' +
        '<div class="verifier-box-title">🤖 独立Verifier AI採点（Claude / ChatGPT / CLI 貼り付け用）</div>' +
        '<p class="verifier-box-desc">あなたの入力解答と本問の厳格採点ルーブリック・減点基準をセットにしたプロンプトを生成します。別セッションのAIに貼り付けて客観採点させましょう。</p>' +
        '<div class="btn-group-wrap">' +
        '<button type="button" class="btn btn-verifier" style="font-size:0.82rem; padding:0.45rem 0.85rem;" data-copy-case-prompt="' +
        c.id +
        '">📋 AI採点用プロンプトをコピー</button>' +
        '<button type="button" class="btn btn-secondary" style="font-size:0.8rem; padding:0.42rem 0.75rem;" data-toggle-case-prompt="' +
        c.id +
        '">' +
        (showPrompt ? "▲ プロンプトプレビューを閉じる" : "👁️ プロンプトを確認") +
        "</button>" +
        '<button type="button" class="btn btn-secondary" style="font-size:0.8rem; padding:0.42rem 0.75rem;" data-toggle-case-reveal="' +
        c.id +
        '">' +
        (isRevealed ? "▲ 模範解答を隠す" : "▼ 模範解答を表示して照合") +
        "</button>" +
        "</div>" +
        (showPrompt
          ? '<textarea class="prompt-preview-area" readonly aria-label="AI採点用プロンプトプレビュー">' +
            escapeHtml(promptPreviewText) +
            "</textarea>"
          : "") +
        "</div>" +
        (isRevealed
          ? '<div class="explanation-panel" style="margin-top:0.75rem;">' +
            "<strong>【模範解答】</strong>" +
            "<pre><code>" +
            escapeHtml(c.modelAnswer) +
            "</code></pre>" +
            "</div>"
          : "") +
        '<div class="rubric-box">' +
        '<div style="font-weight:800; font-size:0.92rem; margin-bottom:0.35rem;">採点ルーブリック（該当する得点をタップして自己採点）</div>' +
        rubricRowsHtml +
        "</div>" +
        "</article>";
    });

    document.getElementById("cases-container").innerHTML = html;
  }

  function renderHandsOnSection() {
    var prac = window.AMD_PRO.exam.practical;
    var s = computeScores();

    var activeDeliv =
      prac.deliverables.find(function (d) {
        return d.id === state.activeDeliverableId;
      }) || prac.deliverables[0];

    var delivTabsHtml = prac.deliverables
      .map(function (d) {
        var hasContent = (state.pracTexts[d.id] || "").trim().length > 0;
        return (
          '<button type="button" class="sub-tab-btn ' +
          (d.id === activeDeliv.id ? "active" : "") +
          '" data-deliv-tab="' +
          d.id +
          '">' +
          escapeHtml(d.label) +
          (hasContent ? " ✎" : "") +
          "</button>"
        );
      })
      .join("");

    var currentText = state.pracTexts[activeDeliv.id] || "";
    var showRef = !!state.pracRefReveal[activeDeliv.id];
    var showPracPrompt = !!state.pracPromptPreview;
    var pracPromptText = showPracPrompt
      ? window.AMD_PRO.toolkit.buildPracticalGradingPrompt(state)
      : "";

    // Group checklist items by group title
    var groups = [];
    var groupMap = {};
    prac.checklist.forEach(function (item) {
      if (!groupMap[item.group]) {
        groupMap[item.group] = [];
        groups.push({ title: item.group, items: groupMap[item.group] });
      }
      groupMap[item.group].push(item);
    });

    var checklistHtml = groups
      .map(function (g) {
        var rows = g.items
          .map(function (item) {
            var checked = !!state.pracChecklist[item.id];
            return (
              '<label class="checklist-item ' +
              (checked ? "checked" : "") +
              '">' +
              '<input type="checkbox" data-prac-check="' +
              item.id +
              '" ' +
              (checked ? "checked" : "") +
              ">" +
              "<span><strong>[+" +
              item.points +
              "点]</strong> " +
              escapeHtml(item.text) +
              "</span>" +
              "</label>"
            );
          })
          .join("");
        return (
          '<div class="checklist-group">' +
          '<h4 style="margin:0 0 0.45rem; font-size:0.9rem;">' +
          escapeHtml(g.title) +
          "</h4>" +
          rows +
          "</div>"
        );
      })
      .join("");

    var critHtml = prac.criticalDefects
      .map(function (cd) {
        var trig = !!state.criticalDefects[cd.id];
        return (
          '<label class="critical-item ' +
          (trig ? "triggered" : "") +
          '">' +
          '<input type="checkbox" data-crit-check="' +
          cd.id +
          '" ' +
          (trig ? "checked" : "") +
          ">" +
          "<div><div><strong>" +
          escapeHtml(cd.title) +
          "</strong></div><div style='font-size:0.8rem; opacity:0.9;'>" +
          escapeHtml(cd.desc) +
          "</div></div>" +
          "</label>"
        );
      })
      .join("");

    var gateStatusBanner = "";
    if (!s.gateCritPass) {
      gateStatusBanner =
        '<div class="callout-alert fail" style="margin-top:0.75rem; margin-bottom:0;">' +
        "<strong>⚠️ クリティカル欠陥に該当（一発不合格・足切り発動中）</strong><br>" +
        "合計点数が何点であっても、無制限ループ・ハーネス改ざん許容・Worktree未分離のいずれかに該当する設計は実務投入不可として不合格になります。設計を修正してチェックを外せる状態にしてください。" +
        "</div>";
    } else if (s.pracScore >= prac.passThreshold) {
      gateStatusBanner =
        '<div class="callout-alert pass" style="margin-top:0.75rem; margin-bottom:0;">' +
        "<strong>✓ 実技足切り基準クリア（" +
        s.pracScore +
        " / 30点 ≧ 基準18点、かつ重大欠陥 0件）</strong>" +
        "</div>";
    }

    var html =
      '<div class="card">' +
      '<div class="flex-between" style="margin-bottom:0.5rem;">' +
      '<span class="badge badge-p4">実技合格ライン：18点(60%)以上 かつ クリティカル欠陥0件</span>' +
      '<span style="font-weight:800; font-size:0.95rem; color:var(--brand-ink);">実技スコア: ' +
      s.pracScore +
      " / 30 点</span>" +
      "</div>" +
      '<h2 class="section-title" style="margin-bottom:0.5rem;">' +
      escapeHtml(prac.title) +
      "</h2>" +
      '<p style="font-size:0.89rem; margin:0 0 0.8rem; color:var(--text-secondary);">' +
      escapeHtml(prac.scenario) +
      "</p>" +
      '<div class="starter-kit-bar" style="margin-top:0; margin-bottom:0.95rem;">' +
      '<div class="starter-kit-info">' +
      "<strong>📦 リファレンス雛形＆実践スクリプト一式（3分導入 README.md 同梱）</strong>" +
      "<span>フルキット（全10種：導入ガイド <code>README.md</code>＋基本5種＋<code>check-scope.sh</code> / <code>parallel-worktree.sh</code> / <code>run-loop.sh</code> / <code>verifier-system.md</code>）または最小構成を選べます。</span>" +
      "</div>" +
      '<div class="btn-group-wrap">' +
      '<button type="button" class="btn btn-teal" style="font-size:0.79rem; padding:0.4rem 0.76rem;" data-action="dl-starter-full">📦 フルキット (.zip)</button>' +
      '<button type="button" class="btn btn-secondary" style="font-size:0.79rem; padding:0.4rem 0.72rem;" data-action="dl-starter-minimal">📦 最小構成 (.zip)</button>' +
      '<button type="button" class="btn btn-secondary" style="font-size:0.79rem; padding:0.4rem 0.72rem;" data-action="copy-starter-all">📋 全種コピー</button>' +
      "</div>" +
      "</div>" +
      '<div class="sub-tabs" style="margin-bottom:0.65rem;">' +
      delivTabsHtml +
      "</div>" +
      '<div style="background:var(--bg-subtle); padding:0.75rem 0.9rem; border-radius:var(--radius-md); margin-bottom:0.65rem; font-size:0.84rem;">' +
      '<div class="flex-between">' +
      "<span><strong>設計要件ヒント：</strong>" +
      escapeHtml(activeDeliv.hint) +
      "</span>" +
      '<div style="display:flex; gap:0.4rem; flex-wrap:wrap;">' +
      '<button type="button" class="btn btn-secondary" style="padding:0.3rem 0.65rem; font-size:0.78rem;" data-insert-starter="' +
      activeDeliv.id +
      '">雛形を挿入</button>' +
      '<button type="button" class="btn btn-secondary" style="padding:0.3rem 0.65rem; font-size:0.78rem;" data-toggle-prac-ref="' +
      activeDeliv.id +
      '">' +
      (showRef ? "模範設計を隠す" : "模範設計リファレンスを表示") +
      "</button>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<textarea class="answer-textarea mono-editor" data-prac-input="' +
      activeDeliv.id +
      '" placeholder="ここに ' +
      escapeHtml(activeDeliv.label) +
      ' の設計内容をMarkdownで記述してください...">' +
      escapeHtml(currentText) +
      "</textarea>" +
      (showRef
        ? '<div class="explanation-panel"><strong>【' +
          escapeHtml(activeDeliv.label) +
          " 模範設計リファレンス】</strong><pre><code>" +
          escapeHtml(activeDeliv.reference) +
          "</code></pre></div>"
        : "") +
      '<div class="verifier-box">' +
      '<div class="verifier-box-title">🤖 独立Verifier AI採点（4ファイル一括監査プロンプト生成）</div>' +
      '<p class="verifier-box-desc">第5回の「Generator-Verifier分離」を体験：作成した全4タブの設計内容・定量チェックリスト12項目・クリティカル欠陥3基準を束ねた監査プロンプトをコピーし、別セッションの Claude / ChatGPT / CLI に客観採点させられます。</p>' +
      '<div class="btn-group-wrap">' +
      '<button type="button" class="btn btn-verifier" style="font-size:0.83rem; padding:0.48rem 0.9rem;" data-action="copy-prac-prompt">📋 4ファイル一括・AI採点用プロンプトをコピー</button>' +
      '<button type="button" class="btn btn-secondary" style="font-size:0.8rem; padding:0.42rem 0.75rem;" data-action="toggle-prac-prompt">' +
      (showPracPrompt ? "▲ プロンプトプレビューを閉じる" : "👁️ プロンプトを確認") +
      "</button>" +
      "</div>" +
      (showPracPrompt
        ? '<textarea class="prompt-preview-area" readonly aria-label="実技AI採点プロンプトプレビュー">' +
          escapeHtml(pracPromptText) +
          "</textarea>"
        : "") +
      "</div>" +
      "</div>" +
      '<div class="card">' +
      '<h3 class="section-title" style="margin-bottom:0.35rem;">実技評価チェックリスト（30点満点）</h3>' +
      '<p class="section-desc" style="margin-bottom:0.9rem;">自分の設計が要件を満たしている項目にチェックを入れて採点してください。</p>' +
      checklistHtml +
      '<div class="critical-gate-box">' +
      "<h4>🚨 一発不合格（足切り）クリティカル欠陥チェック</h4>" +
      '<p style="margin:0; font-size:0.82rem; color:var(--text-secondary);">自身の設計に以下が1つでも残っている場合はチェックを入れてください（該当すると総合点に関わらず不合格となります）。</p>' +
      critHtml +
      "</div>" +
      gateStatusBanner +
      '<div style="margin-top:1rem; text-align:right;">' +
      '<button type="button" class="btn btn-primary" id="btn-go-dashboard">総合100点判定レポートを見る →</button>' +
      "</div>" +
      "</div>";

    document.getElementById("practical-container").innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     VIEW 4: 100-Point Certification Verdict & Pillar Mastery Dashboard
     ------------------------------------------------------------------------ */
  function renderDashboard() {
    var s = computeScores();
    var bp = window.AMD_PRO.exam.blueprint;

    var verdictBanner = "";
    if (!s.gateCritPass) {
      verdictBanner =
        '<div class="callout-alert fail">' +
        "<strong>【最終判定：不合格（クリティカル欠陥による実技足切り）】</strong><br>" +
        "選択・記述の得点にかかわらず、重大な安全欠陥（" +
        s.triggeredCriticals
          .map(function (c) {
            return c.title;
          })
          .join(" / ") +
        "）が検出されているため不合格です。第4回（Worktree分離）・第6回（停止条件・ハーネス保護）を復習して設計を修正してください。" +
        "</div>";
    } else if (!s.hasAnyAttempt) {
      verdictBanner =
        '<div class="callout-alert info">' +
        "<strong>【判定保留：まだ採点・自己評価が行われていません】</strong><br>" +
        "「2. 選択式" +
        s.mcqTotalCount +
        "問」での採点ボタン押下、および「3. ケース＆実技」でのルーブリック評価を行うと、ここに100点満点の合否判定と弱点分析が表示されます。" +
        "</div>";
    } else if (s.overallPass) {
      verdictBanner =
        '<div class="callout-alert pass">' +
        "<strong>🎉【最終判定：AMD-Pro 合格基準達成！】（総合 " +
        s.totalScore +
        " / 100点）</strong><br>" +
        "総合75点以上・実技18点（60%）以上・クリティカル欠陥ゼロの全3条件を達成しました。複数セッション・並列エージェント・自律ループを実務で安全に設計・統制できる水準です。" +
        "</div>";
    } else {
      var reasons = [];
      if (!s.gateTotalPass)
        reasons.push("総合得点が基準75点に " + (75 - s.totalScore) + "点 不足");
      if (!s.gatePracPass)
        reasons.push("実技得点が足切り基準18点に " + (18 - s.pracScore) + "点 不足");
      if (!state.mcqGraded)
        reasons.push("選択式" + s.mcqTotalCount + "問がまだ採点ボタン未押下");
      verdictBanner =
        '<div class="callout-alert fail">' +
        "<strong>【最終判定：合格基準未達】（" +
        reasons.join(" ／ ") +
        "）</strong><br>" +
        "下の4本柱別習熟度メーターから得点率75%未満の柱を確認し、該当するカリキュラム回を復習して再挑戦してください。" +
        "</div>";
    }

    var pillarMeta = [
      { id: "p1", name: "柱1：目的設計 (Goal & Spec Design)", review: "第1回（SPEC固定・Non-Goals・報酬ハッキング対策）" },
      { id: "p2", name: "柱2：コンテキスト共有と並列協業", review: "第2回・第4回（三層分離・ARCHITECTURE・Dead Ends・Worktree分離）" },
      { id: "p3", name: "柱3：開発計画とDAGタスク分解", review: "第3回・第4回（調査/実装分離・契約凍結・ダイヤモンドDAG・BLOCKED隔離）" },
      { id: "p4", name: "柱4：自律ループ開発とガードレール", review: "第5回・第6回（独立Verifier・同語反復モック防止・サーキットブレーカー）" }
    ];

    var weakRecommendations = [];
    var metersHtml = pillarMeta
      .map(function (pm) {
        var earned = s.pillarEarned[pm.id] || 0;
        var max = s.pillarMax[pm.id] || 1;
        var pct = Math.round((earned / max) * 100);
        if (pct < 75) {
          weakRecommendations.push(
            "<li><strong>" +
              escapeHtml(pm.name) +
              "（現在 " +
              pct +
              "%）</strong> → 推奨復習：" +
              escapeHtml(pm.review) +
              "</li>"
          );
        }
        var barColor = pct >= 75 ? "var(--success)" : pct >= 50 ? "var(--brand)" : "var(--danger)";
        return (
          '<div class="pillar-meter-row">' +
          '<div class="pillar-meter-head">' +
          "<span>" +
          escapeHtml(pm.name) +
          "</span>" +
          "<span>" +
          formatPts(earned) +
          " / " +
          formatPts(max) +
          " 点 (" +
          pct +
          "%)</span>" +
          "</div>" +
          '<div class="progress-bar-track">' +
          '<div class="progress-bar-fill" style="width:' +
          pct +
          "%; background:" +
          barColor +
          ';"></div>' +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    var todayStr = new Date().toISOString().slice(0, 10);
    var recipientName = (state.examineeName || "").trim() || "受験者（氏名未入力）";
    var certCode =
      "AMDPRO-" +
      todayStr.replace(/-/g, "") +
      "-" +
      s.totalScore +
      "P" +
      s.mcqScore +
      "C" +
      s.caseTotal +
      "H" +
      s.pracScore;

    var toolbarHtml =
      '<div class="report-toolbar no-print">' +
      '<div class="name-input-group">' +
      '<label for="examinee-name-input"><strong>認定証・レポート宛名：</strong></label>' +
      '<input type="text" id="examinee-name-input" class="name-input-inline" placeholder="氏名またはハンドルネーム" value="' +
      escapeHtml(state.examineeName || "") +
      '">' +
      "</div>" +
      '<div class="btn-group-wrap">' +
      '<button type="button" class="btn btn-primary" data-action="print-report">🖨️ 結果を印刷 / PDF保存</button>' +
      '<button type="button" class="btn btn-secondary" data-action="retake-exam-only">🔄 検定のみ再受験</button>' +
      "</div>" +
      "</div>";

    var certHtml = "";
    if (s.overallPass) {
      certHtml =
        '<div class="certificate-card" aria-label="AMD-Pro 合格認定証">' +
        '<div class="cert-kicker">Certificate of Achievement — Autonomous Multi-agent Development</div>' +
        '<h2 class="cert-title">AMD-Pro 模擬検定 合格認定証</h2>' +
        '<div class="cert-recipient">認定対象者：<span id="cert-recipient-display">' +
        escapeHtml(recipientName) +
        "</span></div>" +
        '<p style="margin:0; font-size:0.86rem; color:var(--text-secondary);">複数セッション・複数AIエージェント開発における目的設計（SPEC/3層ハーネス）、コンテキスト三層分離、ダイヤモンド型タスクDAG・Git Worktree並列協業、およびサーキットブレーカー付き自律ループ開発の実務設計基準を満たしたことを証明します。</p>' +
        '<div class="cert-meta-grid">' +
        '<div class="cert-meta-item"><span>達成スコア</span><strong>' +
        s.totalScore +
        " / 100 点（合格基準 75点）</strong></div>" +
        '<div class="cert-meta-item"><span>セクション内訳</span><strong>選択 ' +
        s.mcqScore +
        "/40・記述 " +
        s.caseTotal +
        "/30・実技 " +
        s.pracScore +
        "/30</strong></div>" +
        '<div class="cert-meta-item"><span>発行日 ／ 検証ID</span><strong class="mono">' +
        todayStr +
        " / " +
        certCode +
        "</strong></div>" +
        "</div>" +
        "</div>";
    }

    var html =
      toolbarHtml +
      certHtml +
      '<div class="score-hero">' +
      '<div class="total-score-circle">' +
      '<div style="font-size:0.8rem; color:#93c5fd; font-weight:700;">AMD-Pro 総合スコア</div>' +
      '<div class="total-score-num">' +
      s.totalScore +
      "</div>" +
      '<div class="total-score-denom">/ ' +
      bp.totalPoints +
      " 点満点</div>" +
      "</div>" +
      '<div class="gate-grid">' +
      '<div class="gate-card"><span>① 総合得点基準 (75点以上)</span><strong>' +
      s.totalScore +
      " / 100 点 " +
      (s.gateTotalPass ? "✅" : "❌") +
      "</strong><div style='font-size:0.74rem; color:#cbd5e1; margin-top:0.2rem;'>選択 " +
      s.mcqScore +
      "/40 + ケース " +
      s.caseTotal +
      "/30 + 実技 " +
      s.pracScore +
      "/30</div></div>" +
      '<div class="gate-card"><span>② 実技足切り基準 (18点以上)</span><strong>' +
      s.pracScore +
      " / 30 点 " +
      (s.gatePracPass ? "✅" : "❌") +
      "</strong><div style='font-size:0.74rem; color:#cbd5e1; margin-top:0.2rem;'>実技得点率 " +
      Math.round((s.pracScore / 30) * 100) +
      "% (基準60%)</div></div>" +
      '<div class="gate-card"><span>③ クリティカル欠陥 (0件必須)</span><strong>' +
      s.triggeredCriticals.length +
      " 件該当 " +
      (s.gateCritPass ? "✅" : "🚨失格") +
      "</strong><div style='font-size:0.74rem; color:#cbd5e1; margin-top:0.2rem;'>無限ループ・改ざん・未分離</div></div>" +
      "</div>" +
      "</div>" +
      verdictBanner +
      '<div class="card">' +
      '<h3 class="section-title" style="margin-bottom:0.8rem;">コアテーマ4本柱別 習熟度診断</h3>' +
      metersHtml +
      (weakRecommendations.length > 0
        ? '<div style="margin-top:1rem; padding:0.85rem 1rem; background:var(--bg-subtle); border-radius:var(--radius-md); font-size:0.86rem;">' +
          "<strong>📚 重点復習ガイド（得点率75%未満の領域）：</strong>" +
          '<ul class="clean-list" style="margin-top:0.4rem;">' +
          weakRecommendations.join("") +
          "</ul></div>"
        : '<div style="margin-top:1rem; padding:0.85rem 1rem; background:var(--success-soft); border-radius:var(--radius-md); font-size:0.86rem; color:#14532d;">' +
          "<strong>🌟 全4本柱すべてで75%以上の習熟度を達成しています！</strong></div>") +
      '<div class="no-print" style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-top:1rem;">' +
      '<button type="button" class="btn btn-secondary" data-jump-view="curriculum">カリキュラムを復習する</button>' +
      '<button type="button" class="btn btn-secondary" data-jump-view="mcq">選択式' +
      s.mcqTotalCount +
      "問を見直す</button>" +
      '<button type="button" class="btn btn-secondary" data-jump-view="practical">ケース＆実技を見直す</button>' +
      "</div>" +
      "</div>";

    document.getElementById("dashboard-container").innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     Event Delegation
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Top main tabs (click + WAI-ARIA Left/Right/Home/End keyboard navigation)
    var mainTabBtns = Array.prototype.slice.call(document.querySelectorAll(".tab-btn"));
    mainTabBtns.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        switchMainView(btn.getAttribute("data-view"));
      });
      btn.addEventListener("keydown", function (ev) {
        var nextIdx = -1;
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown") {
          nextIdx = (idx + 1) % mainTabBtns.length;
        } else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") {
          nextIdx = (idx - 1 + mainTabBtns.length) % mainTabBtns.length;
        } else if (ev.key === "Home") {
          nextIdx = 0;
        } else if (ev.key === "End") {
          nextIdx = mainTabBtns.length - 1;
        }
        if (nextIdx !== -1) {
          ev.preventDefault();
          mainTabBtns[nextIdx].focus();
          switchMainView(mainTabBtns[nextIdx].getAttribute("data-view"));
        }
      });
    });

    // Theme toggle (synced with mokumoku.ipfde.com 'mm-theme' key)
    var btnToggleTheme = document.getElementById("btn-toggle-theme");
    function updateThemeBtnLabel() {
      if (!btnToggleTheme) return;
      var curTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      btnToggleTheme.textContent = curTheme === "dark" ? "ライト表示" : "ダーク表示";
    }
    if (btnToggleTheme) {
      updateThemeBtnLabel();
      btnToggleTheme.addEventListener("click", function () {
        var nextTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", nextTheme);
        try {
          localStorage.setItem("mm-theme", nextTheme);
        } catch (e) {}
        updateThemeBtnLabel();
      });
    }

    // Onboarding Hero toggle & 3-step direct actions
    var btnToggleHero = document.getElementById("btn-toggle-hero");
    if (btnToggleHero) {
      btnToggleHero.addEventListener("click", function () {
        state.heroDismissed = !state.heroDismissed;
        saveState();
        renderHeroVisibility();
      });
    }
    var btnCloseHero = document.getElementById("btn-close-hero");
    if (btnCloseHero) {
      btnCloseHero.addEventListener("click", function () {
        state.heroDismissed = true;
        saveState();
        renderHeroVisibility();
      });
    }
    document.querySelectorAll("[data-hero-action]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = btn.getAttribute("data-hero-action");
        if (act === "start-learn") {
          state.currSubTab = "chapters";
          state.activeChapter = 1;
          saveState();
          renderCurriculum();
          switchMainView("curriculum", true);
          var chCard = document.getElementById("chapter-detail-card");
          if (chCard) chCard.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (act === "dl-kit") {
          window.AMD_PRO.toolkit.downloadStarterKitZip("full");
        } else if (act === "start-exam") {
          switchMainView("mcq");
        }
      });
    });

    // Retake exam only (preserve curriculum reading progress)
    var btnRetakeHeader = document.getElementById("btn-retake-exam");
    if (btnRetakeHeader) {
      btnRetakeHeader.addEventListener("click", function () {
        if (window.confirm("カリキュラムの読了状態・導入チェックは保持したまま、模擬検定（選択・ケース・実技）の回答とスコアのみリセットして再受験しますか？")) {
          resetExamOnly();
        }
      });
    }

    // Reset all data
    document.getElementById("btn-reset-all").addEventListener("click", function () {
      if (window.confirm("学習の読了状態・選択式の回答・記述内容・自己採点スコアをすべて初期状態にリセットしますか？")) {
        state = cloneDefault();
        saveState();
        renderAll();
        window.AMD_PRO.toolkit.showToast("✓ すべての学習・受験データを初期状態にリセットしました");
      }
    });

    // Delegated click handler on <main>
    document.querySelector(".app-main").addEventListener("click", function (e) {
      var target = e.target;

      // Curriculum sub-tabs
      var currTabBtn = target.closest("[data-curr-tab]");
      if (currTabBtn) {
        state.currSubTab = currTabBtn.getAttribute("data-curr-tab");
        saveState();
        renderCurriculum();
        return;
      }

      // Copy single chapter artifact code block
      var copyArtBtn = target.closest("[data-copy-artifact]");
      if (copyArtBtn) {
        var parts = copyArtBtn.getAttribute("data-copy-artifact").split(":");
        var chNum = Number(parts[0]);
        var artIdx = Number(parts[1]);
        var foundCh = window.AMD_PRO.curriculum.chapters.find(function (c) {
          return c.num === chNum;
        });
        var artObj = foundCh && foundCh.artifacts && foundCh.artifacts[artIdx];
        if (artObj) {
          window.AMD_PRO.toolkit.copyTextToClipboard(
            artObj.code,
            "✓ " + artObj.filename + " をクリップボードにコピーしました"
          );
        }
        return;
      }

      // Quick Check Mini-Quiz option click
      var qcBtn = target.closest("[data-qc-id]");
      if (qcBtn) {
        var qcId = qcBtn.getAttribute("data-qc-id");
        var qcOpt = qcBtn.getAttribute("data-qc-opt");
        state.currQuickAnswers = state.currQuickAnswers || {};
        state.currQuickAnswers[qcId] = qcOpt;
        saveState();
        renderChapterSection();
        return;
      }

      // Chapter selection
      var chBtn = target.closest("[data-ch-num]");
      if (chBtn) {
        state.activeChapter = Number(chBtn.getAttribute("data-ch-num"));
        saveState();
        renderChapterSection();
        return;
      }

      var chJump = target.closest("[data-ch-jump]");
      if (chJump) {
        state.activeChapter = Number(chJump.getAttribute("data-ch-jump"));
        saveState();
        renderChapterSection();
        document.getElementById("chapter-detail-card").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      if (target.closest("#btn-toggle-ch-done")) {
        var cur = state.activeChapter;
        state.completedChapters[cur] = !state.completedChapters[cur];
        saveState();
        renderCurriculum();
        renderHeaderStrip();
        return;
      }

      if (target.closest("#btn-go-mcq-from-curr")) {
        switchMainView("mcq");
        return;
      }

      // File explorer selection
      var fileBtn = target.closest("[data-file-idx]");
      if (fileBtn) {
        state.activeFileIndex = Number(fileBtn.getAttribute("data-file-idx"));
        saveState();
        renderFileExplorer();
        return;
      }

      // MCQ mode toggle
      var mcqModeBtn = target.closest("[data-mcq-mode]");
      if (mcqModeBtn) {
        state.mcqMode = mcqModeBtn.getAttribute("data-mcq-mode");
        saveState();
        renderMcq();
        return;
      }

      // MCQ question stepper / prev-next
      var qIdxBtn = target.closest("[data-q-idx]");
      if (qIdxBtn) {
        var idx = Number(qIdxBtn.getAttribute("data-q-idx"));
        state.activeMcqIndex = idx;
        saveState();
        if (state.mcqMode === "single") {
          renderMcq();
        } else {
          renderMcq();
          var qObj = window.AMD_PRO.exam.mcq[idx];
          var el = qObj && document.getElementById("card-" + qObj.id);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      // Grade MCQ
      if (target.closest("#btn-grade-mcq") || target.closest("#btn-grade-mcq-bottom")) {
        state.mcqGraded = true;
        saveState();
        renderMcq();
        renderHeaderStrip();
        document.getElementById("view-mcq").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      // Reset MCQ
      if (target.closest("#btn-reset-mcq")) {
        state.mcqAnswers = {};
        state.mcqGraded = false;
        state.activeMcqIndex = 0;
        saveState();
        renderMcq();
        renderHeaderStrip();
        return;
      }

      // Practical sub-tabs (Cases vs Handson)
      var pracTabBtn = target.closest("[data-prac-tab]");
      if (pracTabBtn) {
        state.pracSubTab = pracTabBtn.getAttribute("data-prac-tab");
        saveState();
        renderPracticalView();
        return;
      }

      if (target.closest("[data-action='print-report']")) {
        window.print();
        return;
      }

      if (target.closest("[data-action='retake-exam-only']")) {
        if (window.confirm("カリキュラムの読了状態は保持したまま、模擬検定の回答とスコアのみリセットして再受験しますか？")) {
          resetExamOnly();
        }
        return;
      }

      // Starter Kit ZIP Download (Full 9-file / Minimal 5-file) & Bulk Copy
      if (target.closest("[data-action='dl-starter-full']") || target.closest("[data-action='dl-starter-zip']")) {
        window.AMD_PRO.toolkit.downloadStarterKitZip("full");
        return;
      }

      if (target.closest("[data-action='dl-starter-minimal']")) {
        window.AMD_PRO.toolkit.downloadStarterKitZip("minimal");
        return;
      }

      if (target.closest("[data-action='copy-starter-all']")) {
        var bundle = window.AMD_PRO.toolkit.buildStarterKitBundleText("full");
        window.AMD_PRO.toolkit.copyTextToClipboard(
          bundle,
          "✓ フルキット全10ファイル（3分導入README＋Markdown＋スクリプト一式）をコピーしました"
        );
        return;
      }

      // Case AI Grading Prompt Copy & Preview
      var copyCaseBtn = target.closest("[data-copy-case-prompt]");
      if (copyCaseBtn) {
        var targetCaseId = copyCaseBtn.getAttribute("data-copy-case-prompt");
        var promptTxt = window.AMD_PRO.toolkit.buildCaseGradingPrompt(targetCaseId, state);
        var labelMsg =
          targetCaseId === "all"
            ? "✓ ケース2問分のAI採点用プロンプトをコピーしました（Claude / ChatGPT / CLIに貼り付けて採点できます）"
            : "✓ AI採点用プロンプトをコピーしました（別セッションのAIに貼り付けて採点できます）";
        window.AMD_PRO.toolkit.copyTextToClipboard(promptTxt, labelMsg);
        return;
      }

      var toggleCasePromptBtn = target.closest("[data-toggle-case-prompt]");
      if (toggleCasePromptBtn) {
        var pcid = toggleCasePromptBtn.getAttribute("data-toggle-case-prompt");
        state.casePromptPreview = state.casePromptPreview || {};
        state.casePromptPreview[pcid] = !state.casePromptPreview[pcid];
        saveState();
        renderCasesSection();
        return;
      }

      // Practical AI Grading Prompt Copy & Preview
      if (target.closest("[data-action='copy-prac-prompt']")) {
        var pracPrompt = window.AMD_PRO.toolkit.buildPracticalGradingPrompt(state);
        window.AMD_PRO.toolkit.copyTextToClipboard(
          pracPrompt,
          "✓ 実技4ファイル一括・AI採点プロンプトをコピーしました（別セッションVerifierに貼り付けて監査できます）"
        );
        return;
      }

      if (target.closest("[data-action='toggle-prac-prompt']")) {
        state.pracPromptPreview = !state.pracPromptPreview;
        saveState();
        renderHandsOnSection();
        return;
      }

      // Case reveal model answer
      var revealBtn = target.closest("[data-toggle-case-reveal]");
      if (revealBtn) {
        var cid = revealBtn.getAttribute("data-toggle-case-reveal");
        state.caseReveal[cid] = !state.caseReveal[cid];
        saveState();
        renderCasesSection();
        return;
      }

      // Case rubric point button
      var ptBtn = target.closest("[data-rubric-id]");
      if (ptBtn) {
        var rid = ptBtn.getAttribute("data-rubric-id");
        var pt = Number(ptBtn.getAttribute("data-rubric-pt"));
        state.caseRubricScores[rid] = pt;
        saveState();
        renderCasesSection();
        renderHeaderStrip();
        return;
      }

      // Deliverable tab switch
      var delivBtn = target.closest("[data-deliv-tab]");
      if (delivBtn) {
        state.activeDeliverableId = delivBtn.getAttribute("data-deliv-tab");
        saveState();
        renderHandsOnSection();
        return;
      }

      // Insert starter template
      var starterBtn = target.closest("[data-insert-starter]");
      if (starterBtn) {
        var did = starterBtn.getAttribute("data-insert-starter");
        var deliv = window.AMD_PRO.exam.practical.deliverables.find(function (d) {
          return d.id === did;
        });
        if (deliv) {
          var existing = (state.pracTexts[did] || "").trim();
          if (!existing || window.confirm("現在の入力内容を初期雛形で上書きしますか？")) {
            state.pracTexts[did] = deliv.starter;
            saveState();
            renderHandsOnSection();
          }
        }
        return;
      }

      // Toggle practical reference design
      var refBtn = target.closest("[data-toggle-prac-ref]");
      if (refBtn) {
        var refId = refBtn.getAttribute("data-toggle-prac-ref");
        state.pracRefReveal[refId] = !state.pracRefReveal[refId];
        saveState();
        renderHandsOnSection();
        return;
      }

      if (target.closest("#btn-go-dashboard")) {
        switchMainView("dashboard");
        return;
      }

      var jumpViewBtn = target.closest("[data-jump-view]");
      if (jumpViewBtn) {
        switchMainView(jumpViewBtn.getAttribute("data-jump-view"));
        return;
      }
    });

    // Delegated change handler (Radio & Checkboxes)
    document.querySelector(".app-main").addEventListener("change", function (e) {
      var target = e.target;

      // MCQ radio selection
      if (target.matches("input[type='radio'][data-qid]")) {
        var qid = target.getAttribute("data-qid");
        state.mcqAnswers[qid] = target.value;
        saveState();
        renderMcq();
        renderHeaderStrip();
        return;
      }

      // Curriculum Practical Adoption Checklist checkbox
      if (target.matches("input[type='checkbox'][data-curr-adopt]")) {
        var adoptKey = target.getAttribute("data-curr-adopt");
        state.currAdoptChecks = state.currAdoptChecks || {};
        state.currAdoptChecks[adoptKey] = target.checked;
        saveState();
        renderChapterSection();
        return;
      }

      // Practical checklist checkbox
      if (target.matches("input[type='checkbox'][data-prac-check]")) {
        var chkId = target.getAttribute("data-prac-check");
        state.pracChecklist[chkId] = target.checked;
        saveState();
        renderHandsOnSection();
        renderHeaderStrip();
        return;
      }

      // Critical defect checkbox
      if (target.matches("input[type='checkbox'][data-crit-check]")) {
        var critId = target.getAttribute("data-crit-check");
        state.criticalDefects[critId] = target.checked;
        saveState();
        renderHandsOnSection();
        renderHeaderStrip();
        return;
      }
    });

    // Delegated input handler (Textareas auto-save without re-rendering DOM focus loss)
    document.querySelector(".app-main").addEventListener("input", function (e) {
      var target = e.target;

      if (target.matches("#examinee-name-input")) {
        state.examineeName = target.value;
        saveState();
        var certNameEl = document.getElementById("cert-recipient-display");
        if (certNameEl) {
          certNameEl.textContent = target.value.trim() || "受験者（氏名未入力）";
        }
        return;
      }

      if (target.matches("textarea[data-case-input]")) {
        var cid = target.getAttribute("data-case-input");
        state.caseTexts[cid] = target.value;
        saveState();
        var counter = document.getElementById("charcount-" + cid);
        if (counter) counter.textContent = target.value.length + " 文字";
        return;
      }

      if (target.matches("textarea[data-prac-input]")) {
        var did = target.getAttribute("data-prac-input");
        state.pracTexts[did] = target.value;
        saveState();
        return;
      }
    });
  }

  function renderAll() {
    renderHeroVisibility();
    renderCurriculum();
    renderMcq();
    renderPracticalView();
    renderDashboard();
    renderHeaderStrip();
    switchMainView(state.activeView || "curriculum", true);
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindEvents();
    renderAll();
  });
})();
