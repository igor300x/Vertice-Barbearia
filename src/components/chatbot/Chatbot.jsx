// ============================================================================
// components/chatbot/Chatbot.jsx — ASSISTENTE VIRTUAL
// ----------------------------------------------------------------------------
// Um chatbot simples baseado em palavras-chave (sem inteligência artificial).
// Ele demonstra vários conceitos de React em um único componente:
// - useState para mensagens, texto digitado, aberto/fechado e "digitando";
// - useRef para acessar o fim da lista e o input;
// - useEffect para rolar até a última mensagem e limpar timers;
// - renderização de listas com key;
// - formulário controlado (value + onChange).
// ============================================================================
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FAQS } from '../../data/faqs'
import { whatsappLink } from '../../data/site'
import { Icon } from '../ui/Icon'

const WELCOME_MESSAGE = {
  id: 'boas-vindas',
  author: 'bot',
  text: 'Olá! Sou o assistente da Vértice. Posso ajudar com horários, valores ou agendamento.',
}

// Resposta usada quando nenhuma palavra-chave é encontrada.
const FALLBACK_RESPONSE = {
  answer:
    'Posso encaminhar sua dúvida diretamente para a nossa recepção no WhatsApp. É só tocar no botão abaixo.',
  cta: { label: 'Falar com atendente', whatsapp: true, variant: 'whatsapp' },
}

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [draft, setDraft] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [scrollIcon, setScrollIcon] = useState('vertice')
  const [, forceUpdate] = useState(0)

  const endOfMessagesRef = useRef(null)
  const inputRef = useRef(null)
  const typingTimerRef = useRef(null)
  const messageCounterRef = useRef(1)
  const location = useLocation()

  // Fecha o painel ao navegar (por exemplo, ao clicar em "Abrir agendamento").
  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  // Troca o ícone do botão conforme o scroll da página
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const scrollPercent = docHeight > 0 ? scrollY / docHeight : 0

      // Muda o ícone conforme a posição do scroll
      if (scrollPercent > 0.7) {
        setScrollIcon('checkCircle')
      } else if (scrollPercent > 0.4) {
        setScrollIcon('scissors')
      } else {
        setScrollIcon('vertice')
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    // No celular, a barra de endereços aparece/some ao rolar e muda a
    // altura visível: recalcular no resize mantém os percentuais certos.
    window.addEventListener('resize', handleScroll)
    // Chama uma vez no mount para definir o ícone inicial
    handleScroll()
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [])

  // Adiciona classe de animação quando o ícone muda pelo scroll
  useEffect(() => {
    const toggle = document.querySelector('.chatbot__toggle')
    if (toggle && !isOpen) {
      toggle.classList.add('icon-changing')
      const timeout = setTimeout(() => {
        toggle.classList.remove('icon-changing')
      }, 500)
      return () => clearTimeout(timeout)
    }
  }, [scrollIcon, isOpen])

  // Força re-render quando scrollIcon muda (garante que o botão troque a key)
  useEffect(() => {
    forceUpdate(n => n + 1)
  }, [scrollIcon])

  // Sempre que chega mensagem nova, rola a lista até o fim.
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, isTyping])

  // Foco automático no campo ao abrir (melhora usabilidade).
  useEffect(() => {
    if (!isOpen) return
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [isOpen])

  // Limpa qualquer timer pendente se o componente for desmontado.
  useEffect(
    () => () => {
      clearTimeout(typingTimerRef.current)
    },
    [],
  )

  // Cria um id único para cada mensagem (necessário para a prop `key`).
  function nextMessageId() {
    const id = `msg-${messageCounterRef.current}`
    messageCounterRef.current += 1
    return id
  }

  // Encontra a FAQ cujo conteúdo combina com o texto digitado.
  function findFaq(text) {
    const normalized = text.toLowerCase()
    return FAQS.find((faq) => faq.keywords.some((keyword) => normalized.includes(keyword)))
  }

  // Adiciona a mensagem do usuário e agenda a resposta do "bot".
  function sendMessage(text, faq = null) {
    const trimmed = text.trim()
    if (!trimmed || isTyping) return

    setMessages((previous) => [
      ...previous,
      { id: nextMessageId(), author: 'user', text: trimmed },
    ])
    setIsTyping(true)

    // setTimeout simula o tempo de "digitação". Guardamos o id para limpeza.
    typingTimerRef.current = window.setTimeout(() => {
      const response = faq ?? findFaq(trimmed) ?? FALLBACK_RESPONSE

      setMessages((previous) => [
        ...previous,
        { id: nextMessageId(), author: 'bot', text: response.answer, cta: response.cta },
      ])
      setIsTyping(false)
    }, 700)
  }

  function handleSubmit(event) {
    event.preventDefault() // impede o recarregamento da página
    const text = draft
    setDraft('') // limpa o campo controlado
    sendMessage(text)
  }

  return (
    <div className="chatbot">
      {/* Painel só existe no DOM quando aberto: evita elementos escondidos
          que ainda poderiam receber foco pelo teclado. */}
      {isOpen && (
        <section
          id="chatbot-panel"
          className="chatbot__panel"
          aria-label="Assistente virtual Vértice"
        >
          <header className="chatbot__header">
            <div className="chatbot__identity">
              <span className="chatbot__avatar" aria-hidden="true">
                <img src="/brand/logo-mark.svg" alt="" width="38" height="38" />
              </span>
              <div>
                <strong>Assistente Vértice</strong>
                <span className="chatbot__status">
                  <span className="live-dot" /> Online agora
                </span>
              </div>
            </div>

            <button
              type="button"
              className="chatbot__close"
              aria-label="Fechar assistente"
              onClick={() => setIsOpen(false)}
            >
              <Icon name="close" size={20} />
            </button>
          </header>

          {/* role="log" avisa leitores de tela que novas mensagens chegaram. */}
          <div className="chatbot__messages" role="log" aria-live="polite">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`chatbot__message chatbot__message--${message.author}`}
              >
                <p>{message.text}</p>

                {/* CTA opcional dentro da resposta do bot. */}
                {message.cta && (
                  <ChatbotCta cta={message.cta} onNavigate={() => setIsOpen(false)} />
                )}
              </div>
            ))}

            {isTyping && (
              <div className="chatbot__typing" aria-label="Assistente digitando">
                <span />
                <span />
                <span />
              </div>
            )}

            <div ref={endOfMessagesRef} />
          </div>

          <div className="chatbot__quick" aria-label="Perguntas frequentes">
            {FAQS.map((faq) => (
              <button
                key={faq.id}
                type="button"
                className="chatbot__chip"
                onClick={() => sendMessage(faq.question, faq)}
              >
                {faq.question}
              </button>
            ))}
          </div>

          <form className="chatbot__form" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="chatbot__input"
              placeholder="Digite sua dúvida..."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="Digite sua dúvida"
            />
            <button
              type="submit"
              className="chatbot__send"
              aria-label="Enviar mensagem"
              disabled={!draft.trim() || isTyping}
            >
              <Icon name="arrowRight" size={19} />
            </button>
          </form>
        </section>
      )}

      <button
        key={isOpen ? 'open' : `closed-${scrollIcon}`}
        type="button"
        className={`chatbot__toggle ${isOpen ? 'is-open' : ''} ${!isOpen ? 'has-scroll-icon' : ''}`}
        aria-label={isOpen ? 'Fechar assistente virtual' : 'Abrir assistente virtual'}
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'chatbot-panel' : undefined}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Icon name={isOpen ? 'close' : scrollIcon} size={25} className="chatbot__icon" />
        {!isOpen && <span className="chatbot__ping" aria-hidden="true" />}
      </button>
    </div>
  )
}

// Subcomponente pequeno: decide entre link interno, WhatsApp ou nenhum CTA.
function ChatbotCta({ cta, onNavigate }) {
  if (!cta) return null

  const className = `chatbot__cta ${cta.variant === 'whatsapp' ? 'chatbot__cta--whatsapp' : ''}`

  if (cta.to) {
    return (
      <Link to={cta.to} className={className} onClick={onNavigate}>
        {cta.label}
      </Link>
    )
  }

  if (cta.whatsapp) {
    return (
      <a
        href={whatsappLink('Olá! Vim pelo site e gostaria de falar com a recepção.')}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        <Icon name="whatsapp" size={15} />
        {cta.label}
      </a>
    )
  }

  return null
}
