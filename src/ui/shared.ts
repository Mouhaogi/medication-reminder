export type Screen = {
  id: string; order: number; title: string; icon: string;
  mount: () => void; tick?: () => void;
};

const paths: Record<string, string> = {
  rx: "M5 4h14v17H5z M9 2h6v4H9z M9 12h6 M12 9v6 M9 18h6",
  log: "M20 10a8.5 8.5 0 1 1-5-6 M9 11l3 3 9-10",
  bell: "M18 9a6 6 0 0 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8 M10 20q2 3 4 0",
  plus: "M12 5v14M5 12h14", close: "M6 6l12 12M18 6L6 18",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2",
  pills: "M4 12l8-8a5.65 5.65 0 0 1 8 8l-8 8a5.65 5.65 0 0 1-8-8 M8 8l8 8",
  mL: "M8 3h8v4H8z M9 7v2l-3 3v9h12v-9l-3-3V7 M7 14h10 M7 18h10",
  stock: "M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10 M8 5l8 4",
  send: "M2 11l19-8-7 18-4-7-8-3z M10 14L21 3", check:"M4 12l5 5L20 6"
};

export function icon(id: string): string {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="' + paths[id] + '"/></svg>';
}

export function esc(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function el<T extends HTMLElement = HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}
export function val(id: string): string {
  return el<HTMLInputElement>(id).value;
}
export function field(label: string, id: string, hint: string, type = "text"): string {
  return `<label>${label}<input type="${type}" id="${id}" ${type === "number" ? 'step="any"' : ""} placeholder="${hint}" /></label>`;
}
export function option(value: string, text: string, selected = false): string {
  return `<option value="${esc(value)}" ${selected ? "selected" : ""}>${esc(text)}</option>`;
}
export function title(role: string, name: string, intro: string, action = ""): string {
  return `<header><div><div class="eyebrow">${role}</div><h1>${name}</h1><p>${intro}</p></div>${action}</header>`;
}
let hide: number;
export function toast(message: string, error = false): void {
  const node = el("alerts");
  node.className = error ? "bad" : "good";
  node.textContent = message;
  clearTimeout(hide);
  hide = window.setTimeout(() => { node.textContent = ""; }, 7000);
}
export function attempt(action: () => void, feedback = ""): void {
  try {
    if (feedback) el(feedback).textContent = "";
    action();
  } catch (error) {
    const text = "Refused: " + (error instanceof Error ? error.message : "Please check the input.");
    if (feedback) el(feedback).textContent = text;
    else toast(text, true);
  }
}

export function units(amount: number, unit: string): string {
  return amount + " " + (unit === "pills" && amount === 1 ? "pill" : unit);
}
