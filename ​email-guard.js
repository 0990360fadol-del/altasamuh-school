import { sendEmailVerification, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";

export function normalizeAndValidateEmail(rawEmail) {
    const email = String(rawEmail || "").trim().toLowerCase();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    return { email, valid };
}

export async function sendVerificationSafe(user) {
    if (!user) return { ok: false, message: "لا يوجد مستخدم نشط للتحقق." };
    try {
        await sendEmailVerification(user);
        return { ok: true, message: "تم إرسال رسالة تأكيد إلى البريد الإلكتروني؛ يرجى فتحها لتفعيل الحساب." };
    } catch (err) {
        return { ok: false, message: err?.message || "تعذّر إرسال رسالة التحقق." };
    }
}

export async function sendResetSafe(auth, rawEmail) {
    const { email, valid } = normalizeAndValidateEmail(rawEmail);
    if (!valid) {
        return { ok: false, message: "صيغة البريد الإلكتروني غير صحيحة." };
    }
    try {
        await sendPasswordResetEmail(auth, email);
        return { ok: true, message: "تم إرسال رابط استعادة كلمة المرور إلى البريد الإلكتروني." };
    } catch (err) {
        return { ok: false, message: err?.message || "تعذّر إرسال رابط الاستعادة." };
    }
}

export function mapAuthError(err) {
    const code = err?.code || "";
    if (code === "auth/invalid-email") return "صيغة البريد الإلكتروني غير صحيحة.";
    if (code === "auth/user-not-found") return "هذا البريد الإلكتروني غير مسجّل.";
    if (code === "auth/wrong-password" || code === "auth/invalid-credential") return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    if (code === "auth/email-already-in-use") return "هذا البريد الإلكتروني مسجّل مسبقاً؛ استخدم تسجيل الدخول.";
    if (code === "auth/weak-password") return "كلمة المرور ضعيفة؛ يجب أن تكون 6 أحرف على الأقل.";
    if (code === "auth/too-many-requests") return "محاولات كثيرة؛ انتظر قليلاً ثم أعد المحاولة.";
    return err?.message || "تعذّر إتمام العملية.";
}
