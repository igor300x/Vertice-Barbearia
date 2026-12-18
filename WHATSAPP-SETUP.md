# Robô de confirmação no WhatsApp — passo a passo de ativação

O código já está pronto no projeto (`api/whatsapp.js`, `api/availability.js` e `api/_lib/`).
Faltam apenas as **credenciais das suas contas** (só você pode criá-las). Depois de
preenchidas, o fluxo fica: cliente envia o resumo pelo site → robô responde com
boas-vindas + botões **[Confirmar horário] [Mudar horário]** → ao tocar em
Confirmar, o horário é gravado no banco e **bloqueado no site para todos**.

## 1) Meta for Developers + WhatsApp Cloud API

1. Acesse https://developers.facebook.com e crie um app do tipo **Business**.
2. No app, adicione o produto **WhatsApp** → **API Setup**.
3. A Meta oferece um **número de teste** gratuito: use-o primeiro para testar
   tudo com o seu WhatsApp pessoal como destinatário (sem mexer no número da loja).
4. Em **API Setup**, copie:
   - **Phone number ID** → `WHATSAPP_PHONE_NUMBER_ID`
   - **Token de acesso temporário** para os primeiros testes → `WHATSAPP_TOKEN`
     (ele expira em ~24h; para uso contínuo, crie um **System User** em
     Configurações da empresa → Usuários → System Users, gere um token
     permanente com permissão `whatsapp_business_messaging` e use esse).
5. Em **Configurações do app → Básico**, copie o **App Secret** → `META_APP_SECRET`.

> Número real depois: para usar o número da barbearia na Cloud API, ele precisa
> ser migrado para a API (deixa de funcionar no app comum do WhatsApp).
> Por isso o teste com o número gratuito primeiro é o caminho seguro.

## 2) Banco de dados (Neon — gratuito)

1. Crie conta em https://neon.tech e um projeto novo.
2. Copie a **string de conexão** (`postgresql://...`) → `DATABASE_URL`.
   A tabela `bookings` é criada sozinha na primeira utilização.

## 3) Variáveis na Vercel

Em **Project → Settings → Environment Variables**, cadastre (Production):

| Variável | Valor |
|---|---|
| `WHATSAPP_TOKEN` | token do passo 1.4 |
| `WHATSAPP_PHONE_NUMBER_ID` | ID do número (passo 1.4) |
| `WHATSAPP_VERIFY_TOKEN` | uma senha inventada por você (ex.: 32 caracteres) |
| `META_APP_SECRET` | segredo do app (passo 1.5) |
| `DATABASE_URL` | string do Neon (passo 2) |
| `SITE_URL` | `https://bok-kohl.vercel.app` |

Depois faça um novo deploy: `npx vercel --prod --yes` na pasta `bok`.

## 4) Conectar o webhook

1. No app da Meta: **WhatsApp → Configuração → Webhook**.
2. **Callback URL:** `https://bok-kohl.vercel.app/api/whatsapp`
3. **Verify token:** o mesmo valor de `WHATSAPP_VERIFY_TOKEN`.
4. Clique em **Verificar e salvar** e assine o campo **`messages`**.

## 5) Teste com o número de teste

1. No API Setup, adicione o **seu WhatsApp pessoal** como destinatário de teste.
2. Envie para o número de teste da Meta a mensagem de um agendamento
   (ou use o site: agende e toque em “Confirmar no WhatsApp” trocando o destino
   para o número de teste durante o teste).
3. O robô deve responder com boas-vindas + botões. Toque em **Confirmar horário**:
   a resposta “Horário confirmado!” chega e o horário fica bloqueado no site
   (página Agendar, etapa Horário) para qualquer visitante.

## Sem as credenciais (estado atual)

Sem as variáveis, `/api/availability` responde “não configurado” e o site usa
apenas o registro local do navegador (`utils/bookings.js`) — o bloqueio vale
neste aparelho/navegador, como já funciona hoje.
