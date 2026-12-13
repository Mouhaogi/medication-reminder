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
