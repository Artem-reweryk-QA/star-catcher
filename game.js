const $ = (id) => document.getElementById(id);
const field = $('field'), startBtn = $('start');
let score = 0, timeLeft = 30, timer = null, spawner = null;
let best = Number(localStorage.getItem('best') || 0);
$('best').textContent = best;

function spawnStar() {
  const s = document.createElement('button');
  s.className = 'star';
  s.textContent = Math.random() < 0.15 ? '🌟' : '⭐';
  const bonus = s.textContent === '🌟' ? 3 : 1;
  s.style.left = Math.random() * (field.clientWidth - 40) + 'px';
  s.style.top = Math.random() * (field.clientHeight - 40) + 'px';
  s.onclick = () => { score += bonus; $('score').textContent = score; s.remove(); };
  field.appendChild(s);
  setTimeout(() => s.remove(), 1100);
}

function start() {
  score = 0; timeLeft = 30;
  $('score').textContent = 0; $('time').textContent = 30;
  startBtn.hidden = true;
  spawner = setInterval(spawnStar, 450);
  timer = setInterval(() => {
    timeLeft--; $('time').textContent = timeLeft;
    if (timeLeft <= 0) finish();
  }, 1000);
}

function finish() {
  clearInterval(timer); clearInterval(spawner);
  field.querySelectorAll('.star').forEach((s) => s.remove());
  if (score > best) { best = score; localStorage.setItem('best', best); $('best').textContent = best; }
  startBtn.textContent = `Ещё раз (${score} очков)`;
  startBtn.hidden = false;
}

startBtn.onclick = start;

// Промокоды: локальная проверка на странице
const PROMOS = {
  STAR2026: { text: 'Бонус: +10 очков к рекорду!', img: 'https://placehold.co/400x200/ffd23f/222?text=STAR2026' },
};
$('promo-form').onsubmit = (e) => {
  e.preventDefault();
  const code = $('promo-input').value.trim().toUpperCase();
  const p = PROMOS[code];
  $('promo-msg').textContent = p ? p.text : 'Промокод не найден';
  $('promo-img').hidden = !p;
  if (p) $('promo-img').src = p.img;
};

// ===== Portal SDK =====
const BOT_ID = 8755700749; // числовой ID Telegram-бота

// Настройки оверлея Portal (startup configuration)
window.startupConfig = { isFullscreen: false, overlayPosition: 'bottomRight' };

(async () => {
  if (!window.PortalSDK) { console.warn('Portal SDK не загрузился'); return; }
  if (!BOT_ID) { console.warn('Portal SDK: не задан BOT_ID в game.js'); return; }

  // Промокод от Portal: просто показываем, что он пришёл
  try {
    const promoCode = await window.PortalSDK.getPromoCode();
    console.log('Portal промокод:', promoCode);
    if (promoCode) {
      $('promo-input').value = promoCode;
      $('promo-msg').textContent = 'Получен промокод от Portal: ' + promoCode;
    }
  } catch (err) {
    console.error('Portal промокод ошибка:', err);
  }

  try {
    await window.PortalSDK.initialize(BOT_ID);
    await window.PortalSDK.initializeOverlay({ botId: BOT_ID });
    const authMode = window.PortalSDK.getAuthState();
    console.log('Portal режим входа:', authMode);
    if (authMode === 'guest') {
      console.warn('Оверлей Portal не показывается: гость. Откройте игру через Telegram или войдите в Portal.');
    }
    window.PortalSDK.gameReady();
    console.log('Portal SDK OK');
  } catch (err) {
    console.error('Portal SDK ошибка:', err);
  }
})();

