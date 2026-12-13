import type { Repository } from "../storage/Repository";
import { Prescription } from "../domain/Prescription";
import { PillMedication } from "../domain/PillMedication";
import { LiquidMedication } from "../domain/LiquidMedication";
import { demoPatients, registeredPatient, type Patient } from "../domain/Patient";
import { day, clock } from "../domain/time";

type PrescriptionRow = {rx: Prescription; description: string; insufficient: boolean};

export type PrescriptionInput = {
  id: string; patientId: string; medId: string; name: string; form: string;
  stock: number; unit: number; dosage: number; times: string[];
};

export class PrescriptionService {
  private prescriptions: Repository<Prescription>;

  constructor(prescriptions: Repository<Prescription>) {
    this.prescriptions = prescriptions;
  }

  getPatients(): Patient[] { return [...demoPatients]; }

  addPrescription(input: PrescriptionInput, now = new Date()): Prescription {
    const id = input.id.trim();
    if (!id) throw new Error("Prescription ID is required.");
    if (this.prescriptions.findById(id)) throw new Error("Prescription " + id + " already exists.");
    const patient = registeredPatient(input.patientId);
    if (input.form !== "pill" && input.form !== "liquid") throw new Error("Unknown medication form.");
    const medication = input.form === "pill"
      ? new PillMedication(input.medId, input.name, input.stock, input.unit)
      : new LiquidMedication(input.medId, input.name, input.stock, input.unit);
    const reason = medication.getValidationError();
    if (reason) throw new Error(reason);
    const rx = new Prescription(id, patient.getId(), medication, input.dosage, input.times, day(now), clock(now));
    this.prescriptions.save(rx);
    return rx;
  }

  find(id: string): Prescription {
    if (!id.trim()) throw new Error("Prescription ID is required.");
    const rx = this.prescriptions.findById(id.trim());
    if (!rx) throw new Error("Prescription not found.");
    return rx;
  }

  refillStock(id: string, amount: number): number {
    const rx = this.find(id);
    rx.refillStock(amount);
    this.prescriptions.save(rx);
    return rx.getMedication().getStock();
  }

  getAllPrescriptions(): Prescription[] {
    return this.prescriptions.findAll();
  }

  list(): PrescriptionRow[] {
    return this.getAllPrescriptions().map(rx => ({
      rx, description: rx.getMedication().describe(), insufficient: rx.isActive() && !rx.hasStockForNextDose()
    }));
  }
}
