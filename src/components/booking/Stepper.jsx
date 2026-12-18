// ============================================================================
// components/booking/Stepper.jsx — BARRA DE PROGRESSO DO AGENDAMENTO
// ----------------------------------------------------------------------------
// Mostra em que etapa a pessoa está. O usuário NÃO pode avançar clicando aqui:
// só é permitido voltar para etapas já percorridas (assim evitamos pular a
// validação de um passo). O botão "Continuar" é quem avança.
// ============================================================================
import { useBooking } from '../../context/BookingContext'

// Labels curtos para caber no mobile.
const STEPS = [
  { number: 1, label: 'Serviço' },
  { number: 2, label: 'Data' },
  { number: 3, label: 'Horário' },
  { number: 4, label: 'Dados' },
  { number: 5, label: 'Resumo' },
]

export function Stepper() {
  const { step, goToStep } = useBooking()

  return (
    <nav className="stepper" aria-label="Etapas do agendamento">
      <ol className="stepper__list">
        {STEPS.map((item) => {
          const isDone = item.number < step
          const isCurrent = item.number === step
          const canGoBack = item.number < step

          return (
            <li
              key={item.number}
              className={`stepper__item ${isDone ? 'is-done' : ''} ${
                isCurrent ? 'is-current' : ''
              }`.trim()}
            >
              <button
                type="button"
                className="stepper__button"
                disabled={!canGoBack}
                onClick={() => goToStep(item.number)}
                // aria-current marca a etapa atual para leitores de tela.
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Etapa ${item.number}: ${item.label}`}
              >
                <span className="stepper__number">
                  {isDone ? <span aria-hidden="true">✓</span> : item.number}
                </span>
                <span className="stepper__label">{item.label}</span>
              </button>

              {/* Linha que liga uma etapa à seguinte. */}
              {item.number < STEPS.length && <span className="stepper__line" aria-hidden="true" />}
            </li>
          )
        })}
      </ol>

      {/* Barra fina de progresso: (etapa atual - 1) / 4. */}
      <div className="stepper__progress" aria-hidden="true">
        <span style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }} />
      </div>
    </nav>
  )
}
