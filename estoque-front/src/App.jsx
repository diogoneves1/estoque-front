import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { getToken } from './api'
import Layout from './components/Layout'
import Login from './pages/Login'
import Movimentar from './pages/Movimentar'
import Saldos from './pages/Saldos'
import Historico from './pages/Historico'
import Produtos from './pages/Produtos'
import Enderecos from './pages/Enderecos'

function Protegido({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Protegido><Layout /></Protegido>}>
          <Route path="/" element={<Movimentar />} />
          <Route path="/saldos" element={<Saldos />} />
          <Route path="/historico" element={<Historico />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/enderecos" element={<Enderecos />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
