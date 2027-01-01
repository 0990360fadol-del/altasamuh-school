(function initTasamuhThemes() {
    const params = new URLSearchParams(window.location.search);
    const queryStage = params.get("stage");

    function normalizeStage(val) {
        const s = String(val || "").toLowerCase();
        if (s.includes("primary") || s.includes("ابتدائ")) return "primary";
        if (s.includes("middle") || s.includes("متوسط")) return "middle";
        if (s.includes("all") || s.includes("عام")) return "all";
        return "";
    }

    const savedStudent = JSON.parse(localStorage.getItem("studentInfo") || "{}");
    const isStudentPage = /student-/i.test(window.location.pathname);

    let activeStage =
        normalizeStage(queryStage) ||
        (isStudentPage ? normalizeStage(savedStudent.stage || localStorage.getItem("studentStage")) : "") ||
        normalizeStage(localStorage.getItem("tasamuhTheme")) ||
        "all";

    function applyTheme(stage) {
        activeStage = normalizeStage(stage) || "all";
        document.body.dataset.stage = activeStage;
        localStorage.setItem("tasamuhTheme", activeStage);
        if (isStudentPage && (activeStage === "primary" || activeStage === "middle")) {
            localStorage.setItem("studentStage", activeStage);
        }

        document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.themeChoice === activeStage);
        });

        // تلوين عناصر الجداول والبطاقات التي تحمل نص المرحلة تلقائياً
        document.querySelectorAll("tr, .item-card, .student-row").forEach((el) => {
            const txt = (el.dataset.stage || el.textContent || "").toLowerCase();
            if (txt.includes("ابتدائ") || txt.includes("primary")) {
                el.dataset.rowStage = "primary";
            } else if (txt.includes("متوسط") || txt.includes("middle")) {
                el.dataset.rowStage = "middle";
            }
        });
    }

    function injectSwitcher() {
        const header = document.querySelector("header");
        if (!header || header.querySelector(".theme-switcher-bar")) return;

        const bar = document.createElement("div");
        bar.className = "theme-switcher-bar";
        bar.innerHTML = `
            <button type="button" class="theme-pill-btn" data-theme-choice="all">🎨 عام (مزيج)</button>
            <button type="button" class="theme-pill-btn" data-theme-choice="primary">🎀 ابتدائي (بمبي × أسود)</button>
            <button type="button" class="theme-pill-btn" data-theme-choice="middle">🍋 متوسط (ليموني × أسود)</button>
        `;
        bar.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-theme-choice]");
            if (btn) applyTheme(btn.dataset.themeChoice);
        });
        header.appendChild(bar);
    }

    window.setTasamuhStageTheme = applyTheme;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            injectSwitcher();
            applyTheme(activeStage);
        });
    } else {
        injectSwitcher();
        applyTheme(activeStage);
    }
})();
