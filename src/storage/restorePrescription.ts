import { PillMedication } from "../domain/PillMedication";
import { LiquidMedication } from "../domain/LiquidMedication";
import { Prescription } from "../domain/Prescription";

// JSON drops prototypes. Rebuild a pill or liquid even when its stock has reached zero.
export function restorePrescription(raw: unknown): Prescription {
  const data = raw as {
    id: string; patientId: string; dosagePerIntake: number; intakeTimes: string[];
    startDay: string; startTime: string; active: boolean;
    medication: {id: string; name: string; stock: number} & ({mgPerPill: number} | {mlPerDose: number});
  };
  const m = data.medication;
  const med = "mgPerPill" in m
    ? new PillMedication(m.id, m.name, m.stock, m.mgPerPill)
    : new LiquidMedication(m.id, m.name, m.stock, m.mlPerDose);
  return new Prescription(data.id, data.patientId, med, data.dosagePerIntake,
    data.intakeTimes, data.startDay, data.startTime, data.active);
}
