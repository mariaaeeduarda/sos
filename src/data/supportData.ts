import { SupportCenter, LegalGuideItem } from '../types';

export const SUPPORT_CENTERS_DATA: SupportCenter[] = [
  {
    id: 'deam-sp-centro',
    name: '1ª DEAM - Delegacia de Defesa da Mulher (Centro)',
    category: 'DEAM',
    address: 'Rua Dr. Bittencourt Rodrigues, 200',
    neighborhood: 'Sé',
    city: 'São Paulo',
    state: 'SP',
    phone: '(11) 3241-3325',
    whatsapp: '11999991190',
    hours: '24 Horas',
    isOpen24h: true,
    lat: -23.5489,
    lng: -46.6388,
    notes: 'Plantão presencial ininterrupto e atendimento online da mulher.'
  },
  {
    id: 'cram-sp-maria-penha',
    name: 'Centro de Referência da Mulher Maria de Lourdes',
    category: 'CRAM',
    address: 'Rua Líbero Badaró, 119',
    neighborhood: 'Centro Histórico',
    city: 'São Paulo',
    state: 'SP',
    phone: '(11) 3241-1180',
    whatsapp: '11987654321',
    hours: 'Seg a Sex: 08:00 às 18:00',
    isOpen24h: false,
    lat: -23.5456,
    lng: -46.6362,
    notes: 'Acolhimento psicológico, social e jurídico gratuito.'
  },
  {
    id: 'deam-rj-centro',
    name: 'DEAM - Centro / Rio de Janeiro',
    category: 'DEAM',
    address: 'Rua Visconde do Rio Branco, 12',
    neighborhood: 'Centro',
    city: 'Rio de Janeiro',
    state: 'RJ',
    phone: '(21) 2332-9960',
    whatsapp: '21988881900',
    hours: '24 Horas',
    isOpen24h: true,
    lat: -22.9068,
    lng: -43.1729,
    notes: 'Atendimento e registro de ocorrência com plantão permanente.'
  },
  {
    id: 'cram-rj-chiquinha',
    name: 'CIAM Chiquinha Gonzaga',
    category: 'CRAM',
    address: 'Rua Benedito Hipólito, 125',
    neighborhood: 'Praça Onze',
    city: 'Rio de Janeiro',
    state: 'RJ',
    phone: '(21) 2292-8947',
    hours: 'Seg a Sex: 09:00 às 17:00',
    isOpen24h: false,
    lat: -22.9102,
    lng: -43.1954,
    notes: 'Equipe multidisciplinar e assistência social especializada.'
  },
  {
    id: 'deam-mg-bh',
    name: 'Delegacia Especializada de Atendimento à Mulher BH',
    category: 'DEAM',
    address: 'Av. Barbacena, 288',
    neighborhood: 'Barro Preto',
    city: 'Belo Horizonte',
    state: 'MG',
    phone: '(31) 3330-1880',
    hours: '24 Horas',
    isOpen24h: true,
    lat: -19.9238,
    lng: -43.9517,
    notes: 'Plantão 24h para flagrantes e medidas protetivas de urgência.'
  },
  {
    id: 'deam-ba-ssa',
    name: 'DEAM Salvador - Brotas',
    category: 'DEAM',
    address: 'Rua Padre Luiz Filgueiras, s/n',
    neighborhood: 'Engenho Velho de Brotas',
    city: 'Salvador',
    state: 'BA',
    phone: '(71) 3116-7000',
    hours: '24 Horas',
    isOpen24h: true,
    lat: -12.9878,
    lng: -38.4984,
    notes: 'Plantão integrado da Polícia Civil.'
  },
  {
    id: 'defensoria-mulher-nudem',
    name: 'NUDEM - Núcleo de Defesa dos Direitos da Mulher',
    category: 'DEFENSORIA',
    address: 'Atendimento Estadual / Defensoria Pública',
    neighborhood: 'Sede Geral',
    city: 'Nacional / Capitais',
    state: 'BR',
    phone: 'Disque 129',
    hours: 'Seg a Sex: 09:00 às 17:00',
    isOpen24h: false,
    lat: -23.5505,
    lng: -46.6333,
    notes: 'Orientação jurídica gratuita e requerimento de medidas protetivas.'
  },
  {
    id: 'hospital-perola-byington',
    name: 'Hospital Pérola Byington - Atenção à Saúde da Mulher',
    category: 'HOSPITAL',
    address: 'Av. Brigadeiro Luís Antônio, 683',
    neighborhood: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
    phone: '(11) 3248-8000',
    hours: '24 Horas (Pronto Socorro)',
    isOpen24h: true,
    lat: -23.5583,
    lng: -46.6450,
    notes: 'Referência em acolhimento e profilaxia de violência sexual e emergência médica.'
  }
];

export const LEGAL_GUIDES_DATA: LegalGuideItem[] = [
  {
    id: 'medida-protetiva',
    title: 'Medida Protetiva de Urgência',
    badge: 'Lei Maria da Penha (Art. 22)',
    summary: 'Afastamento do agressor, proibição de contato/aproximação e proteção imediata.',
    category: 'MEDIDA_PROTETIVA',
    details: [
      'Pode ser requerida diretamente na Delegacia (DEAM ou Comum) ou pela Defensoria Pública.',
      'O juiz deve analisar e conceder a medida no prazo legal de até 48 horas.',
      'Não é obrigatório ter advogado para solicitar na delegacia.',
      'O descumprimento de medida protetiva é crime inafiançável na delegacia com pena de prisão.'
    ],
    actionTips: [
      'Guarde cópia da decisão judicial no celular e com alguém de confiança.',
      'Caso o agressor descumpra, ligue 190 imediatamente.'
    ]
  },
  {
    id: 'tipos-de-violencia',
    title: '5 Formas de Violência Doméstica',
    badge: 'Conheça seus Direitos',
    summary: 'A violência vai muito além da agressão física. Reconheça todos os sinais.',
    category: 'DIREITOS',
    details: [
      'Violência Física: Qualquer conduta que ofenda integridade ou saúde corporal.',
      'Violência Psicológica: Ameaça, humilhação, chantagem, isolamento, xingamentos, perseguição (stalking).',
      'Violência Sexual: Forçar relações sexuais, impedir contracepção ou obrigar a atos sem consentimento.',
      'Violência Patrimonial: Reter dinheiro, destruir celular/documentos, quebrar objetos de trabalho.',
      'Violência Moral: Calúnia, difamação e injúria (acusações falsas, ofensas à reputação).'
    ],
    actionTips: [
      'Documente prints de conversas, áudios e comprovantes com segurança.',
      'Relate a profissionais de saúde e delegacia todos os tipos ocorridos.'
    ]
  },
  {
    id: 'plano-seguranca',
    title: 'Plano de Segurança e Emergência Pessoal',
    badge: 'Prevenção & Fuga Segura',
    summary: 'Passo a passo estratégico caso você precise sair de casa com rapidez.',
    category: 'PLANO_SEGURANCA',
    details: [
      'Deixe uma bolsa discreta na casa de uma amiga ou familiar de confiança com: cópia de RG/CPF, certidão dos filhos, cartão do SUS e chaves reserva.',
      'Mantenha seu celular sempre carregado e com créditos/bateria.',
      'Combine uma palavra-código secreta com suas amigas para que saibam quando chamar a polícia.',
      'Memorize os telefones de emergência: 190 (Polícia) e 180 (Central da Mulher).'
    ],
    actionTips: [
      'Cadastre no mínimo 2 pessoas de total confiança no Círculo deste app.',
      'Utilize o modo de camuflagem de Calculadora ou Receitas se desconfiar que seu celular é vistoriado.'
    ]
  },
  {
    id: 'ciclo-violencia',
    title: 'Entenda o Ciclo da Violência',
    badge: 'Fases da Relação Abusiva',
    summary: 'A violência doméstica costuma ser cíclica e se repetir em intensidade crescente.',
    category: 'CICLO_VIOLENCIA',
    details: [
      'Fase 1 - Aumento da Tensão: Irritabilidade, crises de ciúmes, acessos de raiva e ameaças verbais.',
      'Fase 2 - Ato de Violência / Explosão: Agressão verbal intensa, violência física, destruição de bens.',
      'Fase 3 - Lua de Mel / Reconciliação: Pedidos de desculpas, promessas de mudança, presentes, arrependimento aparente.',
      'Com o tempo, a fase de lua de mel encurta e a violência recomeça com maior gravidade.'
    ],
    actionTips: [
      'Procure apoio psicológico em um CRAM ou UBS para fortalecer sua rede de apoio.',
      'Você não tem culpa das atitudes do agressor.'
    ]
  }
];
