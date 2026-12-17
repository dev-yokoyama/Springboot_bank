// Cliente HTTP do Nexus: guarda o token JWT e padroniza os erros da API.
// Tira a barra do fim (https://x.onrender.com/ -> https://x.onrender.com)
const BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
const KEY = 'nexus.session'

export function loadSession() {
  try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
}
export function saveSession(s) { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY) }

let onUnauthorized = () => {}
export function setUnauthorizedHandler(fn) { onUnauthorized = fn }

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status }
}

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const session = loadSession()
  if (auth && session?.token) headers.Authorization = `Bearer ${session.token}`
  if (!BASE && import.meta.env.PROD) {
    throw new ApiError('Site sem backend configurado: defina VITE_API_URL no Netlify e faça um novo deploy.', 0)
  }
  let res
  try {
    res = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError('Não foi possível conectar ao servidor. Verifique se o backend está rodando.', 0)
  }
  const text = await res.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  if (!res.ok) {
    if (res.status === 401 && auth) onUnauthorized()
    if (res.status === 404 && typeof data !== 'object') {
      throw new ApiError(`Backend não encontrado em ${BASE || 'este site'}. Confira a VITE_API_URL.`, 404)
    }
    const msg = (data && (data.mensagem || data.message || data.error)) ||
      (res.status === 403 ? 'Você não tem permissão para isso.' : `Erro ${res.status}`)
    throw new ApiError(msg, res.status)
  }
  return data
}

export const bank = {
  login: (login, senha) => api('/login', { method: 'POST', body: { login, senha }, auth: false }),
  registro: (dados) => api('/api/banco/registro', { method: 'POST', body: dados, auth: false }),
  me: () => api('/api/banco/me'),
  abrirConta: (tipoConta) => api('/api/banco/contas', { method: 'POST', body: { tipoConta } }),
  bloquear: (id) => api(`/api/banco/contas/${id}/bloquear`, { method: 'POST' }),
  desbloquear: (id) => api(`/api/banco/contas/${id}/desbloquear`, { method: 'POST' }),
  extrato: (id, dias) => api(`/api/banco/contas/${id}/extrato${dias ? `?dias=${dias}` : ''}`),
  deposito: (id, valor, descricao) => api(`/api/banco/contas/${id}/deposito`, { method: 'POST', body: { valor, descricao } }),
  saque: (id, valor, descricao) => api(`/api/banco/contas/${id}/saque`, { method: 'POST', body: { valor, descricao } }),
  transferir: (id, dados) => api(`/api/banco/contas/${id}/transferencia`, { method: 'POST', body: dados }),
  pagar: (id, dados) => api(`/api/banco/contas/${id}/pagamento`, { method: 'POST', body: dados }),
  destinatario: (chave) => api(`/api/banco/destinatario?chave=${encodeURIComponent(chave)}`),
  // administração
  resumo: () => api('/api/admin/resumo'),
  clientes: () => api('/api/cliente/all'),
  contas: () => api('/api/conta/all'),
  agencias: () => api('/api/agencia/all'),
  criarAgencia: (dados) => api('/api/agencia/cadastro', { method: 'POST', body: dados }),
}
