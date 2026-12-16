export type Decision = "taken" | "skipped";

export function slotId(rxId: string, date: string, time: string): string {
  return JSON.stringify([rxId, date, time]);
}

export class IntakeLog {
  private prescriptionId: string;
  private date: string;
  private time: string;
  private status: Decision;
  private recordedAt: string;

  constructor(rxId: string, date: string, time: string, status: Decision, recordedAt: string) {
    if (status !== "taken" && status !== "skipped") throw new Error("Choose Taken or Skipped.");
    this.prescriptionId = rxId;
    this.date = date;
    this.time = time;
    this.status = status;
    this.recordedAt = recordedAt;
  }

  getId(): string { return slotId(this.prescriptionId, this.date, this.time); }
  getStatus(): Decision { return this.status; }
  getRecordedAt(): string { return this.recordedAt; }
}
