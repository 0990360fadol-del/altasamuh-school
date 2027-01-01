(function initStageTheme() {
    const STORAGE_KEY = "tasamuhTheme";
    const VALID_THEMES = ["all", "primary", "middle"];

    function normalizeStage(val) {
        const s = String(val || "").trim().toLowerCase();
        if (s === "primary" || s.includes("ابتدائ")) return "primary";
        if (s === "middle" || s.includes("متوسط")) return "middle";
        if (s === "all" || s.includes("عام")) return "all";
        return "";
    }

    function detectInitialStage() {
        const params = new URLSearchParams(window.location.search);
        const fromQuery = normalizeStage(params.get("stage"));
        if (fromQuery) return fromQuery;

        const path = (window.location.pathname || "").toLowerCase();
        if (path.includes("student-")) {
            const studentInfo = JSON.parse(localStorage.getItem("studentInfo") || "{}");
            const fromStudent = normalizeStage(studentInfo.stage || localStorage.getItem("studentStage"));
            if (fromStudent) return fromStudent;
        }

        const fromStorage = normalizeStage(localStorage.getItem(STORAGE_KEY));
        if (fromStorage) return fromStorage;

        const fromBody = normalizeStage(document.body?.dataset?.stage);
        return fromBody || "all";
    }

    function syncSwitcherButtons(activeStage) {
        document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.themeChoice === activeStage);
        });
    }

    function applyStageTheme(nextStage, persist = true) {
        const stage = VALID_THEMES.includes(normalizeStage(nextStage))
            ? normalizeStage(nextStage)
            : "all";

        if (document.body) {
            document.body.dataset.stage = stage;
        }

        if (persist) {
            localStorage.setItem(STORAGE_KEY, stage);
            const path = (window.location.pathname || "").toLowerCase();
            if (path.includes("student-") && (stage === "primary" || stage === "middle")) {
                localStorage.setItem("studentStage", stage);
            }
        }

        syncSwitcherButtons(stage);
        window.dispatchEvent(new CustomEvent("tasamuh:stage-changed", { detail: { stage } }));
    }

    function mountSwitcherBar() {
        const header = document.querySelector("header");
        if (!header || document.getElementById("tasamuhThemeSwitcher")) return;

        const bar = document.createElement("div");
        bar.id = "tasamuhThemeSwitcher";
        bar.className = "theme-switcher-bar";
        bar.innerHTML = `
            <button type="button" class="theme-pill-btn" data-theme-choice="all">🎨 عام (مزيج)</button>
            <button type="button" class="theme-pill-btn" data-theme-choice="primary">🎀 ابتدائي (بمبي × أسود)</button>
            <button type="button" class="theme-pill-btn" data-theme-choice="middle">🍋 متوسط (ليموني × أسود)</button>
        `;

        bar.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-theme-choice]");
            if (!btn) return;
            applyStageTheme(btn.dataset.themeChoice, true);
        });

        header.appendChild(bar);
    }

    window.setTasamuhStage = function (stage) {
        applyStageTheme(stage, true);
    };

    window.getTasamuhStage = function () {
        return document.body?.dataset?.stage || "all";
    };

    function boot() {
        mountSwitcherBar();
        applyStageTheme(detectInitialStage(), false);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
