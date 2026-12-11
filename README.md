# Sinyalio – Web

**Sinyalio**, vatandaşların çevrelerindeki sorunları konumla bildirdiği ve bu bildirimlerin birlikte görünür hâle geldiği bir platformdur. Farklı kişilerden gelen benzer bildirimler tek bir **sinyal** altında toplanır; herkes aynı haritada hangi sorunun, nerede, kaç kişiyi etkilediğini görür, "ben de yaşıyorum" ya da "çözüldü" diye katkı verir.

Sinyalio resmî bir uygulama değildir ve kurum hesabı yoktur.

Bu depo **React web istemcisini** içerir. API ayrı bir depodadır: [`sinyalio`](https://github.com/emirlls/sinyalio).

> Canlı: [sinyalio.emirleylek.com.tr](https://sinyalio.emirleylek.com.tr)

## Ekran görüntüleri

Görüntüler yerel ortamda, Eskişehir için oluşturulmuş örnek verilerle alınmıştır.

### Ana sayfa
Seçilen şehrin haritası, açık sinyal sayısı, çözülme oranı ve son sinyaller.

![Ana sayfa](docs/screenshots/home.png)

### Keşfet
Giriş yapmadan da açılabilen harita; nokta ve ısı görünümleri, şehir, kategori, zaman ve durum filtreleri.

| Noktalar | Isı haritası |
| --- | --- |
| ![Keşfet noktalar](docs/screenshots/explore.png) | ![Keşfet ısı haritası](docs/screenshots/explore-heat.png) |

### Sinyal detayı
Sinyali oluşturan bildirimler, yaklaşık konum, katılım sayıları ve "Sen ne gözlemliyorsun?" yanıtları.

![Sinyal detayı](docs/screenshots/signal.png)

### Sorun bildir
Başlık, açıklama, kategori, gözlem zamanı; il / ilçe / mahalle seçimi ve haritada işaretleme.

![Sorun bildir](docs/screenshots/new-report.png)

### Takip ettiklerim
Takip edilen ve katılım verilen sinyaller.

![Takip ettiklerim](docs/screenshots/following.png)

### Moderasyon ve yönetim
Otomatik taramanın tuttuğu ya da şikâyet edilen bildirimler, kategori yönetimi ve platform paneli.

| Moderasyon | Kategoriler |
| --- | --- |
| ![Moderasyon](docs/screenshots/moderation.png) | ![Kategoriler](docs/screenshots/categories.png) |

![Platform paneli](docs/screenshots/admin-dashboard.png)

### Mobil

<img src="docs/screenshots/mobile-signal.png" alt="Mobil sinyal detayı" width="320">

## Mimari

Klasör yapısı özellik (feature) bazlıdır:

```
src/
  app/         uygulama kabuğu: layout'lar, provider'lar, router ve izin korumaları, canlı güncelleme bağlantısı
  shared/      API istemcisi, oturum ve token yönetimi, yapılandırma, i18n, harita, SSE, hook'lar, UI kiti
  features/    her özellik kendi klasöründe: api, queries, types, model, components, pages
    auth, account, me, home, landing, signals, reports, areas, categories,
    notifications, moderation, platform
```

- Her özellik API çağrılarını (`api.ts`), React Query sorgu ve mutasyonlarını (`queries.ts`), tiplerini ve sayfalarını kendi içinde tutar. Özellikler birbirine yalnızca dışa açtıkları hook ve tipler üzerinden bağlanır.
- Sayfalar route bazında tembel (lazy) yüklenir; izin gerektiren sayfalar (moderasyon, kategori yönetimi, platform paneli) router seviyesinde, API'deki izinlerle aynı adlarla korunur.
- Oturum (access ve refresh token) Zustand ile tutulur. Axios interceptor'ı süresi dolan token'ı tek seferde yeniler.
- Canlı güncellemeler API'nin Server-Sent Events akışından (`/api/app/live`) gelir ve ilgili sorguları geçersiz kılar.

**Teknolojiler**

- React 19, TypeScript, Vite
- TanStack Query, React Router, React Hook Form + Zod, Zustand, Axios
- Tailwind CSS 4, Radix UI, lucide ikonları, açık / koyu tema
- MapLibre GL + OpenFreeMap karoları (kümeleme, ısı haritası)
- i18next: Türkçe ve İngilizce
- Vitest, ESLint, Prettier

## Yerelde çalıştırma

Gereksinimler: Node 22.22+ ve `http://localhost:5090` adresinde çalışan API (API deposunun README'sine bakın).

```powershell
npm install
npm run dev
```

Uygulama `http://localhost:3100` adresinde açılır; geliştirme ortamında API bu origin'e izin verir.

## Kontroller

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

Üretim derlemesi `VITE_API_BASE_URL` değerinin `https://` ile başlamasını ister; aksi hâlde derleme durur. Böylece bir paket hiçbir zaman API'ye düz HTTP üzerinden ya da localhost'a bağlanmaz. Sunucuya yayın API deposundaki `deploy/deploy.sh web` komutuyla yapılır.

## Lisans

[MIT](LICENSE)
