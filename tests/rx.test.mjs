import test from "node:test";
import assert from "node:assert/strict";
import { PrescriptionService } from "../src/services/PrescriptionService.ts";
import { InMemoryRepository } from "../src/storage/InMemoryRepository.ts";
import { restorePrescription } from "../src/storage/restorePrescription.ts";

const input = {id:"RX-1", patientId:"PAT-1", medId:"M", form:"pill", name:"Demo", unit:10, stock:30, dosage:1, times:["20:00","08:00"]};
const service = () => new PrescriptionService(new InMemoryRepository());

test("A unique ID, distinct sorted times and a derived frequency", () => {
  const s = service(), rx = s.addPrescription(input);
  assert.equal(rx.getFrequencyPerDay(), 2);
  assert.deepEqual(rx.getIntakeTimes(), ["08:00","20:00"]);
  assert.throws(() => s.addPrescription({...input,id:" RX-1 "}), /already exists/);
  assert.equal(s.getAllPrescriptions().length, 1);
});

test("Invalid data never enters the repository", () => {
  const s = service();
  for (const changes of [{id:" "},{medId:""},{patientId:""},{form:"x"},{name:" "},{unit:NaN},{stock:0},
                         {dosage:1.5},{times:[]},{times:["24:00"]},{times:["09:00","09:00"]}]) {
    assert.throws(() => s.addPrescription({...input,...changes}));
  }
  assert.equal(s.getAllPrescriptions().length,0);
});

test("Refill adds stock and rejects invalid changes", () => {
  const s = service(), rx = s.addPrescription(input);
  assert.equal(s.refillStock("RX-1",20),50);
  for (const n of [-10,0,1.25,Infinity]) assert.throws(() => s.refillStock("RX-1",n));
  assert.equal(rx.getMedication().getStock(),50);
  rx.deactivate();
  assert.throws(() => s.refillStock("RX-1",2),/inactive/);
  assert.throws(() => s.refillStock("missing",2),/not found/);
});

test("A liquid keeps its methods and exact volume after JSON", () => {
  const s = service();
  const rx = s.addPrescription({...input,form:"liquid",stock:0.3,unit:0.1,dosage:3});
  rx.take("08:00");
  const restored = restorePrescription(JSON.parse(JSON.stringify(rx)));
  assert.equal(restored.getMedication().getStock(),0);
  restored.refillStock(2.5);
  assert.equal(restored.getMedication().getStock(),2.5);
});

test("The same roster is used for creation and selection", () => {
  const s = service();
  assert.deepEqual(s.getPatients().map(p => p.getId()), ["PAT-1", "PAT-2", "PAT-3"]);
  assert.throws(() => s.addPrescription({...input,patientId:"PAT-999"}), /registered patient/);
  assert.equal(s.getAllPrescriptions().length,0);
  assert.equal(s.addPrescription({...input,patientId:" PAT-3 "}).getPatientId(),"PAT-3");
});

test("Changing a returned schedule cannot bypass the prescribed frequency", () => {
  const s = service();
  const rx = s.addPrescription({...input,times:["08:00","20:00"]});
  rx.getIntakeTimes().push("21:00");
  assert.equal(rx.getFrequencyPerDay(),2);
  assert.throws(() => rx.take("21:00"),/prescribed/);
  assert.equal(rx.getMedication().getStock(),30);
});

test("Checking a low balance is read-only and only a sufficient refill clears it", () => {
  const s = service();
  const rx = s.addPrescription({...input,form:"liquid",stock:2,unit:5,dosage:1});
  assert.equal(s.list()[0].insufficient,true);
  assert.equal(rx.getMedication().getStock(),2);
  assert.throws(() => rx.take("08:00"), /Insufficient/);
  s.refillStock("RX-1",1);
  assert.equal(s.list()[0].insufficient,true);
  s.refillStock("RX-1",2);
  assert.equal(s.list()[0].insufficient,false);
  rx.take("08:00");
  assert.equal(rx.getMedication().getStock(),0);
  assert.equal(s.list()[0].insufficient,true);
});

test("Three fractional volumes and one refusal leave an exact zero balance", () => {
  const s = service();
  const rx = s.addPrescription({...input,form:"liquid",stock:0.3,unit:0.1});
  for (const remaining of [0.2,0.1,0]) {
    assert.equal(rx.hasStockForNextDose(),true);
    rx.take("08:00");
    assert.equal(rx.getMedication().getStock(),remaining);
  }
  assert.equal(rx.hasStockForNextDose(),false);
  assert.throws(() => rx.take("08:00"),/Insufficient/);
  assert.equal(rx.getMedication().getStock(),0);
});
