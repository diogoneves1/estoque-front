import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, setToken } from '../api'

export default function Login() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function entrar(e) {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const r = await api('/auth/login', { method: 'POST', body: { email, senha } })
      setToken(r.access_token)
      nav('/')
    } catch (err) {
      setErro(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="login">
      <div className="login__caixa">
        <div className="login__marca">posição<span>.</span></div>
        <div className="login__sub">Cada item no seu lugar. Cada lugar no seu controle.</div>
        <form className="login__cartao" onSubmit={entrar}>
          {erro && <div className="aviso aviso--erro">{erro}</div>}
          <div className="campo">
            <label htmlFor="email">E-mail</label>
            <input id="email" type="email" value={email} autoComplete="email"
              onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </div>
          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <input id="senha" type="password" value={senha} autoComplete="current-password"
              onChange={(e) => setSenha(e.target.value)} required />
          </div>
          <button className="btn btn--primario" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}
