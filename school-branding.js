(function () {
    const LOGO_SRC = "./logo.png";
    const SCHOOL_NAME = "مدارس ورياض التسامح الخاصة";

    function ensureHeadIcons() {
        if (!document.querySelector('link[rel="manifest"]')) {
            const manifest = document.createElement("link");
            manifest.rel = "manifest";
            manifest.href = "manifest.json";
            document.head.appendChild(manifest);
        }

        ["icon", "shortcut icon", "apple-touch-icon"].forEach((rel) => {
            let link = document.querySelector(`link[rel="${rel}"]`);
            if (!link) {
                link = document.createElement("link");
                link.rel = rel;
                document.head.appendChild(link);
            }
            link.href = LOGO_SRC;
        });

        if (!document.querySelector('meta[name="theme-color"]')) {
            const meta = document.createElement("meta");
            meta.name = "theme-color";
            meta.content = "#1565c0";
            document.head.appendChild(meta);
        }
    }

    function applyBrandingStyle() {
        if (document.getElementById("tasamuh-branding-style")) return;
        const style = document.createElement("style");
        style.id = "tasamuh-branding-style";
        style.textContent = `
            img.tasamuh-logo {
                width: 64px;
                height: 64px;
                object-fit: contain;
                background: #ffffff;
                border-radius: 50%;
                padding: 4px;
                margin: 0 auto 8px;
                display: block;
                box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22);
            }
            .tasamuh-header-brand {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 6px;
            }
        `;
        document.head.appendChild(style);
    }

    function injectHeaderLogo() {
        const header = document.querySelector("header");
        if (!header) return;

        const existingImgs = header.querySelectorAll("img");
        if (existingImgs.length > 0) {
            existingImgs.forEach((img) => {
                img.src = LOGO_SRC;
                img.alt = `شعار ${SCHOOL_NAME}`;
                img.classList.add("tasamuh-logo");
            });
            return;
        }

        const logo = document.createElement("img");
        logo.src = LOGO_SRC;
        logo.alt = `شعار ${SCHOOL_NAME}`;
        logo.className = "tasamuh-logo";

        const heading = header.querySelector("h1, h2");
        if (heading) {
            header.insertBefore(logo, heading);
        } else {
            header.prepend(logo);
        }
    }

    function enableSmoothEntry() {
        document.body.style.transition = document.body.style.transition || "opacity 0.35s ease";
        if (!document.body.classList.contains("page-ready")) {
            requestAnimationFrame(() => {
                document.body.style.opacity = "1";
                document.body.classList.add("page-ready");
            });
        }
    }

    ensureHeadIcons();
    applyBrandingStyle();
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            injectHeaderLogo();
            enableSmoothEntry();
        });
    } else {
        injectHeaderLogo();
        enableSmoothEntry();
    }
})();
