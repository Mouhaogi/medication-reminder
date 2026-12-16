import test from "node:test";
import assert from "node:assert/strict";
import { InMemoryRepository } from "../src/storage/InMemoryRepository.ts";
import { PrescriptionService } from "../src/services/PrescriptionService.ts";
import { IntakeService } from "../src/services/IntakeService.ts";

const date = "2026-10-03", now = new Date(date + "T12:00");
function setup(){
  const r = new InMemoryRepository();
  const rx = new PrescriptionService(r).addPrescription({id:"R", patientId:"PAT-1", medId:"M", form:"pill",
    name:"Demo", unit:10, stock:1, dosage:1, times:["07:00","10:00","20:00"]}, new Date(date+"T06:00"));
  const s = new IntakeService(r,new InMemoryRepository());
  return {rx,s, log:(time,status) => s.logIntake("PAT-1","R",date,time,status,now),
          report:() => s.viewAdherenceReport("PAT-1",date,now)};
}
test("Unanswered, skipped and upcoming slots stay distinct", () => {
  const {report,log,rx} = setup();
  assert.equal(report().unconfirmed,2);
  assert.equal(report().due,2);
  assert.equal(report().slots[2].status,"upcoming");
  log("07:00","skipped");
  assert.equal(rx.getMedication().getStock(),1);
  log("10:00","taken");
  assert.equal(report().percent,50);
  assert.equal(report().skipped,1);
  assert.equal(rx.getMedication().getStock(),0);
});
test("A duplicate or insufficient stock cannot create a second log", () => {
  const {report,log} = setup();
  log("07:00","taken");
  assert.throws(() => log("07:00","taken"),/already/);
  assert.throws(() => log("10:00","taken"),/Insufficient/);
  assert.equal(report().taken,1);
  assert.equal(report().unconfirmed,1);
});
test("Patient, day and prescribed slot must match", () => {
  const {s,log,report} = setup();
  assert.throws(() => log("09:00","taken"));
  assert.throws(() => log("20:00","taken"));
  assert.throws(() => s.logIntake("wrong","R",date,"07:00","taken",now));
  assert.throws(() => s.logIntake("PAT-1","R","2026-10-02","07:00","taken",now));
  assert.equal(s.viewAdherenceReport("PAT-1","2026-10-02",now).percent,null);
  assert.equal(report().taken,0);
});

test("A new calendar day unlocks the same time and keeps yesterday's report", () => {
  const r = new InMemoryRepository();
  const rx = new PrescriptionService(r).addPrescription({id:"R", patientId:"PAT-1", medId:"M",
    form:"pill",name:"Demo",unit:100,stock:5,dosage:1,times:["00:00"]},new Date("2026-12-12T00:00"));
  const s = new IntakeService(r,new InMemoryRepository());
  const yesterday = new Date("2026-12-12T23:59"), midnight = new Date("2026-12-13T00:00");
  s.logIntake("PAT-1","R","2026-12-12","00:00","taken",yesterday);
  assert.equal(s.viewAdherenceReport("PAT-1","2026-12-13",midnight).unconfirmed,1);
  s.logIntake("PAT-1","R","2026-12-13","00:00","taken",midnight);
  for (const date of ["2026-12-12","2026-12-13"]) {
    const report=s.viewAdherenceReport("PAT-1",date,midnight);
    assert.deepEqual([report.taken,report.due,report.percent],[1,1,100]);
  }
  assert.equal(rx.getMedication().getStock(),3);
});

test("First-day report excludes earlier slots and future slots from the denominator",()=>{
  const r=new InMemoryRepository();
  new PrescriptionService(r).addPrescription({id:"R",patientId:"PAT-2",medId:"ML",form:"liquid",
    name:"Demo",unit:5,stock:120,dosage:1,times:["07:00","12:00","18:00"]},new Date(date+"T09:10"));
  const s=new IntakeService(r,new InMemoryRepository());
  const before=s.viewAdherenceReport("PAT-2",date,new Date(date+"T11:55"));
  assert.deepEqual([before.slots.length,before.due,before.percent],[2,0,null]);
  assert.throws(()=>s.logIntake("PAT-2","R",date,"07:00","taken",now),/started/);
  s.logIntake("PAT-2","R",date,"12:00","taken",now);
  assert.equal(s.viewAdherenceReport("PAT-2",date,now).percent,100);
  assert.equal(r.findById("R").getMedication().getStock(),115);
  assert.throws(()=>s.viewAdherenceReport("PAT-999",date,now),/registered/);
});

test("A registered patient cannot record someone else's prescription",()=>{
  const {s,rx,report} = setup();
  assert.throws(()=>s.logIntake("PAT-2","R",date,"07:00","taken",now),/belong/);
  assert.equal(rx.getMedication().getStock(),1);
  assert.equal(report().taken,0);
  assert.equal(s.viewAdherenceReport("PAT-2",date,now).percent,null);
});

test("A confirmed slot and a silent slot yield 50 percent without guessing a skip",()=>{
  const {log,report} = setup();
  log("07:00","taken");
  const r = report();
  assert.deepEqual([r.taken,r.due,r.skipped,r.unconfirmed,r.percent],[1,2,0,1,50]);
  assert.equal(r.slots[2].status,"upcoming");
  assert.throws(()=>log("07:00","skipped"),/already/);
});
