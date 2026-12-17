# Managing businesses for sale (admin guide)

The website's **Buy a Business** page shows the listings from your Google
Sheet: the same spreadsheet that receives the website forms. There is
nothing to upload: change the sheet and the website follows within about
two minutes.

---

## One-time setup (about 5 minutes)

Do this signed in to the Google account that owns the spreadsheet.

1. Open the spreadsheet → **Extensions → Apps Script**.
2. Replace the code with the latest `google-apps-script/Code.gs` → **Save**.
3. **Deploy → Manage deployments → ✏️ → Version: New version → Deploy.**
   Google asks for new permissions (Google Drive, for the photos): allow them.
   The web address does not change.
4. Go back to the spreadsheet and **reload the page**. A new menu
   **TBA Listings** appears at the top.
5. **TBA Listings → Set up listings (first time).** This creates:
   - a **Listings** tab with the right columns and dropdowns, and
   - a Google Drive folder called **TBA Listing Photos**.

---

## Add a listing

Add a row on the **Listings** tab. Columns marked * are required.

| Column | How to fill it |
|---|---|
| Listing ID | Unique, e.g. `TBA-IN-1001`. Never reuse an ID. |
| Business title | Describe the business; **never** its real name. |
| Industry | Pick from the list (you can type a new one). |
| City, State | Where it is; no street address. |
| Asking price / Revenue / Cash flow | **In ₹ lakh**: ₹8.5 Cr → `850`, ₹48 L → `48`. |
| Year established, Employees | Numbers. |
| Real estate | Leased / Owned (included) / Owned (optional). |
| Status | **New** (gold "New listing" badge), **Available**, **Under offer** (badge), **Sold** or **Draft** (hidden). |
| Date listed | The date it goes on the market. |
| Card summary | One or two lines shown on the listing card. |
| Overview | Two or three short paragraphs. Press **Ctrl+Enter** (Mac: **Cmd+Enter**) twice inside the cell between paragraphs. |
| Highlights | Three to five points, one per line (Ctrl+Enter between them). |
| Facilities, Training & support, Financing, Reason for selling | Optional; shown in "Business details". |
| Photo link | Usually leave empty (see Photos). |

Then **TBA Listings → Check listings** to confirm it is live, or to see what
needs fixing. A row with a mistake (an empty required column, text in a money
column, a repeated ID) is **left off the website** until it is fixed, and
"Check listings" tells you which row and why.

## Hide or remove a listing

- **Sold** or **Draft** in the Status column hides it (keeps the row for your records).
- **Delete the row** to remove it completely.

Its address then shows "This business is no longer listed" with a link to
the other businesses.

## Photos

Put photos in the Drive folder **TBA Listing Photos**, named after the listing ID:

- `TBA-IN-1001.jpg` → main photo of TBA-IN-1001
- `TBA-IN-1001-2.jpg`, `TBA-IN-1001-3.jpg` … → more photos (a gallery)

JPG, PNG or WebP. Landscape photos look best (about 1600 × 900 pixels).
To use one photo stored elsewhere in Drive, paste its share link in **Photo
link** instead; it becomes the main photo.

**Photos are public on the website**, so the script makes them viewable by
anyone with the link. Because listings are confidential, avoid photos that
show the business name, signboards, logos or a recognisable street.
Listings without photos show an illustration for their industry.

## See changes straight away

The website refreshes from the sheet about every two minutes. Edits typed
on the Listings tab refresh it immediately. After adding or replacing photos,
use **TBA Listings → Publish changes now**.
