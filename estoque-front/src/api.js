// Cliente da API — toda comunicação com o backend passa por aqui.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export function getToken() {
  return localStorage.getItem('token')
}

export function setToken(t) {
  if (t) localStorage.setItem('token', t)
  else localStorage.removeItem('token')
}

export async function api(caminho, { method = 'GET', body, params } = {}) {
  const url = new URL(BASE + caminho)
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v)
    })
  }
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const resp = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (resp.status === 401) {
    setToken(null)
    window.location.href = '/login'
    throw new Error('Sessão expirada. Entre novamente.')
  }

  const dados = await resp.json().catch(() => null)
  if (!resp.ok) {
    const msg = dados?.detail
      ? (typeof dados.detail === 'string' ? dados.detail : 'Dados inválidos. Confira os campos.')
      : `Erro ${resp.status}`
    throw new Error(msg)
  }
  return dados
}
