# Helping Hands: Testing Log

This file records how the coded features of Helping Hands are tested, following the testing plan: requirements and acceptance criteria, unit tests, manual API testing, and bottom-up integration testing, supported by regression testing and a self-review checklist.

**Coded features:** Volunteer Profile, Opportunity Recommendations, Opportunity Management
**Simulated (Wizard of Oz) features:** tested through the designers' usability testing plan

---

## How to run the tests

**Unit tests (PHPUnit)**
```
cd backend
vendor/bin/phpunit tests
```

**API tests (Postman)**
Import `postman/HelpingHands.postman_collection.json`, then use **Run collection**.

**Integration tests**
1. Start the backend: `php -S localhost:8000`
2. Start the frontend: `npm run dev`
3. Reset the database: run `schema.sql`, then `seed.sql`
4. Follow the integration test cases below, with DevTools (Network tab) and phpMyAdmin open.

---

## 1. Acceptance criteria

| AC ID | Requirement | Feature | Given | When | Then |
|---|---|---|---|---|---|
| AC1 | FR1 | Volunteer Profile | A signed-in user whose profile is yet to be defined | The user specifies their preferences in sectors, skills and availability, and submits the form | A profile is saved for that user, their selections are stored in the related tables, and a confirmation message is shown |
| AC2 | QR1 | Volunteer Profile | A signed-in user while filling or editing the profile form | The user enters the wrong data type in any of the form fields | The profile does not send a POST request to the database and the user is prompted to fix the field(s) in concern through a tailored error message |
| AC3 | QR1 | Volunteer Profile | A signed-in user while filling or editing the profile form | The user leaves a required field empty | The profile does not send a POST request to the database and the user is prompted to fill the field(s) in question through a tailored error message |
| AC4 | QR2 | Volunteer Profile | A signed-in user while filling or editing the profile form | The user tries to inject malicious SQL queries in one of the fields | The request is processed as normal and the text is processed as a plain string and does not affect the database |
| AC5 | FR2 | Volunteer Profile | A signed-in user with a profile already assigned | The user goes to the profile page, views the profile summary and decides to edit the information they had previously given | The system loads an editable form already filled in with the past information which after submission is stored in the database through a PUT request to the API |
| AC6 | FR3 | Opportunity Recommendations | A signed-in user with their associated profile | The user goes to the 'opportunities' page and toggles 'Show my best matches first' in the search bar | The page sorts the opportunities putting at the top the ones that are most compatible with the user's profile |
| AC7 | FR3 | Opportunity Recommendations | A signed-in user with their associated profile | The user goes to the 'opportunities' page and toggles 'Show my best matches first' in the search bar | Each opportunity if matched will contain a small report containing the characteristics of both the profile and itself that were aligned to eachother for the user's awareness |
| AC8 | QR4 | Opportunity Recommendations |  A signed-in user with their associated profile |  The user goes to the 'opportunities' when the database is unavailable | The system displays a friendly error-message to inform them that the the server is down in the frontend, without exposing internal details, and a status code of 500 for the developers in the backend |
| AC9 | FR4 | Opportunity Recommendations |  A signed-in user with their associated profile |  The user goes to the 'opportunities' page | The page exclude opportunities past their deadline by default |
| AC10 | FR5 | Opportunity Management | A user signed as a charity | The user navigates to the interface that enables them to manage their company's opportunities, fills in and submits a form to publish a new opportunity| The system sends a POST request, adds the opportunity to the database and makes it available on the 'opportunities' page for people to see|
| AC11 | FR5 | Opportunity Management | A user signed as a charity | The user navigates to the interface that enables them to manage their company's opportunities, fills in and submits a form to publish a new opportunity| The system sends a POST request, adds the opportunity to the database and makes it available on the 'opportunities' page for people to see|
| AC12 | QR1 | Opportunity Management | A user signed as a charity and is in their opportunity management interface | The user fills in the opportunity form with the wrong data type in one or more of its fields | The system does not send a POST request to the database and the user is prompted to fix the field(s) in concern through a tailored error message |
| AC13 | QR1 | Opportunity Management | A user signed as a charity and is in their opportunity management interface | The user leaves empty in one or more required fields for the opportunity and attempts to send the form | The system does not send a POST request to the database and the user is prompted to fill the field(s) in question through a tailored error message |
| AC14 | QR2 |Opportunity Management | A user signed as a charity and is in their opportunity management interface | The user tries to inject malicious SQL queries in one of the fields | The request is processed as normal and the text is processed as a plain string and does not affect the database |
| AC15 | QR4 | Opportunity Management |  A user signed as a charity and is in their opportunity management interface |  The user tries to perform any of the CRUD operation with opportunities while the database is down | The system displays a friendly error-message to inform them that the the server is down in the frontend, without exposing internal details, and a status code of 500 for the developers in the backend |
---

## 2. Unit tests

| Test ID | AC | Function under test | Input | Expected | Actual | Result | Date |
|---|---|---|---|---|---|---|---|
| U01 | AC1 | `validateUser` | Valid fullname and email | true and no validation errors | true | PASS | 15/12/2026 |
| U02 | AC1 | `validateUser` | Empty string for fullname | returns validation errors | exception error 'A valid email is required' | PASS | 15/12/2026 |
| U03 | AC1 | `validateUser` | fullname longer than an 100 chars | returns validation errors | exception error 'Name must be less than a 100 characters' | PASS | 15/12/2026 |
| U04 | AC1 | `validateProfile` | Valid name, location, interest, skill, availability, and existing type preference | data is saved and no validation errors | data is saved and no validation errors | PASS | 15/12/2026 |
| U05 | AC2, AC3 | `validateProfile` | Empty name/location/interests/availability or invalid type preference | returns validation errors | custom excpetion error for missing and invalid field(s) | PASS | 15/12/2026 | 
| U06 | AC11 | `validateOrganisation` | Name of the organisation and description in valid formats | true and no validation errors | true | PASS | 15/12/2026 | 
| U07 | AC12, AC13 | `validateOrganisation` | Name of the organisation is empty and description is a list | returns validation errors | exception errors 'Organisation name is required and must be no more than 255 characters' and 'Description must be text no longer than 2000 characters' | PASS | 15/12/2026 | 
| U08 | AC12 | `validateOrganisation` | Names of organisation and description are over their limit amount in characters| returns validation errors stating their limits | exception errors 'Organisation name is required and must be no more than 255 characters' and 'Description must be text no longer than 2000 characters' | PASS | 15/12/2026 | 
| U09 | AC11 | `validateOpportunity` | Valid opportunity name, description, organisation, start date and time, end date and time, location, capacity, secor, type and wanted skills  | true and no validation errors | true | PASS | 15/12/2026 | 
| U10| AC12, AC13 | `validateOpportunity` | Empty name/description/date/capacity/location/type/sector/skills or invalid type, sector or skills |returns validation errors stating their limits| custom excpetion error for missing and invalid field(s) | PASS | 15/12/2026 | 


