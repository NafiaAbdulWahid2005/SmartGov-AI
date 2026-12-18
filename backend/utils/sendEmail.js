
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('Resend API key is not configured.');
  }

  const from = process.env.RESEND_FROM_EMAIL;

  if (!from) {
    throw new Error('Email sender address is not configured.');
  }

  const { data, error } = await resend.emails.send({
    from,
    to,
    subject,
    html
  });

  if (error) {
    console.error('Resend Email Error:', error.message);
    throw new Error('Unable to send email. Please try again later.');
  }

  return data;
};

module.exports = sendEmail;
