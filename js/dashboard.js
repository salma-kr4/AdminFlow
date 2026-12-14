(() => {
"use strict";
const KEY = "adminflow_tasks";
const $ = s => document.querySelector(s);
const el = {
 total:$("#total"),todo:$("#todo"),doing:$("#doing"),done:$("#done"),
 ring:$("#ring"),percent:$("#percent"),legendDone:$("#legend-done"),
 legendDoing:$("#legend-doing"),legendTodo:$("#legend-todo"),high:$("#high-count"),
 list:$("#task-list"),empty:$("#empty"),count:$("#count"),search:$("#search"),
 statusFilter:$("#status-filter"),priorityFilter:$("#priority-filter"),
 modal:$("#modal"),form:$("#task-form"),id:$("#task-id"),title:$("#title"),
 description:$("#description"),date:$("#date"),priority:$("#priority"),
 status:$("#status"),toast:$("#toast")
};
function dateOffset(n){const d=new Date();d.setDate(d.getDate()+n);return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const examples=[
{id:"demo-1",title:"Finaliser le dossier client",description:"Vérifier les pièces et préparer la version finale.",dueDate:dateOffset(2),priority:"Haute",status:"En cours"},
{id:"demo-2",title:"Envoyer la facture mensuelle",description:"Transmettre la facture au service comptabilité.",dueDate:dateOffset(1),priority:"Haute",status:"À faire"},
{id:"demo-3",title:"Mettre à jour les coordonnées",description:"Actualiser les informations des contacts.",dueDate:dateOffset(5),priority:"Moyenne",status:"À faire"},
{id:"demo-4",title:"Classer les documents",description:"Ranger les documents dans les bons dossiers.",dueDate:dateOffset(-1),priority:"Basse",status:"Terminée"},
{id:"demo-5",title:"Préparer le compte rendu",description:"Synthétiser les décisions de la réunion.",dueDate:dateOffset(4),priority:"Moyenne",status:"En cours"}
];
function load(){try{const raw=localStorage.getItem(KEY);if(raw===null){localStorage.setItem(KEY,JSON.stringify(examples));return [...examples]}const data=JSON.parse(raw);return Array.isArray(data)?data:[...examples]}catch(e){console.warn("Lecture localStorage impossible",e);return [...examples]}}
let tasks=load(),toastTimer;
function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks))}catch(e){notify("La sauvegarde a échoué dans ce navigateur.")}}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function fmtDate(s){if(!s)return"Non définie";const d=new Date(s+"T00:00:00");return Number.isNaN(d.getTime())?"Date invalide":new Intl.DateTimeFormat("fr-FR",{day:"2-digit",month:"short",year:"numeric"}).format(d)}
// ===== ÉCHÉANCES (ajout) =====
// Nombre de jours entre aujourd'hui et la date d'une tâche (négatif = date dépassée)
function daysUntil(dateString){
 const today=new Date(dateOffset(0)+"T00:00:00");
 const due=new Date(dateString+"T00:00:00");
 return Math.round((due-today)/86400000);
}
// Une tâche est en retard si elle a une date dépassée et n'est pas terminée
function isOverdue(task){
 return Boolean(task.dueDate) && task.status!=="Terminée" && daysUntil(task.dueDate)<0;
}
// Texte affiché à côté de la date : "En retard", "Aujourd'hui", "Demain", "Dans 3 jours"
function dueLabel(days){
 if(days<0)return "En retard";
 if(days===0)return "Aujourd'hui";
 if(days===1)return "Demain";
 return "Dans "+days+" jours";
}
// Affiche les 5 prochaines échéances (tâches non terminées avec une date)
function renderUpcoming(){
 const list=tasks.filter(t=>t.dueDate && t.status!=="Terminée");
 list.sort((a,b)=>a.dueDate<b.dueDate?-1:1);
 const firstFive=list.slice(0,5);
 let html="";
 for(const t of firstFive){
  const days=daysUntil(t.dueDate);
  const cls=days<0?"late":days<=2?"soon":"";
  html+=`<li class="upcoming-item ${cls}"><div><b>${esc(t.title)}</b><small>${esc(fmtDate(t.dueDate))}</small></div><span class="due-badge ${cls}">${dueLabel(days)}</span></li>`;
 }
 $("#upcoming-list").innerHTML=html;
 $("#upcoming-empty").hidden=firstFive.length!==0;
 $("#upcoming-count").textContent=list.length+(list.length>1?" tâches":" tâche");
}
function renderStats(){
 const total=tasks.length,todo=tasks.filter(t=>t.status==="À faire").length,doing=tasks.filter(t=>t.status==="En cours").length,done=tasks.filter(t=>t.status==="Terminée").length,high=tasks.filter(t=>t.priority==="Haute"&&t.status!=="Terminée").length,pct=total?Math.round(done/total*100):0;
 el.total.textContent=total;el.todo.textContent=todo;el.doing.textContent=doing;el.done.textContent=done;el.ring.style.setProperty("--p",pct+"%");el.percent.textContent=pct+"%";el.legendDone.textContent=done;el.legendDoing.textContent=doing;el.legendTodo.textContent=todo;el.high.textContent=high+" "+(high>1?"tâches":"tâche");
}
function visibleTasks(){const q=el.search.value.trim().toLocaleLowerCase("fr"),s=el.statusFilter.value,p=el.priorityFilter.value,rank={Haute:0,Moyenne:1,Basse:2};return tasks.filter(t=>(!q||(t.title+" "+(t.description||"")).toLocaleLowerCase("fr").includes(q))&&(s==="all"||t.status===s)&&(p==="all"||t.priority===p)).sort((a,b)=>{if(a.status==="Terminée"&&b.status!=="Terminée")return 1;if(b.status==="Terminée"&&a.status!=="Terminée")return-1;return rank[a.priority]-rank[b.priority]})}
function renderTasks(){const rows=visibleTasks();el.list.innerHTML=rows.map(t=>{const pc=t.priority==="Haute"?"priority-high":t.priority==="Basse"?"priority-low":"priority-medium",sc=t.status==="Terminée"?"status-done":t.status==="En cours"?"status-doing":"status-todo";return `<tr><td><div class="task-name"><b>${esc(t.title)}</b><small>${esc(t.description||"Aucune description")}</small></div></td><td class="${isOverdue(t)?"overdue":""}">${esc(fmtDate(t.dueDate))}${isOverdue(t)?"<small class=\"late-text\">En retard</small>":""}</td><td><span class="pill ${pc}">${esc(t.priority)}</span></td><td><span class="pill ${sc}">${esc(t.status)}</span></td><td><div class="actions"><button class="action" data-action="edit" data-id="${esc(t.id)}" aria-label="Modifier ${esc(t.title)}" title="Modifier">✎</button><button class="action delete" data-action="delete" data-id="${esc(t.id)}" aria-label="Supprimer ${esc(t.title)}" title="Supprimer">×</button></div></td></tr>`}).join("");el.empty.hidden=rows.length!==0;el.count.textContent=rows.length+" "+(rows.length>1?"tâches affichées":"tâche affichée")}
function render(){renderStats();renderTasks();renderUpcoming()}
function notify(msg){el.toast.textContent=msg;el.toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.toast.classList.remove("show"),2600)}
function openModal(task=null){el.form.reset();el.id.value=task?task.id:"";$("#modal-title").textContent=task?"Modifier la tâche":"Ajouter une tâche";el.title.value=task?.title||"";el.description.value=task?.description||"";el.date.value=task?.dueDate||"";el.priority.value=task?.priority||"Moyenne";el.status.value=task?.status||"À faire";el.modal.hidden=false;document.body.style.overflow="hidden";setTimeout(()=>el.title.focus(),40)}
function closeModal(){el.modal.hidden=true;document.body.style.overflow="";el.form.reset()}
el.form.addEventListener("submit",e=>{e.preventDefault();if(!el.form.reportValidity())return;const data={title:el.title.value.trim(),description:el.description.value.trim(),dueDate:el.date.value,priority:el.priority.value,status:el.status.value};if(!data.title)return;const id=el.id.value;if(id){tasks=tasks.map(t=>t.id===id?{...t,...data}:t);notify("La tâche a bien été modifiée.")}else{tasks.unshift({id:crypto.randomUUID?crypto.randomUUID():"task-"+Date.now(),...data});notify("Nouvelle tâche ajoutée avec succès.")}save();render();closeModal()});
el.list.addEventListener("click",e=>{const b=e.target.closest("button[data-action]");if(!b)return;const task=tasks.find(t=>t.id===b.dataset.id);if(!task)return;if(b.dataset.action==="edit")openModal(task);else if(b.dataset.action==="delete"&&confirm("Voulez-vous vraiment supprimer « "+task.title+" » ?")){tasks=tasks.filter(t=>t.id!==task.id);save();render();notify("La tâche a été supprimée.")}});
$("#add-top").addEventListener("click",()=>openModal());$("#add-main").addEventListener("click",()=>openModal());$("#empty-add").addEventListener("click",()=>openModal());$("#close").addEventListener("click",closeModal);$("#cancel").addEventListener("click",closeModal);
el.modal.addEventListener("click",e=>{if(e.target===el.modal)closeModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!el.modal.hidden)closeModal()});
el.search.addEventListener("input",renderTasks);el.statusFilter.addEventListener("change",renderTasks);el.priorityFilter.addEventListener("change",renderTasks);
$("#reset").addEventListener("click",()=>{el.search.value="";el.statusFilter.value="all";el.priorityFilter.value="all";renderTasks()});
$("#show-high").addEventListener("click",()=>{el.priorityFilter.value="Haute";el.statusFilter.value="all";el.search.value="";renderTasks();$("#tasks").scrollIntoView({behavior:"smooth"})});
$("#menu-button").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
document.addEventListener("click",e=>{const side=$("#sidebar");if(innerWidth<=820&&side.classList.contains("open")&&!side.contains(e.target)&&!$("#menu-button").contains(e.target))side.classList.remove("open")});
document.querySelectorAll(".demo-link").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();notify("Cette rubrique sera disponible après l'intégration des modules.")}));
$("#today").textContent=new Intl.DateTimeFormat("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date());
render();
})();