(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const INK = "#432b45";
  const URL_ = ((window.MAUM_CONFIG || {}).SCRIPT_URL || "").trim();
  const connected = /^https:\/\/script\.google\.com\/.+\/exec$/.test(URL_);

  // name 값은 apps-script/Code.gs의 MOODS와 같아야 합니다.
  const MOODS = [
    { name: "기뻐요", bg: "#ffd35c", body: "#fff0ad",
      say: "좋은 기분을 나눠 줘서 고마워요.", ask: "무엇이 기쁘게 했나요?",
      shape: "M100 22C122 22 128 42 146 48C168 54 180 74 176 98C174 116 184 134 170 154C154 178 124 178 100 178C76 178 46 178 30 154C16 134 26 116 24 98C20 74 32 54 54 48C72 42 78 22 100 22Z",
      face: '<path d="M62 100q9-13 18 0M120 100q9-13 18 0"/><path d="M76 118h48q-3 27-24 27t-24-27Z" fill="#432b45"/>' },
    { name: "편안해요", bg: "#94d9b5", body: "#d8f5e2",
      say: "느긋한 하루네요.", ask: "무엇이 편안하게 해 줬나요?",
      shape: "M100 52C152 50 186 82 186 122C186 160 150 176 100 176C50 176 14 160 14 122C14 82 48 50 100 52Z",
      face: '<path d="M58 108q10 9 20 0M122 108q10 9 20 0"/><path d="M86 130q14 11 28 0"/>' },
    { name: "그저 그래요", bg: "#c9bfe8", body: "#eee9fb",
      say: "그런 날도 있죠.", ask: "오늘은 어떤 하루였나요?",
      shape: "M60 40H140C164 40 174 54 174 76V142C174 164 162 176 140 176H60C38 176 26 164 26 142V76C26 54 36 40 60 40Z",
      face: '<path d="M70 100v4M130 100v4" stroke-width="11"/><path d="M84 132h32"/>' },
    { name: "지쳤어요", bg: "#f5b48c", body: "#ffe3cf",
      say: "오늘도 애썼어요.", ask: "무엇 때문에 지쳤나요?",
      shape: "M96 78C130 74 146 98 162 122C174 138 194 148 192 164C190 178 160 178 100 178C40 178 10 178 8 164C6 148 28 140 40 120C54 96 66 82 96 78Z",
      face: '<path d="M62 124h20M118 124h20M60 115l22 3M140 115l-22 3" stroke-width="5"/><ellipse cx="100" cy="148" rx="9" ry="7" fill="#432b45"/>' },
    { name: "걱정돼요", bg: "#8fcbe6", body: "#d9f1fb",
      say: "걱정되는 마음, 여기에 적어 봐요.", ask: "어떤 일이 걱정되나요?",
      shape: "M100 26C116 26 120 38 132 42C146 48 144 62 152 72C164 84 156 96 162 110C172 126 160 138 164 152C166 172 136 178 100 178C64 178 34 172 36 152C40 138 28 126 38 110C44 96 36 84 48 72C56 62 54 48 68 42C80 38 84 26 100 26Z",
      face: '<path d="M60 88l18-8M140 88l-18-8" stroke-width="5"/><path d="M72 104v4M128 104v4" stroke-width="11"/><path d="M78 138q7-9 14 0t15 0t15 0"/>' },
    { name: "속상해요", bg: "#f49bb0", body: "#ffdce4",
      say: "속상했겠어요. 천천히 적어도 돼요.", ask: "무엇이 속상하게 했나요?",
      shape: "M106 20C112 46 136 60 156 86C172 106 178 122 172 142C164 168 134 178 100 178C66 178 36 168 28 142C22 122 30 104 46 84C66 60 96 48 106 20Z",
      face: '<path d="M72 108v4M128 108v4" stroke-width="11"/><path d="M82 142q18-16 36 0"/><path d="M139 120q11 16 0 20q-11-4 0-20Z" fill="#76b9e6" stroke="none"/>' }
  ];
  const START = { bg: "#ffb8a8", body: "#ffe9e3", say: $("say").textContent, ask: $("reasonLabel").textContent,
    shape: "M100 36C150 36 180 66 180 110C180 154 150 178 100 178C50 178 20 154 20 110C20 66 50 36 100 36Z",
    face: '<path d="M70 102v5M130 102v5" stroke-width="11"/><path d="M84 128q16 14 32 0"/>' };

  const draw = (m) =>
    `<svg viewBox="0 0 200 190" aria-hidden="true" focusable="false">
      <path d="${m.shape}" fill="${m.body}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <g fill="${m.bg}"><ellipse cx="52" cy="128" rx="11" ry="7"/><ellipse cx="148" cy="128" rx="11" ry="7"/></g>
      <g fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${m.face}</g>
    </svg>`;

  // 선택지 만들기
  const chips = (name, count, unit) => Array.from({ length: count }, (_, i) =>
    `<label class="chip"><input type="radio" name="${name}" value="${i + 1}" aria-label="${i + 1}${unit}" aria-describedby="err-${name}"><span>${i + 1}</span></label>`).join("");
  $("grades").innerHTML = chips("grade", 3, "학년");
  $("classes").innerHTML = chips("classNo", 7, "반");
  for (let i = 1; i <= 32; i++) $("number").add(new Option(i + "번", i));
  $("moods").innerHTML = MOODS.map((m) =>
    `<label class="mood" style="--c:${m.bg}"><input type="radio" name="mood" value="${m.name}" aria-describedby="err-mood"><span>${draw(m)}${m.name}</span></label>`).join("");

  const form = $("form");
  const FIELDS = ["grade", "classNo", "number", "name", "mood", "reason"];

  function show(m) {
    document.body.style.setProperty("--mood", m.bg);
    document.documentElement.style.setProperty("--mood", m.bg);
    document.querySelector("meta[name=theme-color]").content = m.bg;
    const b = $("buddy");
    b.innerHTML = draw(m);
    b.classList.remove("hop");
    void b.offsetWidth;
    b.classList.add("hop");
    $("say").textContent = m.say;
    $("reasonLabel").textContent = m.ask;
  }

  function read() {
    const data = new FormData(form);
    return Object.fromEntries(FIELDS.map((f) => [f, String(data.get(f) || "").trim()]));
  }

  function mark(field, bad) {
    $("err-" + field).hidden = !bad;
    form.querySelector(`[data-field=${field}]`).classList.toggle("bad", bad);
    form.querySelectorAll(`[name=${field}]`).forEach((el) => el.setAttribute("aria-invalid", String(bad)));
  }

  function fail(message) {
    $("fail").textContent = message;
    $("fail").hidden = !message;
  }

  form.addEventListener("input", (e) => {
    const f = e.target.name;
    if (!f) return;
    if (read()[f]) mark(f, false);
    if (f === "mood") show(MOODS.find((m) => m.name === e.target.value));
  });

  // 같은 내용을 다시 보낼 때는 같은 id를 써서 두 번 저장되지 않게 합니다.
  let last = { key: "", id: "" };
  function idFor(entry) {
    const key = JSON.stringify(entry);
    if (key !== last.key) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      last = { key, id: Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("") };
    }
    return last.id;
  }

  async function post(entry) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 40000);
    try {
      // text/plain이어야 Apps Script가 사전 요청(CORS preflight) 없이 받습니다.
      const res = await fetch(URL_, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ ...entry, id: idFor(entry) }),
        signal: stop.signal
      });
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  let sending = false;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    fail("");
    const entry = read();
    const missing = FIELDS.filter((f) => !entry[f]);
    FIELDS.forEach((f) => mark(f, missing.includes(f)));
    if (missing.length) {
      const first = form.querySelector(`[name=${missing[0]}]`);
      first.focus({ preventScroll: true });
      first.closest("[data-field]").scrollIntoView({ block: "center" });
      return;
    }
    if (!connected) return fail("아직 선생님의 스프레드시트와 연결되지 않아 보낼 수 없어요. 선생님께 알려 주세요.");

    sending = true;
    $("send").disabled = true;
    $("send").textContent = "보내는 중이에요";
    try {
      const result = await post(entry);
      if (result.ok) finish();
      else if (result.code === "BUSY") fail("지금 보내는 친구가 많아요. 잠시 뒤 다시 눌러 주세요.");
      else fail("저장하지 못했어요. 다시 눌러도 안 되면 선생님께 알려 주세요.");
    } catch (err) {
      fail("전송을 확인하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요. 적은 내용은 그대로 있어요.");
    } finally {
      sending = false;
      $("send").disabled = false;
      $("send").textContent = "선생님께 보내기";
    }
  });

  function finish() {
    // 함께 쓰는 기기에 앞 친구의 글이 남지 않게 바로 지웁니다.
    form.reset();
    last = { key: "", id: "" };
    form.hidden = true;
    $("done").hidden = false;
    $("say").textContent = "잘 전했어요!";
    window.scrollTo(0, 0);
    $("doneTitle").focus({ preventScroll: true });
  }

  function restart() {
    form.reset();
    FIELDS.forEach((f) => mark(f, false));
    fail("");
    $("done").hidden = true;
    form.hidden = false;
    show(START);
    window.scrollTo(0, 0);
  }
  $("again").addEventListener("click", restart);
  window.addEventListener("pageshow", (e) => { if (e.persisted) restart(); });

  $("notice").hidden = connected;
  form.reset();
  $("buddy").innerHTML = draw(START);
})();
