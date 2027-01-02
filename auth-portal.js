import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";
import { normalizeAndValidateEmail, sendVerificationSafe, sendResetSafe, mapAuthError } from "./email-guard.js";

export function portalForRole(role, stage = "all") {
    if (role === "admin") return "admin-dashboard.html";
    if (role === "teacher") return "teacher-dashboard.html";
    if (role === "parent") return "parent-dashboard.html";
    if (stage === "primary" || stage === "middle") {
        return `student-dashboard.html?stage=${encodeURIComponent(stage)}`;
    }
    return "student-dashboard.html";
}

function persistSession(role, payload) {
    const normalized = { ...payload, role };
    if (window.TasamuhSession?.clearAllSessions) {
        window.TasamuhSession.clearAllSessions();
    }
    if (window.TasamuhSession?.setActiveSession) {
        window.TasamuhSession.setActiveSession(normalized);
    }
    localStorage.setItem("tasamuhUser", JSON.stringify(normalized));
    if (normalized.stage === "primary" || normalized.stage === "middle") {
        localStorage.setItem("studentStage", normalized.stage);
    }
}

function goToPortal(role, stage) {
    const url = portalForRole(role, stage);
    window.location.replace(url);
}

export function refreshHomeSessionUI() {
    const box = document.getElementById("activeSessionBox");
    const guestBar = document.getElementById("guestAuthActions");
    const openBtn = document.getElementById("openMyPortalBtn");
    const session = window.TasamuhSession?.readActiveSession?.();

    if (!box || !openBtn) return;

    if (!session) {
        box.classList.remove("show");
        if (guestBar) guestBar.style.display = "inline-flex";
        return;
    }

    if (guestBar) guestBar.style.display = "none";
    openBtn.href = portalForRole(session.role, session.stage || localStorage.getItem("studentStage") || "all");
    box.classList.add("show");
    window.TasamuhSession?.renderIdentityStrip?.("homeIdentityStrip", session.role);
}

export function initAuthPortal() {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const resetForm = document.getElementById("resetForm");
    const logoutBtn = document.getElementById("homeLogoutBtn");
    const statusEl = document.getElementById("modalStatus");

    const setStatus = (text, color = "#1e3a5f") => {
        if (!statusEl) return;
        statusEl.style.color = color;
        statusEl.textContent = text;
    };

    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const btn = document.getElementById("loginSubmitBtn");
            const { email, valid } = normalizeAndValidateEmail(document.getElementById("loginEmail")?.value);
            const password = document.getElementById("loginPassword")?.value || "";

            if (!valid) {
                setStatus("صيغة البريد الإلكتروني غير صحيحة.", "#9e4747");
                return;
            }
            if (btn) btn.disabled = true;
            setStatus("جاري تسجيل الدخول وفتح اللوحة...", "#1e3a5f");

            try {
                const cred = await signInWithEmailAndPassword(auth, email, password);
                const uid = cred.user.uid;
                let role = "student";
                let stage = "all";
                let fullName = email.split("@")[0];
                let status = "pending_approval";

                try {
                    const uSnap = await getDoc(doc(db, "users", uid));
                    if (uSnap.exists()) {
                        const u = uSnap.data();
                        role = u.role || role;
                        fullName = u.fullName || fullName;
                        stage = u.stage || stage;
                        if (role === "admin") status = "active";
                    }
                } catch (_) {}

                try {
                    const rSnap = await getDoc(doc(db, "account_requests", uid));
                    if (rSnap.exists()) {
                        const r = rSnap.data();
                        if (role !== "admin") role = r.role || role;
                        fullName = r.fullName || fullName;
                        stage = r.stage || stage;
                        if (role !== "admin") status = r.status || status;
                    }
                } catch (_) {}

                persistSession(role, {
                    uid,
                    email: cred.user.email,
                    role,
                    stage,
                    fullName,
                    status,
                    emailVerified: Boolean(cred.user.emailVerified),
                    loggedInAt: new Date().toISOString()
                });

                window.closeAccountModal?.();
                goToPortal(role, stage);
            } catch (err) {
                setStatus(mapAuthError(err), "#9e4747");
                if (btn) btn.disabled = false;
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const btn = document.getElementById("regSubmitBtn");
            const role = document.getElementById("regRole")?.value || "student";
            const stage = document.getElementById("regStage")?.value || "middle";
            const fullName = (document.getElementById("regName")?.value || "").trim();
            const code = (document.getElementById("regCode")?.value || "").trim();
            const { email, valid } = normalizeAndValidateEmail(document.getElementById("regEmail")?.value);
            const password = document.getElementById("regPassword")?.value || "";

            if (!valid) {
                setStatus("صيغة البريد الإلكتروني غير صحيحة.", "#9e4747");
                return;
            }
            if (btn) btn.disabled = true;
            setStatus("جاري إنشاء الحساب وفتح اللوحة...", "#1e3a5f");

            try {
                const cred = await createUserWithEmailAndPassword(auth, email, password);
                const uid = cred.user.uid;

                const localPayload = {
                    uid,
                    role,
                    stage,
                    fullName,
                    code,
                    email,
                    status: "pending_approval",
                    emailVerified: false,
                    loggedInAt: new Date().toISOString()
                };

                const localReqs = JSON.parse(localStorage.getItem("tasamuh_account_requests") || "[]");
                localReqs.unshift({ ...localPayload, createdAt: new Date().toISOString() });
                localStorage.setItem("tasamuh_account_requests", JSON.stringify(localReqs));

                persistSession(role, localPayload);

                // المزامنة السحابية وإرسال التحقق لا يعطّلان فتح اللوحة
                Promise.allSettled([
                    setDoc(doc(db, "account_requests", uid), {
                        uid,
                        role,
                        stage,
                        fullName,
                        code,
                        email,
                        status: "pending_approval",
                        createdAt: serverTimestamp()
                    }, { merge: true }),
                    sendVerificationSafe(cred.user)
                ]);

                window.closeAccountModal?.();
                goToPortal(role, stage);
            } catch (err) {
                setStatus(mapAuthError(err), "#9e4747");
                if (btn) btn.disabled = false;
            }
        });
    }

    if (resetForm) {
        resetForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const res = await sendResetSafe(auth, document.getElementById("resetEmail")?.value);
            setStatus(res.message, res.ok ? "#2f6f5e" : "#9e4747");
            if (res.ok) e.target.reset();
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {
            window.TasamuhSession?.clearAllSessions?.();
            try { await signOut(auth); } catch (_) {}
            refreshHomeSessionUI();
            window.refreshTasamuhGreeting?.();
        });
    }

    refreshHomeSessionUI();
}

initAuthPortal();
