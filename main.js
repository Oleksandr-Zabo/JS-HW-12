// --- Canvas підпис ---
const canvas = document.getElementById('signatureCanvas');
const ctx = canvas.getContext('2d');
let drawing = false;

canvas.addEventListener('mousedown', (e) => {
  drawing = true;
  const rect = canvas.getBoundingClientRect();
  ctx.beginPath();
  ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
});
canvas.addEventListener('mouseup', () => {
  drawing = false;
  ctx.beginPath();
});
canvas.addEventListener('mouseleave', () => {
  drawing = false;
  ctx.beginPath();
});
canvas.addEventListener('mousemove', draw);

function draw(e) {
  if (!drawing) return;
  const rect = canvas.getBoundingClientRect();
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#000';
  ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
}

document.getElementById('saveSignatureBtn').onclick = function() {
  const dataURL = canvas.toDataURL('image/png');
  localStorage.setItem('userSignature', dataURL);
  showSignatureImg();
  clearSignatureCanvas();
};
document.getElementById('clearSignatureBtn').onclick = clearSignatureCanvas;

function showSignatureImg() {
  const savedSignature = localStorage.getItem('userSignature');
  const img = document.getElementById('signatureImg');
  if (savedSignature) {
    img.src = savedSignature;
    img.style.display = 'block';
  } else {
    img.style.display = 'none';
  }
}

function clearSignatureCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// --- Перемикач мови ---
const switcher = document.getElementById('languageSwitcher');
const langData = {
  uk: {
    welcome: 'Ласкаво просимо!',
    login: 'Логін:',
    email: 'Email:',
    password: 'Пароль:',
    register: 'Зареєструватися',
    clear: 'Очистити всі дані',
    signature: 'Підпис:',
    greeting: 'Вітаємо,',
    guest: 'Гість',
    saveSignature: 'Зберегти підпис',
    loadSignature: 'Завантажити підпис',
    langChanged: 'Мова змінена',
  rememberMe: 'Запам’ятати мене',
  clearInput: 'Очистити поле вводу'
  },
  en: {
    welcome: 'Welcome!',
    login: 'Login:',
    email: 'Email:',
    password: 'Password:',
    register: 'Register',
    clear: 'Clear all data',
    signature: 'Signature:',
    greeting: 'Hello,',
    guest: 'Guest',
    saveSignature: 'Save signature',
    loadSignature: 'Load signature',
    langChanged: 'Language changed',
  rememberMe: 'Remember me',
  clearInput: 'Clear input field'
  }
};

function applyLanguage(lang, showMsg = false) {
  document.querySelector('#welcome').textContent = langData[lang].welcome;
  document.querySelector('#loginLabel').textContent = langData[lang].login;
  document.querySelector('#emailLabel').textContent = langData[lang].email;
  document.querySelector('#passwordLabel').textContent = langData[lang].password;
  document.querySelector('#registerBtn').textContent = langData[lang].register;
  document.querySelector('#clearBtn').textContent = langData[lang].clear;
  document.querySelector('#signatureTitle').textContent = langData[lang].signature;
  document.getElementById('saveSignatureBtn').textContent = langData[lang].saveSignature;
  document.getElementById('clearSignatureBtn').textContent = langData[lang].clearInput;
  document.getElementById('rememberMeLabel').textContent = langData[lang].rememberMe;
  // Оновити привітання
  updateGreeting();
  if (showMsg) showLangMsg(langData[lang].langChanged);
}

function showLangMsg(msg) {
  const langMsg = document.getElementById('langMsg');
  langMsg.textContent = msg;
  langMsg.classList.add('fade-in');
  langMsg.classList.remove('fade-out');
  langMsg.style.opacity = '1';
  setTimeout(() => {
    langMsg.classList.remove('fade-in');
    langMsg.classList.add('fade-out');
    setTimeout(() => {
      langMsg.style.opacity = '0';
    }, 700);
  }, 3000);
}

function showFormOrGreeting(forceShow = false) {
  const login = getCookie('login');
  if (login && !forceShow) {
    showGreeting(login);
    document.getElementById('registerForm').style.display = 'none';
  } else {
    showGreeting(null);
    document.getElementById('registerForm').style.display = 'block';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const savedLang = localStorage.getItem('siteLanguage') || 'uk';
  switcher.value = savedLang;
  applyLanguage(savedLang);
  showFormOrGreeting();
  showSignatureImg();
});

switcher.addEventListener('change', (e) => {
  const selectedLang = e.target.value;
  localStorage.setItem('siteLanguage', selectedLang);
  applyLanguage(selectedLang, true);
  showFormOrGreeting();
});

// --- Реєстрація ---
document.getElementById('registerForm').onsubmit = function(e) {
  e.preventDefault();
  const login = document.getElementById('login').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const lang = switcher.value;
  const rememberMe = document.getElementById('rememberMe').checked;
  if (!validateEmail(email)) {
    alert(lang === 'uk' ? 'Некоректний email!' : 'Invalid email!');
    return;
  }
  if (password.length < 8) {
    alert(lang === 'uk' ? 'Пароль має бути не менше 8 символів!' : 'Password must be at least 8 characters!');
    return;
  }
  if (rememberMe) {
    setCookie('login', login, 7);
    showFormOrGreeting();
  } else {
    setCookie('login', login, -1); // видалити cookie якщо не треба зберігати
    document.getElementById('registerForm').reset();
    document.getElementById('signatureImg').style.display = 'none';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
};

function showGreeting(login) {
  const lang = switcher.value;
  if (login) {
    document.getElementById('greeting').textContent = langData[lang].greeting + ' ' + login + '!';
  } else {
    document.getElementById('greeting').textContent = langData[lang].greeting + ' ' + langData[lang].guest + '!';
  }
}
function updateGreeting() {
  const login = getCookie('login');
  showGreeting(login);
}

// --- Cookie helpers ---
function setCookie(name, value, days) {
  const d = new Date();
  d.setTime(d.getTime() + (days*24*60*60*1000));
  document.cookie = name + "=" + encodeURIComponent(value) + ";expires=" + d.toUTCString() + ";path=/";
}
function getCookie(name) {
  const v = document.cookie.match('(^|;) ?' + name + '=([^;]*)(;|$)');
  return v ? decodeURIComponent(v[2]) : null;
}
function deleteAllCookies() {
  document.cookie.split(';').forEach(function(c) {
    document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=' + new Date(0).toUTCString() + ';path=/');
  });
}

// --- Очищення всіх даних ---
document.getElementById('clearBtn').onclick = function() {
  const container = document.querySelector('.container');
  const login = getCookie('login');
  const rememberMe = document.getElementById('rememberMe')?.checked;
  container.classList.remove('fade-in');
  container.classList.add('fade-out');
  setTimeout(() => {
    if (!login || rememberMe === false) {
      // Якщо не зареєстрований або чекбокс не вибрано — просто очищаємо форму
      document.getElementById('registerForm').reset();
      document.getElementById('signatureImg').style.display = 'none';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    } else {
      // Якщо зареєстрований і чекбокс вибрано — вихід, очищення всіх даних, повернення до реєстрації
      localStorage.clear();
      deleteAllCookies();
      switcher.value = 'uk';
      localStorage.setItem('siteLanguage', 'uk');
      applyLanguage('uk');
      document.getElementById('registerForm').reset();
      document.getElementById('signatureImg').style.display = 'none';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      showFormOrGreeting();
    }
    container.classList.remove('fade-out');
    container.classList.add('fade-in');
  }, 700);
};

// --- Email validation ---
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
