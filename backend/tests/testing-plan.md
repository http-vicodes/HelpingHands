# Helping Hands: Testing Log

This file records how the coded features of Helping Hands are tested, following the testing plan: requirements and acceptance criteria, unit tests, manual API testing, and bottom-up integration testing, supported by a self-review checklist.

**Coded features:** Volunteer Profile, Opportunity Recommendations, Opportunity Management
**Simulated (Wizard of Oz) features:** tested through the designers' usability testing plan

---

## How to run the unit tests

**Unit tests (PHPUnit)**
```
cd backend
vendor/bin/phpunit tests
```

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
| API01 | FR2 | `GET /api/profile.php` | No profile exists yet | 404, "Profile not found" | "Profile not found" | PASS | 16/12/2026 |
| API02 | AC1 | `POST /api/profile.php` | Valid profile | 201, saved profile returned | 201, saved profile returned | PASS | 16/12/2026 |
| API03 | FR2 | `GET /api/profile.php` | Profile exists | 200, saved details returned |200 OK Request successful. | PASS | 16/12/2026 |
| API04 | AC3 | `POST /api/profile.php` | Empty name | 400, validation error for `name` |  400 Bad Request. Validation failed: "Name is required and must be less than 100 characters" | PASS | 16/12/2026 |
| API05 | AC2 | `POST /api/profile.php` | Invalid availability day such as ("Funday") | 400, validation error for `availability` |  400 Bad Request. Validation failed: "Availability contains an invalid day" | PASS | 16/12/2026 |
| API06 | AC2 | `POST /api/profile.php` | Body that is not valid JSON | 400, "Request body must be a JSON object" |  400 Bad Request. "Request must be a JSON object" | PASS | 16/12/2026 |
| API07 | FR2 | `PUT /api/profile.php` | Valid profile with an updated location | 200, updated details returned | 200 OK Request successful. Data returned with new updated location | PASS | 16/12/2026 |
| API08 | AC3 | `PUT /api/profile.php` | Empty location | 400, validation error for `location` |  400 Bad Request. Validation failed: "Location is required" | PASS | 16/12/2026 |
| API09 | AC4 | `PUT /api/profile.php` | Name containing SQL (`'); DROP TABLE users; --`) | 200, name saved as plain text, all tables intact | 200 OK Request successful. Malicious sql query was parsed as a plain text as part of the user's name | PASS | 16/12/2026 |
| API10 | QR3 | `GET /api/profile.php` | No Authorization header | 401, session invalid message | 401 Unauthorized: "Your session is invalid or has expired. Please sign in again" | PASS | 16/12/2026 |
| API11 | QR3 | `PATCH /api/profile.php` | Any body | 405, "Method not allowed" | 405 Method Not Allowed: "Method not allowed" | PASS | 16/12/2026 |
| API12 | | `DELETE /api/profile.php` | Profile exists | 204, no response body | 204 No Content There is no content to send for this request except for headers. | PASS | 16/12/2026 |
| API13 | | `GET /api/profile.php` | Profile deleted | 404, "Profile not found" | "Profile not found" | PASS | 16/12/2026 |
| API14 | FR3 | `GET /api/opportunities.php?best_matches=true` | Signed-in user with a profile | 200, opportunities with `matching_reasons` | 200 OK Request Successfull. Returns all opportunities sorted through top matches | PASS | 16/12/2026 |
| API15 | FR5 | `POST /api/opportunities.php` | Organiser, valid opportunity | 201, created opportunity returned | 201 Created. Returns the data of new opportunity added | PASS | 16/12/2026 |
| API16 | QR3 | `POST /api/opportunities.php` | Organiser, end time before start time | 400, validation error for `end_datetime` | 400 Bad Request. Validation failed: "End date and time must be later than the start" | PASS | 16/12/2026 |
| API17 | QR3 | `POST /api/organiser.php` | Same account, second organisation | 409, "organisation_exists" | 409 Conflict.  "An organisation is already linked to this account. code: "organisation_exists" | PASS | 16/12/2026 |
| API18 | FR7 | `POST /api/applications.php` | Valid `opportunity_id` | 201, application returned | 201 Created. A new resource was created successfully. Data of the junction table row between applicant and opportunity is returned | PASS | 16/12/2026 |
| API19 | QR3 | `POST /api/applications.php` | Same opportunity a second time | 409, "already_applied" | 409 Conflict: "You have already applied for this opportunity."| PASS | 16/12/2026 |

---

## 4. Integration tests (bottom-up)

### Level 1: API and database (Postman + SQLTools)

| Test ID | AC | Steps | Expected result | Actual | Result | Date |
|---|---|---|---|---|---|---|
| IT1 | AC1 | Send a valid POST request to the profile endpoint, then check the database | 201; new row in the profile table, matching rows in `profile_interests`, `profile_skills` and `profile_availability` junction tables | 201 status code and new rows added in the profile and junctions table in accordance to the body of the POST request | PASS | 16/12/2026 |
| IT2 | AC3 | Send a profile with an empty name, then check the database | 400; no new or changed rows in any profile table | 400 Bad Request: "Name is required and must be less than an 100 characters". No rows added to the profile table | PASS | 16/12/2026 |
| IT3 | FR2 | Send PUT request to the profile endpoint with a new location and different interests, then check the database | 200; location column updated in the profile table, and `profile_interests` junction table holds only the new selections of interest contained in the request body | 200 OK Request in postman, updated rows in profile (location) and profile interests tables| PASS | 16/12/2026 |
| IT4 | AC4 | Send PUT request to the profile endpoint with the current name + `'); DROP TABLE users; --`, then check the database | 200; name stored exactly as typed in the request in users table, all tables still exist | 200 OK request in postman, name stored as a string in the users table and database remains not effected| PASS | 16/12/2026 |
| IT5 | FR5 | With an organiser token, send a valid POST request to the opportunities endpoint with sought for skills in its body, then check the database | 201; new row in `opportunities` table linked to the organiser's organisation, and matching rows in `opportunity_skills` junction table | 201 Created status code from postman and new row was added to the opportunities table | PASS | 16/12/2026 |
| IT6 | FR7 | As a volunteer, send a POST request to the applications endpoint for an opportunity, then check the database | 201; new row in `applications` table with the volunteer's id and status as `pending` | 201 status code in postman and new row in `applications` table with the volunteer's id and status as `pending`| PASS | 17/12/2026 |

### Level 2: Frontend, API and database (browser + DevTools)

| Test ID | AC | Steps | Expected result | Actual | Result | Date |
|---|---|---|---|---|---|---|
| IT8 | AC1 | In the profile page, fill in the profile form with valid details and submit while keeping devtool's networking tab open | a POST request to the endpoint appears in the network tab with a status code that signals its success, and a confirmation gets shown in the interface | The POST request's body contains the form data; and was successful in the creation as it returned status code 201; confirmation shown in the interface | PASS | 17/12/2026 |
| IT9 | AC3 | Submit the profile form with a required field empty while keeping devtool's networking tab open | nothing changes in the networking tab and a client-side error message appears in the interface |  a red error get shown under the required empty field; no profile gets saved and no requests was sent | PASS | 17/12/2026 |
| IT10 | FR2 | Open a saved profile and click to edit it, change any of the details and save while keeping devtool's networking tab open | PUT request appears in the network tab with a status code 200 OK and the updated details shown on the page and in the database | Form loads pre-filled with the same information; PUT request returns status code 200 OK and the updated details shown on the page and in the database | PASS | 17/12/2026 |
| IT11 | FR5 | Sign in as an organiser, create an opportunity through the organiser dashboard page form while keeping devtool's networking tab open| a POST request appears in the network tab with a 201 status code | POST request returns 201 status code; the new opportunity appears on the Find Opportunities page | PASS | 17/12/2026 |
| IT12 | FR3 | Sign in as a volunteer with an existing profile, open Find Opportunities and turn on "Show my best matches first" while keeping devtool's networking tab open | a GET request with a query parameter to the endpoint appears in the network tab and the opportunity gets added to the search page | GET request with `best_matches=true` as a query parameters returns 200; best matches appear first with their a mini report explaining the reason in the interface | PASS | 17/12/2026 |
| IT13 | FR7 | Sign in as a volunteer, click to apply on an opportunity while keeping devtool's networking tab open |  a POST request to the endpoint appears in the network tab with a status code that signals its success, and a confirmation gets shown in the interface | POST request returns status code 201; the page confirms the application to the opportunity | PASS | 17/12/2026 |

---
## 5. Self-review checklist

**Requirements**
- [x] The change meets the acceptance criteria for its requirement IDs

**Testing**
- [x] Unit tests pass
- [x] API test case pass
- [x] If there were any errors cases, they go recorded and fixed

**Security and data**
- [x] Input validated on both frontend and backend
- [x] Queries use prepared statements

**Code quality**
- [x] Clear, consistent naming
- [x] No leftover debug code or unused imports

**Frontend**
- [x] Matches the Figma design
- [x] Every input has a label