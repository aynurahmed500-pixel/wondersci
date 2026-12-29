
function toggleMenu() {
  var menu = document.getElementById("menu");
  menu.classList.toggle("active");
}

const elements = document.querySelectorAll(".fade-in");

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        }
    });
});

elements.forEach(element => {
    observer.observe(element);
});
async function applyFeatureFlags() {
    try {
        const res = await fetch("/api/features");
        if (!res.ok) return;
        const features = await res.json();

        const promoBanner = document.getElementById("promoBanner");
        if (promoBanner) {
            promoBanner.style.display = features.enablePromoBanner ? "block" : "none";
        }
    } catch (e) {
        console.error("Грешка при зареждане на Feature Flags:", e);
    }
}

applyFeatureFlags();

document.addEventListener("DOMContentLoaded", () => {
    const nlForm = document.getElementById("newsletterForm");
    if (!nlForm) return;

    nlForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const emailInput = document.getElementById("newsletterEmail");
        const status = document.getElementById("newsletterStatus");
        status.textContent = "Записване...";

        try {
            const res = await fetch("/api/newsletter/subscribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: emailInput.value.trim() })
            });
            const data = await res.json();
            status.textContent = data.message;
            if (res.ok) nlForm.reset();
        } catch {
            status.textContent = "Грешка при връзка със сървъра.";
        }
    });
});

// Изскачащ прозорец (Pop-up) за абонамент за бюлетина
document.addEventListener("DOMContentLoaded", () => {
    // Ако потребителят вече е избрал "Не показвай повече" или вече се е абонирал, не го показваме
    if (localStorage.getItem("wondersci_hide_nl_popup") === "true") return;

    // Показваме поп-ъпа 2.5 секунди след влизане в сайта
    setTimeout(() => {
        if (document.getElementById("nlPopupOverlay")) return;

        const overlay = document.createElement("div");
        overlay.id = "nlPopupOverlay";
        overlay.style.cssText = `
            position: fixed; inset: 0; background: rgba(15, 23, 42, 0.65);
            display: flex; align-items: center; justify-content: center;
            z-index: 9999; padding: 16px; backdrop-filter: blur(3px);
        `;

        overlay.innerHTML = `
            <div style="background: #ffffff; max-width: 420px; width: 100%; border-radius: 20px; padding: 28px 24px; position: relative; box-shadow: 0 20px 40px rgba(0,0,0,0.25); text-align: center; font-family: inherit;">
                <button type="button" id="nlPopupClose" aria-label="Затвори" style="position: absolute; top: 14px; right: 16px; background: none; border: none; font-size: 1.4rem; cursor: pointer; color: #64748b;">✕</button>
                <div style="font-size: 2.5rem; margin-bottom: 8px;">🧪</div>
                <h2 style="margin: 0 0 8px; color: #0f172a; font-size: 1.4rem;">Присъедини се към WonderSci!</h2>
                <p style="margin: 0 0 18px; color: #475569; font-size: 0.95rem; line-height: 1.5;">
                    Абонирай се за научния ни бюлетин и вземи промо код <strong>SCIENCE20</strong> за <strong>20% отстъпка</strong> при първа поръчка!
                </p>
                <form id="nlPopupForm" style="display: flex; flex-direction: column; gap: 10px;">
                    <input type="email" id="nlPopupEmail" required placeholder="Въведи твоя имейл..." style="padding: 12px; border-radius: 10px; border: 1.5px solid #cbd5e1; font-size: 1rem;">
                    <label style="font-size: 0.8rem; color: #475569; display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer;">
                        <input type="checkbox" required>
                        <span>Съгласен съм с <a href="politika.html" style="color: #2563eb;">Политиката за поверителност</a></span>
                    </label>
                    <button type="submit" style="padding: 12px; border-radius: 10px; border: none; background: linear-gradient(135deg, #2563eb, #7c3aed); color: white; font-weight: 700; font-size: 1rem; cursor: pointer;">Абонирай ме</button>
                </form>
                <p id="nlPopupStatus" style="font-size: 0.88rem; margin: 10px 0 0; font-weight: 600;"></p>
                <button type="button" id="nlDontShowAgain" style="margin-top: 14px; background: none; border: none; color: #94a3b8; font-size: 0.82rem; text-decoration: underline; cursor: pointer;">
                    Не показвай повече
                </button>
            </div>
        `;

        document.body.appendChild(overlay);

        const closePopup = () => overlay.remove();

        document.getElementById("nlPopupClose").addEventListener("click", closePopup);
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) closePopup();
        });

        document.getElementById("nlDontShowAgain").addEventListener("click", () => {
            localStorage.setItem("wondersci_hide_nl_popup", "true");
            closePopup();
        });

        document.getElementById("nlPopupForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const email = document.getElementById("nlPopupEmail").value.trim();
            const status = document.getElementById("nlPopupStatus");
            status.style.color = "#2563eb";
            status.textContent = "Записване...";

            try {
                const res = await fetch("/api/newsletter/subscribe", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email })
                });
                const data = await res.json();
                if (res.ok) {
                    status.style.color = "#16a34a";
                    status.textContent = "✓ " + data.message;
                    localStorage.setItem("wondersci_hide_nl_popup", "true");
                    setTimeout(closePopup, 2000);
                } else {
                    status.style.color = "#dc2626";
                    status.textContent = data.message;
                }
            } catch {
                status.style.color = "#dc2626";
                status.textContent = "Грешка при връзка със сървъра.";
            }
        });
    }, 2500);
});



document.addEventListener("DOMContentLoaded", () => {
    if (sessionStorage.getItem("wondersci_cf_verified") === "true") return;

    const SITE_KEY = "0x4AAAAAAG_jodn7U4DUxOM8";

    const gate = document.createElement("div");
    gate.id = "cfGateOverlay";
    gate.style.cssText = `
        position: fixed; inset: 0; background: #0f172a;
        display: flex; align-items: center; justify-content: center;
        z-index: 99999; padding: 16px;
    `;
    gate.innerHTML = `
        <div style="background: #ffffff; max-width: 390px; width: 100%; border-radius: 18px; padding: 28px 22px; text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,0.4);">
            <h2 style="margin: 0 0 8px; color: #0f172a; font-size: 1.3rem;">Проверка за сигурност</h2>
            <p style="margin: 0 0 18px; color: #475569; font-size: 0.92rem;">Потвърди, че не си бот, за да влезеш в WonderSci.</p>
            <div id="cfTurnstileBox" style="display: flex; justify-content: center; min-height: 65px;"></div>
            <p id="cfGateStatus" style="margin: 12px 0 0; font-size: 0.85rem; color: #dc2626;"></p>
        </div>
    `;
    document.body.appendChild(gate);

    window.onWonderSciTurnstileLoad = () => {
        window.turnstile.render("#cfTurnstileBox", {
            sitekey: SITE_KEY,
            theme: "light",
            callback: async (token) => {
                const status = document.getElementById("cfGateStatus");
                try {
                    const res = await fetch("/api/verify-turnstile", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ token })
                    });
                    if (res.ok) {
                        sessionStorage.setItem("wondersci_cf_verified", "true");
                        gate.remove();
                    } else {
                        status.textContent = "Неуспешна проверка. Презареди страницата.";
                    }
                } catch {
                    status.textContent = "Грешка при връзка със сървъра.";
                }
            }
        });
    };

    const script = document.createElement("script");
    script.src = "https" + "://challenges.cloudflare" + ".com/turnstile/v0/api.js?render=explicit&onload=onWonderSciTurnstileLoad";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
});

// Регистрация на PWA (Web App Manifest + Service Worker)
if (!document.querySelector('link[rel="manifest"]')) {
    const manifestLink = document.createElement("link");
    manifestLink.rel = "manifest";
    manifestLink.href = "/manifest.json";
    document.head.appendChild(manifestLink);
}

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
    });
}
