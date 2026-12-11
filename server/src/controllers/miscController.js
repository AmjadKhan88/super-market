import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { subscribeToNewsletter, saveContactMessage } from '../repositories/activityRepository.js';
import { sendMail } from '../services/mailer.js';
import {
  contactConfirmationEmail,
  contactNotificationEmail,
  newsletterWelcomeEmail,
} from '../services/emailTemplates.js';

export const subscribe = asyncHandler(async (req, res) => {
  const result = await subscribeToNewsletter(req.body.email);

  if (result.isNew) {
    void sendMail({ to: req.body.email, ...newsletterWelcomeEmail() }).catch((error) =>
      console.error('[mail] newsletter welcome failed:', error.message)
    );
  }

  res.status(result.isNew ? 201 : 200).json({
    success: true,
    message: result.isNew
      ? 'You are subscribed! Check your inbox for a welcome note.'
      : result.reactivated
        ? 'Welcome back — your subscription has been reactivated.'
        : 'You are already on the list. Thanks for being here!',
  });
});

export const contact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  await saveContactMessage({ name, email, subject, message });

  const sends = [
    sendMail({
      to: email,
      replyTo: env.mail.storeEmail || undefined,
      ...contactConfirmationEmail({ name }),
    }),
  ];

  if (env.mail.storeEmail) {
    sends.push(
      sendMail({
        to: env.mail.storeEmail,
        replyTo: email,
        ...contactNotificationEmail({ name, email, subject, message }),
      })
    );
  }

  await Promise.allSettled(sends).then((results) => {
    results
      .filter((result) => result.status === 'rejected')
      .forEach((result) => console.error('[mail] contact email failed:', result.reason?.message));
  });

  res.status(201).json({
    success: true,
    message: 'Thanks for reaching out — we will get back to you within one business day.',
  });
});
