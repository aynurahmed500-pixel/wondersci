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
        container.innerHTML = `<iframe src="https://speedy.bg" width="100%" height="420" style="border:1px solid #cbd5e1; border-radius:10px;" allow="geolocation"></iframe>`;
    } else if (courier === "boxnow") {
        container.innerHTML = `<iframe src="https://boxnow.bg" width="100%" height="420" style="border:1px solid #cbd5e1; border-radius:10px;" allow="geolocation"></iframe>`;
    }

    // Приемане на избрания офис/автомат от уиджета и попълване в полето за адрес
    window.addEventListener("message", (event) => {
        if (!event.data) return;
        const data = typeof event.data === "string" ? (() => { try { return JSON.parse(event.data); } catch { return null; } })() : event.data;
        if (!data) return;

        if (data.boxnowLockerAddressLine1 && addressInput) {
            addressInput.value = `Box Now: ${data.boxnowLockerName || ""} - ${data.boxnowLockerAddressLine1}`;
        } else if (data.name && addressInput) {
            addressInput.value = `Speedy: ${data.name} (${data.address || ""})`;
        }
    });
}
