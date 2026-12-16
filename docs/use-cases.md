# Use cases

## Mouhamad Kane — Prescriptions & Stock

![Doctor and the two prescription actions](use-cases/Prescriptions_and_Stock.png)

[Editable diagram](use-cases/Mouhamad.drawio)

### UC1 · Add prescription

| Field | Details |
| --- | --- |
| Primary actor | Doctor |
| Owner | Mouhamad Kane |
| Summary | Register one medication with a patient's ID, stock, amount per intake and daily times. |
| Preconditions | The prescriptions screen is open. The doctor has the prescription details. |
| Main success scenario | 1. The doctor selects **Add prescription**.<br>2. The doctor selects a registered patient, enters prescription and medication IDs, name, form, unit detail, opening stock, amount per intake and distinct times.<br>3. On save, the service checks ID uniqueness and creates the selected medication.<br>4. The medication validates its fields and the prescription checks the patient, count and times.<br>5. The repository saves the prescription and the screen shows it in the list. |
| Extensions | 3a. A blank or duplicate ID stops creation.<br>3b. An unknown patient or medication form is refused.<br>4a. Missing fields, invalid stock, unit, count or time show an error.<br>4b. Repeated times are refused. The doctor can correct the form and retry. |
| Postconditions | Success adds exactly one active prescription. Refusal leaves the list unchanged. |

### UC2 · Refill medication stock

| Field | Details |
| --- | --- |
| Primary actor | Doctor |
| Owner | Mouhamad Kane |
| Preconditions | The doctor can access the refill form. |
| Main success scenario | 1. Select a prescription and enter an amount.<br>2. The service finds the prescription.<br>3. The prescription checks its active status and asks the medication to refill.<br>4. The service saves and displays the new balance. |
| Extensions | 2a. Unknown ID. 3a. Inactive prescription. 3b. A nonpositive quantity, fractional pill or unsupported precision is refused. |
| Postconditions | Only a successful refill increases stock. The warning clears once the available stock covers a full intake. |

## As Mbaye Gueye Ndiaye — Intake & Adherence

![Patient and the two intake actions](use-cases/As.svg)

[Editable diagram](use-cases/As.drawio)

### UC3 · Log medication intake

| Field | Details |
| --- | --- |
| Primary actor | Patient |
| Owner | As Mbaye Gueye Ndiaye |
| Summary | Record a decision for a scheduled slot. |
| Preconditions | A prescription is active and the patient has selected today's log. |
| Main success scenario | 1. The patient chooses their ID and a due time.<br>2. The patient selects **Taken**.<br>3. The service checks ownership, date, time and absence of a previous decision.<br>4. The prescription asks the medication to consume the required quantity.<br>5. The service saves the updated prescription and dated log together. The report refreshes. |
| Extensions | 2a. **Skip** records a decision without deducting stock.<br>2b. No response leaves the status unconfirmed.<br>3a. A duplicate, future or invalid slot is refused.<br>4a. Insufficient stock stops the operation. |
| Postconditions | One log exists for a confirmed decision. Failure leaves stock and history unchanged. |

### UC4 · View adherence report

| Field | Details |
| --- | --- |
| Primary actor | Patient |
| Owner | As Mbaye Gueye Ndiaye |
| Preconditions | The patient has access to the intake screen. |
| Main success scenario | 1. Select a patient ID and a date.<br>2. The service matches each scheduled slot with its decision for that date.<br>3. The screen shows the timeline and the proportion of due slots confirmed taken. |
| Extensions | 1a. A future or invalid date is refused.<br>2a. A future slot is excluded. An unanswered due slot remains unconfirmed.<br>3a. With no due slots, the percentage is a dash. |
| Postconditions | The patient sees a daily report. Reading it changes neither stock nor intake logs. |
