// --- CART LOGIC ---
window.cart = window.cart || {}; // use same cart object

function addToCart(name, price, quantity = 1) {
    if (window.cart[name]) {
        window.cart[name].quantity += quantity;
    } else {
        window.cart[name] = { price, quantity };
    }
    updateCartUI();
}

function increaseQuantity(name) {
    if (window.cart[name]) {
        window.cart[name].quantity += 1;
        updateCartUI();
    }
}

function decreaseQuantity(name) {
    if (window.cart[name]) {
        window.cart[name].quantity -= 1;
        if (window.cart[name].quantity <= 0) delete window.cart[name];
        updateCartUI();
    }
}

// --- UPDATE CART UI ---
function updateCartUI() {
    const cartList = document.getElementById("cart-items");
    const totalEl = document.getElementById("total");
    const countEl = document.getElementById("cart-count");

    if (!cartList || !totalEl || !countEl) return;

    const keys = Object.keys(window.cart);

    cartList.innerHTML = "";

    if (keys.length === 0) {
        const li = document.createElement("li");
        li.textContent = "لا يوجد منتجات بعد";
        cartList.appendChild(li);
        totalEl.textContent = "0";
        countEl.textContent = "0";
        return;
    }

    keys.forEach(key => {
        const item = window.cart[key];
        const li = document.createElement("li");
        li.textContent = `${key} × ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`;

        const btnDecrease = document.createElement("button");
        btnDecrease.textContent = "−";
        btnDecrease.addEventListener("click", () => decreaseQuantity(key));

        const btnIncrease = document.createElement("button");
        btnIncrease.textContent = "+";
        btnIncrease.addEventListener("click", () => increaseQuantity(key));

        li.appendChild(btnDecrease);
        li.appendChild(btnIncrease);
        cartList.appendChild(li);
    });

    const totalAmount = keys.reduce((sum, k) => sum + window.cart[k].price * window.cart[k].quantity, 0);
    totalEl.textContent = totalAmount.toFixed(2);
    const totalCount = keys.reduce((sum, k) => sum + window.cart[k].quantity, 0);
    countEl.textContent = totalCount;
}

// --- LOAD PRODUCTS FROM SHEETY ---
async function loadProducts() {
    try {
        const response = await fetch(
            "https://api.sheety.co/e5f42c6a1510007d10970f8672a067dd/داتا تجربة/medicinesPrices"
        );
        const data = await response.json();
        const products = data.medicinesPrices || [];

        const container = document.querySelector(".product-grid");
        container.innerHTML = "";

        products.forEach(product => {
            const name = product.medicine;
            const price = parseFloat(product.price);

            const div = document.createElement("div");
            div.classList.add("product-card");

            div.innerHTML = `
                <h3>${name}</h3>
                <p>Price: $${price.toFixed(2)}</p>
                <button>Add to Cart</button>
            `;
            div.querySelector("button").addEventListener("click", () => addToCart(name, price));

            container.appendChild(div);
        });
    } catch (error) {
        console.error("Error loading products:", error);
    }
}

// --- CHECKOUT ---
document.getElementById("checkout").addEventListener("click", async () => {
    const keys = Object.keys(window.cart);
    if (keys.length === 0) {
        alert("Cart is empty!");
        return;
    }

    const usernameInput = document.getElementById("username").value.trim();
    if (!usernameInput) {
        alert("Please enter your name before checkout.");
        return;
    }

    const totalAmount = keys.reduce((sum, k) => sum + window.cart[k].price * window.cart[k].quantity, 0);

    const data = {
        purchase: {
            username: usernameInput,
            price: totalAmount,
            items: keys.map(k => `${k} × ${window.cart[k].quantity}`).join(", "),
            timestamp: new Date().toLocaleString()
        }
    };

    try {
        const response = await fetch(
            "https://api.sheety.co/e5f42c6a1510007d10970f8672a067dd/داتا تجربة/purchase",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            }
        );

        if (response.ok) {
            alert("Invoice saved successfully!");
            window.cart = {};
            document.getElementById("username").value = "";
            updateCartUI();
        } else {
            alert("Error saving invoice.");
            console.log(await response.text());
        }
    } catch (error) {
        console.error(error);
        alert("Network error.");
    }
});

// --- NAVIGATION ---
function showSection(sectionId) {
    document.querySelectorAll("section").forEach(sec => sec.classList.remove("active"));
    const section = document.getElementById(sectionId);
    if (section) section.classList.add("active");
}

window.addEventListener("DOMContentLoaded", () => {
    loadProducts();
    updateCartUI();
});
