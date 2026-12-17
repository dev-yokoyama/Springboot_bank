import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowDownLeft, ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, ArrowUpRight, Barcode, ChevronRight,
  CreditCard, Download, Eye, EyeOff, Filter, KeyRound, Landmark, Lock, LockOpen, Mail, Phone, Plus,
  Receipt as ReceiptIcon, RotateCw, ShoppingBag, Sparkles, UserRound, Wallet,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { bank } from './api'
import {
  brl, CONTA_LABEL, dateTime, dayLabel, firstName, formatDoc, formatPhone, greeting, time, todayLong, txTitle,
} from './format'
import { PayForm } from './operations'
import { CopyButton, CountUp, Empty, Modal, Page, Receipt, rise, Skeleton, stagger } from './ui'

const TX_ICON = { PIX: [ArrowUpRight, ArrowDownLeft], TED: [ArrowUpRight, ArrowDownLeft], DEPOSITO: [Download, Download], SAQUE: [ArrowUpFromLine, ArrowUpFromLine], PAGAMENTO: [ShoppingBag, ShoppingBag] }
const TX_COLOR = (t) => (t.entrada ? 'mint' : t.tipo === 'PAGAMENTO' ? 'amber' : t.tipo === 'SAQUE' ? 'blue' : 'violet')

export function TxRow({ t, onClick, hidden }) {
  const Icon = (TX_ICON[t.tipo] || [ArrowUpRight, ArrowDownLeft])[t.entrada ? 1 : 0]
  return (
    <motion.button layout variants={rise} className="transaction tx-button" onClick={onClick} whileHover={{ x: 4 }}>
      <div className={`transaction-icon ${TX_COLOR(t)}`}><Icon size={17}/></div>
      <div className="transaction-info"><strong>{txTitle(t)}</strong><span>{dayLabel(t.dataHora)}, {time(t.dataHora)} · {t.tipo === 'PIX' || t.tipo === 'TED' ? t.descricao : t.contraparte}</span></div>
      <strong className={`transaction-amount ${t.entrada ? 'in' : 'out'}`}>{hidden ? '•••' : `${t.entrada ? '+' : '−'} ${brl(t.valor)}`}</strong>
    </motion.button>
  )
}

// Saldo de cada dia do período, reconstruído a partir do extrato
function serieSaldo(extrato, saldoAtual, dias) {
  const out = []
  const hoje = new Date(); hoje.setHours(23, 59, 59, 999)
  let saldo = Number(saldoAtual) || 0
  const ordenado = [...extrato].sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora))
  let i = 0
  for (let d = 0; d < dias; d++) {
    const fim = new Date(hoje); fim.setDate(hoje.getDate() - d)
    while (i < ordenado.length && new Date(ordenado[i].dataHora) > fim) {
      const t = ordenado[i++]; saldo += t.entrada ? -Number(t.valor) : Number(t.valor)
    }
    out.unshift({ day: dias <= 7 ? fim.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') : fim.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), value: Math.round(saldo * 100) / 100 })
  }
  return out
}

function doMes(extrato) {
  const ini = new Date(); ini.setDate(1); ini.setHours(0, 0, 0, 0)
  let entradas = 0, saidas = 0
  extrato.forEach((t) => { if (new Date(t.dataHora) >= ini) t.entrada ? (entradas += Number(t.valor)) : (saidas += Number(t.valor)) })
  return { entradas, saidas }
}

// ======================= INÍCIO =======================
export function Dashboard({ perfil, conta, extrato, loading, open, go, showBalance, setShowBalance, notify }) {
  const [period, setPeriod] = useState(7)
  const [sel, setSel] = useState(null)
  const nome = perfil?.cliente?.name || perfil?.login || ''
  const dados = useMemo(() => serieSaldo(extrato, conta?.saldo, period), [extrato, conta, period])
  const mes = useMemo(() => doMes(extrato), [extrato])
  const movimentado = useMemo(() => {
    const ini = Date.now() - period * 86400000
    return extrato.filter((t) => new Date(t.dataHora) >= ini).reduce((s, t) => s + Number(t.valor), 0)
  }, [extrato, period])

  return (
    <Page>
      <section className="welcome-row">
        <motion.div className="welcome-copy" variants={stagger} initial="hidden" animate="show">
          <motion.div variants={rise} className="eyebrow"><span className="eyebrow-line"/> {todayLong()}</motion.div>
          <motion.h1 variants={rise}>{greeting()}, {firstName(nome)} <motion.span className="wave" animate={{ rotate: [0, 18, -8, 18, 0] }} transition={{ delay: 0.8, duration: 1.2 }}>👋</motion.span></motion.h1>
          <motion.p variants={rise}>Seu dinheiro, seus planos e tudo o que importa.<br className="desktop-break"/> Tudo em um só lugar.</motion.p>
          <motion.div variants={rise} className="welcome-actions">
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} className="primary-button" onClick={() => open('transfer')}>Fazer um Pix <ArrowUpRight size={16}/></motion.button>
            <button className="text-button" onClick={() => go('Extrato')}>Ver extrato <ChevronRight size={16}/></button>
          </motion.div>
        </motion.div>
        <motion.div className="welcome-art" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.15 }}>
          <div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
          <div className="art-glass glass-one"/><div className="art-glass glass-two"/>
          <div className="art-wordmark"><span className="brand-mark large"><i/><i/><i/></span><span>NEXUS</span><small>SIMPLIFIQUE SUA VIDA</small></div>
          <div className="art-spark spark-one"/><div className="art-spark spark-two"/>
        </motion.div>
      </section>

      <section className="section-heading">
        <div><span className="section-kicker">RESUMO FINANCEIRO</span><h2>Suas finanças</h2></div>
        <span className="period-select static">{new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span>
      </section>

      <motion.section className="stats-grid" variants={stagger} initial="hidden" animate="show">
        <motion.article variants={rise} className="stat-card balance-card">
          <div className="stat-top"><div className="stat-icon aqua"><Wallet size={19}/></div><span className="stat-label">Saldo disponível</span><button className="tiny-icon" onClick={() => setShowBalance(!showBalance)} aria-label="Mostrar ou ocultar saldo">{showBalance ? <Eye size={16}/> : <EyeOff size={16}/>}</button></div>
          <div className="stat-value">{loading ? <Skeleton h={28} w="70%"/> : <CountUp value={conta?.saldo} hidden={!showBalance}/>}</div>
          <div className="stat-foot"><span className="neutral">{conta ? CONTA_LABEL[conta.tipoConta] : 'Sem conta'}</span></div>
        </motion.article>
        <motion.article variants={rise} className="stat-card">
          <div className="stat-top"><div className="stat-icon lavender"><ArrowDownLeft size={19}/></div><span className="stat-label">Entradas no mês</span></div>
          <div className="stat-value"><CountUp value={mes.entradas} hidden={!showBalance}/></div>
          <div className="stat-foot"><span className="positive"><ArrowUpRight size={14}/> recebidos</span><span>desde o dia 1º</span></div>
        </motion.article>
        <motion.article variants={rise} className="stat-card">
          <div className="stat-top"><div className="stat-icon peach"><ArrowUpRight size={19}/></div><span className="stat-label">Saídas no mês</span></div>
          <div className="stat-value"><CountUp value={mes.saidas} hidden={!showBalance}/></div>
          <div className="stat-foot"><span className={mes.saidas > mes.entradas ? 'negative' : 'neutral'}>{mes.saidas > mes.entradas ? 'Gastos acima das entradas' : 'Dentro do esperado'}</span></div>
        </motion.article>
        <motion.article variants={rise} className="stat-card account-card">
          <div className="account-card-top"><div className="bank-icon"><Landmark size={19}/></div><div><span className="stat-label">Conta principal</span><strong>{conta ? `Ag ${String(conta.agencia?.id ?? 1).padStart(4, '0')} · Conta ${conta.numero}` : '—'}</strong></div><span className={`account-status ${conta?.statusConta !== 'ATIVA' ? 'warn' : ''}`}>{conta?.statusConta === 'ATIVA' ? 'Ativa' : conta?.statusConta?.toLowerCase()}</span></div>
          <div className="account-bottom"><span>{conta ? CONTA_LABEL[conta.tipoConta] : ''}</span><button onClick={() => go('Minhas contas')}>Ver conta <ChevronRight size={14}/></button></div>
        </motion.article>
      </motion.section>

      <section className="dashboard-grid">
        <motion.article className="panel chart-panel" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.5 }}>
          <div className="panel-heading"><div><span className="section-kicker">ACOMPANHAMENTO</span><h3>Evolução do saldo</h3></div>
            <div className="segmented">{[7, 30, 90].map((p) => <button key={p} className={period === p ? 'selected' : ''} onClick={() => setPeriod(p)}>{period === p && <motion.span layoutId="seg-pill" className="seg-pill"/>}<span>{p} dias</span></button>)}</div></div>
          <div className="chart-summary"><strong>{showBalance ? brl(movimentado) : '••••'}</strong><span><i/> movimentado no período</span></div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dados} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
                <defs><linearGradient id="nexusGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#18b7ae" stopOpacity={0.25}/><stop offset="100%" stopColor="#18b7ae" stopOpacity={0.015}/></linearGradient></defs>
                <CartesianGrid stroke="#edf1f4" strokeDasharray="4 5" vertical={false}/>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8995a4', fontSize: 11 }} dy={10} interval="preserveStartEnd" minTickGap={18}/>
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#a0aab5', fontSize: 10 }} tickFormatter={(v) => (showBalance ? `${(v / 1000).toFixed(1)}k` : '')}/>
                <Tooltip formatter={(v) => [showBalance ? brl(v) : '••••', 'Saldo']} contentStyle={{ border: '1px solid #e9eef1', borderRadius: 12, boxShadow: '0 8px 30px #1a344012', fontSize: 12 }}/>
                <Area key={period} type="monotone" dataKey="value" stroke="#13aaa2" strokeWidth={2.5} fill="url(#nexusGradient)" animationDuration={1100} activeDot={{ r: 5, fill: '#13aaa2', stroke: '#fff', strokeWidth: 3 }}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend"><span><i className="legend-dot"/> Saldo ao fim de cada dia</span><button onClick={() => go('Extrato')}>Ver extrato <ArrowUpRight size={14}/></button></div>
        </motion.article>

        <motion.article className="panel transactions-panel" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.5 }}>
          <div className="panel-heading"><div><span className="section-kicker">ATIVIDADE DA CONTA</span><h3>Últimas movimentações</h3></div><button className="more-button" onClick={() => go('Extrato')}>Ver todas <ChevronRight size={15}/></button></div>
          <motion.div className="transaction-list" variants={stagger} initial="hidden" animate="show" key={extrato.length}>
            {loading && [1, 2, 3, 4].map((i) => <div className="transaction" key={i}><Skeleton h={40} w={40} r={12}/><div style={{ flex: 1, display: 'grid', gap: 6 }}><Skeleton h={12} w="60%"/><Skeleton h={10} w="40%"/></div></div>)}
            {!loading && extrato.slice(0, 5).map((t) => <TxRow key={t.id} t={t} hidden={!showBalance} onClick={() => setSel(t)}/>)}
            {!loading && extrato.length === 0 && <div className="empty-state">Nenhuma movimentação ainda. Que tal fazer um depósito?</div>}
          </motion.div>
          <button className="all-transactions" onClick={() => go('Extrato')}>Acessar extrato completo <ArrowUpRight size={15}/></button>
        </motion.article>
      </section>

      <section className="bottom-grid">
        <motion.article className="quick-panel panel" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <div className="panel-heading"><div><span className="section-kicker">ACESSO RÁPIDO</span><h3>O que você precisa?</h3></div></div>
          <motion.div className="quick-actions" variants={stagger} initial="hidden" animate="show">
            {[
              ['transfer', 'mint', ArrowLeftRight, 'Pix', 'Envie na hora'],
              ['pay', 'lilac', Barcode, 'Pagar', 'Contas e boletos'],
              ['deposito', 'sand', ArrowDownToLine, 'Depositar', 'Adicione dinheiro'],
              ['saque', 'blue', ArrowUpFromLine, 'Sacar', 'Caixa 24h'],
            ].map(([m, c, Icon, t, s]) => (
              <motion.button variants={rise} whileHover={{ y: -4 }} whileTap={{ scale: 0.95 }} key={m} onClick={() => open(m)}>
                <span className={`quick-icon ${c}`}><Icon size={19}/></span><strong>{t}</strong><small>{s}</small>
              </motion.button>
            ))}
          </motion.div>
        </motion.article>
        <motion.article className="card-promo" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <div className="promo-copy"><span className="promo-label"><Sparkles size={13}/> DO SEU JEITO</span><h3>Seu banco.<br/>Suas possibilidades.</h3><p>Simule investimentos e empréstimos em segundos.</p><button onClick={() => go('Investimentos')}>Simular investimento <ArrowUpRight size={15}/></button></div>
          <div className="promo-visual"><div className="promo-circle"/><motion.div className="bank-card" animate={{ y: [0, -8, 0], rotate: [-8, -5, -8] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}><div className="card-chip"/><span className="card-logo">N.</span><small>NEXUS</small><i/></motion.div></div>
        </motion.article>
      </section>
      <TxModal t={sel} onClose={() => setSel(null)} conta={conta} perfil={perfil} notify={notify}/>
    </Page>
  )
}

export function TxModal({ t, onClose, conta, perfil, notify }) {
  const data = t && {
    ...t,
    origem: t.entrada ? t.contraparte : `${perfil?.cliente?.name} · CC ${conta?.numero}`,
    destino: t.entrada ? `${perfil?.cliente?.name} · CC ${conta?.numero}` : t.contraparte,
  }
  return (
    <Modal open={!!t} onClose={onClose}>
      {data && <Receipt data={data} title={txTitle(t)} notify={notify}/>}
    </Modal>
  )
}

// ======================= EXTRATO =======================
export function Extrato({ conta, extrato, loading, query, setQuery, perfil, notify, showBalance, reload }) {
  const [filtro, setFiltro] = useState('todos')
  const [dias, setDias] = useState(30)
  const [sel, setSel] = useState(null)
  const lista = useMemo(() => {
    const ini = dias ? Date.now() - dias * 86400000 : 0
    return extrato.filter((t) => new Date(t.dataHora) >= ini)
      .filter((t) => filtro === 'todos' || (filtro === 'entradas' ? t.entrada : !t.entrada))
      .filter((t) => `${txTitle(t)} ${t.descricao} ${t.contraparte}`.toLowerCase().includes(query.toLowerCase()))
  }, [extrato, filtro, dias, query])
  const grupos = useMemo(() => {
    const g = new Map()
    lista.forEach((t) => { const k = dayLabel(t.dataHora); g.set(k, [...(g.get(k) || []), t]) })
    return [...g.entries()]
  }, [lista])
  const totalIn = lista.filter((t) => t.entrada).reduce((s, t) => s + Number(t.valor), 0)
  const totalOut = lista.filter((t) => !t.entrada).reduce((s, t) => s + Number(t.valor), 0)

  function exportar() {
    const linhas = [['Data', 'Tipo', 'Descrição', 'Contraparte', 'Valor', 'Saldo após', 'Autenticação'],
      ...lista.map((t) => [dateTime(t.dataHora), t.tipo, t.descricao || '', t.contraparte || '', (t.entrada ? '' : '-') + Number(t.valor).toFixed(2).replace('.', ','), Number(t.saldoApos).toFixed(2).replace('.', ','), t.autenticacao])]
    const csv = '﻿' + linhas.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `extrato-nexus-${conta?.numero}.csv`; a.click()
    notify('Extrato exportado em CSV.')
  }

  return (
    <Page>
      <PageHead kicker="CONTA CORRENTE" title="Extrato" sub={conta && `Ag ${String(conta.agencia?.id ?? 1).padStart(4, '0')} · Conta ${conta.numero}`}>
        <button className="ghost-button" onClick={reload}><RotateCw size={15}/> Atualizar</button>
        <button className="primary-button" onClick={exportar} disabled={!lista.length}><Download size={15}/> Exportar CSV</button>
      </PageHead>
      <motion.div className="stats-grid three" variants={stagger} initial="hidden" animate="show">
        <motion.article variants={rise} className="stat-card"><span className="stat-label">Saldo atual</span><div className="stat-value"><CountUp value={conta?.saldo} hidden={!showBalance}/></div></motion.article>
        <motion.article variants={rise} className="stat-card"><span className="stat-label">Entradas no período</span><div className="stat-value positive-text"><CountUp value={totalIn} hidden={!showBalance}/></div></motion.article>
        <motion.article variants={rise} className="stat-card"><span className="stat-label">Saídas no período</span><div className="stat-value negative-text"><CountUp value={totalOut} hidden={!showBalance}/></div></motion.article>
      </motion.div>
      <div className="panel">
        <div className="toolbar">
          <div className="segmented">{[['todos', 'Tudo'], ['entradas', 'Entradas'], ['saidas', 'Saídas']].map(([k, l]) => <button key={k} className={filtro === k ? 'selected' : ''} onClick={() => setFiltro(k)}>{filtro === k && <motion.span layoutId="ext-f" className="seg-pill"/>}<span>{l}</span></button>)}</div>
          <div className="segmented">{[[7, '7d'], [30, '30d'], [90, '90d'], [0, 'Tudo']].map(([k, l]) => <button key={k} className={dias === k ? 'selected' : ''} onClick={() => setDias(k)}>{dias === k && <motion.span layoutId="ext-d" className="seg-pill"/>}<span>{l}</span></button>)}</div>
          <label className="search-inline"><Filter size={15}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filtrar por nome ou descrição"/></label>
        </div>
        {loading ? <div style={{ display: 'grid', gap: 12, padding: '12px 0' }}>{[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} h={44}/>)}</div> : (
          <motion.div variants={stagger} initial="hidden" animate="show" key={`${filtro}-${dias}`}>
            {grupos.map(([dia, ts]) => (
              <motion.div key={dia} variants={rise} className="day-group">
                <div className="day-label">{dia}</div>
                <motion.div className="transaction-list" variants={stagger}>{ts.map((t) => <TxRow key={t.id} t={t} hidden={!showBalance} onClick={() => setSel(t)}/>)}</motion.div>
              </motion.div>
            ))}
            {grupos.length === 0 && <Empty icon={ReceiptIcon} title="Nada por aqui" text="Nenhuma movimentação encontrada com esses filtros."/>}
          </motion.div>
        )}
      </div>
      <TxModal t={sel} onClose={() => setSel(null)} conta={conta} perfil={perfil} notify={notify}/>
    </Page>
  )
}

export function PageHead({ kicker, title, sub, children }) {
  return (
    <motion.section className="page-head" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div><span className="section-kicker">{kicker}</span><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      <div className="page-head-actions">{children}</div>
    </motion.section>
  )
}

// ======================= MINHAS CONTAS =======================
export function Contas({ perfil, contaId, setContaId, reload, notify, showBalance }) {
  const [abrindo, setAbrindo] = useState(false)
  const contas = perfil?.contas || []
  const tipos = ['CORRENTE', 'POUPANCA', 'SALARIO'].filter((t) => !contas.some((c) => c.tipoConta === t && c.statusConta !== 'INATIVA'))

  async function abrir(tipo) {
    try { await bank.abrirConta(tipo); notify(`${CONTA_LABEL[tipo]} aberta com sucesso!`); setAbrindo(false); reload() } catch (e) { notify(e.message, 'error') }
  }
  async function toggle(c) {
    try {
      c.statusConta === 'BLOQUEADA' ? await bank.desbloquear(c.id) : await bank.bloquear(c.id)
      notify(c.statusConta === 'BLOQUEADA' ? 'Conta desbloqueada.' : 'Conta bloqueada. Nenhuma movimentação será permitida.')
      reload()
    } catch (e) { notify(e.message, 'error') }
  }
  const cli = perfil?.cliente
  return (
    <Page>
      <PageHead kicker="SUAS CONTAS" title="Minhas contas" sub="Gerencie suas contas e seus dados bancários.">
        {tipos.length > 0 && <button className="primary-button" onClick={() => setAbrindo(true)}><Plus size={15}/> Abrir nova conta</button>}
      </PageHead>
      <motion.div className="accounts-grid" variants={stagger} initial="hidden" animate="show">
        {contas.map((c) => (
          <motion.article layout variants={rise} key={c.id} className={`account-tile ${c.id === contaId ? 'selected' : ''}`} whileHover={{ y: -4 }}>
            <div className="account-tile-top">
              <div className="bank-icon"><Landmark size={19}/></div>
              <div><strong>{CONTA_LABEL[c.tipoConta]}</strong><span>Aberta em {new Date(c.dataAbertura + 'T00:00').toLocaleDateString('pt-BR')}</span></div>
              <span className={`account-status ${c.statusConta !== 'ATIVA' ? 'warn' : ''}`}>{c.statusConta.toLowerCase()}</span>
            </div>
            <div className="account-tile-balance"><small>Saldo</small><CountUp value={c.saldo} hidden={!showBalance}/></div>
            <div className="account-data">
              <div><span>Banco</span><strong>NEXUS</strong></div>
              <div><span>Agência</span><strong>{String(c.agencia?.id ?? 1).padStart(4, '0')}</strong></div>
              <div><span>Conta</span><strong>{c.numero}</strong></div>
            </div>
            <div className="account-tile-actions">
              <CopyButton text={`NEXUS Banco Digital\nAgência: ${String(c.agencia?.id ?? 1).padStart(4, '0')}\nConta: ${c.numero}\nTitular: ${cli?.name}\nCPF/CNPJ: ${formatDoc(cli?.cpfCnpj)}`} label="Copiar dados" notify={notify}/>
              {c.id !== contaId ? <button className="copy-button" onClick={() => { setContaId(c.id); notify('Conta selecionada como principal.') }}>Usar esta conta</button> : <span className="tag">Em uso</span>}
              <button className={`copy-button ${c.statusConta === 'BLOQUEADA' ? '' : 'danger'}`} onClick={() => toggle(c)}>{c.statusConta === 'BLOQUEADA' ? <><LockOpen size={14}/> Desbloquear</> : <><Lock size={14}/> Bloquear</>}</button>
            </div>
          </motion.article>
        ))}
      </motion.div>

      <motion.div className="panel keys-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="panel-heading"><div><span className="section-kicker">PIX</span><h3>Suas chaves Pix</h3></div></div>
        <p className="muted">Qualquer pessoa pode te enviar um Pix usando uma dessas chaves. Elas apontam para sua conta corrente.</p>
        <div className="keys-list">
          {cli && [[KeyRound, 'CPF/CNPJ', formatDoc(cli.cpfCnpj)], [Mail, 'E-mail', cli.email], [Phone, 'Celular', formatPhone(cli.telefone)]].map(([Icon, l, v]) => (
            <div className="key-item" key={l}><span className="quick-icon mint"><Icon size={16}/></span><div><small>{l}</small><strong>{v}</strong></div><CopyButton text={v} label="" notify={notify}/></div>
          ))}
        </div>
      </motion.div>

      <Modal open={abrindo} onClose={() => setAbrindo(false)}>
        <div className="modal-icon"><Plus size={22}/></div>
        <span className="section-kicker">NOVA CONTA</span>
        <h2>Qual conta você quer abrir?</h2>
        <p>Sem tarifas. A conta fica disponível na hora.</p>
        <motion.div className="choice-list" variants={stagger} initial="hidden" animate="show">
          {tipos.map((t) => <motion.button variants={rise} whileHover={{ x: 4 }} key={t} onClick={() => abrir(t)}><Landmark size={18}/><span><strong>{CONTA_LABEL[t]}</strong><small>{t === 'POUPANCA' ? 'Guarde dinheiro com rendimento' : t === 'SALARIO' ? 'Para receber seu salário' : 'Para o dia a dia'}</small></span><ChevronRight size={16}/></motion.button>)}
        </motion.div>
      </Modal>
    </Page>
  )
}

// ======================= TRANSFERÊNCIAS =======================
export function Transferencias({ extrato, open, showBalance, conta, perfil, notify }) {
  const [sel, setSel] = useState(null)
  const transf = extrato.filter((t) => t.tipo === 'PIX' || t.tipo === 'TED')
  const contatos = [...new Set(transf.filter((t) => !t.entrada).map((t) => t.contraparte))].slice(0, 6)
  return (
    <Page>
      <PageHead kicker="ÁREA PIX" title="Transferências" sub="Envie dinheiro na hora, 24 horas por dia."/>
      <motion.div className="action-cards" variants={stagger} initial="hidden" animate="show">
        {[['transfer', ArrowLeftRight, 'Transferir com Pix', 'Por chave, CPF ou e-mail', 'mint'], ['transfer-ted', Landmark, 'TED', 'Por agência e conta', 'lilac'], ['deposito', ArrowDownToLine, 'Depositar', 'Adicione dinheiro à conta', 'sand'], ['saque', ArrowUpFromLine, 'Sacar', 'Retire em caixa 24h', 'blue']].map(([m, Icon, t, s, c]) => (
          <motion.button variants={rise} whileHover={{ y: -5, boxShadow: '0 18px 40px rgba(19,170,162,.14)' }} whileTap={{ scale: 0.97 }} key={m} className="action-card" onClick={() => open(m)}>
            <span className={`quick-icon ${c}`}><Icon size={20}/></span><strong>{t}</strong><small>{s}</small>
          </motion.button>
        ))}
      </motion.div>
      {contatos.length > 0 && (
        <div className="panel">
          <div className="panel-heading"><div><span className="section-kicker">CONTATOS RECENTES</span><h3>Para quem você enviou</h3></div></div>
          <motion.div className="contacts" variants={stagger} initial="hidden" animate="show">
            {contatos.map((n) => <motion.div variants={rise} className="contact" key={n}><span className="avatar">{n.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span><small>{n.split(' ')[0]}</small></motion.div>)}
          </motion.div>
        </div>
      )}
      <div className="panel">
        <div className="panel-heading"><div><span className="section-kicker">HISTÓRICO</span><h3>Pix e TED</h3></div></div>
        <motion.div className="transaction-list" variants={stagger} initial="hidden" animate="show">
          {transf.slice(0, 12).map((t) => <TxRow key={t.id} t={t} hidden={!showBalance} onClick={() => setSel(t)}/>)}
          {transf.length === 0 && <Empty icon={ArrowLeftRight} title="Nenhuma transferência ainda" text="Seus Pix e TEDs aparecem aqui."/>}
        </motion.div>
      </div>
      <TxModal t={sel} onClose={() => setSel(null)} conta={conta} perfil={perfil} notify={notify}/>
    </Page>
  )
}

// ======================= PAGAMENTOS =======================
export function Pagamentos({ conta, extrato, reload, notify, showBalance, perfil }) {
  const [sel, setSel] = useState(null)
  const pags = extrato.filter((t) => t.tipo === 'PAGAMENTO')
  return (
    <Page>
      <PageHead kicker="CONTAS E BOLETOS" title="Pagamentos" sub="Pague boletos digitando ou colando a linha digitável."/>
      <div className="two-col">
        <motion.div className="panel" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="panel-heading"><div><span className="section-kicker">NOVO PAGAMENTO</span><h3>Pagar boleto</h3></div></div>
          <PayForm conta={conta} onDone={reload} notify={notify}/>
        </motion.div>
        <motion.div className="panel" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="panel-heading"><div><span className="section-kicker">HISTÓRICO</span><h3>Pagamentos realizados</h3></div></div>
          <motion.div className="transaction-list" variants={stagger} initial="hidden" animate="show">
            {pags.map((t) => <TxRow key={t.id} t={t} hidden={!showBalance} onClick={() => setSel(t)}/>)}
            {pags.length === 0 && <Empty icon={Barcode} title="Nenhum pagamento" text="Os boletos pagos aparecem aqui."/>}
          </motion.div>
        </motion.div>
      </div>
      <TxModal t={sel} onClose={() => setSel(null)} conta={conta} perfil={perfil} notify={notify}/>
    </Page>
  )
}

// ======================= CARTÕES =======================
function cardNumber(conta) {
  const seed = String(conta?.numero || '00000-0').replace(/\D/g, '')
  const body = ('5162' + seed + '7391' + seed).slice(0, 15)
  // dígito verificador de Luhn para o número parecer real
  let sum = 0
  for (let i = 0; i < 15; i++) { let d = +body[14 - i]; if (i % 2 === 0) { d *= 2; if (d > 9) d -= 9 } sum += d }
  return body + ((10 - (sum % 10)) % 10)
}
export function Cartoes({ conta, perfil, extrato, notify }) {
  const [flip, setFlip] = useState(false)
  const [revelar, setRevelar] = useState(false)
  const [bloq, setBloq] = useState(() => localStorage.getItem('nexus.cardLock') === '1')
  const num = cardNumber(conta)
  const nome = (perfil?.cliente?.name || '').toUpperCase()
  const gastos = extrato.filter((t) => !t.entrada && new Date(t.dataHora).getMonth() === new Date().getMonth()).reduce((s, t) => s + Number(t.valor), 0)
  const limite = 5000
  const toggle = () => { const v = !bloq; setBloq(v); localStorage.setItem('nexus.cardLock', v ? '1' : '0'); notify(v ? 'Cartão bloqueado temporariamente.' : 'Cartão desbloqueado.') }
  return (
    <Page>
      <PageHead kicker="CARTÃO DE DÉBITO VIRTUAL" title="Cartões" sub="Clique no cartão para ver o verso."/>
      <div className="two-col">
        <div className="card-stage">
          <motion.div className={`flip-card ${bloq ? 'locked' : ''}`} onClick={() => setFlip(!flip)} animate={{ rotateY: flip ? 180 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} whileHover={{ scale: 1.03 }}>
            <div className="flip-face front">
              <div className="card-chip"/><span className="auth-card-brand"><span className="brand-mark"><i/><i/><i/></span> NEXUS</span>
              <span className="auth-card-number">{revelar ? num.replace(/(\d{4})(?=\d)/g, '$1 ') : `•••• •••• •••• ${num.slice(-4)}`}</span>
              <div className="card-foot"><span>{nome}</span><span>{revelar ? '12/31' : '••/••'}</span></div>
              {bloq && <div className="card-lock"><Lock size={28}/> Bloqueado</div>}
            </div>
            <div className="flip-face back"><div className="mag"/><div className="cvv"><span>CVV</span><strong>{revelar ? num.slice(3, 6) : '•••'}</strong></div><small>Cartão virtual de débito · uso exclusivo em compras online</small></div>
          </motion.div>
        </div>
        <motion.div className="panel" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="panel-heading"><div><span className="section-kicker">CONTROLES</span><h3>Gerenciar cartão</h3></div></div>
          <div className="limit-bar"><div className="limit-head"><span>Gastos no mês</span><strong>{brl(gastos)} <small>de {brl(limite)}</small></strong></div>
            <div className="bar"><motion.i initial={{ width: 0 }} animate={{ width: `${Math.min(100, (gastos / limite) * 100)}%` }} transition={{ duration: 1.2, ease: 'easeOut' }}/></div></div>
          <div className="choice-list">
            <button onClick={() => setRevelar(!revelar)}>{revelar ? <EyeOff size={18}/> : <Eye size={18}/>}<span><strong>{revelar ? 'Ocultar dados' : 'Mostrar dados do cartão'}</strong><small>Número, validade e CVV</small></span><ChevronRight size={16}/></button>
            <button onClick={toggle}>{bloq ? <LockOpen size={18}/> : <Lock size={18}/>}<span><strong>{bloq ? 'Desbloquear cartão' : 'Bloquear temporariamente'}</strong><small>Você pode desbloquear quando quiser</small></span><ChevronRight size={16}/></button>
            <button onClick={() => { navigator.clipboard?.writeText(num); notify('Número do cartão copiado.') }}><CreditCard size={18}/><span><strong>Copiar número</strong><small>Para compras online</small></span><ChevronRight size={16}/></button>
          </div>
        </motion.div>
      </div>
    </Page>
  )
}

// ======================= INVESTIMENTOS (simulador) =======================
export function Investimentos() {
  const [aporte, setAporte] = useState(1000)
  const [mensal, setMensal] = useState(300)
  const [meses, setMeses] = useState(24)
  const [taxa, setTaxa] = useState(14.15) // % ao ano (referência editável)
  const [pct, setPct] = useState(100)
  const serie = useMemo(() => {
    const im = Math.pow(1 + (taxa * pct / 100) / 100, 1 / 12) - 1
    const poup = Math.pow(1 + 0.0617, 1 / 12) - 1
    let v = aporte, p = aporte, inv = aporte
    const out = [{ mes: 0, cdb: v, poupanca: p, investido: inv }]
    for (let m = 1; m <= meses; m++) { v = v * (1 + im) + mensal; p = p * (1 + poup) + mensal; inv += mensal; out.push({ mes: m, cdb: +v.toFixed(2), poupanca: +p.toFixed(2), investido: inv }) }
    return out
  }, [aporte, mensal, meses, taxa, pct])
  const fim = serie[serie.length - 1]
  const rendBruto = fim.cdb - fim.investido
  const ir = meses <= 6 ? 0.225 : meses <= 12 ? 0.2 : meses <= 24 ? 0.175 : 0.15
  const liquido = fim.cdb - rendBruto * ir
  return (
    <Page>
      <PageHead kicker="SIMULADOR" title="Investimentos" sub="Simule um CDB pós-fixado e compare com a poupança. Valores apenas ilustrativos."/>
      <div className="two-col wide-right">
        <motion.div className="panel sim-form" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Slider label="Aporte inicial" value={aporte} set={setAporte} min={0} max={50000} step={100} fmt={brl}/>
          <Slider label="Aporte mensal" value={mensal} set={setMensal} min={0} max={5000} step={50} fmt={brl}/>
          <Slider label="Prazo" value={meses} set={setMeses} min={1} max={120} step={1} fmt={(v) => `${v} meses`}/>
          <Slider label="% do CDI" value={pct} set={setPct} min={80} max={130} step={1} fmt={(v) => `${v}%`}/>
          <Slider label="CDI de referência (a.a.)" value={taxa} set={setTaxa} min={2} max={20} step={0.05} fmt={(v) => `${v.toFixed(2)}%`}/>
        </motion.div>
        <motion.div className="panel" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="sim-results">
            <div><span>Valor bruto</span><strong><CountUp value={fim.cdb}/></strong></div>
            <div><span>Imposto de renda ({(ir * 100).toFixed(1).replace('.', ',')}%)</span><strong className="negative-text">− <CountUp value={rendBruto * ir}/></strong></div>
            <div className="hl"><span>Valor líquido</span><strong><CountUp value={liquido}/></strong></div>
            <div><span>Na poupança</span><strong><CountUp value={fim.poupanca}/></strong></div>
          </div>
          <div className="chart-wrap tall">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={serie} margin={{ top: 10, right: 8, left: -4, bottom: 0 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#13aaa2" stopOpacity={0.3}/><stop offset="100%" stopColor="#13aaa2" stopOpacity={0}/></linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b7cf6" stopOpacity={0.2}/><stop offset="100%" stopColor="#8b7cf6" stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid stroke="#edf1f4" strokeDasharray="4 5" vertical={false}/>
                <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fill: '#8995a4', fontSize: 11 }} tickFormatter={(m) => `${m}m`}/>
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#a0aab5', fontSize: 10 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}/>
                <Tooltip formatter={(v, n) => [brl(v), n === 'cdb' ? 'CDB' : n === 'poupanca' ? 'Poupança' : 'Investido']} labelFormatter={(m) => `Mês ${m}`} contentStyle={{ borderRadius: 12, fontSize: 12 }}/>
                <Area type="monotone" dataKey="poupanca" stroke="#8b7cf6" strokeWidth={2} fill="url(#g2)" isAnimationActive={false}/>
                <Area type="monotone" dataKey="cdb" stroke="#13aaa2" strokeWidth={2.5} fill="url(#g1)" isAnimationActive={false}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend"><span><i className="legend-dot"/> CDB {pct}% do CDI</span><span><i className="legend-dot violet"/> Poupança</span></div>
        </motion.div>
      </div>
    </Page>
  )
}

function Slider({ label, value, set, min, max, step, fmt }) {
  return (
    <label className="slider">
      <span>{label}<strong>{fmt(value)}</strong></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} style={{ '--p': `${((value - min) / (max - min)) * 100}%` }}/>
    </label>
  )
}

// ======================= EMPRÉSTIMOS (simulador) =======================
export function Emprestimos({ notify }) {
  const [valor, setValor] = useState(5000)
  const [parcelas, setParcelas] = useState(12)
  const [taxa, setTaxa] = useState(2.49) // % ao mês
  const i = taxa / 100
  const pmt = i === 0 ? valor / parcelas : (valor * i) / (1 - Math.pow(1 + i, -parcelas))
  const total = pmt * parcelas
  const cet = (Math.pow(1 + i, 12) - 1) * 100
  return (
    <Page>
      <PageHead kicker="CRÉDITO PESSOAL" title="Empréstimos" sub="Simule seu empréstimo pela Tabela Price. Sujeito à análise de crédito."/>
      <div className="two-col">
        <motion.div className="panel sim-form" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Slider label="Quanto você precisa" value={valor} set={setValor} min={500} max={50000} step={100} fmt={brl}/>
          <Slider label="Número de parcelas" value={parcelas} set={setParcelas} min={3} max={48} step={1} fmt={(v) => `${v}x`}/>
          <Slider label="Taxa de juros (a.m.)" value={taxa} set={setTaxa} min={0.99} max={6} step={0.01} fmt={(v) => `${v.toFixed(2).replace('.', ',')}%`}/>
        </motion.div>
        <motion.div className="panel loan-result" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <span className="section-kicker">SUA PARCELA</span>
          <div className="loan-big"><span>{parcelas}x de</span><strong><CountUp value={pmt}/></strong></div>
          <div className="sim-results">
            <div><span>Valor solicitado</span><strong>{brl(valor)}</strong></div>
            <div><span>Total a pagar</span><strong><CountUp value={total}/></strong></div>
            <div><span>Juros totais</span><strong className="negative-text"><CountUp value={total - valor}/></strong></div>
            <div><span>Taxa anual equivalente</span><strong>{cet.toFixed(2).replace('.', ',')}%</strong></div>
          </div>
          <button className="primary-button full" onClick={() => notify('Proposta enviada para análise. Você receberá a resposta por e-mail.')}>Solicitar análise <ArrowUpRight size={16}/></button>
        </motion.div>
      </div>
    </Page>
  )
}

// ======================= PERFIL =======================
export function Perfil({ perfil, onLogout }) {
  const c = perfil?.cliente
  return (
    <Page>
      <PageHead kicker="CONFIGURAÇÕES" title="Meu perfil" sub="Seus dados cadastrais."/>
      <motion.div className="panel profile-panel" variants={stagger} initial="hidden" animate="show">
        <motion.div variants={rise} className="profile-head"><span className="avatar big">{(c?.name || perfil?.login || '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}</span><div><h2>{c?.name || perfil?.login}</h2><span className="tag">{perfil?.role?.toLowerCase()}</span></div></motion.div>
        {c && [[UserRound, 'CPF/CNPJ', formatDoc(c.cpfCnpj)], [Mail, 'E-mail', c.email], [Phone, 'Celular', formatPhone(c.telefone)], [Landmark, 'Endereço', c.endereco]].map(([Icon, l, v]) => (
          <motion.div variants={rise} className="receipt-row" key={l}><span><Icon size={14}/> {l}</span><strong>{v}</strong></motion.div>
        ))}
        <motion.div variants={rise}><button className="ghost-button danger" onClick={onLogout}>Sair da conta</button></motion.div>
      </motion.div>
    </Page>
  )
}

