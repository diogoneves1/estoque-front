import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { setToken } from '../api'

const Icone = ({ d }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {d.map((p, i) => <path key={i} d={p} />)}
  </svg>
)

const icones = {
  mover: ['M8 3H5a2 2 0 0 0-2 2v3', 'M16 3h3a2 2 0 0 1 2 2v3', 'M8 21H5a2 2 0 0 1-2-2v-3', 'M16 21h3a2 2 0 0 0 2-2v-3', 'M7 12h10', 'M14 9l3 3-3 3'],
  saldo: ['M3 21h18', 'M5 21V8l7-5 7 5v13', 'M9 21v-6h6v6', 'M9 12h.01', 'M15 12h.01'],
  produto: ['M21 8l-9-5-9 5v8l9 5 9-5V8z', 'M3 8l9 5 9-5', 'M12 13v8'],
  endereco: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
  historico: ['M12 8v4l3 2', 'M21 12a9 9 0 1 1-9-9c2.5 0 4.8 1 6.4 2.6L21 8', 'M21 3v5h-5'],
}

const rotas = [
  { para: '/', rotulo: 'Movimentar', icone: 'mover', grupo: 'Operação' },
  { para: '/saldos', rotulo: 'Saldos', icone: 'saldo', grupo: 'Operação' },
  { para: '/historico', rotulo: 'Histórico', icone: 'historico', grupo: 'Operação' },
  { para: '/produtos', rotulo: 'Produtos', icone: 'produto', grupo: 'Cadastros' },
  { para: '/enderecos', rotulo: 'Endereços', icone: 'endereco', grupo: 'Cadastros' },
]

export default function Layout() {
  const nav = useNavigate()
  const sair = () => { setToken(null); nav('/login') }

  let grupoAtual = null

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar__marca">posição<span>.</span></div>
        {rotas.map((r) => {
          const cabecalho = r.grupo !== grupoAtual
            ? <div key={r.grupo} className="sidebar__grupo">{r.grupo}</div>
            : null
          grupoAtual = r.grupo
          return (
            <div key={r.para}>
              {cabecalho}
              <NavLink to={r.para} end={r.para === '/'}
                className={({ isActive }) => (isActive ? 'ativo' : '')}>
                <Icone d={icones[r.icone]} /> {r.rotulo}
              </NavLink>
            </div>
          )
        })}
        <div className="sidebar__rodape">
          Estoque por posição
          <br />
          <button onClick={sair}>Sair da conta</button>
        </div>
      </aside>

      <main className="conteudo">
        <Outlet />
      </main>

      <nav className="tabbar">
        {rotas.slice(0, 4).map((r) => (
          <NavLink key={r.para} to={r.para} end={r.para === '/'}
            className={({ isActive }) => (isActive ? 'ativo' : '')}>
            <Icone d={icones[r.icone]} /> {r.rotulo}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
