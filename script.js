/* Datos de ejemplo: catálogo de libros */
const books = [
  { id: 'b1', title: 'Cien años de soledad', author: 'Gabriel García Márquez', price: 18.90, img: 'https://via.placeholder.com/160x220?text=Cien+años' },
  { id: 'b2', title: 'La sombra del viento', author: 'Carlos Ruiz Zafón', price: 14.50, img: 'https://via.placeholder.com/160x220?text=Sombra+del+Viento' },
  { id: 'b3', title: 'El principito', author: 'Antoine de Saint-Exupéry', price: 9.99, img: 'https://via.placeholder.com/160x220?text=Principito' },
  { id: 'b4', title: 'Sapiens', author: 'Yuval Noah Harari', price: 22.00, img: 'https://via.placeholder.com/160x220?text=Sapiens' },
  { id: 'b5', title: 'La tregua', author: 'Mario Benedetti', price: 11.75, img: 'https://via.placeholder.com/160x220?text=La+Tregua' },
  { id: 'b6', title: '1984', author: 'George Orwell', price: 12.30, img: 'https://via.placeholder.com/160x220?text=1984' }
];

// Estado del carrito (se guarda en localStorage)
let cart = JSON.parse(localStorage.getItem('cart:v1')) || {};

// Helpers
const formatPrice = p => `€${p.toFixed(2)}`;

// Render catálogo
function renderBooks(list = books){
  const container = document.getElementById('books');
  container.innerHTML = '';
  list.forEach(book => {
    const card = document.createElement('article');
    card.className = 'book-card';
    card.innerHTML = `
      <div class="book-cover"><img src="${book.img}" alt="Portada de ${book.title}"></div>
      <div class="book-title">${book.title}</div>
      <div class="book-author">${book.author}</div>
      <div class="book-price">${formatPrice(book.price)}</div>
      <div class="book-actions">
        <button class="btn" data-id="${book.id}" data-action="details">Detalles</button>
        <button class="add" data-id="${book.id}" data-action="add">Añadir</button>
      </div>
    `;
    container.appendChild(card);
  });
}

// Añadir al carrito
function addToCart(id){
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  updateCartCount();
}

function removeFromCart(id){
  delete cart[id];
  saveCart();
  renderCart();
  updateCartCount();
}

function changeQuantity(id, qty){
  if(qty <= 0) { removeFromCart(id); return; }
  cart[id] = qty;
  saveCart();
  renderCart();
  updateCartCount();
}

function saveCart(){
  localStorage.setItem('cart:v1', JSON.stringify(cart));
}

function getCartItems(){
  return Object.entries(cart).map(([id, qty]) => {
    const book = books.find(b => b.id === id);
    return { ...book, qty };
  });
}

function renderCart(){
  const itemsEl = document.getElementById('cart-items');
  itemsEl.innerHTML = '';
  const items = getCartItems();
  if(items.length === 0){
    itemsEl.innerHTML = '<p>Tu carrito está vacío.</p>';
  } else {
    items.forEach(it => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <img src="${it.img}" alt="${it.title}">
        <div class="meta">
          <div style="font-weight:600">${it.title}</div>
          <div style="color:#666;font-size:.9rem">${it.author}</div>
          <div style="margin-top:.25rem">${formatPrice(it.price)} × <input type="number" min="0" value="${it.qty}" data-id="${it.id}" class="qty" style="width:60px;margin-left:.5rem"></div>
        </div>
        <div style="text-align:right;font-weight:700">${formatPrice(it.price * it.qty)}</div>
      `;
      itemsEl.appendChild(div);
    });
  }
  // Total
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('cart-total').textContent = formatPrice(total);
}

function updateCartCount(){
  const count = Object.values(cart).reduce((s, n) => s + n, 0);
  document.getElementById('cart-count').textContent = count;
}

function toggleCart(open){
  const modal = document.getElementById('cart-modal');
  modal.setAttribute('aria-hidden', open ? 'false' : 'true');
}

function checkout(){
  const items = getCartItems();
  if(items.length === 0){ alert('Tu carrito está vacío.'); return; }
  // Mock checkout
  alert(`Gracias por tu compra. Total: ${document.getElementById('cart-total').textContent}`);
  cart = {};
  saveCart();
  renderCart();
  updateCartCount();
  toggleCart(false);
}

// Buscador simple
function setupSearch(){
  const input = document.getElementById('search');
  input.addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    if(!q) return renderBooks();
    const filtered = books.filter(b => (b.title + ' ' + b.author).toLowerCase().includes(q));
    renderBooks(filtered);
  });
}

// Delegación de eventos en el catálogo
function setupCatalogEvents(){
  document.getElementById('books').addEventListener('click', e => {
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if(action === 'add') addToCart(id);
    if(action === 'details') alert('Detalle: ' + (books.find(b => b.id === id)?.title || 'Desconocido'));
  });
}

// Eventos del carrito
function setupCartEvents(){
  document.getElementById('cart-btn').addEventListener('click', () => toggleCart(true));
  document.getElementById('close-cart').addEventListener('click', () => toggleCart(false));
  document.getElementById('checkout').addEventListener('click', checkout);

  // Cambios en cantidades (delegación)
  document.getElementById('cart-items').addEventListener('change', e => {
    if(e.target.classList.contains('qty')){
      const id = e.target.dataset.id;
      const qty = parseInt(e.target.value || '0', 10);
      changeQuantity(id, qty);
    }
  });
}

// Inicialización
function init(){
  document.getElementById('year').textContent = new Date().getFullYear();
  renderBooks();
  renderCart();
  updateCartCount();
  setupSearch();
  setupCatalogEvents();
  setupCartEvents();
}

window.addEventListener('DOMContentLoaded', init);
