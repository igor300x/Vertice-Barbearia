// ============================================================================
// utils/whatsapp.js — MENSAGEM DE CONFIRMAÇÃO
// ----------------------------------------------------------------------------
// O site não processa pagamentos nem envia e-mails: ele monta um resumo e abre
// o WhatsApp com o texto pronto. É uma solução simples, barata e próxima do
// jeito como muitas barbearias brasileiras realmente trabalham.
// ============================================================================
import { bookingWhatsappLink } from '../data/site'
import { formatShortDate } from './date'
import { formatCurrency } from './format'

// Monta o texto que aparecerá na conversa do WhatsApp.
export function buildBookingMessage({ services, date, time, customer, total }) {
  const serviceNames = services.map((service) => service.name).join(' + ')

  return [
    '👋 Olá! Gostaria de confirmar meu agendamento na Vértice Barbearia:',
    '',
    `✂️ Serviço: ${serviceNames}`,
    '',
    `📅 Data: ${formatShortDate(date)}`,
    '',
    `⏰ Horário: ${time}`,
    '',
    `💈 Profissional: ${customer.barber}`,
    '',
    `💰 Valor: ${formatCurrency(total)}`,
    '',
    `👤 Nome: ${customer.name.trim()}`,
    '',
    `📝 Observação: ${customer.notes.trim() || 'Nenhuma'}`,
  ].join('\n')
}

// Gera o link completo (wa.me) com o texto codificado.
export function buildBookingWhatsAppLink(booking) {
  return bookingWhatsappLink(buildBookingMessage(booking))
}
