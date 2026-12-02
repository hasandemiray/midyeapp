
export default function YonetimPage() {
  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <p className="text-sm text-cyan-400">MIDYEPRO</p>
          <h1 className="mt-2 text-3xl font-bold">
            Yönetim ve Ayarlar
          </h1>
          <p className="mt-2 text-slate-400">
            Çiftliğin üretim ve büyüme ayarları
          </p>
        </div>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold">
            Üretim Ayarları
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Büyüme hesaplama kurallarını buradan yönetebileceğiz.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold">
            Küçük Midyeler (0–3 cm)
          </h2>
          <p className="mt-3 text-slate-300">
            Büyüme katsayısı: 4
          </p>
          <p className="mt-2 text-slate-300">
            Büyüme süresi: 240 gün
          </p>
        </section>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold">
            Orta Boy Midyeler (3–4,5 cm)
          </h2>
          <p className="mt-3 text-slate-300">
            Büyüme katsayısı: 2
          </p>
          <p className="mt-2 text-slate-300">
            Büyüme süresi: 150 gün
          </p>
        </section>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold">
            Genel Ayarlar
          </h2>
          <p className="mt-3 text-slate-300">
            İlk bekleme süresi: 15 gün
          </p>
          <p className="mt-2 text-slate-300">
            Haziran–Kasım boy artışı: 0,3 cm / ay
          </p>
          <p className="mt-2 text-slate-300">
            Diğer aylar boy artışı: 0,5 cm / ay
          </p>
        </section>

        <p className="text-center text-sm text-slate-500">
          Bu sayfa henüz yalnızca görüntüleme amaçlıdır.
        </p>
      </div>
    </main>
  );
}
