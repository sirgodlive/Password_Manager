const nodemailer = require('nodemailer');

// Create transporter (configure for your email service)
const createTransporter = () => {
  // For production, use a proper email service like SendGrid, Mailgun, or AWS SES
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

// Send verification email
const sendVerificationEmail = async (user, token) => {
  const transporter = createTransporter();
  const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;

  const mailOptions = {
    from: `"CircleShare" <${process.env.SMTP_USER}>`,
    to: user.email,
    subject: 'Verify Your Email Address',
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <h1 style="color: #6C63FF; text-align: center;">CircleShare</h1>
        <h2 style="text-align: center; color: #333;">Verify Your Email</h2>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">
          Hi ${user.username},
        </p>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">
          Thanks for signing up for CircleShare! Please verify your email address by clicking the button below.
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" style="background: #6C63FF; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
            Verify Email
          </a>
        </div>
        <p style="color: #999; font-size: 14px; text-align: center;">
          If you didn't create an account, you can safely ignore this email.
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
        <p style="color: #999; font-size: 12px; text-align: center;">
          &copy; ${new Date().getFullYear()} CircleShare. All rights reserved.
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

// Send payment confirmation email
const sendPaymentConfirmation = async (user, group, amount) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"CircleShare" <${process.env.SMTP_USER}>`,
    to: user.email,
    subject: `Payment Confirmed for ${group.name}`,
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <h1 style="color: #6C63FF; text-align: center;">CircleShare</h1>
        <h2 style="text-align: center; color: #333;">Payment Successful</h2>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">
          Hi ${user.username},
        </p>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">
          Your payment of <strong>$${amount}</strong> for <strong>${group.name}</strong> has been confirmed.
        </p>
        <div style="background: #f5f7fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Group:</strong> ${group.name}</p>
          <p style="margin: 5px 0;"><strong>Platform:</strong> ${group.platform}</p>
          <p style="margin: 5px 0;"><strong>Amount:</strong> $${amount}</p>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.CLIENT_URL}/groups/${group._id}" style="background: #6C63FF; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
            View Group
          </a>
        </div>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
        <p style="color: #999; font-size: 12px; text-align: center;">
          &copy; ${new Date().getFullYear()} CircleShare. All rights reserved.
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

// Send group invitation email
const sendGroupInvitation = async (inviter, invitee, group, inviteLink) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"CircleShare" <${process.env.SMTP_USER}>`,
    to: invitee.email,
    subject: `You're Invited to Join ${group.name}`,
    html: `
      <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
        <h1 style="color: #6C63FF; text-align: center;">CircleShare</h1>
        <h2 style="text-align: center; color: #333;">You've Been Invited!</h2>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">
          Hi ${invitee.username},
        </p>
        <p style="color: #666; font-size: 16px; line-height: 1.6;">
          <strong>${inviter.username}</strong> has invited you to join their Circle for <strong>${group.name}</strong>.
        </p>
        <div style="background: #f5f7fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Platform:</strong> ${group.platform}</p>
          <p style="margin: 5px 0;"><strong>Price:</strong> $${group.pricePerSlot}/month</p>
          <p style="margin: 5px 0;"><strong>Slots Available:</strong> ${group.totalSlots - group.filledSlots}</p>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${inviteLink}" style="background: #6C63FF; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
            Join Now
          </a>
        </div>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
        <p style="color: #999; font-size: 12px; text-align: center;">
          &copy; ${new Date().getFullYear()} CircleShare. All rights reserved.
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

module.exports = {
  sendVerificationEmail,
  sendPaymentConfirmation,
  sendGroupInvitation,
};