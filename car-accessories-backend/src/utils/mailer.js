const nodemailer = require('nodemailer');

function getTransporter() {
  if (!process.env.SMTP_HOST) return null;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_PORT === '465',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

/**
 * Sends an email if SMTP is configured; otherwise logs it to the console
 * so password reset can be tested locally without a real mail server.
 */
async function sendMail({ to, subject, html }) {
  const transporter = getTransporter();

  if (!transporter) {
    console.log('--- EMAIL (SMTP not configured, logging instead) ---');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(html);
    console.log('-----------------------------------------------------');
    return;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || '"Car Accessories" <no-reply@caraccessories.com>',
    to,
    subject,
    html,
  });
}

module.exports = { sendMail };
