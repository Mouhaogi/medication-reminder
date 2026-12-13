import { Medication } from "./Medication";

export class LiquidMedication extends Medication {
  private mlPerDose: number;

  constructor(id: string, name: string, stock: number, mlPerDose: number) {
    super(id, name, stock);
    this.mlPerDose = mlPerDose;
  }

  getMlPerDose(): number { return this.mlPerDose; }

  protected override validAmount(amount: number): boolean {
    return Number.isFinite(amount) && amount > 0 && amount < 1e10 && Number(amount.toFixed(3)) === amount;
  }

  protected override getUnitError(): string | undefined {
    if (!this.validAmount(this.mlPerDose)) return "Enter a positive mL volume with up to three decimal places.";
    return undefined;
  }

  getUnitLabel(): string { return "mL"; }
  describe(): string { return this.getName() + " · " + this.mlPerDose + " mL/dose"; }
  quantity(doses: number): number { return Number((doses * this.mlPerDose).toFixed(3)); }
}
