import type { Medication } from "./Medication";
import { validTime } from "./time";

export class Prescription {
  private id: string;
  private patientId: string;
  private medication: Medication;
  private dosagePerIntake: number;
  private intakeTimes: string[];
  private startDay: string;
  private startTime: string;
  private active: boolean;

  constructor(id: string, patientId: string, medication: Medication, dosagePerIntake: number,
              intakeTimes: string[], startDay: string, startTime = "00:00", active = true) {
    if (!id.trim()) throw new Error("Prescription ID is required.");
    if (!patientId.trim()) throw new Error("Patient ID is required.");
    if (!Number.isSafeInteger(dosagePerIntake) || dosagePerIntake <= 0) {
      throw new Error("Doses per intake must be a positive whole number.");
    }
    if (!intakeTimes.length || !intakeTimes.every(validTime)) throw new Error("Enter each time as HH:MM.");
    if (new Set(intakeTimes).size !== intakeTimes.length) throw new Error("Each intake time must be different.");
    if (!medication.validDose(dosagePerIntake)) throw new Error("Invalid intake quantity.");
    this.id = id.trim();
    this.patientId = patientId.trim();
    this.medication = medication;
    this.dosagePerIntake = dosagePerIntake;
    this.intakeTimes = [...intakeTimes].sort();
    this.startDay = startDay;
    this.startTime = startTime;
    this.active = active;
  }

  getId(): string { return this.id; }
  getPatientId(): string { return this.patientId; }
  getMedication(): Medication { return this.medication; }
  getDosagePerIntake(): number { return this.dosagePerIntake; }
  getFrequencyPerDay(): number { return this.intakeTimes.length; }
  getIntakeTimes(): string[] { return [...this.intakeTimes]; }
  getStartDay(): string { return this.startDay; }
  isActive(): boolean { return this.active; }
  deactivate(): void { this.active = false; }

  includesSlot(date: string, time: string): boolean {
    return this.intakeTimes.includes(time) &&
      (date > this.startDay || (date === this.startDay && time >= this.startTime));
  }

  checkSlot(time: string): void {
    if (!this.active) throw new Error("Prescription is inactive.");
    if (!this.intakeTimes.includes(time)) throw new Error("Choose a prescribed time.");
  }

  refillStock(amount: number): void {
    if (!this.active) throw new Error("Cannot refill an inactive prescription.");
    this.medication.refill(amount);
  }

  hasStockForNextDose(): boolean {
    return this.medication.canConsume(this.dosagePerIntake);
  }

  take(time: string): void {
    this.checkSlot(time);
    this.medication.consume(this.dosagePerIntake);
  }
}
