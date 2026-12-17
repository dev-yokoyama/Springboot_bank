import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeftRight, Bell, Building2, ChartNoAxesCombined, ChevronDown, ChevronRight, CreditCard, FileText,
  Headphones, Home, LayoutDashboard, LockKeyhole, LogOut, Menu, PiggyBank, ReceiptText, Search, Settings,
  ShieldCheck, Users, Wallet, X,
} from 'lucide-react'
import { bank, loadSession, saveSession, setUnauthorizedHandler } from './api'
import AuthScreen from './AuthScreen'
import { brl, dayLabel, firstName, initials, time } from './format'
import { CashModal, PayModal, TransferModal } from './operations'
import { Cartoes, Contas, Dashboard, Emprestimos, Extrato, Investimentos, Pagamentos, Perfil, Transferencias } from './pages'
import { AdminAgencias, AdminClientes, AdminContas, AdminPainel } from './admin'
import { Logo } from './ui'

const CLIENT_NAV = [
  { label: 'Início', icon: Home },
  { label: 'Extrato', icon: ReceiptText },
  { label: 'Minhas contas', icon: Wallet },
  { label: 'Transferências', icon: ArrowLeftRight },
  { label: 'Pagamentos', icon: FileText },
  { label: 'Cartões', icon: CreditCard },
  { label: 'Investimentos', icon: ChartNoAxesCombined },
  { label: 'Empréstimos', icon: PiggyBank },
]
const ADMIN_NAV = [
  { label: 'Painel', icon: LayoutDashboard },
  { label: 'Clientes', icon: Users },
  { label: 'Contas', icon: Wallet },
  { label: 'Agências', icon: Building2 },
]

export default function App() {
  const [session, setSession] = useState(loadSession)
  const login = (s) => { saveSession(s); setSession(s) }
  const logout = useCallback(() => { saveSession(null); setSession(null) }, [])
  useEffect(() => setUnauthorizedHandler(logout), [logout])

  return (
    <AnimatePresence mode="wait">
      {session
        ? <motion.div key="app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Bank session={session} onLogout={logout}/></motion.div>
        : <motion.div key="auth" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.35 }}><AuthScreen onLogin={login}/></motion.div>}
    </AnimatePresence>
  )
}

function Bank({ session, onLogout }) {
  const staff = session.role === 'ADMIN' || session.role === 'FUNCIONARIO'
  const nav = staff ? ADMIN_NAV : CLIENT_NAV
  const [active, setActive] = useState(nav[0].label)
  const [perfil, setPerfil] = useState(null)
  const [contaId, setContaId] = useState(() => Number(localStorage.getItem('nexus.conta')) || null)
  const [extrato, setExtrato] = useState([])
  const [loading, setLoading] = useState(true)
  const [showBalance, setShowBalance] = useState(() => localStorage.getItem('nexus.hide') !== '1')
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [modal, setModal] = useState('')
  const [toast, setToast] = useState(null)
  const [seen, setSeen] = useState(() => Number(localStorage.getItem('nexus.seen')) || 0)
  const searchRef = useRef(null)

  const notify = useCallback((message, type = 'ok') => {
    setToast({ message, type, id: Date.now() })
    clearTimeout(window.__nexusToast)
    window.__nexusToast = setTimeout(() => setToast(null), 3200)
  }, [])

  const conta = useMemo(() => {
    const cs = perfil?.contas || []
    return cs.find((c) => c.id === contaId) || cs.find((c) => c.tipoConta === 'CORRENTE') || cs[0] || null
  }, [perfil, contaId])

  const reload = useCallback(async () => {
    try {
      const p = await bank.me()
      setPerfil(p)
      const cs = p.contas || []
      const atual = cs.find((c) => c.id === contaId) || cs.find((c) => c.tipoConta === 'CORRENTE') || cs[0]
      setExtrato(atual ? await bank.extrato(atual.id) : [])
    } catch (e) { notify(e.message, 'error') } finally { setLoading(false) }
  }, [contaId, notify])

  useEffect(() => { reload() }, [reload])
  useEffect(() => { if (contaId) localStorage.setItem('nexus.conta', contaId) }, [contaId])
  useEffect(() => { localStorage.setItem('nexus.hide', showBalance ? '0' : '1') }, [showBalance])
  useEffect(() => { if (session.novo) notify('Conta criada! Bem-vindo ao Nexus 🎉') }, []) // eslint-disable-line

  // Atualiza o saldo a cada 20s (para ver um Pix recebido sem recarregar a página)
  useEffect(() => { if (staff) return; const t = setInterval(reload, 20000); return () => clearInterval(t) }, [reload, staff])

  // Ctrl/⌘ + K foca a busca
  useEffect(() => {
    const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchRef.current?.focus() } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])

  const recebidos = extrato.filter((t) => t.entrada && (t.tipo === 'PIX' || t.tipo === 'TED')).slice(0, 5)
  const naoLidas = recebidos.filter((t) => t.id > seen).length

  const go = (label) => { setActive(label); setMobileNav(false); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const open = (m) => {
    if (!staff && !conta) return notify('Você ainda não tem uma conta ativa.', 'error')
    setModal(m)
  }
  const nome = perfil?.cliente?.name || (staff ? 'Administrador' : '')
  const common = { perfil, conta, extrato, loading, open, go, showBalance, setShowBalance, notify, reload, query, setQuery }

  const pages = {
    'Início': <Dashboard {...common}/>,
    'Extrato': <Extrato {...common}/>,
    'Minhas contas': <Contas {...common} contaId={conta?.id} setContaId={setContaId}/>,
    'Transferências': <Transferencias {...common}/>,
    'Pagamentos': <Pagamentos {...common}/>,
    'Cartões': <Cartoes {...common}/>,
    'Investimentos': <Investimentos/>,
    'Empréstimos': <Emprestimos notify={notify}/>,
    'Configurações': <Perfil perfil={perfil} onLogout={onLogout}/>,
    'Painel': <AdminPainel/>,
    'Clientes': <AdminClientes query={query}/>,
    'Contas': <AdminContas/>,
    'Agências': <AdminAgencias notify={notify}/>,
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="sidebar-top">
          <Logo/>
          <button className="mobile-close icon-button" onClick={() => setMobileNav(false)} aria-label="Fechar menu"><X size={19}/></button>
        </div>
        <div className="nav-caption">{staff ? 'ADMINISTRAÇÃO' : 'MENU PRINCIPAL'}</div>
        <nav className="main-nav">
          {nav.map(({ label, icon: Icon }, i) => (
            <motion.button key={label} className={`nav-item ${active === label ? 'active' : ''}`} onClick={() => go(label)}
              initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
              {active === label && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }}/>}
              <Icon size={19} strokeWidth={1.8}/><span>{label}</span>
              {active === label && <motion.span layoutId="nav-dot" className="nav-active-dot"/>}
            </motion.button>
          ))}
        </nav>
        <div className="nav-caption second-caption">CONTA</div>
        <nav className="main-nav">
          <button className={`nav-item ${active === 'Configurações' ? 'active' : ''}`} onClick={() => go('Configurações')}>
            {active === 'Configurações' && <motion.span layoutId="nav-pill" className="nav-pill"/>}<Settings size={19}/><span>Meu perfil</span>
          </button>
          <button className="nav-item" onClick={onLogout}><LogOut size={19}/><span>Sair</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon"><Headphones size={19}/></div>
            <strong>Precisa de ajuda?</strong>
            <p>Atendimento 24h pelo 0800 000 0000.</p>
            <button onClick={() => notify('Central de atendimento: 0800 000 0000 (24h).')}>Acessar suporte <ChevronRight size={14}/></button>
          </div>
          <div className="secure-note"><ShieldCheck size={15}/><span>Ambiente protegido</span><span className="secure-dot"/></div>
        </div>
      </aside>
      <AnimatePresence>{mobileNav && <motion.button className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileNav(false)} aria-label="Fechar menu"/>}</AnimatePresence>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Abrir menu"><Menu size={21}/></button>
            <div className="breadcrumb"><span>{staff ? 'Administração' : 'Visão geral'}</span><ChevronRight size={14}/>
              <AnimatePresence mode="wait"><motion.strong key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>{active === 'Configurações' ? 'Meu perfil' : active}</motion.strong></AnimatePresence>
            </div>
          </div>
          <div className="topbar-actions">
            <label className="search-box"><Search size={17}/>
              <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={staff ? 'Buscar clientes...' : 'Buscar movimentações...'}
                onKeyDown={(e) => { if (e.key === 'Enter') go(staff ? 'Clientes' : 'Extrato') }}/><kbd>Ctrl K</kbd></label>
            <div className="top-divider"/>
            {!staff && (
              <div className="notification-wrap">
                <button className="icon-button notification-button" onClick={() => { setNotifOpen(!notifOpen); setMenuOpen(false); if (recebidos[0]) { setSeen(recebidos[0].id); localStorage.setItem('nexus.seen', recebidos[0].id) } }} aria-label="Notificações">
                  <motion.span animate={naoLidas ? { rotate: [0, -14, 12, -8, 0] } : {}} transition={{ repeat: naoLidas ? Infinity : 0, repeatDelay: 3, duration: 0.6 }} style={{ display: 'grid' }}><Bell size={19}/></motion.span>
                  {naoLidas > 0 && <i/>}
                </button>
                <AnimatePresence>
                  {notifOpen && (
                    <motion.div className="notification-pop" initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }}>
                      <strong>Notificações</strong>
                      {recebidos.length === 0 ? <p>Você está em dia! Não há novos avisos.</p> : recebidos.map((t) => (
                        <div key={t.id} className="notif-item"><span className="dot"/><div><b>Você recebeu {brl(t.valor)}</b><small>de {t.contraparte} · {dayLabel(t.dataHora)}, {time(t.dataHora)}</small></div></div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
            <button className="profile-button" onClick={() => { setMenuOpen(!menuOpen); setNotifOpen(false) }}>
              <div className="avatar">{initials(nome) || 'N'}</div><span><strong>{staff ? 'Administrador' : nome}</strong><small>{staff ? session.role.toLowerCase() : conta ? `Conta ${conta.numero}` : 'Cliente'}</small></span><ChevronDown size={16}/>
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div className="profile-menu" initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }}>
                  <button onClick={() => go('Configurações')}>Meu perfil</button>
                  {!staff && <button onClick={() => go('Minhas contas')}>Minhas contas</button>}
                  <button onClick={onLogout}>Sair</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <div className="content">
          <AnimatePresence mode="wait">
            <motion.div key={active}>{pages[active]}</motion.div>
          </AnimatePresence>
          <footer className="footer"><span><LockKeyhole size={13}/> Seus dados estão protegidos. Segurança em cada detalhe.</span><span>© {new Date().getFullYear()} NEXUS · Banco Digital{!staff && perfil?.cliente ? ` · Olá, ${firstName(perfil.cliente.name)}` : ''}</span></footer>
        </div>
      </main>

      <TransferModal open={modal === 'transfer' || modal === 'transfer-ted'} ted={modal === 'transfer-ted'} onClose={() => setModal('')} conta={conta} onDone={reload} notify={notify}/>
      <PayModal open={modal === 'pay'} onClose={() => setModal('')} conta={conta} onDone={reload} notify={notify}/>
      <CashModal open={modal === 'deposito' || modal === 'saque'} tipo={modal === 'saque' ? 'saque' : 'deposito'} onClose={() => setModal('')} conta={conta} onDone={reload} notify={notify}/>

      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} className={`toast ${toast.type === 'error' ? 'toast-error' : ''}`}
            initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}>
            <span className="toast-check">{toast.type === 'error' ? '!' : '✓'}</span>{toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
