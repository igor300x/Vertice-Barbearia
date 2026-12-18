// ============================================================================
// data/barbers.js — EQUIPE
// ----------------------------------------------------------------------------
// Mesmo padrão de services.js: dados separados da interface.
// ============================================================================

export const BARBERS = [
  {
    id: 'felipe',
    name: 'Felipe Duarte',
    role: 'Master Barber · Visagismo & Tesoura',
    bio: '12 anos de experiência em cortes clássicos e consultoria de estilo masculino.',
    image: '/images/barber-rafael.jpg',
    initials: 'FD',
  },
  {
    id: 'gustavo',
    name: 'Gustavo Ribeiro',
    role: 'Especialista em Degradê & Navalhado',
    bio: 'Referência em transições limpas, fade zero e texturização moderna.',
    image: '/images/barber-lucas.jpg',
    initials: 'GR',
  },
  {
    id: 'matheus',
    name: 'Matheus Ferreira',
    role: 'Barba Tradicional & Toalha Quente',
    bio: 'Especialista em desenho de barba na navalha e cuidados com a pele.',
    image: '/images/barber-thiago.jpg',
    initials: 'MF',
  },
]

// Lista usada no <select> do formulário de agendamento: apenas os 3 profissionais.
// (A opção "Sem preferência" foi removida a pedido: o cliente escolhe quem atende.)
export const BARBER_OPTIONS = BARBERS.map((barber) => ({
  value: barber.name,
  label: `${barber.name} — ${barber.role}`,
}))
