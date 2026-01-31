/* =========================
   1) 여기만 바꾸면 끝 (PLACEHOLDER)
========================= */
const PROFILE = {
  phone: "+82-10-0000-0000",                // TODO: 전화번호
  sms: "+82-10-0000-0000",                  // TODO: 문자번호 (보통 전화번호 동일)
  instagramUrl: "https://instagram.com/your_id", // TODO: 인스타 링크
  instagramHandle: "@your_id",              // TODO: 표시용 핸들
  dogYoutubeUrl: "https://youtube.com/@baekgomi", // TODO: 백곰이 유튜브
  photos: [
    "./assets/photos/profile-01.jpg",
    "./assets/photos/profile-02.jpg",
    "./assets/photos/profile-03.jpg",
  ],
  autoplayMs: 3400,
};

/* =========================
   2) 링크 바인딩
========================= */
function bindLinks() {
  const tel = document.querySelector('[data-link="tel"]');
  const sms = document.querySelector('[data-link="sms"]');
  const ig = document.querySelector('[data-link="instagram"]');
  const dog = document.querySelector('[data-link="dogYoutube"]');
  const handle = document.getElementById("igHandle");

  if (tel) tel.href = `tel:${PROFILE.phone}`;
  if (sms) sms.href = `sms:${PROFILE.sms}`;
  if (ig) ig.href = PROFILE.instagramUrl;
  if (dog) dog.href = PROFILE.dogYoutubeUrl;
  if (handle) handle.textContent = PROFILE.instagramHandle;
}

/* =========================
   3) 스크롤 리빌
========================= */
function revealOnScroll() {
  const items = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("is-visible");
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
}

/* =========================
   4) HERO 마우스/터치 글로우 (미세 파라락스)
========================= */
function heroGlow() {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const set = (x, y) => {
    hero.style.setProperty("--mx", `${x}%`);
    hero.style.setProperty("--my", `${y}%`);
  };

  const onMove = (clientX, clientY) => {
    const r = hero.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * 100;
    const y = ((clientY - r.top) / r.height) * 100;
    set(Math.max(0, Math.min(100, x)), Math.max(0, Math.min(100, y)));
  };

  hero.addEventListener("pointermove", (e) => onMove(e.clientX, e.clientY), { passive: true });
  hero.addEventListener("touchmove", (e) => {
    const t = e.touches?.[0];
    if (t) onMove(t.clientX, t.clientY);
  }, { passive: true });

  set(35, 30);
}

/* =========================
   5) 캐러셀 (자동 + 버튼 + 스와이프)
========================= */
function carousel() {
  const frame = document.getElementById("carouselFrame");
  const dotsWrap = document.getElementById("carouselDots");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const placeholder = document.getElementById("carouselPlaceholder");

  if (!frame || !dotsWrap) return;

  const prefersReduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const photos = (PROFILE.photos || []).filter(Boolean);

  if (!photos.length) return; // placeholder 유지

  // placeholder 숨김
  if (placeholder) placeholder.style.display = "none";

  let idx = 0;
  let timer = null;
  let lockUntil = 0;

  const imgs = photos.map((src, i) => {
    const img = document.createElement("img");
    img.className = "carousel__img" + (i === 0 ? " is-active" : "");
    img.src = src;
    img.alt = `오진욱 프로필 사진 ${i + 1}`;
    img.loading = i === 0 ? "eager" : "lazy";
    frame.appendChild(img);
    return img;
  });

  const dots = photos.map((_, i) => {
    const d = document.createElement("div");
    d.className = "dot" + (i === 0 ? " is-active" : "");
    d.setAttribute("role", "img");
    d.setAttribute("aria-label", `${i + 1}번째 사진`);
    d.addEventListener("click", () => go(i, true));
    dotsWrap.appendChild(d);
    return d;
  });

  function paint() {
    imgs.forEach((im, i) => im.classList.toggle("is-active", i === idx));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
  }

  function go(next, userAction = false) {
    const now = Date.now();
    if (now < lockUntil) return;

    idx = (next + photos.length) % photos.length;
    paint();

    if (userAction) {
      lockUntil = now + 220; // 빠른 연타 방지
      pauseAuto(5200);
    }
  }

  function next(userAction = false) { go(idx + 1, userAction); }
  function prev(userAction = false) { go(idx - 1, userAction); }

  function startAuto() {
    if (prefersReduce) return;
    stopAuto();
    timer = setInterval(() => next(false), PROFILE.autoplayMs || 3500);
  }
  function stopAuto() {
    if (timer) clearInterval(timer);
    timer = null;
  }
  function pauseAuto(ms = 4000) {
    stopAuto();
    if (prefersReduce) return;
    window.setTimeout(() => startAuto(), ms);
  }

  // Buttons
  prevBtn?.addEventListener("click", () => prev(true));
  nextBtn?.addEventListener("click", () => next(true));

  // Swipe
  let startX = 0;
  let dragging = false;

  frame.addEventListener("pointerdown", (e) => {
    dragging = true;
    startX = e.clientX;
    frame.setPointerCapture?.(e.pointerId);
    pauseAuto(6000);
  });
  frame.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 38) {
      dx < 0 ? next(true) : prev(true);
    }
  });
  frame.addEventListener("pointercancel", () => { dragging = false; });

  startAuto();
}

/* =========================
   6) 기타
========================= */
function misc() {
  const y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
}

/* =========================
   Init
========================= */
bindLinks();
revealOnScroll();
heroGlow();
carousel();
misc();
