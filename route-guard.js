import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";

const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;

function isExpired(session) {
    if (!session?.loggedInAt) return false;
    const t = Date.parse(session.loggedInAt);
    return !Number.isNaN(t) && (Date.now() - t > SESSION_MAX_AGE_MS);
}

function redirectLogin(role) {
    const map = {
        admin: "admin-login.html",
        teacher: "teacher-login.html",
        student: "student-login.html",
        parent: "index.html"
    };
    window.location.replace(map[role] || "index.html");
}

async function resolveRoleAndStatus(user) {
    let role = null;
    let fullName = (user.email || "مستخدم").split("@")[0];
    let stage = "all";
    let status = "pending_approval";

    try {
        const uSnap = await getDoc(doc(db, "users", user.uid));
        if (uSnap.exists()) {
            const u = uSnap.data();
            role = u.role || role;
            fullName = u.fullName || fullName;
            stage = u.stage || stage;
            if (role === "admin") status = "active";
        }
    } catch (_) {}

    try {
        const rSnap = await getDoc(doc(db, "account_requests", user.uid));
        if (rSnap.exists()) {
            const r = rSnap.data();
            if (!role) role = r.role || role;
            fullName = r.fullName || fullName;
            stage = r.stage || stage;
            if (role !== "admin") status = r.status || status;
        }
    } catch (_) {}

    return { role: role || "student", fullName, stage, status };
}

export function enforceRouteAccess({ allowedRoles = [], loginRole = "student", stripId = "", onAuthorized = null }) {
    onAuthStateChanged(auth, async (user) => {
        if (!user) {
            const localSess = window.TasamuhSession?.readActiveSession?.();
            if (localSess && isExpired(localSess)) {
                window.TasamuhSession?.clearAllSessions?.();
            }
            redirectLogin(loginRole);
            return;
        }

        const profile = await resolveRoleAndStatus(user);
        const authorized = allowedRoles.includes(profile.role);

        if (!authorized) {
            const target =
                profile.role === "admin" ? "admin-dashboard.html" :
                profile.role === "teacher" ? "teacher-dashboard.html" :
                profile.role === "parent" ? "parent-dashboard.html" :
                "student-dashboard.html";
            window.location.replace(target);
            return;
        }

        const sessionPayload = {
            uid: user.uid,
            email: user.email,
            role: profile.role,
            stage: profile.stage,
            fullName: profile.fullName,
            status: profile.status,
            emailVerified: Boolean(user.emailVerified),
            loggedInAt: new Date().toISOString()
        };

        window.TasamuhSession?.clearAllSessions?.();
        window.TasamuhSession?.setActiveSession?.(sessionPayload);
        localStorage.setItem("tasamuhUser", JSON.stringify(sessionPayload));

        if (stripId) {
            window.TasamuhSession?.renderIdentityStrip?.(stripId, profile.role);
        }
        window.refreshTasamuhGreeting?.();

        if (typeof onAuthorized === "function") {
            onAuthorized({ user, profile, sessionPayload });
        }
    });
}

export async function logoutAndRedirect(loginRole = "student") {
    window.TasamuhSession?.clearAllSessions?.();
    try { await signOut(auth); } catch (_) {}
    redirectLogin(loginRole);
}
