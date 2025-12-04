import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: +this.configService.get('SMTP_PORT'),
      secure: this.configService.get('SMTP_SECURE') === 'true',
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASSWORD'),
      },
    });
  }

  async sendVerificationEmail(email: string, name: string, token: string) {
    const verificationUrl = `${this.configService.get('APP_URL')}/auth/verify-email?token=${token}`;

    const mailOptions = {
      from: this.configService.get('SMTP_FROM'),
      to: email,
      subject: 'Verify Your Email Address - Cosine Similarity',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2px; border-radius: 10px;">
          <div style="background-color: white; padding: 40px; border-radius: 8px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #764ba2; margin: 0;">Cosine Similarity</h1>
              <p style="color: #666; margin: 10px 0 0 0;">AI-Powered Embedding Analysis Platform</p>
            </div>
            <h2 style="color: #333;">Welcome, ${name}!</h2>
            <p style="color: #555; line-height: 1.6;">Thank you for joining Cosine Similarity, the advanced platform for AI embedding analysis and semantic similarity. Please verify your email address by clicking the button below:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${verificationUrl}" 
                 style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 40px; 
                        text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                Verify Email Address
              </a>
            </div>
            <p style="color: #555; line-height: 1.6;">Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #764ba2; background-color: #f5f5f5; padding: 10px; border-radius: 4px;">${verificationUrl}</p>
            <p style="color: #888; font-size: 14px;">This verification link will expire in 24 hours.</p>
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
            <p style="color: #999; font-size: 12px; text-align: center;">
              If you didn't create an account with Cosine Similarity, please ignore this email.
            </p>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('Verification email sent to:', email);
    } catch (error) {
      console.error('Error sending verification email:', error);
      // In development, log the verification URL
      if (this.configService.get('NODE_ENV') === 'development') {
        console.log('Verification URL:', verificationUrl);
      }
    }
  }
}
