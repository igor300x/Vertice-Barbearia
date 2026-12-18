// ============================================================================
// utils/validation.js — REGRAS DE VALIDAÇÃO DO FORMULÁRIO
// ----------------------------------------------------------------------------
// Validações ficam fora dos componentes para poderem ser reutilizadas e
// testadas. O componente cuida da INTERFACE; estas funções cuidam da REGRA.
// ============================================================================

// Remove tudo que não é número: "(31) 98442-1080" -> "31984421080"
export function onlyDigits(value = '') {
  return value.replace(/\D/g, '')
}

// Aplica a máscara brasileira enquanto a pessoa digita.
// (31) 98442-1080 (celular) ou (31) 3472-1900 (fixo).
export function maskPhone(value = '') {
  const digits = onlyDigits(value).slice(0, 11)

  if (digits.length === 0) return ''
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  }

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

// Nome válido: pelo menos 3 caracteres, desconsiderando espaços extras.
export function isNameValid(name = '') {
  return name.trim().length >= 3
}

// Telefone válido: DDD + número (10 ou 11 dígitos).
export function isPhoneValid(phone = '') {
  return onlyDigits(phone).length >= 10
}

// Usado para liberar o botão "Continuar" da etapa de dados.
export function isCustomerValid({ name, phone }) {
  return isNameValid(name) && isPhoneValid(phone)
}
