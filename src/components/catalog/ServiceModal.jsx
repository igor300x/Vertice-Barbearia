// ============================================================================
// components/catalog/ServiceModal.jsx — JANELA DE DETALHES
// ----------------------------------------------------------------------------
// Um modal é um componente renderizado por cima da página. Para funcionar bem:
// 1. trava a rolagem do fundo (hook useBodyScrollLock);
// 2. fecha com a tecla Esc;
// 3. fecha ao clicar fora do painel;
// 4. recebe o foco ao abrir (acessibilidade para teclado);
// 5. anuncia seu papel com role="dialog" e aria-modal="true".
//
// CONCEITOS: useEffect (eventos externos + limpeza), useRef (foco) e
// renderização condicional (o modal só existe no DOM quando há um serviço).
// ============================================================================
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { whatsappLink } from '../../data/site'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'
import { formatCurrency, formatDuration } from '../../utils/format'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

export function ServiceModal({ service, onClose }) {
  const closeButtonRef = useRef(null)
  const dialogRef = useRef(null)

  // Trava a rolagem apenas enquanto o modal está aberto.
  useBodyScrollLock(Boolean(service))

  useEffect(() => {
    if (!service) return undefined

    // Guarda quem tinha o foco antes de abrir, para devolvê-lo ao fechar.
    const previouslyFocused = document.activeElement

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      // "Prisão de foco": com Tab, o foco circula apenas dentro do modal.
      // Sem isso, o teclado escaparia para links escondidos atrás dele.
      if (event.key !== 'Tab') return

      const focusables = dialogRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), input, textarea, select',
      )
      if (!focusables || focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    // requestAnimationFrame espera o modal aparecer antes de focar o botão.
    const frame = requestAnimationFrame(() => closeButtonRef.current?.focus())

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      cancelAnimationFrame(frame)

      // Só devolve o foco se o elemento original ainda estiver na página.
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus()
      }
    }
  }, [service, onClose])

  // Sem serviço selecionado, não renderizamos nada.
  if (!service) return null

  return (
    <div
      className="service-modal theme-dark"
      // Só fecha se o clique começou no fundo (evita fechar ao arrastar texto).
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        className="service-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-modal-title"
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="service-modal__close"
          aria-label="Fechar detalhes do serviço"
          onClick={onClose}
        >
          <Icon name="close" size={20} />
        </button>

        <div className="service-modal__media">
          <img src={service.image} alt={`Serviço ${service.name}`} className="service-modal__image" />
          <span className="service-modal__shade" aria-hidden="true" />

          {service.popular && <span className="service-modal__tag">Mais pedido</span>}
        </div>

        <div className="service-modal__content">
          <span className="eyebrow">{service.category}</span>
          <h2 id="service-modal-title">{service.name}</h2>
          <p className="service-modal__text">{service.full}</p>

          <div className="service-modal__grid">
            <div className="service-modal__block">
              <h3>O que está incluso</h3>
              <ul>
                {service.includes.map((item) => (
                  <li key={item}>
                    <Icon name="checkCircle" size={15} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="service-modal__block">
              <h3>Detalhes</h3>
              <ul className="service-modal__facts">
                <li>
                  <Icon name="clock" size={15} />
                  <span>
                    Duração média
                    <strong>{formatDuration(service.duration)}</strong>
                  </span>
                </li>
                <li>
                  <Icon name="award" size={15} />
                  <span>
                    Valor
                    <strong>{formatCurrency(service.price)}</strong>
                  </span>
                </li>
                <li>
                  <Icon name="shield" size={15} />
                  <span>
                    Pagamento
                    <strong>No local</strong>
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="service-modal__footer">
            <Link to={`/agendamento?servico=${service.id}`} className="btn btn--primary btn--block">
              <Icon name="calendar" size={18} />
              <span>Agendar {service.name}</span>
            </Link>

            <Button
              href={whatsappLink(`Olá! Tenho uma dúvida sobre o serviço ${service.name}.`)}
              target="_blank"
              rel="noopener noreferrer"
              variant="ghost"
              size="sm"
            >
              Tirar dúvida no WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
