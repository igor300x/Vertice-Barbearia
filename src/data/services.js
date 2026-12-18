// ============================================================================
// data/services.js — O CATÁLOGO DE SERVIÇOS
// ----------------------------------------------------------------------------
// Cada objeto representa um serviço. O React vai transformar este ARRAY em
// vários cartões usando `.map()`. Em vez de copiar e colar 8 cartões no HTML,
// declaramos os dados uma vez e deixamos o React repetir a interface.
// CONCEITO: renderização de listas com `key` (cada item tem um `id` único).
// ============================================================================

export const SERVICE_CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'cabelo', label: 'Cabelo' },
  { id: 'barba', label: 'Barba' },
  { id: 'combo', label: 'Combo' },
]

export const SERVICES = [
  {
    id: 'classico',
    name: 'Corte Clássico',
    category: 'cabelo',
    duration: 45, // minutos
    price: 120,
    image: '/images/service-classico.jpg',
    short: 'Caimento natural e acabamento preciso com pomada matte.',
    full: 'Corte executado majoritariamente na tesoura, respeitando o caimento natural dos fios. Inclui lavagem relaxante, secagem dirigida e finalização com pomada matte.',
    includes: ['Consultoria de visagismo', 'Lavagem e secagem', 'Finalização matte'],
  },
  {
    id: 'fade',
    name: 'Degradê (Fade)',
    category: 'cabelo',
    duration: 45,
    price: 130,
    image: '/images/service-fade.jpg',
    short: 'Transição milimétrica nas laterais com topo texturizado.',
    full: 'Degradê de alta precisão (low, mid ou high fade) com transição limpa, topo texturizado e acabamento perfeito na nuca.',
    includes: ['Fade low, mid ou high', 'Topo texturizado', 'Acabamento na navalha'],
  },
  {
    id: 'social',
    name: 'Corte Social',
    category: 'cabelo',
    duration: 40,
    price: 110,
    image: '/images/service-social.jpg',
    short: 'Visual alinhado e discreto para o dia a dia executivo.',
    full: 'Corte clássico executivo com laterais aparadas na medida certa e divisão limpa. Ideal para quem busca praticidade e elegância sem perder tempo.',
    includes: ['Laterais alinhadas', 'Divisão limpa', 'Finalização discreta'],
  },
  {
    id: 'navalhado',
    name: 'Navalhado',
    category: 'cabelo',
    duration: 50,
    price: 140,
    image: '/images/service-navalhado.jpg',
    short: 'Contornos marcados na navalha com degradê zero.',
    full: 'Fade iniciado na navalha para contraste limpo e durabilidade prolongada. Finalizado com loção pós-barba calmante.',
    includes: ['Fade zero na navalha', 'Contornos definidos', 'Loção calmante'],
  },
  {
    id: 'combo',
    name: 'Corte + Barba',
    category: 'combo',
    duration: 75,
    price: 210,
    image: '/images/service-combo.jpg',
    short: 'Experiência completa de cabelo e barba com toalha quente.',
    full: 'O combo mais procurado: corte personalizado + barba tradicional com ritual de toalha quente, esfoliação suave e óleo hidratante.',
    includes: ['Corte personalizado', 'Ritual de toalha quente', 'Óleo hidratante'],
    popular: true,
  },
  {
    id: 'barba',
    name: 'Barba Completa',
    category: 'barba',
    duration: 40,
    price: 100,
    image: '/images/service-barba.jpg',
    short: 'Modelagem na navalha, vapor quente e óleos essenciais.',
    full: 'Desenho e alinhamento da barba com toalha quente aromática, espuma cremosa, navalha de precisão e balm hidratante.',
    includes: ['Toalha quente aromática', 'Modelagem na navalha', 'Balm hidratante'],
  },
  {
    id: 'pezinho',
    name: 'Pezinho / Acabamento',
    category: 'barba',
    duration: 20,
    price: 60,
    image: '/images/service-pezinho.jpg',
    short: 'Manutenção rápida de contornos de nuca e costeletas.',
    full: 'Serviço expresso para manter o alinhamento do contorno entre um corte e outro, com acabamento na navalha.',
    includes: ['Contorno da nuca', 'Acabamento na navalha', 'Atendimento em 20 min'],
  },
  {
    id: 'platinado',
    name: 'Platinado / Coloração',
    category: 'combo',
    duration: 120,
    price: 290,
    image: '/images/service-platinado.jpg',
    short: 'Descoloração controlada com tratamento reconstrutor.',
    full: 'Processo cuidadoso de platinado ou camuflagem de fios brancos com proteção capilar, matização e corte incluso.',
    includes: ['Descoloração controlada', 'Tratamento reconstrutor', 'Corte incluso'],
  },
]

// Função utilitária: encontra um serviço pelo id.
// Usada, por exemplo, quando a Home envia ?servico=fade para o agendamento.
export function findServiceById(id) {
  return SERVICES.find((service) => service.id === id)
}
