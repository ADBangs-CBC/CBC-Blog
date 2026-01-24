import nodemailer from 'nodemailer';
import crypto from 'crypto';

// Email configuration using Gmail SMTP
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // Use TLS
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Verify transporter connection
transporter.verify((error: Error | null, success: true | undefined) => {
  if (error) {
    console.error('❌ Email service error:', error.message);
  } else {
    console.log('✅ Email service ready');
  }
});

// Generate a secure verification token
export const generateVerificationToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

// Generate a 6-digit OTP
export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Generate verification URL
export const generateVerificationUrl = (token: string): string => {
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:9002';
  return `${baseUrl}/verify-email?token=${token}`;
};

// Send verification email
export const sendVerificationEmail = async (
  email: string,
  name: string,
  token: string
): Promise<boolean> => {
  const verificationUrl = generateVerificationUrl(token);

  const mailOptions = {
    from: `"CBC Blog" <${process.env.SMTP_USER}>`,
    to: email,
    subject: '🔐 Verify Your Email - CBC Blog',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f7fa; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); overflow: hidden;">
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%); padding: 40px 40px 30px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
                      ✉️ Email Verification
                    </h1>
                    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 16px;">
                      One click away from full access
                    </p>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 40px;">
                    <p style="color: #374151; font-size: 18px; margin: 0 0 10px; font-weight: 600;">
                      Hello ${name},
                    </p>
                    <p style="color: #6b7280; font-size: 16px; line-height: 1.6; margin: 0 0 30px;">
                      Welcome to CBC Blog! To complete your registration and unlock all features, please verify your email address by clicking the button below.
                    </p>
                    
                    <!-- CTA Button -->
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td align="center" style="padding: 10px 0 30px;">
                          <a href="${verificationUrl}" 
                             style="display: inline-block; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; padding: 16px 48px; border-radius: 12px; box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4); transition: all 0.3s ease;">
                            ✓ Verify My Email
                          </a>
                        </td>
                      </tr>
                    </table>
                    
                    <!-- Link fallback -->
                    <div style="background-color: #f3f4f6; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                      <p style="color: #6b7280; font-size: 14px; margin: 0 0 10px;">
                        If the button doesn't work, copy and paste this link into your browser:
                      </p>
                      <p style="word-break: break-all; color: #6366f1; font-size: 14px; margin: 0;">
                        <a href="${verificationUrl}" style="color: #6366f1;">${verificationUrl}</a>
                      </p>
                    </div>
                    
                    <!-- Warning -->
                    <div style="border-left: 4px solid #f59e0b; background-color: #fffbeb; padding: 15px 20px; border-radius: 0 8px 8px 0;">
                      <p style="color: #92400e; font-size: 14px; margin: 0;">
                        ⏰ This verification link will expire in <strong>24 hours</strong>. If you didn't create an account, please ignore this email.
                      </p>
                    </div>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f9fafb; padding: 25px 40px; text-align: center; border-top: 1px solid #e5e7eb;">
                    <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                      © ${new Date().getFullYear()} CBC Blog. All rights reserved.
                    </p>
                    <p style="color: #9ca3af; font-size: 12px; margin: 10px 0 0;">
                      This is an automated message, please do not reply.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
    text: `
Hello ${name},

Welcome to CBC Blog! Please verify your email address by clicking the link below:

${verificationUrl}

This link will expire in 24 hours.

If you didn't create an account, please ignore this email.

© ${new Date().getFullYear()} CBC Blog
    `.trim(),
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Verification email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to send verification email:', error);
    return false;
  }
};

// Send welcome email after verification
export const sendWelcomeEmail = async (
  email: string,
  name: string
): Promise<boolean> => {
  const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:9002'}/login`;

  const mailOptions = {
    from: `"CBC Blog" <${process.env.SMTP_USER}>`,
    to: email,
    subject: '🎉 Welcome to CBC Blog!',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to CBC Blog</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f7fa; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); overflow: hidden;">
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 40px 30px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: 700;">
                      🎉 You're Verified!
                    </h1>
                    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 16px;">
                      Welcome to the CBC Blog community
                    </p>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 40px;">
                    <p style="color: #374151; font-size: 18px; margin: 0 0 10px; font-weight: 600;">
                      Hey ${name}! 👋
                    </p>
                    <p style="color: #6b7280; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                      Your email has been verified successfully. You now have full access to all CBC Blog features!
                    </p>
                    
                    <!-- Features -->
                    <div style="background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%); border-radius: 12px; padding: 25px; margin-bottom: 30px;">
                      <p style="color: #166534; font-size: 15px; font-weight: 600; margin: 0 0 15px;">
                        ✨ What you can do now:
                      </p>
                      <ul style="color: #166534; font-size: 14px; line-height: 2; margin: 0; padding-left: 20px;">
                        <li>Comment on blog posts</li>
                        <li>Save your favorite articles</li>
                        <li>Get personalized recommendations</li>
                        <li>Join our community discussions</li>
                      </ul>
                    </div>
                    
                    <!-- CTA Button -->
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td align="center" style="padding: 10px 0;">
                          <a href="${loginUrl}" 
                             style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; padding: 16px 48px; border-radius: 12px; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);">
                            Start Exploring →
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f9fafb; padding: 25px 40px; text-align: center; border-top: 1px solid #e5e7eb;">
                    <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                      © ${new Date().getFullYear()} CBC Blog. All rights reserved.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
    text: `
Hey ${name}!

Your email has been verified successfully. You now have full access to all CBC Blog features!

What you can do now:
- Comment on blog posts
- Save your favorite articles
- Get personalized recommendations
- Join our community discussions

Start exploring: ${loginUrl}

© ${new Date().getFullYear()} CBC Blog
    `.trim(),
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to send welcome email:', error);
    return false;
  }
};

// Send OTP email
export const sendOTPEmail = async (
  email: string,
  name: string,
  otp: string
): Promise<boolean> => {
  const mailOptions = {
    from: `"CBC Blog" <${process.env.SMTP_USER}>`,
    to: email,
    subject: '🔐 Your Verification Code - CBC Blog',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verification Code</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f7fa; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); overflow: hidden;">
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%); padding: 40px 40px 30px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
                      ✉️ Verification Code
                    </h1>
                    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 16px;">
                      Use the code below to verify your email
                    </p>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 40px;">
                    <p style="color: #374151; font-size: 18px; margin: 0 0 10px; font-weight: 600;">
                      Hello ${name},
                    </p>
                    <p style="color: #6b7280; font-size: 16px; line-height: 1.6; margin: 0 0 30px;">
                      Thank you for choosing CBC Blog! Please use the following one-time password (OTP) to complete your verification:
                    </p>
                    
                    <!-- OTP Box -->
                    <div style="background-color: #f3f4f6; border-radius: 12px; padding: 30px; text-align: center; margin-bottom: 30px;">
                      <span style="font-family: 'Courier New', Courier, monospace; font-size: 42px; font-weight: 700; letter-spacing: 12px; color: #6366f1;">
                        ${otp}
                      </span>
                    </div>
                    
                    <!-- Warning -->
                    <div style="border-left: 4px solid #f59e0b; background-color: #fffbeb; padding: 15px 20px; border-radius: 0 8px 8px 0;">
                      <p style="color: #92400e; font-size: 14px; margin: 0;">
                        ⏰ This code will expire in <strong>10 minutes</strong>. For your security, please do not share this code with anyone.
                      </p>
                    </div>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f9fafb; padding: 25px 40px; text-align: center; border-top: 1px solid #e5e7eb;">
                    <p style="color: #9ca3af; font-size: 13px; margin: 0;">
                      © ${new Date().getFullYear()} CBC Blog. All rights reserved.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
    text: `
Hello ${name},

Thank you for choosing CBC Blog! Please use the following one-time password (OTP) to complete your verification:

${otp}

This code will expire in 10 minutes. For your security, please do not share this code with anyone.

© ${new Date().getFullYear()} CBC Blog
    `.trim(),
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ OTP email sent to ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to send OTP email:', error);
    return false;
  }
};
