// ============================================================================
// data/site.js — DADOS GERAIS DA BARBEARIA
// ----------------------------------------------------------------------------
// CONCEITO: separar DADOS de APRESENTAÇÃO.
// O componente não precisa "saber" o telefone da barbearia; ele apenas lê
// este objeto. Se o número mudar, alteramos um único arquivo (Clean Code:
// "fonte única da verdade"). Isso também facilita trocar o conteúdo no futuro.
// ============================================================================

export const SITE = {
  name: 'Vértice Barbearia',
  shortName: 'Vértice',
  tagline: 'Estilo é a sua assinatura.',
  description:
    'Barbearia masculina de alto padrão no Belvedere, em Belo Horizonte. Cortes de precisão, barba com toalha quente e agendamento online em menos de 1 minuto.',

  // Contato — usados no cabeçalho, rodapé e chatbot.
  phoneDisplay: '+55 31 98442-1080',
  whatsappNumber: '5531984421080', // formato internacional, exigido pelo link wa.me
  instagramHandle: '@vertice.barbearia',
  instagramUrl: 'https://instagram.com',

  // Endereço — também usado no link do Google Maps.
  address: {
    street: 'Rua Ludovico Muratori, 265',
    district: 'Belvedere',
    city: 'Belo Horizonte, MG',
    reference: 'A 5 min do BH Shopping',
    mapsUrl:
      'https://maps.google.com/?q=Rua+Ludovico+Muratori,+265,+Belvedere,+Belo+Horizonte,+MG',
  },

  // Horário de funcionamento.
  // weekdays: 0 = domingo, 1 = segunda ... 6 = sábado.
  hours: [
    { label: 'Segunda a sexta', time: '09h às 21h', weekdays: [1, 2, 3, 4, 5], open: 9, close: 21 },
    { label: 'Sábado', time: '09h às 19h', weekdays: [6], open: 9, close: 19 },
    { label: 'Domingo', time: 'Fechado', weekdays: [0], open: null, close: null },
  ],

  // Números exibidos na seção de estatísticas da Home.
  stats: [
    { value: 12, suffix: '+', label: 'anos de tradição' },
    { value: 8400, suffix: '+', label: 'cortes realizados' },
    { value: 4.9, suffix: '★', label: 'avaliação média', decimals: 1 },
    { value: 98, suffix: '%', label: 'de pontualidade' },
  ],

  // Diferenciais exibidos na Home.
  values: [
    {
      icon: 'award',
      title: 'Master barbers',
      text: 'Equipe sênior especialista em visagismo e acabamento na navalha.',
    },
    {
      icon: 'coffee',
      title: 'Lounge reservado',
      text: 'Café especial, ambiente discreto e tempo de sobra para você.',
    },
    {
      icon: 'clock',
      title: 'Pontualidade real',
      text: 'Seu horário começa no horário. Sem fila, sem espera na recepção.',
    },
    {
      icon: 'shield',
      title: 'Precisão e higiene',
      text: 'Materiais esterilizados e técnicas clássicas com padrão contemporâneo.',
    },
  ],
}

// Número que recebe o resumo do agendamento pelo WhatsApp.
// Em produção é o número da recepção. Em desenvolvimento, se existir a
// variável VITE_WHATSAPP_TEST_NUMBER no .env.local (ignorado pelo git),
// o resumo vai para o número de teste da Meta (robô) — só no localhost.
export const BOOKING_WHATSAPP_NUMBER =
  (import.meta.env.DEV && import.meta.env.VITE_WHATSAPP_TEST_NUMBER) ||
  SITE.whatsappNumber

// Link do WhatsApp com mensagem opcional.
// "encodeURIComponent" transforma quebras de linha e acentos em formato seguro.
export function whatsappLink(message = '') {
  const base = `https://wa.me/${SITE.whatsappNumber}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

// Variante usada só no resumo do agendamento (pode apontar para o número
// de teste da Meta em desenvolvimento — ver BOOKING_WHATSAPP_NUMBER).
export function bookingWhatsappLink(message = '') {
  const base = `https://wa.me/${BOOKING_WHATSAPP_NUMBER}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
