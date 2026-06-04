import { getAppConfig, AppConfig } from './app-configs';

export interface WelcomeEmailData {
  email: string;
  activationLink: string;
  appName: string;
}

export function generateWelcomeEmailTemplate(data: WelcomeEmailData): string {
  const { email, activationLink, appName } = data;
  const appConfig: AppConfig = getAppConfig(appName);

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Language" content="pt-BR">
    <meta name="language" content="Portuguese">
    <title>${appConfig.welcomeTitle}</title>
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
        .activation-section {
            margin: 30px 0;
        }
        .activate-button {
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
        .activate-button:hover {
            background-color: ${appConfig.secondaryColor};
        }
        .alternative-text {
            font-size: 14px;
            color: #666;
            margin: 20px 0;
        }
        .link-display {
            background-color: #f8f9fa;
            border: 2px solid ${appConfig.primaryColor};
            border-radius: 8px;
            padding: 15px 20px;
            font-size: 14px;
            color: ${appConfig.primaryColor};
            word-break: break-all;
            margin: 20px 0;
        }
        .warning {
            background-color: #e8f5e8;
            border-left: 4px solid #28a745;
            padding: 15px 20px;
            margin: 30px 0;
            font-size: 14px;
            color: #155724;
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
            <h1>${appConfig.welcomeTitle}</h1>
        </div>

        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Olá, <span class="email-highlight">${email}</span>
            </div>
            
            <div class="message">
                ${appConfig.welcomeMessage}
            </div>

            <div class="activation-section">
                <div style="margin-bottom: 15px;">Para ativar sua conta, por favor clique <strong>aqui</strong> ou acesse:</div>
                <a href="${activationLink}" class="activate-button" style="color: #FFFFFF;">Ativar Minha Conta</a>
                
                <div class="alternative-text">
                    Ou copie e cole o link abaixo no seu navegador:
                </div>
                
                <div class="link-display">
                    ${activationLink}
                </div>
            </div>

            <div class="warning">
                <strong>Importante:</strong> Se você não se registrou no ${appConfig.displayName}, pode ignorar este email com segurança.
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
