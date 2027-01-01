:root {
    --ink: #090d16;
    --ink-soft: #334155;
    --surface: #ffffff;
    --bg-default: #f1f5f9;
    --brand-blue: #1565c0;
    --brand-blue-dark: #0d47a1;
    --pink: #ec4899;
    --pink-dark: #9d174d;
    --pink-soft: #fdf2f8;
    --lime: #84cc16;
    --lime-bright: #a3e635;
    --lime-dark: #365314;
    --lime-soft: #f7fee7;
}

/* أزرار موحدة واحترافية لكل البوابات */
.btn,
.pill,
.tasamuh-bridge-btn,
button.act,
.portal-btn,
a.portal-btn {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 18px;
    border-radius: 13px;
    border: 2px solid #090d16;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 800;
    line-height: 1.2;
    text-decoration: none;
    cursor: pointer;
    letter-spacing: 0.1px;
    box-shadow: 0 4px 0 #090d16, 0 8px 18px rgba(9, 13, 22, 0.16);
    transition: transform 0.16s ease, box-shadow 0.16s ease, filter 0.16s ease, background 0.2s ease;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
}

.btn:hover,
.pill:hover,
.tasamuh-bridge-btn:hover,
button.act:hover,
.portal-btn:hover,
a.portal-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 0 #090d16, 0 12px 22px rgba(9, 13, 22, 0.24);
    filter: brightness(1.03);
}

.btn:active,
.pill:active,
.tasamuh-bridge-btn:active,
button.act:active,
.portal-btn:active,
a.portal-btn:active {
    transform: translateY(2px);
    box-shadow: 0 1px 0 #090d16, 0 3px 8px rgba(9, 13, 22, 0.18);
}

.btn:focus-visible,
.pill:focus-visible,
.tasamuh-bridge-btn:focus-visible,
button.act:focus-visible,
.portal-btn:focus-visible,
a.portal-btn:focus-visible {
    outline: 3px solid #facc15;
    outline-offset: 2px;
}

/* أنماط الأزرار حسب الهوية والوظيفة */
.btn-primary,
.pill-dark,
.tasamuh-bridge-btn.dark,
.btn-academic {
    background: linear-gradient(145deg, #0f172a 0%, #0d47a1 100%);
    color: #ffffff;
    border-color: #090d16;
    box-shadow: 0 4px 0 #090d16, 0 10px 20px rgba(13, 71, 161, 0.28);
}

.btn-pink,
.pill-pink,
.tasamuh-bridge-btn.pink,
.btn-primary-stage {
    background: linear-gradient(145deg, #fdf2f8 0%, #fbcfe8 100%);
    color: #831843;
    border-color: #090d16;
    box-shadow: 0 4px 0 #831843, 0 8px 18px rgba(236, 72, 153, 0.24);
}

.btn-lime,
.pill-lime,
.tasamuh-bridge-btn.lime,
.btn-middle-stage {
    background: linear-gradient(145deg, #f7fee7 0%, #d9f99d 100%);
    color: #1a2e05;
    border-color: #090d16;
    box-shadow: 0 4px 0 #365314, 0 8px 18px rgba(132, 204, 22, 0.26);
}

.btn-ok,
.btn-send {
    background: linear-gradient(145deg, #16a34a 0%, #14532d 100%);
    color: #ffffff;
    border-color: #052e16;
    box-shadow: 0 4px 0 #052e16;
}

.btn-no,
.btn-danger {
    background: linear-gradient(145deg, #dc2626 0%, #7f1d1d 100%);
    color: #ffffff;
    border-color: #450a0a;
    box-shadow: 0 4px 0 #450a0a;
}

.btn-ref,
.btn-print {
    background: linear-gradient(145deg, #1d4ed8 0%, #1e3a8a 100%);
    color: #ffffff;
    border-color: #090d16;
    box-shadow: 0 4px 0 #090d16;
}

.btn-calc {
    background: linear-gradient(145deg, #090d16 0%, #1e293b 100%);
    color: #a3e635;
    border-color: #a3e635;
    box-shadow: 0 4px 0 #365314;
}

/* تكيف تلقائي للأزرار الأساسية حسب هوية المرحلة */
body[data-stage="primary"] .btn-primary,
body[data-stage="primary"] .btn-academic {
    background: linear-gradient(145deg, #090d16 0%, #831843 100%);
    color: #fdf2f8;
    border-color: #ec4899;
    box-shadow: 0 4px 0 #831843;
}

body[data-stage="middle"] .btn-primary,
body[data-stage="middle"] .btn-academic {
    background: linear-gradient(145deg, #090d16 0%, #365314 100%);
    color: #ecfccb;
    border-color: #a3e635;
    box-shadow: 0 4px 0 #3f6212;
}

/* بطاقات الدخول والأقسام التفاعلية */
.login-card,
.stat-card,
.visitor-card,
main > a.card {
    position: relative;
    overflow: hidden;
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
    box-shadow: 0 6px 0 #090d16, 0 14px 24px rgba(9, 13, 22, 0.12);
}

.login-card::after,
.stat-card::after,
main > a.card::after {
    content: "←";
    position: absolute;
    left: 14px;
    bottom: 12px;
    font-size: 16px;
    font-weight: 900;
    opacity: 0.45;
    transition: transform 0.2s ease, opacity 0.2s ease;
}

.login-card:hover,
.stat-card:hover,
.visitor-card:hover,
main > a.card:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 0 #090d16, 0 20px 30px rgba(9, 13, 22, 0.2);
}

.login-card:hover::after,
.stat-card:hover::after,
main > a.card:hover::after {
    transform: translateX(-4px);
    opacity: 1;
}

/* المزيج الثلاثي للواجهات المشتركة */
body[data-stage="all"],
body:not([data-stage]) {
    background:
        radial-gradient(circle at 10% 8%, rgba(236, 72, 153, 0.14), transparent 36%),
        radial-gradient(circle at 90% 10%, rgba(163, 230, 53, 0.18), transparent 38%),
        var(--bg-default);
}

body[data-stage="primary"] {
    --accent: #ec4899;
    --accent-dark: #9d174d;
    --accent-soft: #fdf2f8;
    --dark: #090d16;
    background:
        radial-gradient(circle at 15% 10%, rgba(236, 72, 153, 0.28), transparent 45%),
        #090d16;
    color: var(--ink);
}

body[data-stage="middle"] {
    --accent: #a3e635;
    --accent-dark: #365314;
    --accent-soft: #f7fee7;
    --dark: #090d16;
    background:
        radial-gradient(circle at 85% 10%, rgba(163, 230, 53, 0.26), transparent 45%),
        #090d16;
    color: var(--ink);
}

body[data-stage="primary"] header,
body[data-stage="middle"] header {
    background: linear-gradient(130deg, #090d16 0%, #111827 58%, var(--accent-dark) 100%);
    color: #fff;
    border-bottom: 4px solid var(--accent);
}

body[data-stage="primary"] .card,
body[data-stage="primary"] .box,
body[data-stage="primary"] .panel,
body[data-stage="primary"] table,
body[data-stage="middle"] .card,
body[data-stage="middle"] .box,
body[data-stage="middle"] .panel,
body[data-stage="middle"] table {
    background: #fff;
    border: 2px solid #090d16;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
}

body[data-stage="primary"] th,
body[data-stage="primary"] button.primary {
    background: #090d16;
    color: #fbcfe8;
    border-color: #ec4899;
}

body[data-stage="middle"] th,
body[data-stage="middle"] button.primary {
    background: #090d16;
    color: #ecfccb;
    border-color: #a3e635;
}

.theme-switcher-bar {
    display: inline-flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin: 12px auto 0;
    padding: 7px 10px;
    border-radius: 16px;
    background: rgba(9, 13, 22, 0.86);
    border: 1.5px solid rgba(255, 255, 255, 0.22);
}

.theme-pill-btn {
    border: 1.5px solid transparent;
    border-radius: 10px;
    padding: 6px 13px;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    background: #1e293b;
    color: #f8fafc;
    transition: transform 0.15s ease, background 0.15s ease;
}

.theme-pill-btn:hover { transform: translateY(-1px); }

.theme-pill-btn[data-theme-choice="all"].active {
    border-color: #60a5fa;
    background: #0d47a1;
    color: #fff;
}

.theme-pill-btn[data-theme-choice="primary"].active {
    border-color: #f472b6;
    background: #9d174d;
    color: #fdf2f8;
}

.theme-pill-btn[data-theme-choice="middle"].active {
    border-color: #a3e635;
    background: #365314;
    color: #f7fee7;
}

[data-row-stage="primary"] {
    border-right: 5px solid #ec4899;
    background: #fdf2f8;
}

[data-row-stage="middle"] {
    border-right: 5px solid #84cc16;
    background: #f7fee7;
}

@media print {
    .btn, .pill, .tasamuh-bridge-btn, .theme-switcher-bar { display: none !important; }
}
