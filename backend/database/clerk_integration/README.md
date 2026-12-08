# HelpingHands

## PHP API and Clerk setup

The profile API verifies Clerk session tokens and stores the Clerk user ID in
`users.clerk_user_id`. The database stores HelpingHands profile data; Clerk
continues to manage sign-in and the account email.

1. Enable the PHP `curl` and `openssl` extensions.
2. From `backend`, install PHP dependencies:

   ```powershell
   composer install
   ```

3. Create `backend/.env` with these settings:
   - `CLERK_FRONTEND_API_URL`: the Frontend API URL from your Clerk dashboard.
     The API derives the issuer and public-key URL from this.
   - `HELPING_HANDS_ALLOWED_ORIGINS`: comma-separated frontend origins allowed
     to call the API and send Clerk tokens.

   Use plain `.env` assignments (not PowerShell `$env:` syntax):

   ```dotenv
   CLERK_FRONTEND_API_URL=https://<your-clerk-frontend-api-domain>
   HELPING_HANDS_ALLOWED_ORIGINS=http://localhost:5173
   ```

   The backend loads this file with Composer Dotenv; it is ignored by Git.
   If your PHP installation has no trusted CA bundle, optionally add
   `CURL_CA_BUNDLE` with the path to one. Certificate verification remains on.

4. For an existing `helping_hands` database created before Clerk integration,
   apply `backend/database/migrations/001_add_clerk_user_id.sql` once. If its
   `users.email` column is `NOT NULL`, also apply
   `backend/database/migrations/002_allow_null_user_email.sql`. A fresh
   database created from `backend/database/schema.sql` already has both
   changes, so do not run these migrations on it.
5. From `backend`, start the PHP API:

   ```powershell
   Set-Location backend
   php -d extension=openssl -d extension=curl -S localhost:8000
   ```

   It must be reachable at the URL configured in `frontend/config.js`.

The API looks up each account by the verified Clerk subject (`sub`) in the
session token. Creating a profile or applying for an opportunity creates a
database user linked to that Clerk ID; a user record can exist without a
volunteer profile. Email remains managed by Clerk and is displayed from the
signed-in Clerk session rather than copied into the HelpingHands database.

Clerk `unsafeMetadata` remains a user-editable display preference. The PHP API
does not use it to grant permissions. Charity organisation profiles and
server-authorized charity actions require a separate trusted role/organisation
model.
