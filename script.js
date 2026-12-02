// Psk. Dan. Samet Ağcaer – sitenin küçük etkileşimleri

// 1) Telefonda menüyü açıp kapatma
const toggle = document.querySelector(".menu-toggle");
const nav = document.getElementById("site-nav");

toggle.addEventListener("click", () => {
  const open = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!open));
  nav.classList.toggle("is-open", !open);
});

// Menüden bir bağlantıya basılınca menüyü kapat
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }
});

// 2) Sayfa kaydırılınca üst menünün altına ince çizgi
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// 3) Telefonda alttaki WhatsApp düğmesi: giriş bölümü geçilince görünür,
//    İletişim bölümüne gelince gizlenir (orada zaten büyük düğme var)
const waBar = document.querySelector(".wa-bar");
const hero = document.getElementById("giris");
const contact = document.getElementById("iletisim");

if (waBar && "IntersectionObserver" in window) {
  let heroVisible = true;
  let contactVisible = false;
  const update = () => waBar.classList.toggle("is-visible", !heroVisible && !contactVisible);

  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    update();
  }, { threshold: 0.15 }).observe(hero);

  new IntersectionObserver(([entry]) => {
    contactVisible = entry.isIntersecting;
    update();
  }, { threshold: 0.1 }).observe(contact);
} else if (waBar) {
  waBar.classList.add("is-visible");
}

// 4) Alt bilgideki yılı otomatik güncelle
document.getElementById("yil").textContent = new Date().getFullYear();

// 5) Animasyonlar (GSAP + ScrollTrigger, "js" klasöründe)
//    İçerik varsayılan olarak görünür; sadece animasyon çalışabildiğinde gizlenip açılır.
//    "Hareketi azalt" ayarı açık olan ziyaretçilere animasyon gösterilmez.
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    document.body.classList.add("js-anim");

    // Açılış: başlık satır satır, sonra metin ve düğmeler; PASS blokları tek tek yerine oturur
    const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
    intro
      .from(".hero h1 .line > span", { yPercent: 105, duration: 1.1, stagger: 0.12 })
      .from(".hero .intro", { y: 22, autoAlpha: 0, duration: 0.8, stagger: 0.12 }, "-=0.7")
      .from(".tile", {
        y: 90, autoAlpha: 0, duration: 1, stagger: 0.12, ease: "back.out(1.4)",
        rotation: (i) => [-14, 12, 10, -12][i]
      }, 0.25)
      // Kelimenin devamı harften dışarı doğru açılır: P → Planning
      .fromTo(".tile-rest", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, stagger: 0.15, ease: "power2.out" }, 1.05);

    // Bloklar yerine oturduktan sonra hafifçe süzülür
    gsap.utils.toArray(".tile").forEach((tile, i) => {
      gsap.to(tile, { y: "-=7", duration: 2.4 + i * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.4 + i * 0.2 });
    });

    // Arka plandaki büyük yıldız kaydırdıkça yavaşça döner
    gsap.to(".hero-mark", {
      rotation: "+=60", ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 }
    });

    // Üstteki çizgi sayfa boyunca uzar, ucundaki yıldız onunla ilerler
    gsap.set(".progress-star", { opacity: 1 });
    gsap.timeline({ scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.4 } })
      .to(".progress-fill", { scaleX: 1, ease: "none" }, 0)
      .to(".progress-star", { left: "100%", rotation: 360, ease: "none" }, 0);

    // Yardımcı: bir öğe ekrana her girdiğinde (aşağıdan ya da yukarıdan) "oynat",
    // ekrandan tamamen çıktığında "başa sar". Böylece animasyonlar tekrar tekrar görülür.
    const onView = (el, play, reset, start = "top 88%") => ScrollTrigger.create({
      trigger: el, start, end: "bottom top",
      onEnter: play, onEnterBack: play, onLeave: reset, onLeaveBack: reset
    });

    // Girişe geri dönünce PASS karelerindeki kelimeler yeniden açılır (P → Planning)
    onView(".hero",
      () => gsap.fromTo(".tile-rest", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, stagger: 0.15, ease: "power2.out", overwrite: true }),
      () => gsap.set(".tile-rest", { clipPath: "inset(0 100% 0 0)" }),
      "top top");

    // Bölümler ekrana her girişte yumuşakça belirir
    gsap.set(".reveal", { autoAlpha: 0, y: 36 });
    ScrollTrigger.batch(".reveal", {
      start: "top 92%",
      end: "bottom top",
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.12, ease: "power3.out", overwrite: true }),
      onEnterBack: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.12, ease: "power3.out", overwrite: true }),
      onLeave: (batch) => gsap.set(batch, { autoAlpha: 0, y: 36, overwrite: true }),
      onLeaveBack: (batch) => gsap.set(batch, { autoAlpha: 0, y: 36, overwrite: true })
    });

    // "Tanıdık geliyor mu?": veli cümleleri mesaj balonu gibi tek tek gelir, önce "yazıyor..." noktaları
    const bubbles = gsap.utils.toArray(".quotes li");
    const hideBubbles = () => { gsap.set(bubbles, { autoAlpha: 0, scale: 0.7, y: 14 }); bubbles.forEach((li) => li.classList.remove("is-typing")); };
    hideBubbles();
    const chat = gsap.timeline({ paused: true });
    bubbles.forEach((li) => {
      chat
        .add(() => li.classList.add("is-typing"))
        .to(li, { autoAlpha: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(1.8)" })
        .add(() => li.classList.remove("is-typing"), "+=0.45");
    });
    onView(".quotes", () => chat.restart(), () => { chat.pause(0); hideBubbles(); }, "top 80%");

    // Süreç ikonları ve "Neden" çizgileri her girişte yeniden oynar
    gsap.utils.toArray(".proc-icon, .why-list li").forEach((el) => {
      onView(el, () => el.classList.add("is-in"), () => el.classList.remove("is-in"), "top 85%");
    });
    const whyItems = gsap.utils.toArray(".why-list li");
    gsap.set(whyItems, { x: -24, autoAlpha: 0 });
    onView(".why-list",
      () => gsap.fromTo(whyItems, { x: -24, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.7, stagger: 0.12, ease: "power3.out", overwrite: true }),
      () => gsap.set(whyItems, { x: -24, autoAlpha: 0 }),
      "top 80%");

    // Yol haritası: kaydırdıkça çizgi dolar, adımlar sırayla yanar (yukarı çıkınca geri söner)
    const steps = gsap.utils.toArray(".steps li");
    gsap.fromTo(".steps-line-fill", { scaleX: 0 }, {
      scaleX: 1, ease: "none",
      scrollTrigger: {
        trigger: ".steps", start: "top 75%", end: "bottom 55%", scrub: 0.5,
        onUpdate: (self) => {
          steps.forEach((li, i) => li.classList.toggle("is-lit", self.progress >= i / steps.length + 0.02 || (i === 0 && self.progress > 0)));
        },
        onLeaveBack: () => steps.forEach((li) => li.classList.remove("is-lit"))
      }
    });
    ScrollTrigger.create({ trigger: ".steps", start: "top 75%", onEnter: () => steps[0].classList.add("is-lit"), onEnterBack: () => steps[0].classList.add("is-lit") });

    // Hakkımda fotoğrafı her girişte aşağıdan yukarı açılır
    gsap.set(".about-photo img", { clipPath: "inset(100% 0 0 0 round 20px)", scale: 1.1 });
    onView(".about-photo",
      () => gsap.fromTo(".about-photo img",
        { clipPath: "inset(100% 0 0 0 round 20px)", scale: 1.1 },
        { clipPath: "inset(0% 0 0 0 round 20px)", scale: 1, duration: 1.3, ease: "power3.out", overwrite: true }),
      () => gsap.set(".about-photo img", { clipPath: "inset(100% 0 0 0 round 20px)", scale: 1.1 }),
      "top 85%");

    // Hakkımda: öne çıkan alanlar fosforlu kalemle her seferinde yeniden çizilir
    gsap.utils.toArray(".about-text mark").forEach((m, i) => {
      let t;
      onView(m,
        () => { clearTimeout(t); t = setTimeout(() => m.classList.add("is-in"), 300 + i * 250); },
        () => { clearTimeout(t); m.classList.remove("is-in"); },
        "top 85%");
    });

    return () => document.body.classList.remove("js-anim");
  });

  // Fotoğraflar ve yazı tipleri yüklenince konumları yeniden hesapla
  window.addEventListener("load", () => ScrollTrigger.refresh());
}
