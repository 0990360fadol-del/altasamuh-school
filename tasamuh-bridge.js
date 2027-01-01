(function bootTasamuhBridge() {
    const params = new URLSearchParams(window.location.search);
    const path = (window.location.pathname || "").toLowerCase();

    function normalizeStage(val) {
        const s = String(val || "").toLowerCase();
        if (s.includes("primary") || s.includes("ابتدائ")) return "primary";
        if (s.includes("middle") || s.includes("متوسط")) return "middle";
        if (s.includes("all") || s.includes("عام")) return "all";
        return "";
    }

    const savedStudent = JSON.parse(localStorage.getItem("studentInfo") || "{}");
    const isStudentPage = path.includes("student-");
    const isTeacherPage = path.includes("teacher-");
    const isAdminPage = path.includes("admin-");

    let stage =
        normalizeStage(params.get("stage")) ||
        (isStudentPage ? normalizeStage(savedStudent.stage || localStorage.getItem("studentStage")) : "") ||
        normalizeStage(localStorage.getItem("tasamuhTheme")) ||
        "all";

    const oldStyle = document.getElementById("tasamuh-force-theme");
    if (oldStyle) oldStyle.remove();

    const styleTag = document.createElement("style");
    styleTag.id = "tasamuh-force-theme";
    styleTag.textContent = `
        body[data-stage="all"], body:not([data-stage]) {
            background:
                radial-gradient(circle at 12% 8%, rgba(236,72,153,0.18), transparent 36%),
                radial-gradient(circle at 88% 10%, rgba(163,230,53,0.22), transparent 38%),
                #f1f5f9 !important;
        }
        body[data-stage="primary"] {
            background: radial-gradient(circle at 15% 10%, rgba(236,72,153,0.32), transparent 45%), #090d16 !important;
        }
        body[data-stage="middle"] {
            background: radial-gradient(circle at 85% 10%, rgba(163,230,53,0.30), transparent 45%), #090d16 !important;
        }
        body[data-stage="primary"] header {
            background: linear-gradient(130deg, #090d16 0%, #111827 58%, #9d174d 100%) !important;
            border-bottom: 4px solid #ec4899 !important;
            color: #fff !important;
        }
        body[data-stage="middle"] header {
            background: linear-gradient(130deg, #090d16 0%, #111827 58%, #365314 100%) !important;
            border-bottom: 4px solid #a3e635 !important;
            color: #fff !important;
        }
        body[data-stage="all"] header, body:not([data-stage]) header {
            background: linear-gradient(125deg, #090d16 0%, #0d47a1 50%, #111827 100%) !important;
            border-bottom: 4px solid #a3e635 !important;
            color: #fff !important;
        }
        body[data-stage="primary"] .card, body[data-stage="primary"] .box, body[data-stage="primary"] .panel, body[data-stage="primary"] table {
            border-color: #ec4899 !important;
        }
        body[data-stage="middle"] .card, body[data-stage="middle"] .box, body[data-stage="middle"] .panel, body[data-stage="middle"] table {
            border-color: #a3e635 !important;
        }
        .tasamuh-bridge-bar {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 8px;
            margin: 10px auto 0;
        }
        .tasamuh-bridge-btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 7px 13px;
            border-radius: 10px;
            font-size: 12.5px;
            font-weight: bold;
            text-decoration: none;
            cursor: pointer;
            border: 1.5px solid #090d16;
            background: #fff;
            color: #090d16;
        }
        .tasamuh-bridge-btn.pink { background: #fdf2f8; color: #9d174d; border-color: #ec4899; }
        .tasamuh-bridge-btn.lime { background: #f7fee7; color: #365314; border-color: #a3e635; }
        .tasamuh-bridge-btn.dark { background: #090d16; color: #fff; border-color: #60a5fa; }
    `;
    document.head.appendChild(styleTag);

    function applyStage(nextStage) {
        stage = normalizeStage(nextStage) || "all";
        document.body.dataset.stage = stage;
        localStorage.setItem("tasamuhTheme", stage);
        if (isStudentPage && (stage === "primary" || stage === "middle")) {
            localStorage.setItem("studentStage", stage);
        }
    }

    function injectControls() {
        const header = document.querySelector("header");
        if (!header || document.getElementById("tasamuhBridgeBar")) return;

        const bar = document.createElement("div");
        bar.id = "tasamuhBridgeBar";
        bar.className = "tasamuh-bridge-bar";

        bar.innerHTML = `
            <button type="button" class="tasamuh-bridge-btn dark" data-stage-btn="all">🎨 عام</button>
            <button type="button" class="tasamuh-bridge-btn pink" data-stage-btn="primary">🎀 ابتدائي (بمبي × أسود)</button>
            <button type="button" class="tasamuh-bridge-btn lime" data-stage-btn="middle">🍋 متوسط (ليموني × أسود)</button>
        `;

        if (isTeacherPage && !path.includes("teacher-results")) {
            const a = document.createElement("a");
            a.href = "teacher-results.html";
            a.className = "tasamuh-bridge-btn lime";
            a.textContent = "🧮 حساب وترتيب النتائج";
            bar.appendChild(a);
        }

        if (isAdminPage) {
            if (!path.includes("admin-classes-exams")) {
                const a1 = document.createElement("a");
                a1.href = "admin-classes-exams.html";
                a1.className = "tasamuh-bridge-btn dark";
                a1.textContent = "🏫 الصفوف والاختبارات";
                bar.appendChild(a1);
            }
            if (!path.includes("admin-approvals")) {
                const a2 = document.createElement("a");
                a2.href = "admin-approvals.html";
                a2.className = "tasamuh-bridge-btn pink";
                a2.textContent = "✅ اعتماد المعلمين";
                bar.appendChild(a2);
            }
        }

        bar.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-stage-btn]");
            if (btn) applyStage(btn.dataset.stageBtn);
        });

        header.appendChild(bar);
    }

    function run() {
        injectControls();
        applyStage(stage);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", run);
    } else {
        run();
    }
})();
