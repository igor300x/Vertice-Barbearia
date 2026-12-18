// ============================================================================
// hooks/useClock.js — RELÓGIO QUE SE ATUALIZA SOZINHO
// ----------------------------------------------------------------------------
// Mostrar "Aberto até 21h" exige saber a hora atual. Este hook mantém um Date
// no estado e o atualiza periodicamente. O intervalo é limpo ao desmontar.
// ============================================================================
import { useEffect, useState } from 'react'

export function useClock(updateEveryMs = 30000) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timerId = setInterval(() => setNow(new Date()), updateEveryMs)
    return () => clearInterval(timerId)
  }, [updateEveryMs])

  return now
}
