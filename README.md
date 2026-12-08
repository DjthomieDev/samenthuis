# SamenThuis

SamenThuis is een open-source huishoudapp voor boodschappen, taken en notities.

## Supabase backend

1. Open **SQL Editor** in je Supabase-project.
2. Voer `supabase/schema.sql` uit.
3. Zet in **Authentication → Providers** Email aan.
4. Optioneel: configureer een SMTP-provider voor echte bevestigings- en inlogmail.

Het project gebruikt momenteel een publieke publishable key. Commit de sleutel niet als `service_role`/privé-sleutel.

## Installatie

```bash
npm install
npm run start
```

## Web

```bash
npm run web
```

## Native builds

```bash
npm install -g eas-cli
npx eas login
npm run build:android
npm run build:ios
```

## Functies

- Email-login en registratie
- Huishoudens aanmaken en deelnemen via invite-code
- Boodschappen, taken en notities synchroniseren in realtime
- Rij-bescherming met Supabase RLS
- Lokale sessieopslag
- Push-notificaties voor de app (vereist fysieke apparaten voor Expo push)

## Licentie

MIT. Zie [LICENSE](./LICENSE).
