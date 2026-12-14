// STORAGE.JS — fonctions communes pour lire/écrire dans le navigateur (localStorage). Responsable : Salma
const KEYS = { tasks: "adminflow_tasks", documents: "adminflow_documents", events: "adminflow_events" };

function loadData(key, fallback) {
  try {
    const text = localStorage.getItem(key);
    return text ? JSON.parse(text) : fallback;
  } catch (e) { return fallback; }
}
function saveData(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); }
  catch (e) { alert("La sauvegarde a échoué dans ce navigateur."); }
}
// Évite que du HTML tapé par l'utilisateur casse la page
function escapeHtml(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, c => map[c]);
}
function formatDate(d) { if (!d) return ""; const p = d.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
