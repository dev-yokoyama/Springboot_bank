import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Building2, Landmark, Plus, Search, Users, Wallet, Activity, Briefcase } from 'lucide-react'
import { bank } from './api'
import { brl, CONTA_LABEL, dateTime, formatDoc, formatPhone, txTitle } from './format'
import { CountUp, Empty, Modal, Page, rise, Skeleton, stagger } from './ui'
import { PageHead } from './pages'
import { SubmitButton } from './AuthScreen'

function useLoad(fn, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [n, setN] = useState(0)
  useEffect(() => { let ok = true; setError(''); fn().then((d) => ok && setData(d)).catch((e) => ok && setError(e.message)); return () => { ok = false } }, [n, ...deps]) // eslint-disable-line
  return [data, error, () => setN((x) => x + 1)]
}

export function AdminPainel() {
  const [r, error] = useLoad(bank.resumo)
  const cards = r ? [
    [Users, 'Clientes', r.clientes, 'aqua', (v) => Math.round(v)],
    [Wallet, 'Contas abertas', r.contas, 'lavender', (v) => Math.round(v)],
    [Landmark, 'Total em custódia', r.totalEmCustodia, 'peach', brl],
    [Activity, 'Transações hoje', r.transacoesHoje, 'aqua', (v) => Math.round(v)],
    [Building2, 'Agências', r.agencias, 'lavender', (v) => Math.round(v)],
    [Briefcase, 'Funcionários', r.funcionarios, 'peach', (v) => Math.round(v)],
  ] : []
  return (
    <Page>
      <PageHead kicker="ADMINISTRAÇÃO" title="Painel do banco" sub="Visão geral de clientes, contas e movimentações."/>
      {error && <div className="form-error">{error}</div>}
      <motion.section className="stats-grid three" variants={stagger} initial="hidden" animate="show">
        {!r && [1, 2, 3].map((i) => <div key={i} className="stat-card"><Skeleton h={60}/></div>)}
        {cards.map(([Icon, l, v, c, f]) => (
          <motion.article variants={rise} whileHover={{ y: -4 }} className="stat-card" key={l}>
            <div className="stat-top"><div className={`stat-icon ${c}`}><Icon size={19}/></div><span className="stat-label">{l}</span></div>
            <div className="stat-value"><CountUp value={v} format={f}/></div>
          </motion.article>
        ))}
      </motion.section>
      <div className="panel">
        <div className="panel-heading"><div><span className="section-kicker">TEMPO REAL</span><h3>Últimas transações do banco</h3></div></div>
        <motion.div className="table" variants={stagger} initial="hidden" animate="show">
          <div className="tr th"><span>Data</span><span>Operação</span><span>Contraparte</span><span>Valor</span></div>
          {r?.ultimas.map((t) => <motion.div variants={rise} className="tr" key={t.id}><span>{dateTime(t.dataHora)}</span><span>{txTitle(t)}</span><span>{t.contraparte}</span><strong className={t.entrada ? 'positive-text' : 'negative-text'}>{t.entrada ? '+' : '−'} {brl(t.valor)}</strong></motion.div>)}
        </motion.div>
      </div>
    </Page>
  )
}

export function AdminClientes({ query }) {
  const [lista, error] = useLoad(bank.clientes)
  const [q, setQ] = useState(query || '')
  const filtrados = useMemo(() => (lista || []).filter((c) => `${c.name} ${c.email} ${c.cpfCnpj}`.toLowerCase().includes(q.toLowerCase())), [lista, q])
  return (
    <Page>
      <PageHead kicker="GERENCIAMENTO" title="Clientes" sub={lista ? `${lista.length} clientes cadastrados` : 'Carregando...'}>
        <label className="search-inline"><Search size={15}/><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome, e-mail ou CPF"/></label>
      </PageHead>
      {error && <div className="form-error">{error}</div>}
      <div className="panel">
        <motion.div className="table" variants={stagger} initial="hidden" animate="show" key={filtrados.length}>
          <div className="tr th"><span>Nome</span><span>CPF/CNPJ</span><span>E-mail</span><span>Celular</span></div>
          {filtrados.map((c) => <motion.div variants={rise} className="tr" key={c.id}><strong>{c.name}</strong><span>{formatDoc(c.cpfCnpj)}</span><span>{c.email}</span><span>{formatPhone(c.telefone)}</span></motion.div>)}
          {lista && !filtrados.length && <Empty icon={Users} title="Nenhum cliente encontrado"/>}
        </motion.div>
      </div>
    </Page>
  )
}

export function AdminContas() {
  const [lista, error] = useLoad(bank.contas)
  return (
    <Page>
      <PageHead kicker="GERENCIAMENTO" title="Contas" sub={lista ? `${lista.length} contas · ${brl(lista.reduce((s, c) => s + Number(c.saldo), 0))} em saldo` : 'Carregando...'}/>
      {error && <div className="form-error">{error}</div>}
      <div className="panel">
        <motion.div className="table five" variants={stagger} initial="hidden" animate="show">
          <div className="tr th"><span>Conta</span><span>Titular</span><span>Tipo</span><span>Status</span><span>Saldo</span></div>
          {(lista || []).map((c) => <motion.div variants={rise} className="tr" key={c.id}><strong>{c.numero}</strong><span>{c.cliente?.name}</span><span>{CONTA_LABEL[c.tipoConta]}</span><span><span className={`account-status ${c.statusConta !== 'ATIVA' ? 'warn' : ''}`}>{c.statusConta.toLowerCase()}</span></span><strong>{brl(c.saldo)}</strong></motion.div>)}
        </motion.div>
      </div>
    </Page>
  )
}

export function AdminAgencias({ notify }) {
  const [lista, error, reload] = useLoad(bank.agencias)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', endereco: '', telefone: '', email: '' })
  const [loading, setLoading] = useState(false)
  async function salvar(e) {
    e.preventDefault(); setLoading(true)
    try { await bank.criarAgencia({ ...form, ativa: true }); notify('Agência cadastrada.'); setOpen(false); setForm({ name: '', endereco: '', telefone: '', email: '' }); reload() }
    catch (err) { notify(err.message, 'error') } finally { setLoading(false) }
  }
  return (
    <Page>
      <PageHead kicker="GERENCIAMENTO" title="Agências" sub="Rede de atendimento do Nexus.">
        <button className="primary-button" onClick={() => setOpen(true)}><Plus size={15}/> Nova agência</button>
      </PageHead>
      {error && <div className="form-error">{error}</div>}
      <motion.div className="accounts-grid" variants={stagger} initial="hidden" animate="show" key={lista?.length}>
        {(lista || []).map((a) => (
          <motion.article variants={rise} whileHover={{ y: -4 }} className="account-tile" key={a.id}>
            <div className="account-tile-top"><div className="bank-icon"><Building2 size={19}/></div><div><strong>{a.name}</strong><span>Agência {String(a.id).padStart(4, '0')}</span></div><span className="account-status">{a.ativa === false ? 'inativa' : 'ativa'}</span></div>
            <div className="account-data single"><div><span>Endereço</span><strong>{a.endereco}</strong></div><div><span>Contato</span><strong>{a.email} · {formatPhone(a.telefone || '')}</strong></div></div>
          </motion.article>
        ))}
      </motion.div>
      <Modal open={open} onClose={() => setOpen(false)}>
        <div className="modal-icon"><Building2 size={22}/></div>
        <span className="section-kicker">NOVA AGÊNCIA</span><h2>Cadastrar agência</h2>
        <form onSubmit={salvar}>
          {[['name', 'Nome'], ['endereco', 'Endereço'], ['telefone', 'Telefone'], ['email', 'E-mail']].map(([k, l]) => (
            <label key={k}>{l}<input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required/></label>
          ))}
          <SubmitButton loading={loading}>Cadastrar</SubmitButton>
        </form>
      </Modal>
    </Page>
  )
}
