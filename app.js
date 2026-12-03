/* Ace Media sample site — Sample by Zimono */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  let lang = localStorage.getItem("ace-lang") || "en";

  /* ---------- Data ---------- */
  const ICONS = {
    social: '<path d="M18 8a3 3 0 1 0-2.8-4M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    content: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    buying: '<path d="M3 3v18h18M7 15l4-4 3 3 6-7"/>',
    design: '<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><path d="M12 2a10 10 0 0 0 0 20c1 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2A5.6 5.6 0 0 0 22 11c0-5-4.5-9-10-9z"/>',
    production: '<path d="M4 8h16v12H4zM4 8l3-5h3l-3 5M11 8l3-5h3l-3 5"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-4v12l-6-4"/>',
    web: '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 8h20M9 13l-2 2 2 2M15 13l2 2-2 2"/>',
    brand: '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>',
    pr: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'
  };
  const SERVICES = [
    ["social", "Social Media Management", "إدارة وسائل التواصل الاجتماعي", "Strategy, content calendars and community management that keep your brand active every day.", "استراتيجية وخطط نشر وإدارة للمجتمع الرقمي تُبقي علامتك حاضرة كل يوم."],
    ["content", "Content Creation", "صناعة المحتوى", "Posts, reels and copy written for your audience in Arabic and English.", "منشورات ومقاطع ونصوص مكتوبة لجمهورك بالعربية والإنجليزية."],
    ["buying", "Media Buying", "شراء المساحات الإعلانية", "Paid campaigns planned, placed and optimized for the best return on your budget.", "حملات مدفوعة نخطط لها وننفذها ونحسّنها لتحقيق أفضل عائد على ميزانيتك."],
    ["design", "Graphic Design", "التصميم الجرافيكي", "Campaign artwork, social visuals and print designs that stand out.", "تصاميم حملات ومنشورات ومطبوعات تلفت الأنظار."],
    ["production", "Media Production", "الإنتاج الإعلامي", "Photo and video shoots handled end to end, from concept to final cut.", "جلسات تصوير فوتوغرافي وفيديو ندير كل مراحلها، من الفكرة حتى النسخة النهائية."],
    ["video", "Video Creation", "صناعة الفيديو", "Short-form videos, ads and motion graphics made to stop the scroll.", "فيديوهات قصيرة وإعلانات ورسوم متحركة تشدّ الانتباه من اللحظة الأولى."],
    ["web", "Web Development", "تطوير المواقع", "Fast, responsive websites that turn visitors into customers.", "مواقع سريعة ومتجاوبة تحوّل الزوار إلى عملاء."],
    ["brand", "Brand Solutions", "حلول العلامات التجارية", "Positioning, visual identity and brand guidelines that give your business a clear voice.", "تموضع وهوية بصرية وأدلة استخدام تمنح علامتك صوتاً واضحاً."],
    ["pr", "Public Relations", "العلاقات العامة", "Media relations and reputation management that build trust.", "علاقات إعلامية وإدارة للسمعة تبني الثقة."]
  ];
  const CATS = { video: ["Video", "فيديو"], design: ["Design", "تصميم"], social: ["Social", "سوشيال ميديا"] };
  const WORK = ["video", "design", "social", "social", "video", "design", "design", "social", "video"];
  const GRADS = [
    "linear-gradient(135deg,#3a0507,#e3262b)", "linear-gradient(160deg,#1a1a1a,#7a0d10 70%,#ea4723)",
    "linear-gradient(200deg,#111,#4a0a0c)", "linear-gradient(135deg,#5c0a0d,#ea4723)",
    "linear-gradient(45deg,#141414,#b3161b)", "linear-gradient(170deg,#2a0a0b,#e3262b 60%,#ff8a3d)",
    "linear-gradient(120deg,#161616,#6b0f12)", "linear-gradient(220deg,#8a1215,#0a0a0c)", "linear-gradient(135deg,#4a0a0c,#ff6b57)"
  ];
  const PACKAGES = [
    { id: "starter", en: "Starter", ar: "الأساسية", f: [["Social media management", "إدارة وسائل التواصل"], ["Monthly content calendar", "خطة محتوى شهرية"], ["Monthly performance report", "تقرير أداء شهري"]] },
    { id: "growth", en: "Growth", ar: "النمو", featured: true, f: [["Everything in Starter", "كل ما في الباقة الأساسية"], ["Media buying management", "إدارة الإعلانات المدفوعة"], ["Short-form video content", "محتوى فيديو قصير"], ["Graphic design support", "دعم في التصميم الجرافيكي"]] },
    { id: "premium", en: "Premium", ar: "المتميّزة", f: [["Everything in Growth", "كل ما في باقة النمو"], ["Production days on location", "أيام تصوير وإنتاج ميداني"], ["Brand and PR support", "دعم للعلامة التجارية والعلاقات العامة"], ["Dedicated account team", "فريق حسابات مخصّص"]] }
  ];

  /* ---------- Arabic dictionary (English is read from the HTML) ---------- */
  const AR = {
    skip: "انتقل إلى المحتوى",
    "nav.work": "أعمالنا", "nav.services": "خدماتنا", "nav.results": "النتائج", "nav.packages": "الباقات", "nav.contact": "تواصل معنا",
    "hero.ph": "مكان مخصص لفيديو الخلفية",
    "hero.eyebrow": "وكالة تسويق وإعلان · لبنان والعراق",
    "hero.title": "رؤيتك،<br><em>مهمتنا</em>",
    "hero.sub": "وكالة تسويق وإعلان متكاملة في لبنان والعراق: الاستراتيجية والمحتوى والإنتاج والنمو تحت سقف واحد.",
    "hero.cta1": "شاهد أعمالنا", "hero.cta2": "تواصل معنا",
    "reel.eyebrow": "عرض الأعمال", "reel.title": "أعمالنا بالصوت والصورة", "reel.ph": "مكان مخصص لفيديو عرض الأعمال. أضف الفيديو النهائي هنا.",
    "svc.eyebrow": "الخدمات", "svc.title": "ماذا نقدّم", "svc.sub": "تسع خدمات، فريق واحد، وهدف واحد: نتائج ملموسة.",
    "work.eyebrow": "معرض الأعمال", "work.title": "أعمال مختارة",
    "f.all": "الكل", "f.video": "فيديو", "f.design": "تصميم", "f.social": "سوشيال ميديا",
    "cl.eyebrow": "عملاؤنا", "cl.title": "علامات تجارية نعمل معها", "cl.note": "أماكن مخصصة للشعارات. تُستبدل بشعارات العملاء المعتمدة.",
    "res.eyebrow": "النتائج", "res.title": "أرقام تتحدث عنّا", "res.badge": "رقم توضيحي",
    "res.projects": "مشروع منجز", "res.clients": "عميل", "res.videos": "فيديو منتج",
    "res.note": "أرقام توضيحية لغرض التصميم فقط، وستُستبدل بأرقام Ace Media الفعلية.",
    "pk.eyebrow": "ابدأ مشروعك", "pk.title": "اختر باقتك وادفع عبر الإنترنت",
    "pk.sub": "باقات توضيحية لعرض طريقة دفع العربون عبر الموقع. المحتوى والأسعار تحدّدها Ace Media.",
    "ct.eyebrow": "تواصل معنا", "ct.title": "لنتحدّث", "ct.sub": "أخبرنا عن مشروعك وسنعود إليك قريباً.",
    "ct.lb": "لبنان", "ct.iq": "العراق", "ct.lbAddr": "بيروت، طريق المطار", "ct.iqAddr": "النجف الأشرف، جامعة الوفاء", "ct.follow": "تابعونا",
    "fm.name": "الاسم الكامل", "fm.email": "البريد الإلكتروني", "fm.phone": "رقم الهاتف", "fm.country": "البلد", "fm.other": "بلد آخر",
    "fm.service": "الخدمة المطلوبة", "fm.msg": "رسالتك", "fm.send": "إرسال الرسالة",
    "ft.copy": "© 2026 Ace Media. لبنان · العراق", "ft.sample": "نموذج من إعداد Zimono · تصميم تجريبي وليس الموقع الرسمي",
    "pay.eyebrow": "دفع آمن · نسخة تجريبية", "pay.title": "ادفع عربون مشروعك", "pay.pkg": "الباقة", "pay.amount": "العربون",
    "pay.method": "طريقة الدفع", "pay.card": "بطاقة (Visa / Mastercard)", "pay.whish": "Whish Money (لبنان)", "pay.zain": "زين كاش (العراق)",
    "pay.confirm": "تأكيد الدفع التجريبي",
    "pay.note": "وضع تجريبي: لا يتم جمع أي بيانات بطاقة ولا يُقتطع أي مبلغ. يُربط مزوّد دفع حقيقي بعد الموافقة.",
    "pay.done": "تمّ الدفع التجريبي", "pay.doneNote": "في الموقع الفعلي، يصل إيصال للعميل ويتم إشعار فريق Ace Media فوراً.", "pay.close": "إغلاق",
    "chat.name": "مساعد Ace", "chat.status": "ذكاء اصطناعي مباشر · نسخة تجريبية", "chat.ph": "اكتب رسالتك…",
    "demo.bar": "<b>موقع تجريبي</b> من إعداد Zimono، تصوّر مقترح لـ Ace Media. المحادثة والمكالمة الصوتية بالذكاء الاصطناعي تعملان مباشرةً للتجربة.",
    "hero.cta3": "اتصل بمساعدنا الذكي الآن",
    "fab.call": "اتصل بنا الآن", "fab.callSub": "مساعد ذكي · يردّ فوراً", "fab.msg": "راسلنا",
    "call.title": "مساعد Ace الصوتي", "call.mic": "الميكروفون", "call.mute": "كتم", "call.end": "إنهاء المكالمة", "call.leadTitle": "تمّ تسجيل الطلب",
    "call.note": "مكالمة تجريبية بالذكاء الاصطناعي على موقع تجريبي. تحتاج إلى السماح باستخدام الميكروفون."
  };
  const EN = {};
  $$("[data-i18n]").forEach(el => { EN[el.dataset.i18n] ??= el.innerHTML; });
  $$("[data-i18n-ph]").forEach(el => { EN[el.dataset.i18nPh] = el.placeholder; });

  const T = (en, ar) => (lang === "ar" ? ar : en);
  const ltr = s => "\u2066" + s + "\u2069";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Render dynamic blocks ---------- */
  function renderServices() {
    $("#servicesGrid").innerHTML = SERVICES.map(([ic, en, ar, den, dar], i) => `
      <article class="card reveal">
        <span class="num">0${i + 1}</span>
        <div class="icon"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[ic]}</svg></div>
        <h3>${T(en, ar)}</h3><p>${T(den, dar)}</p>
      </article>`).join("");
    $$(".svc-select").forEach(s => {
      const v = s.value;
      s.innerHTML = `<option value="">${T("Choose a service", "اختر خدمة")}</option>` + SERVICES.map(x => `<option value="${x[1]}">${T(x[1], x[2])}</option>`).join("");
      s.value = v;
    });
  }
  function renderWork() {
    const counts = {};
    $("#portfolioGrid").innerHTML = WORK.map((c, i) => {
      counts[c] = (counts[c] || 0) + 1;
      const n = String(counts[c]).padStart(2, "0");
      return `<article class="item reveal" data-cat="${c}" tabindex="0">
        <div class="art" style="background:${GRADS[i]}"><span>${CATS[c][0][0]}${n}</span></div>
        <span class="ph-tag">${T("Image placeholder", "صورة مؤقتة")}</span>
        <div class="over"><small>${T(...CATS[c])}</small><b>${T(`${CATS[c][0]} project ${n}`, `مشروع ${CATS[c][1]} ${n}`)}</b><i>${T("Project title and image to be added", "يُضاف عنوان المشروع والصورة لاحقاً")}</i></div>
      </article>`;
    }).join("");
    applyFilter($(".chip.active").dataset.filter);
  }
  function renderLogos() {
    const one = Array.from({ length: 8 }, (_, i) => `<div class="logo-ph">${T("Client logo", "شعار عميل")} ${i + 1}</div>`).join("");
    $("#logoTrack").innerHTML = one + one.replace(/class="logo-ph"/g, 'class="logo-ph" aria-hidden="true"');
  }
  function renderPackages() {
    $("#packagesGrid").innerHTML = PACKAGES.map(p => `
      <article class="card pkg reveal ${p.featured ? "featured" : ""}">
        ${p.featured ? `<span class="tag">${T("Most popular", "الأكثر طلباً")}</span>` : ""}
        <h3>${T(p.en, p.ar)}</h3>
        <div class="price">$ —<small> ${T("/ month · price to be confirmed", "/ شهرياً · السعر يُحدَّد لاحقاً")}</small></div>
        <ul>${p.f.map(f => `<li>${T(...f)}</li>`).join("")}</ul>
        <button class="btn ${p.featured ? "btn-primary" : "btn-ghost"}" data-pay="${p.id}">${T("Pay deposit", "ادفع العربون")}</button>
      </article>`).join("");
  }

  /* ---------- Language ---------- */
  function setLang(l) {
    lang = l;
    localStorage.setItem("ace-lang", l);
    const html = document.documentElement;
    html.lang = l; html.dir = l === "ar" ? "rtl" : "ltr";
    $$("[data-i18n]").forEach(el => { const k = el.dataset.i18n; el.innerHTML = l === "ar" ? (AR[k] ?? EN[k]) : EN[k]; });
    $$("[data-i18n-ph]").forEach(el => { const k = el.dataset.i18nPh; el.placeholder = l === "ar" ? AR[k] : EN[k]; });
    $("#langBtn").textContent = l === "ar" ? "English" : "العربية";
    $("#langBtn").setAttribute("aria-label", l === "ar" ? "Switch to English" : "التبديل إلى العربية");
    document.title = T("Ace Media | Marketing & Advertising Agency in Lebanon & Iraq", "Ace Media | وكالة تسويق وإعلان في لبنان والعراق");
    renderServices(); renderWork(); renderLogos(); renderPackages();
    observeReveals();
    if (chatStarted) resetChat();
  }

  /* ---------- Reveal on scroll ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
  function observeReveals() {
    $$(".reveal:not(.in)").forEach((el, i) => {
      el.style.transitionDelay = `${(i % 3) * 80}ms`;
      io ? io.observe(el) : el.classList.add("in");
    });
  }

  /* ---------- Counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to, t0 = performance.now(), d = 1800;
    const tick = now => { const p = Math.min((now - t0) / d, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); cio.unobserve(el);
  }), { threshold: 0.5 });
  $$(".count").forEach(el => cio.observe(el));

  /* ---------- Nav ---------- */
  const nav = $(".nav"), burger = $("#burger"), links = $("#navLinks");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 30), { passive: true });
  burger.onclick = () => { const o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
  links.addEventListener("click", e => { if (e.target.tagName === "A") { links.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });
  $("#langBtn").onclick = () => setLang(lang === "ar" ? "en" : "ar");
  $("#playBtn").onclick = () => alert(T("Showreel placeholder: the final Ace Media reel will play here.", "مكان مخصص لفيديو عرض الأعمال: سيُعرض فيديو Ace Media النهائي هنا."));

  /* Card spotlight */
  document.addEventListener("pointermove", e => {
    const c = e.target.closest?.(".card"); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", `${e.clientX - r.left}px`); c.style.setProperty("--my", `${e.clientY - r.top}px`);
  });

  /* ---------- Portfolio filter ---------- */
  function applyFilter(f) {
    $$(".item").forEach(it => it.classList.toggle("hide", f !== "all" && it.dataset.cat !== f));
  }
  $$(".chip").forEach(ch => ch.onclick = () => {
    $$(".chip").forEach(c => c.classList.toggle("active", c === ch));
    applyFilter(ch.dataset.filter);
    $$(".item:not(.hide)").forEach(it => it.classList.add("in"));
  });

  /* ---------- Contact form (demo) ---------- */
  $("#contactForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, st = $("#formStatus");
    let ok = true;
    ["name", "email", "message"].forEach(n => {
      const el = f.elements[n], bad = !el.value.trim() || (n === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
      el.classList.toggle("invalid", bad); if (bad) ok = false;
    });
    if (!ok) { st.className = "form-status err"; st.textContent = T("Please fill in your name, a valid email and a message.", "يرجى إدخال الاسم وبريد إلكتروني صحيح والرسالة."); return; }
    st.className = "form-status ok";
    st.textContent = T(`Thank you, ${f.elements.name.value.trim()}! (Demo: this form is not connected yet, so nothing was sent.)`, `شكراً لك يا ${f.elements.name.value.trim()}! (نسخة تجريبية: النموذج غير مربوط بعد، لذلك لم يُرسل شيء.)`);
    f.reset();
  });

  /* ---------- Payment demo ---------- */
  const modal = $("#payModal");
  let lastFocus;
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-pay]");
    if (b) {
      const p = PACKAGES.find(x => x.id === b.dataset.pay);
      $("#payPkg").textContent = T(p.en, p.ar);
      $("#payAmount").textContent = T("To be confirmed", "يُحدَّد لاحقاً");
      $("#payStep1").hidden = false; $("#payStep2").hidden = true;
      lastFocus = b; modal.hidden = false; $("#payConfirm").focus();
    }
    if (e.target.closest("[data-close]") || e.target === modal) closeModal();
  });
  function closeModal() { modal.hidden = true; lastFocus?.focus(); }
  $("#payConfirm").onclick = () => {
    const btn = $("#payConfirm"); btn.disabled = true; btn.textContent = T("Processing…", "جارٍ المعالجة…");
    setTimeout(() => {
      btn.disabled = false; btn.innerHTML = lang === "ar" ? AR["pay.confirm"] : EN["pay.confirm"];
      $("#payStep1").hidden = true; $("#payStep2").hidden = false;
    }, 1200);
  };
  addEventListener("keydown", e => { if (e.key === "Escape") { if (!modal.hidden) closeModal(); else if (!chat.hidden) toggleChat(false); } });

  /* ---------- AI assistant (mock, rule-based) ---------- */
  const chat = $("#chat"), body = $("#chatBody"), quick = $("#chatQuick"), fab = $("#chatFab");
  let chatStarted = false, lead = null;
  const LEADS_KEY = "ace-demo-leads";

  function toggleChat(open = chat.hidden) {
    chat.hidden = !open; fab.setAttribute("aria-expanded", open);
    if (open) { if (!chatStarted) resetChat(); $("#chatText").focus(); } else fab.focus();
  }
  fab.onclick = () => toggleChat();
  $("#chatClose").onclick = () => toggleChat(false);

  function add(text, who = "bot") {
    const m = document.createElement("div"); m.className = `msg ${who}`; m.textContent = text;
    body.appendChild(m); body.scrollTop = body.scrollHeight; return m;
  }
  function bot(text, chips = mainChips()) {
    const t = add("…", "bot typing");
    setTimeout(() => { t.classList.remove("typing"); t.textContent = text; setChips(chips); body.scrollTop = body.scrollHeight; }, 550);
  }
  function setChips(list) { quick.innerHTML = ""; list.forEach(([label, fn]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.onclick = () => { if (!label.startsWith("📞")) add(label, "me"); fn(); }; quick.appendChild(b); }); }
  const mainChips = () => [
    [T("Our services", "خدماتكم"), () => reply("services")],
    [T("Where are you?", "أين أنتم؟"), () => reply("where")],
    [T("Contact details", "معلومات التواصل"), () => reply("contact")],
    [T("Get a quote", "اطلب عرض سعر"), startLead],
    [T("📞 Call instead", "📞 اتصل بدلاً من ذلك"), () => window.AceVoice?.start()]
  ];
  function resetChat() {
    chatStarted = true; lead = null; body.innerHTML = ""; quick.innerHTML = "";
    bot(T("Hi! I'm the Ace Media assistant. Ask me about our services, locations or contact details, or leave your details and our team will call you back. You can also talk to me by voice.",
          "أهلاً بك! أنا مساعد Ace Media. اسألني عن خدماتنا أو مكاتبنا أو طرق التواصل، أو اترك بياناتك وسيتصل بك فريقنا. ويمكنك أيضاً التحدث معي صوتياً."));
  }
  const ANSWERS = {
    services: () => T(`We offer ${SERVICES.length} services:\n• ` + SERVICES.map(s => s[1]).join("\n• "), `نقدّم ${SERVICES.length} خدمات:\n• ` + SERVICES.map(s => s[2]).join("\n• ")),
    where: () => T("We have offices in Lebanon (Beirut, Airport Road) and Iraq (Al Najaf Al Ashraf, Al Wafaa University).", "لدينا مكتبان: في لبنان (بيروت، طريق المطار) وفي العراق (النجف الأشرف، جامعة الوفاء)."),
    contact: () => T("Email: info@ace-connect.com\nLebanon: +961 81 987 761\nIraq: +964 7777477730", `البريد الإلكتروني: ${ltr("info@ace-connect.com")}\nلبنان: ${ltr("+961 81 987 761")}\nالعراق: ${ltr("+964 7777477730")}`),
    price: () => T("Every project is priced to its scope. Leave your details and the team will send a tailored quote.", "يُسعَّر كل مشروع حسب نطاقه. اترك بياناتك وسيرسل لك الفريق عرض سعر مناسباً."),
    hi: () => T("Hello! How can I help you today?", "أهلاً وسهلاً! كيف يمكنني مساعدتك اليوم؟"),
    thanks: () => T("You're welcome! Anything else I can help with?", "على الرحب والسعة! هل من شيء آخر أستطيع مساعدتك به؟"),
    pay: () => T("You can pay a project deposit online from the Packages section. (Payments are in demo mode on this sample.)", "يمكنك دفع عربون المشروع من قسم الباقات. (الدفع في وضع تجريبي في هذا النموذج.)"),
    fallback: () => T("I'm a demo assistant, so I only know the basics. Would you like a team member to call you back?", "أنا مساعد تجريبي وأعرف الأساسيات فقط. هل تريد أن يتصل بك أحد أعضاء الفريق؟")
  };
  function reply(k) { bot(ANSWERS[k](), k === "fallback" || k === "price" ? [[T("Yes, call me back", "نعم، اتصلوا بي"), startLead], ...mainChips().slice(0, 3)] : mainChips()); }

  const RULES = [
    [/thank|شكر|مشكور/i, "thanks"],
    [/price|cost|quote|budget|how much|سعر|اسعار|أسعار|كلفة|تكلفة|عرض/i, "price"],
    [/pay|deposit|دفع|عربون/i, "pay"],
    [/where|location|office|lebanon|iraq|beirut|baghdad|erbil|وين|أين|اين|مكتب|لبنان|العراق|موقع/i, "where"],
    [/contact|phone|email|call|number|whatsapp|تواصل|هاتف|رقم|ايميل|بريد|اتصال|واتس/i, "contact"],
    [/service|offer|do you|social|video|design|web|brand|media|pr\b|خدم|تقدم|تصميم|فيديو|موقع|سوشيال|إعلان|اعلان/i, "services"],
    [/\b(hi|hello|hey|salam)\b|مرحب|اهلا|أهلا|السلام|هلا/i, "hi"]
  ];

  function startLead() {
    lead = { step: "name" };
    bot(T("Great! What's your name?", "رائع! ما اسمك؟"), []);
  }
  function leadStep(text) {
    if (lead.step === "name") {
      if (text.length < 2) return bot(T("Please type your name.", "يرجى كتابة اسمك."), []);
      lead.name = text; lead.step = "phone";
      return bot(T(`Nice to meet you, ${text}! What's your phone number (with country code)?`, `تشرّفنا يا ${text}! ما رقم هاتفك (مع رمز البلد)؟`), []);
    }
    if (lead.step === "phone") {
      const digits = text.replace(/[^\d]/g, "");
      if (digits.length < 7 || digits.length > 15) return bot(T("That doesn't look like a valid phone number. Please try again, e.g. +961 70 000 000.", `يبدو أن الرقم غير صحيح. يرجى المحاولة مجدداً، مثلاً ${ltr("+961 70 000 000")}.`), []);
      lead.phone = text; lead.step = "service";
      return bot(T("Which service do you need?", "ما الخدمة التي تحتاجها؟"), SERVICES.map(s => [T(s[1], s[2]), () => finishLead(T(s[1], s[2]))]));
    }
    if (lead.step === "service") return finishLead(text);
  }
  function finishLead(service) {
    lead.service = service;
    const saved = JSON.parse(localStorage.getItem(LEADS_KEY) || "[]");
    saved.push({ name: lead.name, phone: lead.phone, service, lang, at: new Date().toISOString() });
    localStorage.setItem(LEADS_KEY, JSON.stringify(saved));
    const { name, phone } = lead; lead = null;
    bot(T(`Thanks, ${name}! Here's what I've noted:\nName: ${name}\nPhone: ${phone}\nService: ${service}\n\nDemo: in the live version this goes straight to the Ace Media team (email, WhatsApp or CRM), and they'll call you back.`,
          `شكراً يا ${name}! هذه البيانات التي سجّلتها:\nالاسم: ${name}\nالهاتف: ${ltr(phone)}\nالخدمة: ${service}\n\nنسخة تجريبية: في الموقع الفعلي تصل هذه البيانات مباشرة إلى فريق Ace Media (بريد إلكتروني أو واتساب أو نظام CRM) ليتواصلوا معك.`));
  }
  /* ---------- Real AI replies (Gemini) with the scripted rules as fallback ---------- */
  const CFG = window.ACE_CONFIG || {};
  const hasKey = () => CFG.geminiKey && !CFG.geminiKey.startsWith("__");
  const history = [];
  function aiPrompt(mode) {
    return `You are the ${mode === "voice" ? "voice receptionist on a live phone-style call" : "website chat assistant"} for Ace Media, a full-service marketing and advertising agency working in Lebanon and Iraq. In Arabic, describe Ace Media as «وكالة تسويق وإعلان», never as «وكالة إعلامية».
Known facts (use ONLY these, never invent anything else):
- Services: ${SERVICES.map(x => x[1]).join(", ")}.
- Markets: Lebanon and Iraq. Offices: Beirut, Airport Road (Lebanon) and Al Najaf Al Ashraf, Al Wafaa University (Iraq).
- Email: info@ace-connect.com. Lebanon phone: +961 81 987 761. Iraq phone: +964 7777477730.
- Clients can pay a project deposit online from the Packages section of the website.
Rules:
- Never invent prices, client names, results, numbers, addresses or opening hours. If asked, say the team will confirm and offer a callback.
- Your main goal is to help and to collect a lead: the visitor's name, phone number and the service they need.${mode === "voice" ? " When you have all three, read them back to confirm, then call the save_lead tool, then thank them and say the team will call them back." : ""}
- Reply in the visitor's language. For Arabic, use clear, friendly Levantine or Iraqi-friendly Arabic. The site's current language is ${lang === "ar" ? "Arabic" : "English"}.
- Keep answers short: ${mode === "voice" ? "one or two spoken sentences, natural and warm" : "at most 3 short sentences, plain text, no markdown"}.
- If asked, you may say this is a demo assistant on a sample website.${mode === "chat" ? "\n- If the visitor wants a quote, a callback or to leave their details, first write your complete reply with normal punctuation, then add the token [LEAD] on a new line." : ""}`;
  }
  async function askAI(text) {
    history.push({ role: "user", parts: [{ text }] });
    let d, lastErr;
    for (const model of CFG.textModels || []) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": CFG.geminiKey },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: aiPrompt("chat") }] }, contents: history.slice(-12), generationConfig: { maxOutputTokens: 500 } })
        });
        if (r.ok) { d = await r.json(); break; }
        lastErr = new Error(`${model} ${r.status}`);
      } catch (err) { lastErr = err; }
    }
    if (!d) { history.pop(); throw lastErr || new Error("no model"); }
    const out = (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || "").join("").trim();
    if (!out) { history.pop(); throw new Error("empty"); }
    history.push({ role: "model", parts: [{ text: out }] });
    return out;
  }
  $("#chatForm").addEventListener("submit", async e => {
    e.preventDefault();
    const inp = $("#chatText"), text = inp.value.trim(); if (!text) return;
    inp.value = ""; add(text, "me"); quick.innerHTML = "";
    if (lead) return leadStep(text);
    if (/call me|callback|اتصلوا|اتصل بي/i.test(text)) return startLead();
    if (hasKey()) {
      const t = add("…", "bot typing");
      try {
        let out = await askAI(text);
        const wantsLead = out.includes("[LEAD]");
        out = out.replace(/\s*\[LEAD\]\s*/g, " ").replace(/[*#_`]/g, "").trim();
        t.classList.remove("typing"); t.textContent = out; body.scrollTop = body.scrollHeight;
        setChips(wantsLead ? [[T("Leave my details", "أترك بياناتي"), startLead], ...mainChips().slice(0, 3)] : mainChips());
        return;
      } catch (err) { console.warn("AI chat fell back to scripted replies:", err.message); t.remove(); }
    }
    const hit = RULES.find(([re]) => re.test(text));
    reply(hit ? hit[1] : "fallback");
  });
  window.AceSite = { get lang() { return lang; }, T, SERVICES, LEADS_KEY, aiPrompt, hasKey, CFG };

  /* ---------- Init ---------- */
  setLang(lang);
})();
