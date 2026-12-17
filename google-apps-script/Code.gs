/**
 * TBA India — contact form handler
 *
 *  ⚠  YOU DO NOT NEED TO EDIT ANYTHING IN THIS FILE.
 *     Just paste it in and deploy. The "Enquiries" tab and its column
 *     headings are created for you automatically the first time an
 *     enquiry arrives.
 *
 *  WHAT IT DOES on each form submission:
 *    1. Adds a row to the "Enquiries" sheet.
 *    2. Emails your team (NOTIFY_EMAIL) the new enquiry.
 *    3. Sends the person who submitted an automatic confirmation reply
 *       with the next steps (the "auto-response").
 *
 *  SENDING: emails go out FROM indiaops@tbaindia.in through Microsoft 365
 *  once the Microsoft login details are saved in Script Properties (see
 *  MICROSOFT-365-EMAIL.md next to this file). Until then they are sent by
 *  Google from the account that owns this script, so nothing is lost.
 *
 *  SETUP
 *  1. Create a Google Sheet (any name you like).
 *  2. In that Sheet, open the menu:  Extensions  >  Apps Script
 *  3. Delete the sample code, paste this whole file, press Save.
 *  4. Click  Deploy  >  New deployment
 *        Select type:      Web app
 *        Execute as:       Me
 *        Who has access:   Anyone
 *     Click Deploy, then Authorise access.
 *     (Google shows an "unverified app" warning because it is your own
 *      private script — click Advanced, then "Go to ... (unsafe)".)
 *  5. Copy the Web app URL ending in /exec and send it over.
 *
 *  Already deployed an earlier version? Paste this over the old code, then
 *  Deploy > Manage deployments > edit > Version: New version > Deploy.
 *  The /exec URL stays the same.
 */

const SHEET_NAME   = 'Enquiries';
const NOTIFY_EMAIL = 'indiaops@tbaindia.in';   // your team inbox
const BRAND_NAME   = 'TBA India';
const PHONE        = '+91 95860-09183';
const SHARED_TOKEN = '';   // optional extra check; leave empty

const HEADERS = ['Timestamp', 'First Name', 'Last Name', 'Email',
                 'Phone', 'Interest', 'Message', 'Page'];

/** Finds the Enquiries tab, creating it (with headings) if needed. */
function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return json({ ok: false, error: 'no payload' });
    }
    const d = JSON.parse(e.postData.contents);

    if (SHARED_TOKEN && d.token !== SHARED_TOKEN) {
      return json({ ok: false, error: 'unauthorized' });
    }
    if (d['bot-field']) return json({ ok: true });   // honeypot: drop bots

    // The hidden training registration page has its own sheet + emails.
    if (d.form === 'training-registration') return handleTrainingRegistration_(d);
    // Sell a Business valuation requests and listing enquiries: own tabs + detailed emails.
    if (WEBSITE_FORMS[d.form]) return handleWebsiteForm_(d, WEBSITE_FORMS[d.form]);

    getSheet().appendRow([
      new Date(),
      d.first_name || '', d.last_name || '', d.email || '',
      d.phone || '', d.interest || '', d.message || '', d.page || ''
    ]);

    const fullName = ((d.first_name || '') + ' ' + (d.last_name || '')).trim();

    // 1) Notify the team
    sendMail_({
      to: NOTIFY_EMAIL,
      replyTo: d.email || NOTIFY_EMAIL,
      subject: 'New website enquiry - ' + BRAND_NAME + (fullName ? ' (' + fullName + ')' : ''),
      name: BRAND_NAME + ' Website',
      body: [
        'A new enquiry has come in from the ' + BRAND_NAME + ' website.', '',
        'Name:     ' + (fullName    || '-'),
        'Email:    ' + (d.email     || '-'),
        'Phone:    ' + (d.phone     || '-'),
        'Interest: ' + (d.interest  || '-'), '',
        'Message:', (d.message || '-'), '',
        '---', 'It has also been added to the Enquiries sheet.'
      ].join('\n')
    });

    // 2) Auto-response to the person who submitted
    if (isEmail_(d.email)) {
      sendAutoReply_(d, (d.first_name || '').trim());
    }

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

/** Confirmation email to the enquirer, explaining the next steps. */
function sendAutoReply_(d, firstName) {
  const hi = firstName ? ('Dear ' + firstName + ',') : 'Hello,';
  const interestLine = d.interest ? ('Regarding: ' + d.interest) : '';

  const plain = [
    hi, '',
    'Thank you for contacting ' + BRAND_NAME + '. We have received your enquiry and a member of our advisory team will be in touch shortly.',
    interestLine, interestLine ? '' : null,
    'What happens next:',
    '1. Our advisory team reviews your enquiry.',
    '2. A ' + BRAND_NAME + ' advisor reaches out within 24 hours (business days) to introduce themselves.',
    '3. We hold a confidential, no-obligation first conversation to understand your goals.',
    '4. Together we decide the right next step - whether selling, buying, mergers & acquisitions, or general advisory.',
    '',
    'Everything you share with us is treated as strictly confidential.',
    '',
    'If your matter is urgent, you can also reach us directly:',
    'Email: ' + NOTIFY_EMAIL,
    'Phone: ' + PHONE,
    '',
    'Warm regards,',
    'The ' + BRAND_NAME + ' Team',
    'Binori B-301, Ambli BRTS Road, Ahmedabad, Gujarat 380058'
  ].filter(function (l) { return l !== null; }).join('\n');

  const esc = function (s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  const html =
  '<div style="margin:0;padding:24px;background:#f1f4f1;font-family:Arial,Helvetica,sans-serif;color:#14211b;">' +
    '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8e2;">' +
      '<div style="background:#013f22;height:6px;"></div>' +
      '<div style="padding:28px 30px 8px;">' +
        '<p style="margin:0 0 4px;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#a5843f;">' + esc(BRAND_NAME) + '</p>' +
        '<h1 style="margin:0 0 14px;font-size:22px;line-height:1.3;color:#013f22;">Thank you for your enquiry</h1>' +
        '<p style="margin:0 0 14px;font-size:15px;line-height:1.6;">' + esc(hi) + '</p>' +
        '<p style="margin:0 0 16px;font-size:15px;line-height:1.6;">Thank you for contacting ' + esc(BRAND_NAME) + '. We have received your enquiry and a member of our advisory team will be in touch shortly.' +
          (d.interest ? ' <strong>Regarding:</strong> ' + esc(d.interest) + '.' : '') + '</p>' +
        '<div style="background:#f2f8f2;border:1px solid #d7e4d7;border-radius:10px;padding:16px 18px;margin:0 0 18px;">' +
          '<p style="margin:0 0 10px;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:.5px;color:#013f22;">What happens next</p>' +
          '<ol style="margin:0;padding-left:20px;font-size:14px;line-height:1.7;color:#30443a;">' +
            '<li>Our advisory team reviews your enquiry.</li>' +
            '<li>A ' + esc(BRAND_NAME) + ' advisor reaches out within <strong>24 hours</strong> (business days) to introduce themselves.</li>' +
            '<li>We hold a <strong>confidential, no-obligation</strong> first conversation to understand your goals.</li>' +
            '<li>Together we decide the right next step &mdash; selling, buying, mergers &amp; acquisitions, or general advisory.</li>' +
          '</ol>' +
        '</div>' +
        '<p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#5c6862;">Everything you share with us is treated as strictly confidential.</p>' +
        '<p style="margin:0 0 4px;font-size:14px;line-height:1.6;">If your matter is urgent, reach us directly:</p>' +
        '<p style="margin:0 0 18px;font-size:14px;line-height:1.7;">' +
          'Email: <a href="mailto:' + esc(NOTIFY_EMAIL) + '" style="color:#00502c;">' + esc(NOTIFY_EMAIL) + '</a><br>' +
          'Phone: <a href="tel:+919586009183" style="color:#00502c;">' + esc(PHONE) + '</a>' +
        '</p>' +
      '</div>' +
      '<div style="padding:16px 30px;border-top:1px solid #e2e8e2;background:#fbfbf7;">' +
        '<p style="margin:0;font-size:13px;line-height:1.6;color:#30443a;">Warm regards,<br><strong>The ' + esc(BRAND_NAME) + ' Team</strong></p>' +
        '<p style="margin:8px 0 0;font-size:12px;line-height:1.5;color:#8a948e;">Binori B-301, Ambli BRTS Road, Ahmedabad, Gujarat 380058</p>' +
      '</div>' +
    '</div>' +
    '<p style="max-width:560px;margin:14px auto 0;font-size:11px;line-height:1.5;color:#9aa49d;text-align:center;">This is an automated confirmation of the enquiry you submitted on our website. If you did not submit this, please ignore this email.</p>' +
  '</div>';

  sendMail_({
    to: d.email,
    replyTo: NOTIFY_EMAIL,
    subject: 'We’ve received your enquiry — ' + BRAND_NAME,
    name: BRAND_NAME,
    body: plain,
    htmlBody: html
  });
}

/* ---------- TBA training class registrations (hidden page) ---------- */
/*  Posted by dashboard-access-request.html, which is not linked anywhere
    on the site; it is shared by direct link only.                          */
const TRAINING_SHEET_NAME = 'Training Class Registrations';
const TRAINING_HEADERS = ['Timestamp', 'Franchisee First Name', 'Franchisee Last Name',
                          'TBA Office', 'Agent First Name', 'Agent Last Name',
                          'Agent Email', 'Agent Phone', 'Training Month', 'Status',
                          'Paid Training ($595)'];   // added last, so older rows stay aligned

function handleTrainingRegistration_(d) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(TRAINING_SHEET_NAME) || ss.insertSheet(TRAINING_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(TRAINING_HEADERS);
    sheet.setFrozenRows(1);
  } else if (sheet.getLastColumn() < TRAINING_HEADERS.length) {
    // a tab created by the earlier version: add the new column heading(s)
    sheet.getRange(1, 1, 1, TRAINING_HEADERS.length).setValues([TRAINING_HEADERS]);
  }
  sheet.getRange(1, 1, 1, TRAINING_HEADERS.length).setFontWeight('bold');

  const paid = d.attend_paid_training === 'Yes' ? 'Yes' : 'No';
  sheet.appendRow([
    new Date(),
    d.franchisee_first_name || '', d.franchisee_last_name || '', d.office_name || '',
    d.first_name || '', d.last_name || '', d.email || '', d.phone || '',
    d.training_month || '', 'Received', paid
  ]);

  const agent = ((d.first_name || '') + ' ' + (d.last_name || '')).trim();
  const franchisee = ((d.franchisee_first_name || '') + ' ' + (d.franchisee_last_name || '')).trim();
  const month = d.training_month || 'TBD';

  // 1) Notify the team
  sendRegistrationNotice_(d, { agent: agent, franchisee: franchisee, month: month, paid: paid });

  // 2) Confirm to the agent
  if (isEmail_(d.email)) {
    sendMail_({
      to: d.email,
      replyTo: NOTIFY_EMAIL,
      subject: 'Your TBA training class registration — ' + BRAND_NAME,
      name: BRAND_NAME,
      body: [
        (d.first_name ? 'Dear ' + d.first_name + ',' : 'Hello,'), '',
        'You have been registered for a TBA training class' +
          (d.office_name ? ' by ' + d.office_name : '') + '.', '',
        'Month: ' + month,
        'Paid TBA training ($595): ' + (paid === 'Yes' ? 'Yes, you chose to attend' : 'Not selected'), '',
        month === 'TBD'
          ? 'Our team will be in touch to schedule your training class.'
          : 'Our team will email you the class dates and details closer to the time.',
        '',
        'If you have any questions, reply to this email or write to ' + NOTIFY_EMAIL + '.', '',
        'Warm regards,', 'The ' + BRAND_NAME + ' Team'
      ].join('\n')
    });
  }

  return json({ ok: true });
}

/** Team notification for a new business partner registration (HTML + plain text). */
function sendRegistrationNotice_(d, v) {
  const esc = function (x) {
    return String(x == null || x === '' ? '-' : x)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };
  const when = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a') + ' IST';
  const sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
  const paidYes = v.paid === 'Yes';
  const monthText = d.training_month ? d.training_month : 'Not decided yet';

  const row = function (label, value) {
    return '<tr><td style="padding:7px 0;width:150px;color:#5a6a61;font-size:13px;vertical-align:top">' + label +
           '</td><td style="padding:7px 0;font-size:14px;font-weight:bold;color:#0f1d16">' + value + '</td></tr>';
  };
  const section = function (title, rows) {
    return '<p style="margin:22px 0 6px;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#8a6d2f">' +
           title + '</p><table style="border-collapse:collapse;width:100%;border-top:1px solid #e3e9e4">' + rows + '</table>';
  };
  const badge = paidYes
    ? '<span style="display:inline-block;background:#e6f0e9;color:#00502c;border-radius:999px;padding:3px 10px;font-size:13px">Yes, wants to attend ($595)</span>'
    : '<span style="display:inline-block;background:#f3f3ef;color:#5a6a61;border-radius:999px;padding:3px 10px;font-size:13px">No, not opted in</span>';

  const html =
    '<div style="margin:0;padding:24px;background:#f1f4f1;font-family:Arial,Helvetica,sans-serif;color:#0f1d16">' +
      '<div style="max-width:580px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e3e9e4">' +
        '<div style="background:#013f22;padding:22px 28px">' +
          '<p style="margin:0 0 4px;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#c9a961">' + esc(BRAND_NAME) + ' website</p>' +
          '<h1 style="margin:0;font-size:21px;line-height:1.3;color:#ffffff">New Business Partner Registration</h1>' +
          '<p style="margin:6px 0 0;font-size:13px;color:#cfe0d5">' + esc(v.agent) + ' &middot; ' + esc(d.office_name) + '</p>' +
        '</div>' +
        '<div style="padding:6px 28px 26px">' +
          section('Franchisee',
            row('Name', esc(v.franchisee)) +
            row('TBA office', esc(d.office_name))) +
          section('Agent',
            row('Name', esc(v.agent)) +
            row('Personal email', '<a href="mailto:' + esc(d.email) + '" style="color:#00502c">' + esc(d.email) + '</a>') +
            row('Personal phone', '<a href="tel:' + esc(String(d.phone || '').replace(/\s+/g, '')) + '" style="color:#00502c">' + esc(d.phone) + '</a>')) +
          section('Training',
            row('Month', esc(monthText)) +
            row('Paid training ($595)', badge)) +
          '<p style="margin:26px 0 0"><a href="' + sheetUrl + '" style="display:inline-block;background:#00502c;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:11px 20px;border-radius:999px">Open the registrations sheet</a></p>' +
          '<p style="margin:16px 0 0;font-size:12px;color:#8a948e">Submitted ' + esc(when) + '. Reply to this email to contact the agent directly.</p>' +
        '</div>' +
      '</div>' +
    '</div>';

  const plain = [
    'New Business Partner Registration', '',
    'FRANCHISEE',
    'Name:           ' + (v.franchisee || '-'),
    'TBA office:     ' + (d.office_name || '-'), '',
    'AGENT',
    'Name:           ' + (v.agent || '-'),
    'Personal email: ' + (d.email || '-'),
    'Personal phone: ' + (d.phone || '-'), '',
    'TRAINING',
    'Month:          ' + monthText,
    'Paid training:  ' + (paidYes ? 'Yes, wants to attend ($595)' : 'No, not opted in'), '',
    'Submitted ' + when,
    'Registrations sheet: ' + sheetUrl
  ].join('\n');

  sendMail_({
    to: NOTIFY_EMAIL,
    replyTo: d.email || NOTIFY_EMAIL,
    subject: 'New Business Partner Registration: ' + (v.agent || 'new agent') +
             (d.office_name ? ' (' + d.office_name + ')' : '') +
             (paidYes ? ' - Paid training: Yes' : ''),
    name: BRAND_NAME + ' Website',
    body: plain,
    htmlBody: html
  });
}

/* ---------- Seller valuation requests and listing enquiries ---------- */
/*  Each form is saved to its own tab and sent to NOTIFY_EMAIL as a
    formatted email listing every answer; the person who filled it in
    gets a confirmation. Fields: [heading, field in the form].            */
const WEBSITE_FORMS = {
  'sell-valuation': {
    sheet: 'Sell a Business',
    title: 'New seller valuation request',
    subject: function (d) {
      return 'New seller valuation request: ' + fullName_(d) + ' (' + [d.city, d.state].filter(String).join(', ') + ')';
    },
    sections: [
      ['Seller', [['Name', function (d) { return fullName_(d); }], ['Email', 'email'], ['Phone', 'phone']]],
      ['Business', [['Industry', 'industry'], ['Annual revenue', 'revenue'], ['Years in business', 'years'], ['When to sell', 'timing']]],
      ['Business location', [['State', 'state'], ['City', 'city'], ['ZIP', 'zip']]],
      ['Message', [['Message', 'message_text'], ['Agreed to Privacy Terms', 'privacy_consent']]],
    ],
    confirm: {
      subject: 'We’ve received your valuation request — ' + BRAND_NAME,
      lines: [
        'Thank you for asking TBA India for a business valuation. An advisor will call you within one business day to arrange a confidential conversation.',
        'There is no obligation to sell, and everything you share with us is kept strictly confidential.',
      ],
    },
  },
  'listing-enquiry': {
    sheet: 'Buy a Business',
    title: 'New listing enquiry',
    subject: function (d) {
      return 'New listing enquiry: ' + (d.listing_id || 'listing') + (d.listing_title ? ', ' + d.listing_title : '') + ' — ' + fullName_(d);
    },
    sections: [
      ['Listing', [['Listing ID', 'listing_id'], ['Business', 'listing_title'], ['Page', 'page']]],
      ['Buyer', [['Name', function (d) { return fullName_(d); }], ['Email', 'email'], ['Phone', 'phone']]],
      ['Message', [['Message', 'message'], ['Willing to sign an NDA', 'nda']]],
    ],
    confirm: {
      subject: function (d) { return 'Your enquiry about listing ' + (d.listing_id || '') + ' — ' + BRAND_NAME; },
      lines: [
        'Thank you for your interest in this business. A TBA India advisor will contact you within one business day with the next steps, including the non-disclosure agreement (NDA) for confidential details.',
      ],
    },
  },
};

function fullName_(d) {
  return ((d.first_name || '') + ' ' + (d.last_name || '')).trim() || 'Website visitor';
}

function handleWebsiteForm_(d, cfg) {
  const value = function (f) { return typeof f === 'function' ? f(d) : (d[f] == null ? '' : String(d[f]).trim()); };
  const rows = [];
  cfg.sections.forEach(function (sec) { sec[1].forEach(function (pair) { rows.push(pair); }); });

  // 1) Save to its own tab
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(cfg.sheet) || ss.insertSheet(cfg.sheet);
  const headers = ['Timestamp'].concat(rows.map(function (r) { return r[0]; })).concat(['Status']);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([new Date()].concat(rows.map(function (r) { return value(r[1]); })).concat(['New']));

  // 2) Formatted details to the team
  const esc = function (x) { return String(x === '' ? '-' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'); };
  const when = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a') + ' IST';
  const sheetUrl = ss.getUrl();
  let html =
    '<div style="margin:0;padding:24px;background:#f1f4f1;font-family:Arial,Helvetica,sans-serif;color:#0f1d16">' +
    '<div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e3e9e4">' +
    '<div style="background:#013f22;padding:22px 28px">' +
    '<p style="margin:0 0 4px;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#c9a961">' + esc(BRAND_NAME) + ' website</p>' +
    '<h1 style="margin:0;font-size:21px;line-height:1.3;color:#ffffff">' + esc(cfg.title) + '</h1></div>' +
    '<div style="padding:6px 28px 26px">';
  const plain = [cfg.title, ''];
  cfg.sections.forEach(function (sec) {
    html += '<p style="margin:22px 0 6px;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#8a6d2f">' + esc(sec[0]) +
            '</p><table style="border-collapse:collapse;width:100%;border-top:1px solid #e3e9e4">';
    plain.push(sec[0].toUpperCase());
    sec[1].forEach(function (pair) {
      const v = value(pair[1]);
      let cell = esc(v);
      if (pair[1] === 'email' && v) cell = '<a href="mailto:' + esc(v) + '" style="color:#00502c">' + esc(v) + '</a>';
      if (pair[1] === 'phone' && v) cell = '<a href="tel:' + esc(v.replace(/\s+/g, '')) + '" style="color:#00502c">' + esc(v) + '</a>';
      html += '<tr><td style="padding:7px 12px 7px 0;width:170px;color:#5a6a61;font-size:13px;vertical-align:top">' + esc(pair[0]) +
              '</td><td style="padding:7px 0;font-size:14px;font-weight:bold;color:#0f1d16">' + cell + '</td></tr>';
      plain.push(pair[0] + ': ' + (v || '-'));
    });
    html += '</table>';
    plain.push('');
  });
  html += '<p style="margin:26px 0 0"><a href="' + sheetUrl + '" style="display:inline-block;background:#00502c;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:11px 20px;border-radius:999px">Open the "' + esc(cfg.sheet) + '" sheet</a></p>' +
          '<p style="margin:16px 0 0;font-size:12px;color:#8a948e">Submitted ' + esc(when) + '. Reply to this email to contact ' + esc(fullName_(d)) + ' directly.</p>' +
          '</div></div></div>';
  plain.push('Submitted ' + when, 'Sheet: ' + sheetUrl);

  sendMail_({
    to: NOTIFY_EMAIL,
    replyTo: isEmail_(d.email) ? d.email : NOTIFY_EMAIL,
    subject: cfg.subject(d),
    name: BRAND_NAME + ' Website',
    body: plain.join('\n'),
    htmlBody: html
  });

  // 3) Confirmation to the person who filled in the form
  if (isEmail_(d.email)) {
    const subject = typeof cfg.confirm.subject === 'function' ? cfg.confirm.subject(d) : cfg.confirm.subject;
    sendMail_({
      to: d.email,
      replyTo: NOTIFY_EMAIL,
      subject: subject,
      name: BRAND_NAME,
      body: [(d.first_name ? 'Dear ' + d.first_name + ',' : 'Hello,'), ''].concat(cfg.confirm.lines.map(function (l) { return l + '\n'; }))
        .concat(['If your matter is urgent, call us on ' + PHONE + ' or write to ' + NOTIFY_EMAIL + '.', '', 'Warm regards,', 'The ' + BRAND_NAME + ' Team']).join('\n')
    });
  }
  return json({ ok: true });
}

/* ---------- Sending email through Microsoft 365 ---------- */
/*  Every email above goes through sendMail_(). When the Microsoft 365 login
    details are saved in Script Properties, it sends through Microsoft Graph
    (Microsoft's email API, the replacement for password-based SMTP) so mail
    really comes FROM the Microsoft 365 mailbox and lands in its Sent folder.
    Until then, or if Microsoft refuses a send, it falls back to Google's
    MailApp so no email is ever lost.

    Script Properties (Project Settings > Script Properties). These are
    secrets: keep them there, never in this file.
      MS_TENANT_ID      Directory (tenant) ID of your Microsoft 365
      MS_CLIENT_ID      Application (client) ID of the app registration
      MS_CLIENT_SECRET  Client secret VALUE of that app registration
      MS_SENDER         Mailbox to send from (optional; default NOTIFY_EMAIL)

    After saving them, run testMicrosoftMail() once from the toolbar.      */

function msConfig_() {
  const props = PropertiesService.getScriptProperties();
  const cfg = {
    tenant: props.getProperty('MS_TENANT_ID'),
    client: props.getProperty('MS_CLIENT_ID'),
    secret: props.getProperty('MS_CLIENT_SECRET'),
    sender: props.getProperty('MS_SENDER') || NOTIFY_EMAIL
  };
  return (cfg.tenant && cfg.client && cfg.secret) ? cfg : null;
}

/** App-only access token for Microsoft Graph, cached for 50 minutes. */
function msToken_(cfg) {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('ms_graph_token');
  if (cached) return cached;
  const res = UrlFetchApp.fetch(
    'https://login.microsoftonline.com/' + encodeURIComponent(cfg.tenant) + '/oauth2/v2.0/token', {
      method: 'post',
      payload: {
        client_id: cfg.client,
        client_secret: cfg.secret,
        scope: 'https://graph.microsoft.com/.default',
        grant_type: 'client_credentials'
      },
      muteHttpExceptions: true
    });
  if (res.getResponseCode() !== 200) {
    throw new Error('Microsoft sign-in failed (' + res.getResponseCode() + '): ' + res.getContentText());
  }
  const token = JSON.parse(res.getContentText()).access_token;
  cache.put('ms_graph_token', token, 50 * 60);
  return token;
}

/** Send through Microsoft 365 when configured, otherwise through Google. */
function sendMail_(o) {
  const cfg = msConfig_();
  if (cfg) {
    try {
      const recipients = String(o.to).split(',').map(function (a) {
        return { emailAddress: { address: a.trim() } };
      });
      const message = {
        subject: o.subject,
        body: o.htmlBody ? { contentType: 'HTML', content: o.htmlBody }
                         : { contentType: 'Text', content: o.body || '' },
        toRecipients: recipients
      };
      if (o.replyTo) message.replyTo = [{ emailAddress: { address: o.replyTo } }];
      const res = UrlFetchApp.fetch(
        'https://graph.microsoft.com/v1.0/users/' + encodeURIComponent(cfg.sender) + '/sendMail', {
          method: 'post',
          contentType: 'application/json',
          headers: { Authorization: 'Bearer ' + msToken_(cfg) },
          payload: JSON.stringify({ message: message, saveToSentItems: true }),
          muteHttpExceptions: true
        });
      if (res.getResponseCode() === 202) return 'microsoft';
      throw new Error('Graph sendMail ' + res.getResponseCode() + ': ' + res.getContentText());
    } catch (err) {
      console.error('Microsoft 365 send failed, using Google instead: ' + err);
    }
  }
  MailApp.sendEmail(o);
  return 'google';
}

/** Run once after saving the Script Properties: emails NOTIFY_EMAIL a test. */
function testMicrosoftMail() {
  if (!msConfig_()) {
    throw new Error('Microsoft 365 is not set up yet: add MS_TENANT_ID, MS_CLIENT_ID and MS_CLIENT_SECRET in Project Settings > Script Properties.');
  }
  CacheService.getScriptCache().remove('ms_graph_token');
  const via = sendMail_({
    to: NOTIFY_EMAIL,
    subject: BRAND_NAME + ' website: Microsoft 365 email test',
    body: 'If you are reading this, website emails are being sent through Microsoft 365.'
  });
  if (via !== 'microsoft') {
    throw new Error('Microsoft 365 refused the email, so it was sent through Google instead. Open Executions to see the reason.');
  }
  return 'Sent through Microsoft 365 to ' + NOTIFY_EMAIL;
}

/** Light email sanity check so we don't send auto-replies to junk. */
function isEmail_(v) {
  return typeof v === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim());
}

/** /exec?listings=1 returns the businesses for sale; plain /exec confirms the deployment is live. */
function doGet(e) {
  if (e && e.parameter && e.parameter.listings) {
    try {
      const feed = getPublicListings_();   // the admin-only "problems" list stays in the sheet's menu
      return json({ ok: true, updated: feed.updated, listings: feed.listings });
    } catch (err) {
      console.error('Listings feed failed: ' + err);
      return json({ ok: false, error: 'Listings are unavailable right now.' });
    }
  }
  return json({ ok: true, service: BRAND_NAME + ' contact endpoint' });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* =====================================================================
   BUSINESSES FOR SALE — the website's listings live in this spreadsheet
   =====================================================================
   One row per business on the "Listings" tab (the menu "TBA Listings >
   Set up listings" creates it). Money is in ₹ lakh. The website reads
   the tab through /exec?listings=1, so changes appear without touching
   the website:
     - edits to the sheet show within a minute or two;
     - Status "Sold" or "Draft" hides a listing; deleting the row removes it.
   Photos: put them in the Drive folder "TBA Listing Photos" named after
   the listing ID (TBA-IN-1001.jpg = main photo, TBA-IN-1001-2.jpg,
   TBA-IN-1001-3.jpg … = more photos), or paste a Drive/image link in
   the "Photo link" column. Photos become viewable by anyone with the
   link, because the website shows them publicly. */

const LISTINGS_SHEET = 'Listings';
const PHOTO_FOLDER_NAME = 'TBA Listing Photos';
const LISTINGS_CACHE_SECONDS = 120;
const LISTING_INDUSTRIES = ['Manufacturing', 'Food & Beverage', 'Healthcare', 'Education', 'IT & Software',
  'Logistics', 'Hospitality', 'Automotive', 'Pharma & Chemicals', 'Textiles & Apparel', 'Franchise resale', 'Retail'];
const LISTING_STATUSES = ['New', 'Available', 'Under offer', 'Sold', 'Draft'];
const HIDDEN_STATUSES = ['Sold', 'Draft'];
const REAL_ESTATE_OPTIONS = ['Leased', 'Owned (included)', 'Owned (optional)'];
// heading on the sheet -> field the website uses; true = required
const LISTING_COLUMNS = [
  ['Listing ID', 'id', true], ['Business title', 'title', true], ['Industry', 'industry', true],
  ['City', 'city', true], ['State', 'state', true],
  ['Asking price (₹ lakh)', 'askingPrice', true], ['Annual revenue (₹ lakh)', 'revenue', true],
  ['Cash flow / EBITDA (₹ lakh)', 'cashFlow', true], ['Year established', 'established', true],
  ['Employees', 'employees', true], ['Real estate', 'realEstate', true], ['Status', 'status', true],
  ['Date listed', 'listedOn', true], ['Card summary', 'summary', true], ['Overview', 'overview', true],
  ['Highlights', 'highlights', true], ['Facilities', 'facilities', false],
  ['Training & support', 'support', false], ['Financing', 'financing', false],
  ['Reason for selling', 'reasonForSelling', false], ['Photo link', 'photoLink', false],
];

/** Spreadsheet menu for the admins. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('TBA Listings')
    .addItem('Check listings', 'menuCheckListings')
    .addItem('Publish changes now', 'menuPublishNow')
    .addSeparator()
    .addItem('Set up listings (first time)', 'menuSetUpListings')
    .addToUi();
}

/** Any edit on the Listings tab refreshes the website copy. */
function onEdit(e) {
  try {
    if (e && e.range && e.range.getSheet().getName() === LISTINGS_SHEET) clearListingsCache_();
  } catch (err) { /* never block an edit */ }
}

function menuPublishNow() {
  clearListingsCache_();
  const feed = getPublicListings_();
  SpreadsheetApp.getUi().alert('Published', feed.listings.length + ' listing(s) are now on the website.' +
    (feed.problems.length ? '\n\n' + feed.problems.length + ' row(s) were skipped. Use "Check listings" to see why.' : ''),
    SpreadsheetApp.getUi().ButtonSet.OK);
}

function menuCheckListings() {
  clearListingsCache_();
  const feed = getPublicListings_();
  const ui = SpreadsheetApp.getUi();
  const msg = feed.listings.length + ' listing(s) are on the website.' +
    (feed.hidden ? '\n' + feed.hidden + ' hidden (Sold or Draft).' : '') +
    (feed.problems.length ? '\n\nThese rows are NOT on the website until fixed:\n• ' + feed.problems.join('\n• ')
                          : '\n\nNo problems found.') +
    ((feed.warnings || []).length ? '\n\nPhotos to fix (the listing is shown without them):\n• ' + feed.warnings.join('\n• ') : '');
  ui.alert('Check listings', msg, ui.ButtonSet.OK);
}

/** First-time setup: creates the Listings tab (with dropdowns) and the photo folder. */
function menuSetUpListings() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  let sheet = ss.getSheetByName(LISTINGS_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(LISTINGS_SHEET);
    const heads = LISTING_COLUMNS.map(function (c) { return c[0] + (c[2] ? ' *' : ''); });
    sheet.getRange(1, 1, 1, heads.length).setValues([heads])
      .setFontWeight('bold').setFontColor('#ffffff').setBackground('#013f22').setWrap(true);
    sheet.setFrozenRows(1);
    sheet.setFrozenColumns(2);
    const rows = 500;
    const col = function (name) { return LISTING_COLUMNS.map(function (c) { return c[0]; }).indexOf(name) + 1; };
    const list = function (name, values, strict) {
      sheet.getRange(2, col(name), rows).setDataValidation(SpreadsheetApp.newDataValidation()
        .requireValueInList(values, true).setAllowInvalid(!strict).build());
    };
    list('Industry', LISTING_INDUSTRIES, false);
    list('Status', LISTING_STATUSES, true);
    list('Real estate', REAL_ESTATE_OPTIONS, true);
    ['Asking price (₹ lakh)', 'Annual revenue (₹ lakh)', 'Cash flow / EBITDA (₹ lakh)'].forEach(function (name) {
      sheet.getRange(2, col(name), rows).setNumberFormat('#,##0.##').setDataValidation(SpreadsheetApp.newDataValidation()
        .requireNumberGreaterThanOrEqualTo(0).setAllowInvalid(false)
        .setHelpText('Amount in ₹ lakh, e.g. 850 for ₹8.5 Cr').build());
    });
    sheet.getRange(2, col('Date listed'), rows).setNumberFormat('dd-mm-yyyy');
    sheet.getRange(2, 1, rows, LISTING_COLUMNS.length).setWrap(true).setVerticalAlignment('top');
    LISTING_COLUMNS.forEach(function (c, i) {
      sheet.setColumnWidth(i + 1, ['Overview', 'Highlights', 'Card summary'].indexOf(c[0]) >= 0 ? 320 : 140);
    });
    sheet.getRange(1, col('Overview')).setNote('Two or three short paragraphs. Press Ctrl+Enter (Mac: Cmd+Enter) twice inside the cell between paragraphs.');
    sheet.getRange(1, col('Highlights')).setNote('Three to five points, one per line (Ctrl+Enter / Cmd+Enter between them).');
    sheet.getRange(1, col('Status')).setNote('New = shows a "New listing" badge. Under offer = shows a badge. Sold or Draft = hidden from the website.');
    sheet.getRange(1, col('Photo link')).setNote('Optional. Usually leave empty and put photos in the "' + PHOTO_FOLDER_NAME + '" Drive folder named after the Listing ID.');
  }
  const folder = getPhotoFolder_(true);
  ui.alert('Listings are set up',
    'Tab: "' + LISTINGS_SHEET + '" (one row per business, money in ₹ lakh).\n\n' +
    'Photo folder in your Google Drive: "' + PHOTO_FOLDER_NAME + '"\n' + folder.getUrl() + '\n\n' +
    'Name photos after the listing ID: TBA-IN-1001.jpg, TBA-IN-1001-2.jpg …\n' +
    'Then use TBA Listings > Check listings.', ui.ButtonSet.OK);
}

/* ---------- the feed the website reads ---------- */

function getPublicListings_() {
  const cache = CacheService.getScriptCache();
  const cached = readCachedJson_(cache, 'listings_feed');
  if (cached) return cached;
  const feed = buildListingsFeed_();
  writeCachedJson_(cache, 'listings_feed', feed, LISTINGS_CACHE_SECONDS);
  return feed;
}

function buildListingsFeed_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LISTINGS_SHEET);
  const feed = { ok: true, updated: new Date().toISOString(), listings: [], hidden: 0, problems: [], warnings: [] };
  if (!sheet || sheet.getLastRow() < 2) return feed;
  const values = sheet.getRange(1, 1, sheet.getLastRow(), sheet.getLastColumn()).getValues();
  const heads = values[0].map(function (h) { return String(h).replace(/\s*\*\s*$/, '').trim(); });
  const index = {};
  LISTING_COLUMNS.forEach(function (c) { index[c[1]] = heads.indexOf(c[0]); });
  const photos = photosById_();
  const seen = {};
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    if (row.every(function (v) { return v === '' || v === null; })) continue;
    const got = function (field) { return index[field] >= 0 ? row[index[field]] : ''; };
    const result = parseListingRow_(got, r + 1);
    if (result.hidden) { feed.hidden++; continue; }
    if (result.problems.length) { Array.prototype.push.apply(feed.problems, result.problems); continue; }
    const l = result.listing;
    if (seen[l.id]) { feed.problems.push('Row ' + (r + 1) + ': Listing ID ' + l.id + ' is used twice'); continue; }
    seen[l.id] = true;
    const rawLink = String(got('photoLink') || '').trim();
    const linked = photoUrl_(rawLink);
    if (rawLink && !linked) {
      feed.warnings.push('Row ' + (r + 1) + ' (' + l.id + '): the Photo link cannot be shown on the website' +
        (/photos\.app\.goo\.gl|photos\.google\.com/.test(rawLink) ? ' (Google Photos links do not work)' : '') +
        '. Put the photo in the "' + PHOTO_FOLDER_NAME + '" Drive folder named ' + l.id + '.jpg and clear the Photo link.');
    }
    l.photos = (linked ? [linked] : []).concat((photos[l.id.toUpperCase()] || []).filter(function (u) { return u !== linked; }));
    feed.listings.push(l);
  }
  feed.listings.sort(function (a, b) { return b.listedOn.localeCompare(a.listedOn); });
  return feed;
}

/** Turns one sheet row into a listing, or explains what is wrong with it. */
function parseListingRow_(got, rowNumber) {
  const problems = [];
  const label = function (field) { return LISTING_COLUMNS.filter(function (c) { return c[1] === field; })[0][0]; };
  const str = function (field) { return String(got(field) === null ? '' : got(field)).replace(/\r\n/g, '\n').trim(); };
  const status = str('status');
  if (HIDDEN_STATUSES.indexOf(status) >= 0) return { hidden: true, problems: [] };
  const where = 'Row ' + rowNumber + (str('id') ? ' (' + str('id') + ')' : '');
  LISTING_COLUMNS.forEach(function (c) {
    if (c[2] && str(c[1]) === '') problems.push(where + ': "' + c[0] + '" is empty');
  });
  const lakh = function (field) {
    const raw = got(field);
    if (raw === '' || raw === null) return 0;
    const n = typeof raw === 'number' ? raw : Number(String(raw).replace(/,/g, ''));
    if (!isFinite(n) || n < 0) { problems.push(where + ': "' + label(field) + '" must be a number in ₹ lakh (850 = ₹8.5 Cr)'); return 0; }
    return Math.round(n * 100000);
  };
  const whole = function (field) {
    const raw = got(field);
    if (raw === '' || raw === null) return 0;
    const n = Number(raw);
    if (!isFinite(n)) { problems.push(where + ': "' + label(field) + '" must be a number'); return 0; }
    return Math.round(n);
  };
  if (status && LISTING_STATUSES.indexOf(status) < 0) problems.push(where + ': Status must be one of ' + LISTING_STATUSES.join(', '));
  const realEstate = str('realEstate');
  if (realEstate && REAL_ESTATE_OPTIONS.indexOf(realEstate) < 0) problems.push(where + ': Real estate must be one of ' + REAL_ESTATE_OPTIONS.join(', '));
  let listedOn = '';
  const d = got('listedOn');
  if (d instanceof Date && !isNaN(d)) {
    listedOn = Utilities.formatDate(d, 'Asia/Kolkata', 'yyyy-MM-dd');
  } else if (str('listedOn')) {
    const m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/.exec(str('listedOn'));
    if (m) listedOn = m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    else problems.push(where + ': Date listed must be a date (DD-MM-YYYY)');
  }
  const listing = {
    id: str('id'), title: str('title'), industry: str('industry'), city: str('city'), state: str('state'),
    askingPrice: lakh('askingPrice'), revenue: lakh('revenue'), cashFlow: lakh('cashFlow'),
    established: whole('established'), employees: whole('employees'),
    realEstate: realEstate, status: status, listedOn: listedOn, summary: str('summary'),
    overview: str('overview').split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(String),
    highlights: str('highlights').split('\n').map(function (h) { return h.replace(/^[\s•\-–]+/, '').trim(); }).filter(String),
    facilities: str('facilities') || 'Details available on request.',
    support: str('support') || 'Details available on request.',
    financing: str('financing') || 'Details available on request.',
    reasonForSelling: str('reasonForSelling') || 'Details available on request.',
  };
  listing.slug = slugify_(listing.id + ' ' + listing.title);
  return { hidden: false, problems: problems, listing: listing };
}

function slugify_(text) {
  return String(text).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/* ---------- photos ---------- */

function getPhotoFolder_(create) {
  const it = DriveApp.getFoldersByName(PHOTO_FOLDER_NAME);
  if (it.hasNext()) return it.next();
  return create ? DriveApp.createFolder(PHOTO_FOLDER_NAME) : null;
}

/** { 'TBA-IN-1001': [mainUrl, url2, …] } from file names in the photo folder. */
function photosById_() {
  const folder = getPhotoFolder_(false);
  const found = {};
  if (!folder) return found;
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    if (!/^image\//.test(f.getMimeType())) continue;
    const m = /^(.+?)(?:-(\d{1,2}))?\.[a-z0-9]+$/i.exec(f.getName().trim());
    if (!m) continue;
    makePublic_(f);
    const id = m[1].toUpperCase();
    (found[id] = found[id] || []).push({ order: m[2] ? Number(m[2]) : 1, url: driveImageUrl_(f.getId()) });
  }
  const out = {};
  Object.keys(found).forEach(function (id) {
    out[id] = found[id].sort(function (a, b) { return a.order - b.order; }).map(function (p) { return p.url; });
  });
  return out;
}

function makePublic_(file) {
  try {
    if (file.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK && file.getSharingAccess() !== DriveApp.Access.ANYONE) {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    }
  } catch (err) {
    console.error('Could not share photo ' + file.getName() + ' publicly: ' + err);
  }
}

function driveImageUrl_(id) {
  return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w1600';
}

/** Accepts a Google Drive share link or a direct https image address. */
function photoUrl_(link) {
  if (!link) return '';
  const m = /\/d\/([A-Za-z0-9_-]{10,})/.exec(link) || /[?&]id=([A-Za-z0-9_-]{10,})/.exec(link);
  if (m && /google\.com/.test(link)) {
    try { makePublic_(DriveApp.getFileById(m[1])); } catch (err) { /* not ours to share */ }
    return driveImageUrl_(m[1]);
  }
  // a direct image address (ends in .jpg/.png/.webp …); album and share pages such as Google Photos cannot be shown
  return /^https:\/\/[^\s]+\.(jpe?g|png|webp|gif|avif)(\?[^\s]*)?$/i.test(link) ? link : '';
}

/* ---------- cache (values over 100 KB are split into parts) ---------- */

function readCachedJson_(cache, key) {
  const n = Number(cache.get(key + ':n'));
  if (!n) return null;
  const parts = cache.getAll(Array.apply(null, Array(n)).map(function (_, i) { return key + ':' + i; }));
  let text = '';
  for (let i = 0; i < n; i++) {
    if (parts[key + ':' + i] === undefined) return null;
    text += parts[key + ':' + i];
  }
  try { return JSON.parse(text); } catch (err) { return null; }
}

function writeCachedJson_(cache, key, value, seconds) {
  const text = JSON.stringify(value);
  const size = 90000;
  const parts = {};
  let n = 0;
  for (let i = 0; i < text.length; i += size) parts[key + ':' + (n++)] = text.slice(i, i + size);
  parts[key + ':n'] = String(n);
  try { cache.putAll(parts, seconds); } catch (err) { /* cache is optional */ }
}

function clearListingsCache_() {
  CacheService.getScriptCache().remove('listings_feed:n');
}
