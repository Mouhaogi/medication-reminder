import { repository, together } from "./storage/LocalStorageRepository";
import { restorePrescription } from "./storage/restorePrescription";
import { PrescriptionService } from "./services/PrescriptionService";
import { clock } from "./domain/time";
import type { Prescription } from "./domain/Prescription";

export const prescriptions = repository<Prescription>("prescriptions", restorePrescription);
export const prescriptionService = new PrescriptionService(prescriptions);

export function seed(): void {
  if (prescriptions.findAll().length) return;
  const now = clock();
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  together(() => {
    prescriptionService.addPrescription({
      id: "RX-101", patientId: "PAT-1", medId: "MED-1", name: "Demo Blue",
      form: "pill", stock: 30, unit: 100, dosage: 1, times: [now, now === "20:00" ? "21:00" : "20:00"]
    }, midnight);
    prescriptionService.addPrescription({
      id: "RX-102", patientId: "PAT-1", medId: "MED-2", name: "Demo Mint",
      form: "liquid", stock: 120, unit: 5, dosage: 1, times: ["08:00", "18:00"]
    }, midnight);
    prescriptionService.addPrescription({
      id: "RX-103", patientId: "PAT-2", medId: "MED-3", name: "Demo Amber",
      form: "pill", stock: 16, unit: 50, dosage: 1, times: ["09:30"]
    }, midnight);
  });
}
