// ============================================================================
// data/faqs.js — PERGUNTAS FREQUENTES DO CHATBOT
// ----------------------------------------------------------------------------
// O chatbot compara o que a pessoa digitou com as `keywords` de cada item.
// Manter esse conteúdo em um array torna fácil adicionar novas respostas.
// Agora usa os valores dinâmicos de SITE para manter tudo sincronizado.
// ============================================================================
import { SITE } from './site'
import { SERVICES } from './services'

// Função helper para gerar lista de serviços formatada
function generateServicesList() {
  return SERVICES.map((s) => `${s.name} R$ ${s.price}`).join(', ')
}

export const FAQS = [
  {
    id: 'agendar',
    question: 'Como agendar?',
    keywords: ['agendar', 'marcar', 'reservar', 'horário', 'horario'],
    answer:
      'É bem rápido: escolha o corte, selecione o dia e o horário no calendário e confirme enviando o resumo pelo WhatsApp.',
    cta: { label: 'Abrir agendamento', to: '/agendamento', variant: 'primary' },
  },
  {
    id: 'valores',
    question: 'Quais os valores?',
    keywords: ['preço', 'preco', 'valor', 'custa', 'quanto', 'preços'],
    answer:
      `Temos serviços a partir de R$ 50: Corte Clássico R$ 120, Degradê R$ 130, Corte Social R$ 110, Navalhado R$ 140, Barba Completa R$ 100, Pezinho/Acabamento R$ 60, Combo Corte + Barba R$ 210, Platinado/Coloração R$ 290. O catálogo tem todos os detalhes.`,
    cta: { label: 'Ver catálogo', to: '/cortes', variant: 'primary' },
  },
  {
    id: 'horarios',
    question: 'Horário de funcionamento',
    keywords: ['horário', 'horario', 'abre', 'fecha', 'funciona', 'domingo'],
    answer:
      'Funcionamos de segunda a sexta das 09h às 21h e aos sábados das 09h às 19h. Domingos são fechados.',
    cta: null,
  },
  {
    id: 'endereco',
    question: 'Onde fica?',
    keywords: ['endereço', 'endereco', 'onde fica', 'localização', 'localizacao', 'chegar', 'belvedere'],
    answer: `Estamos na ${SITE.address.street}, ${SITE.address.district} — ${SITE.address.city}. ${SITE.address.reference}.`,
    cta: { label: 'Falar com atendente', whatsapp: true, variant: 'whatsapp' },
  },
  {
    id: 'cancelar',
    question: 'Cancelar ou remarcar',
    keywords: ['cancelar', 'remarcar', 'mudar', 'desmarcar', 'atraso'],
    answer:
      'Para remarcar ou cancelar sem custo, avise nossa recepção pelo WhatsApp com até 2 horas de antecedência.',
    cta: { label: 'Falar com atendente', whatsapp: true, variant: 'whatsapp' },
  },
  {
    id: 'profissionais',
    question: 'Quem são os barbeiros?',
    keywords: ['barbeiro', 'barbeiros', 'profissional', 'profissionais', 'equipe', 'felipe', 'gustavo', 'matheus'],
    answer:
      'Nossa equipe: Felipe Duarte (Master Barber · Visagismo & Tesoura), Gustavo Ribeiro (Especialista em Degradê & Navalhado) e Matheus Ferreira (Barba Tradicional & Toalha Quente).',
    cta: null,
  },
  {
    id: 'servicos',
    question: 'Quais serviços vocês oferecem?',
    keywords: ['serviço', 'servicos', 'corte', 'barba', 'platinado', 'fade', 'social', 'navalha', 'pezinho', 'combo'],
    answer:
      'Oferecemos: Corte Clássico, Degradê (Fade), Corte Social, Navalhado, Corte + Barba (Combo), Barba Completa, Pezinho/Acabamento e Platinado/Coloração. Cada serviço inclui consultoria de visagismo, lavagem e acabamento na navalha.',
    cta: { label: 'Ver catálogo', to: '/cortes', variant: 'primary' },
  },
  {
    id: 'pagamento',
    question: 'Formas de pagamento',
    keywords: ['pagamento', 'pagar', 'cartão', 'cartao', 'pix', 'dinheiro'],
    answer:
      'Aceitamos PIX, cartão de débito/crédito e dinheiro. O pagamento é feito no local, após o serviço.',
    cta: null,
  },
  {
    id: 'tempo',
    question: 'Quanto tempo dura cada serviço?',
    keywords: ['tempo', 'duração', 'duracao', 'demora', 'minutos', 'horas'],
    answer:
      'Corte Clássico 45min, Degradê 45min, Corte Social 40min, Navalhado 50min, Combo 75min, Barba Completa 40min, Pezinho 20min, Platinado 120min.',
    cta: null,
  },
]