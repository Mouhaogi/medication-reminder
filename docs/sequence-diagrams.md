# Sequence diagrams

## Mouhamad Kane — UC1 · Add prescription

**Owner** Mouhamad Kane · **Actor** Doctor

```mermaid
sequenceDiagram
    actor D as Doctor
    participant UI as addForm: HTMLFormElement
    participant S as prescriptionService: PrescriptionService
    participant R as prescriptions: LocalStorageRepository
    participant M as medication: Medication
    D->>UI: Submit prescription
    UI->>S: addPrescription(input)
    break Blank ID
        S-->>UI: Error
        UI-->>D: Show required ID message
    end
    S->>R: findById(id)
    R-->>S: Prescription or undefined
    break Duplicate ID
        S-->>UI: Error
        UI-->>D: Show duplicate ID
    end
    Note over S: registeredPatient(input.patientId) checks the roster
    break Unknown patient or invalid form
        S-->>UI: Error
        UI-->>D: Show refusal
    end
    alt Pill
        S->>M: new PillMedication(...)
    else Liquid
        S->>M: new LiquidMedication(...)
    end
    S->>M: getValidationError()
    opt Common checks pass
        M->>M: getUnitError()
    end
    M-->>S: Reason or undefined
    break Invalid medication
        S-->>UI: Error
        UI-->>D: Show refusal
    end
    Note over S: new Prescription(...) checks patient, count and times
    break Invalid prescription
        S-->>UI: Error
        UI-->>D: Show refusal
    end
    S->>R: save(rx)
    S-->>UI: rx
    UI->>S: list()
    S->>R: findAll()
    R-->>S: Prescriptions
    loop Each prescription
        S->>M: describe()
        M-->>S: Description
        Note over S: Check rx.isActive() and rx.hasStockForNextDose()
    end
    S-->>UI: Rows
    UI-->>D: Confirmation and updated list
```

**Code** · `src/ui/prescriptionScreen.ts` handles submission in `showPrescriptions()`. `src/services/PrescriptionService.ts` implements `addPrescription()` and `list()`. See `src/domain/Medication.ts` for `getValidationError()`, the two medication subclasses for `getUnitError()`, `src/domain/Prescription.ts` for the constructor and `hasStockForNextDose()`, and `src/storage/LocalStorageRepository.ts` for `findById()` and `save()`.

## As Mbaye Gueye Ndiaye — UC3 · Log medication intake

**Owner** As Mbaye Gueye Ndiaye · **Actor** Patient

```mermaid
sequenceDiagram
    actor P as Patient
    participant UI as decisionButton: HTMLButtonElement
    participant S as intakeService: IntakeService
    participant X as rx: Prescription
    participant M as medication: Medication
    P->>UI: Select Taken or Skip
    UI->>S: logIntake(patientId, rxId, date, time, status)
    Note over S: Check registeredPatient(patientId) and patient.owns(rx)
    break Missing or wrong patient
        S-->>UI: Error
        UI-->>P: Show refusal
    end
    S->>X: checkSlot(time)
    Note over S: Validate date and check logs.findById(log.getId())
    break Duplicate or invalid slot
        S-->>UI: Error
        UI-->>P: Show refusal
    end
    alt Taken
        S->>X: take(time)
        X->>X: checkSlot(time)
        X->>M: consume(doses)
        break Insufficient stock
            M-->>X: Error
            X-->>S: Error
            S-->>UI: Error
            UI-->>P: Stock unchanged
        end
        Note over S: prescriptions.save(rx)
    else Skipped
        Note over S: Stock stays unchanged
    end
    Note over S: logs.save(log) in the same write
    S-->>UI: Return
    UI->>S: viewAdherenceReport(patientId, date)
    S-->>UI: Report
    UI-->>P: Updated status and report
```

**Code** · `src/ui/intakeScreen.ts` binds the buttons in `report()`. `src/services/IntakeService.ts` contains `logIntake()` and `viewAdherenceReport()`. See `src/domain/Patient.ts` for `owns()`, `src/domain/Prescription.ts` for `checkSlot()` and `take()`, `src/domain/Medication.ts` for `consume()` and `src/domain/IntakeLog.ts` for `getId()`.
