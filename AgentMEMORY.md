# AgentMEMORY — BetterNotes

Aktualizováno: 2026-12-17 20:15

## Cíl repa
Offline zápisník na Android (Next.js export + Capacitor). Poznámky v telefonu, checklisty
v textu, diktování česky, volitelná synchronizace přes Supabase. Nové verze jdou do telefonu
přes OTA (bez přeinstalace APK).

## Stav a jak spustit
- `npm run dev` (port 3000), `npm run type-check`, `npm test` (vitest), `npm run build`.
- **OTA vydání:** `npm run ota:bundle` → `ota/bundle-<verze>.json` + `ota/latest.json`;
  pak commit + push na `main`. Telefon si balík stáhne z raw.githubusercontent.com. APK se
  dělá jen při změně nativních pluginů.
- Velká specifikace redesignu 2.0 je v `REDESIGN_SPEC.md` (invarianty I1–I18 platí dál).
- Rychlá vizuální kontrola: dev server + do `localStorage["betternotes:state"]` vložit
  `{ version: 2, notes: [...] }` a obnovit stránku.

## Hotovo
- 2026-12-17 — Živé aktualizace spolehlivěji: po nepovedeném startu se vrátí web z APK (dřív prázdná obrazovka), vadný balík se znovu nestahuje, staré balíky se mažou, nasazuje se až po minutě mimo appku, soubory s písmy a obrázky chodí v base64. Vlastní adresa aktualizací zrušená. Testy `live-update.phone.test.ts` (telefon v paměti).
- 2026-12-11: offline změny odejdou hned po připojení: `syncNotes` po chybě sítě (`NETWORK_ERROR` ze `supabase.ts`) a s neodeslanými poznámkami zkouší znovu každých 5 s; prošlé přihlášení bez sítě je chyba spojení, ne odhlášení. OTA 2026.12.11.14.00. V telefonu NEOVĚŘENO.
- 2026-12-10: odkaz ve čtení poznámky je čip `doména/cesta ↗` (`linkLabel` v `markdown.ts`), celá adresa v `title`. Odkaz nemá `data-from` (popisek je kratší než zdroj). V editoru (zrcadlo) zůstává celá URL - musí sedět znak po znaku. Stejné pravidlo má web /bn (`slashunderscore/src/bn/notes.ts`). Past: v `markdown.ts` je konstanta `URL` (regex), vestavěné URL jen přes `globalThis.URL`. V telefonu NEOVĚŘENO (jen dev server 390 px).
- 2026-12-10: synchronizace stála na „new row violates row-level security policy“ - fotky se nahrávaly s `upsert: true`, bucket `note-images` nemá UPDATE policy, takže znovu odeslaná poznámka s fotkou zastavila celý sync. Teď bez upsertu a duplikát (409) = nahráno (jméno fotky je jedinečné, obsah se nemění). DB policy beze změny.
- 2026-12-10: z galerie jde vybrat víc obrázků najednou (dřív jen jeden). V telefonu `Camera.pickImages` (zastaralé, ale umí ho i starší APK; `chooseFromGallery` je až od pluginu 8.1), fotka se čte přes `fetch(webPath)`; v prohlížeči `input.multiple`. Fotky jdou pod sebe v pořadí výběru (`insertImageMarkers`). Vyfotit = dál jedna. V telefonu NEOVĚŘENO.
- 2026-11-18: přestavba ve stylu systémových Poznámek (Xiaomi): kompaktní karty v seznamu
  (2 řádky, ~70 px, vejde se ~7), kategorie nahoře bez posouvání do boku, vlastní kategorie,
  lišta editoru bez posouvání do boku (checkbox vždycky vidět).
- 2026-12-09: výzva k záloze („jen v tomhle telefonu") se přihlášenému neukazuje (bug z červené
  poznámky „BN bugs" v DB). Varování o selhaném ukládání zůstává vždy. Prázdná obrazovka
  přihlášenému neříká „Bez účtu… data zůstávají v telefonu".
- 2026-12-09: dlouhý text bez mezer nevyjede z obrazovky (0fa4fab): `overflow-wrap:anywhere` na `body`,
  nadpis poznámky je víceřádkové pole, které roste, hláška „Nic pro …“ zkracuje dotaz, e-mail v Účtu se zalomí.
  Před/po snímky všech polí: `../dlouhe-texty/dlouhe-texty-pred-po.md` (mimo repo).

## Rozhodnutí a poznámky
- **Ladění v telefonu:** BN je release APK (není debuggable, WebView bez DevTools) → do dat nejde. Stav ukáže Nastavení → Účet a databáze (chyba syncu) a O aplikaci (verze balíku); čte se `adb exec-out screencap`. `adb shell input swipe/keyevent` na Redmi od 2026-12-10 funguje a uživatel chce, ať posouvám sám.
- **Kategorie = štítky** (`note.tags` + `#hashtagy` v textu). Žádná změna datového modelu ani
  synchronizace. Ručně založené prázdné kategorie žijí v `prefs.categories` (localStorage,
  jdou i do zálohy). Smazat jde jen prázdná ručně založená kategorie (tlačítko v prázdném stavu).
- Nová poznámka založená v otevřené kategorii do ní rovnou patří (`newNote` v `notes-list.tsx`).
- Filtry Připnuté/Úkoly/S fotkou/Barva jsou schované za čipem „Filtry"; „Nezařazené" je
  rychlý filtr `untagged`.
- Lišta editoru: v řádku max. 6 tlačítek (vejde se na 360 dp). Formátování je za „T" a
  rozbaluje se nad řádkem (grid 4 sloupce).
- Mřížka (view "grid") zůstala beze změny, kompaktní je jen seznam.
- **Past:** Python na Windows zapisuje CRLF, repo je LF. Při úpravách skriptem používat
  `open(..., newline='')`, jinak je diff přes celý soubor.

- **Úkoly uživatele** žijí jako červené (tón `rose`) poznámky v jeho BetterNotes účtu. Přečíst je jde
  jen po jeho přihlášení v panelu prohlížeče (dev server), pak z `localStorage["betternotes:state"]`.
  Heslo za něj nezadávat (ostrá DB).
- Stav sync je `off` i prvních pár sekund po startu (první sync jede až po `AUTO_SEND_DELAY`).
  „Je přihlášený?" = `useSignedIn()` (synchronně z uložené session, funguje i offline s prošlým
  tokenem). `currentAccount()` je async → výzva naskočila pozdě a seznam poskočil.

## Další kroky
- Hromadné zařazení vybraných poznámek do kategorie (lišta výběru) — zatím není.
- Přejmenování kategorie — zatím není.

## Log
- 2026-11-18 10:17 — redesign podle Xiaomi Poznámek (kompaktní karty, kategorie, lišta editoru) → hotovo, OTA 2026.11.18.09.16
- 2026-12-09 09:34 — oprava bugů z červené poznámky BN bugs → banner zálohy skrytý přihlášenému; „karty pod lištou" nebyl bug (seznam jen pokračoval). OTA 2026.12.09.08.33
- 2026-12-09 11:12 — „oprav všude, kde jde napsat obří string, před/po screenshoty“ → 4 pole opravená (nadpis, psaní nadpisu, hledání, e-mail), 4 beze změny. OTA 2026.12.09.10.11
- 2026-12-10 10:10 — „dřív šel nahrát jen jeden obrázek“ → víc fotek z galerie najednou, OTA 2026.12.10.09.09
- 2026-12-10 12:40 — „pořád píše jen v tomhle zařízení“ → banner už v telefonu není (verze 09.09 běží), ale sync padal na RLS u fotek; opraveno, OTA 2026.12.10.11.39
- 2026-12-10 14:52 — „při zadání https ať to něco udělá a líp se to formátuje“ → odkazy jako klikací čipy s krátkým popiskem, OTA 2026.12.10.13.51
- 2026-12-17 20:15 — „ať se to vždycky stahuje z GitHubu, u všech Android appek“ → opravy živých aktualizací výš; 245 testů, tsc OK, OTA 2026.12.17.15.18. Na telefonu NEOVĚŘENO.
