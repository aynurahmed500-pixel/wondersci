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



const cart = JSON.parse(localStorage.getItem("wondersci_cart")) || [];

if (cart.length === 0) {
  window.location.href = "./katalog.html";
}

const summaryDiv = document.getElementById("orderSummaryItems");
const totalEl = document.getElementById("orderTotal");
const orderForm = document.getElementById("orderForm");
const submitBtn = document.getElementById("submitOrderBtn");

function formatPrice(price) {
  return price.toFixed(2).replace(".", ",") + " лв.";
}

let total = 0;
cart.forEach(item => {
  const itemSum = item.price * item.quantity;
  total += itemSum;

  const p = document.createElement("p");
  p.textContent = `${item.name} x ${item.quantity} бр. — ${formatPrice(itemSum)}`;
  summaryDiv.appendChild(p);
});

totalEl.textContent = formatPrice(total);

orderForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = "Изпращане...";

  const orderData = {
    customerName: document.getElementById("customerName").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    address: document.getElementById("address").value.trim(),
    totalPrice: total,
    items: cart
  };

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData)
    });

    if (response.ok) {
      localStorage.removeItem("wondersci_cart");
      alert("Благодарим! Поръчката ти беше приета успешно!");
      window.location.href = "./poruchki.html";
    } else {
      throw new Error("Грешка от сървъра");
    }
  } catch (err) {
    alert("Възникна грешка при изпращането. Опитай отново.");
    submitBtn.disabled = false;
    submitBtn.textContent = "Потвърди поръчката";
  }
});
function openCourierMap(courier) {
    const container = document.getElementById("courierMapContainer");
    const addressInput = document.getElementById("address") ||
                         document.getElementById("orderAddress") ||
                         document.querySelector("input[name='address']");
    if (!container) return;

    container.style.display = "block";

    if (courier === "speedy") {
        const speedyUrl =
            "https" +
            "://services.speedy" +
            ".bg/office_locator_widget_v2/office_locator.php" +
            "?lang=bg&showAddressForm=1&showOfficesList=1" +
            "&selectOfficeButtonCaption=" +
            encodeURIComponent("Изберете този офис");

        container.innerHTML = `<iframe id="frameOfficeLocator" name="frameOfficeLocator" src="${speedyUrl}" width="100%" height="480" style="border:1px solid #cbd5e1; border-radius:10px;" allow="geolocation"></iframe>`;
    } else if (courier === "boxnow") {
        const boxNowUrl =
            "https" +
            "://map.boxnow" +
            ".gr/iframe.html?countryCode=bg&language=bg&gps=yes&autoselect=yes";

        container.innerHTML = `<iframe src="${boxNowUrl}" width="100%" height="480" style="border:1px solid #cbd5e1; border-radius:10px;" allow="geolocation"></iframe>`;
    }
}

window.addEventListener("message", (event) => {
    const addressInput = document.getElementById("address") ||
                         document.getElementById("orderAddress") ||
                         document.querySelector("input[name='address']");
    if (!event.data || !addressInput) return;

    const data = typeof event.data === "string"
        ? (() => { try { return JSON.parse(event.data); } catch { return null; } })()
        : event.data;
    if (!data) return;

    if (data.boxnowLockerAddressLine1) {
        addressInput.value = `Box Now: ${data.boxnowLockerName || ""} - ${data.boxnowLockerAddressLine1} (${data.boxnowLockerPostalCode || ""})`;
    } else if (data.name) {
        const addrText = typeof data.address === "string"
            ? data.address
            : (data.address?.fullAddressString || data.address?.localAddressString || "");
        addressInput.value = `Speedy: ${data.name}${addrText ? " — " + addrText : ""}`;
    }
});

