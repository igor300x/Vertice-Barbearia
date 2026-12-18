// ============================================================================
// components/ui/Button.jsx — UM BOTÃO, TRÊS FORMATOS
// ----------------------------------------------------------------------------
// PROBLEMA: o visual de botão é o mesmo, mas às vezes ele navega para outra
// página (<Link>), às vezes abre um site externo (<a>) e às vezes executa uma
// ação (<button>). Repetir as mesmas classes CSS em todo lugar gera erros.
//
// SOLUÇÃO: um componente que decide qual elemento renderizar.
// CONCEITO: composição, props, renderização condicional e "polimorfismo".
// ============================================================================
import { Link } from 'react-router-dom'
import { Icon } from './Icon'

export function Button({
  children,
  to, // rota interna: usa <Link> e não recarrega a página
  href, // link externo: usa <a>
  variant = 'primary',
  size = 'md',
  block = false,
  icon,
  iconRight,
  className = '',
  type = 'button', // evita submit acidental em formulários
  ...rest // target, rel, onClick, aria-* etc.
}) {
  // Montamos a lista de classes de forma declarativa, sem "if" espalhado no JSX.
  const classes = [
    'btn',
    `btn--${variant}`, // btn--primary | btn--secondary | btn--whatsapp | btn--ghost
    size === 'sm' ? 'btn--sm' : '',
    size === 'lg' ? 'btn--lg' : '',
    block ? 'btn--block' : '',
    className,
  ]
    .filter(Boolean) // remove strings vazias
    .join(' ')

  // Conteúdo interno é o mesmo para os três formatos.
  const content = (
    <>
      {icon && <Icon name={icon} size={18} />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} size={18} />}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    )
  }

  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  )
}
