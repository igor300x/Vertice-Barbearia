// ============================================================================
// pages/BookingPage.jsx — O ASSISTENTE DE AGENDAMENTO (5 ETAPAS)
// ----------------------------------------------------------------------------
// Esta página é o "maestro" do fluxo:
// - mostra a etapa atual (que vive no Context);
// - valida se a pessoa pode avançar;
// - controla o botão Voltar / Continuar;
// - no fim, monta o link do WhatsApp e leva para a confirmação.
//
// CONCEITOS:
// - useSearchParams: lê parâmetros da URL, como /agendamento?servico=combo;
// - useEffect: aplica esses parâmetros ao estado do agendamento na montagem;
// - useMemo: calcula a validação apenas quando algo relevante muda;
// - useNavigate: troca de página por código (após confirmar).
// ============================================================================
import { useEffect, useMemo, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { BookingSummary } from '../components/booking/BookingSummary'
import { StepDate } from '../components/booking/StepDate'
import { StepDetails } from '../components/booking/StepDetails'
import { StepReview } from '../components/booking/StepReview'
import { StepService } from '../components/booking/StepService'
import { StepTime } from '../components/booking/StepTime'
import { Stepper } from '../components/booking/Stepper'
import { Button } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'
import { Reveal } from '../components/ui/Reveal'
import { useBooking } from '../context/BookingContext'
import { BARBERS } from '../data/barbers'
import { findServiceById } from '../data/services'
import { usePageTitle } from '../hooks/usePageTitle'
import { isCustomerValid } from '../utils/validation'
import { checkSlotAvailability, isSlotAvailableFor } from '../utils/bookings'
import { buildBookingWhatsAppLink } from '../utils/whatsapp'

// Mensagens de orientação exibidas quando o botão Continuar está bloqueado.
const STEP_HINTS = {
  1: 'Selecione pelo menos um serviço para continuar.',
  2: 'Escolha uma data disponível no calendário.',
  3: 'Selecione um horário livre.',
  4: 'Preencha nome e WhatsApp para continuar.',
}

export function BookingPage() {
  usePageTitle('Agendamento')

  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const {
    step,
    goToStep,
    serviceIds,
    date,
    time,
    customer,
    selectedServices,
    totalPrice,
    setServices,
    updateCustomer,
    finishBooking,
    completed,
    resetBooking,
    showNotice,
  } = useBooking()

  const mainRef = useRef(null)
  const previousStepRef = useRef(step)

  // ------------------------------------------------------------------
  // Se a pessoa voltar para cá depois de concluir um agendamento,
  // começamos um novo em branco. Sem isso, ela cairia direto na etapa 5
  // com os dados antigos — confuso e fácil de confirmar por engano.
  // ATENÇÃO: roda SOMENTE na montagem (deps []). Se rodasse a cada mudança
  // de `completed`, apagaria os dados no clique de "Confirmar no WhatsApp"
  // antes de chegar à tela de confirmação (caindo no estado vazio).
  // ------------------------------------------------------------------
  useEffect(() => {
    if (!completed) return
    resetBooking()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ------------------------------------------------------------------
  // Links como /agendamento?servico=combo pré-selecionam um serviço.
  // A URL é lida apenas quando o parâmetro muda.
  // ------------------------------------------------------------------
  const serviceParam = searchParams.get('servico')
  const barberParam = searchParams.get('barbeiro')

  useEffect(() => {
    if (!serviceParam) return
    if (!findServiceById(serviceParam)) return

    // Substituímos a seleção atual pelo serviço do link. Se a pessoa quiser
    // adicionar outro, basta tocar nos cartões da etapa 1.
    setServices([serviceParam])
  }, [serviceParam, setServices])

  useEffect(() => {
    if (!barberParam) return
    if (!BARBERS.some((barber) => barber.name === barberParam)) return

    updateCustomer('barber', barberParam)
  }, [barberParam, updateCustomer])

  // ------------------------------------------------------------------
  // VALIDAÇÃO POR ETAPA
  // O botão Continuar só é liberado quando a etapa atual está completa.
  // ------------------------------------------------------------------
  const isStepValid = useMemo(() => {
    switch (step) {
      case 1:
        return serviceIds.length > 0
      case 2:
        return Boolean(date)
      case 3:
        return Boolean(time) && isSlotAvailableFor(date, time, customer.barber)
      case 4:
        return isCustomerValid(customer) && isSlotAvailableFor(date, time, customer.barber)
      case 5:
        return (
          serviceIds.length > 0 &&
          Boolean(date) &&
          Boolean(time) &&
          isSlotAvailableFor(date, time, customer.barber) &&
          isCustomerValid(customer)
        )
      default:
        return false
    }
  }, [step, serviceIds.length, date, time, customer])

  // Link completo do WhatsApp. É recalculado a cada mudança de estado.
  const whatsappUrl = buildBookingWhatsAppLink({
    services: selectedServices,
    date,
    time,
    customer,
    total: totalPrice,
  })

  // Rola até o topo do painel ao trocar de etapa (útil no celular).
  useEffect(() => {
    if (previousStepRef.current === step) return
    previousStepRef.current = step
    mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [step])

  function handleNext() {
    if (!isStepValid || step >= 5) return
    goToStep(step + 1)
  }

  function handleBack() {
    if (step <= 1) return
    goToStep(step - 1)
  }

  function handleConfirm(event) {
    if (!isStepValid) return

    // Trava final anti-duplicidade: se o profissional já tem agendamento
    // neste horário (ou lotou), não abre o WhatsApp — volta para a etapa 3.
    const check = checkSlotAvailability(date, time, customer.barber)
    if (!check.available) {
      event?.preventDefault()
      showNotice(
        check.reason === 'barber-busy'
          ? `${customer.barber} já tem um agendamento às ${time} neste dia. Escolha outro horário.`
          : 'Este horário acabou de lotar (3 agendamentos). Escolha outro horário.',
      )
      goToStep(3)
      return
    }

    // Marca como concluído (a página de confirmação usa isso como "cadeado")
    // e navega. O WhatsApp abre em outra aba pelo target="_blank".
    finishBooking()
    navigate('/confirmacao')
  }

  // Objeto que liga o número da etapa ao componente correspondente.
  const stepContent = {
    1: <StepService />,
    2: <StepDate />,
    3: <StepTime />,
    4: <StepDetails />,
    5: <StepReview />,
  }

  return (
    <div className="page-enter booking-page">
      {/* Faixa preta do topo: preserva o visual original do título, texto e selos. */}
      <section className="booking-page__hero">
        <div className="container">
          {/* ------------------------------ HEAD ------------------------------ */}
          <Reveal className="booking-page__head">
            <div>
              <span className="eyebrow">Agendamento online</span>
              <h1>
                Reserve seu horário
                <span className="text-gradient"> em 1 minuto.</span>
              </h1>
              <p className="lead">
                Sem cadastro e sem ligação. Ao final, enviamos o resumo pronto para o WhatsApp da
                recepção.
              </p>
            </div>

            <div className="booking-page__head-badges">
              <span className="badge">
                <Icon name="shield" size={14} /> Reserva gratuita
              </span>
              <span className="badge">
                <Icon name="clock" size={14} /> Pontualidade garantida
              </span>
              <span className="badge badge--gold">
                <span className="live-dot" /> Agenda em tempo real
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="container booking-page__content">
        {/* ----------------------------- CORPO ----------------------------- */}
        <div className="booking-page__grid">
          <div className="booking-page__main panel panel--lit" ref={mainRef}>
            <Stepper />

            <div className="booking-page__step" key={step}>
              {stepContent[step]}
            </div>

            {/* --------------------------- RODAPÉ --------------------------- */}
            <footer className="booking-page__footer">
              <div className="booking-page__footer-left">
                {step === 1 ? (
                  <Button to="/cortes" variant="ghost" icon="arrowRight">
                    Ver catálogo
                  </Button>
                ) : (
                  <Button variant="secondary" onClick={handleBack} icon="chevronLeft">
                    Voltar
                  </Button>
                )}
              </div>

              <p
                className={`booking-page__hint ${isStepValid ? 'is-ok' : ''}`.trim()}
                aria-live="polite"
              >
                {isStepValid ? (
                  <>
                    <Icon name="checkCircle" size={15} />
                    {step === 5 ? 'Tudo pronto para confirmar.' : 'Etapa completa.'}
                  </>
                ) : (
                  <>
                    <Icon name="sparkles" size={15} />
                    {STEP_HINTS[step] ?? 'Preencha as informações para continuar.'}
                  </>
                )}
              </p>

              <div className="booking-page__footer-right">
                {step < 5 ? (
                  <Button
                    onClick={handleNext}
                    disabled={!isStepValid}
                    iconRight="arrowRight"
                    size="lg"
                  >
                    Continuar
                  </Button>
                ) : isStepValid ? (
                  <Button
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleConfirm}
                    variant="whatsapp"
                    icon="whatsapp"
                    size="lg"
                  >
                    Confirmar no WhatsApp
                  </Button>
                ) : (
                  <Button variant="whatsapp" icon="whatsapp" size="lg" disabled>
                    Confirmar no WhatsApp
                  </Button>
                )}
              </div>
            </footer>
          </div>

          <BookingSummary />
        </div>

        {/* Etapa atual também é anunciada para leitores de tela. */}
        <p className="sr-only" aria-live="polite">
          Etapa {step} de 5
        </p>
      </div>
    </div>
  )
}
