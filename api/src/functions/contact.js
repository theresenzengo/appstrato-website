// Contact form: POST /api/contact (Azure Static Web Apps managed function).
// Sends each enquiry to the Appstrato inbox, copied to Steven, through
// Azure Communication Services (ACS) Email, the same service the 365SAMPulse app uses.
//
// Application settings (Azure portal > Static Web App > Environment variables). Never in code:
//   ACS_CONNECTION_STRING  connection string of the ACS resource
//   ACS_SENDER_EMAIL       verified sender, e.g. DoNotReply@<domain>
//   CONTACT_TO             optional, default contact@appstrato.com
//   CONTACT_CC             optional, default steven.davison@appstrato.com

const { app } = require('@azure/functions');
const { EmailClient } = require('@azure/communication-email');

const TO = process.env.CONTACT_TO || 'contact@appstrato.com';
const CC = process.env.CONTACT_CC || 'steven.davison@appstrato.com';
const MIN_FILL_MS = 2000; // humans take longer than this to fill the form
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

const clean = (v, max) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

app.http('contact', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'contact',
  handler: async (request, context) => {
    let body;
    try {
      body = await request.json();
    } catch {
      return { status: 400, jsonBody: { ok: false, error: 'invalid' } };
    }

    // Spam protection. A filled hidden field, or no fill time at all, means a bot posting directly:
    // it gets a normal "ok" so it learns nothing, but nothing is sent.
    if (body.website || body.elapsed === undefined) {
      context.warn('[contact] dropped as likely spam');
      return { status: 200, jsonBody: { ok: true } };
    }
    // Filled faster than a person could (or an autofill): refuse visibly, so a real visitor
    // sees the email fallback instead of a false "sent".
    if (!(Number(body.elapsed) >= MIN_FILL_MS)) {
      return { status: 400, jsonBody: { ok: false, error: 'too-fast' } };
    }

    const name = clean(body.name, 120);
    const email = clean(body.email, 200);
    const organisation = clean(body.organisation, 160);
    const type = clean(body.type, 120);
    const topic = String(body.topic ?? '').trim().slice(0, 5000);
    if (!name || !EMAIL_RE.test(email)) {
      return { status: 400, jsonBody: { ok: false, error: 'invalid' } };
    }

    const conn = process.env.ACS_CONNECTION_STRING;
    const sender = process.env.ACS_SENDER_EMAIL;
    if (!conn || !sender) {
      context.error('[contact] ACS_CONNECTION_STRING or ACS_SENDER_EMAIL is not set');
      return { status: 503, jsonBody: { ok: false, error: 'not-configured' } };
    }

    const rows = [['Name', name], ['Organisation', organisation], ['Email', email], ['You are', type]];
    const plainText =
      rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n') + `\n\nWhat's on your mind?\n${topic || '-'}\n`;
    const html =
      '<table style="font-family:Arial,sans-serif;font-size:15px;border-collapse:collapse">' +
      rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;font-weight:600">${k}</td><td>${esc(v || '-')}</td></tr>`).join('') +
      '</table>' +
      `<p style="font-family:Arial,sans-serif;font-size:15px;font-weight:600;margin:16px 0 4px">What's on your mind?</p>` +
      `<p style="font-family:Arial,sans-serif;font-size:15px;white-space:pre-wrap;margin:0">${esc(topic || '-')}</p>`;

    try {
      const client = new EmailClient(conn);
      const poller = await client.beginSend({
        senderAddress: sender,
        content: { subject: `Website enquiry: ${name}${organisation ? `, ${organisation}` : ''}`, plainText, html },
        recipients: { to: [{ address: TO }], cc: CC ? [{ address: CC }] : [] },
        replyTo: [{ address: email, displayName: name }],
      });
      const result = await poller.pollUntilDone();
      if (result.status !== 'Succeeded') throw new Error(`ACS status ${result.status}`);
      return { status: 200, jsonBody: { ok: true } };
    } catch (err) {
      context.error('[contact] send failed', err);
      return { status: 502, jsonBody: { ok: false, error: 'send-failed' } };
    }
  },
});
