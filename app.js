const teams = [
  { name: "Alpha FC", pts: 6, gd: 3, gf: 5 },
  { name: "Red Card Utd", pts: 6, gd: 3, gf: 7 },
  { name: "Lagoon City", pts: 3, gd: -1, gf: 2 },
  { name: "Night Owls", pts: 0, gd: -5, gf: 1 },
];

function sortStandings(rows) {
  return [...rows].sort((a, b) =>
    b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || a.name.localeCompare(b.name)
  );
}

function renderStandings() {
  const body = document.getElementById("standingsBody");
  body.innerHTML = sortStandings(teams)
    .map(t => `<tr><td>${t.name}</td><td>${t.pts}</td><td>${t.gd}</td><td>${t.gf}</td></tr>`)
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

document.getElementById("calcBtn").addEventListener("click", calcPool);
renderStandings();
calcPool();
