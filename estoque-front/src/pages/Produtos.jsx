import { useEffect, useState } from 'react'
import { api } from '../api'

const FORM_VAZIO = {
  sku: '', ean: '', descricao: '', unidade: 'UN',
  controla_lote: false, controla_validade: false,
}

export default function Produtos() {
  const [produtos, setProdutos] = useState([])
  const [form, setForm] = useState(FORM_VAZIO)
  const [aberto, setAberto] = useState(false)
  const [msg, setMsg] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const carregar = () => api('/produtos').then(setProdutos).catch(() => {})
  useEffect(() => { carregar() }, [])

  const muda = (campo) => (e) =>
    setForm({ ...form, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  async function salvar(e) {
    e.preventDefault()
    setMsg(null)
    setEnviando(true)
    try {
      await api('/produtos', { method: 'POST', body: { ...form, ean: form.ean || null } })
      setMsg({ tipo: 'ok', texto: `Produto ${form.sku} cadastrado.` })
      setForm(FORM_VAZIO)
      setAberto(false)
      carregar()
    } catch (err) {
      setMsg({ tipo: 'erro', texto: err.message })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <div className="pagina__cab">
        <h1>Produtos</h1>
        <p>Itens que circulam pelo armazém</p>
      </div>

      {msg && <div className={`aviso aviso--${msg.tipo}`}>{msg.texto}</div>}

      {!aberto && (
        <button className="btn btn--fantasma" style={{ marginBottom: 18 }}
          onClick={() => setAberto(true)}>+ Cadastrar produto</button>
      )}

      {aberto && (
        <form className="cartao cartao--pad" style={{ marginBottom: 20 }} onSubmit={salvar}>
          <div className="campo__linha">
            <div className="campo">
              <label htmlFor="sku">SKU</label>
              <input id="sku" className="mono" value={form.sku} onChange={muda('sku')} required />
            </div>
            <div className="campo">
              <label htmlFor="ean">EAN (código de barras)</label>
              <input id="ean" className="mono" value={form.ean} onChange={muda('ean')} />
            </div>
          </div>
          <div className="campo">
            <label htmlFor="desc">Descrição</label>
            <input id="desc" value={form.descricao} onChange={muda('descricao')} required />
          </div>
          <div className="campo__linha">
            <div className="campo">
              <label htmlFor="un">Unidade</label>
              <select id="un" value={form.unidade} onChange={muda('unidade')}>
                <option>UN</option><option>CX</option><option>KG</option><option>L</option>
              </select>
            </div>
            <div className="campo">
              <label>Controles</label>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', minHeight: 46 }}>
                <label style={{ textTransform: 'none', letterSpacing: 0, fontSize: 14,
                  display: 'flex', gap: 6, alignItems: 'center', fontWeight: 500 }}>
                  <input type="checkbox" checked={form.controla_lote}
                    onChange={muda('controla_lote')} /> Lote
                </label>
                <label style={{ textTransform: 'none', letterSpacing: 0, fontSize: 14,
                  display: 'flex', gap: 6, alignItems: 'center', fontWeight: 500 }}>
                  <input type="checkbox" checked={form.controla_validade}
                    onChange={muda('controla_validade')} /> Validade
                </label>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn--primario" disabled={enviando} style={{ flex: 1 }}>
              {enviando ? 'Salvando…' : 'Salvar produto'}
            </button>
            <button type="button" className="btn btn--fantasma"
              onClick={() => setAberto(false)}>Cancelar</button>
          </div>
        </form>
      )}

      <div className="cartao" style={{ overflowX: 'auto' }}>
        {produtos.length === 0 ? (
          <div className="vazio">
            <strong>Nenhum produto cadastrado</strong>
            Cadastre o primeiro item para começar a movimentar.
          </div>
        ) : (
          <table className="tabela">
            <thead>
              <tr><th>SKU</th><th>Descrição</th><th>Unidade</th><th>Lote</th><th>Validade</th></tr>
            </thead>
            <tbody>
              {produtos.map((p) => (
                <tr key={p.id}>
                  <td><span className="dado dado--forte">{p.sku}</span></td>
                  <td>{p.descricao}</td>
                  <td><span className="dado">{p.unidade}</span></td>
                  <td>{p.controla_lote ? 'Sim' : '—'}</td>
                  <td>{p.controla_validade ? 'Sim' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
