// NAVIGATION.JS — construit le même menu latéral sur toutes les pages. Responsable : Salma
// Chaque page indique son nom dans <body data-page="..."> pour surligner le bon lien.
const PAGES = [
  ["dashboard.html", "▦", "Tableau de bord", "dashboard"],
  ["documents.html", "▤", "Documents", "documents"],
  ["calendar.html", "▣", "Calendrier", "calendar"],
  ["assistant.html", "✧", "Assistant", "assistant"],
  ["../index.html", "⌂", "Accueil", "home"]
];
function buildSidebar() {
  const side = document.getElementById("sidebar");
  if (!side) return;
  let links = "";
  for (const p of PAGES) {
    const active = p[3] === document.body.dataset.page ? "active" : "";
    links += `<a class="nav-link ${active}" href="${p[0]}"><span>${p[1]}</span> ${p[2]}</a>`;
  }
  side.innerHTML = `<a class="brand" href="../index.html"><img class="logo-img" src="../assets/logo.svg" alt="" width="39" height="39"><span>Admin<span class="brand-accent">Flow</span></span></a><nav>${links}</nav>`;
}
buildSidebar();
// Bouton ☰ : ouvre/ferme le menu sur mobile
const menuButton = document.getElementById("menu-button");
if (menuButton) menuButton.addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
