// ============================================================================
// pages/LegalPage.jsx — MODELO VISUAL DAS POLÍTICAS (PRIVACIDADE / COOKIES)
// ----------------------------------------------------------------------------
// Um único componente monta qualquer política a partir dos dados recebidos.
// O índice lateral usa âncoras (#id) e o CSS já compensa o cabeçalho fixo
// (scroll-padding-top em base.css), então o título não fica escondido.
// ============================================================================
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'
import { Reveal } from '../components/ui/Reveal'
import { LEGAL_LAST_UPDATE } from '../data/legal'
import { SITE, whatsappLink } from '../data/site'
import { usePageTitle } from '../hooks/usePageTitle'

export function LegalPage({ policy }) {
  usePageTitle(policy.title)

  return (
    <div className="page-enter theme-light legal-page">
      {/* ------------------------------ HERO ------------------------------ */}
      <section className="page-hero legal-hero">
        <span className="page-hero__glow" aria-hidden="true" />

        <div className="container legal-hero__inner">
          <Reveal>
            <span className="eyebrow">{policy.eyebrow}</span>
            <h1>{policy.title}</h1>
            <p className="lead">{policy.lead}</p>

            <div className="legal-hero__meta">
              <span className="badge">
                <Icon name="shield" size={14} /> Última atualização: {LEGAL_LAST_UPDATE}
              </span>
              <span className="badge badge--gold">
                <Icon name="scissors" size={14} /> {SITE.name}
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------ CONTEÚDO ------------------------------ */}
      <section className="section legal-page__body">
        <div className="container legal-layout">
          {/* Índice lateral (vira um bloco comum no celular). */}
          <aside className="legal-toc panel" aria-label="Índice da página">
            <span className="eyebrow">Nesta página</span>

            <nav aria-label="Seções desta política">
              <ol className="legal-toc__list">
                {policy.sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>
                      {/* Remove o "1. " do título para o índice ficar enxuto. */}
                      {section.title.replace(/^\d+\.\s*/, '')}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="legal-toc__help">
              <p>Ficou alguma dúvida?</p>
              <Button
                href={whatsappLink(
                  'Olá! Tenho uma dúvida sobre privacidade e cookies no site da Vértice.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="sm"
                icon="whatsapp"
                block
              >
                Falar com a recepção
              </Button>
            </div>
          </aside>

          <article className="legal-content panel panel--lit">
            {policy.sections.map((section) => (
              <section key={section.id} id={section.id} className="legal-section">
                <h2>{section.title}</h2>

                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}

                {section.list && (
                  <ul className="legal-list">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}

                {section.after?.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}

            <footer className="legal-content__footer">
              <div className="legal-content__related">
                <span className="eyebrow">{policy.related.label}</span>
                <Link to={policy.related.to} className="legal-related-link">
                  {policy.related.text}
                  <Icon name="arrowRight" size={16} />
                </Link>
              </div>

              <Button to="/agendamento" icon="calendar">
                Agendar horário
              </Button>
            </footer>
          </article>
        </div>
      </section>
    </div>
  )
}
