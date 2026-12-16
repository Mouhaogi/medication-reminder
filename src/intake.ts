import { prescriptions } from "./app";
import { IntakeLog } from "./domain/IntakeLog";
import { repository } from "./storage/LocalStorageRepository";
import { IntakeService } from "./services/IntakeService";

export const logs = repository<IntakeLog>("logs", raw => {
  const d = raw as {prescriptionId: string; date: string; time: string; status: "taken" | "skipped"; recordedAt: string};
  return new IntakeLog(d.prescriptionId, d.date, d.time, d.status, d.recordedAt);
});
export const intakeService = new IntakeService(prescriptions, logs);
