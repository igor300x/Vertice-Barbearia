<p align="center">
  <img src="public/brand/logo-mark.svg" alt="Logo da Vértice Barbearia" width="88">
</p>

<h1 align="center">💈 Vértice Barbearia</h1>

Site institucional e de agendamento da **Vértice Barbearia**, desenvolvido com React e pensado para funcionar no computador e no celular.

<p align="center">
  <a href="https://bok-kohl.vercel.app/">
    <img src="docs/responsive-preview.jpg" alt="Prévia do site Vértice Barbearia em um computador e celular" width="900">
  </a>
</p>

<p align="center">
  <a href="https://bok-kohl.vercel.app/">🌐 Acessar o site publicado</a>
  ·
  <a href="https://github.com/igor300x/V-rtice-Barbearia">💻 Ver o projeto no GitHub</a>
</p>

## 🏠 Sobre o projeto

A aplicação apresenta a barbearia, sua equipe e seu catálogo de cortes e cuidados. Também permite escolher serviços, profissional, data e horário em um fluxo de agendamento, revisar os dados e enviar a solicitação pelo WhatsApp. Um assistente responde a dúvidas comuns sobre a barbearia.

O projeto é uma vitrine digital responsiva e um exemplo de aplicação React com navegação, formulários, estado compartilhado e integração opcional com serviços externos.

## 🧰 Tecnologias

| Tecnologia | Para que serve neste projeto |
| --- | --- |
| **React 19** | Cria a interface em componentes e atualiza as telas conforme as escolhas da pessoa. |
| **React Router 7** | Organiza as páginas e a navegação entre início, catálogo, agendamento e confirmação. |
| **JavaScript (ES modules) + JSX** | Implementa a lógica da aplicação, os componentes e as interações. |
| **CSS** | Define o visual, as animações e a adaptação a diferentes tamanhos de tela. |
| **Vite 8** | Inicia o servidor de desenvolvimento e gera os arquivos otimizados de produção. |
| **Vercel** | Publica o site e executa as funções da pasta `api/`. |
| **Neon PostgreSQL** | Armazena agendamentos e disponibilidade compartilhada quando `DATABASE_URL` está configurada. |
| **WhatsApp Cloud API (Meta)** | Permite receber o webhook e confirmar agendamentos quando as credenciais da Meta estão configuradas. |
| **Google Fonts** | Carrega as famílias tipográficas Fraunces e Plus Jakarta Sans usadas na identidade visual. |

> A integração com banco e WhatsApp depende de credenciais próprias e não é necessária para abrir o site. Sem elas, a aplicação continua disponível com a disponibilidade local do navegador e o envio da solicitação pelo WhatsApp.

O objetivo do código é duplo: entregar um site bonito, rápido e responsivo **e** servir de material de estudo. Por isso, praticamente toda linha tem um comentário em português explicando:

1. **o que** aquela linha faz;
2. **qual conceito de React** está por trás (estado, props, efeitos, contexto…);
3. **por que** essa solução foi escolhida (Clean Code, legibilidade, acessibilidade).

---

## Como rodar

Pré-requisitos: [Node.js](https://nodejs.org/) 18 ou superior (o projeto foi testado com Node 22).

```bash
# na raiz do projeto, instale as dependências
npm install

# inicie o servidor de desenvolvimento
npm run dev
```

O terminal vai mostrar um endereço parecido com `http://localhost:5173`. Abra no navegador.

> **Windows + PowerShell:** se aparecer um erro de política de execução (`npm.ps1 cannot be loaded`), use `npm.cmd` e `npx.cmd`:
>
> ```powershell
> npm.cmd install
> npm.cmd run dev
> ```

### Build de produção

```bash
npm run build     # gera a pasta dist/ otimizada
npm run preview   # serve o dist/ localmente para conferir
```

---

## Rotas

| Rota                     | Página                                                         |
| ------------------------ | -------------------------------------------------------------- |
| `/`                      | Home (hero editorial em preto e branco, serviços, como funciona, depoimentos, CTA) |
| `/cortes`                | Catálogo com filtros por categoria e modal de detalhes          |
| `/agendamento`           | Assistente de agendamento em 5 etapas                           |
| `/confirmacao`           | Comprovante do agendamento + links de WhatsApp e Google Agenda  |
| `*`                      | Página 404                                                      |

A rota de agendamento aceita parâmetros para pré-selecionar escolhas:

- `/agendamento?servico=combo` → já marca o serviço `combo`;
- `/agendamento?servico=fade&barbeiro=Rafael%20Almeida` → já marca serviço e profissional.

---

## Estrutura de pastas

```text
bok/
├── index.html                 # HTML base: fontes, meta tags e <div id="root">
├── package.json               # dependências e scripts
├── vite.config.js             # configuração do Vite
├── public/
│   ├── brand/logo-mark.svg    # marca usada no cabeçalho e no favicon
│   └── images/                # fotos locais (Pexels) usadas no site
└── src/
    ├── main.jsx               # ponto de entrada: React + Router + Provider + CSS
    ├── App.jsx                # mapa de rotas
    ├── components/
    │   ├── layout/            # Header, Footer, Layout, ScrollToTop
    │   ├── ui/                # Button, Icon, Reveal, ScrollProgress, SectionHeading...
    │   ├── home/              # seções da Home
    │   ├── catalog/           # ServiceCard e ServiceModal
    │   ├── booking/           # Stepper, Calendar e as 5 etapas
    │   └── chatbot/           # assistente virtual por palavras-chave
    ├── context/
    │   └── BookingContext.jsx # estado global do agendamento (Context + useReducer)
    ├── data/                  # conteúdo separado da interface
    │   ├── site.js            # nome, endereço, horários, WhatsApp, estatísticas
    │   ├── services.js        # catálogo de serviços
    │   ├── barbers.js         # equipe
    │   ├── steps.js           # passos do "como funciona"
    │   └── faqs.js            # respostas do chatbot
    ├── hooks/                 # hooks reutilizáveis (título, contador, relógio...)
    ├── pages/                 # Home, Catálogo, Agendamento, Confirmação, 404
    ├── styles/                # tokens, base, temas claro/escuro e um CSS por área
    └── utils/                 # funções puras: datas, horários, preços, WhatsApp...
```

---

## Onde está cada conceito de React

| Conceito                        | Onde estudar                                                              |
| ------------------------------- | ------------------------------------------------------------------------- |
| JSX e componentes              | `src/pages/HomePage.jsx`, `src/components/home/Hero.jsx`                   |
| Props                           | `src/components/home/ServicesPreview.jsx` → `ServiceCard`                  |
| `useState`                      | `src/components/layout/Header.jsx` (menu mobile), `Chatbot.jsx`            |
| `useEffect`                     | `Header.jsx` (scroll), `ScrollToTop.jsx`, `ServiceModal.jsx` (teclado)     |
| `useRef`                        | `Chatbot.jsx` (rolagem e foco), `ServiceModal.jsx` (foco)                  |
| `useMemo` / `useCallback`       | `src/context/BookingContext.jsx`, `src/pages/BookingPage.jsx`              |
| `useReducer` + Context          | `src/context/BookingContext.jsx`                                           |
| Hook personalizado              | `src/hooks/useCountUp.js`, `usePageTitle.js`, `useBodyScrollLock.js`       |
| Renderização condicional        | `src/pages/ConfirmationPage.jsx` (estado vazio × comprovante)              |
| Listas com `key`                | `src/pages/CatalogPage.jsx`, `src/components/booking/StepTime.jsx`         |
| Formulário controlado           | `src/components/booking/StepDetails.jsx`                                   |
| Rotas e `NavLink`               | `src/App.jsx`, `src/components/layout/Header.jsx`                          |
| Parâmetros de URL               | `src/pages/BookingPage.jsx` (`useSearchParams`)                            |
| Navegação por código            | `BookingPage.jsx` e `ConfirmationPage.jsx` (`useNavigate`)                 |
| Persistência                    | `BookingContext.jsx` (`sessionStorage`)                                    |

---

## Como funciona o agendamento

1. **Serviço** — seleção múltipla. O total e a duração são **calculados** a partir dos serviços escolhidos (nada de valores duplicados no estado).
2. **Data** — calendário real: domingos e dias passados ficam indisponíveis; a janela vai do mês atual até dois meses à frente.
3. **Horário** — grade de manhã, tarde e noite. Com `DATABASE_URL` configurada, os horários já confirmados vêm da API e do banco Neon; sem banco, o site usa os registros locais do navegador.
4. **Dados** — nome, WhatsApp, profissional e observação, com validação.
5. **Resumo** — revisão de tudo e botão **Confirmar no WhatsApp**, que abre o aplicativo com uma mensagem já formatada.

O rascunho do agendamento fica em `BookingContext` e é salvo em `sessionStorage` com a chave `vertice:agendamento`. Agendamentos confirmados sem banco configurado são guardados no `localStorage` deste navegador.

> O projeto inclui funções de backend para disponibilidade e para o webhook do WhatsApp. O banco compartilhado e a confirmação automática pela Meta só ficam ativos depois de configurar as credenciais descritas em [`WHATSAPP-SETUP.md`](WHATSAPP-SETUP.md). Sem essas credenciais, a aplicação continua funcionando com os dados locais e o pedido enviado à recepção pelo WhatsApp.

---

## Personalização rápida

| O que mudar                          | Arquivo                    |
| ------------------------------------ | -------------------------- |
| Nome, telefone, endereço, horários   | `src/data/site.js`         |
| Serviços, preços, durações, imagens  | `src/data/services.js`     |
| Equipe                               | `src/data/barbers.js`      |
| Respostas do chatbot                 | `src/data/faqs.js`         |
| Cores, fontes e espaçamentos         | `src/styles/tokens.css`    |
| Seções brancas × pretas              | `src/styles/theme.css`     |
| Fotos                                | `public/images/`           |

Os links de WhatsApp usam apenas o número definido em `site.js`, através do helper `whatsappLink()`.

### Design system

- **Cores:** preto e branco em blocos alternados. O site abre e fecha no preto (`#0A0A0A`, cartões `#141414`) e usa seções brancas (`#FFFFFF`, `#F6F6F6`) para destacar a vitrine de serviços, a seção “A casa” e o catálogo.
- **Temas:** as classes `.theme-light` e `.theme-dark` (em `src/styles/theme.css`) trocam os tokens de cor dentro de uma seção — nenhum componente precisa ser reescrito.
- **Fotografia:** preto e branco (filtro `grayscale` em `base.css`) para manter o clima editorial.
- **Fontes:** Plus Jakarta Sans nos títulos e textos (tracking apertado, estilo Apple) e Fraunces na assinatura da marca, carregadas pelo Google Fonts no `index.html`.
- **Formas:** botões e chips em pílula, cartões com cantos de 12–18px, bordas de 1px e sombras suaves.
- **Movimento:** transições curvas (`cubic-bezier(0.16, 1, 0.3, 1)`), botões que “apertam” ao clicar e entradas suaves por `IntersectionObserver`.
- **Layout:** largura máxima de 1200px, grades fluidas e breakpoints em 1120 / 1024 / 900 / 760 / 560px.

---

## Acessibilidade e responsividade

- Um único `<h1>` por página e hierarquia de títulos consistente.
- Menu mobile com `aria-expanded`/`aria-controls`, fecha com `Esc`.
- Modal com `role="dialog"`, `aria-modal`, foco preso dentro dele e foco devolvido ao fechar.
- Formulários com `label`, mensagens de erro e `aria-live`.
- Botões com no mínimo ~44px de área de toque.
- `prefers-reduced-motion` respeitado em `animations.css`.
- Testado de 320px a 1280px sem rolagem horizontal.

---

## Limitações e próximos passos

- A disponibilidade local vale apenas para o navegador atual; para compartilhá-la entre visitantes, configure o Neon PostgreSQL.
- A confirmação automática pelo WhatsApp depende das credenciais da Meta e do banco; sem elas, o cliente envia o pedido à recepção para confirmar.
- Sem autenticação, pagamento ou painel administrativo.
- Ideias para evoluir: testes com Vitest/Testing Library, integração com uma agenda (Cal.com, Google Calendar API) e i18n.

---

Feito como projeto de estudos. Sinta-se livre para alterar textos, fotos e preços.
