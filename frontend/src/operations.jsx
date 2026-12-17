import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, Barcode, Building2, UserRound } from 'lucide-react'
import { bank } from './api'
import { boletoValor, brl, formatBoleto, onlyDigits } from './format'
import { SubmitButton } from './AuthScreen'
import { Modal, MoneyInput, Receipt, Step } from './ui'

function ErrorBox({ error }) {
  return (
    <AnimatePresence>
      {error && <motion.div className="form-error" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0, x: [0, -6, 6, -3, 3, 0] }} exit={{ opacity: 0 }}>{error}</motion.div>}
    </AnimatePresence>
  )
}

function useReset(open, reset) {
  useEffect(() => { if (open) reset() }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
}

// ---------------- Pix / TED ----------------
export function TransferModal({ open, onClose, conta, onDone, notify, chaveInicial = '', ted = false }) {
  const [step, setStep] = useState('form')
  const [modalidade, setModalidade] = useState('PIX')
  const [destino, setDestino] = useState('')
  const [cents, setCents] = useState(0)
  const [descricao, setDescricao] = useState('')
  const [dest, setDest] = useState(null)
  const [comp, setComp] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useReset(open, () => { setStep('form'); setModalidade(ted ? 'TED' : 'PIX'); setDestino(chaveInicial); setCents(0); setDescricao(''); setDest(null); setComp(null); setError('') })

  const valor = cents / 100
  async function continuar(e) {
    e.preventDefault(); setError('')
    if (cents <= 0) return setError('Informe um valor.')
    if (conta && valor > Number(conta.saldo)) return setError(`Saldo insuficiente. Disponível: ${brl(conta.saldo)}`)
    setLoading(true)
    try { setDest(await bank.destinatario(destino)); setStep('confirm') } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  async function confirmar() {
    setError(''); setLoading(true)
    try {
      const c = await bank.transferir(conta.id, { destino, valor, descricao, modalidade })
      setComp(c); setStep('done'); onDone?.()
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <AnimatePresence mode="wait">
        {step === 'form' && (
          <Step id="form">
            <div className="modal-icon"><ArrowLeftRight size={22}/></div>
            <span className="section-kicker">TRANSFERÊNCIAS</span>
            <h2>Para quem você quer enviar?</h2>
            <div className="mini-tabs">
              {['PIX', 'TED'].map((m) => (
                <button key={m} type="button" className={modalidade === m ? 'on' : ''} onClick={() => setModalidade(m)}>
                  {modalidade === m && <motion.span layoutId="mod-pill" className="mini-pill"/>}<span>{m === 'PIX' ? 'Pix' : 'TED'}</span>
                </button>
              ))}
            </div>
            <form onSubmit={continuar}>
              <label>{modalidade === 'PIX' ? 'Chave Pix (CPF, e-mail, celular) ou conta' : 'Número da conta (ex: 12345-6) ou CPF'}
                <input value={destino} onChange={(e) => setDestino(e.target.value)} placeholder={modalidade === 'PIX' ? 'Digite a chave Pix' : '00000-0'} autoFocus required/></label>
              <label>Valor<MoneyInput cents={cents} onChange={setCents}/></label>
              {conta && <small className="hint">Saldo disponível: <strong>{brl(conta.saldo)}</strong></small>}
              <label>Mensagem (opcional)<input value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={140} placeholder="Ex: almoço de sexta"/></label>
              <ErrorBox error={error}/>
              <SubmitButton loading={loading}>Continuar</SubmitButton>
            </form>
          </Step>
        )}
        {step === 'confirm' && dest && (
          <Step id="confirm">
            <span className="section-kicker">CONFIRME OS DADOS</span>
            <h2>Transferir {brl(valor)}</h2>
            <p>via {modalidade === 'PIX' ? 'Pix — cai na hora' : 'TED'}</p>
            <motion.div className="dest-card" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 }}>
              <div className="dest-avatar"><UserRound size={22}/></div>
              <div><strong>{dest.nome}</strong><span>CPF/CNPJ {dest.documento}</span><span><Building2 size={12}/> {dest.instituicao} · Ag {dest.agencia} · Conta {dest.conta}</span></div>
            </motion.div>
            {descricao && <div className="receipt-row"><span>Mensagem</span><strong>{descricao}</strong></div>}
            <ErrorBox error={error}/>
            <div className="modal-buttons">
              <button className="ghost-button" onClick={() => setStep('form')}>Voltar</button>
              <SubmitButton type="button" loading={loading} onClick={confirmar}>Confirmar transferência</SubmitButton>
            </div>
          </Step>
        )}
        {step === 'done' && (
          <Step id="done">
            <Receipt data={comp} title="Transferência realizada!" notify={notify}/>
            <button className="primary-button full" onClick={onClose}>Concluir</button>
          </Step>
        )}
      </AnimatePresence>
    </Modal>
  )
}

// ---------------- Boletos ----------------
// Gera uma linha digitável de exemplo (47 dígitos) com o valor nos últimos 10 dígitos
export function boletoExemplo(valorCentavos = 15990) {
  const base = '23793381286000782713695000063305' // 32 dígitos fictícios
  return base + '9' + '1234' + String(valorCentavos).padStart(10, '0')
}

export function PayForm({ conta, onDone, notify, compact = false }) {
  const [codigo, setCodigo] = useState('')
  const [cents, setCents] = useState(0)
  const [descricao, setDescricao] = useState('')
  const [comp, setComp] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onCodigo = (v) => {
    const d = onlyDigits(v).slice(0, 48)
    setCodigo(d)
    const auto = boletoValor(d)
    if (auto) setCents(Math.round(auto * 100))
  }
  async function pagar(e) {
    e.preventDefault(); setError('')
    if (!conta) return setError('Você não tem conta ativa.')
    setLoading(true)
    try {
      const c = await bank.pagar(conta.id, { codigoBarras: codigo, valor: cents / 100, descricao })
      setComp(c); onDone?.()
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  if (comp) return (
    <Step id="pay-done">
      <Receipt data={comp} title="Pagamento realizado!" notify={notify}/>
      <button className="primary-button full" onClick={() => { setComp(null); setCodigo(''); setCents(0); setDescricao('') }}>Pagar outro boleto</button>
    </Step>
  )
  return (
    <form onSubmit={pagar} className={compact ? '' : 'inline-form'}>
      <label>Código de barras / linha digitável
        <textarea rows={2} value={formatBoleto(codigo)} onChange={(e) => onCodigo(e.target.value)} placeholder="00000.00000 00000.000000 00000.000000 0 00000000000000" required/>
      </label>
      <button type="button" className="link-button" onClick={() => onCodigo(boletoExemplo())}><Barcode size={14}/> Usar boleto de exemplo</button>
      <label>Valor<MoneyInput cents={cents} onChange={setCents}/></label>
      <label>Descrição (opcional)<input value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Ex: conta de luz"/></label>
      {conta && <small className="hint">Saldo disponível: <strong>{brl(conta.saldo)}</strong></small>}
      <ErrorBox error={error}/>
      <SubmitButton loading={loading} disabled={cents <= 0}>Pagar {cents > 0 ? brl(cents / 100) : ''}</SubmitButton>
    </form>
  )
}

export function PayModal({ open, onClose, conta, onDone, notify }) {
  const [k, setK] = useState(0)
  useReset(open, () => setK((x) => x + 1))
  return (
    <Modal open={open} onClose={onClose}>
      <div className="modal-icon lilac"><Barcode size={22}/></div>
      <span className="section-kicker">PAGAMENTOS</span>
      <h2>Pagar boleto</h2>
      <PayForm key={k} conta={conta} onDone={onDone} notify={notify} compact/>
    </Modal>
  )
}

// ---------------- Depósito / Saque ----------------
export function CashModal({ open, onClose, conta, tipo, onDone, notify }) {
  const [cents, setCents] = useState(0)
  const [comp, setComp] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useReset(open, () => { setCents(0); setComp(null); setError('') })
  const deposito = tipo === 'deposito'

  async function enviar(e) {
    e.preventDefault(); setError('')
    if (cents <= 0) return setError('Informe um valor.')
    setLoading(true)
    try {
      const c = deposito ? await bank.deposito(conta.id, cents / 100) : await bank.saque(conta.id, cents / 100)
      setComp(c); onDone?.()
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }
  const atalhos = [5000, 10000, 20000, 50000]
  return (
    <Modal open={open} onClose={onClose}>
      <AnimatePresence mode="wait">
        {!comp ? (
          <Step id="cash-form">
            <div className={`modal-icon ${deposito ? '' : 'peach'}`}>{deposito ? <ArrowDownToLine size={22}/> : <ArrowUpFromLine size={22}/>}</div>
            <span className="section-kicker">{deposito ? 'ADICIONAR DINHEIRO' : 'SAQUE'}</span>
            <h2>{deposito ? 'Quanto você quer depositar?' : 'Quanto você quer sacar?'}</h2>
            <p>{deposito ? 'O valor cai na hora na sua conta.' : 'Retire em qualquer caixa eletrônico 24h.'}</p>
            <form onSubmit={enviar}>
              <label>Valor<MoneyInput cents={cents} onChange={setCents} autoFocus/></label>
              <div className="chips">
                {atalhos.map((a) => <motion.button whileTap={{ scale: 0.92 }} type="button" key={a} onClick={() => setCents(a)}>{brl(a / 100)}</motion.button>)}
              </div>
              {conta && <small className="hint">Saldo atual: <strong>{brl(conta.saldo)}</strong></small>}
              <ErrorBox error={error}/>
              <SubmitButton loading={loading}>{deposito ? 'Depositar' : 'Sacar'}</SubmitButton>
            </form>
          </Step>
        ) : (
          <Step id="cash-done">
            <Receipt data={comp} title={deposito ? 'Depósito realizado!' : 'Saque realizado!'} notify={notify}/>
            <button className="primary-button full" onClick={onClose}>Concluir</button>
          </Step>
        )}
      </AnimatePresence>
    </Modal>
  )
}
