export abstract class Medication {
  private id: string;
  private name: string;
  private stock: number;

  constructor(id: string, name: string, stock: number) {
    this.id = id.trim();
    this.name = name.trim();
    this.stock = stock;
  }

  getId(): string { return this.id; }
  getName(): string { return this.name; }
  getStock(): number { return this.stock; }

  getValidationError(): string | undefined {
    if (!this.id) return "Medication ID is required.";
    if (!this.name) return "Medication name is required.";
    if (!this.validAmount(this.stock)) return "Enter a positive initial stock in " + this.getUnitLabel() + ".";
    return this.getUnitError();
  }

  protected abstract validAmount(amount: number): boolean;
  protected abstract getUnitError(): string | undefined;
  abstract getUnitLabel(): string;
  abstract describe(): string;
  abstract quantity(doses: number): number;

  refill(amount: number): void {
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("Refill amount must be greater than 0.");
    const total = Number((this.stock + amount).toFixed(3));
    if (!this.validAmount(amount) || !this.validAmount(total) || total <= this.stock) {
      throw new Error("Use whole pills or mL with at most three decimal places.");
    }
    this.stock = total;
  }

  validDose(doses: number): boolean {
    return Number.isSafeInteger(doses) && doses > 0 && this.validAmount(this.quantity(doses));
  }

  canConsume(doses: number): boolean {
    return this.validDose(doses) && this.quantity(doses) <= this.stock;
  }

  consume(doses: number): void {
    if (!this.validDose(doses)) throw new Error("Invalid intake quantity.");
    if (!this.canConsume(doses)) throw new Error("Insufficient stock. No intake was recorded.");
    this.stock = Number((this.stock - this.quantity(doses)).toFixed(3));
  }
}
