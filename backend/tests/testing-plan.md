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
| AC4 | FR2 | Volunteer Profile | A signed-in user with a profile already assigned | The user goes to the profile page, views the profile summary and decides to edit the information they had previously given | The system loads an editable form already filled in with the past information which after submission is stored in the database through a PUT request to the API |
| AC5 | FR3 | Opportunity Recommendations | A signed-in user with their associated profile | The user goes to the 'opportunities' page and toggles 'Show my best matches first' in the search bar | The page sorts the opportunities putting at the top the ones that are most compatible with the user's profile |
| AC6 | FR3 | Opportunity Recommendations | A signed-in user with their associated profile | The user goes to the 'opportunities' page and toggles 'Show my best matches first' in the search bar | Each opportunity if matched will contain a small report containing the characteristics of both the profile and itself that were aligned to eachother for the user's awareness |
| AC7 | QR4 | Opportunity Recommendations |  A signed-in user with their associated profile |  The user goes to the 'opportunities' when the database is unavailable | The system displays a friendly error-message to inform them that the the server is down in the frontend, without exposing internal details, and a status code of 500 for the developers in the backend |
| AC8 | FR4 | Opportunity Recommendations |  A signed-in user with their associated profile |  The user goes to the 'opportunities' page | The page exclude opportunities past their deadline by default |
| AC9 | FR5 | Opportunity Management | A user signed as a charity | The user navigates to the interface that enables them to manage their company's opportunities, fills in and submits a form to publish a new opportunity| The system sends a POST request, adds the opportunity to the database and makes it available on the 'opportunities' page for people to see|
| AC10 | FR5 | Opportunity Management | A user signed as a charity | The user navigates to the interface that enables them to manage their company's opportunities, fills in and submits a form to publish a new opportunity| The system sends a POST request, adds the opportunity to the database and makes it available on the 'opportunities' page for people to see|
| AC11 | QR1 | Opportunity Management | A user signed as a charity and is in their opportunity management interface | The user fills in the opportunity form with the wrong data type in one or more of its fields | The system does not send a POST request to the database and the user is prompted to fix the field(s) in concern through a tailored error message |
| AC12 | QR1 | Opportunity Management | A user signed as a charity and is in their opportunity management interface | The user leaves empty in one or more required fields for the opportunity and attempts to send the form | The system does not send a POST request to the database and the user is prompted to fill the field(s) in question through a tailored error message |
| AC13 | QR2 |Opportunity Management | A user signed as a charity and is in their opportunity management interface | The user tries to inject malicious SQL queries in one of the fields | The request is processed as normal and the text is processed as a plain string and does not affect the database |
| AC14 | QR4 | Opportunity Management |  A user signed as a charity and is in their opportunity management interface |  The user tries to perform any of the CRUD operation with opportunities while the database is down | The system displays a friendly error-message to inform them that the the server is down in the frontend, without exposing internal details, and a status code of 500 for the developers in the backend |
---

