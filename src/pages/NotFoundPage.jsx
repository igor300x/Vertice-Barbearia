// ============================================================================
// pages/NotFoundPage.jsx — PÁGINA 404
// ----------------------------------------------------------------------------
// Uma rota "*" no React Router captura qualquer endereço inexistente.
// Aqui tiramos proveito do erro para oferecer caminhos úteis: voltar ao início
// ou agendar um horário.
// ============================================================================
import { Button } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'
import { usePageTitle } from '../hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Página não encontrada')

  return (
    <div className="page-enter not-found">
      <div className="container not-found__inner">
        <span className="not-found__code" aria-hidden="true">
          4
          <span className="not-found__scissors">
            <Icon name="scissors" size={54} />
          </span>
          4
        </span>

        <span className="eyebrow">Página não encontrada</span>
        <h1>Esse corte não existe no nosso menu.</h1>
        <p className="lead">
          O endereço que você tentou acessar saiu de linha. Mas a cadeira continua reservada: volte
          ao início ou escolha um horário.
        </p>

        <div className="not-found__actions">
          <Button to="/" icon="home">
            Voltar ao início
          </Button>
          <Button to="/agendamento" variant="secondary" icon="calendar">
            Agendar horário
          </Button>
        </div>

        <div className="not-found__links">
          <span>Talvez você procurava:</span>
          <Button to="/cortes" variant="ghost" size="sm">
            Catálogo de cortes
          </Button>
          <Button to="/#como-funciona" variant="ghost" size="sm">
            Como funciona
          </Button>
        </div>
      </div>
    </div>
  )
}
