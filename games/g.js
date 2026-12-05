// Общие помощники трёх игр-примеров «Пассажа». Без библиотек.
const TG = window.Telegram && window.Telegram.WebApp;
if (TG) { try { TG.ready(); TG.expand(); } catch (e) {} }
const $ = (s, r) => (r || document).querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽';
const img = it => 'a/' + it.f + '.webp';
const myName = () => (TG && TG.initDataUnsafe && TG.initDataUnsafe.user && TG.initDataUnsafe.user.first_name) || '';

// Отдача в руку: в Telegram — родная, в браузере — вибрация, где она есть.
function hap(kind) {
  try {
    if (TG && TG.HapticFeedback) {
      if (kind === 'ok') TG.HapticFeedback.notificationOccurred('success');
      else if (kind === 'bad') TG.HapticFeedback.notificationOccurred('error');
      else TG.HapticFeedback.impactOccurred('light');
      return;
    }
    if (navigator.vibrate) navigator.vibrate(kind === 'bad' ? [30, 40, 30] : 12);
  } catch (e) {}
}

function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

function toast(text, ms) {
  const old = $('.toast'); if (old) old.remove();
  const t = h('<div class="toast">' + text + '</div>');
  $('.app').appendChild(t);
  setTimeout(() => t.remove(), ms || 2600);
}

function countUp(el, to, ms) {
  const t0 = performance.now();
  (function tick(t) {
    const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = rub(Math.round(to * e / 10) * 10);
    if (k < 1) requestAnimationFrame(tick); else el.textContent = rub(to);
  })(t0);
}

function dots(n) { return '<div class="dots">' + '<b></b>'.repeat(n) + '</div>'; }
function setDot(i, cls) { const d = document.querySelectorAll('.dots b')[i]; if (d) d.className = cls; }

function cardHTML(it, mark) {
  return '<button class="card" data-id="' + it.id + '"><span class="ph" style="background-image:url(' + img(it) + ')"></span>' +
    (mark ? '<span class="mark">' + mark + '</span>' : '') + '<span class="price">' + rub(it.p) + '</span>' +
    '<span class="meta"><b>' + it.n + '</b><i>' + it.b + '</i></span></button>';
}

// Один раунд: две карточки, ждём нажатие (или конец времени, если задано). Возвращает номер выбранной или -1.
function duel(box, a, b, seconds, barEl) {
  box.classList.remove('in');
  box.innerHTML = cardHTML(a) + cardHTML(b) + '<div class="vs">или</div>';
  void box.offsetWidth; box.classList.add('in');
  return new Promise(res => {
    let done = false, timer = null;
    const cards = box.querySelectorAll('.card');
    const finish = i => { if (done) return; done = true; clearTimeout(timer); res(i); };
    cards.forEach((c, i) => c.addEventListener('click', () => { hap(); finish(i); }));
    if (seconds && barEl) {
      barEl.style.transition = 'none'; barEl.style.transform = 'scaleX(1)';
      void barEl.offsetWidth;
      barEl.style.transition = 'transform ' + seconds + 's linear'; barEl.style.transform = 'scaleX(0)';
      timer = setTimeout(() => finish(-1), seconds * 1000);
    }
  });
}

function strip(list, note) {
  return '<div class="strip">' + list.map(it => '<button class="mini" data-id="' + it.id + '"><span class="ph" style="background-image:url(' + img(it) + ')"></span><b>' +
    it.n + '</b><i>' + rub(it.p) + '</i><u>' + (note || it.b.split(' · ')[0]) + '</u></button>').join('') + '</div>';
}

// Лёгкое конфетти — один раз, на экране итога.
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = h('<canvas class="fx"></canvas>'), app = $('.app'); app.appendChild(c);
  const W = c.width = app.clientWidth * 2, H = c.height = app.clientHeight * 2, x = c.getContext('2d');
  const col = ['#E4472B', '#C8962B', '#2F7D55', '#17140F', '#F2B63C'];
  const P = Array.from({ length: 90 }, () => ({ x: W / 2 + (Math.random() - .5) * 120, y: H * .32, vx: (Math.random() - .5) * 26, vy: -Math.random() * 30 - 8, s: 8 + Math.random() * 12, r: Math.random() * 6, c: col[Math.random() * col.length | 0] }));
  let n = 0;
  (function tick() {
    x.clearRect(0, 0, W, H);
    P.forEach(p => { p.vy += 1.1; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
    if (++n < 110) requestAnimationFrame(tick); else c.remove();
  })();
}

// Поделиться. В Telegram настоящей игры это будет готовое сообщение с кнопкой (shareMessage),
// в прототипе — системное «Поделиться» или ссылка t.me/share.
function share(text, file) {
  const url = location.href.split('#')[0];
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text: text + ' ' + url }).catch(() => {}); return; }
  if (navigator.share) { navigator.share({ text: text, url: url }).catch(() => {}); return; }
  window.open('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text), '_blank');
}

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
