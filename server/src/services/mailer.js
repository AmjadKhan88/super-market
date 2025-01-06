import fs from 'node:fs/promises';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { env, isMailConfigured } from '../config/env.js';
import { slugify } from '../utils/helpers.js';

const transport = isMailConfigured
  ? nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.mail.gmailUser,
        pass: env.mail.gmailAppPassword,
      },
    })
  : null;

async function savePreview({ to, subject, html, text }) {
  const previewDir = path.join(env.serverRoot, 'tmp', 'mail-previews');
  await fs.mkdir(previewDir, { recursive: true });
  const filename = `${Date.now()}-${slugify(subject) || 'email'}.html`;
  const filePath = path.join(previewDir, filename);
  await fs.writeFile(
    filePath,
    `<!-- To: ${to} -->\n<!-- Subject: ${subject} -->\n${html}\n<!-- TEXT:\n${text || ''}\n-->`,
    'utf8'
  );
  console.log(`[mail] Gmail is not configured. Preview saved: ${filePath}`);
  return { preview: true, file: filePath };
}

export async function sendMail({ to, subject, html, text, replyTo }) {
  if (!transport) return savePreview({ to, subject, html, text });

  return transport.sendMail({
    from: `"${env.mail.fromName}" <${env.mail.gmailUser}>`,
    to,
    subject,
    html,
    text,
    replyTo: replyTo || env.mail.gmailUser,
  });
}

export async function verifyMailer() {
  if (!transport) {
    console.log('[mail] Gmail not configured — emails will be saved as HTML previews.');
    return false;
  }
  try {
    await transport.verify();
    console.log(`[mail] Gmail transport ready for ${env.mail.gmailUser}`);
    return true;
  } catch (error) {
    console.error('[mail] Gmail verification failed:', error.message);
    return false;
  }
}
