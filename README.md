# SamenThuis

Een rustige, eenvoudige plek om thuis boodschappen, klusjes en handige notities bij te houden. De app is open source en bewaart gegevens op dit toestel.

## Wat zit erin?

- Boodschappen toevoegen, afvinken en verwijderen
- Taken toevoegen, optioneel aan iemand toewijzen, afvinken en verwijderen
- Notities met titel en tekst bewaren
- Automatisch lokaal opslaan, ook na het sluiten van de app
- Nederlandstalige interface, geschikt voor iOS en Android

> **Let op:** dit is de eerste lokale versie. Gegevens synchroniseren nog niet tussen verschillende telefoons en er zijn nog geen accounts of uitnodigingen.

## Starten

Vereist Node.js (LTS) en npm. Installeer [Expo Go](https://expo.dev/go) op je telefoon om de app tijdens ontwikkeling te testen.

```bash
npm install
npx expo start
```

Scan daarna de QR-code met Expo Go. Voor Android-emulator gebruik je `npm run android`; voor iOS-simulator heb je macOS en Xcode nodig. Web-preview: `npm run web`.

## Een installeerbare build maken

Voor test- en store-builds kun je [EAS Build](https://docs.expo.dev/build/introduction/) gebruiken. Hiervoor zijn een Expo-account en voor publicatie naar de appwinkels ontwikkelaarsaccounts vereist. De build en store-publicatie zijn nog niet uitgevoerd of getest vanuit deze repository.

## Privacy

De lijsten en notities worden opgeslagen met AsyncStorage op het toestel. Er is geen account, analytics of serververbinding ingebouwd. Verwijderen van de app kan de lokaal bewaarde gegevens wissen.

## Licentie

MIT. Zie [LICENSE](./LICENSE).
