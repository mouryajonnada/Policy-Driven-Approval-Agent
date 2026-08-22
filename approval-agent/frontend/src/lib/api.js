import axios from 'axios'
import { parseRule, evaluateClaim } from './parser'

const http = axios.create({ baseURL: '/api', timeout: 8000 })

export async function checkHealth() {
  const res = await http.get('/health')
  return res.data
}

export async function apiParseRules(rules) {
  const res = await http.post('/parse-rules', { rules })
  return res.data
}

export async function apiEvaluate(rules, claims) {
  const res = await http.post('/evaluate', { rules, claims })
  return res.data
}

/** Evaluate entirely in-browser (offline fallback). */
export function localEvaluate(rules, claims) {
  const parsedRules = rules.map(parseRule)
  const results = claims.map((claim) => {
    const ev = evaluateClaim(claim, parsedRules)
    return { claim, ...ev }
  })
  const summary = { APPROVE: 0, REJECT: 0, ESCALATE: 0 }
  results.forEach((r) => summary[r.decision]++)
  return { results, parsed_rules: parsedRules, summary }
}
