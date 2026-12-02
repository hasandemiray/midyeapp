
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../lib/supabase'

export default function HasatAnaliz() {
  const router = useRouter()

  const [toplamKg, setToplamKg] = useState(0)
  const [aliciData, setAliciData] = useState({})
  const [aylikToplam, setAylikToplam] = useState(0)
  const [data, setData] = useState([])
  const [acikAlici, setAcikAlici] = useState(null)
  const [seciliYil, setSeciliYil] = useState(new Date().getFullYear())
  const [seciliAy, setSeciliAy] = useState(null)

  const aylar = [
    'Ocak', 'Şubat', 'Mart', 'Nisan',
    'Mayıs', 'Haziran', 'Temmuz', 'Ağustos',
    'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ]

  const kisaAylar = [
    'Oca', 'Şub', 'Mar', 'Nis',
    'May', 'Haz', 'Tem', 'Ağu',
    'Eyl', 'Eki', 'Kas', 'Ara'
  ]

  // TARİH PARSE
  const parseTarih = (t) => {
    if (!t) return null
    if (typeof t !== 'string') return null

    if (t.includes('.')) {
      const [gun, ay, yil] = t.split('.')

      const tarih = new Date(
        Number(yil),
        Number(ay) - 1,
        Number(gun)
      )

      return isNaN(tarih.getTime()) ? null : tarih
    }

    const tarih = new Date(t)
    return isNaN(tarih.getTime()) ? null : tarih
  }

  useEffect(() => {
    getData()
  }, [])

  // VERİLERİ GETİR
  const getData = async () => {
    const { data, error } = await supabase
      .from('hasat')
      .select('*')

    if (error) {
      console.error('Hasat verileri alınamadı:', error)
      return
    }

    const kayitlar = data || []
    setData(kayitlar)

    let toplam = 0
    const alicilar = {}
    let aylik = 0

    const now = new Date()
    const mevcutYil = now.getFullYear()
    const mevcutAy = now.getMonth()

    kayitlar.forEach(d => {
      const kg = Number(d.kg) || 0

      toplam += kg

      if (d.alici) {
        if (!alicilar[d.alici]) {
          alicilar[d.alici] = 0
        }

        alicilar[d.alici] += kg
      }

      const date = parseTarih(d.tarih)
      if (!date) return

      if (
        date.getFullYear() === mevcutYil &&
        date.getMonth() === mevcutAy
      ) {
        aylik += kg
      }
    })

    setToplamKg(toplam)
    setAliciData(alicilar)
    setAylikToplam(aylik)
  }

  // KAYITLARDA BULUNAN YILLAR
  const yillar = [
    ...new Set([
      new Date().getFullYear(),
      ...data
        .map(d => parseTarih(d.tarih))
        .filter(Boolean)
        .map(tarih => tarih.getFullYear())
    ])
  ].sort((a, b) => b - a)

  // SEÇİLEN YILIN AYLIK SATIŞLARI
  const aylikSatislar = aylar.map((ay, index) => {
    const kg = data.reduce((toplam, d) => {
      const tarih = parseTarih(d.tarih)

      if (
        tarih &&
        tarih.getFullYear() === Number(seciliYil) &&
        tarih.getMonth() === index
      ) {
        return toplam + (Number(d.kg) || 0)
      }

      return toplam
    }, 0)

    return {
      ay,
      kisaAy: kisaAylar[index],
      kg
    }
  })

  const yilToplami = aylikSatislar.reduce(
    (toplam, ay) => toplam + ay.kg,
    0
  )

  const enYuksekAy = Math.max(
    ...aylikSatislar.map(a => a.kg),
    0
  )

  const enCokAlan = Object.entries(aliciData)
    .sort((a, b) => b[1] - a[1])[0]

  // SEÇİLEN AYIN SATIŞ DETAYLARI
  const seciliAyKayitlari = seciliAy === null
    ? []
    : data
        .filter(d => {
          const tarih = parseTarih(d.tarih)

          return (
            tarih &&
            tarih.getFullYear() === Number(seciliYil) &&
            tarih.getMonth() === seciliAy
          )
        })
        .sort((a, b) => {
          return parseTarih(a.tarih) - parseTarih(b.tarih)
        })

  const seciliAyToplami = seciliAyKayitlari.reduce(
    (toplam, d) => toplam + (Number(d.kg) || 0),
    0
  )

  const mevcutAyBaslik = new Date().toLocaleDateString(
    'tr-TR',
    {
      month: 'long',
      year: 'numeric'
    }
  )

  return (
    <div style={{ padding: 20 }}>

      {/* NAV */}
      <div style={{
        display: 'flex',
        gap: 10,
        marginBottom: 15
      }}>
        <button onClick={() => router.back()} style={btnGri}>
          ← Geri
        </button>

        <button onClick={() => router.push('/')} style={btnYesil}>
          🏠 Anasayfa
        </button>
      </div>

      <h2 style={{ marginBottom: 15 }}>
        📊 Hasat Paneli
      </h2>

      {/* KARTLAR */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: 10,
        marginBottom: 20
      }}>

        <div style={kartMor}>
          📦 Toplam Satış <br />
          <b>{toplamKg.toLocaleString('tr-TR')} kg</b>
        </div>

        <div style={kartYesil}>
          👑 En iyi müşteri <br />
          <b>
            {enCokAlan
              ? `${enCokAlan[0]} (${enCokAlan[1].toLocaleString('tr-TR')} kg)`
              : 'Henüz satış yok'}
          </b>
        </div>

        <div style={kartMavi}>
          📅 {mevcutAyBaslik} Satışı <br />
          <b>{aylikToplam.toLocaleString('tr-TR')} kg</b>
        </div>

      </div>

      {/* AYLIK SATIŞ GRAFİĞİ */}
      <div style={grafikKart}>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 15
        }}>
          <h3 style={{ margin: 0 }}>
            📈 Aylık Satış Grafiği
          </h3>

          <select
            value={seciliYil}
            onChange={(e) => {
              setSeciliYil(Number(e.target.value))
              setSeciliAy(null)
            }}
            style={yilSecici}
          >
            {yillar.map(yil => (
              <option key={yil} value={yil}>
                {yil}
              </option>
            ))}
          </select>
        </div>

        {/* YILLIK TOPLAM */}
        <div style={{
          background: '#eff6ff',
          padding: 12,
          borderRadius: 10,
          marginBottom: 20
        }}>
          <div style={{
            color: '#475569',
            fontSize: 13
          }}>
            {seciliYil} Yılı Toplam Satış
          </div>

          <div style={{
            fontSize: 23,
            fontWeight: 'bold',
            color: '#1d4ed8'
          }}>
            {yilToplami.toLocaleString('tr-TR')} kg
          </div>
        </div>

        {/* GRAFİK */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 5,
          height: 190,
          paddingTop: 10,
          borderBottom: '1px solid #cbd5e1'
        }}>

          {aylikSatislar.map((ay, index) => {
            const yukseklik = enYuksekAy > 0
              ? Math.max(
                  (ay.kg / enYuksekAy) * 135,
                  ay.kg > 0 ? 4 : 0
                )
              : 0

            const secili = seciliAy === index

            return (
              <div
                key={ay.ay}
                onClick={() => setSeciliAy(
                  secili ? null : index
                )}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSeciliAy(secili ? null : index)
                  }
                }}
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: 5,
                  cursor: 'pointer',
                  background: secili ? '#eff6ff' : 'transparent',
                  borderRadius: 6
                }}
              >
                <div style={{
                  fontSize: 10,
                  color: '#334155',
                  fontWeight: 'bold',
                  whiteSpace: 'nowrap'
                }}>
                  {ay.kg > 0
                    ? ay.kg.toLocaleString('tr-TR')
                    : ''}
                </div>

                <div style={{
                  width: '100%',
                  maxWidth: 38,
                  height: yukseklik,
                  background: secili
                    ? '#16a34a'
                    : ay.kg > 0
                      ? 'linear-gradient(180deg,#60a5fa,#2563eb)'
                      : '#e2e8f0',
                  borderRadius: '6px 6px 0 0',
                  transition: 'height 0.3s'
                }} />

                <div style={{
                  fontSize: 10,
                  color: secili ? '#16a34a' : '#475569',
                  fontWeight: secili ? 'bold' : 'normal',
                  whiteSpace: 'nowrap'
                }}>
                  {kisaAylar[index]}
                </div>
              </div>
            )
          })}

        </div>

        <div style={{
          marginTop: 12,
          color: '#64748b',
          fontSize: 12
        }}>
          Detayları görmek için istediğin ayın sütununa tıkla.
        </div>

        {/* SEÇİLEN AYIN DETAYLARI */}
        {seciliAy !== null && (
          <div style={detayKart}>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap'
            }}>
              <h3 style={{ margin: 0 }}>
                📋 {aylar[seciliAy]} {seciliYil} Satış Detayları
              </h3>

              <button
                onClick={() => setSeciliAy(null)}
                style={kapatButonu}
              >
                ✕ Kapat
              </button>
            </div>

            <div style={{
              background: '#dcfce7',
              padding: 12,
              borderRadius: 10,
              marginTop: 12,
              marginBottom: 15
            }}>
              <div style={{
                color: '#166534',
                fontSize: 13
              }}>
                {aylar[seciliAy]} Ayı Toplam Satış
              </div>

              <div style={{
                fontSize: 22,
                fontWeight: 'bold',
                color: '#166534'
              }}>
                {seciliAyToplami.toLocaleString('tr-TR')} kg
              </div>

              <div style={{
                fontSize: 13,
                color: '#166534'
              }}>
                {(seciliAyToplami / 1000).toLocaleString('tr-TR', {
                  maximumFractionDigits: 3
                })} ton
              </div>
            </div>

            {seciliAyKayitlari.length === 0 ? (
              <div style={{
                padding: 15,
                textAlign: 'center',
                color: '#64748b'
              }}>
                Bu ay için satış kaydı bulunamadı.
              </div>
            ) : (
              <>
                <div style={detayBaslik}>
                  <span>Tarih / Alıcı</span>
                  <span>Miktar</span>
                </div>

                {seciliAyKayitlari.map((d, index) => {
                  const kg = Number(d.kg) || 0

                  return (
                    <div
                      key={d.id || index}
                      style={detaySatir}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{
                          fontWeight: 'bold',
                          color: '#1e293b'
                        }}>
                          📅 {d.tarih}
                        </div>

   <div style={{
  color: '#1d4ed8',
  fontSize: 15,
  fontWeight: '700',
  marginTop: 4
}}>
  👤 {d.alici || 'Alıcı belirtilmemiş'}
</div>
                      </div>

                      <div style={{
                        textAlign: 'right',
                        flexShrink: 0
                      }}>
                        <div style={{
                          fontWeight: 'bold',
                          color: '#1d4ed8'
                        }}>
                          {kg.toLocaleString('tr-TR')} kg
                        </div>

                        <div style={{
                          fontSize: 12,
                          color: '#64748b'
                        }}>
                          {(kg / 1000).toLocaleString('tr-TR', {
                            maximumFractionDigits: 3
                          })} ton
                        </div>
                      </div>
                    </div>
                  )
                })}
              </>
            )}

          </div>
        )}

      </div>

      {/* MÜŞTERİ LİSTESİ */}
      <h3 style={{ marginTop: 25 }}>
        Müşteri Dağılımı
      </h3>

      {Object.entries(aliciData)
        .sort((a, b) => b[1] - a[1])
        .map(([alici, kg]) => {

          const detay = data.filter(d => d.alici === alici)

          return (
            <div key={alici} style={{ marginBottom: 10 }}>

              <div
                onClick={() => setAcikAlici(
                  acikAlici === alici ? null : alici
                )}
                style={{
                  ...listItem,
                  cursor: 'pointer'
                }}
              >
                {alici}

                <span>
                  {kg.toLocaleString('tr-TR')} kg
                </span>
              </div>

              {acikAlici === alici && (
                <div style={{
                  background: '#e2e8f0',
                  padding: 10,
                  borderRadius: 10,
                  marginTop: 5
                }}>
                  {detay.map((d, index) => (
                    <div key={d.id || index}>
                      📅 {d.tarih} → {Number(d.kg) || 0} kg
                    </div>
                  ))}
                </div>
              )}

            </div>
          )
        })}

    </div>
  )
}

/* STİLLER */

const btnGri = {
  background: '#64748b',
  color: 'white',
  padding: '8px 12px',
  borderRadius: 8,
  border: 'none'
}

const btnYesil = {
  background: '#16a34a',
  color: 'white',
  padding: '8px 12px',
  borderRadius: 8,
  border: 'none'
}

const kartMor = {
  background: 'linear-gradient(90deg,#7c3aed,#9333ea)',
  color: 'white',
  padding: 15,
  borderRadius: 12
}

const kartYesil = {
  background: 'linear-gradient(90deg,#16a34a,#22c55e)',
  color: 'white',
  padding: 15,
  borderRadius: 12
}

const kartMavi = {
  background: 'linear-gradient(90deg,#2563eb,#3b82f6)',
  color: 'white',
  padding: 15,
  borderRadius: 12
}

const listItem = {
  background: '#f1f5f9',
  padding: 12,
  borderRadius: 10,
  marginBottom: 5,
  display: 'flex',
  justifyContent: 'space-between'
}

const grafikKart = {
  background: 'white',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  padding: 15,
  marginBottom: 20
}

const yilSecici = {
  padding: '8px 12px',
  borderRadius: 8,
  border: '1px solid #cbd5e1',
  background: 'white',
  fontSize: 14
}

const detayKart = {
  background: '#f8fafc',
  border: '1px solid #cbd5e1',
  borderRadius: 10,
  padding: 12,
  marginTop: 18
}

const detayBaslik = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '10px 8px',
  color: '#64748b',
  fontSize: 12,
  fontWeight: 'bold',
  borderBottom: '1px solid #cbd5e1'
}

const detaySatir = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 10,
  padding: '12px 8px',
  borderBottom: '1px solid #e2e8f0',
  background: 'white'
}

const kapatButonu = {
  background: '#64748b',
  color: 'white',
  border: 'none',
  borderRadius: 7,
  padding: '7px 10px',
  cursor: 'pointer'
}
