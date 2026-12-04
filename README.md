# DMI Finance desk

One Angular app with three screens. They share a header, and each one does a different job. They are not steps in a single customer journey.

| Screen | What it is for | URL |
| --- | --- | --- |
| Applications | The loan book: filter, sort, open a file, change its status on screen | http://localhost:4200/applications |
| Verify KYB | A phone flow for uploading business documents | http://localhost:4200/kyb |
| Dashboard | The leads pipeline: pick a stage, filter the table, export | http://localhost:4200/dashboard |

Opening the site lands on Applications. An unknown URL also goes there. The header links are Applications, KYB, and Dashboard. Search appears only on the dashboard.

## Run

```bash
npm install
npm run dev
```

That starts two processes:

- The app at http://localhost:4200
- A local API at http://localhost:3000, from `db/db.json`

The browser calls `/api/...`. The dev server forwards that to the API and strips the `/api` prefix, so `/api/applications` becomes `/applications` on port 3000. The API waits 350ms on purpose, so the loading skeletons are visible.

| Command | What it does |
| --- | --- |
| `npm test` | Checks the book math, the KYB file rules, and the lead query |
| `npm run seed` | Rewrites `db/db.json` and `db/leads.csv` from `scripts/seed.mjs` |
| `npm run api` | Starts only the API |
| `npm start` | Starts only the Angular app. The lists stay on the error state until the API is up |

Stop the API and press Retry on a list to see the error state.

## Applications

This is the credit-ops queue. When the page opens, it requests 18 loan files from `/api/applications`.

While the first load is in flight, the summary and the cards are skeletons. If the API cannot be reached, the page says so and offers Retry. There is no silent spinner.

### The summary does not follow the filters

The strip at the top always describes the full book:

- **Applications** is the number of files on file.
- **In pipeline** is the rupee total of files that are Pending or Under Review. Approved and Rejected are already decided, so they are left out.
- **Approval rate** is approved files divided by every file, to one decimal. Five approved out of 18 is 27.8%.

Filters change the cards underneath. The strip stays on the full book. A line under the strip says how many of the total match the current filters.

### Filters and sort

Three controls, all applied in the browser:

- Status: All, Pending, Under Review, Approved, Rejected
- Loan type: All, Personal, Business, Home
- Sort: newest or oldest applied date, or amount high to low and low to high

Clear filters appears once a status or a type is set. Sorting does not count as a filter.

There is no Business file that is also Rejected. Choosing both shows an empty list while the strip still shows the full book. That empty cut is intentional.

### Opening a file

Click a card. A panel slides in from the right and the queue stays visible behind it. On a narrow screen the panel uses the full width. Close it with the button, the dimmed backdrop, or Escape.

The panel shows the amount, type, city, status, a credit-score gauge, and the rest of the file: applied date, tenure, purpose, employment, phone, the person it is assigned to, and remarks.

The gauge reads a score from 300 to 900.

| Score | Band |
| --- | --- |
| under 580 | Poor |
| under 670 | Fair |
| under 740 | Good |
| under 800 | Very good |
| 800 and above | Excellent |

Priya Sharma, LA-2024-0041, is the sample file: Personal, ₹4,50,000, Under Review, score 724, which is Good.

### Changing a status

The dropdown is labelled **Move this file to**. It opens on the file's current status, and **Update status** stays disabled until a different status is chosen.

Picking a new status opens a confirmation. Confirm updates that card, the summary, and the filters for this browser session. Nothing is written back to the API. Cancel puts the dropdown back. A full page refresh loads the server list again and drops the session change.

## Verify KYB

This recreates the mobile document screens. On a desktop it sits in a phone frame. Under 640px the frame goes away and the screen fills the page.

The stepper has five steps. Basic details and Loan offers are already done. Verify KYC is the step this screen actually runs. Address & e-mandate and Sign agreement stay ahead and are not built. The quiet line on the last screen says the same thing.

```text
GST certificate
    Continue is off until a valid file is chosen
        |
        v
"Do you have a second business document?"
        |                          |
        | Upload Second Document   | Skip & Proceed
        v                          v
Second document form          Verify KYC is done
    Continue needs a type,
    a number of 8+ characters,
    and a valid file
        |
        v
Verify KYC is done
    Back to applications
    Replace documents  ->  starts again at the GST screen
```

### GST certificate

Document type is fixed as **GST Certificate**. The number is fixed as **06AAGCL3497D1Z9**. Neither can be edited.

The drop zone accepts a JPG, PNG, or PDF up to 2.5 MB. A Word file shows "Use a JPG, PNG, or PDF." A larger file shows "That file is over 2.5 MB." A bad file does not wipe a file that was already accepted. Continue stays off until a valid file is sitting in the drop zone. After that, the row shows the file name, the size, and Change File.

### Second document

The sheet asks **Do you have second business document?**

- **Skip & Proceed** finishes the step with no second file.
- **Upload Second Document** opens the second form.

The document type on this form is the dropdown from the design. It is not on the GST screen. The choices are:

- Udyam Registration Certificate (URC), the default
- Shop & Establishment Certificate
- Business/ Trade License
- FSSAI
- Import Export Certificate

The number starts as `UDYAM-YY-02-1234567` and can be edited. Continue stays off until the number is at least 8 characters and a valid file is attached. The same file rules apply.

### Done

The screen says **Verify KYC is done** and lists what was uploaded. **Back to applications** leaves the flow. **Replace documents** clears the files and returns to the GST screen.

Nothing on this screen is sent to the API. The files live in the page until you leave or start over.

## Dashboard

This is the desktop leads desk. When the page opens, it requests 250 leads from `/api/leads`. The same rows are also written to `db/leads.csv` so they can be opened in Excel. The screen counts the leads. The numbers are not typed into the cards.

### Pipeline cards

Four cards, each with three stages. One radio can be selected. The table shows only that stage. The desk opens on **Lead Submitted**.

| Card | Stages |
| --- | --- |
| Green | Pending for Submission, Lead Submitted, Declupe Pass |
| Purple | Decision Trigger Initiate, Decision Approved, Offer Accepted |
| Slate | KYC Approved, Mandate Registered, Agreement Signed |
| Rose | Agreement Signed, Disbursement Initiated, Disbursement |

Declupe is the spelling used on the source screens. The two "Agreement Signed" rows are different stages: one sits on the slate card, one on the rose card.

The count beside each stage is how many leads are in it. The 12 stages add up to 250.

### The table

Columns are Lead Name, Lead ID, Lead Creation Date, and Status. Status here is the lead's own status, which is separate from the stage radio:

- Pending, shown in orange
- Active, shown in blue
- Rejected, shown in red
- Disbursed, shown in green

Rows are newest first. The first page of Lead Submitted starts with Finverge Labs, DMI1938WK2, 06 Jul 2025, Pending. Nine rows are shown at a time. The footer reads "Showing 1 to 9 of N".

### Search, filter, dates, download

The header search matches the lead name and the lead id. It waits a quarter of a second after typing before the table updates.

**Apply Filter** opens checkboxes for Pending, Active, Rejected, and Disbursed. Leave them all off to keep every status. The calendar sets a from and to date, inclusive. Clear, inside the filter panel, resets the status checkboxes and the dates. It does not clear the header search.

Download writes `leads.csv` for every lead that matches the stage, search, statuses, and dates. It is the full filtered set, not just the nine rows on the current page.

## Where the numbers come from

`scripts/seed.mjs` builds a fixed book: 18 applications and 250 leads. Run `npm run seed` to write it again. The applications include the named sample, Priya Sharma, LA-2024-0041.

A status edit on Applications is held in memory. The JSON file does not change. Leads are read-only on screen.

## Where to look in the code

```text
src/app/features/loan-tracker/   Applications list, filters, summary, drawer, credit gauge
src/app/features/kyb/            Verify KYB, file rules, document types
src/app/features/leads/          Pipeline cards, table, search, export
src/app/shared/                  Header, dialogs, empty state, currency and date formatting
src/styles/                      Shared colours, buttons, fields, page frame, skeletons
db/db.json                       The book the API serves
db/leads.csv                     The same leads, for Excel
```

Each screen is a lazy route. Opening Applications does not download the KYB screen or the dashboard. The loan drawer is loaded when you move onto the list, and shown when a card is opened.
