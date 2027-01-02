(function () {
    function openAccountModal(tab = "login") {
        const modal = document.getElementById("accountModal");
        if (!modal) return;
        modal.classList.add("open");
        document.body.classList.add("modal-open");
        switchTab(tab);
    }

    function closeAccountModal() {
        const modal = document.getElementById("accountModal");
        if (!modal) return;
        modal.classList.remove("open");
        document.body.classList.remove("modal-open");
        const status = document.getElementById("modalStatus");
        if (status) status.textContent = "";
    }

    function switchTab(tab = "login") {
        const isLogin = tab === "login";
        const isReg = tab === "register";
        const isReset = tab === "reset";

        document.getElementById("tab-login")?.classList.toggle("active", isLogin);
        document.getElementById("tab-register")?.classList.toggle("active", isReg);
        document.getElementById("tab-reset")?.classList.toggle("active", isReset);

        const loginForm = document.getElementById("loginForm");
        const registerForm = document.getElementById("registerForm");
        const resetForm = document.getElementById("resetForm");
        if (loginForm) loginForm.style.display = isLogin ? "block" : "none";
        if (registerForm) registerForm.style.display = isReg ? "block" : "none";
        if (resetForm) resetForm.style.display = isReset ? "block" : "none";

        const title = document.getElementById("modalTitle");
        if (title) {
            title.textContent = isLogin ? "تسجيل الدخول" : (isReg ? "إنشاء حساب جديد" : "استعادة كلمة المرور");
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        const modal = document.getElementById("accountModal");
        if (modal) {
            modal.addEventListener("click", (e) => {
                if (e.target === modal) closeAccountModal();
            });
        }
    });

    window.openAccountModal = openAccountModal;
    window.closeAccountModal = closeAccountModal;
    window.switchTab = switchTab;
})();
