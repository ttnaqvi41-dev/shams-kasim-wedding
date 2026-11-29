/* =========================================================
   WEDDING INVITATION — script
   ALL editable details live in the CONFIG block below.
   ========================================================= */

/* ---------------------------------------------------------
   >>> EDIT HERE <<<
   --------------------------------------------------------- */
const weddingData = {
  groomName: "Mohamad Shams Naqvi",
  brideName: "Kasim Kausar Naqvi",
  groomShort: "Mohamad Shams",
  brideShort: "Kasim Kausar",
  groomParents: "Haji Irshadhussain Naqvi & Saiyada Khatun Naqvi",
  brideParents: "Ummefarwah Naqvi",
  brideSibling: "Abuzar Naqvi",

  /* ===== WEDDING DATE =====
     Replace the text below with the real date, as  YYYY-MM-DD
     Example format:  "2027-01-31"
     Countdown, hero date and Add-to-Calendar all read this one value. */
  weddingDate: "2027-01-17",

  venue: "Hemal Garden Resort, Diu",
  mapUrl: "https://maps.app.goo.gl/GxiWnQY5iujyeZyQ6?g_st=aw",

  /* Photos (images/ folder). To use a new photo, replace  src: null  with  src: "images/photo-2.jpg"  (etc.).
     Slots with src: null show a "Your photo here" frame. */
  couplePhoto: "images/couple.jpg",
  gallery: [
    { src: "images/couple.jpg", alt: "Mohamad Shams and Kasim Kausar" },
    { src: "images/photo-2.jpg", alt: "Our moments, photograph 2" },
    { src: "images/photo-3.jpg", alt: "Our moments, photograph 3" },
    { src: "images/photo-4.jpg", alt: "Our moments, photograph 4" },
    { src: "images/photo-5.jpg", alt: "Our moments, photograph 5" },
    { src: "images/photo-6.jpg", alt: "Our moments, photograph 6" }
  ],

  /* Music: once you add an MP3, change null to "assets/wedding-music.mp3". While null, no music button appears. */
  musicFile: null,

  /* RSVP: paste a Formspree URL (https://formspree.io/f/xxxxxxx) to receive responses by email.
     Leave "" and responses are only saved on the guest's own device (nothing reaches you). */
  rsvpEndpoint: "",

  /* Events — exact wording and order as provided. */
  events: [
    { name: "Baraat Welcome",         time: "11:00 AM",         note: "Followed by Breakfast", icon: "i-lamp" },
    { name: "Hadise Kissa",           time: "11:30 AM",         note: "",                      icon: "i-book" },
    { name: "Mehendi Rasam",          time: "12:00 PM",         note: "Followed by Lunch",     icon: "i-leaf" },
    { name: "Nikaah Ceremony",        time: "5:00 PM",          note: "Followed by Hi-Tea",    icon: "i-rings", key: true },
    { name: "Mehfil-e-Mola-e-Abbas",  time: "7:30 PM onwards",  note: "Followed by Reception", icon: "i-crescent", finale: true }
  ],
  /* Used only for the calendar file: 24h start time of the first event, and an end time. */
  calendarStart: "11:00",
  calendarEnd: "23:30"
};
/* --------------------------------------------------------- */

(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  let io = null; // scroll-reveal observer (created further below)

  /* ---------- date handling ---------- */
  // TEST ONLY: open index.html?testdate=2030-01-01 to preview the countdown. Never changes the file.
  const params = new URLSearchParams(location.search);
  const rawDate = params.get("testdate") || weddingData.weddingDate;
  function parseDate(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || "").trim());
    if (!m) return null;
    // 11:00 AM India time (first event), so the countdown is correct for guests in any timezone.
    const d = new Date(`${m[1]}-${m[2]}-${m[3]}T11:00:00+05:30`);
    return isNaN(d) ? null : d;
  }
  const weddingDay = parseDate(rawDate);
  const prettyDate = weddingDay
    ? weddingDay.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })
    : "";

  /* ---------- fill text from config ---------- */
  $$("[data-bind]").forEach(el => { const k = el.dataset.bind; if (weddingData[k]) el.textContent = weddingData[k]; });
  $("#heroDate").textContent = prettyDate;
  const mapBtn = $("#mapBtn"); mapBtn.href = weddingData.mapUrl;

  /* ---------- helpers ---------- */
  function icon(id) {
    const s = document.createElementNS(NS, "svg"); s.setAttribute("aria-hidden", "true");
    const u = document.createElementNS(NS, "use"); u.setAttribute("href", "#" + id); s.appendChild(u); return s;
  }
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function imageExists(src) {
    return new Promise(res => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = src; });
  }

  /* ---------- events timeline ---------- */
  const tl = $("#timeline");
  weddingData.events.forEach((e, i) => {
    const li = el("li", "ev reveal" + (e.key ? " ev--key" : "") + (e.finale ? " ev--finale" : ""));
    li.style.setProperty("--d", "0s");
    const ic = el("div", "ev__icon"); ic.appendChild(icon(e.icon));
    const card = el("div", "ev__card");
    card.appendChild(el("p", "ev__no", e.finale ? "The Evening" : e.key ? "The Sacred Union" : "Celebration " + String(i + 1).padStart(2, "0")));
    card.appendChild(el("h3", "ev__name", e.name));
    card.appendChild(el("p", "ev__time", e.time));
    if (e.note) card.appendChild(el("p", "ev__note", e.note));
    li.append(ic, card); tl.appendChild(li);
  });

  /* ---------- couple photo + cover/hero backgrounds (graceful when photo is missing) ---------- */
  const coupleImg = $("[data-couple]");
  coupleImg.src = weddingData.couplePhoto;
  imageExists(weddingData.couplePhoto).then(ok => {
    if (ok) {
      const url = `url("${weddingData.couplePhoto}")`;
      const cb = $("#coverBg"); cb.style.backgroundImage = url; requestAnimationFrame(() => cb.classList.add("is-ready"));
      const hb = $(".hero__bg"); hb.style.backgroundImage = url; hb.classList.add("has-photo");
    } else {
      coupleImg.hidden = true; $(".arch__ph").hidden = false;
    }
  });

  /* ---------- gallery ---------- */
  const gal = $("#gallery");
  const lightboxItems = [];
  weddingData.gallery.forEach(async (g, i) => {
    const ok = g.src ? await imageExists(g.src) : false;
    const cell = el(ok ? "button" : "div", "g reveal" + (g.wide ? " g--wide" : "") + (ok ? "" : " g--ph"));
    cell.style.setProperty("--d", (i % 3) * 0.12 + "s");
    if (ok) {
      cell.type = "button"; cell.setAttribute("aria-label", "Open photo: " + g.alt);
      const im = new Image(); im.src = g.src; im.alt = g.alt; im.loading = "lazy"; im.decoding = "async";
      im.onload = () => im.classList.add("is-loaded"); if (im.complete) im.classList.add("is-loaded");
      cell.appendChild(im);
      cell.addEventListener("click", () => openLB(lightboxItems.findIndex(x => x.src === g.src && x.idx === i)));
    } else {
      cell.appendChild(icon("i-star")); cell.appendChild(el("span", "", "Your photo here"));
      cell.appendChild(el("small", "", g.slot || g.src || ""));
    }
    cell.dataset.order = i; gal.appendChild(cell);
    if (ok) lightboxItems.push({ src: g.src, alt: g.alt, idx: i });
    // keep DOM in config order even though checks resolve out of order
    $$(".g", gal).sort((a, b) => a.dataset.order - b.dataset.order).forEach(n => gal.appendChild(n));
    lightboxItems.sort((a, b) => a.idx - b.idx);
    observe(cell);
  });

  /* ---------- lightbox ---------- */
  const lb = $("#lb"), lbImg = $("#lbImg"), lbCount = $("#lbCount");
  let cur = 0, lastFocus = null;
  function showLB(i) {
    cur = (i + lightboxItems.length) % lightboxItems.length;
    lbImg.classList.add("is-swap");
    setTimeout(() => {
      lbImg.src = lightboxItems[cur].src; lbImg.alt = lightboxItems[cur].alt;
      lbCount.textContent = (cur + 1) + " / " + lightboxItems.length;
      lbImg.classList.remove("is-swap");
    }, reduceMotion ? 0 : 200);
  }
  function openLB(i) {
    if (i < 0 || !lightboxItems.length) return;
    lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = "hidden";
    requestAnimationFrame(() => lb.classList.add("is-open")); showLB(i); $("#lbClose").focus();
    const multi = lightboxItems.length > 1; $("#lbPrev").hidden = $("#lbNext").hidden = !multi;
  }
  function closeLB() {
    lb.classList.remove("is-open");
    setTimeout(() => { lb.hidden = true; }, reduceMotion ? 0 : 450);
    if (document.body.classList.contains("is-open")) document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  $("#lbClose").addEventListener("click", closeLB);
  $("#lbPrev").addEventListener("click", () => showLB(cur - 1));
  $("#lbNext").addEventListener("click", () => showLB(cur + 1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLB(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLB();
    else if (e.key === "ArrowLeft") showLB(cur - 1);
    else if (e.key === "ArrowRight") showLB(cur + 1);
  });
  let tx = null;
  lb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => {
    if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) showLB(cur + (dx < 0 ? 1 : -1));
  });

  /* ---------- countdown ---------- */
  const cdEl = $("#cd"), cdDone = $("#cdDone"), cdNote = $("#cdNote"), calBtn = $("#calBtn"), calHint = $("#calHint");
  const cells = { d: $("#cdD"), h: $("#cdH"), m: $("#cdM"), s: $("#cdS") };
  const pad = n => String(n).padStart(2, "0");
  function setCell(k, v) { const c = cells[k]; if (c.textContent !== v) { c.textContent = v; if (!reduceMotion) { c.classList.remove("tick"); void c.offsetWidth; c.classList.add("tick"); } } }
  function tickCD() {
    if (!weddingDay) return;
    const diff = weddingDay - new Date();
    if (diff <= 0) {
      cdEl.hidden = true; cdDone.hidden = false; cdNote.textContent = ""; clearInterval(timer); return;
    }
    const s = Math.floor(diff / 1000);
    setCell("d", String(Math.floor(s / 86400))); setCell("h", pad(Math.floor(s % 86400 / 3600)));
    setCell("m", pad(Math.floor(s % 3600 / 60))); setCell("s", pad(s % 60));
  }
  let timer = null;
  if (weddingDay) { cdNote.textContent = prettyDate; tickCD(); timer = setInterval(tickCD, 1000); }

  /* ---------- add to calendar (.ics) ---------- */
  calBtn.addEventListener("click", () => {
    if (!weddingDay) return;
    const ymd = d => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).replace(/-/g, "");
    const [sh, sm] = weddingData.calendarStart.split(":"), [eh, em] = weddingData.calendarEnd.split(":");
    const day = ymd(weddingDay);
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "BEGIN:VEVENT",
      "UID:wedding-" + day + "@invitation",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
      "DTSTART;TZID=Asia/Kolkata:" + day + "T" + sh + sm + "00", "DTEND;TZID=Asia/Kolkata:" + day + "T" + eh + em + "00",
      "SUMMARY:Wedding of " + weddingData.groomShort + " & " + weddingData.brideShort,
      "LOCATION:" + weddingData.venue,
      "DESCRIPTION:" + weddingData.events.map(e => e.name + " - " + e.time).join("\\n") + "\\nDirections: " + weddingData.mapUrl,
      "END:VEVENT", "END:VCALENDAR"
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "wedding-invitation.ics";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  /* ---------- scroll reveal ---------- */
  if ("IntersectionObserver" in window && !reduceMotion) {
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  }
  function observe(n) { if (io) io.observe(n); else n.classList.add("is-in"); }
  $$(".reveal, .line").forEach(observe);

  /* ---------- parallax ---------- */
  const px = $$("[data-parallax]");
  if (!reduceMotion && px.length) {
    let ticking = false;
    const run = () => {
      px.forEach(n => {
        const r = n.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        n.style.transform = `translate3d(0,${(r.top * -parseFloat(n.dataset.parallax)).toFixed(1)}px,0)`;
      }); ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  }

  /* ---------- particles (cover) ---------- */
  const cv = $("#particles"), ctx = cv.getContext("2d");
  let pts = [], raf = null, W = 0, H = 0;
  function sizeCanvas() { const r = cv.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function mk() { return { x: Math.random() * W, y: H + Math.random() * 40, r: Math.random() * 1.8 + .5, v: Math.random() * .35 + .12, a: Math.random() * .5 + .2, p: Math.random() * 6.28 }; }
  function loop() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => {
      p.y -= p.v; p.p += .01; p.x += Math.sin(p.p) * .3; if (p.y < -10) Object.assign(p, mk());
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(230,205,150,${p.a})`); g.addColorStop(1, "rgba(230,205,150,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.28); ctx.fill();
    });
    raf = requestAnimationFrame(loop);
  }
  if (!reduceMotion) {
    sizeCanvas(); const n = innerWidth < 700 ? 22 : 40;
    for (let i = 0; i < n; i++) { const p = mk(); p.y = Math.random() * H; pts.push(p); }
    loop(); addEventListener("resize", sizeCanvas);
  }

  /* ---------- music ---------- */
  const bgm = $("#bgm"), musicBtn = $("#musicBtn"); let musicOK = false;
  // Probe the file with an Audio element (works on file:// and http://). Missing file => no music button.
  (function probe() { if (!weddingData.musicFile) return; const t = new Audio(); t.preload = "metadata"; t.addEventListener("loadedmetadata", () => { musicOK = true; prepMusic(); }); t.addEventListener("error", () => { }); t.src = weddingData.musicFile; })();
  function prepMusic() { bgm.src = weddingData.musicFile; bgm.volume = .55; }
  function updateMusicUI() {
    const on = !bgm.paused;
    musicBtn.classList.toggle("is-playing", on); musicBtn.setAttribute("aria-pressed", String(on));
    musicBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
    musicBtn.firstElementChild.innerHTML = on ? "&#9834;" : "&#128263;";
  }
  musicBtn.addEventListener("click", () => { if (bgm.paused) bgm.play().catch(() => { }); else bgm.pause(); });
  bgm.addEventListener("play", updateMusicUI); bgm.addEventListener("pause", updateMusicUI);
  bgm.addEventListener("error", () => { musicBtn.hidden = true; });

  /* ---------- open invitation ---------- */
  const cover = $("#cover"), openBtn = $("#openBtn");
  function open() {
    cover.classList.add("is-open"); document.body.classList.remove("is-locked"); document.body.classList.add("is-open");
    scrollTo(0, 0);
    if (musicOK) { musicBtn.hidden = false; bgm.play().catch(() => { }).finally(updateMusicUI); }
    setTimeout(() => { cover.style.display = "none"; if (raf) cancelAnimationFrame(raf); $("#home .hero__inner").focus?.(); }, 1800);
  }
  openBtn.addEventListener("click", open);
  // show music button only once we know the file exists (even if user opens without music started)
  const showMusicWhenReady = setInterval(() => { if (musicOK) { if (document.body.classList.contains("is-open")) musicBtn.hidden = false; clearInterval(showMusicWhenReady); } }, 400);
  setTimeout(() => clearInterval(showMusicWhenReady), 6000);

  /* ---------- loader ---------- */
  const hideLoader = () => { $("#loader").classList.add("is-done"); };
  if (document.readyState === "complete") setTimeout(hideLoader, 500); else addEventListener("load", () => setTimeout(hideLoader, 500));
  setTimeout(hideLoader, 3500);

  /* ---------- nav ---------- */
  const nav = $("#nav"), toggle = $("#navToggle");
  toggle.addEventListener("click", () => { const o = nav.classList.toggle("is-open"); toggle.setAttribute("aria-expanded", String(o)); });
  $$("[data-link]").forEach(a => a.addEventListener("click", () => { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }));
  document.addEventListener("click", e => { if (!nav.contains(e.target)) { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); } });
  const links = $$("[data-link]");
  const secs = links.map(a => $(a.getAttribute("href")));
  function activeNav() {
    const y = scrollY + innerHeight * 0.35; let idx = 0;
    secs.forEach((s, i) => { if (s && s.offsetTop <= y) idx = i; });
    links.forEach((a, i) => a.classList.toggle("is-active", i === idx));
  }
  addEventListener("scroll", activeNav, { passive: true }); activeNav();

  /* ---------- RSVP ---------- */
  const form = $("#rsvpForm"), thanks = $("#thanks"), errBox = $("#rsvpError"), submit = $("#rsvpSubmit");
  const setErr = (k, m) => { const n = $(`[data-err="${k}"]`); if (n) n.textContent = m || ""; };
  form.addEventListener("submit", async e => {
    e.preventDefault(); errBox.hidden = true;
    const data = new FormData(form);
    const name = (data.get("name") || "").trim(), phone = (data.get("phone") || "").trim(), att = data.get("attendance");
    let bad = false;
    setErr("name", ""); setErr("phone", ""); setErr("attendance", "");
    if (name.length < 2) { setErr("name", "Please enter your full name."); bad = true; }
    if (!/^[+()\d][\d\s()+-]{6,}$/.test(phone)) { setErr("phone", "Please enter a valid mobile number."); bad = true; }
    if (!att) { setErr("attendance", "Please let us know if you can attend."); bad = true; }
    if (bad) { const f = $(".err:not(:empty)", form); if (f) f.closest(".field").querySelector("input,textarea")?.focus(); return; }
    if (data.get("_gotcha")) return; // bot trap

    const payload = { name, phone, attendance: att, message: (data.get("message") || "").trim(), sentAt: new Date().toISOString() };
    submit.disabled = true; submit.textContent = "Sending…";
    try {
      if (weddingData.rsvpEndpoint) {
        const r = await fetch(weddingData.rsvpEndpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) });
        if (!r.ok) throw new Error("bad status");
      } else {
        // No backend configured: keep a copy on this device only (see README to connect Formspree).
        try { const all = JSON.parse(localStorage.getItem("rsvp-local") || "[]"); all.push(payload); localStorage.setItem("rsvp-local", JSON.stringify(all)); } catch (_) { }
      }
      form.hidden = true; thanks.hidden = false; thanks.focus();
      thanks.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    } catch (err) {
      errBox.textContent = "Sorry, we could not send your RSVP. Please check your connection and try again."; errBox.hidden = false;
      submit.disabled = false; submit.textContent = "Send RSVP";
    }
  });
})();
