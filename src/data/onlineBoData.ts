export interface StateBoPortal {
  uf: string;
  stateName: string;
  region: 'Sudeste' | 'Sul' | 'Nordeste' | 'Centro-Oeste' | 'Norte';
  policeName: string;
  portalName: string;
  url: string;
  hasUrgentProtectiveMeasure: boolean;
  protectiveMeasureNotes: string;
  description: string;
  emergencyPhone: string;
  centroid: { lat: number; lng: number };
  officialAgencyPortal?: string;
  hasOnlineService?: boolean;
}

export const STATE_BO_PORTALS: Record<string, StateBoPortal> = {
  SP: {
    uf: 'SP',
    stateName: 'São Paulo',
    region: 'Sudeste',
    policeName: 'Polícia Civil do Estado de São Paulo (PCSP)',
    portalName: 'Delegacia Eletrônica da Mulher SP',
    url: 'https://www.delegaciaeletronica.policiacivil.sp.gov.br/ssp-de-cidadao/pages/mulher',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Permite solicitar Medida Protetiva de Urgência 100% online.',
    description: 'Atendimento digital 24h oficial da Polícia Civil de SP com canal dedicado para violência doméstica e familiar.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -23.5505, lng: -46.6333 },
  },
  RJ: {
    uf: 'RJ',
    stateName: 'Rio de Janeiro',
    region: 'Sudeste',
    policeName: 'Polícia Civil do Estado do Rio de Janeiro (PCERJ)',
    portalName: 'Delegacia Online PCERJ — Dedicada Mulher',
    url: 'https://delegaciaonline.pcrj.rj.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Registro imediato com encaminhamento para DEAM e rede de proteção.',
    description: 'Portal oficial da Polícia Civil do RJ para registro de ocorrências e acolhimento especializado.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -22.9068, lng: -43.1729 },
  },
  MG: {
    uf: 'MG',
    stateName: 'Minas Gerais',
    region: 'Sudeste',
    policeName: 'Polícia Civil de Minas Gerais (PCMG)',
    portalName: 'Delegacia Virtual de Minas Gerais (PCMG)',
    url: 'https://delegaciavirtual.sids.mg.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Canal oficial da PCMG/SIDS para registro de ocorrências, violência doméstica e solicitação de proteção.',
    description: 'Plataforma oficial da Polícia Civil de Minas Gerais (PCMG) para registro imediato de B.O. online e atendimento de violência doméstica.',
    emergencyPhone: '190 / 180 / 197',
    centroid: { lat: -19.9167, lng: -43.9345 },
  },
  RS: {
    uf: 'RS',
    stateName: 'Rio Grande do Sul',
    region: 'Sul',
    policeName: 'Polícia Civil do Rio Grande do Sul (PCRS)',
    portalName: 'Delegacia Online da Mulher RS',
    url: 'https://www.delegaciaonline.rs.gov.br/dol/#!/mulher',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Solicitação digital de Medida Protetiva de Urgência no ato do B.O.',
    description: 'Ambiente exclusivo e humanizado da Polícia Civil gaúcha para acolhimento e proteção de mulheres.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -30.0346, lng: -51.2177 },
  },
  PR: {
    uf: 'PR',
    stateName: 'Paraná',
    region: 'Sul',
    policeName: 'Polícia Civil do Paraná (PCPR)',
    portalName: 'Delegacia Eletrônica do Paraná (PCPR)',
    url: 'https://www.delegaciaeletronica.pr.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Opção dedicada para crimes de violência contra a mulher e medidas de proteção.',
    description: 'Atendimento oficial online da PCPR com acompanhamento do protocolo via internet.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -25.4284, lng: -49.2733 },
  },
  SC: {
    uf: 'SC',
    stateName: 'Santa Catarina',
    region: 'Sul',
    policeName: 'Polícia Civil de Santa Catarina (PCSC)',
    portalName: 'Delegacia Virtual de Santa Catarina',
    url: 'https://delegaciavirtual.sc.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Atendimento especializado DPCAMI e medida protetiva online.',
    description: 'Canal seguro da PCSC com validação oficial e sigilo das informações registradas.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -27.5954, lng: -48.5480 },
  },
  BA: {
    uf: 'BA',
    stateName: 'Bahia',
    region: 'Nordeste',
    policeName: 'Polícia Civil da Bahia (PCBA)',
    portalName: 'Delegacia Virtual da Bahia (PCBA)',
    url: 'https://delegaciavirtual.sinesp.gov.br/portal/comunicacaofato/ba/orientacoes',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Encaminhamento prioritário para as DEAMs do estado da Bahia.',
    description: 'Portal oficial da Polícia Civil baiana para registro ágil de ocorrências sem sair de casa.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -12.9777, lng: -38.5016 },
  },
  DF: {
    uf: 'DF',
    stateName: 'Distrito Federal',
    region: 'Centro-Oeste',
    policeName: 'Polícia Civil do Distrito Federal (PCDF)',
    portalName: 'Delegacia Eletrônica PCDF — Maria da Penha',
    url: 'https://delegaciaeletronica.pcdf.df.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Pedido de Medida Protetiva de Urgência online com acompanhamento judicial.',
    description: 'Sistema pioneiro da PCDF com integração direta às DEAMs de Brasília e Ceilândia.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -15.7975, lng: -47.8919 },
  },
  CE: {
    uf: 'CE',
    stateName: 'Ceará',
    region: 'Nordeste',
    policeName: 'Polícia Civil do Estado do Ceará (PCCE)',
    portalName: 'Delegacia Eletrônica do Ceará (Deletron)',
    url: 'https://www.delegaciaeletronica.ce.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Opção de registrar ocorrência na Lei Maria da Penha com suporte online.',
    description: 'Deletron Mulher da Polícia Civil do Ceará com atendimento para Fortaleza e interior.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -3.7172, lng: -38.5433 },
  },
  PE: {
    uf: 'PE',
    stateName: 'Pernambuco',
    region: 'Nordeste',
    policeName: 'Polícia Civil de Pernambuco (PCPE)',
    portalName: 'Delegacia pela Internet PCPE',
    url: 'https://servicos.sds.pe.gov.br/delegacia/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Canal para comunicação de violência contra a mulher e apoio institucional.',
    description: 'Serviço da Secretaria de Defesa Social e Polícia Civil de Pernambuco disponível 24 horas.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -8.0476, lng: -34.8770 },
  },
  GO: {
    uf: 'GO',
    stateName: 'Goiás',
    region: 'Centro-Oeste',
    policeName: 'Polícia Civil do Estado de Goiás (PCGO)',
    portalName: 'RAI Virtual — Polícia Civil de Goiás',
    url: 'https://raivirtual.ssp.go.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Comunicação de violência doméstica e familiar com encaminhamento imediato.',
    description: 'Plataforma oficial da SSP/PCGO para acolhimento e registro rápido de ocorrências.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -16.6869, lng: -49.2648 },
  },
  ES: {
    uf: 'ES',
    stateName: 'Espírito Santo',
    region: 'Sudeste',
    policeName: 'Polícia Civil do Espírito Santo (PCES)',
    portalName: 'Delegacia Online Espírito Santo (PCES)',
    url: 'https://delegaciaonline.sesp.es.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Opção de registro de ameaça, lesão e violência doméstica.',
    description: 'Sistema oficial da Secretaria de Segurança Pública e PCES com emissão imediata de protocolo.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -20.3155, lng: -40.3128 },
  },
  MA: {
    uf: 'MA',
    stateName: 'Maranhão',
    region: 'Nordeste',
    policeName: 'Polícia Civil do Maranhão (PCMA)',
    portalName: 'Delegacia Online do Maranhão (PCMA)',
    url: 'https://delegaciaonline.policiacivil.ma.gov.br/',
    hasUrgentProtectiveMeasure: false,
    protectiveMeasureNotes: 'Registro do B.O. online com encaminhamento para a DEAM mais próxima.',
    description: 'Portal oficial da PCMA para registro e acompanhamento de boletins de ocorrência.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -2.5307, lng: -44.3068 },
  },
  PB: {
    uf: 'PB',
    stateName: 'Paraíba',
    region: 'Nordeste',
    policeName: 'Polícia Civil da Paraíba (PCPB)',
    portalName: 'Delegacia Online da Paraíba (PCPB)',
    url: 'https://delegaciaonline.pb.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Integração com a rede DEAM e órgãos de acolhimento do estado.',
    description: 'Serviço da Polícia Civil da Paraíba para comunicação de fatos delituosos pela internet.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -7.1195, lng: -34.8450 },
  },
  RN: {
    uf: 'RN',
    stateName: 'Rio Grande do Norte',
    region: 'Nordeste',
    policeName: 'Polícia Civil do Rio Grande do Norte (PCRN)',
    portalName: 'Delegacia Virtual do RN (PCRN)',
    url: 'https://delegaciavirtual.sinesp.gov.br/portal/comunicacaofato/rn/orientacoes',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Registro oficial de violência doméstica pela plataforma Sinesp do Ministério da Justiça.',
    description: 'Ambiente oficial da PCRN para todo o estado do Rio Grande do Norte.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -5.7945, lng: -35.2110 },
  },
  AL: {
    uf: 'AL',
    stateName: 'Alagoas',
    region: 'Nordeste',
    policeName: 'Polícia Civil de Alagoas (PCAL)',
    portalName: 'Delegacia Virtual de Alagoas (PCAL)',
    url: 'https://delegaciavirtual.sinesp.gov.br/portal/comunicacaofato/al/orientacoes',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Encaminhamento às delegacias especializadas da capital e interior.',
    description: 'Portal oficial para registro seguro de ocorrências e denúncias no estado de Alagoas.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -9.6498, lng: -35.7089 },
  },
  SE: {
    uf: 'SE',
    stateName: 'Sergipe',
    region: 'Nordeste',
    policeName: 'Polícia Civil de Sergipe (PCSE)',
    portalName: 'Delegacia Virtual de Sergipe (DAGV/PCSE)',
    url: 'https://delegaciavirtual.sinesp.gov.br/portal/comunicacaofato/se/orientacoes',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Atendimento interligado ao Departamento de Atendimento a Grupos Vulneráveis (DAGV).',
    description: 'Canal oficial da Secretaria de Segurança de Sergipe para ocorrências 24h.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -10.9472, lng: -37.0731 },
  },
  PI: {
    uf: 'PI',
    stateName: 'Piauí',
    region: 'Nordeste',
    policeName: 'Polícia Civil do Piauí (PCPI)',
    portalName: 'Delegacia Eletrônica do Piauí (PCPI)',
    url: 'https://delegaciavirtual.sinesp.gov.br/portal/comunicacaofato/pi/orientacoes',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Acolhimento de ocorrências com direcionamento à rede de proteção à mulher.',
    description: 'Plataforma oficial da PCPI para agilizar a emissão de boletins de ocorrência pela internet.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -5.0920, lng: -42.8038 },
  },
  PA: {
    uf: 'PA',
    stateName: 'Pará',
    region: 'Norte',
    policeName: 'Polícia Civil do Estado do Pará (PCPA)',
    portalName: 'Delegacia Virtual do Pará (PCPA)',
    url: 'https://delegaciavirtual.pa.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Registro de ameaças, violência doméstica e solicitação de atendimento.',
    description: 'Sistema da PCPA com suporte para municípios de todas as regiões do Pará.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -1.4558, lng: -48.5039 },
  },
  AM: {
    uf: 'AM',
    stateName: 'Amazonas',
    region: 'Norte',
    policeName: 'Polícia Civil do Amazonas (PCAM)',
    portalName: 'Delegacia Interativa do Amazonas (PCAM)',
    url: 'https://delegaciainterativa.am.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Opção específica para crimes contra a mulher com suporte 24h.',
    description: 'Delegacia Interativa da PCAM com validação eletrônica e despacho para a DEAM.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -3.1190, lng: -60.0217 },
  },
  MT: {
    uf: 'MT',
    stateName: 'Mato Grosso',
    region: 'Centro-Oeste',
    policeName: 'Polícia Civil de Mato Grosso (PCMT)',
    portalName: 'Delegacia Virtual de Mato Grosso (PCMT)',
    url: 'https://portal.sesp.mt.gov.br/delegacia-web/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Canal de atendimento com encaminhamento para a Delegacia da Mulher.',
    description: 'Portal oficial da SESP/PCMT com registro online de ocorrências em todo o território mato-grossense.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -15.6014, lng: -56.0979 },
  },
  MS: {
    uf: 'MS',
    stateName: 'Mato Grosso do Sul',
    region: 'Centro-Oeste',
    policeName: 'Polícia Civil de Mato Grosso do Sul (PCMS)',
    portalName: 'Delegacia Virtual MS (DEVIR / PCMS)',
    url: 'http://devir.pc.ms.gov.br/',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Direcionamento direto às delegacias especializadas do MS.',
    description: 'Sistema oficial da PCMS para registro e consulta de boletins de ocorrência.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -20.4697, lng: -54.6201 },
  },
  RO: {
    uf: 'RO',
    stateName: 'Rondônia',
    region: 'Norte',
    policeName: 'Polícia Civil de Rondônia (PCRO)',
    portalName: 'Delegacia Virtual de Rondônia (PCRO)',
    url: 'https://delegaciavirtual.sinesp.gov.br/portal/comunicacaofato/ro/orientacoes',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Comunicação oficial e sigilosa de violência doméstica via Sinesp.',
    description: 'Portal oficial da PCRO para atendimento célere a vítimas de crimes em Rondônia.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -8.7619, lng: -63.9039 },
  },
  AC: {
    uf: 'AC',
    stateName: 'Acre',
    region: 'Norte',
    policeName: 'Polícia Civil do Estado do Acre (PCAC)',
    portalName: 'Delegacia Virtual do Acre (PCAC)',
    url: 'https://delegaciavirtual.sinesp.gov.br/portal/comunicacaofato/ac/orientacoes',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Encaminhamento às delegacias especializadas e rede de apoio do Acre.',
    description: 'Sistema seguro de registro de ocorrências para os 22 municípios acreanos.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -9.9754, lng: -67.8249 },
  },
  TO: {
    uf: 'TO',
    stateName: 'Tocantins',
    region: 'Norte',
    policeName: 'Polícia Civil do Tocantins (PCTO)',
    portalName: 'Delegacia Virtual do Tocantins (PCTO)',
    url: 'https://delegaciavirtual.sinesp.gov.br/portal/comunicacaofato/to/orientacoes',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Integração estadual com a rede de proteção e DEAMs do Tocantins.',
    description: 'Canal oficial da SSP/PCTO para comunicação de ocorrências online.',
    emergencyPhone: '190 / 180',
    centroid: { lat: -10.1844, lng: -48.3336 },
  },
  AP: {
    uf: 'AP',
    stateName: 'Amapá',
    region: 'Norte',
    policeName: 'Polícia Civil do Amapá (PCAP)',
    portalName: 'Delegacia Virtual do Amapá (DCCM / PCAP)',
    url: 'https://delegaciavirtual.sinesp.gov.br/portal/comunicacaofato/ap/orientacoes',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Direcionamento prioritário à Delegacia de Crimes Contra a Mulher (DCCM).',
    description: 'Ambiente oficial da PCAP para registro seguro e rápido de ocorrências no Amapá.',
    emergencyPhone: '190 / 180',
    centroid: { lat: 0.0389, lng: -51.0664 },
  },
  RR: {
    uf: 'RR',
    stateName: 'Roraima',
    region: 'Norte',
    policeName: 'Polícia Civil de Roraima (PCRR)',
    portalName: 'Delegacia Virtual de Roraima (PCRR)',
    url: 'https://delegaciavirtual.sinesp.gov.br/portal/comunicacaofato/rr/orientacoes',
    hasUrgentProtectiveMeasure: true,
    protectiveMeasureNotes: 'Suporte às vítimas e conexão com a DEAM Boa Vista e DEAMs do interior.',
    description: 'Plataforma oficial da PCRR para registro eletrônico de crimes e pedidos de auxílio.',
    emergencyPhone: '190 / 180',
    centroid: { lat: 2.8235, lng: -60.6758 },
  },
};

export const NATIONAL_SINESP_PORTAL: StateBoPortal = {
  uf: 'BR',
  stateName: 'Território Nacional (Sinesp)',
  region: 'Centro-Oeste',
  policeName: 'Ministério da Justiça e Segurança Pública — Sinesp Cidadão',
  portalName: 'Delegacia Virtual Federal (Sinesp / Devir)',
  url: 'https://delegaciavirtual.sinesp.gov.br/portal/',
  hasUrgentProtectiveMeasure: true,
  protectiveMeasureNotes: 'Plataforma oficial do Governo Federal integrada às Polícias Civis de todo o Brasil.',
  description: 'Válido para qualquer município do Brasil: registro imediato de Boletim de Ocorrência e comunicação de violência doméstica.',
  emergencyPhone: 'Disque 180 / 190',
  centroid: { lat: -15.7975, lng: -47.8919 },
};

// Calculate distance in KM between 2 coordinates
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Clean string for fuzzy matching (removes accents, spaces, uppercase)
function cleanString(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
}

const STATE_NAMES_MAP: Record<string, string> = {
  'SAO PAULO': 'SP',
  'RIO DE JANEIRO': 'RJ',
  'MINAS GERAIS': 'MG',
  'RIO GRANDE DO SUL': 'RS',
  'PARANA': 'PR',
  'SANTA CATARINA': 'SC',
  'BAHIA': 'BA',
  'DISTRITO FEDERAL': 'DF',
  'CEARA': 'CE',
  'PERNAMBUCO': 'PE',
  'GOIAS': 'GO',
  'ESPIRITO SANTO': 'ES',
  'MARANHAO': 'MA',
  'PARAIBA': 'PB',
  'RIO GRANDE DO NORTE': 'RN',
  'ALAGOAS': 'AL',
  'SERGIPE': 'SE',
  'PIAUI': 'PI',
  'PARA': 'PA',
  'AMAZONAS': 'AM',
  'MATO GROSSO': 'MT',
  'MATO GROSSO DO SUL': 'MS',
  'RONDONIA': 'RO',
  'ACRE': 'AC',
  'TOCANTINS': 'TO',
  'AMAPA': 'AP',
  'RORAIMA': 'RR',
};

const BRAZIL_STATE_BOUNDS: Record<string, { minLat: number; maxLat: number; minLng: number; maxLng: number }> = {
  SP: { minLat: -25.35, maxLat: -19.78, minLng: -53.11, maxLng: -44.16 },
  RJ: { minLat: -23.37, maxLat: -20.76, minLng: -44.89, maxLng: -40.96 },
  MG: { minLat: -22.92, maxLat: -14.23, minLng: -51.08, maxLng: -39.86 },
  RS: { minLat: -33.75, maxLat: -27.08, minLng: -57.65, maxLng: -49.69 },
  PR: { minLat: -26.72, maxLat: -22.52, minLng: -54.62, maxLng: -48.02 },
  SC: { minLat: -29.36, maxLat: -25.96, minLng: -53.84, maxLng: -48.33 },
  BA: { minLat: -18.35, maxLat: -8.53, minLng: -46.62, maxLng: -37.35 },
  DF: { minLat: -16.05, maxLat: -15.50, minLng: -48.29, maxLng: -47.31 },
  ES: { minLat: -21.31, maxLat: -17.89, minLng: -41.88, maxLng: -39.67 },
  GO: { minLat: -19.50, maxLat: -12.40, minLng: -53.25, maxLng: -45.91 },
  CE: { minLat: -7.86, maxLat: -2.78, minLng: -41.42, maxLng: -37.25 },
  PE: { minLat: -9.48, maxLat: -7.16, minLng: -41.36, maxLng: -34.79 },
  MA: { minLat: -10.26, maxLat: -1.05, minLng: -48.76, maxLng: -41.80 },
  PB: { minLat: -8.30, maxLat: -6.03, minLng: -38.77, maxLng: -34.79 },
  RN: { minLat: -6.98, maxLat: -4.83, minLng: -38.58, maxLng: -34.97 },
  AL: { minLat: -10.50, maxLat: -8.81, minLng: -38.24, maxLng: -35.15 },
  SE: { minLat: -11.57, maxLat: -9.52, minLng: -38.05, maxLng: -36.40 },
  PI: { minLat: -10.93, maxLat: -2.75, minLng: -45.99, maxLng: -40.37 },
  PA: { minLat: -9.85, maxLat: 2.59, minLng: -58.90, maxLng: -46.06 },
  AM: { minLat: -9.82, maxLat: 2.25, minLng: -73.80, maxLng: -56.10 },
  MT: { minLat: -18.04, maxLat: -7.35, minLng: -61.63, maxLng: -50.22 },
  MS: { minLat: -24.07, maxLat: -17.17, minLng: -58.17, maxLng: -50.92 },
  RO: { minLat: -13.69, maxLat: -7.97, minLng: -66.81, maxLng: -59.77 },
  AC: { minLat: -11.15, maxLat: -7.12, minLng: -73.99, maxLng: -66.62 },
  TO: { minLat: -13.47, maxLat: -5.17, minLng: -50.74, maxLng: -45.69 },
  AP: { minLat: -1.24, maxLat: 4.44, minLng: -54.88, maxLng: -49.88 },
  RR: { minLat: -1.58, maxLat: 5.27, minLng: -64.83, maxLng: -58.89 },
};

export interface DetectStateResult {
  portal: StateBoPortal;
  detectedBy: 'explicit_uf' | 'state_name' | 'city_name' | 'gps_coords' | 'saved_preference' | 'fallback';
  detectedUf: string;
  isCustomSelected?: boolean;
}

/**
 * Detects the correct State B.O. Portal according to current user device location.
 * Tries:
 * 1. Saved user preference in localStorage (if any explicit override was chosen)
 * 2. `state` string parameter from GPS reverse-geocoding (e.g. 'SP', 'RJ', 'São Paulo')
 * 3. `city` string parameter (e.g. 'Rio de Janeiro', 'Belo Horizonte', 'Curitiba')
 * 4. Exact GPS latitude & longitude proximity to Brazilian state centroids
 * 5. Sensible default (São Paulo / Sinesp)
 */
export function detectStateBoPortal(params?: {
  state?: string | null;
  city?: string | null;
  lat?: number | null;
  lng?: number | null;
  ignoreSaved?: boolean;
}): DetectStateResult {
  // 1. Check saved override in localStorage (if not explicitly ignored)
  if (!params?.ignoreSaved && typeof window !== 'undefined') {
    try {
      const savedUf = localStorage.getItem('sos_user_selected_uf');
      if (savedUf && STATE_BO_PORTALS[savedUf.toUpperCase()]) {
        return {
          portal: STATE_BO_PORTALS[savedUf.toUpperCase()],
          detectedBy: 'saved_preference',
          detectedUf: savedUf.toUpperCase(),
          isCustomSelected: true,
        };
      }
    } catch {}
  }

  // 2. Try explicit state parameter
  if (params?.state) {
    const rawState = cleanString(params.state).replace(/^BR-/, '');
    
    // Direct 2-letter match
    if (STATE_BO_PORTALS[rawState]) {
      return {
        portal: STATE_BO_PORTALS[rawState],
        detectedBy: 'explicit_uf',
        detectedUf: rawState,
      };
    }

    // Full state name match
    for (const [fullName, uf] of Object.entries(STATE_NAMES_MAP)) {
      if (rawState.includes(fullName) || fullName.includes(rawState)) {
        return {
          portal: STATE_BO_PORTALS[uf],
          detectedBy: 'state_name',
          detectedUf: uf,
        };
      }
    }
  }

  // 3. Try matching city name to state, state suffix, or notable municipalities
  if (params?.city) {
    const rawCity = cleanString(params.city);

    // 3a. Check if city contains explicit 2-letter state code (e.g. "Nova Serrana - MG", "Nova Serrana / MG", "Nova Serrana (MG)")
    for (const uf of Object.keys(STATE_BO_PORTALS)) {
      const ufRegex = new RegExp(`(?:\\b|[-_/,\\(\\s])${uf}(?:\\b|[-_/,\\)\\s]|$)`, 'i');
      if (ufRegex.test(rawCity)) {
        return {
          portal: STATE_BO_PORTALS[uf],
          detectedBy: 'city_name',
          detectedUf: uf,
        };
      }
    }

    // 3b. Check full state name in city string
    for (const [fullName, uf] of Object.entries(STATE_NAMES_MAP)) {
      if (rawCity.includes(fullName)) {
        return {
          portal: STATE_BO_PORTALS[uf],
          detectedBy: 'city_name',
          detectedUf: uf,
        };
      }
    }

    // 3c. Specific prominent municipalities mentioned in requirements
    if (rawCity.includes('NOVA SERRANA') || rawCity.includes('BELO HORIZONTE') || rawCity.includes('UBERLANDIA') || rawCity.includes('CONTAGEM') || rawCity.includes('JUIZ DE FORA') || rawCity.includes('BETIM')) {
      return {
        portal: STATE_BO_PORTALS['MG'],
        detectedBy: 'city_name',
        detectedUf: 'MG',
      };
    }
    if (rawCity.includes('CAMPINAS') || rawCity.includes('GUARULHOS') || rawCity.includes('SANTOS') || rawCity.includes('SAO BERNARDO') || rawCity.includes('RIBEIRAO PRETO')) {
      return {
        portal: STATE_BO_PORTALS['SP'],
        detectedBy: 'city_name',
        detectedUf: 'SP',
      };
    }
  }

  // 4. Try GPS Coordinates: First bounding box inclusion, then centroid proximity
  if (
    typeof params?.lat === 'number' &&
    !isNaN(params.lat) &&
    typeof params?.lng === 'number' &&
    !isNaN(params.lng)
  ) {
    // 4a. Collect all candidate states whose bounding box contains the coordinates
    const candidates: string[] = [];
    for (const [uf, bounds] of Object.entries(BRAZIL_STATE_BOUNDS)) {
      if (
        params.lat >= bounds.minLat &&
        params.lat <= bounds.maxLat &&
        params.lng >= bounds.minLng &&
        params.lng <= bounds.maxLng &&
        STATE_BO_PORTALS[uf]
      ) {
        candidates.push(uf);
      }
    }

    // If exactly one bounding box matched, return it
    if (candidates.length === 1) {
      return {
        portal: STATE_BO_PORTALS[candidates[0]],
        detectedBy: 'gps_coords',
        detectedUf: candidates[0],
      };
    }

    // If multiple overlapping bounding boxes matched, disambiguate by nearest centroid
    if (candidates.length > 1) {
      let closestCandidate = candidates[0];
      let minCandidateDistance = Infinity;

      for (const uf of candidates) {
        const portal = STATE_BO_PORTALS[uf];
        const dist = calculateDistance(params.lat, params.lng, portal.centroid.lat, portal.centroid.lng);
        if (dist < minCandidateDistance) {
          minCandidateDistance = dist;
          closestCandidate = uf;
        }
      }

      return {
        portal: STATE_BO_PORTALS[closestCandidate],
        detectedBy: 'gps_coords',
        detectedUf: closestCandidate,
      };
    }

    // 4b. Nearest centroid fallback for boundary edge cases (if outside all bounding boxes)
    let closestUf = 'SP';
    let minDistance = Infinity;

    for (const [uf, portal] of Object.entries(STATE_BO_PORTALS)) {
      const dist = calculateDistance(params.lat, params.lng, portal.centroid.lat, portal.centroid.lng);
      if (dist < minDistance) {
        minDistance = dist;
        closestUf = uf;
      }
    }

    if (minDistance < 3000 && STATE_BO_PORTALS[closestUf]) {
      return {
        portal: STATE_BO_PORTALS[closestUf],
        detectedBy: 'gps_coords',
        detectedUf: closestUf,
      };
    }
  }

  // 5. Default fallback to SP (most populous) with indication
  return {
    portal: STATE_BO_PORTALS['SP'],
    detectedBy: 'fallback',
    detectedUf: 'SP',
  };
}

/**
 * Returns all 27 State portals sorted alphabetically by state name.
 */
export function getAllStatePortalsList(): StateBoPortal[] {
  return Object.values(STATE_BO_PORTALS).sort((a, b) =>
    a.stateName.localeCompare(b.stateName, 'pt-BR')
  );
}

/**
 * Gets a State portal by UF (2 letters, case-insensitive)
 */
export function getStateBoPortalByUf(uf?: string | null): StateBoPortal {
  if (!uf) return STATE_BO_PORTALS['SP'];
  const cleanUf = uf.trim().toUpperCase().replace(/^BR-/, '');
  return STATE_BO_PORTALS[cleanUf] || STATE_BO_PORTALS['SP'];
}

/**
 * Safely opens the official state B.O. portal in an external tab/window.
 * Complies with requirement to open externally without blocking or hijacking the app.
 */
export function openOfficialStateBoPortal(
  portal: StateBoPortal,
  event?: React.SyntheticEvent | Event
): boolean {
  if (event && 'preventDefault' in event && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }
  if (typeof window === 'undefined' || !portal?.url) return false;
  try {
    const targetUrl = portal.url;
    const newWindow = window.open(targetUrl, '_blank', 'noopener,noreferrer');
    if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
      // If popup was blocked by browser, trigger direct navigation or fallback anchor
      const link = document.createElement('a');
      link.href = targetUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    return true;
  } catch {
    window.location.href = portal.url;
    return true;
  }
}

