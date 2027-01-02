// إعدادات التواصل والمرجعيات والحسابات البنكية - مدارس ورياض التسامح الخاصة
// تطوير: أبو أشرقت

export const SCHOOL_CONTACTS = {
    schoolName: "مدارس ورياض التسامح الخاصة",
    region: "محلية شرق النيل — السودان",
    principalName: "الأستاذ إبراهيم",
    principalPhone: "249900000000", // ضع رقم المدير بصيغة دولية بدون أصفار بادئة
    financePhone: "249900000001",   // ضع رقم الإدارة المالية بصيغة دولية بدون أصفار بادئة
    whatsappGroupUrl: "https://chat.whatsapp.com/REPLACE_WITH_INVITE_CODE",
    bankAccounts: [
        {
            bank: "بنك الخرطوم (بنكك)",
            accountName: "مدارس التسامح الخاصة",
            accountNumber: "0000000"
        },
        {
            bank: "بنك فيصل الإسلامي",
            accountName: "مدارس التسامح الخاصة",
            accountNumber: "0000000"
        },
        {
            bank: "بنك أمدرمان الوطني",
            accountName: "مدارس التسامح الخاصة",
            accountNumber: "0000000"
        }
    ]
};

const FINANCE_STORAGE_KEY = "tasamuh_finance_records";
const VALID_PREFIXES = new Set(["TSM", "FIN", "SAL", "RCP", "TCH"]);

export function sanitizePhone(phone = "") {
    return String(phone || "").replace(/\D/g, "");
}

export function buildInquiryRef(prefix = "TSM") {
    const cleanPrefix = VALID_PREFIXES.has(String(prefix).toUpperCase())
        ? String(prefix).toUpperCase()
        : "TSM";
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const rnd = Math.floor(1000 + Math.random() * 9000);
    return `${cleanPrefix}-${y}${m}${day}-${rnd}`;
}

export function buildWhatsAppUrl(phoneOrGroup, text = "") {
    const raw = String(phoneOrGroup || "").trim();
    if (!raw) return "";
    if (raw.startsWith("http://") || raw.startsWith("https://")) {
        return raw;
    }
    const clean = sanitizePhone(raw);
    if (!clean) return "";
    return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

export function buildTelUrl(phone = "") {
    const clean = sanitizePhone(phone);
    return clean ? `tel:+${clean}` : "";
}

export function getFinanceRecords() {
    try {
        const raw = localStorage.getItem(FINANCE_STORAGE_KEY);
        const parsed = JSON.parse(raw || "[]");
        return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
        return [];
    }
}

export function saveFinanceRecord(record = {}) {
    const list = getFinanceRecords();
    const ref = record.ref || record.id || buildInquiryRef("FIN");
    const entry = {
        id: ref,
        ref,
        studentName: String(record.studentName || "").trim(),
        grade: String(record.grade || "").trim(),
        amount: Number(record.amount || 0),
        status: String(record.status || "مستحق").trim(),
        note: String(record.note || "").trim(),
        createdAt: record.createdAt || new Date().toISOString()
    };

    const filtered = list.filter((item) => (item.ref || item.id) !== ref);
    filtered.unshift(entry);
    localStorage.setItem(FINANCE_STORAGE_KEY, JSON.stringify(filtered));
    return filtered;
}

export function deleteFinanceRecord(refOrId = "") {
    const target = String(refOrId || "").trim();
    if (!target) return getFinanceRecords();
    const next = getFinanceRecords().filter((item) => (item.ref || item.id) !== target);
    localStorage.setItem(FINANCE_STORAGE_KEY, JSON.stringify(next));
    return next;
}

export function clearFinanceRecords() {
    localStorage.removeItem(FINANCE_STORAGE_KEY);
    return [];
}

export function exportFinanceRecordsJson() {
    const rows = getFinanceRecords();
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tasamuh-finance-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

export async function copyTextToClipboard(text = "") {
    const val = String(text || "");
    if (!val) return false;
    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(val);
            return true;
        }
    } catch (_) {}
    try {
        const ta = document.createElement("textarea");
        ta.value = val;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        return ok;
    } catch (_) {
        return false;
    }
}
