import { getAppConfig, AppConfig } from './app-configs';

export interface PasswordResetEmailData {
  email: string;
  resetCode: string;
  appName: string;
  appUrl: string;
}

export function generatePasswordResetEmailTemplate(
  data: PasswordResetEmailData,
): string {
  const { email, resetCode, appName, appUrl } = data;
  const appConfig: AppConfig = getAppConfig(appName);

  const resetPasswordUrl = `${appUrl}?reset-password=true&email=${email}&token=${resetCode}`;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Language" content="pt-BR">
    <meta name="language" content="Portuguese">
    <title>Redefinição de Senha - ${appConfig.displayName}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 0;
            background-color: #f5f5f5;
        }
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
        }
        .header {
            background: linear-gradient(135deg, ${appConfig.primaryColor} 0%, ${appConfig.secondaryColor} 100%);
            padding: 40px 20px;
            text-align: center;
            color: white;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
            font-weight: 600;
        }
        .logo {
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 20px;
            letter-spacing: 2px;
        }
        .content {
            padding: 40px 30px;
            text-align: center;
        }
        .greeting {
            font-size: 16px;
            margin-bottom: 20px;
            color: #333;
        }
        .email-highlight {
            color: ${appConfig.primaryColor};
            font-weight: 600;
        }
        .message {
            font-size: 15px;
            color: #666;
            margin-bottom: 30px;
            line-height: 1.5;
        }
        .reset-section {
            margin: 30px 0;
        }
        .reset-link {
            display: inline-block;
            background-color: ${appConfig.primaryColor};
            color: #FFFFFF;
            text-decoration: none;
            padding: 15px 30px;
            border-radius: 0;
            font-weight: 600;
            font-size: 16px;
            margin: 20px 0;
            transition: background-color 0.3s ease;
        }
        .reset-link:hover {
            background-color: ${appConfig.secondaryColor};
        }
        .reset-code {
            display: inline-block;
            background-color: #f8f9fa;
            border: 2px solid ${appConfig.primaryColor};
            border-radius: 8px;
            padding: 20px 30px;
            font-size: 32px;
            font-weight: bold;
            letter-spacing: 6px;
            color: ${appConfig.primaryColor};
            font-family: 'Courier New', monospace;
            margin: 20px 0;
        }
        .alternative-text {
            font-size: 14px;
            color: #666;
            margin: 20px 0;
        }
        .warning {
            background-color: #fff8e1;
            border-left: 4px solid #ffc107;
            padding: 15px 20px;
            margin: 30px 0;
            font-size: 14px;
            color: #856404;
        }
        .footer-section {
            text-align: center;
            padding: 30px;
            border-top: 1px solid #e0e0e0;
            background-color: #fafafa;
        }
        .footer-text {
            font-size: 13px;
            color: #666;
            margin: 5px 0;
        }
        .social-links {
            margin: 20px 0;
        }
        .social-link {
            display: inline-block;
            width: 40px;
            height: 40px;
            margin: 0 8px;
            background-color: ${appConfig.primaryColor};
            border-radius: 50%;
            text-align: center;
            line-height: 40px;
            color: #FFFFFF;
            text-decoration: none;
            font-size: 16px;
        }
        .company-info {
            font-size: 12px;
            color: #999;
            margin-top: 20px;
            line-height: 1.4;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="header">
            <div class="logo">${appConfig.logo}</div>
            <h1>Você esqueceu sua senha?</h1>
        </div>

        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Olá, <span class="email-highlight">${email}</span>
            </div>
            
            <div class="message">
                Você solicitou a redefinição de sua senha no ${appConfig.displayName}.
            </div>

            <div class="reset-section">
                <div style="margin-bottom: 15px;">Para criar a nova senha, por favor clique <strong>aqui</strong> ou acesse: ${resetPasswordUrl}</div>
                <a href="${resetPasswordUrl}" class="reset-link" style="color: #FFFFFF;">Redefinir Senha</a>
                
                <div class="alternative-text">
                    Ou use o código de verificação abaixo:
                </div>
                
                <div class="reset-code">
                    ${resetCode}
                </div>
            </div>

            <div class="warning">
                <strong>Importante:</strong> Este código expira em 15 minutos. Caso você não tenha perdido sua senha, por favor desconsidere este email.
            </div>

            <div style="margin-top: 40px; font-size: 16px; font-weight: 600; color: #333;">
                Abraços, Equipe ${appConfig.name.toUpperCase()} 💙
            </div>
        </div>

        <!-- Footer -->
        <div class="footer-section">
            <div class="social-links">
                ${
                  appConfig.socialLinks.facebook
                    ? `<a href="${appConfig.socialLinks.facebook}" class="social-link" title="Facebook" style="color: #FFFFFF; font-weight: bold; font-size: 18px;">
                    <span>f</span>
                </a>`
                    : ''
                }
                ${
                  appConfig.socialLinks.instagram
                    ? `<a href="${appConfig.socialLinks.instagram}" class="social-link" title="Instagram" style="color: #FFFFFF; font-weight: bold; font-size: 18px;">
                    <span>ig</span>
                </a>`
                    : ''
                }
                ${
                  appConfig.socialLinks.linkedin
                    ? `<a href="${appConfig.socialLinks.linkedin}" class="social-link" title="LinkedIn" style="color: #FFFFFF; font-weight: bold; font-size: 18px;">
                    <span>in</span>
                </a>`
                    : ''
                }
                ${
                  appConfig.socialLinks.youtube
                    ? `<a href="${appConfig.socialLinks.youtube}" class="social-link" title="YouTube" style="color: #FFFFFF; font-weight: bold; font-size: 18px;">
                    <span>yt</span>
                </a>`
                    : ''
                }
                ${
                  appConfig.socialLinks.website
                    ? `<a href="${appConfig.socialLinks.website}" class="social-link" title="Website" style="color: #FFFFFF; font-weight: bold; font-size: 18px;">
                    <span>🌐</span>
                </a>`
                    : ''
                }
            </div>
            
            <div class="company-info">
                ${appConfig.footerInfo}<br>
                Brasília - DF - Brasil
            </div>
        </div>
    </div>
</body>
</html>`;
}
