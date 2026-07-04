import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Enderecos() {
  const [enderecos, setEnderecos] = useState([])
  const [armazens, setArmazens] = useState([])
  const [form, setForm] = useState({ armazem_id: '', rua: '', predio: '', nivel: '', posicao: '' })
  const [aberto, setAberto] = useState(false)
  const [msg, setMsg] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const carregar = () => api('/enderecos').then(setEnderecos).catch(() => {})

  useEffect(() => {
    carregar()
    api('/armazens').then((a) => {
      setArmazens(a)
      if (a.length === 1) setForm((f) => ({ ...f, armazem_id: a[0].id }))
    }).catch(() => {})
  }, [])

  const muda = (campo) => (e) => setForm({ ...form, [campo]: e.target.value.toUpperCase() })

  async function salvar(e) {
    e.preventDefault()
    setMsg(null)
    setEnviando(true)
    try {
      await api('/enderecos', { method: 'POST', body: form })
      setMsg({ tipo: 'ok', texto: `Posição ${form.rua}-${form.predio}-${form.nivel}-${form.posicao} criada.` })
      setForm({ ...form, posicao: '' })
      carregar()
    } catch (err) {
      setMsg({ tipo: 'erro', texto: err.message })
    } finally {
      setEnviando(false)
    }
  }

  // Agrupa por rua para leitura rápida
  const porRua = enderecos.reduce((acc, e) => {
    ;(acc[e.rua] = acc[e.rua] || []).push(e)
    return acc
  }, {})

  return (
    <>
      <div className="pagina__cab">
        <h1>Endereços</h1>
        <p>O mapa do armazém: rua, prédio, nível e posição</p>
      </div>

      {msg && <div className={`aviso aviso--${msg.tipo}`}>{msg.texto}</div>}

      {!aberto && (
        <button className="btn btn--fantasma" style={{ marginBottom: 18 }}
          onClick={() => setAberto(true)}>+ Criar posição</button>
      )}

      {aberto && (
        <form className="cartao cartao--pad" style={{ marginBottom: 20 }} onSubmit={salvar}>
          {armazens.length > 1 && (
            <div className="campo">
              <label htmlFor="arm">Armazém</label>
              <select id="arm" value={form.armazem_id}
                onChange={(e) => setForm({ ...form, armazem_id: e.target.value })} required>
                <option value="">Selecionar…</option>
                {armazens.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
              </select>
            </div>
          )}
          <div className="campo__linha">
            <div className="campo">
              <label htmlFor="rua">Rua</label>
              <input id="rua" className="mono" value={form.rua} onChange={muda('rua')}
                required placeholder="A" maxLength={10} />
            </div>
            <div className="campo">
              <label htmlFor="predio">Prédio</label>
              <input id="predio" className="mono" value={form.predio} onChange={muda('predio')}
                required placeholder="01" maxLength={10} />
            </div>
          </div>
          <div className="campo__linha">
            <div className="campo">
              <label htmlFor="nivel">Nível</label>
              <input id="nivel" className="mono" value={form.nivel} onChange={muda('nivel')}
                required placeholder="1" maxLength={10} />
            </div>
            <div className="campo">
              <label htmlFor="pos">Posição</label>
              <input id="pos" className="mono" value={form.posicao} onChange={muda('posicao')}
                required placeholder="1" maxLength={10} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn--primario" disabled={enviando} style={{ flex: 1 }}>
              {enviando ? 'Criando…' : 'Criar posição'}
            </button>
            <button type="button" className="btn btn--fantasma"
              onClick={() => setAberto(false)}>Fechar</button>
          </div>
        </form>
      )}

      {Object.keys(porRua).length === 0 ? (
        <div className="cartao vazio">
          <strong>Nenhuma posição cadastrada</strong>
          Crie o mapa do armazém para começar a endereçar produtos.
        </div>
      ) : (
        Object.entries(porRua).map(([rua, lista]) => (
          <div key={rua} className="cartao cartao--pad" style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: 'var(--steel)', marginBottom: 10 }}>
              Rua {rua} · {lista.length} {lista.length === 1 ? 'posição' : 'posições'}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {lista.map((e) => <span key={e.id} className="placa">{e.codigo}</span>)}
            </div>
          </div>
        ))
      )}
    </>
  )
}
