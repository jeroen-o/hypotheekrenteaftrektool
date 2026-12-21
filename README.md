# Rekentool eigenwoningschuld

Rekentool voor hypotheekadviseurs die bepaalt welk deel van een financiering eigenwoningschuld in box 1 is, welk deel onder het overgangsrecht valt, welk deel naar box 3 gaat en wat het saldo inkomsten eigen woning wordt.

Live: https://jeroen-o.github.io/hypotheekrenteaftrektool/

## Opzet

- Eén bestand: `index.html`. Geen build-stap, geen externe API's, geen opslag in de browser.
- Publicatie via GitHub Pages vanaf de branch `main`.
- Een casus (invoer, adviseurgegevens en logo) kan als JSON-bestand worden opgeslagen en later weer geladen.
- Afdrukken en PDF gaan via een nieuw venster (`window.open()`), zodat het ook in een iframe werkt. Word-export is een `.docx` dat in de browser wordt opgebouwd.

## Bronnen

- Wet inkomstenbelasting 2001, tekst geldend in 2026 (afdeling 3.6 en hoofdstuk 10bis).
- Pagina's en rekenhulp van de Belastingdienst over eigenwoningschuld en bijleenregeling.
- Tarieven en bedragen staan per belastingjaar in `PARAMS` in `index.html`. De cijfers voor 2027 zijn voorlopig.

## Status en beperkingen

De rekenregels zijn een uitwerking van de wettekst en zijn **niet fiscaal gereviewd**. De tool geeft een indicatie en is geen advies in de zin van de Wft en geen fiscaal advies. De voettekst van de tool somt op wat wel en niet wordt meegenomen.

Niet aan een officiële bron getoetst:

- de evenredige toerekening van een aflossing op een gemengde lening;
- de toepassing van art. 10bis.1 lid 6 op de volledige eigenwoningschuld van de eerste woning;
- de toerekening van het renteaftrekverleden (art. 3.119a lid 7) aan het nieuwe deel;
- de behandeling van verhuur als fictieve vervreemding zonder aflossing.

## Tests

```bash
node tests/casussen.js
```

De tests openen `index.html` in Chromium (Playwright) en vergelijken de uitkomsten met het rekenvoorbeeld van de Belastingdienst en een reeks praktijkcasussen. Draai ze na elke wijziging van de rekenregels of van `PARAMS`.

## Jaarlijks onderhoud

1. Werk `PARAMS` bij: Hillen-percentage, maximaal aftrektarief, forfaitgrens, kamerverhuurvrijstelling en KEW-vrijstelling.
2. Controleer of de forfaitpercentages en de wetsartikelen zijn gewijzigd.
3. Pas de peildatum in de voettekst aan en draai de tests.
