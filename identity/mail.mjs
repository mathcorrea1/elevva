import nodemailer from 'nodemailer';

// Tokens, message bodies and provider responses must never be logged.
export function createMailer(env = process.env, fetcher = fetch) {
  const transport = env.EMAIL_TRANSPORT || (env.SMTP_HOST ? 'smtp' : '');
  if (transport === 'disabled' && env.NODE_ENV === 'development') return null;
  const from = env.MAIL_FROM || env.SMTP_FROM;
  if (transport && !['resend', 'smtp'].includes(transport)) throw new Error('Unknown EMAIL_TRANSPORT');
  if (transport === 'resend' && env.RESEND_API_KEY && from) {
    return {async sendMail({to, subject, text}) {
      let response;
      try {
        response = await fetcher('https://api.resend.com/emails', {
          method: 'POST', signal: AbortSignal.timeout(10000),
          headers: {'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json'},
          body: JSON.stringify({from, to: [to], subject, text}),
        });
      } catch {
        throw new Error('Email delivery unavailable; request a new link later.');
      }
      // No automatic retry: an uncertain response may already have delivered the message.
      if (!response.ok) throw new Error(`Email delivery rejected (HTTP ${response.status}).`);
      const value = await response.json().catch(() => null);
      if (!value?.id) throw new Error('Email delivery returned an invalid acknowledgement.');
      return {messageId: value.id};
    }};
  }
  if (transport === 'smtp' && env.SMTP_HOST && from) {
    const client = nodemailer.createTransport({host: env.SMTP_HOST, port: Number(env.SMTP_PORT || 587),
      secure: Number(env.SMTP_PORT) === 465, connectionTimeout: 10000, socketTimeout: 10000,
      ...(env.SMTP_USER ? {auth: {user: env.SMTP_USER, pass: env.SMTP_PASSWORD}} : {})});
    return {sendMail: (message) => client.sendMail({...message, from})};
  }
  if (env.NODE_ENV === 'production') throw new Error('Configure EMAIL_TRANSPORT, verified MAIL_FROM and provider credentials.');
  return null;
}
