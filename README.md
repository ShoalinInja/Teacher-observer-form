# Classroom Observation Form

A one-page, mobile-first observation form. A lead teacher (the observer) rates a lesson against the rubric in
`src/lib/rubric.ts`. Submissions are written to a Google Sheet through a Google Apps Script web app.

```
Browser form → POST /api/submit (Next.js, validates again) → POST Apps Script /exec (shared secret) → Google Sheet
```

The browser never calls Apps Script directly, so the URL and the secret stay on the server. Anyone with the link
can fill the form; the observer's and the teacher's emails are required and must use an allowed domain
(`gmail.com` by default).

## 1. Create the Sheet and the Apps Script

1. Create a new Google Sheet.
2. Open **Extensions → Apps Script**, delete the sample code, and paste in all of `apps-script/Code.gs`. Save.
3. Open **Project Settings (gear) → Script Properties → Add script property**:
   - Property: `SECRET`
   - Value: a long random string, for example the output of `openssl rand -hex 24`.

## 2. Create the tabs

In the Apps Script editor, pick `setupSheets` in the function dropdown and click **Run**. Authorise when asked.
This creates the `Observations` and `Ratings` tabs with frozen header rows. `doPost` also creates them if they
are missing.

## 3. Deploy the web app

**Deploy → New deployment → Select type: Web app**

- Execute as: **Me**
- Who has access: **Anyone**

Click **Deploy** and copy the URL ending in `/exec`. That URL is `APPS_SCRIPT_URL`.

Check it works: opening the `/exec` URL in a browser should return `{"ok":true,"service":"observation-form"}`.

## 4. Redeploy warning

After you edit `Code.gs`, go to **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**.

- Creating a **New deployment** gives you a **new URL**, so you would have to update `APPS_SCRIPT_URL`.
- Saving the code **without** publishing a new version keeps the **old code live**.

## 5. Run locally and deploy

```bash
cp .env.example .env.local   # then fill in APPS_SCRIPT_URL and APPS_SCRIPT_SECRET
npm install
npm run dev                  # http://localhost:3000
```

| Variable | Meaning |
|---|---|
| `APPS_SCRIPT_URL` | The `/exec` URL from step 3 |
| `APPS_SCRIPT_SECRET` | Same value as the `SECRET` Script Property |
| `ALLOWED_EMAIL_DOMAINS` | Comma-separated, default `gmail.com`, e.g. `gmail.com,yahoo.com,myschool.org`. Use `*` to accept any email address |

To deploy, import the repo in Vercel and add the same three environment variables. Redeploy after changing any
of them; the allowed domains are baked into the page at build time.

Checks:

```bash
npm test          # Vitest: scoring rules + schema
npm run lint
npm run build
```

## 6. Test the API with curl

```bash
curl -s -X POST http://localhost:3000/api/submit \
  -H 'Content-Type: application/json' \
  --data @- <<'JSON'
{
  "submissionId": "3f1c8a52-7a0e-4a5e-9b8e-2d4f6c1a9b10",
  "observerName": "Asha Rao", "observerEmail": "asha.rao@gmail.com",
  "teacherName": "Ravi Kumar", "teacherEmail": "ravi.kumar@gmail.com",
  "school": "Campus A", "grade": "5", "section": "B",
  "subject": "Maths", "subjectOther": "",
  "lessonObjective": "Add fractions with unlike denominators",
  "observationDate": "2026-12-01", "startTime": "09:30", "endTime": "10:10",
  "observationType": "Walkthrough (≤ 15 min)", "studentsPresent": "28",
  "ratings": {
    "CM1": { "statuses": { "a": "met", "b": "attempted", "c": "met" }, "finalRating": "developing", "overrideReason": "", "evidence": "T used countdown; 26/28 settled in 10s." },
    "CM2": { "statuses": { "a": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "CM3": { "statuses": { "a": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "CEC1": { "statuses": { "a": "", "b": "", "c": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "CEC2": { "statuses": { "a": "", "b": "", "c": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "CEC3": { "statuses": { "a": "", "b": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LP1": { "statuses": { "a": "", "b": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LP2": { "statuses": { "a": "", "b": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LP3": { "statuses": { "a": "", "b": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LP4": { "statuses": { "a": "", "b": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LP5": { "statuses": { "a": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LP6": { "statuses": { "a": "", "b": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LI1": { "statuses": { "a": "", "b": "", "c": "", "d": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LI2": { "statuses": { "a": "", "b": "", "c": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LI3": { "statuses": { "a": "", "b": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LI4": { "statuses": { "a": "", "b": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LI5": { "statuses": { "a": "", "b": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LI6": { "statuses": { "a": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" },
    "LI7": { "statuses": { "a": "" }, "finalRating": "not_observed", "overrideReason": "", "evidence": "" }
  },
  "glows": "Clear entry routine and warm, positive narration.",
  "grows": "Check for understanding before releasing to IP.",
  "priorityFocus": "CM1",
  "actionStep": "Use a 3-question exit ticket in tomorrow's lesson.",
  "followUpDate": ""
}
JSON
```

The reply is `{"ok":true,"submissionId":"…"}`. Sending the same body again writes nothing new, because the
`submissionId` is idempotent. A `submissionId` must be a UUID and the `observationDate` cannot be in the future.

## How it works

- **Rubric**: `src/lib/rubric.ts` is the single source of truth; the form renders entirely from it.
- **Suggested rating**: `src/lib/scoring.ts` turns statement statuses into a suggestion. The final rating starts
  from the suggestion, and the observer can override it with a reason.
- **Validation**: `src/lib/schema.ts` (zod). The browser and `/api/submit` both use it.
- **Drafts**: autosaved to `localStorage` 500 ms after each change, restored on reload, and cleared after a
  successful submit. A retry reuses the same `submissionId`.
- **Sheet tabs**: `Observations` holds one row per observation. `Ratings` holds 19 rows per observation (one per
  sub-domain) for pivots. Not observed is left out of all averages; a domain with nothing rated has a blank average.
