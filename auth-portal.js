import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";
import {
    normalizeAndValidateEmail,
    sendVerificationSafe,
    refreshVerificationStatus,
    sendResetSafe,
    mapAuthError
} from "./email-guard.js";

const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function portalForRole(role, stage = "all") {
    if (role === "admin") return "admin-dashboard.html";
    if (role === "teacher") return "teacher-dashboard.html";
    if (role === "parent") return "parent-dashboard.html";
    if (stage === "primary" || stage === "middle") {
        return `student-dashboard.html?stage=${encodeURIComponent(stage)}`;
    }
    return "student-dashboard.html";
}

function isSessionExpired(session) {
    if (!session?.loggedInAt) return false;
    const t = Date.parse(session.loggedInAt);
    if (Number.isNaN(t)) return false;
    return Date.now() - t > SESSION_MAX_AGE_MS;
}

function persistSession(role, payload) {
    const normalized = {
        ...payload,
        role,
        loggedInAt: payload.loggedInAt || new Date().toISOString()
    };
    window.TasamuhSession?.clearAllSessions?.();
    window.TasamuhSession?.setActiveSession?.(normalized);
    localStorage.setItem("tasamuhUser", JSON.stringify(normalized));
    if (normalized.stage === "primary" || normalized.stage === "middle") {
        localStorage.setItem("studentStage", normalized.stage);
    }
}

function goToPortal(role, stage) {
    window.location.replace(portalForRole(role, stage));
}

function bindPasswordToggles() {
    document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
        if (btn.dataset.bound === "1") return;
        btn.dataset.bound = "1";
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-toggle-password");
            const input = targetId ? document.getElementById(targetId) : null;
            if (!input) return;
            const show = input.type === "password";
            input.type = show ? "text" : "password";
            btn.textContent = show ? "إخفاء" : "إظهار";
            btn.setAttribute("aria-pressed", String(show));
        });
    });
}

function renderVerificationBox(user) {
    const box = document.getElementById("verificationTools");
    const stateText = document.getElementById("emailVerificationState");
    if (!box || !stateText) return;

    if (!user) {
        box.style.display = "none";
        return;
    }

    box.style.display = "grid";
    const verified = Boolean(user.emailVerified);
    stateText.textContent = verified
        ? `حالة البريد (${user.email || ""}): تم التحقق`
        : `حالة البريد (${user.email || ""}): لم يتم التحقق`;
    stateText.style.color = verified ? "#166534" : "#92400e";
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

    if (isSessionExpired(session) && !auth.currentUser) {
        window.TasamuhSession?.clearAllSessions?.();
        box.classList.remove("show");
        if (guestBar) guestBar.style.display = "inline-flex";
        return;
    }

    if (guestBar) guestBar.style.display = "none";
    openBtn.href = portalForRole(session.role, session.stage || localStorage.getItem("studentStage") || "all");
    box.classList.add("show");
    window.TasamuhSession?.renderIdentityStrip?.("homeIdentityStrip", session.role);
}

async function resolveUserProfile(uid, fallbackEmail) {
    let role = "student";
    let stage = "all";
    let fullName = (fallbackEmail || "مستخدم").split("@")[0];
    let status = "pending_approval";

    try {
        const uSnap = await getDoc(doc(db, "users", uid));
        if (uSnap.exists()) {
            const u = uSnap.data();
            role = String(u.role || role).trim().toLowerCase();
            fullName = u.fullName || fullName;
            stage = u.stage || stage;
            if (role === "admin") status = "active";
        }
    } catch (_) {}

    try {
        const rSnap = await getDoc(doc(db, "account_requests", uid));
        if (rSnap.exists()) {
            const r = rSnap.data();
            if (role !== "admin") role = String(r.role || role).trim().toLowerCase();
            fullName = r.fullName || fullName;
            stage = r.stage || stage;
            if (role !== "admin") status = r.status || status;
        }
    } catch (_) {}

    return { role, stage, fullName, status };
}

export function initAuthPortal() {
    bindPasswordToggles();

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const resetForm = document.getElementById("resetForm");
    const logoutBtn = document.getElementById("homeLogoutBtn");
    const resendBtn = document.getElementById("resendVerifyBtn");
    const checkVerifyBtn = document.getElementById("checkVerifyBtn");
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
            setStatus("جاري التحقق من الحساب وفتح اللوحة...", "#1e3a5f");

            try {
                const cred = await signInWithEmailAndPassword(auth, email, password);
                const user = cred.user;
                const profile = await resolveUserProfile(user.uid, user.email);

                persistSession(profile.role, {
                    uid: user.uid,
                    email: user.email,
                    role: profile.role,
                    stage: profile.stage,
                    fullName: profile.fullName,
                    status: profile.status,
                    emailVerified: Boolean(user.emailVerified),
                    loggedInAt: new Date().toISOString()
                });

                renderVerificationBox(user);
                window.closeAccountModal?.();
                goToPortal(profile.role, profile.stage);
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
            const role = String(document.getElementById("regRole")?.value || "student").trim().toLowerCase();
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
            setStatus("جاري إنشاء الحساب وإرسال طلب الاعتماد للإدارة...", "#1e3a5f");

            try {
                const cred = await createUserWithEmailAndPassword(auth, email, password);
                const user = cred.user;

                const localPayload = {
                    uid: user.uid,
                    role,
                    stage,
                    fullName,
                    code,
                    email,
                    status: "pending_approval",
                    emailVerified: Boolean(user.emailVerified),
                    loggedInAt: new Date().toISOString()
                };

                const localReqs = JSON.parse(localStorage.getItem("tasamuh_account_requests") || "[]");
                localReqs.unshift({ ...localPayload, createdAt: new Date().toISOString() });
                localStorage.setItem("tasamuh_account_requests", JSON.stringify(localReqs));

                persistSession(role, localPayload);

                let cloudSaved = false;
                let cloudError = "";
                try {
                    await setDoc(doc(db, "account_requests", user.uid), {
                        uid: user.uid,
                        role,
                        stage,
                        fullName,
                        code,
                        email,
                        status: "pending_approval",
                        createdAt: serverTimestamp()
                    }, { merge: true });
                    cloudSaved = true;
                } catch (err) {
                    cloudSaved = false;
                    cloudError = err?.code || err?.message || "تعذّر حفظ الطلب في Firestore";
                }

                sendVerificationSafe(user).catch(() => {});

                if (!cloudSaved) {
                    localStorage.setItem("tasamuh_pending_sync_uid", user.uid);
                    localStorage.setItem("tasamuh_last_sync_error", cloudError);
                } else {
                    localStorage.removeItem("tasamuh_pending_sync_uid");
                    localStorage.removeItem("tasamuh_last_sync_error");
                }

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

    if (resendBtn) {
        resendBtn.addEventListener("click", async () => {
            const user = auth.currentUser;
            const res = await sendVerificationSafe(user);
            setStatus(res.message, res.ok ? "#2f6f5e" : "#9e4747");
            renderVerificationBox(user);
        });
    }

    if (checkVerifyBtn) {
        checkVerifyBtn.addEventListener("click", async () => {
            const user = auth.currentUser;
            const res = await refreshVerificationStatus(user);
            setStatus(res.message, res.ok && res.verified ? "#2f6f5e" : "#92400e");
            renderVerificationBox(user);
            const current = window.TasamuhSession?.readActiveSession?.();
            if (current && res.ok) {
                persistSession(current.role, {
                    ...current,
                    emailVerified: res.verified
                });
                refreshHomeSessionUI();
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {
            window.TasamuhSession?.clearAllSessions?.();
            try { await signOut(auth); } catch (_) {}
            renderVerificationBox(null);
            refreshHomeSessionUI();
            window.refreshTasamuhGreeting?.();
        });
    }

    onAuthStateChanged(auth, async (user) => {
        renderVerificationBox(user);
        if (!user) {
            const existing = window.TasamuhSession?.readActiveSession?.();
            if (existing && isSessionExpired(existing)) {
                window.TasamuhSession?.clearAllSessions?.();
            }
            refreshHomeSessionUI();
            return;
        }

        const pendingSyncUid = localStorage.getItem("tasamuh_pending_sync_uid");
        if (pendingSyncUid && pendingSyncUid === user.uid) {
            const localReqs = JSON.parse(localStorage.getItem("tasamuh_account_requests") || "[]");
            const savedItem = localReqs.find((x) => x.uid === user.uid);
            if (savedItem) {
                try {
                    await setDoc(doc(db, "account_requests", user.uid), {
                        uid: user.uid,
                        role: savedItem.role || "teacher",
                        stage: savedItem.stage || "middle",
                        fullName: savedItem.fullName || (user.email || "").split("@")[0],
                        code: savedItem.code || "",
                        email: user.email,
                        status: "pending_approval",
                        createdAt: serverTimestamp()
                    }, { merge: true });
                    localStorage.removeItem("tasamuh_pending_sync_uid");
                    localStorage.removeItem("tasamuh_last_sync_error");
                } catch (err) {
                    localStorage.setItem("tasamuh_last_sync_error", err?.code || err?.message || "sync_failed");
                }
            }
        }

        const profile = await resolveUserProfile(user.uid, user.email);
        const prev = window.TasamuhSession?.readActiveSession?.() || {};
        persistSession(profile.role, {
            ...prev,
            uid: user.uid,
            email: user.email,
            role: profile.role,
            stage: profile.stage,
            fullName: profile.fullName,
            status: profile.status,
            emailVerified: Boolean(user.emailVerified),
            loggedInAt: prev.loggedInAt || new Date().toISOString()
        });
        refreshHomeSessionUI();
    });

    refreshHomeSessionUI();
}

initAuthPortal();
