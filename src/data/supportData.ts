import { SupportCenter, LegalGuideItem } from '../types';

export const OFFICIAL_NUMBERS = [
  {
    id: '180',
    number: '180',
    title: 'Central de Atendimento à Mulher',
    subtitle: 'Gratuito, anônimo e funciona 24 horas por dia em todo o Brasil',
    badge: '24 HORAS - NACIONAL',
    description: 'Recebe denúncias, orienta sobre direitos, medidas protetivas e encaminha para serviços da rede de atendimento.',
    whatsapp: '5561996565008',
    color: 'bg-purple-600 text-white',
    urgent: true
  },
  {
    id: '190',
    number: '190',
    title: 'Polícia Militar (Emergência 190)',
    subtitle: 'Acione em perigo imediato de agressão física ou ameaça direta',
    badge: 'EMERGÊNCIA IMEDIATA',
    description: 'Envio imediato de viatura para socorro e flagrante delito.',
    whatsapp: null,
    color: 'bg-rose-600 text-white',
    urgent: true
  },
  {
    id: 'deam',
    number: 'DEAM',
    title: 'Delegacia Especializada de Atendimento à Mulher',
    subtitle: 'Atendimento policial especializado e registro de Ocorrência',
    badge: 'REGISTRO & PROTEÇÃO',
    description: 'Para registrar Boletim de Ocorrência (B.O.), solicitar Medida Protetiva de Urgência e exame de corpo de delito.',
    whatsapp: null,
    color: 'bg-indigo-600 text-white',
    urgent: false
  },
  {
    id: 'cram',
    number: 'CRAM / CREAS',
    title: 'Centro de Referência de Atendimento à Mulher',
    subtitle: 'Acolhimento psicológico, social e orientação jurídica',
    badge: 'APOIO PSICOSSOCIAL',
    description: 'Atendimento gratuito com psicólogas, assistentes sociais e advogadas para fortalecimento da mulher.',
    whatsapp: null,
    color: 'bg-pink-600 text-white',
    urgent: false
  },
  {
    id: '100',
    number: '100',
    title: 'Disque 100 - Direitos Humanos',
    subtitle: 'Denúncias de violações de direitos fundamentais',
    badge: '24 HORAS',
    description: 'Recebe denúncias anônimas de violência vulnerável e discriminação.',
    whatsapp: '5561996565008',
    color: 'bg-purple-700 text-white',
    urgent: false
  },
  {
    id: '192',
    number: '192',
    title: 'SAMU - Emergência Médica',
    subtitle: 'Atendimento médico de urgência',
    badge: 'SOCORRO MÉDICO',
    description: 'Acione em caso de ferimentos, agressões físicas graves ou necessidade de transporte médico urgente.',
    whatsapp: null,
    color: 'bg-red-700 text-white',
    urgent: true
  }
];

export const SUPPORT_CENTERS: SupportCenter[] = [
  // NOVA SERRANA - MG (CIDADE PRINCIPAL)
  {
    id: 'ns-1',
    name: 'Delegacia de Polícia Civil de Nova Serrana / Atendimento à Mulher',
    category: 'DEAM',
    address: 'Rua Cel. Martinho Ferreira do Amaral, 452',
    neighborhood: 'Centro',
    city: 'Nova Serrana',
    state: 'MG',
    phone: '(37) 3226-1188',
    hours: 'Segunda a Sexta, 08h às 18h (Plantão 24h via 190 / 180)',
    lat: -19.8758,
    lng: -44.9839,
    notes: 'Unidade de Polícia Civil em Nova Serrana para registro de Boletim de Ocorrência, Medida Protetiva de Urgência e encaminhamentos.'
  },
  {
    id: 'ns-2',
    name: 'CREAS - Centro de Referência Especializado de Assistência Social (Nova Serrana)',
    category: 'CRAM',
    address: 'Rua Dimas Guimarães, 150',
    neighborhood: 'Centro',
    city: 'Nova Serrana',
    state: 'MG',
    phone: '(37) 3226-9050',
    hours: 'Segunda a Sexta, 08h às 17h',
    lat: -19.8732,
    lng: -44.9850,
    notes: 'Atendimento psicológico, social e orientação jurídica gratuita para mulheres em situação de violência em Nova Serrana.'
  },
  {
    id: 'ns-3',
    name: '60º Batalhão da Polícia Militar de Nova Serrana (Patrulha Maria da Penha)',
    category: 'DEAM',
    address: 'Rua Antônio Martins, 646',
    neighborhood: 'Centro',
    city: 'Nova Serrana',
    state: 'MG',
    phone: '(37) 3226-9400',
    hours: '24 horas',
    lat: -19.8770,
    lng: -44.9820,
    notes: 'Sede da Polícia Militar de Nova Serrana. Acione o 190 para perigo ou socorro imediato.'
  },

  // CIDADES ADJACENTES / REGIÃO CENTRO-OESTE DE MINAS
  {
    id: 'div-1',
    name: 'DEAM - Delegacia Especializada de Atendimento à Mulher - Divinópolis (~30km de Nova Serrana)',
    category: 'DEAM',
    address: 'Rua Goiás, 1985',
    neighborhood: 'Vila Regional',
    city: 'Divinópolis',
    state: 'MG',
    phone: '(37) 3221-1222',
    hours: 'Plantão Regional 24 horas',
    lat: -20.1425,
    lng: -44.8883,
    notes: 'Delegacia regional de referência no atendimento à mulher no Centro-Oeste Mineiro.'
  },
  {
    id: 'div-2',
    name: 'CREAS / CRAM Divinópolis (~30km de Nova Serrana)',
    category: 'CRAM',
    address: 'Av. Getúlio Vargas, 268',
    neighborhood: 'Centro',
    city: 'Divinópolis',
    state: 'MG',
    phone: '(37) 3229-9790',
    hours: 'Segunda a Sexta, 08h às 17h',
    lat: -20.1401,
    lng: -44.8860,
    notes: 'Suporte psicossocial e acolhimento especializado.'
  },
  {
    id: 'pm-1',
    name: 'Delegacia de Polícia Civil - Pará de Minas (~35km de Nova Serrana)',
    category: 'DEAM',
    address: 'Rua do Rosário, 305',
    neighborhood: 'Centro',
    city: 'Pará de Minas',
    state: 'MG',
    phone: '(37) 3233-0300',
    hours: 'Segunda a Sexta, 08h às 18h',
    lat: -19.8583,
    lng: -44.6067,
    notes: 'Unidade policial regional para registro de ocorrências e solicitação de proteção.'
  },
  {
    id: 'pm-2',
    name: 'CREAS Pará de Minas (Apoio à Mulher)',
    category: 'CRAM',
    address: 'Rua Doutor Francisco, 120',
    neighborhood: 'Centro',
    city: 'Pará de Minas',
    state: 'MG',
    phone: '(37) 3233-5900',
    hours: 'Segunda a Sexta, 08h às 17h',
    lat: -19.8560,
    lng: -44.6040,
    notes: 'Orientação jurídica, apoio social e escuta qualificada.'
  },
  {
    id: 'it-1',
    name: 'Delegacia da Polícia Civil - Itaúna (~40km de Nova Serrana)',
    category: 'DEAM',
    address: 'Rua Getúlio Vargas, 800',
    neighborhood: 'Centro',
    city: 'Itaúna',
    state: 'MG',
    phone: '(37) 3241-1188',
    hours: 'Segunda a Sexta, 08h às 18h',
    lat: -20.0750,
    lng: -44.5760,
    notes: 'Atendimento e proteção às vítimas de violência doméstica em Itaúna e região.'
  },
  {
    id: 'bd-1',
    name: 'Delegacia da Polícia Civil - Bom Despacho (~45km de Nova Serrana)',
    category: 'DEAM',
    address: 'Rua Faustino Assunção, 250',
    neighborhood: 'Centro',
    city: 'Bom Despacho',
    state: 'MG',
    phone: '(37) 3521-1288',
    hours: 'Segunda a Sexta, 08h às 18h',
    lat: -19.7360,
    lng: -45.2530,
    notes: 'Delegacia regional cobrindo Bom Despacho e municípios do entorno.'
  },
  {
    id: 'pt-1',
    name: 'Delegacia de Polícia Civil - Pitangui (~35km de Nova Serrana)',
    category: 'DEAM',
    address: 'Praça Prefeito Agostinho, 50',
    neighborhood: 'Centro',
    city: 'Pitangui',
    state: 'MG',
    phone: '(37) 3271-1199',
    hours: 'Segunda a Sexta, 08h às 18h',
    lat: -19.6820,
    lng: -44.8920,
    notes: 'Atendimento e registro de Ocorrência na comarca de Pitangui.'
  },
  {
    id: 'mg-1',
    name: 'Casa da Mulher Mineira / DEAM Belo Horizonte (Referência Estadual)',
    category: 'DEAM',
    address: 'Av. Barbacena, 288',
    neighborhood: 'Barro Preto',
    city: 'Belo Horizonte',
    state: 'MG',
    phone: '(31) 3330-5700',
    hours: 'Plantão 24 horas',
    lat: -19.9248,
    lng: -43.9515,
    notes: 'Central de atendimento de referência estadual e proteção emergencial 24h em Minas Gerais.'
  },
  {
    id: 'sp-1',
    name: '1ª DEAM - Delegacia da Mulher Centro (São Paulo)',
    category: 'DEAM',
    address: 'Rua Bittencourt Rodrigues, 200',
    neighborhood: 'Sé',
    city: 'São Paulo',
    state: 'SP',
    phone: '(11) 3242-1590',
    hours: '24 horas',
    lat: -23.5489,
    lng: -46.6338,
    notes: 'Atendimento 24h para registro de BO e pedido de Medida Protetiva.'
  },
  {
    id: 'rj-1',
    name: 'DEAM Centro (Rio de Janeiro)',
    category: 'DEAM',
    address: 'Rua Visconde do Rio Branco, 12',
    neighborhood: 'Centro',
    city: 'Rio de Janeiro',
    state: 'RJ',
    phone: '(21) 2332-9994',
    hours: '24 horas',
    lat: -22.9068,
    lng: -43.1813,
    notes: 'Plantão permanente 24h.'
  },
  {
    id: 'df-1',
    name: '1ª DEAM Brasília (Asa Sul)',
    category: 'DEAM',
    address: 'EQS 204/205, Lote 1',
    neighborhood: 'Asa Sul',
    city: 'Brasília',
    state: 'DF',
    phone: '(61) 3207-6172',
    hours: '24 horas',
    lat: -15.8078,
    lng: -47.8897
  }
];

export const LEGAL_GUIDES: LegalGuideItem[] = [
  {
    id: 'medida-protetiva',
    title: 'Medidas Protetivas de Urgência',
    badge: 'PROTEÇÃO LEGAL',
    category: 'MEDIDA_PROTETIVA',
    summary: 'Ordens judiciais imediatas para afastar o agressor e garantir a segurança da mulher e dos filhos.',
    details: [
      'Não precisa de advogado para solicitar inicialmente na Delegacia da Mulher (DEAM) ou no Juizado.',
      'O juiz deve analisar o pedido no prazo de até 48 horas.',
      'Afastamento imediato do agressor do lar ou local de convivência.',
      'Proibição do agressor de se aproximar da mulher, familiares e testemunhas (limite mínimo de distância).',
      'Proibição de qualquer contato por ligação, mensagem de WhatsApp ou redes sociais.',
      'Pode incluir suspensão da posse ou porte de armas do agressor.'
    ],
    actionTips: [
      'Guarde print das mensagens de ameaça, áudios e histórico de chamadas.',
      'Mantenha uma cópia da decisão judicial da Medida Protetiva sempre com você ou no celular em arquivo seguro.',
      'Se o agressor descumprir a medida, chame a Polícia Militar imediatamente pelo 190. O descumprimento é crime inafiançável.'
    ]
  },
  {
    id: 'tipos-violencia',
    title: 'Tipos de Violência (Lei Maria da Penha)',
    badge: 'DIREITOS & LEI 11.340',
    category: 'DIREITOS',
    summary: 'Conheça as 5 formas de violência doméstica previstas em lei que configuram crime.',
    details: [
      'Violência Física: Qualquer conduta que ofenda a integridade ou saúde corporal (tapas, empurrões, puxões de cabelo, queimaduras, espancamento).',
      'Violência Psicológica: Humilhações, chantagens, controle de passos, isolamento de amigos/família, proibir de trabalhar ou estudar, xingamentos constantes.',
      'Violência Sexual: Forçar presenciar ou manter relação sexual não desejada mediante intimidação, ameaça ou uso da força.',
      'Violência Patrimonial: Retenção, subtração, destruição parcial ou total de objetos pessoais, instrumentos de trabalho, documentos, bens ou valores.',
      'Violência Moral: Calúnia, injúria ou difamação (espalhar mentiras, inventar histórias para prejudicar a reputação).'
    ],
    actionTips: [
      'Reconhecer que a violência psicológica e moral também é crime é o primeiro passo para buscar ajuda.',
      'Você não está sozinha e a culpa NUNCA é da vítima.'
    ]
  },
  {
    id: 'plano-seguranca',
    title: 'Plano de Segurança Pessoal e Discreto',
    badge: 'ESTRATÉGIA DE PROTEÇÃO',
    category: 'PLANO_SEGURANCA',
    summary: 'Passos estratégicos sigilosos para se proteger antes, durante e após momentos de crise.',
    details: [
      'Crie uma palavra-chave ou código secreto com vizinha/parente de confiança para indicar perigo (Ex: "Esqueci a chave do portão").',
      'Mantenha uma bolsa de emergência escondida com documentos (RG, CPF, certidão dos filhos), dinheiro/cartão, remédios e chave reserva.',
      'Identifique saídas de emergência e evite cômodos sem saída fácil (como banheiro ou cozinha com objetos cortantes) durante discussões.',
      'Salve os contatos de emergência (180, 190 e contatos de confiança) no seu telefone com nomes discretos.',
      'Aprenda a ativar o Botão de Pânico silencioso deste aplicativo rapidamente.'
    ],
    actionTips: [
      'Memorize pelo menos 2 números de telefone de confiança caso fique sem o seu celular.',
      'Mantenha a localização do celular ativada quando sentir risco.'
    ]
  },
  {
    id: 'ciclo-violencia',
    title: 'Ciclo da Violência Doméstica',
    badge: 'ENTENDA O CICLO',
    category: 'CICLO_VIOLENCIA',
    summary: 'Entenda a dinâmica repetitiva da violência doméstica para quebrar o ciclo com segurança.',
    details: [
      'Fase 1 - Aumento da Tensão: Irritabilidade do agressor, crises de ciúmes, ameaças veladas, destruição de objetos.',
      'Fase 2 - Explosão / Agressão: Episódio agudo de violência física, verbal, psicológica ou sexual. Sensação de desespero da vítima.',
      'Fase 3 - Lua de Mel (Arrependimento): O agressor se mostra arrependido, pede perdão, promete mudar, dá presentes e se faz de vítima. A tensão diminui temporariamente até recomeçar.'
    ],
    actionTips: [
      'Com o tempo, a fase de "lua de mel" encurta e as agressões tornam-se mais frequentes e graves.',
      'Buscar a rede de apoio (CRAM / DEAM) durante qualquer fase ajuda a planejar uma saída segura.'
    ]
  }
];
