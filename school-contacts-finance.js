// إعدادات التواصل والمرجعيات - مدارس ورياض التسامح الخاصة
export const SCHOOL_CONTACTS = {
    schoolName: "مدارس ورياض التسامح الخاصة",
    principalName: "الأستاذ إبراهيم",
    principalPhone: "249900000000", // ضع رقم المدير بصيغة دولية
    financePhone: "249900000001",   // ضع رقم الإدارة المالية بصيغة دولية
    whatsappGroupUrl: "https://chat.whatsapp.com/REPLACE_WITH_INVITE_CODE" // رابط مجموعة الاستفسارات
};

export function buildInquiryRef(prefix = "TSM") {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const rnd = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${y}${m}${day}-${rnd}`;
}

export function buildWhatsAppUrl(phoneOrGroup, text) {
    const encoded = encodeURIComponent(text);
    if (String(phoneOrGroup).startsWith("http")) {
        return phoneOrGroup;
    }
    const clean = String(phoneOrGroup).replace(/\D/g, "");
    return `https://wa.me/${clean}?text=${encoded}`;
}

export function saveFinanceRecord(record) {
    const key = "tasamuh_finance_records";
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    list.unshift({
        id: record.ref || buildInquiryRef("FIN"),
        createdAt: new Date().toISOString(),
        ...record
    });
    localStorage.setItem(key, JSON.stringify(list));
    return list;
}

export function getFinanceRecords() {
    return JSON.parse(localStorage.getItem("tasamuh_finance_records") || "[]");
}
