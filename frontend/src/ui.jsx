import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion } from 'framer-motion'
import { Check, Copy, Printer, X } from 'lucide-react'
import { brl, dateTime, TIPO_LABEL } from './format'

export const ease = [0.16, 1, 0.3, 1]

// Variantes reutilizáveis: os filhos entram um depois do outro
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } } }
export const rise = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 240, damping: 26 } },
}

export function Logo() {
  return <div className="brand"><span className="brand-mark"><i/><i/><i/></span><span>NEXUS</span></div>
}

// Transição entre páginas
export function Page({ children, className = '' }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
      transition={{ duration: 0.38, ease }}>
      {children}
    </motion.div>
  )
}

// Número que "conta" até o valor final
export function CountUp({ value, format = brl, hidden = false }) {
  const [display, setDisplay] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    const controls = animate(from.current, Number(value) || 0, {
      duration: 1.2, ease, onUpdate: (v) => { from.current = v; setDisplay(v) },
    })
    return () => controls.stop()
  }, [value])
  if (hidden) return <span className="blurred-value">••••••••</span>
  return <span>{format(display)}</span>
}

export function Modal({ open, onClose, children, wide = false }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-backdrop" onClick={onClose}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <motion.div className={`transfer-modal ${wide ? 'wide' : ''}`} onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 46, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }} transition={{ type: 'spring', stiffness: 330, damping: 28 }}>
            <button className="modal-close" onClick={onClose} aria-label="Fechar"><X size={19}/></button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Conteúdo que troca de passo dentro de um modal (desliza para o lado)
export function Step({ id, children }) {
  return (
    <motion.div key={id} initial={{ opacity: 0, x: 36 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -36 }}
      transition={{ duration: 0.3, ease }}>
      {children}
    </motion.div>
  )
}

// Check animado de sucesso (o círculo e o traço são "desenhados")
export function SuccessCheck() {
  return (
    <motion.svg className="success-check" viewBox="0 0 80 80" initial="hidden" animate="show">
      <motion.circle cx="40" cy="40" r="36" fill="none" strokeWidth="4"
        variants={{ hidden: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1, transition: { duration: 0.6, ease } } }}/>
      <motion.path d="M24 41 L35 52 L57 29" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
        variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { delay: 0.45, duration: 0.4, ease } } }}/>
    </motion.svg>
  )
}

// Campo de dinheiro estilo app de banco: os dígitos entram pelos centavos
export function MoneyInput({ cents, onChange, autoFocus }) {
  return (
    <input className="money-input" inputMode="numeric" autoFocus={autoFocus} value={brl(cents / 100)}
      onChange={(e) => onChange(Math.min(Number(e.target.value.replace(/\D/g, '') || 0), 99999999999))}/>
  )
}

export function Skeleton({ h = 18, w = '100%', r = 8 }) {
  return <span className="skeleton" style={{ height: h, width: w, borderRadius: r }}/>
}

export function CopyButton({ text, label = 'Copiar', notify }) {
  const [done, setDone] = useState(false)
  return (
    <button className="copy-button" onClick={() => {
      navigator.clipboard?.writeText(text)
      setDone(true); notify?.('Copiado para a área de transferência.')
      setTimeout(() => setDone(false), 1500)
    }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={done ? 'ok' : 'copy'} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
          {done ? <Check size={14}/> : <Copy size={14}/>}
        </motion.span>
      </AnimatePresence>
      {label}
    </button>
  )
}

// Comprovante de qualquer operação
export function Receipt({ data, title = 'Comprovante', notify }) {
  if (!data) return null
  const rows = [
    ['Tipo', TIPO_LABEL[data.tipo] || data.tipo],
    ['Valor', brl(data.valor)],
    ['Data e hora', dateTime(data.dataHora)],
    data.descricao && ['Descrição', data.descricao],
    data.origem && ['Origem', data.origem],
    data.destino && ['Destino', data.destino],
  ].filter(Boolean)
  return (
    <motion.div className="receipt" variants={stagger} initial="hidden" animate="show">
      <motion.div variants={rise} className="receipt-head"><SuccessCheck/><strong>{title}</strong><span>{brl(data.valor)}</span></motion.div>
      {rows.map(([k, v]) => <motion.div variants={rise} className="receipt-row" key={k}><span>{k}</span><strong>{v}</strong></motion.div>)}
      <motion.div variants={rise} className="receipt-auth"><span>Autenticação</span><code>{data.autenticacao}</code></motion.div>
      <motion.div variants={rise} className="receipt-actions">
        <CopyButton text={data.autenticacao} label="Copiar código" notify={notify}/>
        <button className="copy-button" onClick={() => window.print()}><Printer size={14}/> Imprimir</button>
      </motion.div>
    </motion.div>
  )
}

export function Empty({ icon: Icon, title, text, action }) {
  return (
    <motion.div className="empty-block" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
      {Icon && <div className="empty-icon"><Icon size={22}/></div>}
      <strong>{title}</strong>{text && <p>{text}</p>}{action}
    </motion.div>
  )
}
