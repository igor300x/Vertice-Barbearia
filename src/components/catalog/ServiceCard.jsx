// ============================================================================
// components/catalog/ServiceCard.jsx — CARTÃO DE SERVIÇO DO CATÁLOGO
// ----------------------------------------------------------------------------
// Recebe um serviço por prop e duas funções:
// - onDetails: abre o modal com a descrição completa;
// - (o agendamento é um link direto, sem função).
//
// CONCEITO: props são o "canal de comunicação" entre pai e filho. O cartão não
// sabe onde está sendo usado; ele apenas exibe o que recebe.
// ============================================================================
import { Link } from 'react-router-dom'
import { formatCurrency, formatDuration } from '../../utils/format'
import { Icon } from '../ui/Icon'

export function ServiceCard({ service, onDetails }) {
  return (
    <article className="service-card panel">
      <div className="service-card__media">
        <img
          src={service.image}
          alt={`Resultado do serviço ${service.name}`}
          loading="lazy"
          className="service-card__image"
        />

        <span className="service-card__shade" aria-hidden="true" />

        {/* Etiquetas sobre a imagem. */}
        <div className="service-card__tags">
          <span className="service-card__category">{service.category}</span>
          {service.popular && <span className="service-card__popular">Mais pedido</span>}
        </div>

        <span className="service-card__duration">
          <Icon name="clock" size={13} />
          {formatDuration(service.duration)}
        </span>
      </div>

      <div className="service-card__body">
        <h2 className="service-card__title">{service.name}</h2>
        <p className="service-card__short">{service.short}</p>

        <ul className="service-card__includes">
          {service.includes.map((item) => (
            <li key={item}>
              <Icon name="check" size={13} />
              {item}
            </li>
          ))}
        </ul>

        <div className="service-card__footer">
          <span className="service-card__price">
            <small>a partir de</small>
            <strong>{formatCurrency(service.price)}</strong>
          </span>

          <div className="service-card__actions">
            <button type="button" className="service-card__details" onClick={() => onDetails(service)}>
              Detalhes
            </button>

            <Link
              to={`/agendamento?servico=${service.id}`}
              className="service-card__book"
              aria-label={`Agendar ${service.name}`}
            >
              Agendar
              <Icon name="arrowRight" size={15} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
