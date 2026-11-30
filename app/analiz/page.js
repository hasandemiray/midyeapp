'use client'
import { supabase } from '../lib/supabase'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Analiz() {

  const router = useRouter()

  const [records, setRecords] = useState([])
  const [bloklar, setBloklar] = useState({})
  const [toplamKg, setToplamKg] = useState(0)
  const [toplamEkilenKg, setToplamEkilenKg] = useState(0)
  const [hasatHatSayisi, setHasatHatSayisi] = useState(0)
  const [hasatKg, setHasatKg] = useState(0)
  const [aktifBlok, setAktifBlok] = useState(null)

  const [hasatHatlar, setHasatHatlar] = useState([])
  const [showHasat, setShowHasat] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.from('records').select('*')

      if (!error) {
        setRecords(data || [])
      }
    }
    load()
  }, [])

  useEffect(() => {

    if (!records.length) return

    let toplam = 0
    let ekilenToplam = 0
    let blokData = {}
    let hasatCount = 0
    let hasatToplamKg = 0
    let hasatList = []

    const hatlar = {}

    records.forEach(r => {
      if (!hatlar[r.line]) hatlar[r.line] = []
      hatlar[r.line].push(r)
    })

    Object.keys(hatlar).forEach(line => {

      const sirali = [...hatlar[line]].sort(
        (a, b) => new Date(a.tarih) - new Date(b.tarih)
      )

      let guncelKg = 0
      let enBuyukBoy = 0

      sirali.forEach(r => {

        const ekimTarihi = new Date(r.tarih)
        const bugun = new Date()

        const gun = Math.floor(
          (bugun - ekimTarihi) / (1000 * 60 * 60 * 24)
        )

        let buyume = 0

        if (gun > 15) {
          const ay = (gun - 15) / 30
          const ayNum = new Date().getMonth() + 1

          buyume = (ayNum >= 6 && ayNum <= 11)
            ? ay * 0.3
            : ay * 0.5
        }

        const boy = (r.cm || 0) + buyume
        if (boy > enBuyukBoy) enBuyukBoy = boy

        const halat = 56
        const hatMetre = (r.ara || 1) * halat

        // TOPLAM EKİLEN KG - BÜYÜME OLMADAN
        const kg = parseFloat(r.kg) || 0
        ekilenToplam += kg * hatMetre

        // GÜNCEL KG - İLK 15 GÜN BEKLEMELİ
        let guncelKayitKg = kg

        if (gun > 15) {
          const buyumeGunu = gun - 15

          if (r.cm <= 3) {
            guncelKayitKg *= (4 ** (buyumeGunu / 240))
          } else if (r.cm <= 4.5) {
            guncelKayitKg *= (2 ** (buyumeGunu / 150))
          }
        }

        guncelKg += guncelKayitKg * hatMetre
      })

      toplam += guncelKg

      const blok = line.charAt(0)
      if (!blokData[blok]) blokData[blok] = 0
      blokData[blok] += guncelKg

      if (enBuyukBoy >= 6) {
        hasatCount++
        hasatToplamKg += guncelKg

        hasatList.push({
          line,
          kg: guncelKg,
          boy: enBuyukBoy
        })
      }

    })

    setToplamKg(toplam)
    setToplamEkilenKg(ekilenToplam)
    setBloklar(blokData)
    setHasatHatSayisi(hasatCount)
    setHasatKg(hasatToplamKg)
    setHasatHatlar(hasatList)

  }, [records])

  return (
    <div style={{
      padding:20,
      background:'#0f172a',
      minHeight:'100vh',
      color:'white'
    }}>

      <button onClick={()=>router.push('/')} style={{
        background:'#334155',
        color:'white',
        padding:'8px 12px',
        borderRadius:8,
        border:'none'
      }}>
        ← Anasayfa
      </button>

      <h1 style={{margin:'20px 0'}}>📊 ANALİZ PANELİ</h1>

      {/* YENİ ANALİZ KARTLARI */}

      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',
        gap:15
      }}>

        <div style={cardPurple}>
          <div>🌱 Toplam Ekilen KG</div>
          <h2>{toplamEkilenKg.toFixed(0)} kg</h2>
        </div>

        <div style={cardBlue}>
          <div>🐚 Güncel KG</div>
          <h2>{toplamKg.toFixed(0)} kg</h2>
        </div>

        <div style={cardOrange}>
          <div>📈 Toplam Artış</div>
          <h2>{(toplamKg - toplamEkilenKg).toFixed(0)} kg</h2>
        </div>

        <div
          style={{...cardGreen, cursor:'pointer'}}
          onClick={() => setShowHasat(!showHasat)}
        >
          <div>🟢 Hasatlık Hat</div>
          <h2>{hasatHatSayisi}</h2>
          <small>Detay için tıkla</small>
        </div>

        <div style={cardTeal}>
          <div>📦 Hasat KG</div>
          <h2>{hasatKg.toFixed(0)} kg</h2>
        </div>

      </div>

      {/* HASAT LİSTESİ */}

      {showHasat && (
        <div style={{
          marginTop:20,
          background:'#1e293b',
          padding:20,
          borderRadius:15
        }}>

          <h3>🟢 Hasatlık Hatlar</h3>

          {hasatHatlar.map(h => (
            <div
              key={h.line}
              onClick={() => router.push(`/hat/${h.line}`)}
              style={{
                padding:10,
                marginBottom:10,
                borderRadius:10,
                background:'#14532d',
                border:'1px solid #22c55e',
                cursor:'pointer'
              }}
            >
              <b>{h.line}</b>
              <div>🐚 {h.kg.toFixed(0)} kg</div>
              <div>📏 {h.boy.toFixed(2)} cm</div>
            </div>
          ))}

        </div>
      )}

      {/* BLOK DAĞILIMI */}

      <h3 style={{marginTop:30}}>Blok Dağılımı</h3>

      {Object.keys(bloklar).map(b => {
        const yuzde = toplamKg > 0
          ? (bloklar[b] / toplamKg) * 100
          : 0

        return (
          <div
            key={b}
            onClick={() => setAktifBlok(b)}
            style={{marginBottom:15, cursor:'pointer'}}
          >

            <div style={{
              display:'flex',
              justifyContent:'space-between'
            }}>
              <span>{b} Blok</span>
              <span>{bloklar[b].toFixed(0)} kg</span>
            </div>

            <div style={{
              background:'#1e293b',
              height:12,
              borderRadius:10,
              overflow:'hidden'
            }}>
              <div style={{
                width:`${yuzde}%`,
                height:'100%',
                background:'linear-gradient(90deg,#22c55e,#06b6d4)'
              }}/>
            </div>

          </div>
        )
      })}

      {/* BLOK DETAY */}

      {aktifBlok && (
        <div style={{
          marginTop:30,
          background:'#1e293b',
          padding:20,
          borderRadius:15
        }}>

          <h3>📊 {aktifBlok} BLOK DETAY</h3>

          {Object.keys(records.reduce((acc, r) => {
            if (r.line.startsWith(aktifBlok)) {
              if (!acc[r.line]) acc[r.line] = []
              acc[r.line].push(r)
            }
            return acc
          }, {})).map(line => {

            const hatKayit = records.filter(r => r.line === line)

            const siraliHatKayit = [...hatKayit].sort(
              (a, b) => new Date(a.tarih) - new Date(b.tarih)
            )

            let guncelKg = 0
            let guncelBoy = 0

            // Hattın ilk ekim tarihi
            const tarih = siraliHatKayit[0]?.tarih || null

            // Bugünün tarihi
            const bugunTakvim = new Date()
            bugunTakvim.setHours(0, 0, 0, 0)

            // İlk ekim tarihi
            const ekimTakvim = tarih ? new Date(tarih) : new Date()
            ekimTakvim.setHours(0, 0, 0, 0)

            // İlk ekimden bugüne geçen gün
            const gecenGun = tarih
              ? Math.max(0, Math.floor(
                  (bugunTakvim - ekimTakvim) / (1000 * 60 * 60 * 24)
                ))
              : 0

            siraliHatKayit.forEach(r => {

              const ekimTarihi = new Date(r.tarih)
              const bugun = new Date()

              const gun = Math.floor(
                (bugun - ekimTarihi) / (1000 * 60 * 60 * 24)
              )

              let buyume = 0

              if (gun > 15) {
                const ay = (gun - 15) / 30
                const ayNum = new Date().getMonth() + 1

                buyume = (ayNum >= 6 && ayNum <= 11)
                  ? ay * 0.3
                  : ay * 0.5
              }

              const boy = (r.cm || 0) + buyume
              if (boy > guncelBoy) guncelBoy = boy

              const halat = 56
              const hatMetre = (r.ara || 1) * halat

              // İLK 15 GÜN AĞIRLIK ARTIŞI YOK
              let kg = parseFloat(r.kg) || 0

              if (gun > 15) {
                const buyumeGunu = gun - 15

                if (r.cm <= 3) {
                  kg *= (4 ** (buyumeGunu / 240))
                } else if (r.cm <= 4.5) {
                  kg *= (2 ** (buyumeGunu / 150))
                }
              }

              guncelKg += kg * hatMetre

            })

            return (
              <div
                key={line}
                onClick={() => router.push(`/hat/${line}`)}
                style={{
                  marginBottom:10,
                  padding:10,
                  background: guncelBoy >= 6 ? '#14532d' : '#334155',
                  borderRadius:10,
                  border: guncelBoy >= 6 ? '1px solid #22c55e' : 'none',
                  cursor:'pointer'
                }}
              >

                <div style={{
                  display:'flex',
                  justifyContent:'space-between'
                }}>
                  <b>{line}</b>

                  {guncelBoy >= 6 && (
                    <div style={{
                      background:'#22c55e',
                      color:'black',
                      padding:'4px 8px',
                      borderRadius:8,
                      fontSize:12,
                      fontWeight:'bold'
                    }}>
                      🟢 HASADA HAZIR
                    </div>
                  )}
                </div>

                <div>📅 {tarih ? new Date(tarih).toLocaleDateString() : '-'}</div>
                <div>⏳ Ekimden beri: {gecenGun} gün</div>
                <div>🐚 {guncelKg.toFixed(0)} kg</div>
                <div>📏 {guncelBoy.toFixed(2)} cm</div>

              </div>
            )
          })}

        </div>
      )}

    </div>
  )
}

const cardPurple = {
  background:'linear-gradient(135deg,#7c3aed,#9333ea)',
  padding:20,
  borderRadius:15
}

const cardGreen = {
  background:'linear-gradient(135deg,#16a34a,#22c55e)',
  padding:20,
  borderRadius:15
}

const cardBlue = {
  background:'linear-gradient(135deg,#2563eb,#06b6d4)',
  padding:20,
  borderRadius:15
}

const cardOrange = {
  background:'linear-gradient(135deg,#d97706,#f59e0b)',
  padding:20,
  borderRadius:15
}

const cardTeal = {
  background:'linear-gradient(135deg,#0f766e,#14b8a6)',
  padding:20,
  borderRadius:15
}