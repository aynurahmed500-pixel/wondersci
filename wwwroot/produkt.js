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



function surce() { window.location.href = "lyubimi.html"; }
function kolichka() { window.location.href = "kolichka.html"; }
function ikona() { window.location.href = "profil.html"; }

const categoryNames = {
    chemistry: "Химия",
    physics: "Физика",
    nature: "Природа",
    crystals: "Кристали"
};

document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id") || "";
    const loader = document.getElementById("productLoader");
    const container = document.getElementById("productContainer");

    try {
        const res = await fetch("/products");
        const data = await res.json();

        const products = data.map((p, index) => {
            const rawCat = p.category || p.Category || "";
            const catKey = rawCat.toLowerCase();
            const prodName = p.name || p.Name || `Продукт ${index + 1}`;
            return {
                id: String(p.id ?? p.Id ?? p.ID ?? p.product_id ?? prodName),
                name: prodName,
                category: catKey,
                categoryName: categoryNames[catKey] || rawCat || "Наука",
                description: p.description || p.Description || "",
                price: Number(p.price ?? p.Price) || 0,
                image: p.image || p.Image || "🧪"
            };
        });

        const product = products.find(p => String(p.id) === String(productId)) || products[0];

        if (!product) {
            loader.textContent = "Продуктът не беше намерен.";
            return;
        }

        document.title = `${product.name} | WonderSci`;
        document.getElementById("prodTitle").textContent = product.name;
        document.getElementById("prodPrice").textContent = `${product.price.toFixed(2).replace(".", ",")} лв.`;
        document.getElementById("prodDesc").textContent = product.description;
        document.getElementById("prodCategoryBadge").textContent = product.categoryName;

        const visualBox = document.getElementById("prodVisual");
        if (product.image && (product.image.startsWith("http") || /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(product.image))) {
            visualBox.innerHTML = `<img src="${product.image}" alt="${product.name}">`;
        } else {
            visualBox.textContent = product.image || "🧪";
        }

        loader.hidden = true;
        container.hidden = false;

        document.getElementById("addToCartBtn").addEventListener("click", () => {
            const cart = JSON.parse(localStorage.getItem("wondersci_cart") || "[]");
            const existing = cart.find(item => String(item.id) === String(product.id));
            if (existing) {
                existing.quantity = (existing.quantity || 1) + 1;
            } else {
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    quantity: 1
                });
            }
            localStorage.setItem("wondersci_cart", JSON.stringify(cart));
            document.getElementById("prodActionStatus").textContent = `✓ „${product.name}“ беше добавен в количката!`;
        });

        document.getElementById("addToFavBtn").addEventListener("click", () => {
            const favs = JSON.parse(localStorage.getItem("wondersci_favorites") || "[]");
            if (!favs.some(f => String(f.id) === String(product.id))) {
                favs.push(product);
                localStorage.setItem("wondersci_favorites", JSON.stringify(favs));
            }
            document.getElementById("prodActionStatus").textContent = `❤️ „${product.name}“ е запазен в любими!`;
        });
    } catch {
        loader.textContent = "Грешка при зареждане на данните от сървъра.";
    }
});

function injectProductJsonLd(product) {
    const old = document.getElementById("wondersci-jsonld");
    if (old) old.remove();

    const data = {
        "@context": "https" + "://schema" + ".org",
        "@type": "Product",
        name: product.name,
        description: product.description,
        category: product.categoryName,
        brand: {
            "@type": "Brand",
            name: "WonderSci"
        },
        url: window.location.href,
        offers: {
            "@type": "Offer",
            price: Number(product.price).toFixed(2),
            priceCurrency: "EUR",
            availability: "https" + "://schema" + ".org/InStock",
            url: window.location.href
        }
    };

    if (product.image && product.image.startsWith("http")) {
        data.image = product.image;
    }

    const script = document.createElement("script");
    script.id = "wondersci-jsonld";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
}
