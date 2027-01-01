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

    function getTimeGreeting() {
        const hour = new Date().getHours();
        if (hour >= 4 && hour < 12) return "صباح الخير والنور والبركة";
        if (hour >= 12 && hour < 17) return "طاب يومك بكل خير وسكينة";
        if (hour >= 17 && hour < 21) return "مساء الخير والمودة";
        return "ليلة هادئة ومباركة";
    }

    function getWarmSubPhrase() {
        const hour = new Date().getHours();
        if (hour >= 4 && hour < 12) return "جعل الله يومك بداية طيبة ومليئة بالإنجاز";
        if (hour >= 12 && hour < 17) return "خطواتك اليوم تصنع أثراً جميلاً في مدرسة التسامح الخاصة";
        if (hour >= 17 && hour < 21) return "شكراً لجهدك الصادق وروحك التي تنير المكان";
        return "استرح قليلاً، فالأثر الجميل يبقى والغد أرحب";
    }

    function detectSignedUserName() {
        const keys = ["teacherSession", "adminSession", "studentInfo", "parentSession", "tasamuhUser"];
        for (const key of keys) {
            try {
                const raw = localStorage.getItem(key);
                if (!raw) continue;
                const parsed = JSON.parse(raw);
                const candidate =
                    parsed?.fullName ||
                    parsed?.name ||
                    parsed?.displayName ||
                    (parsed?.email ? String(parsed.email).split("@")[0] : "");
                if (candidate && String(candidate).trim()) {
                    return String(candidate).trim();
                }
            } catch (_) {}
        }
        return "";
    }

    function mountUserGreetingBanner() {
        const header = document.querySelector("header");
        if (!header) return;

        const userName = detectSignedUserName();
        let banner = document.getElementById("tasamuhGreetingBanner");

        if (!userName) {
            if (banner) banner.remove();
            return;
        }

        if (!banner) {
            banner = document.createElement("div");
            banner.id = "tasamuhGreetingBanner";
            banner.className = "tasamuh-greeting-banner";
            const h1 = header.querySelector("h1");
            if (h1 && h1.nextSibling) {
                header.insertBefore(banner, h1.nextSibling);
            } else {
                header.appendChild(banner);
            }
        }

        banner.innerHTML = `
            <span class="greeting-main">${getTimeGreeting()}، <strong>${userName}</strong></span>
            <span class="greeting-sub">${getWarmSubPhrase()}</span>
        `;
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

    window.refreshTasamuhGreeting = function () {
        mountUserGreetingBanner();
    };

    function boot() {
        mountUserGreetingBanner();
        mountSwitcherBar();
        applyStageTheme(detectInitialStage(), false);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
