import { useEffect, useState } from 'react'
import { api } from '../api'

const ROTULO_TIPO = {
  ENTRADA: 'Entrada', SAIDA: 'Saída',
  TRANSFERENCIA: 'Transferência', AJUSTE: 'Ajuste',
}

export default function Historico() {
  const [movs, setMovs] = useState([])
  const [produtos, setProdutos] = useState({})
  const [enderecos, setEnderecos] = useState({})
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    Promise.all([api('/movimentacoes'), api('/produtos'), api('/enderecos')])
      .then(([m, ps, es]) => {
        setMovs(m)
        setProdutos(Object.fromEntries(ps.map((p) => [p.id, p])))
        setEnderecos(Object.fromEntries(es.map((e) => [e.id, e])))
      })
      .catch(() => {})
      .finally(() => setCarregando(false))
  }, [])

  return (
    <>
      <div className="pagina__cab">
        <h1>Histórico</h1>
        <p>Trilha completa e imutável de movimentações</p>
      </div>

      <div className="cartao" style={{ overflowX: 'auto' }}>
        {carregando ? (
          <div className="vazio">Carregando…</div>
        ) : movs.length === 0 ? (
          <div className="vazio">
            <strong>Nenhuma movimentação ainda</strong>
            Tudo que acontecer no estoque ficará registrado aqui.
          </div>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Quando</th>
                <th>Tipo</th>
                <th>SKU</th>
                <th>Origem</th>
                <th>Destino</th>
                <th className="num">Qtd</th>
                <th>Doc</th>
              </tr>
            </thead>
            <tbody>
              {movs.map((m) => (
                <tr key={m.id}>
                  <td><span className="dado">
                    {new Date(m.criado_em + 'Z').toLocaleString('pt-BR', {
                      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
                    })}
                  </span></td>
                  <td>{ROTULO_TIPO[m.tipo]}</td>
                  <td><span className="dado dado--forte">{produtos[m.produto_id]?.sku || '…'}</span></td>
                  <td>{m.endereco_origem_id
                    ? <span className="placa placa--rack">{enderecos[m.endereco_origem_id]?.codigo}</span>
                    : '—'}</td>
                  <td>{m.endereco_destino_id
                    ? <span className="placa">{enderecos[m.endereco_destino_id]?.codigo}</span>
                    : '—'}</td>
                  <td className="num"><span className="dado dado--forte">
                    {Number(m.quantidade).toLocaleString('pt-BR')}
                  </span></td>
                  <td><span className="dado">{m.documento || '—'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
