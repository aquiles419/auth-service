import { Injectable } from '@nestjs/common';
import sgMail from '@sendgrid/mail';
import { generateWelcomeEmailTemplate } from '../templates/welcome-email.template';
import { generatePasswordResetEmailTemplate } from '../templates/password-reset-email.template';
import { getAppConfig } from '../templates/app-configs';
import { generateAccountActivationEmailTemplate } from '../templates/account-activation-email.template';

@Injectable()
export default class SendGrid {
  async sendRegisterEmail(
    email: string,
    verificationToken: string,
    appName: string,
  ): Promise<void> {
    const apiKey = process.env.SENDGRID_API_KEY!;
    const from =
      process.env.SENDGRID_FROM_EMAIL || 'noreply@axiom-auth.example.com';
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const activationLink = `${baseUrl}/auth/verify-email?token=${verificationToken}`;

    sgMail.setApiKey(apiKey);

    const appConfig = getAppConfig(appName);

    const htmlTemplate = generateWelcomeEmailTemplate({
      email,
      activationLink,
      appName,
    });

    const msg = {
      to: email,
      from: from,
      subject: `${appConfig.welcomeTitle} - Ative sua conta`,
      text: `${appConfig.welcomeTitle} Para ativar sua conta, acesse: ${activationLink}`,
      html: htmlTemplate,
    };

    await sgMail.send(msg);
  }

  async sendPasswordResetEmail(
    email: string,
    resetCode: string,
    appUrl: string,
    appName: string,
  ): Promise<void> {
    const apiKey = process.env.SENDGRID_API_KEY!;
    const from =
      process.env.SENDGRID_FROM_EMAIL || 'noreply@axiom-auth.example.com';

    sgMail.setApiKey(apiKey);

    const appConfig = getAppConfig(appName);

    const htmlTemplate = generatePasswordResetEmailTemplate({
      email,
      resetCode,
      appUrl,
      appName,
    });

    const msg = {
      to: email,
      from: from,
      subject: `Redefinição de Senha - ${appConfig.displayName}`,
      text: `Seu código de redefinição de senha é: ${resetCode}. Este código expira em 15 minutos.`,
      html: htmlTemplate,
    };

    await sgMail.send(msg);
  }

  async sendAccountActivationEmail(
    email: string,
    activationCode: string,
    appName: string,
    appUrl: string,
  ): Promise<void> {
    const apiKey = process.env.SENDGRID_API_KEY!;
    const from =
      process.env.SENDGRID_FROM_EMAIL || 'noreply@axiom-auth.example.com';

    sgMail.setApiKey(apiKey);

    const appConfig = getAppConfig(appName);

    const htmlTemplate = generateAccountActivationEmailTemplate({
      email,
      activationCode,
      appName,
      appUrl,
    });

    const msg = {
      to: email,
      from: from,
      subject: `Ativação de Conta - ${appConfig.displayName}`,
      text: `Ative sua conta no ${appConfig.displayName}. Seu código de ativação é: ${activationCode}`,
      html: htmlTemplate,
    };

    await sgMail.send(msg);
  }
}
