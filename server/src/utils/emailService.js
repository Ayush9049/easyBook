import nodemailer from 'nodemailer';

let cachedTransporter = null;
let usingEthereal = false;

function formatPriceINR(amount) {
  if (amount === 0 || amount === '0' || amount == null) return 'Free';
  return `₹${Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

function formatDuration(minutes) {
  const total = Number(minutes) || 0;
  if (total < 60) return `${total} min`;
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  const hrLabel = hrs === 1 ? 'hr' : 'hrs';
  return mins > 0 ? `${hrs} ${hrLabel} ${mins} min` : `${hrs} ${hrLabel}`;
}

export function buildBookingConfirmationEmail(booking) {
  const serviceTitle = booking.service?.title || 'Vehicle Service';
  const duration = booking.service?.durationMinutes
    ? formatDuration(booking.service.durationMinutes)
    : 'Standard';
  const price = formatPriceINR(booking.service?.price);
  const bay = booking.bay || 'Assigned Bay';

  const subject = `Booking Confirmed — ${serviceTitle} (${booking.date} at ${booking.timeSlot})`;

  const text = [
    `Hi ${booking.customerName},`,
    '',
    'Your vehicle service booking has been confirmed by the workshop.',
    '',
    `Service: ${serviceTitle}`,
    `Date: ${booking.date}`,
    `Time Slot: ${booking.timeSlot}`,
    `Service Bay: ${bay}`,
    `Duration: ${duration}`,
    `Total Price: ${price}`,
    `Vehicle: ${booking.vehicleInfo}`,
    booking.notes ? `Notes: ${booking.notes}` : null,
    '',
    'Thank you for choosing easyBook!',
  ]
    .filter((line) => line !== null)
    .join('\n');

  const html = `
    <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #0b1220; color: #f8fafc; border-radius: 12px; border: 1px solid #1e293b;">
      <p style="font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #94a3b8; margin: 0 0 6px;">EASYBOOK WORKSHOP</p>
      <h2 style="margin: 0 0 12px; font-size: 20px; color: #34d399;">Booking Confirmed</h2>
      <p style="margin: 0 0 18px; color: #cbd5e1; font-size: 14px;">
        Hi <strong>${booking.customerName}</strong>, your vehicle service bay reservation has been confirmed.
      </p>
      <table style="width: 100%; border-collapse: collapse; background: #0e1627; border-radius: 8px; overflow: hidden; font-size: 13px;">
        <tr><td style="padding: 10px 14px; color: #94a3b8;">Service</td><td style="padding: 10px 14px; text-align: right; font-weight: 600;">${serviceTitle}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8;">Date</td><td style="padding: 10px 14px; text-align: right; font-weight: 600;">${booking.date}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8;">Time Slot</td><td style="padding: 10px 14px; text-align: right; font-weight: 600;">${booking.timeSlot}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8;">Bay</td><td style="padding: 10px 14px; text-align: right; font-weight: 600;">${bay}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8;">Timing</td><td style="padding: 10px 14px; text-align: right; font-weight: 600;">${duration}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8;">Price</td><td style="padding: 10px 14px; text-align: right; font-weight: 700;">${price}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8;">Vehicle</td><td style="padding: 10px 14px; text-align: right;">${booking.vehicleInfo}</td></tr>
      </table>
      <p style="margin: 18px 0 0; font-size: 12px; color: #94a3b8;">Thank you for booking with easyBook.</p>
    </div>
  `;

  return {
    to: booking.customerEmail,
    subject,
    text,
    html,
  };
}

async function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    usingEthereal = false;
    return cachedTransporter;
  }

  // Fallback to Ethereal test inbox when SMTP credentials are not set
  const testAccount = await nodemailer.createTestAccount();
  cachedTransporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
  usingEthereal = true;
  return cachedTransporter;
}

export async function sendBookingConfirmationEmail(booking) {
  const transporter = await getTransporter();
  const mail = buildBookingConfirmationEmail(booking);

  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER || '"easyBook Workshop" <no-reply@easybook.local>',
    ...mail,
  });

  const previewUrl = usingEthereal ? nodemailer.getTestMessageUrl(info) : null;
  if (previewUrl) {
    console.log(`Confirmation email preview URL: ${previewUrl}`);
  }

  return {
    sent: true,
    messageId: info.messageId,
    previewUrl: previewUrl || undefined,
  };
}
