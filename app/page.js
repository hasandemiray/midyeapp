
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from './lib/supabase'

export default function Home() {

  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const kontrol = async () => {
      const { data } = await supabase.auth.getSession()

      if (!data.session) {
        router.push('/login')
      } else {
        setLoading(false)
      }
    }

    kontrol()
  }, [router])

  if (loading) {
    return (
      <div style={loadingStyle}>
        MidyePro yükleniyor...
      </div>
    )
  }

  const cikisYap = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div style={anaSayfa}>

      {/* ÜST BAR */}
      <div style={ustBar}>

        <div style={hosgeldin}>
          👤 Hoşgeldin akana
        </div>

        <button onClick={cikisYap} style={cikisBtn}>
          Çıkış
        </button>

      </div>

      {/* BAŞLIK */}
      <div style={baslikAlani}>

        <img src="/midye.png" width={38} alt="Midye" />

        <div style={baslik}>
          MİDYE TAKİP SİSTEMİ
          <div style={altBaslik}>
            Üretim ve Hasat Yönetimi
          </div>
        </div>

        <img
          src="/midye.png"
          width={38}
          alt="Midye"
          style={{ transform: 'scaleX(-1)' }}
        />

      </div>

      {/* BLOKLAR */}
      <div style={blokGrid}>

        {['A', 'B', 'C', 'D', 'E', 'F'].map(b => (

          <button
            key={b}
            onClick={() => router.push(`/hat/${b}`)}
            style={blokBtn}
          >
            <span style={blokHarf}>{b}</span>
            <span style={blokYazi}>BLOK</span>
          </button>

        ))}

      </div>

      {/* ANALİZ PANELİ */}
      <button
        onClick={() => router.push('/analiz')}
        style={analizBtn}
      >
        <span style={butonIkon}>📊</span>

        <span style={butonMetin}>
          ANALİZ PANELİ
          <small style={butonAlt}>
            Büyüme ve üretim analizleri
          </small>
        </span>

        <span style={okIsareti}>›</span>
      </button>

      {/* HASAT DEFTERİ */}
      <button
        onClick={() => router.push('/hasat')}
        style={hasatBtn}
      >
        <span style={butonIkon}>🐚</span>

        <span style={butonMetin}>
          HASAT DEFTERİ
          <small style={butonAlt}>
            Hasat ve satış kayıtları
          </small>
        </span>

        <span style={okIsareti}>›</span>
      </button>

      {/* ALT BİLGİ */}
      <div style={altBilgi}>
        MİDYE PRO · ÜRETİM TAKİP SİSTEMİ
      </div>

    </div>
  )
}

/* TASARIM */

const anaSayfa = {
  width: '100%',
  minHeight: '100vh',
  padding: '18px',
  background: '#f1f5f9',
  margin: '0',
  boxSizing: 'border-box',
  overflowX: 'hidden'
}

const loadingStyle = {
  padding: 30,
  textAlign: 'center',
  fontSize: 16
}

const ustBar = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 25
}

const hosgeldin = {
  color: '#475569',
  fontSize: 14,
  fontWeight: '600'
}

const cikisBtn = {
  background: '#ef4444',
  color: 'white',
  padding: '9px 15px',
  borderRadius: 8,
  border: 'none',
  fontWeight: 'bold',
  cursor: 'pointer'
}

const baslikAlani = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 12,
  marginBottom: 28,
  padding: 15,
  background: 'white',
  borderRadius: 14,
  boxShadow: '0 2px 8px rgba(15,23,42,0.06)'
}

const baslik = {
  textAlign: 'center',
  color: '#123b65',
  fontWeight: 'bold',
  fontSize: 19,
  letterSpacing: 0.5
}

const altBaslik = {
  color: '#64748b',
  fontSize: 11,
  fontWeight: 'normal',
  marginTop: 5,
  letterSpacing: 0
}

const blokGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
  gap: 12,
  marginBottom: 20
}

const blokBtn = {
  background: 'linear-gradient(145deg, #2563eb, #123b8a)',
  color: 'white',
  minHeight: 105,
  borderRadius: 13,
  border: 'none',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 3,
  cursor: 'pointer',
  boxShadow: '0 4px 8px rgba(37,99,235,0.18)'
}

const blokHarf = {
  fontSize: 30,
  fontWeight: 'bold',
  lineHeight: 1.1
}

const blokYazi = {
  fontSize: 11,
  fontWeight: 'bold',
  letterSpacing: 2
}

const analizBtn = {
  width: '100%',
  background: 'linear-gradient(90deg, #7c3aed, #9333ea)',
  color: 'white',
  padding: 17,
  borderRadius: 12,
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  gap: 13,
  textAlign: 'left',
  marginBottom: 12,
  cursor: 'pointer',
  boxShadow: '0 3px 8px rgba(124,58,237,0.18)'
}

const hasatBtn = {
  width: '100%',
  background: 'linear-gradient(90deg, #15803d, #16a34a)',
  color: 'white',
  padding: 17,
  borderRadius: 12,
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  gap: 13,
  textAlign: 'left',
  cursor: 'pointer',
  boxShadow: '0 3px 8px rgba(22,163,74,0.18)'
}

const butonIkon = {
  fontSize: 25
}

const butonMetin = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  flex: 1,
  fontWeight: 'bold',
  fontSize: 14
}

const butonAlt = {
  fontSize: 11,
  fontWeight: 'normal',
  opacity: 0.85
}

const okIsareti = {
  fontSize: 27,
  fontWeight: 'bold'
}

const altBilgi = {
  textAlign: 'center',
  color: '#94a3b8',
  fontSize: 10,
  marginTop: 30,
  letterSpacing: 1
}
