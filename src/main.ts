import "./style.css";
import { canPersist } from "./storage/LocalStorageRepository";
import { attempt, el, icon, type Screen } from "./ui/shared";

// Vite discovers each member's screen. Adding a module never rewrites the other screens.
const modules = import.meta.glob<{ default: Screen }>("./ui/*Screen.ts", { eager: true });
const screens = Object.values(modules).map(m => m.default).sort((a, b) => a.order - b.order);
el("nav").innerHTML = screens.map(s =>
  `<a href="#${s.id}">${icon(s.icon)}${s.title}</a>`).join("");
el("saved").textContent = canPersist() ? "Local storage" : "Memory only";
function refreshDate(): void {
  el("date").textContent = new Date().toLocaleDateString("en-GB", {weekday:"long", day:"numeric", month:"long"});
}
refreshDate();
function render(): void {
  const current = screens.find(s => s.id === location.hash.slice(1)) ?? screens[0];
  if (!current) {
    el("screen").innerHTML = "<h1>Pilltime</h1><p>Shared workspace ready. Add the prescriptions module first.</p>";
    return;
  }
  document.querySelectorAll("nav a").forEach(a => a.setAttribute("aria-current",
    a.getAttribute("href") === "#" + current.id ? "page" : "false"));
  attempt(current.mount);
}
window.addEventListener("hashchange", render);
render();
window.setInterval(() => {
  refreshDate();
  for (const screen of screens) if (screen.tick) attempt(screen.tick);
}, 15000);
