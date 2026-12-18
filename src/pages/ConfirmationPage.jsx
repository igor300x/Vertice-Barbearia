// ============================================================================
// pages/ConfirmationPage.jsx — TELA DE SUCESSO
// ----------------------------------------------------------------------------
// O estado do agendamento vem do Context (e do sessionStorage). Se a pessoa
// abrir /confirmacao diretamente, sem ter agendado, mostramos um estado vazio
// em vez de uma tela quebrada.
//
// CONCEITOS:
// - renderização condicional (if antes do return);
// - dados derivados (links de WhatsApp e Google Agenda são calculados aqui);
// - acessibilidade: a mensagem de sucesso é anunciada com role="status".
// ============================================================================
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../components/ui/Icon'
import { Button } from '../components/ui/Button'
import { Reveal } from '../components/ui/Reveal'
import { useBooking } from '../context/BookingContext'
import { SITE, whatsappLink } from '../data/site'
import { usePageTitle } from '../hooks/usePageTitle'
import { buildGoogleCalendarLink } from '../utils/calendarLink'
import { formatDateWithWeekday } from '../utils/date'
import { formatCurrency, formatDuration } from '../utils/format'
import { buildBookingWhatsAppLink } from '../utils/whatsapp'

export function ConfirmationPage() {
  const navigate = useNavigate()
  const {
    completed,
    selectedServices,
    totalPrice,
    totalDuration,
    date,
    time,
    customer,
    resetBooking,
  } = useBooking()

  // Só existe "confirmação" quando o fluxo foi concluído de fato.
  const hasActiveBooking = completed && selectedServices.length > 0

  usePageTitle(hasActiveBooking ? 'Agendamento confirmado' : 'Agendamento')

  // Dados usados nos links de WhatsApp e Google Agenda.
  const booking = { services: selectedServices, date, time, customer, total: totalPrice }

  // ------------------------- ESTADO VAZIO -------------------------
  if (!hasActiveBooking) {
    return (
      <div className="page-enter confirmation-page">
        <div className="container confirmation-page__empty">
          <div className="panel confirmation-empty">
            <span className="confirmation-empty__icon">
              <Icon name="calendar" size={30} />
            </span>
            <h1>Nenhum agendamento em andamento</h1>
            <p>
              Parece que você abriu esta página diretamente. Escolha um serviço e um horário para
              começar.
            </p>
            <div className="confirmation-empty__actions">
              <Button to="/agendamento" icon="calendar">
                Agendar horário
              </Button>
              <Button to="/" variant="secondary">
                Voltar ao início
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ------------------------- ESTADO DE SUCESSO -------------------------
  function handleNewBooking() {
    // Limpa o Context e o sessionStorage e volta para a etapa 1.
    resetBooking()
    navigate('/agendamento')
  }

  return (
    <div className="page-enter confirmation-page">
      <div className="container confirmation-page__inner">
        <Reveal className="confirmation-hero">
          <span className="confirmation-hero__check" role="status" aria-label="Agendamento enviado">
            <Icon name="check" size={34} />
          </span>

          <span className="eyebrow">Solicitação enviada</span>
          <h1>
            Seu horário está
            <span className="text-gradient"> pré-reservado.</span>
          </h1>
          <p className="lead">
            Envie o resumo no WhatsApp. Em seguida, você recebe uma mensagem com o botão
            Confirmar horário — ao tocar nele, seu horário fica bloqueado automaticamente na
            agenda.
          </p>

          <div className="confirmation-hero__actions">
            <Button
              href={buildBookingWhatsAppLink(booking)}
              target="_blank"
              rel="noopener noreferrer"
              variant="whatsapp"
              icon="whatsapp"
              size="lg"
            >
              Reabrir WhatsApp
            </Button>

            <Button
              href={buildGoogleCalendarLink(booking)}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              icon="calendar"
              size="lg"
            >
              Adicionar à agenda
            </Button>
          </div>

          <p className="confirmation-hero__note">
            <Icon name="phone" size={14} />
            Não recebeu resposta? Ligue ou chame no {SITE.phoneDisplay}.
          </p>
        </Reveal>

        {/* ---------------------------- RESUMO ---------------------------- */}
        <Reveal className="confirmation-card panel panel--lit" delay={120}>
          <header className="confirmation-card__head">
            <div>
              <span className="eyebrow">Comprovante</span>
              <h2>Resumo do agendamento</h2>
            </div>
            <span className="confirmation-card__status">
              <span className="live-dot" /> Aguardando confirmação
            </span>
          </header>

          <div className="confirmation-card__grid">
            <section className="confirmation-block">
              <h3>
                <Icon name="scissors" size={16} /> Serviços
              </h3>
              <ul className="confirmation-block__services">
                {selectedServices.map((service) => (
                  <li key={service.id}>
                    <span>
                      {service.name}
                      <small>{formatDuration(service.duration)}</small>
                    </span>
                    <strong>{formatCurrency(service.price)}</strong>
                  </li>
                ))}
              </ul>

              <div className="confirmation-block__total">
                <span>Total</span>
                <strong>{formatCurrency(totalPrice)}</strong>
              </div>
            </section>

            <section className="confirmation-block">
              <h3>
                <Icon name="calendar" size={16} /> Data e horário
              </h3>
              <p className="confirmation-block__big">{formatDateWithWeekday(date)}</p>
              <p className="confirmation-block__highlight">{time}</p>
              <p className="confirmation-block__muted">
                Duração prevista: {formatDuration(totalDuration)}
              </p>

              <h3 className="confirmation-block__subhead">
                <Icon name="user" size={16} /> Profissional
              </h3>
              <p>{customer.barber}</p>
            </section>

            <section className="confirmation-block">
              <h3>
                <Icon name="user" size={16} /> Contato
              </h3>
              <p>{customer.name}</p>
              <p className="confirmation-block__muted">{customer.phone}</p>

              <h3 className="confirmation-block__subhead">
                <Icon name="mapPin" size={16} /> Onde
              </h3>
              <p>{SITE.address.street}</p>
              <p className="confirmation-block__muted">
                {SITE.address.district} · {SITE.address.city}
              </p>
            </section>
          </div>

          {customer.notes.trim() && (
            <div className="confirmation-card__notes">
              <strong>Observação:</strong> {customer.notes}
            </div>
          )}

          <footer className="confirmation-card__footer">
            <p>
              <Icon name="shield" size={15} />
              Nenhum pagamento foi feito. O valor é cobrado apenas no local.
            </p>

            <div className="confirmation-card__footer-actions">
              <button type="button" className="link-arrow" onClick={handleNewBooking}>
                Fazer novo agendamento
                <Icon name="arrowRight" size={15} />
              </button>

              <Link to="/" className="link-arrow">
                Voltar ao início
                <Icon name="arrowUpRight" size={15} />
              </Link>
            </div>
          </footer>
        </Reveal>

        {/* Ajuda rápida caso algo dê errado. */}
        <Reveal className="confirmation-help panel" delay={200}>
          <div>
            <h2>Precisa remarcar?</h2>
            <p>
              Avise a recepção com até 2 horas de antecedência pelo WhatsApp e mudamos o horário sem
              custo.
            </p>
          </div>

          <Button
            href={whatsappLink(
              `Olá! Preciso remarcar meu horário de ${formatDateWithWeekday(date)} às ${time}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            variant="whatsapp"
            icon="whatsapp"
          >
            Remarcar no WhatsApp
          </Button>
        </Reveal>
      </div>
    </div>
  )
}
