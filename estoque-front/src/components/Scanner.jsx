import { useEffect, useRef } from 'react'

// Leitor de código de barras pela câmera do celular.
// Substitui o coletor dedicado: o operador usa o próprio aparelho.
export default function Scanner({ aoLer, aoFechar }) {
  const ref = useRef(null)

  useEffect(() => {
    let leitor
    let ativo = true

    import('html5-qrcode').then(({ Html5Qrcode }) => {
      if (!ativo) return
      leitor = new Html5Qrcode('leitor-camera')
      leitor.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 260, height: 140 } },
        (texto) => {
          leitor.stop().catch(() => {})
          aoLer(texto)
        },
        () => {}
      ).catch(() => aoFechar('Não foi possível acessar a câmera. Verifique a permissão.'))
    })

    return () => {
      ativo = false
      if (leitor) leitor.stop().catch(() => {})
    }
  }, [])

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(20,24,29,0.92)',
      zIndex: 60, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div id="leitor-camera" ref={ref}
        style={{ width: '100%', maxWidth: 420, borderRadius: 12, overflow: 'hidden' }} />
      <p style={{ color: '#C9D0D8', margin: '16px 0', fontSize: 14 }}>
        Aponte para o código de barras do produto
      </p>
      <button className="btn btn--fantasma" onClick={() => aoFechar()}>Cancelar</button>
    </div>
  )
}
