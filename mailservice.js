import 'dotenv/config'
import nodemailer from 'nodemailer';

const { SMTP_USER, SMTP_PASS } = process.env

if (!SMTP_USER || !SMTP_PASS) {
  throw new Error('Missing SMTP credentials. Set SMTP_USER and SMTP_PASS in .env.')
}

export const transporter = nodemailer.createTransport({
  service: 'Gmail',
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});
