(function () {
    const SESSION_KEYS = ["adminSession", "teacherSession", "studentInfo", "parentSession", "tasamuhUser"];

    function getTimeGreeting() {
        const hour = new Date().getHours();
        if (hour >= 4 && hour < 12) return "صباح الخير";
        if (hour >= 12 && hour < 17) return "طاب يومك";
        if (hour >= 17 && hour < 21) return "مساء الخير";
        return "ليلة هادئة";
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

    function readActiveSession(preferredRole) {
        const order = preferredRole
            ? [`${preferredRole}Session`, ...(preferredRole === "student" ? ["studentInfo"] : []), ...SESSION_KEYS]
            : SESSION_KEYS;

        for (const key of order) {
            try {
                const raw = localStorage.getItem(key);
                if (!raw) continue;
                const data = JSON.parse(raw);
                if (!data || typeof data !== "object") continue;
                const name = data.fullName || data.name || data.displayName || (data.email ? String(data.email).split("@")[0] : "");
                if (name || data.email || data.uid) {
                    return {
                        uid: data.uid || "",
                        email: data.email || "",
                        fullName: String(name || "مستخدم").trim(),
                        status: data.status || (key === "adminSession" ? "active" : "pending_approval"),
                        emailVerified: Boolean(data.emailVerified),
                        loggedInAt: data.loggedInAt || ""
                    };
                }
            } catch (_) {}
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
                <span class="tasamuh-identity-meta">${session.email ? session.email : "جلسة محلية"}</span>
            </div>
            <span class="tasamuh-state-pill ${state.className}">الحالة: ${state.label}</span>
        `;
    }

    window.TasamuhSession = {
        getTimeGreeting,
        normalizeAccountState,
        readActiveSession,
        renderIdentityStrip
    };
})();
