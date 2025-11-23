let PRODUCTS = [];

const productsGrid = document.getElementById('productsGrid');
const sortSelect = document.getElementById('sortSelect');
const searchInput = document.getElementById('searchInput');
const openCartBtn = document.getElementById('openCartBtn');
const cartPanel = document.getElementById('cartPanel');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const modal = document.getElementById('productModal');
const modalImg = document.getElementById('modalImg');
const modalTitle = document.getElementById('modalTitle');
const modalPrice = document.getElementById('modalPrice');
const modalDesc = document.getElementById('modalDesc');
const modalQty = document.getElementById('modalQty');
const addToCartModal = document.getElementById('addToCartModal');
const closeModal = document.getElementById('closeModal');

let CART = JSON.parse(localStorage.getItem('hudaCart') || '{}');

// -------- CART FUNCTIONS --------
function saveCart() {
  localStorage.setItem('hudaCart', JSON.stringify(CART));
  renderCart();
}

function addToCart(id, qty = 1) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  if (!CART[id]) CART[id] = { ...p, qty: 0 };
  CART[id].qty += qty;
  saveCart();
  closeModalFunc();
}

function renderCart() {
  const items = Object.values(CART);
  if (items.length === 0) {
    cartItemsEl.innerHTML = `<p>السلة فارغة</p>`;
    cartTotalEl.textContent = 0;
    document.getElementById('cartCount').textContent = 0;
    return;
  }

  cartItemsEl.innerHTML = items.map(it => `
    <div class="cart-item" data-id="${it.id}">
      <div style="flex:1">${it.name}</div>
      <input type="number" min="1" value="${it.qty}" class="cart-qty">
      <div>${it.price * it.qty} ج.م</div>
      <button class="btn outline btn-remove">حذف</button>
    </div>
  `).join('');

  document.querySelectorAll('.cart-qty').forEach(input => {
    input.addEventListener('change', e => {
      const id = e.target.closest('.cart-item').dataset.id;
      CART[id].qty = Math.max(1, Number(e.target.value));
      saveCart();
    });
  });

  document.querySelectorAll('.btn-remove').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.target.closest('.cart-item').dataset.id;
      delete CART[id];
      saveCart();
    });
  });

  cartTotalEl.textContent = items.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('cartCount').textContent = items.reduce((s, i) => s + i.qty, 0);
}

// -------- PRODUCTS --------
function renderProducts(list = PRODUCTS) {
  productsGrid.innerHTML = list.map(p => `
    <div class="card" onclick="openProduct(${p.id})">
      <img src="${p.img}">
      <h4>${p.name}</h4>
      <div class="price">${p.price} ج.م</div>
      <div class="card-actions">
        <button class="btn primary" onclick="event.stopPropagation(); openProduct(${p.id})">عرض</button>
        <button class="btn outline" onclick="event.stopPropagation(); addToCart(${p.id})">أضف للسلة</button>
      </div>
    </div>
  `).join('');
}

searchInput.addEventListener("input", () => filterAndSortProducts());

function openProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  modal.style.display = 'flex';
  modalImg.src = p.img;
  modalTitle.textContent = p.name;
  modalPrice.textContent = p.price + " ج.م";
  modalDesc.textContent = p.desc;
  modalQty.value = 1;
  addToCartModal.onclick = () => addToCart(p.id, Number(modalQty.value));
}

function closeModalFunc() {
  modal.style.display = 'none';
}

closeModal.addEventListener('click', closeModalFunc);
openCartBtn.addEventListener('click', () => cartPanel.classList.toggle('open'));

// -------- LOAD PRODUCTS FROM SHEETY --------
async function loadProducts() {
  const apiUrl = encodeURI("https://api.sheety.co/e5f42c6a1510007d10970f8672a067dd/داتا تجربة/medicinesPrices");
  const res = await fetch(apiUrl);
  const data = await res.json();

  PRODUCTS = data.medicinesPrices.map((item, index) => ({
    id: item.id || index + 1,
    name: item.medicine,
    price: parseFloat(item.price),
    img: item.image || "https://via.placeholder.com/300x200?text=Product",
    desc: item.desc || "لا يوجد وصف"
  }));

  filterAndSortProducts();
}

function filterAndSortProducts() {
  let filtered = PRODUCTS.filter(p => 
    p.name.toLowerCase().includes(searchInput.value.toLowerCase()) ||
    p.desc.toLowerCase().includes(searchInput.value.toLowerCase()) ||
    String(p.price).includes(searchInput.value)
  );

  const sortValue = sortSelect.value;
  if (sortValue === "price-asc") filtered.sort((a,b) => a.price - b.price);
  if (sortValue === "price-desc") filtered.sort((a,b) => b.price - a.price);

  renderProducts(filtered);
}

sortSelect.addEventListener("change", () => filterAndSortProducts());

loadProducts();
renderCart();

// -------- CONTACT FORM VIA WHATSAPP --------
document.getElementById("contactForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const message = document.getElementById("message").value;

    const fullMessage = `رسالة جديدة من موقع الهدي المحمدي\n\nالاسم: ${name}\nالبريد الإلكتروني: ${email}\nالرسالة: ${message}`;

    const phoneNumber = "201033673153"; // WhatsApp number
    const waUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(fullMessage)}`;

    window.open(waUrl, "_blank");
    alert("سيتم فتح WhatsApp لإرسال رسالتك!");
    this.reset();
});
