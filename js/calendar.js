// CALENDAR.JS — calendrier mensuel + événements. Responsable : Salma
// Clés localStorage : adminflow_events (événements) et adminflow_tasks (lecture seule, échéances du dashboard)
const MONTHS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
let events = loadData(KEYS.events, []);
let shown = new Date(); shown.setDate(1);          // mois affiché

function pad(n) { return String(n).padStart(2, "0"); }
function dateKey(y, m, d) { return y + "-" + pad(m + 1) + "-" + pad(d); }

function render() {
  const y = shown.getFullYear(), m = shown.getMonth();
  const today = new Date(), todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const tasks = loadData(KEYS.tasks, []);
  document.getElementById("month-title").textContent = MONTHS[m] + " " + y;
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;   // le calendrier commence le lundi
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  let html = "";
  for (let i = 0; i < offset; i++) html += '<div class="day empty"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const key = dateKey(y, m, d);
    let chips = "";
    for (const e of events) if (e.date === key) chips += `<span class="chip event">${escapeHtml(e.title)}</span>`;
    for (const t of tasks) if (t.dueDate === key && t.status !== "Terminée") chips += `<span class="chip task">${escapeHtml(t.title)}</span>`;
    html += `<div class="day ${key === todayKey ? "today" : ""}"><b>${d}</b>${chips}</div>`;
  }
  document.getElementById("cal-grid").innerHTML = html;
  renderList();
}

function renderList() {
  const sorted = events.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  let html = "";
  for (const e of sorted) {
    html += `<div class="item"><div><b>${escapeHtml(e.title)}</b><small>${formatDate(e.date)}</small></div><button class="btn danger" data-id="${e.id}">Supprimer</button></div>`;
  }
  document.getElementById("event-list").innerHTML = html || '<p class="muted">Aucun événement.</p>';
}

document.getElementById("prev").addEventListener("click", function () { shown.setMonth(shown.getMonth() - 1); render(); });
document.getElementById("next").addEventListener("click", function () { shown.setMonth(shown.getMonth() + 1); render(); });
document.getElementById("event-form").addEventListener("submit", function (e) {
  e.preventDefault();
  events.push({ id: Date.now(), title: document.getElementById("event-title").value.trim(), date: document.getElementById("event-date").value });
  saveData(KEYS.events, events);
  e.target.reset();
  render();
});
document.getElementById("event-list").addEventListener("click", function (e) {
  const id = e.target.dataset.id;
  if (!id) return;
  events = events.filter(ev => String(ev.id) !== id);
  saveData(KEYS.events, events);
  render();
});
render();
