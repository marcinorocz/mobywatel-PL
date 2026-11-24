# Polityka bezpieczeństwa projektu mobywatel-PL

## Zakres i charakter danych

Projekt **mobywatel-PL** jest publicznie dostępnym prototypem koncepcyjnym. W aplikacji używane są wyłącznie zmyślone osoby, fikcyjne numery PESEL (z poprawną matematycznie sumą kontrolną wyłącznie do celów walidacji formularzy), fikcyjne dokumenty oraz symulowane rejestry państwowe. Aplikacja nie łączy się z produkcyjnymi systemami administracji publicznej.

## Dwuwarstwowa ochrona danych osobowych (Sejf danych osobowych)

1. **Warstwa przeglądarki (`src/lib/pii-vault.ts`):** przed wysłaniem zapytania do punktu końcowego `/api/assistant.php` aplikacja zamienia wykryte dane wrażliwe (PESEL, serie i numery dowodów, numery VIN, tablice rejestracyjne, adresy e-mail, numery telefonów, adresy ulic, kwoty oraz imiona i nazwiska) na neutralne znaczniki zastępcze.
2. **Warstwa serwera (`public/api/assistant.php`):** serwer PHP wykonuje ponowny przegląd treści pod kątem wzorców PII, wymusza nagłówek `Origin` tego samego źródła, nakłada ogranicznik częstotliwości zapytań (25 żądań na 10 minut na jeden adres IP) oraz akceptuje wyłącznie zadeklarowaną listę polskich modeli językowych (`speakleash/Bielik-11B-v3.0-Instruct` oraz `CYFRAGOVPL/PLLuM-12B-instruct`).

## Ochrona sekretów i nagłówki HTTP

- Klucze API do chmury CloudFerro Sherlock są przechowywane poza repozytorium i umieszczane w katalogu `api/storage/config.php`, chronionym na poziomie serwera Apache regułą `Require all denied` oraz regułami przepisywania `RewriteRule`.
- Plik `public/.htaccess` wymusza protokół HTTPS, HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, ścisłą politykę `Content-Security-Policy` z `connect-src 'self'` oraz lokalne zezwolenie `Permissions-Policy` dla mikrofonu i aparatu wyłącznie dla własnej domeny.

## Zgłaszanie podatności

Wszelkie uwagi dotyczące bezpieczeństwa tego prototypu można zgłaszać bezpośrednio do autora na adres `or@orocz.com`.
