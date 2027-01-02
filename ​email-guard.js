import {
    sendEmailVerification,
    sendPasswordResetEmail,
    reload
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";

export function normalizeAndValidateEmail(rawEmail) {
    const email = String(rawEmail || "").trim().toLowerCase();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    return { email, valid };
}

export async function sendVerificationSafe(user) {
    if (!user) {
        return { ok: false, message: "لا يوجد مستخدم نشط لإرسال رسالة التحقق." };
    }
    try {
        await sendEmailVerification(user);
        return {
            ok: true,
            message: "تم إرسال رسالة التحقق إلى بريدك الإلكتروني. افتح صندوق الوارد أو الرسائل غير المرغوب فيها لتأكيده."
        };
    } catch (err) {
        const code = err?.code || "";
        if (code === "auth/too-many-requests") {
            return {
                ok: false,
                message: "تم إرسال عدة رسائل مؤخراً؛ انتظر قليلاً ثم أعد المحاولة."
            };
        }
        return { ok: false, message: mapAuthError(err) };
    }
}

export async function refreshVerificationStatus(user) {
    if (!user) {
        return { ok: false, verified: false, message: "يلزم تسجيل الدخول أولاً لفحص حالة البريد." };
    }
    try {
        await reload(user);
        const verified = Boolean(user.emailVerified);
        return {
            ok: true,
            verified,
            message: verified
                ? "تم التحقق من البريد الإلكتروني بنجاح."
                : "لم يتم التحقق من البريد الإلكتروني بعد؛ يرجى فتح رابط التأكيد ثم إعادة الفحص."
        };
    } catch (err) {
        return {
            ok: false,
            verified: Boolean(user.emailVerified),
            message: mapAuthError(err)
        };
    }
}

export async function sendResetSafe(auth, rawEmail) {
    const { email, valid } = normalizeAndValidateEmail(rawEmail);
    if (!valid) {
        return { ok: false, message: "صيغة البريد الإلكتروني غير صحيحة." };
    }
    try {
        await sendPasswordResetEmail(auth, email);
        return {
            ok: true,
            message: "تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني."
        };
    } catch (err) {
        return { ok: false, message: mapAuthError(err) };
    }
}

export function mapAuthError(err) {
    const code = err?.code || "";
    if (code === "auth/invalid-email") return "صيغة البريد الإلكتروني غير صحيحة.";
    if (code === "auth/user-not-found") return "هذا البريد الإلكتروني غير مسجّل في النظام.";
    if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
        return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    }
    if (code === "auth/email-already-in-use") {
        return "هذا البريد الإلكتروني مسجّل مسبقاً؛ استخدم تبويب تسجيل الدخول.";
    }
    if (code === "auth/weak-password") {
        return "كلمة المرور ضعيفة؛ يجب أن تكون 6 أحرف على الأقل.";
    }
    if (code === "auth/too-many-requests") {
        return "محاولات كثيرة متتالية؛ انتظر قليلاً ثم أعد المحاولة.";
    }
    if (code === "auth/network-request-failed") {
        return "تعذّر الاتصال بالخدمة؛ تحقق من الشبكة وأعد المحاولة.";
    }
    if (code === "auth/user-disabled") {
        return "هذا الحساب موقوف حالياً؛ يرجى مراجعة إدارة المدرسة.";
    }
    return "تعذّر إتمام عملية المصادقة حالياً؛ يرجى المحاولة مرة أخرى.";
}
