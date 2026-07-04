import { useEffect, useState } from 'react'
import { api } from '../api'
import Scanner from '../components/Scanner'

const TIPOS = [
  { id: 'ENTRADA', rotulo: 'Entrada' },
  { id: 'SAIDA', rotulo: 'Saída' },
  { id: 'TRANSFERENCIA', rotulo: 'Transferência' },
  { id: 'AJUSTE', rotulo: 'Ajuste' },
]

export default function Movimentar() {
  const [tipo, setTipo] = useState('ENTRADA')
  const [produtos, setProdutos] = useState([])
  const [enderecos, setEnderecos] = useState([])
  const [produtoId, setProdutoId] = useState('')
  const [lote, setLote] = useState('')
  const [validade, setValidade] = useState('')
  const [quantidade, setQuantidade] = useState('')
  const [origem, setOrigem] = useState('')
  const [destino, setDestino] = useState('')
  const [documento, setDocumento] = useState('')
  const [msg, setMsg] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [lendo, setLendo] = useState(false)

  useEffect(() => {
    api('/produtos').then(setProdutos).catch(() => {})
    api('/enderecos').then(setEnderecos).catch(() => {})
  }, [])

  const produto = produtos.find((p) => p.id === produtoId)
  const usaOrigem = tipo === 'SAIDA' || tipo === 'TRANSFERENCIA'
  const usaDestino = tipo === 'ENTRADA' || tipo === 'TRANSFERENCIA' || tipo === 'AJUSTE'

  function aoLerCodigo(codigo) {
    setLendo(false)
    const achado = produtos.find((p) => p.ean === codigo || p.sku === codigo)
    if (achado) {
      setProdutoId(achado.id)
      setMsg({ tipo: 'ok', texto: `Produto identificado: ${achado.sku} — ${achado.descricao}` })
    } else {
      setMsg({ tipo: 'erro', texto: `Código ${codigo} não encontrado no cadastro.` })
    }
  }

  async function registrar(e) {
    e.preventDefault()
    setMsg(null)
    setEnviando(true)
    try {
      let loteId = null
      if (produto?.controla_lote && lote) {
        const l = await api('/produtos/lotes', {
          method: 'POST',
          body: { produto_id: produtoId, codigo: lote, validade: validade || null },
        }).catch((err) => {
          // Lote pode já existir — nesse caso seguimos sem recriar
          if (err.message.includes('já')) return null
          throw err
        })
        loteId = l?.id ?? null
      }

      await api('/movimentacoes', {
        method: 'POST',
        body: {
          tipo,
          produto_id: produtoId,
          quantidade,
          lote_id: loteId,
          endereco_origem_id: usaOrigem ? origem : null,
          endereco_destino_id: usaDestino ? destino : null,
          documento: documento || null,
        },
      })

      setMsg({ tipo: 'ok', texto: `${TIPOS.find((t) => t.id === tipo).rotulo} de ${quantidade} registrada.` })
      setQuantidade('')
      setDocumento('')
      setLote('')
      setValidade('')
    } catch (err) {
      setMsg({ tipo: 'erro', texto: err.message })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <div className="pagina__cab">
        <h1>Movimentar</h1>
        <p>Registre entradas, saídas e transferências entre posições</p>
      </div>

      <div className="seg">
        {TIPOS.map((t) => (
          <button key={t.id} type="button"
            className={tipo === t.id ? 'ativo' : ''}
            onClick={() => setTipo(t.id)}>
            {t.rotulo}
          </button>
        ))}
      </div>

      <form className="cartao cartao--pad" onSubmit={registrar}>
        {msg && <div className={`aviso aviso--${msg.tipo}`}>{msg.texto}</div>}

        <div className="campo">
          <label htmlFor="produto">Produto</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <select id="produto" className="mono" value={produtoId} style={{ flex: 1 }}
              onChange={(e) => setProdutoId(e.target.value)} required>
              <option value="">Selecionar produto…</option>
              {produtos.map((p) => (
                <option key={p.id} value={p.id}>{p.sku} — {p.descricao}</option>
              ))}
            </select>
            <button type="button" className="btn btn--fantasma" onClick={() => setLendo(true)}
              aria-label="Ler código de barras">Ler código</button>
          </div>
        </div>

        {produto?.controla_lote && (
          <div className="campo__linha">
            <div className="campo">
              <label htmlFor="lote">Lote</label>
              <input id="lote" className="mono" value={lote}
                onChange={(e) => setLote(e.target.value)} required placeholder="ex.: L2607" />
            </div>
            <div className="campo">
              <label htmlFor="validade">Validade</label>
              <input id="validade" type="date" className="mono" value={validade}
                onChange={(e) => setValidade(e.target.value)} />
            </div>
          </div>
        )}

        <div className="campo">
          <label htmlFor="qtd">Quantidade {produto ? `(${produto.unidade})` : ''}</label>
          <input id="qtd" className="grande" inputMode="decimal" value={quantidade}
            onChange={(e) => setQuantidade(e.target.value.replace(',', '.'))}
            required placeholder="0" />
        </div>

        {usaOrigem && (
          <div className="campo">
            <label htmlFor="origem">Posição de origem</label>
            <select id="origem" className="mono" value={origem}
              onChange={(e) => setOrigem(e.target.value)} required>
              <option value="">Selecionar posição…</option>
              {enderecos.map((en) => (
                <option key={en.id} value={en.id}>{en.codigo}</option>
              ))}
            </select>
          </div>
        )}

        {usaDestino && (
          <div className="campo">
            <label htmlFor="destino">{tipo === 'AJUSTE' ? 'Posição ajustada' : 'Posição de destino'}</label>
            <select id="destino" className="mono" value={destino}
              onChange={(e) => setDestino(e.target.value)} required>
              <option value="">Selecionar posição…</option>
              {enderecos.map((en) => (
                <option key={en.id} value={en.id}>{en.codigo}</option>
              ))}
            </select>
          </div>
        )}

        <div className="campo">
          <label htmlFor="doc">Documento (opcional)</label>
          <input id="doc" className="mono" value={documento}
            onChange={(e) => setDocumento(e.target.value)} placeholder="ex.: NF 12345" />
        </div>

        <button className="btn btn--primario" disabled={enviando}>
          {enviando ? 'Registrando…' : 'Registrar movimentação'}
        </button>
      </form>

      {lendo && (
        <Scanner
          aoLer={aoLerCodigo}
          aoFechar={(erro) => {
            setLendo(false)
            if (erro) setMsg({ tipo: 'erro', texto: erro })
          }}
        />
      )}
    </>
  )
}
