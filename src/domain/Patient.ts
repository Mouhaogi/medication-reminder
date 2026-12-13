import type { Prescription } from "./Prescription";

export class Patient {
  private id: string;

  constructor(id: string) {
    if (!id.trim()) throw new Error("Choose a patient.");
    this.id = id.trim();
  }

  getId(): string { return this.id; }

  owns(rx: Prescription): boolean {
    return this.id === rx.getPatientId();
  }
}

// This classroom example uses a fixed, fictional registry shared by the two services.
export const demoPatients: readonly Patient[] = Object.freeze([
  new Patient("PAT-1"), new Patient("PAT-2"), new Patient("PAT-3")
]);

export function registeredPatient(id: string): Patient {
  const patient = demoPatients.find(p => p.getId() === id.trim());
  if (!patient) throw new Error("Choose a registered patient.");
  return patient;
}
