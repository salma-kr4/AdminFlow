// DOCUMENTS.JS — bibliothèque + génération de courrier / devis / facture fictifs. Responsable : Adam
// Clé localStorage : adminflow_documents
const demo = [
  { id: 1, type: "Courrier", title: "Courrier — Demande de renseignements", date: "2026-12-01", content: "Madame, Monsieur,\n\nNous vous contactons afin d'obtenir des renseignements.\n\nCordialement,\nAdminFlow" },
  { id: 2, type: "Facture", title: "Facture — Prestation de conseil", date: "2026-12-03", content: "FACTURE\nClient : Société Martin\nObjet : Prestation de conseil\nMontant : 450.00 €" }
];
let docs = loadData(KEYS.documents, null);
if (docs === null) { docs = demo; saveData(KEYS.documents, docs); }   // données de démonstration au premier lancement

function makeContent(type, to, subject, amount) {
  const today = new Date().toLocaleDateString("fr-FR");
  if (type === "Courrier") return `${today}\n\nÀ l'attention de ${to}\nObjet : ${subject}\n\nMadame, Monsieur,\n\nNous vous écrivons au sujet de : ${subject}.\nNous restons à votre disposition.\n\nCordialement,\nAdminFlow`;
  const title = type === "Facture" ? "FACTURE" : "DEVIS";
  return `${title} — ${today}\nClient : ${to}\nObjet : ${subject}\nMontant TTC : ${Number(amount || 0).toFixed(2)} €`;
}

function render() {
  const search = document.getElementById("doc-search").value.toLowerCase();
  const filter = document.getElementById("doc-filter").value;
  const shownDocs = docs.filter(d => d.title.toLowerCase().includes(search) && (filter === "" || d.type === filter));
  let html = "";
  for (const d of shownDocs) {
    html += `<div class="item"><div><b>${escapeHtml(d.title)}</b><small>${formatDate(d.date)} · <span class="tag">${d.type}</span></small></div>
      <div class="actions"><button class="btn" data-view="${d.id}">Voir</button><button class="btn danger" data-del="${d.id}">Supprimer</button></div></div>`;
  }
  document.getElementById("doc-list").innerHTML = html || '<p class="muted">Aucun document trouvé.</p>';
}

document.getElementById("doc-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const type = document.getElementById("doc-type").value;
  const to = document.getElementById("doc-to").value.trim();
  const subject = document.getElementById("doc-subject").value.trim();
  const doc = { id: Date.now(), type: type, title: type + " — " + subject, date: new Date().toISOString().slice(0, 10),
                content: makeContent(type, to, subject, document.getElementById("doc-amount").value) };
  docs.unshift(doc);
  saveData(KEYS.documents, docs);
  document.getElementById("preview").textContent = doc.content;
  e.target.reset();
  render();
});
document.getElementById("doc-list").addEventListener("click", function (e) {
  if (e.target.dataset.view) {
    const found = docs.find(d => String(d.id) === e.target.dataset.view);
    document.getElementById("preview").textContent = found.content;
  }
  if (e.target.dataset.del) {
    docs = docs.filter(d => String(d.id) !== e.target.dataset.del);
    saveData(KEYS.documents, docs);
    render();
  }
});
document.getElementById("doc-search").addEventListener("input", render);
document.getElementById("doc-filter").addEventListener("change", render);
render();
