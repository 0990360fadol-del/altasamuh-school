// وحدة الإشعارات وإعدادات النظام - مدارس ورياض التسامح الخاصة
// تطوير: أبو أشرقت

import { SCHOOL_CONTACTS, copyTextToClipboard } from "./school-contacts-finance.js";

const SETTINGS_KEY = "tasamuh_system_settings_v1";
const NOTIFS_KEY = "tasamuh_notifications_v1";

const DEFAULT_SETTINGS = {
    academicYear: "2026 / 2027م",
    principalName: SCHOOL_CONTACTS.principalName || "الأستاذ إبراهيم",
    principalPhone: SCHOOL_CONTACTS.principalPhone || "",
    financePhone: SCHOOL_CONTACTS.financePhone || "",
    whatsappGroupUrl: SCHOOL_CONTACTS.whatsappGroupUrl || "",
    soundAlerts: true,
    bankAccounts: SCHOOL_CONTACTS.bankAccounts || []
};

export function getSystemSettings() {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return { ...DEFAULT_SETTINGS, ...parsed };
    } catch (_) {
        return { ...DEFAULT_SETTINGS };
    }
}

export function saveSystemSettings(partial = {}) {
    const next = { ...getSystemSettings(), ...partial };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("tasamuh:settings-updated", { detail: next }));
    return next;
}

export function getNotifications() {
    try {
        const raw = localStorage.getItem(NOTIFS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
        return [];
    }
}

export function pushNotification(item = {}) {
    const list = getNotifications();
    const entry = {
        id: item.id || `ntf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: String(item.title || "إشعار نظام").trim(),
        body: String(item.body || "").trim(),
        ref: String(item.ref || "").trim(),
        role: String(item.role || "all").trim(),
        read: false,
        createdAt: item.createdAt || new Date().toISOString()
    };
    const dedup = list.filter((x) => x.id !== entry.id);
    dedup.unshift(entry);
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(dedup.slice(0, 60)));
    window.dispatchEvent(new CustomEvent("tasamuh:notifications-updated", { detail: dedup }));
    return dedup;
}

export function markAllNotificationsRead() {
    const next = getNotifications().map((n) => ({ ...n, read: true }));
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("tasamuh:notifications-updated", { detail: next }));
    return next;
}

function playSoftBeep() {
    const settings = getSystemSettings();
    if (!settings.soundAlerts) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 740;
        gain.gain.value = 0.04;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setTimeout(() => {
            osc.stop();
            ctx.close().catch(() => {});
        }, 120);
    } catch (_) {}
}

function escapeHtml(v) {
    return String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function injectStyles() {
    if (document.getElementById("tasamuhSystemUiStyles")) return;
    const style = document.createElement("style");
    style.id = "tasamuhSystemUiStyles";
    style.textContent = `
        .tsm-sys-bar {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            position: relative;
            z-index: 50;
        }
        .tsm-icon-btn {
            position: relative;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 7px 11px;
            border-radius: 10px;
            border: 1.5px solid rgba(254, 240, 138, 0.55);
            background: #0f172a;
            color: #fef08a;
            font-size: 13px;
            font-weight: 800;
            cursor: pointer;
        }
        .tsm-badge {
            min-width: 19px;
            height: 19px;
            padding: 0 5px;
            border-radius: 999px;
            background: #dc2626;
            color: #fff;
            font-size: 11px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }
        .tsm-badge.zero { background: #334155; color: #e2e8f0; }
        .tsm-popover {
            display: none;
            position: fixed;
            top: 72px;
            left: 14px;
            width: min(370px, calc(100vw - 28px));
            max-height: 72vh;
            overflow-y: auto;
            background: #fff;
            color: #0f172a;
            border: 2px solid #0f172a;
            border-radius: 16px;
            padding: 14px;
            box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
            z-index: 9999;
            text-align: right;
        }
        .tsm-popover.open { display: block; }
        .tsm-pop-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding-bottom: 8px;
            margin-bottom: 10px;
            border-bottom: 1px solid #e2e8f0;
        }
        .tsm-notif-item {
            border: 1px solid #cbd5e1;
            border-radius: 10px;
            padding: 9px 10px;
            margin-bottom: 8px;
            background: #f8fafc;
            font-size: 12.5px;
        }
        .tsm-notif-item.unread {
            border-color: #15803d;
            background: #f0fdf4;
        }
        .tsm-field { margin-bottom: 9px; }
        .tsm-field label {
            display: block;
            font-size: 12px;
            font-weight: 700;
            margin-bottom: 3px;
            color: #1e293b;
        }
        .tsm-field input {
            width: 100%;
            padding: 8px 10px;
            border: 1.5px solid #94a3b8;
            border-radius: 9px;
            font-size: 13px;
        }
        .tsm-btn {
            padding: 7px 11px;
            border-radius: 9px;
            border: 1.5px solid #0f172a;
            background: #1e3a5f;
            color: #fff;
            font-size: 12.5px;
            font-weight: 700;
            cursor: pointer;
        }
        .tsm-btn-sm { padding: 5px 9px; font-size: 11.5px; }
        .tsm-btn-light { background: #f1f5f9; color: #0f172a; border-color: #94a3b8; }
    `;
    document.head.appendChild(style);
}

export function mountSystemHeaderControls(targetSelectorOrEl, options = {}) {
    injectStyles();
    const host = typeof targetSelectorOrEl === "string"
        ? document.querySelector(targetSelectorOrEl)
        : targetSelectorOrEl;
    if (!host) return null;

    const allowEditSettings = options.allowEditSettings !== false;

    const bar = document.createElement("div");
    bar.className = "tsm-sys-bar";
    bar.innerHTML = `
        <button type="button" class="tsm-icon-btn" id="tsmNotifBtn" aria-label="الإشعارات">
            <span>🔔</span>
            <span>الإشعارات</span>
            <span class="tsm-badge zero" id="tsmNotifBadge">0</span>
        </button>
        <button type="button" class="tsm-icon-btn" id="tsmSettingsBtn" aria-label="إعدادات النظام">
            <span>⚙️</span>
            <span>الإعدادات</span>
        </button>
    `;
    host.appendChild(bar);

    const notifPop = document.createElement("div");
    notifPop.className = "tsm-popover";
    notifPop.id = "tsmNotifPopover";

    const settingsPop = document.createElement("div");
    settingsPop.className = "tsm-popover";
    settingsPop.id = "tsmSettingsPopover";

    document.body.appendChild(notifPop);
    document.body.appendChild(settingsPop);

    function renderNotifications() {
        const list = getNotifications();
        const unread = list.filter((n) => !n.read).length;
        const badge = document.getElementById("tsmNotifBadge");
        if (badge) {
            badge.textContent = String(unread);
            badge.classList.toggle("zero", unread === 0);
        }

        notifPop.innerHTML = `
            <div class="tsm-pop-head">
                <strong>الإشعارات والتنبيهات (${unread} جديد)</strong>
                <button type="button" class="tsm-btn tsm-btn-sm tsm-btn-light" id="tsmMarkReadBtn">تعليم الكل كمقروء</button>
            </div>
            ${list.length ? list.map((n) => `
                <div class="tsm-notif-item ${n.read ? "" : "unread"}">
                    <div style="display:flex;justify-content:space-between;gap:6px;">
                        <strong>${escapeHtml(n.title)}</strong>
                        ${n.ref ? `<button type="button" class="tsm-btn tsm-btn-sm tsm-btn-light" data-copy-ref="${escapeHtml(n.ref)}">${escapeHtml(n.ref)}</button>` : ""}
                    </div>
                    <div style="margin-top:4px;color:#334155;">${escapeHtml(n.body)}</div>
                </div>
            `).join("") : `<div style="color:#64748b;font-size:13px;">لا توجد إشعارات حالياً.</div>`}
        `;
    }

    function renderSettings() {
        const s = getSystemSettings();
        settingsPop.innerHTML = `
            <div class="tsm-pop-head">
                <strong>إعدادات النظام — ${escapeHtml(SCHOOL_CONTACTS.schoolName)}</strong>
                <button type="button" class="tsm-btn tsm-btn-sm tsm-btn-light" id="tsmCloseSettingsBtn">✕</button>
            </div>
            <div class="tsm-field">
                <label>العام الدراسي</label>
                <input id="tsmSetYear" value="${escapeHtml(s.academicYear)}">
            </div>
            <div class="tsm-field">
                <label>رقم المدير (واتساب / اتصال)</label>
                <input id="tsmSetPrincipalPhone" value="${escapeHtml(s.principalPhone)}" placeholder="يُرفق لاحقاً" ${allowEditSettings ? "" : "disabled"}>
            </div>
            <div class="tsm-field">
                <label>رقم الإدارة المالية (واتساب / اتصال)</label>
                <input id="tsmSetFinancePhone" value="${escapeHtml(s.financePhone)}" placeholder="يُرفق لاحقاً" ${allowEditSettings ? "" : "disabled"}>
            </div>
            <div class="tsm-field">
                <label>رابط مجموعة واتساب الاستفسارات</label>
                <input id="tsmSetGroupUrl" value="${escapeHtml(s.whatsappGroupUrl)}" placeholder="يُرفق لاحقاً" ${allowEditSettings ? "" : "disabled"}>
            </div>
            <div class="tsm-field" style="display:flex;align-items:center;gap:8px;">
                <input type="checkbox" id="tsmSetSound" style="width:auto;" ${s.soundAlerts ? "checked" : ""}>
                <label for="tsmSetSound" style="margin:0;">تفعيل صوت التنبيه الخفيف</label>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
                <button type="button" class="tsm-btn" id="tsmSaveSettingsBtn">حفظ الإعدادات</button>
                <button type="button" class="tsm-btn tsm-btn-light" id="tsmClearNotifsBtn">مسح الإشعارات</button>
            </div>
            <div id="tsmSetMsg" style="margin-top:8px;font-size:12px;font-weight:700;color:#15803d;"></div>
        `;
    }

    document.getElementById("tsmNotifBtn").addEventListener("click", (e) => {
        e.stopPropagation();
        settingsPop.classList.remove("open");
        renderNotifications();
        notifPop.classList.toggle("open");
    });

    document.getElementById("tsmSettingsBtn").addEventListener("click", (e) => {
        e.stopPropagation();
        notifPop.classList.remove("open");
        renderSettings();
        settingsPop.classList.toggle("open");
    });

    notifPop.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (e.target.closest("#tsmMarkReadBtn")) {
            markAllNotificationsRead();
            renderNotifications();
            return;
        }
        const copyBtn = e.target.closest("[data-copy-ref]");
        if (copyBtn) {
            await copyTextToClipboard(copyBtn.dataset.copyRef);
            copyBtn.textContent = "تم النسخ ✓";
        }
    });

    settingsPop.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target.closest("#tsmCloseSettingsBtn")) {
            settingsPop.classList.remove("open");
            return;
        }
        if (e.target.closest("#tsmClearNotifsBtn")) {
            localStorage.removeItem(NOTIFS_KEY);
            renderNotifications();
            return;
        }
        if (e.target.closest("#tsmSaveSettingsBtn")) {
            saveSystemSettings({
                academicYear: document.getElementById("tsmSetYear").value.trim(),
                principalPhone: document.getElementById("tsmSetPrincipalPhone").value.trim(),
                financePhone: document.getElementById("tsmSetFinancePhone").value.trim(),
                whatsappGroupUrl: document.getElementById("tsmSetGroupUrl").value.trim(),
                soundAlerts: document.getElementById("tsmSetSound").checked
            });
            const msg = document.getElementById("tsmSetMsg");
            if (msg) msg.textContent = "تم حفظ إعدادات النظام.";
        }
    });

    document.addEventListener("click", () => {
        notifPop.classList.remove("open");
        settingsPop.classList.remove("open");
    });

    window.addEventListener("tasamuh:notifications-updated", () => {
        renderNotifications();
        playSoftBeep();
    });

    renderNotifications();
    renderSettings();
    return { renderNotifications, renderSettings };
}
