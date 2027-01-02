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
