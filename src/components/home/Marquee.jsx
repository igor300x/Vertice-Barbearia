// ============================================================================
// components/home/Marquee.jsx — FAIXA INFINITA DE SERVIÇOS
// ----------------------------------------------------------------------------
// Truque de CSS: duplicamos a lista duas vezes e animamos o trilho de 0 até
// -50%. Quando a primeira cópia sai da tela, a segunda já está no lugar,
// criando a ilusão de rolagem infinita.
//
// O conteúdo é decorativo (a lista completa está no catálogo), por isso
// aria-hidden="true" evita repetição em leitores de tela.
// ============================================================================
const ITEMS = [
  'Corte Clássico',
  'Degradê',
  'Corte + Barba',
  'Navalhado',
  'Barba Completa',
  'Toalha Quente',
  'Visagismo',
  'Pezinho',
  'Platinado',
]

export function Marquee() {
  // Duplicamos para o loop ficar contínuo.
  const repeatedItems = [...ITEMS, ...ITEMS]

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {repeatedItems.map((item, index) => (
          // index no key é aceitável aqui: a lista é fixa e nunca reordena.
          <span className="marquee__item" key={`${item}-${index}`}>
            {item}
            <span className="marquee__star">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
