// Productos disponibles y sus precios
const products = {
  'pastel-chico': { name: 'Pastel de cumpleaños chico', price: 380 },
  'pastel-grande': { name: 'Pastel de cumpleaños grande', price: 450 },
  'wooffins': { name: 'Wooffins grandes (6 piezas)', price: 120 },
  'mini-wooffins': { name: 'Mini Wooffins (20 piezas)', price: 90 },
  'galletas': { name: 'Galletas (bolsa de 100 g)', price: 70 }
};

const cart = {};
const cartItems = document.querySelector('#cart-items');
const cartTotal = document.querySelector('#cart-total');
const dateInput = document.querySelector('#delivery-date');
const whatsappButton = document.querySelector('#whatsapp-button');
const formMessage = document.querySelector('#form-message');

// Formatea precios en pesos mexicanos
const money = amount => new Intl.NumberFormat('es-MX', {
  style: 'currency', currency: 'MXN', maximumFractionDigits: 0
}).format(amount);

// Evita elegir una fecha con menos de tres días de anticipación
function setMinimumDate() {
  const minimum = new Date();
  minimum.setDate(minimum.getDate() + 3);
  const localDate = new Date(minimum.getTime() - minimum.getTimezoneOffset() * 60000);
  dateInput.min = localDate.toISOString().slice(0, 10);
}

// Dibuja los productos elegidos y actualiza el total
function renderCart() {
  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  const total = entries.reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
  cartTotal.textContent = money(total);

  if (!entries.length) {
    cartItems.innerHTML = '<p class="empty-cart">Tu pedido está vacío.<br>Agrega productos del menú para continuar.<br><a href="#catalogo">Explorar el menú ↑</a></p>';
    whatsappButton.classList.add('is-empty');
    return;
  }

  whatsappButton.classList.remove('is-empty');
  cartItems.innerHTML = entries.map(([id, quantity]) => `
    <div class="cart-line">
      <span><span class="cart-name">${products[id].name}</span><span class="cart-unit">${money(products[id].price)} c/u</span></span>
      <span class="quantity"><button type="button" data-change="${id}" data-step="-1" aria-label="Quitar uno">−</button><b>${quantity}</b><button type="button" data-change="${id}" data-step="1" aria-label="Agregar uno">+</button></span>
    </div>`).join('');
  whatsappButton.disabled = false;
}

// Botones para agregar desde las tarjetas
 document.querySelectorAll('[data-add]').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.dataset.add;
    cart[id] = (cart[id] || 0) + 1;
    formMessage.textContent = `${products[id].name} agregado a tu pedido.`;
    renderCart();
    document.querySelector('#pedido').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});

// Controles para cambiar cantidades en el resumen
cartItems.addEventListener('click', event => {
  const button = event.target.closest('[data-change]');
  if (!button) return;
  const id = button.dataset.change;
  cart[id] += Number(button.dataset.step);
  if (cart[id] <= 0) delete cart[id];
  formMessage.textContent = '';
  renderCart();
});

// Prepara un mensaje con el pedido y abre WhatsApp
whatsappButton.addEventListener('click', () => {
  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  if (!entries.length) {
    formMessage.textContent = 'Tu pedido está vacío. Agrega al menos un producto para continuar.';
    document.querySelector('#catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (!dateInput.value) {
    formMessage.textContent = 'Elige la fecha de entrega para continuar.';
    dateInput.focus();
    return;
  }

  const chosenDate = new Date(`${dateInput.value}T12:00:00`).toLocaleDateString('es-MX', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
  const total = entries.reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
  const lines = entries.map(([id, quantity]) => `• ${quantity} × ${products[id].name} — ${money(products[id].price * quantity)}`);
  const deposit = money(total * 0.5);
  const message = [
    '¡Hola, Woof & Meow! Quiero agendar este pedido:',
    '', ...lines, '',
    `Día de entrega: ${chosenDate}`,
    `Total estimado: ${money(total)}`,
    `Anticipo del 50%: ${deposit}`,
    '', '¿Me ayudan a personalizar la celebración?'
  ].join('\n');
  const whatsappUrl = `https://wa.me/525527237868?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank', 'noopener');
});

setMinimumDate();
renderCart();
