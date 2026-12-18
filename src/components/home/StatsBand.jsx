// ============================================================================
// components/home/StatsBand.jsx — NÚMEROS QUE CONTAM AO APARECER
// ----------------------------------------------------------------------------
// Cada estatística usa o hook useCountUp, que devolve:
// - `value`: o número animado (pode ser decimal durante a contagem);
// - `elementRef`: a referência que precisa ser colocada no elemento HTML.
//
// CONCEITO: hooks personalizados permitem reaproveitar comportamento.
// Aqui o MESMO hook é usado quatro vezes, sem duplicar a lógica de animação.
// ============================================================================
import { SITE } from '../../data/site'
import { useCountUp } from '../../hooks/useCountUp'

// Subcomponente para uma estatística. Recebe os dados por props.
function StatItem({ stat }) {
  const { value, elementRef } = useCountUp(stat.value)

  // Se `decimals` existir, mostramos casas decimais (ex.: 4,9).
  // Caso contrário, arredondamos e usamos o formato brasileiro (8.400).
  const formatted =
    stat.decimals != null
      ? value.toFixed(stat.decimals).replace('.', ',')
      : Math.round(value).toLocaleString('pt-BR')

  return (
    <div className="stats-band__item" ref={elementRef}>
      <span className="stats-band__value">
        {formatted}
        <span className="stats-band__suffix">{stat.suffix}</span>
      </span>
      <span className="stats-band__label">{stat.label}</span>
    </div>
  )
}

export function StatsBand() {
  return (
    <section className="stats-band" aria-label="Números da Vértice">
      <div className="container stats-band__inner">
        {SITE.stats.map((stat) => (
          <StatItem key={stat.label} stat={stat} />
        ))}
      </div>
    </section>
  )
}
