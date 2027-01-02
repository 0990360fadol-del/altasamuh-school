(function () {
    const ACTIVE_KEY = "tasamuhActiveSession";
    const ROLE_KEY_MAP = {
        admin: "adminSession",
        teacher: "teacherSession",
        parent: "parentSession",
        student: "studentInfo"
    };
    const FALLBACK_KEYS = ["tasamuhActiveSession", "adminSession", "teacherSession", "parentSession", "studentInfo", "tasamuhUser"];

    function getTimeGreeting() {
        const hour = new Date().getHours();
        if (hour >= 4 && hour < 12) return "صباح الخير";
        if (hour >= 12 && hour < 17) return "طاب يومك";
        if (hour >= 17 && hour < 21) return "مساء الخير";
        return "ليلة هادئة";
    }

    function roleLabel(role) {
        if (role === "admin") return "الإدارة";
        if (role === "teacher") return "معلم";
        if (role === "parent") return "ولي أمر";
        if (role === "student") return "طالب";
        return "مستخدم";
    }

    function normalizeAccountState(rawStatus, emailVerified) {
        const s = String(rawStatus || "").trim().toLowerCase();
        if (s === "approved" || s === "active" || s === "approved_by_principal") {
            return { key: "active", label: "نشط", className: "is-active" };
        }
        if (s === "rejected" || s === "suspended" || s === "disabled") {
            return { key: "inactive", label: "غير نشط", className: "is-inactive" };
        }
        if (emailVerified && s === "") {
            return { key: "active", label: "نشط", className: "is-active" };
        }
        return { key: "inactive", label: "غير نشط (بانتظار الاعتماد)", className: "is-inactive" };
    }

    function parseSession(raw, fallbackRole) {
        if (!raw) return null;
        try {
            const data = typeof raw === "string" ? JSON.parse(raw) : raw;
            if (!data || typeof data !== "object") return null;
            const name = data.fullName || data.name || data.displayName || (data.email ? String(data.email).split("@")[0] : "");
            if (!name && !data.email && !data.uid) return null;
            const role = data.role || fallbackRole || "student";
            return {
                uid: data.uid || "",
                email: data.email || "",
                role,
                stage: data.stage || "all",
                fullName: String(name || "مستخدم").trim(),
                status: data.status || (role === "admin" ? "active" : "pending_approval"),
                emailVerified: Boolean(data.emailVerified),
                loggedInAt: data.loggedInAt || ""
            };
        } catch (_) {
            return null;
        }
    }

    function setActiveSession(sessionData) {
        const parsed = parseSession(sessionData, sessionData?.role);
        if (!parsed) return;
        localStorage.setItem(ACTIVE_KEY, JSON.stringify(parsed));
        const roleKey = ROLE_KEY_MAP[parsed.role];
        if (roleKey) {
            localStorage.setItem(roleKey, JSON.stringify(parsed));
        }
    }

    function clearAllSessions() {
        [ACTIVE_KEY, "adminSession", "teacherSession", "parentSession", "studentInfo", "tasamuhUser"].forEach((k) => {
            localStorage.removeItem(k);
        });
    }

    function readActiveSession(preferredRole) {
        if (preferredRole && ROLE_KEY_MAP[preferredRole]) {
            const roleSession = parseSession(localStorage.getItem(ROLE_KEY_MAP[preferredRole]), preferredRole);
            if (roleSession) return roleSession;
        }
        for (const key of FALLBACK_KEYS) {
            const parsed = parseSession(localStorage.getItem(key), key === "studentInfo" ? "student" : "");
            if (parsed) return parsed;
        }
        return null;
    }

    function ensureStyle() {
        if (document.getElementById("tasamuhSessionIdentityStyle")) return;
        const style = document.createElement("style");
        style.id = "tasamuhSessionIdentityStyle";
        style.textContent = `
            .tasamuh-identity-strip {
                background: #ffffff;
                border: 1px solid #cbd5e1;
                border-radius: 14px;
                padding: 12px 16px;
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
            }
            .tasamuh-identity-main {
                display: flex;
                flex-direction: column;
                gap: 2px;
                text-align: right;
            }
            .tasamuh-identity-greeting {
                font-size: 15px;
                font-weight: 800;
                color: #1e293b;
            }
            .tasamuh-identity-meta {
                font-size: 12.5px;
                color: #475569;
                font-weight: 600;
            }
            .tasamuh-state-pill {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 5px 12px;
                border-radius: 999px;
                font-size: 12.5px;
                font-weight: 800;
                white-space: nowrap;
            }
            .tasamuh-state-pill.is-active {
                background: #dcfce7;
                color: #166534;
                border: 1px solid #86efac;
            }
            .tasamuh-state-pill.is-inactive {
                background: #fef3c7;
                color: #92400e;
                border: 1px solid #fcd34d;
            }
        `;
        document.head.appendChild(style);
    }

    function renderIdentityStrip(targetId, preferredRole) {
        ensureStyle();
        const host = document.getElementById(targetId);
        if (!host) return;

        const session = readActiveSession(preferredRole);
        if (!session) {
            host.innerHTML = `
                <div class="tasamuh-identity-main">
                    <span class="tasamuh-identity-greeting">${getTimeGreeting()} — زائر المنصة</span>
                    <span class="tasamuh-identity-meta">لم يتم تسجيل الدخول بالبريد الإلكتروني وكلمة المرور بعد.</span>
                </div>
                <span class="tasamuh-state-pill is-inactive">غير نشط</span>
            `;
            return;
        }

        const state = normalizeAccountState(session.status, session.emailVerified);
        host.innerHTML = `
            <div class="tasamuh-identity-main">
                <span class="tasamuh-identity-greeting">${getTimeGreeting()}، ${session.fullName}</span>
                <span class="tasamuh-identity-meta">${roleLabel(session.role)}${session.email ? " · " + session.email : ""}</span>
            </div>
            <span class="tasamuh-state-pill ${state.className}">الحالة: ${state.label}</span>
        `;
    }

    window.TasamuhSession = {
        getTimeGreeting,
        roleLabel,
        normalizeAccountState,
        setActiveSession,
        clearAllSessions,
        readActiveSession,
        renderIdentityStrip
    };
})();
