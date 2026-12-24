# Invasion: Kitchen Swarm (İstila: Mutfak Sürüsü)

Üstten bakışlı, izometrik 2B hayatta kalma oyunu. Oynamak için `ios/Istila/istila.html` dosyasını aç; internet gerekmez. [Destek](SUPPORT.md) · [Privacy policy](PRIVACY.md)

## Kontroller
- Dokunmatik: ekranda sürükle, çocuk yürür. Silahlar kendiliğinden saldırır.
- Klavye: WASD ya da oklar, Esc veya P duraklat, 1-3 seviye kartı seç.

## Dosyalar
| Dosya | Görevi |
|---|---|
| `src/data.js` | Bütün sayılar: böcekler, silahlar, eşyalar, fiyatlar, bölümler, destek adresi |
| `src/lang.js` | Bütün metinler: İngilizce (ana dil) ve Türkçe |
| `src/run.js` | Oyun mantığı (çizimden bağımsız) |
| `src/art.js`, `src/view.js` | Piksel sanat çizimleri (kodla üretilir, resim dosyası yoktur) ve sahne |
| `src/audio.js` | Cihazda üretilen ses ve müzik |
| `src/ui.js`, `src/main.js` | Menüler, girdi, döngü |
| `src/save.js` | Cihazdaki kayıt |
| `tools/build.ps1` | Tek dosyalık sürümü üretir (küçültme ve karartma yok) |
| `ios/` | Xcode projesi: oyunu iPhone uygulaması olarak açar |

## İçerik
10 bölüm, 14 böcek türü, 7 patron, 12 silah (her birinin usta hali var), 12 eşya, 5 anlık güç, 12 kalıcı gelişim.

## iPhone build'i (Mac gerekmez)
Derleme GitHub Actions'ın Mac makinelerinde yapılır.

1. Bu klasörü bir GitHub deposuna yükle. `Kontrol` iş akışı uygulamayı simülatörde derler, açar ve ekran görüntüsünü saklar.
2. Depo ayarlarında Secrets and variables > Actions bölümüne `ASC_KEY_ID`, `ASC_ISSUER_ID` ve `ASC_KEY_P8` değerlerini gir. Değerler depoya yazılmaz.
3. Actions > App Store > Run workflow ile App Store Connect'e yükle. Derleme numarası her yüklemede artmalı.

Paket kimliği `com.nextwavesoccer.kitchenswarm`, takım `B56263Q5QW`.
## App Store'a göndermeden önce
1. Ayarlar'daki destek satırı `src/data.js` içindeki `destek` adresini açar. Adresin çalıştığını dene. (Kural 1.5)
2. `PRIVACY.md` ve `SUPPORT.md` sayfalarının herkese açık bağlantılarını App Store Connect'e gir. (Kural 5.1.1)
3. App Privacy bölümünde "Data Not Collected" seç; oyun hiçbir veri toplamaz.
4. Yaş derecelendirme sorularını doldur: çizgi film tarzı hafif şiddet. (Kural 2.3.6)
5. Gerçek iPhone'da dene: ses, sessiz anahtarı, titreşim, arama gelince duraklama, uygulamayı kapatıp devam etme. (Kural 2.1)
