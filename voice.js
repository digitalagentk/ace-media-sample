/* Live AI voice call (Gemini Live API) — Ace Media sample by Zimono */
(() => {
  const $ = s => document.querySelector(s);
  const S = () => window.AceSite;
  const T = (en, ar) => S().T(en, ar);
  const MAX_MS = 8 * 60 * 1000; // demo safety cap per call

  const ui = {
    box: $("#callModal"), status: $("#callStatus"), timer: $("#callTimer"), orb: $("#callOrb"),
    ai: $("#capAi"), meter: $("#micMeter"), me: $("#capMe"), mute: $("#callMute"), end: $("#callEnd"), lead: $("#callLead"), leadBody: $("#callLeadBody")
  };

  let ws, ctx, micStream, micNode, analyser, nextTime = 0, sources = [], muted = false,
      t0 = 0, tick, raf, live = false, aiLine = "", meLine = "";

  const b64 = buf => { let s = "", b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = str => { const bin = atob(str), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b.buffer; };
  const setStatus = t => { ui.status.textContent = t; };

  // Captures at the device's own sample rate and downsamples to 16 kHz itself
  // (asking the browser for a 16 kHz context gives silence on Safari/iOS).
  const WORKLET = `class P extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/16000;this.p=0;this.a=0;this.n=0;this.b=new Int16Array(1600);this.i=0;this.l=0}
    process(inp){const c=inp[0]&&inp[0][0];if(!c)return true;
    for(let k=0;k<c.length;k++){this.a+=c[k];this.n++;this.p+=1;
      if(this.p>=this.r){this.p-=this.r;let v=this.a/this.n;this.a=0;this.n=0;v=v>1?1:v<-1?-1:v;const m=v<0?-v:v;this.l=m>this.l?m:this.l*0.999;
        this.b[this.i++]=v<0?v*32768:v*32767;
        if(this.i===this.b.length){this.port.postMessage({pcm:this.b.buffer.slice(0),lvl:this.l});this.i=0}}}
    return true}}registerProcessor('pcm-capture',P);`;

  async function start() {
    if (live) return;
    const site = S();
    ui.box.hidden = false; ui.lead.hidden = true; ui.ai.textContent = ""; ui.me.textContent = ""; aiLine = meLine = "";
    ui.timer.textContent = "00:00"; muted = false; ui.mute.setAttribute("aria-pressed", "false");
    if (!site.hasKey()) { setStatus(T("Voice AI is not configured on this copy (no API key).", "المساعد الصوتي غير مفعّل في هذه النسخة (لا يوجد مفتاح API).")); return; }
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) { setStatus(T("This browser doesn't support voice calls. Try Chrome or Safari.", "هذا المتصفح لا يدعم المكالمات الصوتية. جرّب Chrome أو Safari.")); return; }
    live = true;
    // Create and resume the audio context right inside the tap, before any await,
    // so browsers treat it as user-started (otherwise it can stay suspended = no mic audio).
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume().catch(() => {});
    analyser = ctx.createAnalyser(); analyser.fftSize = 256; analyser.connect(ctx.destination);
    const workletReady = ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" })));
    setStatus(T("Allow the microphone to start the call…", "اسمح باستخدام الميكروفون لبدء المكالمة…"));
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch {
      setStatus(T("Microphone access was blocked. Allow it in your browser settings and try again.", "تمّ رفض الوصول إلى الميكروفون. اسمح به من إعدادات المتصفح ثم حاول مجدداً."));
      return cleanup();
    }
    if (!live) return cleanup();
    setStatus(T("Connecting…", "جارٍ الاتصال…"));
    await workletReady;
    if (ctx.state !== "running") await ctx.resume().catch(() => {});
    micNode = new AudioWorkletNode(ctx, "pcm-capture");
    const silent = ctx.createGain(); silent.gain.value = 0;
    ctx.createMediaStreamSource(micStream).connect(micNode);
    micNode.connect(silent).connect(ctx.destination); // keep the capture node in the render graph
    console.info("Voice call: audio context", ctx.state, ctx.sampleRate + " Hz");

    connect(0);
  }

  let ready = false;
  function connect(i) {
    const site = S(), cfg = site.CFG, models = cfg.liveModels || [cfg.liveModel];
    ready = false;
    const sock = ws = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(cfg.geminiKey)}`);
    sock.onopen = () => sock.send(JSON.stringify({ setup: {
      model: `models/${models[i]}`,
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: cfg.voice || "Puck" } } } },
      systemInstruction: { parts: [{ text: site.aiPrompt("voice") }] },
      tools: [{ functionDeclarations: [{
        name: "save_lead", description: "Save the caller's details so the Ace Media team can call them back.",
        parameters: { type: "OBJECT", properties: { name: { type: "STRING" }, phone: { type: "STRING" }, service: { type: "STRING", description: "The service they need" } }, required: ["name", "phone", "service"] }
      }] }],
      inputAudioTranscription: {}, outputAudioTranscription: {}
    } }));
    sock.onmessage = async e => {
      let m; try { m = JSON.parse(typeof e.data === "string" ? e.data : await e.data.text()); } catch { return; }
      if (m.setupComplete) { ready = true; return onReady(); }
      if (m.toolCall) return onTool(m.toolCall);
      const sc = m.serverContent; if (!sc) return;
      if (sc.interrupted) stopPlayback();
      sc.modelTurn?.parts?.forEach(p => { if (p.inlineData?.data && p.inlineData.mimeType?.startsWith("audio")) play(p.inlineData.data); });
      if (sc.outputTranscription?.text) { aiLine += sc.outputTranscription.text; ui.ai.textContent = aiLine.slice(-220); }
      if (sc.inputTranscription?.text) { meLine += sc.inputTranscription.text; ui.me.textContent = meLine.slice(-160); }
      if (sc.turnComplete) { aiLine = ""; meLine = ""; }
    };
    sock.onclose = e => {
      if (!live || sock !== ws) return;
      console.warn("Live call closed", models[i], e.code, e.reason);
      if (!ready && i + 1 < models.length) return connect(i + 1); // model busy or refused: try the next one
      setStatus(e.code === 1000 ? T("Call ended", "انتهت المكالمة") : T("The call was disconnected. You can try again.", "انقطعت المكالمة. يمكنك المحاولة مجدداً."));
      cleanup();
    };
  }

  function onReady() {
    setStatus(T("Connected · speak any time", "متصل · تحدّث في أي وقت"));
    ui.box.classList.add("live");
    t0 = Date.now();
    tick = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      ui.timer.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
      if (Date.now() - t0 > MAX_MS) end(T("Demo calls are limited to 8 minutes.", "المكالمات التجريبية محدودة بـ 8 دقائق."));
    }, 500);
    let sentChunks = 0;
    micNode.port.onmessage = ev => {
      const lvl = muted ? 0 : Math.min(1, ev.data.lvl * 4);
      ui.meter.style.setProperty("--mic", lvl.toFixed(3));
      ui.box.classList.toggle("hearing", lvl > 0.12);
      if (muted || ws?.readyState !== 1) return;
      ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(ev.data.pcm), mimeType: "audio/pcm;rate=16000" } } }));
      if (++sentChunks === 30) console.info("Voice call: microphone audio is streaming");
    };
    const ar = S().lang === "ar";
    ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: `(A visitor just started a voice call from the website. Greet them warmly in ${ar ? "Arabic" : "English"} in one short sentence as Ace Media's assistant and ask how you can help.)` }] }], turnComplete: true } }));
    animate();
  }

  function onTool(tc) {
    const responses = (tc.functionCalls || []).map(fc => {
      if (fc.name === "save_lead") {
        const a = fc.args || {}, site = S();
        const saved = JSON.parse(localStorage.getItem(site.LEADS_KEY) || "[]");
        saved.push({ ...a, via: "voice", lang: site.lang, at: new Date().toISOString() });
        localStorage.setItem(site.LEADS_KEY, JSON.stringify(saved));
        ui.leadBody.innerHTML = "";
        [[T("Name", "الاسم"), a.name], [T("Phone", "الهاتف"), a.phone], [T("Service", "الخدمة"), a.service]].forEach(([k, v]) => {
          const row = document.createElement("div"); const dt = document.createElement("dt"); const dd = document.createElement("dd");
          dt.textContent = k; dd.textContent = v || "—"; if (k === T("Phone", "الهاتف")) dd.dir = "ltr"; row.append(dt, dd); ui.leadBody.appendChild(row);
        });
        ui.lead.hidden = false;
      }
      return { id: fc.id, name: fc.name, response: { result: "saved" } };
    });
    ws.send(JSON.stringify({ toolResponse: { functionResponses: responses } }));
  }

  function play(data) {
    const pcm = new Int16Array(unb64(data)), f = new Float32Array(pcm.length);
    for (let i = 0; i < pcm.length; i++) f[i] = pcm[i] / 32768;
    const buf = ctx.createBuffer(1, f.length, 24000); buf.copyToChannel(f, 0);
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(analyser);
    nextTime = Math.max(nextTime, ctx.currentTime + 0.03);
    src.start(nextTime); nextTime += buf.duration;
    sources.push(src); src.onended = () => { sources = sources.filter(x => x !== src); };
  }
  function stopPlayback() { sources.forEach(s => { try { s.stop(); } catch {} }); sources = []; nextTime = 0; }

  function animate() {
    const data = new Uint8Array(analyser.frequencyBinCount);
    const loop = () => {
      if (!analyser) return;
      analyser.getByteFrequencyData(data);
      const lvl = data.reduce((a, b) => a + b, 0) / data.length / 255;
      ui.orb.style.setProperty("--lvl", (1 + lvl * 1.6).toFixed(3));
      ui.box.classList.toggle("speaking", lvl > 0.04);
      raf = requestAnimationFrame(loop);
    };
    loop();
  }

  function cleanup() {
    live = false; clearInterval(tick); cancelAnimationFrame(raf);
    ui.box.classList.remove("live", "speaking");
    try { micNode?.port && (micNode.port.onmessage = null); } catch {}
    micStream?.getTracks().forEach(t => t.stop());
    ctx?.close().catch(() => {});
    ui.meter?.style.setProperty("--mic", 0); ui.box.classList.remove("hearing");
    micStream = ctx = micNode = analyser = null; sources = []; nextTime = 0;
  }
  function end(msg) {
    const w = ws; ws = null;
    if (live) { setStatus(msg || T("Call ended", "انتهت المكالمة")); cleanup(); }
    try { w?.close(1000); } catch {}
  }
  function close() { end(); ui.box.hidden = true; }

  ui.end.onclick = () => close();
  $("#callX").onclick = () => close();
  ui.mute.onclick = () => {
    muted = !muted; ui.mute.setAttribute("aria-pressed", String(muted));
    ui.mute.querySelector("span").textContent = muted ? T("Unmute", "إلغاء الكتم") : T("Mute", "كتم");
  };
  addEventListener("keydown", e => { if (e.key === "Escape" && !ui.box.hidden) close(); });
  document.addEventListener("click", e => { if (e.target.closest("[data-call]")) start(); });

  window.AceVoice = { start, end: close };
})();
