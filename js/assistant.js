// ASSISTANT.JS — assistant simulé à réponses prédéfinies (mots-clés). Responsable : Adam
const answers = [
  { words: ["bonjour", "salut", "coucou"], text: "Bonjour ! Je suis l'assistant AdminFlow. Comment puis-je vous aider ?" },
  { words: ["facture"], text: "Pour créer une facture : allez dans « Documents », choisissez le type « Facture », remplissez le formulaire puis cliquez sur « Générer »." },
  { words: ["courrier", "lettre", "mail"], text: "Dans « Documents », choisissez « Courrier » : un modèle de courrier est généré automatiquement." },
  { words: ["calendrier", "rendez-vous", "événement", "evenement"], text: "La page « Calendrier » permet d'ajouter des événements. Les échéances de vos tâches y apparaissent aussi." },
  { words: ["merci"], text: "Avec plaisir ! N'hésitez pas si vous avez d'autres questions." }
];

function findAnswer(question) {
  const q = question.toLowerCase();
  // Cas spécial : l'assistant lit les tâches du dashboard
  if (q.includes("tâche") || q.includes("tache")) {
    const tasks = loadData(KEYS.tasks, []);
    const todo = tasks.filter(t => t.status !== "Terminée").length;
    return "Vous avez " + tasks.length + " tâche(s) au total, dont " + todo + " à terminer. Détails dans le tableau de bord.";
  }
  for (const a of answers) {
    for (const w of a.words) if (q.includes(w)) return a.text;
  }
  return "Je n'ai pas compris. Essayez avec : facture, courrier, calendrier ou tâches.";
}

const chat = document.getElementById("chat");
function addMessage(text, who) {
  chat.innerHTML += `<div class="msg ${who}">${escapeHtml(text)}</div>`;
  chat.scrollTop = chat.scrollHeight;
}
function ask(question) {
  addMessage(question, "user");
  addMessage(findAnswer(question), "bot");
}
document.getElementById("chat-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const input = document.getElementById("chat-input");
  if (input.value.trim() === "") return;
  ask(input.value.trim());
  input.value = "";
});
// Boutons de suggestions
const suggestions = ["Comment créer une facture ?", "Mes tâches", "Ajouter un rendez-vous"];
for (const s of suggestions) {
  const b = document.createElement("button");
  b.className = "btn"; b.textContent = s;
  b.addEventListener("click", () => ask(s));
  document.getElementById("suggestions").appendChild(b);
}
addMessage("Bonjour ! Posez-moi une question ou cliquez sur une suggestion.", "bot");
