// ============================================================================
// data/legal.js — CONTEÚDO DAS POLÍTICAS (PRIVACIDADE E COOKIES)
// ----------------------------------------------------------------------------
// CONCEITO: o texto fica separado dos componentes (dados x apresentação).
// Assim a página é um componente só, que recebe o conteúdo e monta o layout.
// Ao mudar uma regra, fornecedor ou texto legal, alteramos apenas este arquivo.
// ============================================================================
import { SITE } from './site'

// Data exibida no topo das duas políticas. Atualize ao revisar o conteúdo.
export const LEGAL_LAST_UPDATE = '24 de dezembro de 2026'

// Dados de contato reaproveitados nos textos (fonte única: data/site.js).
const CONTACT = `WhatsApp ${SITE.phoneDisplay}`
const INSTAGRAM = `Instagram ${SITE.instagramHandle}`
const ADDRESS = `${SITE.address.street} — ${SITE.address.district}, ${SITE.address.city}`

// ----------------------------------------------------------------------------
// POLÍTICA DE PRIVACIDADE
// ----------------------------------------------------------------------------
export const PRIVACY_POLICY = {
  eyebrow: 'Transparência e confiança',
  title: 'Política de Privacidade',
  lead:
    'Explicamos de forma clara quais dados a Vértice Barbearia recebe, por que precisa deles e como você pode controlá-los — do agendamento no site ao atendimento pelo WhatsApp.',
  related: {
    label: 'Leia também',
    to: '/politica-de-cookies',
    text: 'Política de Cookies',
  },
  sections: [
    {
      id: 'responsavel',
      title: '1. Quem é responsável pelos seus dados',
      paragraphs: [
        `A ${SITE.name}, com endereço em ${ADDRESS}, é a controladora dos dados pessoais tratados neste site e nos atendimentos realizados pelo WhatsApp.`,
        'Esta política segue a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018) e explica o que coletamos, para que usamos, com quem compartilhamos e como você pode exercer seus direitos.',
        'Ao navegar pelo site ou conversar com nosso assistente virtual, você declara ter lido e entendido estas regras.',
      ],
    },
    {
      id: 'dados-coletados',
      title: '2. Dados que coletamos',
      paragraphs: ['Coletamos apenas o necessário para atender você e organizar a agenda:'],
      list: [
        'Agendamento: nome, número de WhatsApp, serviço escolhido, data, horário, profissional, valor e observações que você decidir informar.',
        'Atendimento pelo WhatsApp: número de telefone, nome de perfil, mensagens de texto, áudios enviados ao robô e o histórico necessário para conduzir a conversa.',
        'Áudios: quando você envia um áudio, ele é convertido em texto para que o robô entenda o pedido. A resposta é sempre enviada em texto.',
        'Preferências no seu navegador: dados salvos localmente para manter o rascunho do agendamento, lembrar os agendamentos feitos neste aparelho e registrar que você já viu o aviso de cookies.',
        'Registros técnicos: a hospedagem pode registrar endereço IP, data e hora de acesso, tipo de navegador e páginas visitadas para segurança e estabilidade do site.',
      ],
      after: [
        'Não coletamos dados sensíveis (como informações de saúde, biometria ou dados financeiros) e nunca pedimos senhas pelo site ou pelo WhatsApp. O pagamento é feito presencialmente, na barbearia.',
      ],
    },
    {
      id: 'finalidades',
      title: '3. Para que usamos seus dados',
      paragraphs: ['Utilizamos seus dados para:'],
      list: [
        'Registrar, confirmar, remarcar ou cancelar horários e enviar mensagens sobre o seu atendimento.',
        'Responder dúvidas sobre serviços, preços, endereço, horários, formas de pagamento e funcionamento da barbearia, inclusive com apoio de inteligência artificial.',
        'Manter a agenda organizada e evitar reservas duplicadas ou conflitos de horário.',
        'Enviar lembretes e avisos importantes relacionados ao seu agendamento.',
        'Proteger o site e o robô contra abuso, fraude e acessos indevidos.',
        'Cumprir obrigações legais ou atender solicitações de autoridades competentes.',
      ],
      after: [
        'As bases legais variam conforme o caso: execução do serviço ou procedimentos de agendamento, legítimo interesse para atendimento e segurança, consentimento (quando aplicável) e cumprimento de obrigação legal. Quando o tratamento depender de consentimento, você pode retirá-lo a qualquer momento.',
      ],
    },
    {
      id: 'compartilhamento',
      title: '4. Com quem compartilhamos',
      paragraphs: [
        'Não vendemos nem alugamos seus dados. Para o site e o robô funcionarem, contamos com fornecedores que tratam dados em nosso nome, apenas conforme nossas instruções e com medidas de segurança:',
      ],
      list: [
        'Vercel — hospedagem do site e das funções do robô.',
        'Neon — banco de dados onde ficam os agendamentos.',
        'Meta / WhatsApp Cloud API — envio e recebimento das mensagens do WhatsApp.',
        'Google — Gemini (geração de respostas e transcrição de áudios), Google Fonts (fontes do site) e Google Calendar (quando configurado para organizar a agenda).',
      ],
      after: [
        'Alguns desses fornecedores podem processar dados em servidores fora do Brasil, com salvaguardas contratuais e políticas próprias de privacidade. Também podemos compartilhar informações por obrigação legal, ordem judicial ou para proteger direitos da Vértice.',
      ],
    },
    {
      id: 'inteligencia-artificial',
      title: '5. Inteligência artificial e áudios',
      paragraphs: [
        'Quando você faz uma pergunta que não é resolvida pelas respostas automáticas, o texto da sua pergunta é enviado ao Google Gemini para gerar uma resposta. No caso de áudio, o arquivo é enviado para transcrição e o texto resultante segue o mesmo fluxo de atendimento.',
        'Enviamos apenas a pergunta ou a transcrição, sem acompanhar seu nome ou telefone. A inteligência artificial nunca confirma, cancela, remarca ou reserva horários sozinha: essas ações passam pelo fluxo seguro do robô e pelo nosso banco de dados.',
        `Se a inteligência artificial não souber responder, orientamos você a falar com a recepção pelo ${CONTACT}.`,
      ],
    },
    {
      id: 'retencao',
      title: '6. Por quanto tempo guardamos',
      paragraphs: [
        'Guardamos os dados de agendamento pelo tempo necessário para prestar o serviço, manter o histórico de atendimento e cumprir obrigações legais. Informações salvas no seu navegador permanecem até você limpar os dados do site (ou até fechar a aba, no caso do rascunho do agendamento).',
        'Depois dos prazos aplicáveis, os dados são eliminados ou anonimizados de forma segura.',
      ],
    },
    {
      id: 'direitos',
      title: '7. Seus direitos (LGPD)',
      paragraphs: ['Você pode solicitar, a qualquer momento:'],
      list: [
        'Confirmação da existência de tratamento dos seus dados.',
        'Acesso aos dados que mantemos sobre você.',
        'Correção de dados incompletos, inexatos ou desatualizados.',
        'Anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em excesso.',
        'Portabilidade dos dados, conforme regulamentação aplicável.',
        'Eliminação de dados tratados com base no consentimento.',
        'Informação sobre os compartilhamentos realizados.',
        'Revogação do consentimento e oposição a tratamentos sem base legal.',
      ],
      after: [
        `Para exercer esses direitos, fale com a recepção pelo ${CONTACT} ou pelo ${INSTAGRAM}. Podemos pedir uma confirmação de identidade para proteger seus dados e responderemos no prazo legal. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).`,
      ],
    },
    {
      id: 'seguranca',
      title: '8. Segurança das informações',
      paragraphs: [
        'Adotamos medidas técnicas e organizacionais para proteger seus dados, como acesso restrito ao banco de dados, credenciais guardadas em variáveis de ambiente e transmissão por conexões seguras.',
        'Ainda assim, nenhum canal é totalmente imune. Evite enviar dados sensíveis ou senhas pelo WhatsApp e avise-nos caso perceba algum uso indevido.',
      ],
    },
    {
      id: 'menores',
      title: '9. Crianças e adolescentes',
      paragraphs: [
        'O site e os serviços da Vértice são destinados a pessoas maiores de 18 anos. Caso um menor forneça dados, o responsável legal pode solicitar a exclusão pelo canal de contato informado nesta política.',
      ],
    },
    {
      id: 'cookies',
      title: '10. Cookies e armazenamento local',
      paragraphs: [
        'Usamos apenas armazenamento essencial no seu navegador para o agendamento e a navegação funcionarem, sem cookies de publicidade ou rastreamento. Os detalhes estão na Política de Cookies, disponível no rodapé do site.',
      ],
    },
    {
      id: 'alteracoes',
      title: '11. Alterações desta política',
      paragraphs: [
        'Esta política pode ser atualizada para refletir melhorias no site, mudanças na legislação ou novos serviços. A data da última atualização aparece no topo desta página. Recomendamos revisá-la periodicamente.',
      ],
    },
    {
      id: 'contato',
      title: '12. Canal de contato',
      paragraphs: [
        `Controladora: ${SITE.name}.`,
        `Endereço: ${ADDRESS}.`,
        `WhatsApp: ${SITE.phoneDisplay}.`,
        `${INSTAGRAM}.`,
      ],
    },
  ],
}

// ----------------------------------------------------------------------------
// POLÍTICA DE COOKIES
// ----------------------------------------------------------------------------
export const COOKIES_POLICY = {
  eyebrow: 'Navegação transparente',
  title: 'Política de Cookies',
  lead:
    'O site da Vértice não usa cookies de anúncios nem rastreia sua navegação. Aqui você entende exatamente o que fica salvo no seu navegador e por quê.',
  related: {
    label: 'Leia também',
    to: '/politica-de-privacidade',
    text: 'Política de Privacidade',
  },
  sections: [
    {
      id: 'o-que-sao',
      title: '1. O que são cookies e armazenamento local',
      paragraphs: [
        'Cookies são pequenos arquivos que um site pode guardar no seu navegador. Além deles, este site usa o armazenamento local (localStorage) e o armazenamento de sessão (sessionStorage), que funcionam de forma parecida: guardam dados no seu próprio dispositivo e não são enviados automaticamente ao servidor a cada acesso.',
        'A diferença principal é a duração: o armazenamento de sessão é apagado quando você fecha a aba; o armazenamento local permanece até você limpar os dados do site ou do navegador.',
      ],
    },
    {
      id: 'resumo',
      title: '2. Resumo: o que este site usa',
      paragraphs: [
        'A Vértice não utiliza cookies de publicidade, análise comportamental ou rastreamento entre sites — como pixels da Meta, Google Analytics ou ferramentas semelhantes. Não criamos perfis para anúncios.',
        'Usamos apenas recursos essenciais para o agendamento e a navegação funcionarem, além de registrar que você já viu o aviso de cookies.',
      ],
    },
    {
      id: 'o-que-guardamos',
      title: '3. O que fica salvo no seu navegador',
      paragraphs: ['Os recursos utilizados têm as seguintes finalidades:'],
      list: [
        'vertice:agendamento (sessionStorage) — mantém o rascunho do agendamento (serviço, data, horário, nome e telefone) enquanto a aba está aberta. É apagado ao fechar a aba ou concluir o agendamento.',
        'vertice:bookings:v1 (localStorage) — guarda neste aparelho o histórico dos agendamentos feitos neste navegador, para facilitar sua consulta. Permanece até você limpar os dados do site.',
        'vertice:hero-variant-count (localStorage) — contagem de visitas usada para alternar a mídia do topo da página inicial entre vídeo e foto. Não identifica você.',
        'vertice:cookie-consent-v1 (localStorage) — registra que você já viu o aviso de cookies, para não exibi-lo novamente.',
      ],
      after: [
        'Nenhum desses dados é usado para perfilamento, publicidade ou venda a terceiros.',
      ],
    },
    {
      id: 'terceiros',
      title: '4. Serviços de terceiros',
      paragraphs: [
        'O site carrega fontes do Google Fonts, o que faz o seu navegador se comunicar com o Google. Ao clicar em links para WhatsApp, Instagram ou Google Maps, você passa a usar serviços de terceiros, que seguem políticas próprias de privacidade e cookies.',
        'No atendimento pelo WhatsApp, as mensagens são processadas pela infraestrutura da Meta, também sujeita às políticas dela.',
      ],
    },
    {
      id: 'como-gerenciar',
      title: '5. Como gerenciar ou apagar',
      paragraphs: [
        'Você pode bloquear ou apagar cookies e dados locais nas configurações do navegador (em “Privacidade e segurança”) ou navegar em janela anônima. Ao apagar esses dados, o rascunho do agendamento e o histórico salvo neste aparelho deixam de ser lembrados, mas você continua podendo agendar normalmente pelo site ou pelo WhatsApp.',
        'O botão “Entendi” do aviso de cookies apenas registra sua ciência e esconde o banner. Como não há cookies opcionais de rastreamento, ele não ativa nenhuma coleta adicional.',
      ],
    },
    {
      id: 'alteracoes',
      title: '6. Alterações e contato',
      paragraphs: [
        'Esta política pode ser atualizada para acompanhar mudanças no site ou na legislação. A data da última atualização aparece no topo desta página.',
        `Em caso de dúvidas sobre cookies ou privacidade, fale com a recepção pelo ${CONTACT} ou pelo ${INSTAGRAM}.`,
      ],
    },
  ],
}
