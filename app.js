function makeInput(slotId, id, type, placeholder, readonly) {
  const el = document.createElement('input');
  el.id = id;
  el.type = type;
  el.className = 'field';
  if (placeholder) el.placeholder = placeholder;
  if (readonly) el.readOnly = true;
  document.getElementById(slotId).appendChild(el);
}

makeInput('slot-username', 'username', 'text', '@username', false);
makeInput('slot-promo', 'promo-input', 'text', 'Введите промокод...', false);
makeInput('slot-login-phone', 'login-phone', 'tel', '+7 (999) 000-00-00', false);
makeInput('slot-login-code', 'login-code', 'number', '0000', false);
makeInput('slot-prof-nick', 'prof-nick', 'text', 'Ваш ник или @username', false);
makeInput('slot-prof-phone', 'prof-phone', 'text', '', true);
makeInput('slot-prof-email', 'prof-email', 'email', 'example@mail.ru', false);
makeInput('slot-prof-bday', 'prof-bday', 'date', '', false);

const fileInput = document.createElement('input');
fileInput.id = 'avatar-file';
fileInput.type = 'file';
fileInput.accept = 'image/*';
fileInput.style.display = 'none';
fileInput.onchange = uploadAvatar;
document.getElementById('slot-avatar-file').appendChild(fileInput);

let currentItem = '50 Stars';
let basePrice = 85;
let discountPercent = 0;
let activePromoName = '';
let generatedCode = '';
if (window.Telegram && window.Telegram.WebApp) {
  window.Telegram.WebApp.ready();
  window.Telegram.WebApp.expand();
}

checkAuthState();

function switchPage(page, el) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  el.classList.add('active');

  ['page-shop', 'page-cart', 'page-promo', 'page-profile'].forEach(id => {
    const p = document.getElementById(id);
    p.classList.add('hidden');
    p.classList.remove('animate-tab');
  });

  document.getElementById('checkout-bar').classList.add('hidden');

  const target = document.getElementById('page-' + page);
  target.classList.remove('hidden');
  void target.offsetWidth;
  target.classList.add('animate-tab');

  if (page === 'cart') renderCart();
  if (page === 'shop') {
    document.getElementById('checkout-bar').classList.remove('hidden');
  }
}


function switchCategory(type, el) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');

  const starsSec = document.getElementById('stars-section');
  const premSec = document.getElementById('premium-section');
  starsSec.classList.remove('animate-tab');
  premSec.classList.remove('animate-tab');

  if (type === 'stars') {
    starsSec.classList.remove('hidden');
    premSec.classList.add('hidden');
    void starsSec.offsetWidth;
    starsSec.classList.add('animate-tab');
    selectItem(document.querySelector('#stars-section .card'), '50 Stars', 85);
  } else {
    starsSec.classList.add('hidden');
    premSec.classList.remove('hidden');
    void premSec.offsetWidth;
    premSec.classList.add('animate-tab');
        selectItem(document.querySelector('#premium-section .card'), 'Telegram Premium 1 мес.', 359);
  }
}
function selectItem(card, name, price) {
      document.querySelectorAll('.card').forEach(c => c.classList.remove('selected'));

  card.classList.add('selected');
  currentItem = name;
  basePrice = price;
  updateTotalDisplay();
}

function updateTotalDisplay() {
  const nameEl = document.getElementById('selected-name');
  const oldPriceEl = document.getElementById('old-price');
  const finalPriceEl = document.getElementById('selected-price');

  if (nameEl) nameEl.innerText = currentItem;

  if (discountPercent > 0) {
    const discounted = Math.round(basePrice * (1 - discountPercent / 100));
    if (oldPriceEl) {
      oldPriceEl.innerText = basePrice + ' ₽';
      oldPriceEl.classList.remove('hidden');
    }
    if (finalPriceEl) finalPriceEl.innerText = discounted + ' ₽';
  } else {
    if (oldPriceEl) oldPriceEl.classList.add('hidden');
    if (finalPriceEl) finalPriceEl.innerText = basePrice + ' ₽';
  }
}
function applyPromo() {
  const code = document.getElementById('promo-input').value.trim().toLowerCase();
  const statusEl = document.getElementById('promo-status');
  const now = new Date();

  if (code === 'новыйгод' || code === '2027') {
    if (localStorage.getItem('tgstark_ny_used') === 'true') {
      discountPercent = 0;
      activePromoName = '';
      statusEl.className = 'promo-msg error';
      statusEl.innerText = '❌ Вы уже использовали этот новогодний промокод!';
    } else if (now.getMonth() === 0 && (now.getDate() === 1 || now.getDate() === 2)) {
      discountPercent = 15;
      activePromoName = 'НОВЫЙГОД (-15%)';
      statusEl.className = 'promo-msg success';
      statusEl.innerText = '🎄 Новогодний промокод активирован! Скидка 15% (действует 1 раз).';
    } else {
      discountPercent = 0;
      activePromoName = '';
      statusEl.className = 'promo-msg error';
      statusEl.innerText = '❌ Новогодний промокод действует только 1 и 2 января.';
    }
  } else if (code === 'весна') {
    if (now.getMonth() === 1 && now.getDate() >= 1 && now.getDate() <= 5) {
      discountPercent = 10;
      activePromoName = 'ВЕСНА (-10%)';
      statusEl.className = 'promo-msg success';
      statusEl.innerText = '✅ Промокод «Весна» активирован! Скидка 10% применена.';
    } else {
      discountPercent = 0;
      activePromoName = '';
      statusEl.className = 'promo-msg error';
      statusEl.innerText = '❌ Промокод «Весна» действует только с 1 по 5 февраля.';
    }
  } else {
    discountPercent = 0;
    activePromoName = '';
    statusEl.className = 'promo-msg error';
    statusEl.innerText = '❌ Неверный промокод.';
  }
  updateTotalDisplay();
}


function sendSmsCode() {
  const phone = document.getElementById('login-phone').value.trim();
  if (phone.length < 10) { alert('Введите корректный номер телефона!'); return; }
  generatedCode = Math.floor(1000 + Math.random() * 9000).toString();
  alert('Ваш код подтверждения для входа в TgStark: ' + generatedCode);
  document.getElementById('step-phone').classList.add('hidden');
  document.getElementById('step-code').classList.remove('hidden');
}

function verifySmsCode() {
  if (document.getElementById('login-code').value.trim() === generatedCode) {
    const userData = JSON.parse(localStorage.getItem('tgstark_user') || '{}');
    userData.phone = document.getElementById('login-phone').value.trim();
    userData.loggedIn = true;
    localStorage.setItem('tgstark_user', JSON.stringify(userData));
    checkAuthState();
  } else { alert('Неверный код подтверждения!'); }
}

function resetAuth() {
  document.getElementById('step-phone').classList.remove('hidden');
  document.getElementById('step-code').classList.add('hidden');
}

function checkAuthState() {
  try {
    const userData = JSON.parse(localStorage.getItem('tgstark_user') || '{}');
    if (userData && userData.loggedIn) {
      document.getElementById('auth-screen').classList.add('hidden');
      document.getElementById('profile-screen').classList.remove('hidden');
      document.getElementById('prof-phone').value = userData.phone || '';
      document.getElementById('prof-nick').value = userData.nick || '';
      document.getElementById('prof-email').value = userData.email || '';
      document.getElementById('prof-bday').value = userData.bday || '';
      if (userData.avatar) {
        const img = document.createElement('img');
        img.src = userData.avatar;
        const preview = document.getElementById('avatar-preview');
        preview.innerHTML = '';
        preview.appendChild(img);
      }
      if (userData.nick && !document.getElementById('username').value) {
        document.getElementById('username').value = userData.nick;
      }
    } else {
      document.getElementById('auth-screen').classList.remove('hidden');
      document.getElementById('profile-screen').classList.add('hidden');
    }
  } catch (e) {
    localStorage.removeItem('tgstark_user');
  }
}

function uploadAvatar(event) {
  const file = event.target.files[0];
  if (!file) return;
    const reader = new FileReader();
  reader.onload = function(e) {
    const tempImg = new Image();
    tempImg.onload = function() {
      const canvas = document.createElement('canvas');
      canvas.width = 150;
      canvas.height = 150;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(tempImg, 0, 0, 150, 150);

      const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
      const img = document.createElement('img');
      img.src = compressedBase64;
      const preview = document.getElementById('avatar-preview');
      preview.innerHTML = '';
      preview.appendChild(img);

      const userData = JSON.parse(localStorage.getItem('tgstark_user') || '{}');
      userData.avatar = compressedBase64;
      localStorage.setItem('tgstark_user', JSON.stringify(userData));
    };
    tempImg.src = e.target.result;
  };
  reader.readAsDataURL(file);

}

function saveProfile() {
  const userData = JSON.parse(localStorage.getItem('tgstark_user') || '{}');
  userData.nick = document.getElementById('prof-nick').value.trim();
  userData.email = document.getElementById('prof-email').value.trim();
  userData.bday = document.getElementById('prof-bday').value;
  localStorage.setItem('tgstark_user', JSON.stringify(userData));
  alert('Данные профиля сохранены!');
}

function logout() {
  const userData = JSON.parse(localStorage.getItem('tgstark_user') || '{}');
    localStorage.removeItem('stark_tg_user');

  userData.loggedIn = false;
  localStorage.setItem('tgstark_user', JSON.stringify(userData));
  resetAuth();
  checkAuthState();
}
function submitOrder() {
  let user = document.getElementById('username').value.trim();
  if (!user) { alert('Пожалуйста, укажите ваш @username получателя!'); return; }
  if (!user.startsWith('@')) user = '@' + user;
  const finalPrice = discountPercent > 0 ? Math.round(basePrice * (1 - discountPercent / 100)) : basePrice;
  let text = 'Здравствуйте! Хочу оформить заказ в TgStark:\n\n📦 Товар: ' + currentItem + '\n💰 Сумма: ' + finalPrice + ' ₽\n👤 Получатель: ' + user;
  if (activePromoName) text += '\n🎟 Промокод: ' + activePromoName;
  const encodedText = encodeURIComponent(text);
const tgAppLink = `tg://resolve?domain=StarkVAdmin&text=${encodedText}`;
const webLink = 'https://' + 't.me/StarkVAdmin?text=' + encodedText;
  window.location.href = tgAppLink;
  setTimeout(() => {
    window.open(webLink, '_blank');
  }, 500);
}
let cart = JSON.parse(localStorage.getItem('tgstark_cart') || '[]');
updateCartBadge();

function saveCart() {
  localStorage.setItem('tgstark_cart', JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (badge) {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    badge.innerText = totalCount;
  }
}

function addToCart() {
  const existing = cart.find(item => item.name === currentItem);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name: currentItem, price: basePrice, qty: 1 });
  }
  saveCart();
  const btn = document.querySelector('.buy-btn');
  if (btn) {
    const oldText = btn.innerText;
    btn.innerText = 'Добавлено ✓';
    setTimeout(() => btn.innerText = oldText, 800);
  }
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

function renderCart() {
  const listEl = document.getElementById('cart-items-list');
  const emptyEl = document.getElementById('cart-empty-msg');
  const summaryEl = document.getElementById('cart-summary');
  const totalEl = document.getElementById('cart-total-price');
  if (!listEl) return;

  listEl.innerHTML = '';
  if (cart.length === 0) {
    emptyEl.classList.remove('hidden');
    summaryEl.classList.add('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  summaryEl.classList.remove('hidden');

  let rawTotal = 0;
  cart.forEach((item, idx) => {
    rawTotal += item.price * item.qty;
    const row = document.createElement('div');
    row.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #27272a;';
    row.innerHTML = `
      <div>
        <div style="font-weight:600; font-size:14px;">${item.name}</div>
        <div style="color:#a1a1aa; font-size:12px;">${item.price} ₽ × ${item.qty} шт. = ${item.price * item.qty} ₽</div>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <button type="button" onclick="changeQty(${idx}, -1)" style="width:28px; height:28px; border-radius:8px; border:none; background:#27272a; color:#fff; font-weight:700;">−</button>
        <span style="min-width:18px; text-align:center; font-weight:700;">${item.qty}</span>
        <button type="button" onclick="changeQty(${idx}, 1)" style="width:28px; height:28px; border-radius:8px; border:none; background:#ec4899; color:#fff; font-weight:700;">+</button>
      </div>
    `;
    listEl.appendChild(row);
  });

  const finalTotal = discountPercent > 0 ? Math.round(rawTotal * (1 - discountPercent / 100)) : rawTotal;
  totalEl.innerText = finalTotal + ' ₽' + (discountPercent > 0 ? ` (скидка ${discountPercent}%)` : '');
}

function submitCartOrder() {
  if (cart.length === 0) return;
  let user = document.getElementById('username').value.trim();
  if (!user) {
    alert('Пожалуйста, укажите ваш @username получателя во вкладке Магазин!');
    return;
  }
  if (!user.startsWith('@')) user = '@' + user;

  let rawTotal = 0;
  let itemsText = '';
  cart.forEach((item, i) => {
    const sum = item.price * item.qty;
    rawTotal += sum;
    itemsText += `${i + 1}. ${item.name} — ${item.qty} шт. (${sum} ₽)\n`;
  });

  const finalPrice = discountPercent > 0 ? Math.round(rawTotal * (1 - discountPercent / 100)) : rawTotal;
    const shortItems = cart.map(item => `${item.name} (${item.qty} шт.)`).join(', ');
  saveOrderToHistory(shortItems, finalPrice, user);
    if (activePromoName.includes('НОВЫЙГОД')) {
    localStorage.setItem('tgstark_ny_used', 'true');
    discountPercent = 0;
    activePromoName = '';
    updateTotalDisplay();
  }
    if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData) {
    const payload = {
      item: activePromoName ? `${shortItems} [Промокод: ${activePromoName}]` : shortItems,
      price: finalPrice,
      username: user
    };
    clearCart();
    window.Telegram.WebApp.sendData(JSON.stringify(payload));
    return;
  }


  let text = `Здравствуйте! Хочу оформить заказ в TgStark:\n\n📦 Товары:\n${itemsText}\n💰 Итого: ${finalPrice} ₽\n👤 Получатель: ${user}`;
  if (activePromoName) text += `\n🎟 Промокод: ${activePromoName}`;

  const encodedText = encodeURIComponent(text);
  const tgAppLink = `tg://resolve?domain=StarkVAdmin&text=${encodedText}`;
  const webLink = 'https://' + 't.me/StarkVAdmin?text=' + encodedText;

  window.location.href = tgAppLink;
  setTimeout(() => {
    window.open(webLink, '_blank');
  }, 500);
}
// === ПАДАЮЩИЙ СНЕГ ===
function createSnow() {
  const flakes = ['❄️', '❅', '•'];
  for (let i = 0; i < 18; i++) {
    const el = document.createElement('div');
    el.className = 'snowflake';
    el.innerText = flakes[i % flakes.length];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.animationDuration = (5 + Math.random() * 7) + 's';
    el.style.animationDelay = (Math.random() * 5) + 's';
    el.style.fontSize = (10 + Math.random() * 10) + 'px';
    document.body.appendChild(el);
  }
}
createSnow();

// === ИСТОРИЯ ЗАКАЗОВ ===
let orderHistory = JSON.parse(localStorage.getItem('tgstark_orders') || '[]');
renderOrderHistory();

function saveOrderToHistory(itemsSummary, totalRub, recipient) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('ru-RU') + ' в ' + now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  orderHistory.unshift({
    date: dateStr,
    items: itemsSummary,
    total: totalRub,
    user: recipient
  });
  localStorage.setItem('tgstark_orders', JSON.stringify(orderHistory));
  renderOrderHistory();
    if (typeof showSuccessScreen === 'function') {
    showSuccessScreen(itemsSummary, recipient, totalRub + ' ₽');
  }

}

function clearOrderHistory() {
  if (!confirm('Очистить историю ваших заказов?')) return;
  orderHistory = [];
  localStorage.setItem('tgstark_orders', '[]');
  renderOrderHistory();
}

function renderOrderHistory() {
  const container = document.getElementById('order-history-list');
  if (!container) return;
  container.innerHTML = '';
  if (orderHistory.length === 0) {
    container.innerHTML = '<div style="color: #a1a1aa; font-size: 13px; text-align: center; padding: 14px 0;">У вас пока нет оформленных заказов 🎁</div>';
    return;
  }
  orderHistory.forEach(ord => {
    const card = document.createElement('div');
    card.style.cssText = 'background: rgba(9, 9, 11, 0.6); border: 1px solid #27272a; border-radius: 12px; padding: 10px 12px; margin-bottom: 8px;';
    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; font-size: 11px; color: #a1a1aa; margin-bottom: 4px;">
        <span>📅 ${ord.date}</span>
        <span style="color: #fbbf24; font-weight: 700;">${ord.total} ₽</span>
      </div>
      <div style="font-size: 13px; font-weight: 600; color: #fff; margin-bottom: 3px;">${ord.items}</div>
      <div style="font-size: 12px; color: #ec4899;">Получатель: ${ord.user}</div>
    `;
    container.appendChild(card);
  });
}
