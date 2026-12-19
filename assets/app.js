// ---- site settings: fill in when the server is hosted ----
const SITE = {
  name: "CS2 Cases",
  ip: "",          // e.g. "123.45.67.89:27015"  (empty = "скоро откроется")
  discord: "",     // e.g. "https://discord.gg/xxxx"
};

const RARITY = {
  common: ["#b0c3d9", "Обычный"], uncommon: ["#5e98d9", "Необычный"], rare: ["#4b69ff", "Редкий"],
  mythical: ["#8847ff", "Мифический"], legendary: ["#d32ce6", "Легендарный"], ancient: ["#eb4b4b", "Древний"],
  gold: ["#e4ae39", "Золотой"],
};
const ORDER = ["common", "uncommon", "rare", "mythical", "legendary", "ancient", "gold"];
const CHAT_COLORS = {
  Grey: "#c0c0c0", Green: "#40ff40", LightGreen: "#a2ff47", Red: "#ff4040", LightRed: "#ff7070", Blue: "#4b69ff",
  LightBlue: "#5e98d9", Purple: "#b981f0", Magenta: "#d32ce6", Gold: "#e4ae39", Yellow: "#ece36a", Orange: "#e4ae39",
  Olive: "#b6d43a", Lime: "#a2ff47", White: "#ffffff",
};
const PALETTES = {
  rainbow: "linear-gradient(90deg,#ff4040,#e4ae39,#40ff40,#5e98d9,#b981f0)",
  fire: "linear-gradient(90deg,#ff4040,#e4ae39,#ece36a)", ice: "linear-gradient(90deg,#ffffff,#5e98d9,#4b69ff)",
  toxic: "linear-gradient(90deg,#a2ff47,#40ff40,#b6d43a)", gold: "linear-gradient(90deg,#ece36a,#e4ae39)",
  sunset: "linear-gradient(90deg,#e4ae39,#ff7070,#d32ce6)", ocean: "linear-gradient(90deg,#5e98d9,#4b69ff,#b981f0)",
  candy: "linear-gradient(90deg,#d32ce6,#ffffff,#ff7070)", police: "linear-gradient(90deg,#ff4040,#4b69ff)",
};
const TYPE_ICON = {
  chat_tag: "[ ]", name_color: "Aa", trail: "〰", kill_effect: "✦", join_message: "»", player_color: "●",
  valve_skin: "▲", knife: "★", gloves: "✋", agent: "☻", music: "♪", pin: "◉", sticker: "◈", keychain: "⚲",
};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const rank = (r) => ORDER.indexOf(r);
const fmtChance = (c) => (c >= 1 ? c.toFixed(1) : c >= 0.1 ? c.toFixed(2) : c.toFixed(3)).replace(/\.?0+$/, "") + "%";

function iconStyle(d) {
  const key = (d.color || "").toLowerCase();
  if (PALETTES[key]) return `background:${PALETTES[key]};-webkit-background-clip:text;background-clip:text;color:transparent`;
  const hex = CHAT_COLORS[d.color] || (/^#/.test(d.color) ? d.color : RARITY[d.rarity]?.[0] || "#fff");
  return `color:${hex}`;
}

function tile(d, extra = "") {
  const color = RARITY[d.rarity]?.[0] || "#b0c3d9";
  const pic = d.image
    ? `<img src="${esc(d.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
    : `<div class="ico" style="${iconStyle(d)}">${TYPE_ICON[d.type] || "?"}</div>`;
  return `<div class="tile" style="--r:${color}" title="${esc(d.name)}">${pic}<div class="nm">${esc(d.name)}</div>${extra}</div>`;
}

function pick(drops) {
  const total = drops.reduce((a, d) => a + d.chance, 0);
  let r = Math.random() * total;
  for (const d of drops) if ((r -= d.chance) < 0) return d;
  return drops[drops.length - 1];
}

// Fills a track with random tiles, puts the winner at index `win` and scrolls it under the marker.
function spin(track, drops, onDone) {
  const win = 42, count = 50, step = 128;   // tile width 120 + gap 8
  const winner = pick(drops);
  const items = Array.from({ length: count }, (_, i) => (i === win ? winner : pick(drops)));
  track.style.transition = "none";
  track.style.transform = "translateX(0)";
  track.innerHTML = items.map((d) => tile(d)).join("");
  const box = track.parentElement.clientWidth;
  const jitter = Math.random() * 100 - 50;
  const offset = win * step + 60 - box / 2 + jitter;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    track.style.transition = "transform 5.5s cubic-bezier(.08,.6,.12,1)";
    track.style.transform = `translateX(-${offset}px)`;
  }));
  setTimeout(() => onDone && onDone(winner), 5600);
}

function inSeason(c) {
  if (!c.from || !c.to) return true;
  const now = new Date(), md = (now.getMonth() + 1) * 100 + now.getDate();
  const a = +c.from.replace("-", ""), b = +c.to.replace("-", "");
  return a <= b ? md >= a && md <= b : md >= a || md <= b;
}

function renderCases(data) {
  const grid = $("#case-grid");
  grid.innerHTML = data.cases.filter(inSeason).map((c, i) => {
    const best = [...c.drops].sort((a, b) => rank(b.rarity) - rank(a.rarity) || !!b.image - !!a.image)[0];
    const top = [...c.drops].sort((a, b) => !!b.image - !!a.image || rank(b.rarity) - rank(a.rarity))[0];
    const show = top.image ? top : best;
    const img = show.image ? `<img src="${esc(show.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
      : `<div class="ico" style="font-size:44px;${iconStyle(show)}">${TYPE_ICON[show.type] || "?"}</div>`;
    const free = c.id === data.freeCase ? `<span class="badge">Бесплатно раз в день</span>` : "";
    const season = c.from ? `<span class="badge">Сезонный до ${c.to.split("-").reverse().join(".")}</span>` : "";
    return `<button class="case" type="button" data-i="${i}">
      <div class="case-img">${img}</div>
      <div class="case-name">${esc(c.name)}</div>${free}${season}
      <div class="case-meta"><span>${c.drops.length} предметов</span><span class="price">${c.price} ◆</span></div>
    </button>`;
  }).join("");
  const visible = data.cases.filter(inSeason);
  grid.querySelectorAll(".case").forEach((el) => el.addEventListener("click", () => openCase(visible[+el.dataset.i])));
}

let current = null, spinning = false;
function openCase(c) {
  current = c;
  $("#modal-title").textContent = c.name;
  $("#modal-sub").textContent = `${c.price} поинтов · ${c.drops.length} предметов`;
  $("#modal-result").textContent = "";
  const sorted = [...c.drops].sort((a, b) => rank(b.rarity) - rank(a.rarity) || a.chance - b.chance);
  $("#modal-drops").innerHTML = sorted.map((d) => tile(d, `<div class="ch">${RARITY[d.rarity]?.[1] || ""} · ${fmtChance(d.chance)}</div>`)).join("");
  const track = $("#modal-track");
  track.style.transition = "none";
  track.style.transform = "translateX(0)";
  track.innerHTML = Array.from({ length: 12 }, () => tile(pick(c.drops))).join("");
  $("#modal").hidden = false;
  document.body.style.overflow = "hidden";
}
function closeModal() {
  $("#modal").hidden = true;
  document.body.style.overflow = "";
}

function renderPoints(data) {
  const p = data.points || {};
  const rows = [
    ["Убийство", `+${p.Kill}`], ["Хедшот (бонус)", `+${p.HeadshotBonus}`], ["Помощь", `+${p.Assist}`],
    ["Победа в раунде", `+${p.RoundWin}`], ["MVP", `+${p.Mvp}`], ["Минута на сервере", `+${p.PerMinutePlayed}`],
    ["Победа в дуэли", `+${p.DuelWin}`], ["Старт для новичка", `${p.StartingPoints}`],
  ];
  $("#points-table").innerHTML = rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("");
  const names = Object.fromEntries(data.cases.map((c) => [c.id, c.name]));
  $("#streak").innerHTML = (data.daily || []).map((d, i) =>
    `<div class="day${d.CaseId ? " big" : ""}"><b>День ${i + 1}</b><span>+${d.Points}</span>${d.CaseId ? `<small>${esc(names[d.CaseId] || "кейс")}</small>` : ""}</div>`).join("");
}

function setupSite() {
  document.querySelectorAll('[data-site="name"]').forEach((el) => (el.textContent = SITE.name));
  $("#year").textContent = new Date().getFullYear();
  const discord = $('[data-site="discord"]');
  if (SITE.discord) discord.href = SITE.discord; else discord.style.display = "none";
  const connect = $("#connect"), copy = $("#copy-ip");
  if (SITE.ip) {
    connect.href = `steam://connect/${SITE.ip}`;
    $("#status-dot").classList.add("on");
    $("#status-text").textContent = `IP: ${SITE.ip}`;
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(`connect ${SITE.ip}`); copy.textContent = "Скопировано"; }
      catch { copy.textContent = SITE.ip; }
      setTimeout(() => (copy.textContent = "Скопировать IP"), 1800);
    });
  } else {
    for (const b of [connect, copy]) { b.setAttribute("aria-disabled", "true"); b.addEventListener("click", (e) => e.preventDefault()); }
  }
}

async function main() {
  setupSite();
  let data;
  try { data = await (await fetch("data/cases.json", { cache: "no-cache" })).json(); }
  catch { $("#case-grid").innerHTML = `<p class="muted">Не удалось загрузить список кейсов.</p>`; return; }
  renderCases(data);
  renderPoints(data);

  // hero: keep spinning random showcase cases
  const showcase = data.cases.filter((c) => c.drops.some((d) => d.image) && c.drops.length < 60);
  const heroSpin = () => spin($("#hero-track"), showcase[Math.floor(Math.random() * showcase.length)].drops, () => setTimeout(heroSpin, 1800));
  if (showcase.length) heroSpin();

  $("#modal-spin").addEventListener("click", () => {
    if (!current || spinning) return;
    spinning = true;
    $("#modal-result").textContent = "";
    spin($("#modal-track"), current.drops, (w) => {
      spinning = false;
      const [hex, rname] = RARITY[w.rarity] || ["#fff", ""];
      $("#modal-result").innerHTML = `Выпало: <b style="color:${hex}">${esc(w.name)}</b> · ${rname}`;
    });
  });
  $("#modal-close").addEventListener("click", closeModal);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modal").hidden) closeModal(); });
}

main();
