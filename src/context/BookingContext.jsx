// ============================================================================
// context/BookingContext.jsx — O "CADERNO" COMPARTILHADO DO AGENDAMENTO
// ----------------------------------------------------------------------------
// PROBLEMA: a Home, o catálogo, a página de agendamento e a confirmação
// precisam dos MESMOS dados (serviços escolhidos, data, horário, nome...).
// Passar isso de componente em componente por props seria trabalhoso.
//
// SOLUÇÃO: Context API + useReducer.
// - createContext cria um "canal" de dados visível para todos os descendentes;
// - useReducer organiza as mudanças de estado em ações nomeadas;
// - useMemo/useCallback evitam recriar objetos e funções sem necessidade.
//
// Este arquivo é o coração da lógica de negócio do agendamento.
// ============================================================================
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react'
import { SERVICES } from '../data/services'
import { BARBERS } from '../data/barbers'

// Chave usada no sessionStorage. sessionStorage dura enquanto a aba estiver
// aberta: se a pessoa recarregar a página, o agendamento não se perde.
const STORAGE_KEY = 'vertice:agendamento'

// Estado inicial: um objeto só, fácil de resetar.
const INITIAL_STATE = {
  step: 1, // etapa atual (1 a 5)
  serviceIds: [], // ids dos serviços escolhidos
  date: '', // formato ISO: "2026-12-12"
  time: '', // "10:30"
  customer: {
    name: '',
    phone: '',
    barber: BARBERS[0].name, // padrão: primeiro profissional da equipe
    notes: '',
  },
  completed: false, // true somente depois de finalizar
}

// Lê o sessionStorage ao abrir a aplicação. Se algo estiver corrompido,
// voltamos ao estado inicial em vez de quebrar a tela.
function loadInitialState() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    if (!saved) return INITIAL_STATE

    const parsed = JSON.parse(saved)

    // Mesclamos com o estado inicial para garantir que novos campos
    // adicionados no futuro tenham sempre um valor padrão.
    const merged = {
      ...INITIAL_STATE,
      ...parsed,
      customer: { ...INITIAL_STATE.customer, ...(parsed.customer ?? {}) },
    }

    // Sessões salvas com a antiga opção "Sem preferência" (removida) voltam
    // para o primeiro profissional, que é uma opção válida do formulário.
    if (!BARBERS.some((barber) => barber.name === merged.customer.barber)) {
      merged.customer = { ...merged.customer, barber: BARBERS[0].name }
    }

    return merged
  } catch {
    return INITIAL_STATE
  }
}

// ----------------------------------------------------------------------------
// REDUCER: uma função pura que recebe o estado atual + uma ação e devolve o
// próximo estado. Nunca alteramos o estado diretamente (imutabilidade).
// ----------------------------------------------------------------------------
function bookingReducer(state, action) {
  switch (action.type) {
    case 'SET_STEP':
      // Math.min/max mantêm a etapa sempre entre 1 e 5.
      return { ...state, step: Math.min(5, Math.max(1, action.payload)) }

    case 'SET_SERVICES':
      return { ...state, serviceIds: action.payload }

    case 'TOGGLE_SERVICE': {
      const id = action.payload
      const alreadySelected = state.serviceIds.includes(id)

      // Se já estava selecionado, filtramos para remover; senão, adicionamos.
      // O spread (...) cria um NOVO array — não modificamos o anterior.
      return {
        ...state,
        serviceIds: alreadySelected
          ? state.serviceIds.filter((serviceId) => serviceId !== id)
          : [...state.serviceIds, id],
      }
    }

    case 'SET_DATE':
      // Ao trocar de data, o horário anterior pode não existir nesse dia.
      // Por isso limpamos o horário quando a data realmente muda.
      return {
        ...state,
        date: action.payload,
        time: state.date === action.payload ? state.time : '',
      }

    case 'SET_TIME':
      return { ...state, time: action.payload }

    case 'UPDATE_CUSTOMER':
      // [action.field] é uma "chave computada": atualiza apenas o campo enviado.
      return {
        ...state,
        customer: { ...state.customer, [action.field]: action.value },
      }

    case 'FINISH':
      return { ...state, completed: true }

    case 'UNFINISH':
      // Reabre o rascunho (ex.: horário foi ocupado por outra pessoa entre a
      // revisão e a confirmação) sem perder serviços/dados já preenchidos.
      return { ...state, completed: false, step: Math.min(5, Math.max(1, action.payload ?? state.step)) }

    case 'RESET':
      return INITIAL_STATE

    default:
      // Boa prática: se uma ação desconhecida chegar, mantemos o estado atual.
      return state
  }
}

// O Context é criado com `null` para detectar uso fora do Provider.
const BookingContext = createContext(null)

// ----------------------------------------------------------------------------
// PROVIDER: componente que disponibiliza o estado e as ações para a árvore.
// ----------------------------------------------------------------------------
export function BookingProvider({ children }) {
  const [state, dispatch] = useReducer(bookingReducer, undefined, loadInitialState)

  const [notice, setNotice] = useState('')

  // Sincroniza com sessionStorage a cada mudança de estado.
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // sessionStorage pode estar bloqueado (modo privado, por exemplo).
    }
  }, [state])

  // Re-carrega do sessionStorage se ele mudar em outra aba/janela.
  useEffect(() => {
    const onStorageChange = (event) => {
      if (event.key === STORAGE_KEY && event.newValue !== null) {
        try {
          const parsed = JSON.parse(event.newValue)
          const merged = {
            ...INITIAL_STATE,
            ...parsed,
            customer: { ...INITIAL_STATE.customer, ...(parsed.customer ?? {}) },
          }
          if (!BARBERS.some((barber) => barber.name === merged.customer.barber)) {
            merged.customer = { ...merged.customer, barber: BARBERS[0].name }
          }
          dispatch({ type: 'RESET' })
          // Força o reducer a usar o novo estado
          // Usamos um timeout para garantir que o dispatch seja processado após o RESET
          setTimeout(() => {
            Object.keys(merged).forEach((key) => {
              if (key !== 'step' && key !== 'completed') {
                dispatch({ type: 'SET_' + key.toUpperCase(), payload: merged[key] })
              }
            })
            dispatch({ type: 'SET_STEP', payload: merged.step })
            if (merged.completed) dispatch({ type: 'FINISH' })
          }, 0)
        } catch {
          // Ignora erro de parse
        }
      }
    }

    window.addEventListener('storage', onStorageChange)
    return () => window.removeEventListener('storage', onStorageChange)
  }, [])

  // ------------------------------------------------------------------
  // DADOS DERIVADOS: não guardamos total e duração no estado, pois eles
  // podem ser CALCULADOS a partir dos serviços escolhidos. Guardar dados
  // duplicados é uma fonte clássica de bugs (ficam dessincronizados).
  // ------------------------------------------------------------------
  const selectedServices = useMemo(
    () => SERVICES.filter((service) => state.serviceIds.includes(service.id)),
    [state.serviceIds],
  )

  const totalPrice = useMemo(
    () => selectedServices.reduce((sum, service) => sum + service.price, 0),
    [selectedServices],
  )

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, service) => sum + service.duration, 0),
    [selectedServices],
  )

  // ------------------------------------------------------------------
  // AÇÕES: funções estáveis (useCallback) para que possam ser usadas em
  // efeitos e dependências sem causar loops de renderização.
  // ------------------------------------------------------------------
  const goToStep = useCallback((step) => {
    dispatch({ type: 'SET_STEP', payload: step })
  }, [])

  const toggleService = useCallback((id) => {
    dispatch({ type: 'TOGGLE_SERVICE', payload: id })
  }, [])

  const setServices = useCallback((ids) => {
    dispatch({ type: 'SET_SERVICES', payload: ids })
  }, [])

  const selectDate = useCallback((isoDate) => {
    dispatch({ type: 'SET_DATE', payload: isoDate })
  }, [])

  const selectTime = useCallback((time) => {
    dispatch({ type: 'SET_TIME', payload: time })
  }, [])

  const updateCustomer = useCallback((field, value) => {
    dispatch({ type: 'UPDATE_CUSTOMER', field, value })
  }, [])

  const showNotice = useCallback((message) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2600)
  }, [])

  const finishBooking = useCallback(() => {
    dispatch({ type: 'FINISH' })
  }, [])

  const reopenBooking = useCallback((step) => {
    dispatch({ type: 'UNFINISH', payload: step })
  }, [])

  const resetBooking = useCallback(() => {
    dispatch({ type: 'RESET' })
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignoramos falhas de armazenamento.
    }
  }, [])

  // O valor do contexto é memorizado para que os consumidores só re-renderizem
  // quando algo realmente relevante mudar.
  const value = useMemo(
    () => ({
      step: state.step,
      serviceIds: state.serviceIds,
      date: state.date,
      time: state.time,
      customer: state.customer,
      completed: state.completed,
      selectedServices,
      totalPrice,
      totalDuration,
      notice,
      goToStep,
      toggleService,
      setServices,
      selectDate,
      selectTime,
      updateCustomer,
      finishBooking,
      reopenBooking,
      resetBooking,
      showNotice,
    }),
    [
      state,
      selectedServices,
      totalPrice,
      totalDuration,
      notice,
      goToStep,
      toggleService,
      setServices,
      selectDate,
      selectTime,
      updateCustomer,
      finishBooking,
      reopenBooking,
      resetBooking,
      showNotice,
    ],
  )

  // children é tudo que estiver dentro de <BookingProvider>...</BookingProvider>.
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

// Hook personalizado: cria uma forma curta e segura de consumir o contexto.
// Se alguém esquecer o Provider, recebe um erro claro em vez de "undefined".
export function useBooking() {
  const context = useContext(BookingContext)

  if (!context) {
    throw new Error('useBooking deve ser usado dentro de <BookingProvider>.')
  }

  return context
}
