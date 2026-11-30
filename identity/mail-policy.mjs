import { APIError, createAuthMiddleware } from 'better-auth/api';

export function mailCapabilities(env = process.env) {
  const local = env.NODE_ENV === 'development' && !env.DATABASE_URL;
  const sender = env.MAIL_FROM || env.SMTP_FROM || '';
  const testOnly = /@resend\.dev>?$/i.test(sender.trim());
  return {registration_open: local || (env.REGISTRATION_OPEN === 'true' && !testOnly),
    email_delivery: local ? 'local' : testOnly ? 'test-only' : 'configured_unverified',
    institutional_access: 'school-provided'};
}

export function mailFlowGuard(env = process.env) {
  return createAuthMiddleware(async ctx => {
    const caps = mailCapabilities(env);
    if (ctx.path === '/sign-up/email' && !caps.registration_open)
      throw new APIError('SERVICE_UNAVAILABLE', {code: 'REGISTRATION_UNAVAILABLE', message: 'Cadastro por e-mail indisponível neste ambiente.'});
    if (caps.email_delivery === 'test-only' && ['/request-password-reset', '/send-verification-email'].includes(ctx.path)) {
      const permitted = env.EMAIL_TEST_RECIPIENT?.trim().toLowerCase();
      if (!permitted || ctx.body?.email?.trim().toLowerCase() !== permitted)
        throw new APIError('SERVICE_UNAVAILABLE', {code: 'EMAIL_DELIVERY_UNAVAILABLE', message: 'Envio de e-mail indisponível para este destinatário.'});
    }
  });
}
