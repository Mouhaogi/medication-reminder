import { Medication } from "./Medication";

export class PillMedication extends Medication {
  private mgPerPill: number;

  constructor(id: string, name: string, stock: number, mgPerPill: number) {
    super(id, name, stock);
    this.mgPerPill = mgPerPill;
  }

  getMgPerPill(): number { return this.mgPerPill; }

  protected override validAmount(amount: number): boolean {
    return Number.isSafeInteger(amount) && amount > 0;
  }

  protected override getUnitError(): string | undefined {
    if (!Number.isFinite(this.mgPerPill) || this.mgPerPill <= 0) return "Milligrams per pill must be greater than 0.";
    return undefined;
  }

  getUnitLabel(): string { return "pills"; }
  describe(): string { return this.getName() + " · " + this.mgPerPill + " mg/pill"; }
  quantity(doses: number): number { return doses; }
}
