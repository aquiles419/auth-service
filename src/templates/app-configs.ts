export interface AppConfig {
  id: string;
  name: string;
  displayName: string;
  primaryColor: string;
  secondaryColor: string;
  logo: string;
  description: string;
  welcomeTitle: string;
  welcomeMessage: string;
  footerInfo: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
    website?: string;
  };
}

export const APP_CONFIGS: Record<string, AppConfig> = {
  'axiom-portal': {
    id: 'axiom-portal',
    name: 'AxiomPortal',
    displayName: 'Axiom Portal',
    primaryColor: '#0226EA',
    secondaryColor: '#001B99',
    logo: 'AXIOM PORTAL',
    description: 'Portal principal da plataforma Axiom',
    welcomeTitle: 'Bem-vindo ao Axiom Portal!',
    welcomeMessage:
      'Obrigado por se registrar no Axiom Portal. Para completar seu cadastro e ativar sua conta, clique no botão abaixo:',
    footerInfo:
      'Enviado por Axiom Portal - Plataforma de autenticação multi-app',
    socialLinks: {
      linkedin: 'https://www.linkedin.com/company/axiom-auth',
      website: 'https://portal.axiom-auth.example.com',
    },
  },
  'axiom-admin': {
    id: 'axiom-admin',
    name: 'AxiomAdmin',
    displayName: 'Axiom Admin',
    primaryColor: '#2E7D32',
    secondaryColor: '#1B5E20',
    logo: 'AXIOM ADMIN',
    description: 'Painel administrativo da plataforma Axiom',
    welcomeTitle: 'Bem-vindo ao Axiom Admin!',
    welcomeMessage:
      'Obrigado por se registrar no Axiom Admin. Para completar seu cadastro e ativar sua conta, clique no botão abaixo:',
    footerInfo:
      'Enviado por Axiom Admin - Plataforma de autenticação multi-app',
    socialLinks: {
      linkedin: 'https://www.linkedin.com/company/axiom-auth',
    },
  },
  'axiom-connect': {
    id: 'axiom-connect',
    name: 'AxiomConnect',
    displayName: 'Axiom Connect',
    primaryColor: '#E91E63',
    secondaryColor: '#AD1457',
    logo: 'AXIOM CONNECT',
    description: 'Plataforma de conexão da Axiom',
    welcomeTitle: 'Bem-vindo ao Axiom Connect!',
    welcomeMessage:
      'Obrigado por se registrar no Axiom Connect. Para completar seu cadastro e ativar sua conta, clique no botão abaixo:',
    footerInfo:
      'Enviado por Axiom Connect - Plataforma de autenticação multi-app',
    socialLinks: {
      linkedin: 'https://www.linkedin.com/company/axiom-auth',
      website: 'https://connect.axiom-auth.example.com',
    },
  },
  'axiom-docs': {
    id: 'axiom-docs',
    name: 'AxiomDocs',
    displayName: 'Axiom Docs',
    primaryColor: '#0226EA',
    secondaryColor: '#001B99',
    logo: 'AXIOM DOCS',
    description: 'Documentação da plataforma Axiom',
    welcomeTitle: 'Bem-vindo ao Axiom Docs!',
    welcomeMessage:
      'Obrigado por se registrar no Axiom Docs. Para completar seu cadastro e ativar sua conta, clique no botão abaixo:',
    footerInfo: 'Enviado por Axiom Docs - Plataforma de autenticação multi-app',
    socialLinks: {
      linkedin: 'https://www.linkedin.com/company/axiom-auth',
      website: 'https://docs.axiom-auth.example.com',
    },
  },
};

const APP_NAME_MAPPING: Record<string, string> = {
  AxiomPortal: 'axiom-portal',
  AxiomAdmin: 'axiom-admin',
  AxiomConnect: 'axiom-connect',
  AxiomDocs: 'axiom-docs',
};

export function getAppConfig(appName: string): AppConfig {
  const configKey = APP_NAME_MAPPING[appName];
  return APP_CONFIGS[configKey];
}

export function getAppConfigByName(appName: string): AppConfig {
  const configKey = APP_NAME_MAPPING[appName];
  return APP_CONFIGS[configKey];
}
