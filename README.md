# MPR 2.0: Monthly Progress Reporting

**KVK Krishnagiri, Tamil Nadu**

A mobile-friendly web app for KVK staff to submit their monthly progress report (21st to 20th reporting window) and for administrators to monitor the consolidated report. Data is stored in Google Sheets.

**Live app:** https://kvk-kgi-git.github.io/MPR-2.0/

---

## Features

### For staff (reporting)
- Sign in with the registered mail ID (optional mail OTP can be switched on)
- Step-by-step wizard, with tabs that depend on the staff designation:
  - **Default:** OFTs, FLDs, Trainings, Extn. Act., Products
  - **Soil Science:** adds Soil Samples
  - **Agricultural Extension:** Publications, Activities, Trainings, Extn. Act., Products
  - **Farm Manager:** Farm Visits, Products
- Own calendar date picker with a fixed `dd-mmm-yy` format and range support
- Automatic text formatting (title case, `Place, BLOCK`, sentence case)
- Inline field errors, duplicate detection, and beneficiary total checks
- **Autosave:** progress is saved on the device immediately and to a hidden `_Drafts` sheet a couple of seconds after the last change
- Review page before submission; a report cannot be edited after it is submitted

### For administrators (admin panel)
- Consolidated dashboard: submission status, completed OFTs and FLDs, trainings, extension activities, seeds, seedlings, livestock, other products, soil samples, farm visits
- Tap any row to see the individual entries behind it
- Controls: switch reporting **ACTIVE / INACTIVE**, change the reporting month, **reopen** a submitted report
- Admins who are also reporting staff can switch between **Reporting** and **Admin Panel**

---

## How it works

```
 Browser (GitHub Pages)                    Google Apps Script               Google Sheets
 ┌─────────────────────┐   fetch (POST)   ┌──────────────────┐   read/write  ┌─────────────┐
 │  index.html         │ ───────────────► │  Code.gs (API)   │ ────────────► │ Data sheets │
 │  front-end only     │ ◄─────────────── │  doPost() router │ ◄──────────── │ DASHBOARD   │
 └─────────────────────┘      JSON        └──────────────────┘               │ !variables  │
                                                                              └─────────────┘
```

- **Front-end:** a single `index.html` (HTML, CSS, JavaScript, no framework), hosted on GitHub Pages.
- **Back-end:** a Google Apps Script web app (`Code.gs`) that exposes the functions through `doPost`.
- **Database:** a Google Spreadsheet.

---

## Repository contents

| File | Purpose |
|---|---|
| `index.html` | The complete front-end (published through GitHub Pages) |
| `README.md` | This file |

> `Code.gs` is **not** stored in this public repository. It contains the spreadsheet ID and admin mail IDs, so it stays inside the Apps Script project (or in a separate private repository).

---

## Spreadsheet structure

The spreadsheet should contain these sheets:

| Sheet | Use |
|---|---|
| `DASHBOARD` | Staff list and status. `E1` = reporting month, `F1` = `ACTIVE` / `INACTIVE`. Column E holds each staff row's `Submitted` status |
| `!variables` | Staff list (columns A to D: name, designation, ..., mail ID), dropdown lists, product lists, and the month list |
| `OFTs`, `FLDs` | Project list per designation and year |
| `Trainings`, `Extn.Act.` | Training and extension activity entries |
| `Products` | Seeds, seedlings, livestock, and other products |
| `Extn` | Publications and activities |
| `Consolidated` | Soil samples, farm visits, and summary blocks shown in the admin panel |
| `_Drafts` | Hidden sheet created automatically for autosaved drafts |

---

## Setup

### 1. Back-end (Google Apps Script)
1. Open the spreadsheet and go to **Extensions → Apps Script**.
2. Paste the project's `Code.gs` and set `SS_ID` to your spreadsheet ID.
3. Set `ADMIN_EMAILS` to the administrators' mail IDs.
4. Make sure `Code.gs` contains the `ROUTES` list, `doGet`, and `doPost` (the API section at the end of the file).
5. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Copy the **Web app URL** (it ends with `/exec`).

> After every change to `Code.gs`, deploy a **new version** (**Deploy → Manage deployments → ✏️ Edit → New version**). The URL stays the same.

### 2. Front-end (GitHub Pages)
1. In `index.html`, set the URL from step 1.6:
   ```js
   const API_URL = 'https://script.google.com/macros/s/XXXXXXXX/exec';
   ```
2. Upload `index.html` to this repository.
3. Go to **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**, then **Save**.
4. The site goes live at `https://<username>.github.io/<repository>/`.

### 3. Custom domain (optional)
Add a `CNAME` DNS record pointing to `<username>.github.io`, then enter the domain under **Settings → Pages → Custom domain** and tick **Enforce HTTPS**.

---

## Configuration (in `Code.gs`)

| Setting | Description |
|---|---|
| `SS_ID` | Spreadsheet ID |
| `ADMIN_EMAILS` | Mail IDs allowed to open the admin panel |
| `OTP_REQUIRED` | `false` = a valid mail ID is enough to sign in. `true` = a 6-digit code is mailed |
| `TABS` / `TABS_DEFAULT` | Tabs shown for each designation |
| `LOGOS` | Logo image addresses shown on the sign-in page |

---

## Daily use

1. **Admin:** choose the reporting month on the admin panel (**Controls**) and set reporting to **ACTIVE**.
2. **Staff:** open the app, sign in with the registered mail ID, fill the tabs, review, and submit.
3. **Admin:** follow the progress on the **Consolidated** tab. Use **Reopen** if someone needs to correct a submitted report.

---

## Security notes

- The `API_URL` in `index.html` is visible to anyone who opens the page. Access is controlled by the staff list in `!variables` and `ADMIN_EMAILS`, not by hiding the URL.
- Do not commit spreadsheet IDs, mail lists, or other private data to a public repository.
- Sessions are kept in the Apps Script cache and expire after 6 hours.

---

## Troubleshooting

| Problem | Likely cause |
|---|---|
| "Could not reach the server" | Deployment access is not **Anyone**, no new version was deployed after editing `Code.gs`, or `API_URL` is wrong. Open the `/exec` URL in a browser: it should show `MPR 2.0 API is running` |
| "Contact the developer" | The mail ID is not listed in `!variables` (and is not an admin) |
| "Reporting is INACTIVE" | Set `DASHBOARD!F1` to `ACTIVE`, or use the admin panel |
| "Select the month in DASHBOARD!E1" | The reporting month is not set |
| Logos do not appear | Check the `LOGOS` addresses, or host the images in this repository |

---

## Credits

**Developed by DiNeShKuMaR**
for KVK Krishnagiri, Tamil Nadu.
