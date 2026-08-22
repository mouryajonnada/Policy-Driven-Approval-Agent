import { useState, useEffect, useRef } from 'react'
import { checkHealth, apiParseRules, localEvaluate } from '../lib/api'
import { parseRule } from '../lib/parser'

/** Polls API health and returns 'online' | 'offline' | 'checking' */
export function useApiStatus() {
  const [status, setStatus] = useState('checking')
  useEffect(() => {
    checkHealth()
      .then(() => setStatus('online'))
      .catch(() => setStatus('offline'))
  }, [])
  return status
}

/** Debounced rule parser — uses API when online, falls back to local */
export function useParsedRules(rules, apiStatus) {
  const [parsed, setParsed] = useState([])
  const timer = useRef(null)

  useEffect(() => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (apiStatus === 'online') {
        apiParseRules(rules)
          .then(setParsed)
          .catch(() => setParsed(rules.map(parseRule)))
      } else {
        setParsed(rules.map(parseRule))
      }
    }, 160)
    return () => clearTimeout(timer.current)
  }, [rules, apiStatus])

  return parsed
}

/** Animated number counter hook */
export function useCountUp(target, duration = 650) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let current = 0
    const step  = 16
    const inc   = target / (duration / step)
    setVal(0)
    const id = setInterval(() => {
      current += inc
      if (current >= target) { setVal(target); clearInterval(id) }
      else setVal(Math.floor(current))
    }, step)
    return () => clearInterval(id)
  }, [target, duration])
  return val
}
