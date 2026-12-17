"""Import businesses for sale from the listings spreadsheet into the website.

    pip install openpyxl                 # once
    python3 scripts/import-listings.py listings.xlsx

Reads the "Listings" sheet of a file made from templates/listings-template.xlsx,
checks every row, and rewrites the listings block in src/data/listings.ts
(setting SAMPLE_DATA = false). Nothing is written if any row has a problem;
the problems are listed by row number instead. Then run `npm run build`.

Options: --sheet NAME (default "Listings"), --out PATH (default
src/data/listings.ts), --check (report only, write nothing).
"""
import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path

try:
    from openpyxl import load_workbook
except ImportError:
    sys.exit('This script needs openpyxl: run  pip install openpyxl  and try again.')

ROOT = Path(__file__).resolve().parent.parent
REAL_ESTATE = {'Leased', 'Owned (included)', 'Owned (optional)'}
STATUS = {'New', 'Available', 'Under offer'}
# spreadsheet heading (without " *") -> field in listings.ts
FIELDS = {
    'Listing ID': 'id', 'Business title': 'title', 'Industry': 'industry', 'City': 'city', 'State': 'state',
    'Asking price (₹ lakh)': 'askingPrice', 'Annual revenue (₹ lakh)': 'revenue',
    'Cash flow / EBITDA (₹ lakh)': 'cashFlow', 'Year established': 'established', 'Employees': 'employees',
    'Real estate': 'realEstate', 'Status': 'status', 'Date listed': 'listedOn', 'Card summary': 'summary',
    'Overview': 'overview', 'Highlights': 'highlights', 'Facilities': 'facilities',
    'Training & support': 'support', 'Financing': 'financing', 'Reason for selling': 'reasonForSelling',
}
REQUIRED = ['id', 'title', 'industry', 'city', 'state', 'askingPrice', 'revenue', 'cashFlow', 'established',
            'employees', 'realEstate', 'status', 'listedOn', 'summary', 'overview', 'highlights']
LAKH = 100_000


def slugify(text):
    text = text.lower().replace('&', ' and ')
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')


def text(v):
    return '' if v is None else str(v).replace('\r\n', '\n').strip()


def parse_row(raw, rownum, problems):
    rec = {}
    for field, value in raw.items():
        rec[field] = value
    out = {}
    for f in REQUIRED:
        if rec.get(f) in (None, ''):
            problems.append(f'row {rownum}: "{label(f)}" is empty')
    for f in ('id', 'title', 'industry', 'city', 'state', 'summary', 'facilities', 'support', 'financing', 'reasonForSelling'):
        out[f] = text(rec.get(f))
    for f in ('askingPrice', 'revenue', 'cashFlow'):
        try:
            out[f] = round(float(rec.get(f)) * LAKH)
            if out[f] < 0:
                raise ValueError
        except (TypeError, ValueError):
            if rec.get(f) not in (None, ''):
                problems.append(f'row {rownum}: "{label(f)}" must be a number in ₹ lakh (e.g. 850 for ₹8.5 Cr)')
            out[f] = 0
    for f in ('established', 'employees'):
        try:
            out[f] = int(float(rec.get(f)))
        except (TypeError, ValueError):
            if rec.get(f) not in (None, ''):
                problems.append(f'row {rownum}: "{label(f)}" must be a whole number')
            out[f] = 0
    out['realEstate'] = text(rec.get('realEstate'))
    if out['realEstate'] and out['realEstate'] not in REAL_ESTATE:
        problems.append(f'row {rownum}: Real estate must be one of {", ".join(sorted(REAL_ESTATE))}')
    out['status'] = text(rec.get('status'))
    if out['status'] and out['status'] not in STATUS:
        problems.append(f'row {rownum}: Status must be one of New, Available, Under offer')
    d = rec.get('listedOn')
    if isinstance(d, (dt.date, dt.datetime)):
        out['listedOn'] = d.strftime('%Y-%m-%d')
    else:
        m = re.fullmatch(r'\s*(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\s*', text(d))
        if m:
            out['listedOn'] = f'{m[3]}-{int(m[2]):02d}-{int(m[1]):02d}'
        else:
            out['listedOn'] = ''
            if d not in (None, ''):
                problems.append(f'row {rownum}: Date listed must be a date (DD-MM-YYYY)')
    out['overview'] = [p.strip() for p in re.split(r'\n\s*\n', text(rec.get('overview'))) if p.strip()]
    out['highlights'] = [h.strip(' •-\t') for h in text(rec.get('highlights')).split('\n') if h.strip(' •-\t')]
    for f in ('facilities', 'support', 'financing', 'reasonForSelling'):
        out[f] = out[f] or 'Details available on request.'
    out['slug'] = slugify(f"{out['title']} {out['city']}") if out['title'] else ''
    return out


def label(field):
    return next(k for k, v in FIELDS.items() if v == field)


def read(path, sheet):
    wb = load_workbook(path, data_only=True)
    if sheet not in wb.sheetnames:
        sys.exit(f'No sheet called "{sheet}" in {path} (found: {", ".join(wb.sheetnames)}).')
    ws = wb[sheet]
    headers = [text(c.value).rstrip(' *') for c in ws[1]]
    missing = [h for h in FIELDS if h not in headers]
    if missing:
        sys.exit('These columns are missing from the sheet: ' + ', '.join(missing))
    col = {FIELDS[h]: i for i, h in enumerate(headers) if h in FIELDS}
    rows = []
    for rownum, row in enumerate(ws.iter_rows(min_row=3, values_only=True), start=3):
        if not any(v not in (None, '') for v in row):
            continue
        rows.append((rownum, {f: row[i] if i < len(row) else None for f, i in col.items()}))
    return rows


def to_ts(listings):
    order = ['id', 'slug', 'title', 'industry', 'city', 'state', 'askingPrice', 'revenue', 'cashFlow', 'established',
             'employees', 'realEstate', 'status', 'listedOn', 'summary', 'overview', 'highlights', 'facilities',
             'support', 'financing', 'reasonForSelling']
    parts = []
    for l in listings:
        body = ',\n'.join(f'    {k}: {json.dumps(l[k], ensure_ascii=False)}' for k in order)
        parts.append('  {\n' + body + ',\n  }')
    return 'export const LISTINGS: Listing[] = [\n' + ',\n'.join(parts) + ',\n];'


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('xlsx')
    ap.add_argument('--sheet', default='Listings')
    ap.add_argument('--out', default=str(ROOT / 'src/data/listings.ts'))
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()

    problems, listings = [], []
    for rownum, raw in read(a.xlsx, a.sheet):
        listings.append(parse_row(raw, rownum, problems))
    if not listings:
        sys.exit('The sheet has no listings yet.')
    for key, what in (('id', 'Listing ID'), ('slug', 'Business title + City')):
        seen = {}
        for l in listings:
            if l[key] and l[key] in seen:
                problems.append(f'"{l[key]}" appears twice ({what} must be unique)')
            seen[l[key]] = True
    if problems:
        print(f'Found {len(problems)} problem(s); nothing was changed:')
        print('\n'.join('  - ' + p for p in problems))
        sys.exit(1)
    print(f'{len(listings)} listing(s) OK.')
    if a.check:
        return

    out = Path(a.out)
    src = out.read_text(encoding='utf-8')
    start = src.index('export const LISTINGS: Listing[] = [')
    end = src.index('];\n// END LISTINGS') + 2
    src = src[:start] + to_ts(listings) + src[end:]
    src = re.sub(r'export const SAMPLE_DATA = (true|false);', 'export const SAMPLE_DATA = false;', src, count=1)
    out.write_text(src, encoding='utf-8')
    print(f'Updated {out}. Now run: npm run build')


if __name__ == '__main__':
    main()
