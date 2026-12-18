// ============================================================================
// components/ui/SectionHeading.jsx — CABEÇALHO PADRÃO DE SEÇÃO
// ----------------------------------------------------------------------------
// Repetir a mesma estrutura (rótulo + título + descrição) em várias seções
// aumenta a chance de inconsistência. Este componente centraliza o padrão.
// CONCEITO: `children` e props tornam o componente flexível sem duplicação.
//
// O título (H2), quando é texto simples, passa pelo SplitLetters: as letras
// aparecem uma a uma, em cascata, quando a seção entra na tela.
// ============================================================================
import { SplitLetters } from './SplitLetters'

export function SectionHeading({ eyebrow, title, description, center = false, className = '' }) {
  return (
    <div className={`section-heading ${center ? 'section-heading--center' : ''} ${className}`.trim()}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{typeof title === 'string' ? <SplitLetters text={title} /> : title}</h2>
      {description && <p className="lead">{description}</p>}
    </div>
  )
}
