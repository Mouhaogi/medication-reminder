import { seed, prescriptionService } from "../app";
import { intakeService } from "../intake";
import { day, clock } from "../domain/time";
import { units, el, val, esc, option, toast, icon, title, attempt, type Screen } from "./shared";

function report(): void {
  const patient = val("patient");
  const date = val("report-date");
  const data = intakeService.viewAdherenceReport(patient, date);
  const rows = data.slots.map(({rx, time, status, recordedAt}, i) => {
    const med = rx.getMedication();
    const actions = status === "unconfirmed" && date === day()
      ? `<div class="actions"><button class="light skip" data-i="${i}">Skip</button>
         <button class="taken" data-i="${i}">${icon("check")}Taken</button></div>` : "";
    return `<article class="item slot">
      <b class="timebig">${time}</b>
      <div class="grow"><div class="meta">${esc(rx.getId())} · ${units(med.quantity(rx.getDosagePerIntake()), med.getUnitLabel())}</div>
      <h3>${esc(med.getName())}</h3>
      <span class="state ${status}">${status}</span>
      ${recordedAt ? '<small> Logged at ' + clock(new Date(recordedAt)) + '</small>' : ""}</div>${actions}
    </article>`;
  }).join("");
  el("slots").innerHTML = rows || '<p class="empty">No scheduled slots on this date.</p>';
  el("metrics").innerHTML = `
    <div class="gauge" style="--progress:${data.percent ?? 0}%"><strong>${data.percent === null ? "—" : data.percent + "%"}</strong></div>
    <p class="center">${data.taken} of ${data.due} due slots confirmed taken</p>
    <p class="stat"><span>Taken</span><b>${data.taken}</b></p>
    <p class="stat"><span>Skipped</span><b>${data.skipped}</b></p>
    <p class="stat"><span>Unconfirmed</span><b>${data.unconfirmed}</b></p>
    <small>Upcoming slots are excluded. No response stays unconfirmed.</small>`;
  el("slots").querySelectorAll<HTMLButtonElement>("button").forEach(button => {
    button.onclick = () => attempt(() => {
      const slot = data.slots[Number(button.dataset.i)];
      const status = button.classList.contains("taken") ? "taken" : "skipped";
      intakeService.logIntake(patient, slot.rx.getId(), date, slot.time, status);
      report();
      toast("Recorded as " + status + ".");
    });
  });
}

let displayedDay = "";
let minute = "";
function intake(): void {
  seed();
  displayedDay = day();
  minute = displayedDay + clock();
  const ids = prescriptionService.getPatients().map(p => p.getId());
  el("screen").innerHTML = title("Patient", "Intake & adherence", "Record today’s intakes or review a previous day.") +
    `<div class="filters">
      <label>Patient<select id="patient">${Array.from(ids, id => option(id, id)).join("")}</select></label>
      <label>Report date<input id="report-date" type="date" value="${day()}" max="${day()}"></label>
    </div>
    <div class="grid">
      <section class="panel"><h2>Intake log</h2><div id="slots"></div></section>
      <section class="panel padded"><h2>Daily adherence</h2><div id="metrics"></div></section>
    </div>`;
  for (const id of ["patient","report-date"]) {
    el(id).onchange = () => {
      el("slots").replaceChildren();
      el("metrics").replaceChildren();
      attempt(report);
    };
  }
  report();
}
const screen: Screen = {
  id:"intake", order:2, icon:"log", title:"Intake & adherence", mount:intake,
  tick() {
    const today = day();
    if (!document.getElementById("slots") || minute === today + clock()) return;
    minute = today + clock();
    const chosen = el<HTMLInputElement>("report-date");
    chosen.max = today;
    if (chosen.value === displayedDay) chosen.value = today;
    displayedDay = today;
    report();
  }
};
export default screen;
