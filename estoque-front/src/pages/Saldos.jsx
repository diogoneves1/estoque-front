import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Saldos() {
  const [saldos, setSaldos] = useState([])
  const [busca, setBusca] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  async function carregar(sku) {
    setCarregando(true)
    setErro('')
    try {
      const dados = await api('/saldos', { params: sku ? { sku } : {} })
      setSaldos(dados)
    } catch (err) {
      setErro(err.message)
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregar() }, [])

  function buscar(e) {
    e.preventDefault()
    carregar(busca.trim() || undefined)
  }

  const total = saldos.reduce((s, x) => s + Number(x.quantidade), 0)

  return (
    <>
      <div className="pagina__cab">
        <h1>Saldos</h1>
        <p>Onde está cada produto, posição por posição</p>
      </div>

      <form className="linha-busca" onSubmit={buscar}>
        <input value={busca} onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por SKU… (vazio = tudo)" aria-label="Buscar por SKU" />
        <button className="btn btn--fantasma">Buscar</button>
      </form>

      {erro && <div className="aviso aviso--erro">{erro}</div>}

      <div className="cartao" style={{ overflowX: 'auto' }}>
        {carregando ? (
          <div className="vazio">Carregando…</div>
        ) : saldos.length === 0 ? (
          <div className="vazio">
            <strong>Nenhum saldo encontrado</strong>
            Registre uma entrada na tela Movimentar para começar.
          </div>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Posição</th>
                <th>SKU</th>
                <th>Descrição</th>
                <th>Lote</th>
                <th>Validade</th>
                <th className="num">Quantidade</th>
              </tr>
            </thead>
            <tbody>
              {saldos.map((s, i) => (
                <tr key={i}>
                  <td><span className="placa">{s.endereco_codigo}</span></td>
                  <td><span className="dado dado--forte">{s.produto_sku}</span></td>
                  <td>{s.produto_descricao}</td>
                  <td><span className="dado">{s.lote_codigo || '—'}</span></td>
                  <td><span className="dado">{s.lote_validade
                    ? new Date(s.lote_validade + 'T00:00').toLocaleDateString('pt-BR')
                    : '—'}</span></td>
                  <td className="num"><span className="dado dado--forte qtd-pos">
                    {Number(s.quantidade).toLocaleString('pt-BR')}
                  </span></td>
                </tr>
              ))}
            </tbody>
            {busca && saldos.length > 1 && (
              <tfoot>
                <tr>
                  <td colSpan="5" style={{ fontWeight: 600 }}>Total</td>
                  <td className="num"><span className="dado dado--forte">
                    {total.toLocaleString('pt-BR')}
                  </span></td>
                </tr>
              </tfoot>
            )}
          </table>
        )}
      </div>
    </>
  )
}
