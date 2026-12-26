const STORAGE_KEY = "pitchpool_mvp_state_v1";

const defaultTeams = [
  { name: "Alpha FC", pts: 6, gd: 3, gf: 5 },
  { name: "Red Card Utd", pts: 6, gd: 3, gf: 7 },
  { name: "Lagoon City", pts: 3, gd: -1, gf: 2 },
  { name: "Night Owls", pts: 0, gd: -5, gf: 1 },
];

const defaultFixtures = {
  "match-1": {
    label: "Alpha FC vs Red Card Utd",
    status: "Pending Dual Proof",
    homeProof: null,
    awayProof: null,
    messages: [
      { author: "System", text: "Room opened. Both players must upload result screenshots." },
    ],
  },
  "match-2": {
    label: "Lagoon City vs Night Owls",
    status: "Pending Dual Proof",
    homeProof: null,
    awayProof: null,
    messages: [
      { author: "System", text: "Fixture scheduled. Pool locked at kickoff." },
    ],
  },
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { fixtures: structuredClone(defaultFixtures) };
    const parsed = JSON.parse(raw);
    return { fixtures: parsed.fixtures || structuredClone(defaultFixtures) };
  } catch {
    return { fixtures: structuredClone(defaultFixtures) };
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted browsers
  }
}

const state = loadState();
let currentMatchId = Object.keys(state.fixtures)[0];

function sortStandings(rows) {
  return [...rows].sort(
    (a, b) =>
      b.pts - a.pts ||
      b.gd - a.gd ||
      b.gf - a.gf ||
      a.name.localeCompare(b.name)
  );
}

function renderStandings() {
  const body = document.getElementById("standingsBody");
  body.innerHTML = sortStandings(defaultTeams)
    .map(
      (t) =>
        `<tr><td>${t.name}</td><td>${t.pts}</td><td>${t.gd}</td><td>${t.gf}</td></tr>`
    )
    .join("");
}

function calcPool() {
  const pool = Number(document.getElementById("poolInput").value) || 0;
  const rakePct = Number(document.getElementById("rakeInput").value) || 0;
  const shares = Math.max(1, Number(document.getElementById("sharesInput").value) || 1);
  const net = pool * (1 - rakePct / 100);
  const perShare = (net / shares).toFixed(2);
  document.getElementById("poolResult").textContent =
    `Net pot: ${net.toFixed(2)} | Per winning share: ${perShare}`;
}

function renderFixtureOptions() {
  const select = document.getElementById("fixtureSelect");
  select.innerHTML = Object.entries(state.fixtures)
    .map(([id, f]) => `<option value="${id}">${f.label}</option>`)
    .join("");
  select.value = currentMatchId;
}

function renderMatchRoom() {
  const match = state.fixtures[currentMatchId];
  const badge = document.getElementById("proofBadge");
  badge.textContent = match.status;
  badge.className = "badge";
  if (match.status === "Admin Verified") badge.classList.add("ok");
  else if (match.status === "AI Check Queued") badge.classList.add("ai");
  else if (match.status === "Dispute Flagged") badge.classList.add("dispute");

  const homeText = match.homeProof ? `Home: ${match.homeProof}` : "Home: missing";
  const awayText = match.awayProof ? `Away: ${match.awayProof}` : "Away: missing";
  document.getElementById("proofFilesText").textContent = `${homeText} | ${awayText}`;

  const chatBox = document.getElementById("chatBox");
  chatBox.innerHTML = match.messages
    .map((m) => `<div class="msg"><strong>${escapeHtml(m.author)}:</strong> ${escapeHtml(m.text)}</div>`)
    .join("");
  chatBox.scrollTop = chatBox.scrollHeight;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function setStatus(nextStatus, note) {
  const match = state.fixtures[currentMatchId];
  match.status = nextStatus;
  if (note) match.messages.push({ author: "System", text: note });
  saveState(state);
  renderMatchRoom();
}

document.getElementById("fixtureSelect").addEventListener("change", (e) => {
  currentMatchId = e.target.value;
  renderMatchRoom();
});

document.getElementById("homeProofInput").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const match = state.fixtures[currentMatchId];
  match.homeProof = file.name;
  match.messages.push({ author: "System", text: `Home proof attached (${file.name}).` });
  saveState(state);
  renderMatchRoom();
});

document.getElementById("awayProofInput").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const match = state.fixtures[currentMatchId];
  match.awayProof = file.name;
  match.messages.push({ author: "System", text: `Away proof attached (${file.name}).` });
  saveState(state);
  renderMatchRoom();
});

document.getElementById("aiCheckBtn").addEventListener("click", () => {
  const match = state.fixtures[currentMatchId];
  if (!match.homeProof || !match.awayProof) {
    setStatus("Pending Dual Proof", "Need both Home and Away screenshots before AI check.");
    return;
  }
  setStatus("AI Check Queued", "Dual screenshots queued for AI consistency check.");
});

document.getElementById("verifyBtn").addEventListener("click", () => {
  setStatus("Admin Verified", "Result verified by admin. Ready for pool settlement.");
});

document.getElementById("disputeBtn").addEventListener("click", () => {
  setStatus("Dispute Flagged", "Match flagged for dispute review; payout held.");
});

document.getElementById("sendChatBtn").addEventListener("click", () => {
  const authorInput = document.getElementById("chatAuthor");
  const textInput = document.getElementById("chatInput");
  const text = textInput.value.trim();
  if (!text) return;
  const author = authorInput.value.trim() || "Player";
  state.fixtures[currentMatchId].messages.push({ author, text });
  textInput.value = "";
  saveState(state);
  renderMatchRoom();
});

document.getElementById("calcBtn").addEventListener("click", calcPool);

renderFixtureOptions();
renderMatchRoom();
renderStandings();
calcPool();
