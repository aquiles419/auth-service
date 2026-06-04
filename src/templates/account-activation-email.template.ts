import { getAppConfig, AppConfig } from './app-configs';

export interface AccountActivationEmailData {
  email: string;
  activationCode: string;
  appName: string;
  appUrl: string;
}

export function generateAccountActivationEmailTemplate(
  data: AccountActivationEmailData,
): string {
  const { email, activationCode, appName, appUrl } = data;
  const appConfig: AppConfig = getAppConfig(appName);

  const activationUrl = `${appUrl}/perfil?verify=true&token=${activationCode}`;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Language" content="pt-BR">
    <meta name="language" content="Portuguese">
    <title>Ativação de Conta - ${appConfig.displayName}</title>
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
        .activation-button {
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
        .activation-button:hover {
            background-color: ${appConfig.secondaryColor};
        }
        .code-box {
            background: linear-gradient(135deg, ${appConfig.primaryColor} 0%, ${appConfig.secondaryColor} 100%);
            color: #FFFFFF;
            padding: 30px 20px;
            border-radius: 12px;
            margin: 20px 0;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .code-label {
            font-size: 14px;
            margin-bottom: 10px;
            opacity: 0.9;
        }
        .code-number {
            font-size: 42px;
            font-weight: bold;
            letter-spacing: 8px;
            font-family: 'Courier New', monospace;
            margin: 10px 0;
        }
        .instruction-box {
            background-color: #f8f9fa;
            border: 2px solid ${appConfig.primaryColor};
            border-radius: 8px;
            padding: 20px;
            margin: 30px 0;
            text-align: left;
        }
        .instruction-title {
            font-size: 16px;
            font-weight: 600;
            color: ${appConfig.primaryColor};
            margin-bottom: 15px;
        }
        .instruction-step {
            font-size: 14px;
            color: #666;
            margin: 10px 0;
            padding-left: 25px;
            position: relative;
        }
        .instruction-step::before {
            content: "✓";
            position: absolute;
            left: 0;
            color: ${appConfig.primaryColor};
            font-weight: bold;
        }
        .warning {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px 20px;
            margin: 30px 0;
            font-size: 14px;
            color: #856404;
        }
        .success-icon {
            font-size: 64px;
            margin-bottom: 20px;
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
            <h1>Ativação de Conta</h1>
        </div>

        <!-- Content -->
        <div class="content">
            <div class="success-icon">🔐</div>
            
            <div class="greeting">
                Olá, <span class="email-highlight">${email}</span>
            </div>
            
            <div class="message">
                Recebemos sua solicitação para ativar sua conta no <strong>${appConfig.displayName}</strong>. Para completar a ativação, utilize o código abaixo ou clique no botão.
            </div>

            <div class="activation-section">
                <div style="margin-bottom: 15px;">Para ativar sua conta, clique no botão abaixo:</div>
                <a href="${activationUrl}" class="activation-button" style="color: #FFFFFF;">Ativar Minha Conta</a>
                
                <div style="margin: 30px 0; font-size: 14px; color: #666;">
                    Ou utilize o código de ativação:
                </div>
                
                <div class="code-box">
                    <div class="code-label">Código de Ativação:</div>
                    <div class="code-number">${activationCode}</div>
                </div>
            </div>

            <div class="instruction-box">
                <div class="instruction-title">Como ativar sua conta:</div>
                <div class="instruction-step">Clique no botão "Ativar Minha Conta" acima</div>
                <div class="instruction-step">Ou acesse a página de ativação e digite o código de 6 dígitos</div>
                <div class="instruction-step">Sua conta será ativada imediatamente</div>
            </div>

            <div class="warning">
                <strong>⚠️ Importante:</strong> Este código é válido por tempo limitado. Se você não solicitou esta ativação, ignore este email com segurança.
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
