import { IntakeLog, slotId, type Decision } from "../domain/IntakeLog";
import { registeredPatient } from "../domain/Patient";
import type { Prescription } from "../domain/Prescription";
import { day, clock } from "../domain/time";
import type { Repository } from "../storage/Repository";
import { together } from "../storage/LocalStorageRepository";

export type Slot = {
  rx: Prescription; time: string; status: Decision | "upcoming" | "unconfirmed"; recordedAt?: string;
};
export type Report = {
  slots: Slot[]; due: number; taken: number; skipped: number; unconfirmed: number; percent: number | null;
};

export class IntakeService {
  private prescriptions: Repository<Prescription>;
  private logs: Repository<IntakeLog>;

  constructor(prescriptions: Repository<Prescription>, logs: Repository<IntakeLog>) {
    this.prescriptions = prescriptions;
    this.logs = logs;
  }

  logIntake(patientId: string, rxId: string, date: string, time: string, status: Decision, now = new Date()): void {
    const patient = registeredPatient(patientId);
    const rx = this.prescriptions.findById(rxId);
    if (!rx || !patient.owns(rx)) throw new Error("Prescription does not belong to this patient.");
    rx.checkSlot(time);
    if (date !== day(now) || time > clock(now)) throw new Error("Only a due slot for today can be logged.");
    if (!rx.includesSlot(date, time)) throw new Error("Prescription has not started.");
    const log = new IntakeLog(rxId, date, time, status, now.toISOString());
    if (this.logs.findById(log.getId())) throw new Error("This slot is already recorded.");
    together(() => {
      if (status === "taken") {
        rx.take(time);
        this.prescriptions.save(rx);
      }
      this.logs.save(log);
    });
  }

  viewAdherenceReport(patientId: string, date: string, now = new Date()): Report {
    const patient = registeredPatient(patientId);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > day(now) || day(new Date(date + "T12:00")) !== date) {
      throw new Error("Select today or an earlier date.");
    }
    const logs = new Map(this.logs.findAll().map(log => [log.getId(), log]));
    const slots: Slot[] = [];
    for (const rx of this.prescriptions.findAll()) {
      if (!patient.owns(rx) || date < rx.getStartDay() || !rx.isActive()) continue;
      for (const time of rx.getIntakeTimes()) {
        if (!rx.includesSlot(date, time)) continue;
        const log = logs.get(slotId(rx.getId(), date, time));
        const future = date === day(now) && time > clock(now);
        slots.push({rx, time, status: log?.getStatus() ?? (future ? "upcoming" : "unconfirmed"),
          recordedAt: log?.getRecordedAt()});
      }
    }
    slots.sort((a, b) => a.time.localeCompare(b.time));
    const due = slots.filter(slot => slot.status !== "upcoming").length;
    const taken = slots.filter(slot => slot.status === "taken").length;
    const skipped = slots.filter(slot => slot.status === "skipped").length;
    return { slots, due, taken, skipped, unconfirmed: due - taken - skipped,
      percent: due ? Math.round(100 * taken / due) : null };
  }
}
