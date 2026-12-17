import { useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import { bank } from './api'
import { formatDoc, formatPhone, onlyDigits } from './format'
import { Logo, ease, rise, stagger } from './ui'

const vazio = { nome: '', email: '', cpfCnpj: '', telefone: '', endereco: '', senha: '', tipoConta: 'CORRENTE' }

// Cartão 3D que inclina acompanhando o mouse
function TiltCard() {
  const x = useMotionValue(0), y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [14, -14]), { stiffness: 200, damping: 18 })
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-18, 18]), { stiffness: 200, damping: 18 })
  const shine = useTransform(x, [-0.5, 0.5], ['0%', '100%'])
  return (
    <motion.div className="auth-card-stage"
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5) }}
      onMouseLeave={() => { x.set(0); y.set(0) }}>
      <motion.div className="auth-bank-card" style={{ rotateX: rx, rotateY: ry }}
        initial={{ opacity: 0, y: 60, rotateZ: -8 }} animate={{ opacity: 1, y: 0, rotateZ: -6 }} transition={{ delay: 0.35, type: 'spring', stiffness: 90, damping: 14 }}>
        <motion.span className="auth-card-shine" style={{ left: shine }}/>
        <div className="card-chip"/>
        <span className="auth-card-brand"><span className="brand-mark"><i/><i/><i/></span> NEXUS</span>
        <span className="auth-card-number">•••• •••• •••• 2026</span>
        <span className="auth-card-name">SEU NOME AQUI</span>
      </motion.div>
    </motion.div>
  )
}

export default function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [login, setLogin] = useState('')
  const [senha, setSenha] = useState('')
  const [form, setForm] = useState(vazio)
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [shake, setShake] = useState(0)

  const fail = (e) => { setError(e.message); setShake((s) => s + 1) }
  const set = (k) => (e) => {
    let v = e.target.value
    if (k === 'cpfCnpj') v = formatDoc(onlyDigits(v).slice(0, 14))
    if (k === 'telefone') v = formatPhone(v)
    setForm((f) => ({ ...f, [k]: v }))
  }

  async function entrar(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const r = await bank.login(login, senha)
      onLogin({ token: r.mensagem, role: r.role })
    } catch (err) { fail(err) } finally { setLoading(false) }
  }

  async function cadastrar(e) {
    e.preventDefault(); setError(''); setLoading(true)
    try {
      const r = await bank.registro({ ...form, cpfCnpj: onlyDigits(form.cpfCnpj), telefone: onlyDigits(form.telefone) })
      onLogin({ token: r.mensagem, role: r.role, novo: true })
    } catch (err) { fail(err) } finally { setLoading(false) }
  }

  const demo = (l, s) => { setMode('login'); setLogin(l); setSenha(s); setError('') }

  return (
    <div className="auth-shell">
      <div className="auth-blobs" aria-hidden>
        <span className="blob b1"/><span className="blob b2"/><span className="blob b3"/>
      </div>

      <section className="auth-hero">
        <motion.div variants={stagger} initial="hidden" animate="show" className="auth-hero-copy">
          <motion.div variants={rise}><Logo/></motion.div>
          <motion.h1 variants={rise}>Seu dinheiro,<br/><span className="gradient-text">em movimento.</span></motion.h1>
          <motion.p variants={rise}>Pix na hora, boletos, extrato completo e várias contas em um só lugar. Simples como deveria ser.</motion.p>
          <motion.ul variants={stagger} className="auth-perks">
            {[[Zap, 'Pix 24h com comprovante na hora'], [ShieldCheck, 'Login protegido com token JWT'], [Sparkles, 'Abra sua conta em menos de 1 minuto']].map(([Icon, t]) => (
              <motion.li variants={rise} key={t}><span><Icon size={15}/></span>{t}</motion.li>
            ))}
          </motion.ul>
        </motion.div>
        <TiltCard/>
      </section>

      <section className="auth-panel">
        <motion.div className="auth-box" initial={shake ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0, x: shake ? [0, -10, 10, -7, 7, 0] : 0 }}
          transition={{ duration: 0.5, ease }} key={`box-${shake}`}>
          <div className="auth-tabs">
            {[['login', 'Entrar'], ['registro', 'Abrir conta']].map(([m, label]) => (
              <button key={m} className={mode === m ? 'on' : ''} onClick={() => { setMode(m); setError('') }}>
                {mode === m && <motion.span layoutId="auth-tab" className="auth-tab-pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }}/>}
                <span>{label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {mode === 'login' ? (
              <motion.form key="login" onSubmit={entrar} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.28, ease }}>
                <h2>Bem-vindo de volta</h2>
                <p className="auth-sub">Entre com seu CPF, CNPJ ou e-mail.</p>
                <label className="field">CPF, CNPJ ou e-mail<input value={login} onChange={(e) => setLogin(e.target.value)} placeholder="000.000.000-00" autoComplete="username" required/></label>
                <label className="field">Senha
                  <span className="pass-wrap"><input type={show ? 'text' : 'password'} value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Sua senha" autoComplete="current-password" required/>
                    <button type="button" onClick={() => setShow(!show)} aria-label="Mostrar senha">{show ? <EyeOff size={16}/> : <Eye size={16}/>}</button></span>
                </label>
                <ErrorLine error={error}/>
                <SubmitButton loading={loading}>Entrar</SubmitButton>
                {(import.meta.env.DEV || import.meta.env.VITE_DEMO === 'true') && <div className="demo-logins">
                  <span>Contas de demonstração</span>
                  <div>
                    <button type="button" onClick={() => demo('maria@nexus.dev', 'maria123')}>Maria</button>
                    <button type="button" onClick={() => demo('joao@nexus.dev', 'joao123')}>João</button>
                    <button type="button" onClick={() => demo('admin', 'admin123')}>Admin</button>
                  </div>
                </div>}
              </motion.form>
            ) : (
              <motion.form key="registro" onSubmit={cadastrar} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.28, ease }}>
                <h2>Abra sua conta</h2>
                <p className="auth-sub">Grátis, sem tarifa de manutenção.</p>
                <motion.div className="field-grid" variants={stagger} initial="hidden" animate="show">
                  <motion.label variants={rise} className="field span-2">Nome completo<input value={form.nome} onChange={set('nome')} placeholder="Como no documento" required/></motion.label>
                  <motion.label variants={rise} className="field">CPF ou CNPJ<input value={form.cpfCnpj} onChange={set('cpfCnpj')} placeholder="000.000.000-00" inputMode="numeric" required/></motion.label>
                  <motion.label variants={rise} className="field">Celular<input value={form.telefone} onChange={set('telefone')} placeholder="(11) 90000-0000" inputMode="tel" required/></motion.label>
                  <motion.label variants={rise} className="field span-2">E-mail<input type="email" value={form.email} onChange={set('email')} placeholder="voce@email.com" required/></motion.label>
                  <motion.label variants={rise} className="field span-2">Endereço<input value={form.endereco} onChange={set('endereco')} placeholder="Rua, número - Cidade/UF" required/></motion.label>
                  <motion.label variants={rise} className="field">Tipo de conta
                    <select value={form.tipoConta} onChange={set('tipoConta')}>
                      <option value="CORRENTE">Corrente</option><option value="POUPANCA">Poupança</option><option value="SALARIO">Salário</option>
                    </select>
                  </motion.label>
                  <motion.label variants={rise} className="field">Senha<input type="password" value={form.senha} onChange={set('senha')} placeholder="Mín. 8 caracteres" minLength={8} autoComplete="new-password" required/></motion.label>
                </motion.div>
                <ErrorLine error={error}/>
                <SubmitButton loading={loading}>Criar minha conta</SubmitButton>
              </motion.form>
            )}
          </AnimatePresence>
          <div className="auth-secure"><LockKeyhole size={13}/> Conexão segura · Seus dados são criptografados</div>
        </motion.div>
      </section>
    </div>
  )
}

function ErrorLine({ error }) {
  return (
    <AnimatePresence>
      {error && <motion.div className="form-error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>{error}</motion.div>}
    </AnimatePresence>
  )
}

export function SubmitButton({ loading, children, onClick, disabled, type = 'submit' }) {
  return (
    <motion.button type={type} onClick={onClick} className="primary-button full" disabled={loading || disabled} whileTap={{ scale: 0.97 }}>
      {loading ? <span className="spinner"/> : <>{children} <ArrowRight size={16}/></>}
    </motion.button>
  )
}
