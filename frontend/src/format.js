const brlFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const brl = (v) => brlFmt.format(Number(v) || 0)

export const onlyDigits = (s = '') => String(s).replace(/\D/g, '')

export function formatDoc(doc = '') {
  const d = onlyDigits(doc)
  if (d.length <= 11) return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2')
  return d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2')
}
export function formatPhone(t = '') {
  const d = onlyDigits(t).slice(0, 11)
  if (d.length <= 10) return d.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2')
  return d.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2')
}
export function maskDoc(doc = '') {
  const d = onlyDigits(doc)
  return d.length === 11 ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : formatDoc(d)
}

const parseDate = (d) => (d instanceof Date ? d : new Date(d))
export const dateTime = (d) => parseDate(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
export const time = (d) => parseDate(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

export function dayLabel(d) {
  const date = parseDate(d)
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const that = new Date(date); that.setHours(0, 0, 0, 0)
  const diff = Math.round((today - that) / 86400000)
  if (diff === 0) return 'Hoje'
  if (diff === 1) return 'Ontem'
  return date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
}

export function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'
}
export const todayLong = () => new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()

export const firstName = (n = '') => n.split(' ')[0]
export const initials = (n = '') => n.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase()

export const TIPO_LABEL = { DEPOSITO: 'Depósito', SAQUE: 'Saque', PIX: 'Pix', TED: 'TED', PAGAMENTO: 'Pagamento', ABERTURA: 'Abertura' }
export const CONTA_LABEL = { CORRENTE: 'Conta corrente', POUPANCA: 'Conta poupança', SALARIO: 'Conta salário' }

export function txTitle(t) {
  if (t.tipo === 'PIX' || t.tipo === 'TED') return `${TIPO_LABEL[t.tipo]} ${t.entrada ? 'recebido de' : 'enviado para'} ${t.contraparte || ''}`.trim()
  if (t.tipo === 'PAGAMENTO') return t.descricao || 'Pagamento'
  return t.descricao || TIPO_LABEL[t.tipo]
}

// Interpreta a linha digitável de boleto bancário (47 dígitos): valor nos últimos 10 dígitos
export function boletoValor(codigo) {
  const d = onlyDigits(codigo)
  if (d.length === 47) { const cents = Number(d.slice(37)); return cents > 0 ? cents / 100 : null }
  return null
}
export function formatBoleto(codigo) {
  const d = onlyDigits(codigo).slice(0, 48)
  if (d.length > 47) return d.replace(/(\d{12})(?=\d)/g, '$1 ')
  return d.replace(/^(\d{5})(\d)/, '$1.$2').replace(/^(\d{5}\.\d{5})(\d)/, '$1 $2').replace(/^(\d{5}\.\d{5} \d{5})(\d)/, '$1.$2')
    .replace(/^(\d{5}\.\d{5} \d{5}\.\d{6})(\d)/, '$1 $2').replace(/^(\d{5}\.\d{5} \d{5}\.\d{6} \d{5})(\d)/, '$1.$2')
    .replace(/^(\d{5}\.\d{5} \d{5}\.\d{6} \d{5}\.\d{6})(\d)/, '$1 $2').replace(/^(\d{5}\.\d{5} \d{5}\.\d{6} \d{5}\.\d{6} \d)(\d)/, '$1 $2')
}
