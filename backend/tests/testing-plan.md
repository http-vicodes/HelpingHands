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
| UT01 | AC1 | `validateUser` | Valid name and email | No errors returned | No errors returned | PASS | 15/12/2026 |
| UT02 | AC3 | `validateUser` | Empty name | Name error returned | Returned error: 'Name is required and must be less than 100 characters' | PASS | 15/12/2026 |
| UT03 | AC3 | `validateUser` | Name containing only spaces | Name error returned | Returned error: 'Name is required and must be less than 100 characters' | PASS | 15/12/2026 |
| UT04 | AC1 | `validateUser` | Name of exactly 100 characters (boundary) | No errors returned | No errors returned | PASS | 15/12/2026 |
| UT05 | AC2 | `validateUser` | Name of 101 characters (boundary) | Name error returned | Returned error: 'Name is required and must be less than 100 characters' | PASS | 15/12/2026 |
| UT06 | AC2 | `validateUser` | Invalid email format ('not-an-email') | Email error returned | Returned error: 'A valid email is required' | PASS | 15/12/2026 |
| UT07 | AC1 | `validateProfile` | Valid name, location, interest, skill, availability and an existing type preference | No errors returned | No errors returned | PASS | 15/12/2026 |
| UT08 | AC2, AC3 | `validateProfile` | Empty name, location, interests and availability; skills not a list; invalid type preference | An error returned for each field | Returned one error for each of the six fields, with the expected messages | PASS | 15/12/2026 |
| UT09 | AC2 | `validateProfile` | Valid profile with an interest that does not exist in the database | Interests error returned | Returned error: 'One or more selected interests are unavailable' | PASS | 15/12/2026 |
| UT10 | AC11 | `validateOrganisation` | Valid organisation name and description | No errors returned | No errors returned | PASS | 15/12/2026 |
| UT11 | AC11 | `validateOrganisation` | Organisation name of exactly 255 characters (boundary) | No errors returned | No errors returned | PASS | 15/12/2026 |
| UT12 | AC13 | `validateOrganisation` | Organisation name containing only spaces | Name error returned | Returned error: 'Organisation name is required and must be no more than 255 characters' | PASS | 15/12/2026 |
| UT13 | AC12 | `validateOrganisation` | Description given as a list instead of text | Description error returned | Returned error: 'Description must be text no longer than 2000 characters' | PASS | 15/12/2026 |
| UT14 | AC12 | `validateOrganisation` | Organisation name of 256 characters (boundary) | Name error returned | Returned error: 'Organisation name is required and must be no more than 255 characters' | PASS | 15/12/2026 |
| UT15 | AC12 | `validateOrganisation` | Description of 2001 characters (boundary) | Description error returned | Returned error: 'Description must be text no longer than 2000 characters' | PASS | 15/12/2026 |
| UT16 | AC11 | `validateOpportunity` | Valid name, description, organisation, start and end date and time, location, capacity, sector, type and skills | No errors returned | No errors returned | PASS | 15/12/2026 |
| UT17 | AC12, AC13 | `validateOpportunity` | Empty name, organisation and location; description not text; missing dates; capacity, sector and type of 0; skills not a list | An error returned for each field | Returned one error for each of the ten fields, with the expected messages | PASS | 15/12/2026 |
| UT18 | AC12 | `validateOpportunity` | End date and time one hour before the start | End date error returned | Returned error: 'End date and time must be later than the start' | PASS | 15/12/2026 |
| UT19 | AC12 | `validateOpportunity` | Valid opportunity with a sector that does not exist in the database | Sector error returned | Returned error: 'Selected category is unavailable' | PASS | 15/12/2026 |
| UT20 | AC12 | `validateOpportunity` | Start date and time in the past | Start date error returned | Returned error: 'Start date and time must be in the future' | PASS | 15/12/2026 |
| UT21 | AC11 | `validateOpportunity` | Start date in the past, with the future start rule switched off | No errors returned | No errors returned | PASS | 15/12/2026 |


---

## 3. Manual API tests (Postman)

| Test ID | AC | Method and endpoint | Request body / params | Expected status and response | Actual | Result | Date |
|---|---|---|---|---|---|---|---|
| API1 | | `POST /api/profiles.php` | Valid profile | 201, profile returned | | | |
| API2 | | `POST /api/profiles.php` | Missing location | 400, field error | | | |
| API3 | | `GET /api/recommendations.php` | | 200, matching opportunities | | | |
| API4 | | `POST /api/opportunities.php` | End before start | 400, field error | | | |

---

## 4. Integration tests (bottom-up)

### Level 1: API and database (Postman + phpMyAdmin)

| Test ID | AC | Steps | Expected result | Actual | Result | Date |
|---|---|---|---|---|---|---|
| IT1 | | Send a valid profile in Postman, then check phpMyAdmin | 201; new rows in `profiles`, `profile_interests`, `profile_availability` | | | |
| IT2 | | Send an invalid profile, then check phpMyAdmin | 400; no new rows saved | | | |

### Level 2: Frontend, API and database (browser + DevTools)

| Test ID | AC | Steps | Expected result | Actual | Result | Date |
|---|---|---|---|---|---|---|
| IT3 | | Fill in and submit the profile form | Request contains form data; 201; success message shown; rows saved | | | |
| IT4 | | Submit the form with a required field empty | 400; error shown under the field; nothing saved | | | |

---

## 5. Bug and change log

| Bug ID | Test ID | What failed | Cause | Fix | Commit | Retest result | Date |
|---|---|---|---|---|---|---|---|
| B1 | | | | | | | |

---

## 6. Regression log

| Date | Change made | Suites rerun | Result | Notes |
|---|---|---|---|---|
| | | Unit tests, Postman collection | | |

---

## 7. Self-review checklist

Completed before each commit (see the pull request template).

**Requirements**
- [] The change meets the acceptance criteria for its requirement IDs
- [ ] The commit message references the requirement

**Testing**
- [ ] Unit tests pass
- [ ] Postman collection runs without failures
- [ ] Error cases tested, not only the successful path

**Security and data**
- [ ] Input validated on both frontend and backend
- [ ] Queries use prepared statements
- [ ] No credentials committed

**Code quality**
- [ ] Clear, consistent naming
- [ ] No leftover debug code or unused imports

**Frontend**
- [+] Matches the Figma design
- [ ] Works on a phone-sized screen
- [ ] Every input has a label