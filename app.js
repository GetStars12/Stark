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

checkAuthState();

function switchPage(page, el) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  el.classList.add('active');

  ['page-shop', 'page-promo', 'page-profile'].forEach(id => {
    const p = document.getElementById(id);
    p.classList.add('hidden');
    p.classList.remove('animate-tab');
  });

  document.getElementById('checkout-bar').classList.add('hidden');

  const target = document.getElementById('page-' + page);
  target.classList.remove('hidden');
  void target.offsetWidth;
  target.classList.add('animate-tab');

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
    selectItem(document.querySelector('#premium-section .card'), 'Telegram Premium', 299);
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
  document.getElementById('selected-name').innerText = currentItem;
  const oldPriceEl = document.getElementById('old-price');
  const finalPriceEl = document.getElementById('selected-price');
  if (discountPercent > 0) {
    const discounted = Math.round(basePrice * (1 - discountPercent / 100));
    oldPriceEl.innerText = basePrice + ' ₽';
    oldPriceEl.classList.remove('hidden');
    finalPriceEl.innerText = discounted + ' ₽';
  } else {
    oldPriceEl.classList.add('hidden');
    finalPriceEl.innerText = basePrice + ' ₽';
  }
}

function applyPromo() {
  const code = document.getElementById('promo-input').value.trim().toLowerCase();
  const statusEl = document.getElementById('promo-status');
  if (code === 'весна') {
    const now = new Date();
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

function submitOrder() {
  let user = document.getElementById('username').value.trim();
  if (!user) { alert('Пожалуйста, укажите ваш @username получателя!'); return; }
  if (!user.startsWith('@')) user = '@' + user;
  const finalPrice = discountPercent > 0 ? Math.round(basePrice * (1 - discountPercent / 100)) : basePrice;
  let text = 'Здравствуйте! Хочу оформить заказ в TgStark:\n\n📦 Товар: ' + currentItem + '\n💰 Сумма: ' + finalPrice + ' ₽\n👤 Получатель: ' + user;
  if (activePromoName) text += '\n🎟 Промокод: ' + activePromoName;
  window.location.href = 'tg://resolve?domain=StarkVAdmin&text=' + encodeURIComponent(text);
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
  const userData = JSON.parse(localStorage.getItem('tgstark_user') || '{}');
  if (userData.loggedIn) {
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
    if (userData.nick && !document.getElementById('username').value) document.getElementById('username').value = userData.nick;
  } else {
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('profile-screen').classList.add('hidden');
  }
}

function uploadAvatar(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const base64 = e.target.result;
    const img = document.createElement('img');
    img.src = base64;
    const preview = document.getElementById('avatar-preview');
    preview.innerHTML = '';
    preview.appendChild(img);
    const userData = JSON.parse(localStorage.getItem('tgstark_user') || '{}');
    userData.avatar = base64;
    localStorage.setItem('tgstark_user', JSON.stringify(userData));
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
