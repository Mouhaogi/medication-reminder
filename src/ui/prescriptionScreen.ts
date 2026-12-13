import { prescriptionService as service, seed } from "../app";
import { units, el, val, esc, option, field, toast, icon, title, attempt, type Screen } from "./shared";

function showPrescriptions(focusId = ""): void {
  seed();
  const rows = service.list();
  const patients = service.getPatients().map(p => option(p.getId(), p.getId())).join("");
  const items = rows.map(({rx, description, insufficient}) => {
    const med = rx.getMedication();
    const unit = med.getUnitLabel();
    const times = rx.getIntakeTimes().map(t => `<span class="time">${icon("clock")}${t}</span>`).join("");
    return `<article class="item">
      <div class="badge ${unit}">${icon(unit)}</div>
      <div class="grow"><div class="meta">${esc(rx.getId())} · ${esc(rx.getPatientId())}</div>
      <h3>${esc(description)}</h3><small>${units(med.quantity(rx.getDosagePerIntake()), unit)} per intake · ${rx.getFrequencyPerDay()}× daily</small>
      <div class="times">${times}</div>
      ${insufficient ? '<div class="low-stock">Insufficient stock for one intake.</div>' : ""}</div>
      <div class="count"><strong>${med.getStock()}</strong><small>${unit} left</small></div>
    </article>`;
  }).join("");
  const options = rows.map(({rx}) => option(rx.getId(), rx.getId() + " · " + rx.getMedication().getName(), focusId === rx.getId())).join("");
  el("screen").innerHTML = title("Doctor", "Prescriptions", "Manage prescribed times and medication stock.",
    `<button id="new-rx">${icon("plus")}Add prescription</button>`) +
    `<div class="grid">
      <div class="panel"><h2>Current prescriptions <span class="chip">${rows.length}</span></h2>
        <div id="rx-list">${items}</div></div>
      <section class="panel padded"><div class="badge boxes">${icon("stock")}</div>
        <h2>Refill stock</h2><p>Add units to an existing prescription.</p>
        <form id="refill" novalidate>
          <label>Prescription<select id="refill-rx-id">${options}</select></label>
          <div id="balance" class="hint"></div>
          ${field("Amount to add", "refill-amount", "e.g. 20", "number")}
          <button id="btn-refill">Refill stock</button>
          <div id="refill-message" role="alert" class="error"></div>
        </form>
      </section></div>
      <dialog id="editor" aria-label="Add prescription">
        <div class="inline"><h2>Add prescription</h2><button class="light square" id="close" aria-label="Close">${icon("close")}</button></div>
        <form id="add" novalidate>
          <div class="pairs">
            ${field("Prescription ID","rx-id","RX-104")}<label>Patient ID<select id="rx-patient-id">${patients}</select></label>
            ${field("Medication ID","rx-med-id","MED-4")}${field("Medication name","rx-med-name","Demo Coral")}
            <label>Medication form<select id="rx-med-type">${option("pill","Pill")}${option("liquid","Liquid")}</select></label>
            ${field('<span id="unit">mg per pill</span>',"rx-unit-detail","100","number")}
            ${field('<span id="initial">Initial stock (pills)</span>',"rx-stock","30","number")}
            ${field('<span id="qty">Pills per intake</span>',"rx-dosage","1","number")}
          </div>
          <div class="inline"><b>Daily intake times</b><button type="button" class="light" id="add-time">+ Add time</button></div>
          <div id="times"></div><small>One daily slot per time. On the first day, earlier times are excluded.</small>
          <div role="alert" class="error" id="rx-message"></div>
          <button id="btn-add-rx">Save prescription</button>
        </form>
      </dialog>`;
  const balance = () => {
    const med = service.find(val("refill-rx-id")).getMedication();
    el("balance").textContent = "Current stock · " + med.getStock() + " " + med.getUnitLabel();
  };
  el("refill-rx-id").onchange = () => attempt(balance);
  balance();
  el("refill").onsubmit = event => {
    event.preventDefault();
    attempt(() => {
      const id = val("refill-rx-id");
      const stock = service.refillStock(id, Number(val("refill-amount")));
      showPrescriptions(id);
      toast("Stock updated. New stock: " + stock + ".");
    }, "refill-message");
  };
  const dialog = el<HTMLDialogElement>("editor");
  el("new-rx").onclick = () => dialog.showModal();
  el("close").onclick = () => dialog.close();
  el("rx-med-type").onchange = () => {
    const liquid = val("rx-med-type") === "liquid";
    el("unit").textContent = liquid ? "mL per dose" : "mg per pill";
    el("initial").textContent = liquid ? "Initial stock (mL)" : "Initial stock (pills)";
    el("qty").textContent = liquid ? "Doses per intake" : "Pills per intake";
  };
  const addTime = (first: boolean) => {
    const row = document.createElement("div");
    row.className = "timeField";
    row.innerHTML = '<input type="time" aria-label="Intake time">' +
      (first ? "" : '<button type="button" class="light square" aria-label="Remove time">×</button>');
    row.querySelector("button")?.addEventListener("click", () => row.remove());
    el("times").append(row);
  };
  addTime(true);
  el("add-time").onclick = () => addTime(false);
  el("add").onsubmit = event => {
    event.preventDefault();
    attempt(() => {
      const rx = service.addPrescription({
        id: val("rx-id"), patientId: val("rx-patient-id"), medId: val("rx-med-id"),
        name: val("rx-med-name"), form: val("rx-med-type"), unit: Number(val("rx-unit-detail")),
        stock: Number(val("rx-stock")), dosage: Number(val("rx-dosage")),
        times: Array.from(dialog.querySelectorAll<HTMLInputElement>("[type=time]"), node => node.value)
      });
      dialog.close();
      showPrescriptions(rx.getId());
      toast("Prescription " + rx.getId() + " added successfully.");
    }, "rx-message");
  };
}

const screen: Screen = { id:"prescriptions", order:1, icon:"rx", title:"Prescriptions", mount:showPrescriptions };
export default screen;
