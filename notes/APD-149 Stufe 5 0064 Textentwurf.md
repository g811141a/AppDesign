# APD-149 Stufe 5: Hinweisleiste und Smiley-Leiste – Textentwurf (Sitzung AppDesign 0064)

**Stand 22.12.2026** · Entwurf für die Hauptsitzung 0061, noch nicht freigegeben. Versionsnummern und Datum setzt das Veröffentlichen.

## Richtlinien

Die Stellen stehen als fertige Ersetzungen in `arbeit/APD-149 Stufe 5 0064 Textstellen.mjs` (alt → neu, je genau eine Stelle). Bisher: Designrichtlinie 15, Zeile
`notice`, und R-3.10 im Katalog, beide wie in der Bau-Vorlage. Mit diesen Stellen ist `doku-regeln` in der Wegwerfkopie grün.

**Zusätzlich vorgeschlagen (nicht in der Bau-Vorlage), Designrichtlinie 7, Absatz ‚Hinweise mittig‘:** nach ‚Hinweisleisten (Symbol, Text, x in einer Zeile) bleiben links.‘
der Satz ‚Eine Hinweisleiste steht beim Rollen unter der Kopfzeile fest; ab der Textgröße AX1 rollt sie mit, sonst verdeckte sie den Inhalt.‘

## CHANGELOG AppDesign (Teil von 5.19.0)

**Hinweisleiste als Form der Bean `notice` (APD-149 Stufe 5).** AD-Bean: `notice` (neue Eigenschaften `style`, `icon`, `closable`, neues Ereignis `close`). Der Hinweis über einem
gesperrten und der über einem gelöschten Eintrag kommen aus demselben Baustein: Symbol, Text, Schaltfläche und x in einer Leiste, die beim Rollen unter der Kopfzeile fest steht.
`recentlydeleted.noticeHtml(id)` baut sie über `notice`, die Methode bleibt. Ist der Inhalt am iPad schmaler als 700 px (R-6.6), bricht die Leiste von selbst um wie am iPhone: Schaltfläche
unter dem Text, bündig mit ihm. Die App setzt dafür nichts mehr.

**Selbst gefunden und behoben:** Bei sehr großer Schrift am iPad ragte ‚Entsperren‘ aus dem Hinweis ‚gesperrt‘ hinaus. Bei Textgröße AX5 war der Hinweis höher als der Bildschirm und blieb
beim Rollen stehen: Er verdeckte die Vorschau, und seine Schaltflächen waren erst ganz am Ende der Seite zu erreichen. Jetzt bricht die Leiste um und rollt ab AX1 mit.

**Smiley-Leiste als AD-Bean `emojibar` (APD-149 Stufe 5).** Neu: `AD.createEmojibar(element, { defaults, usage, hidden, textview, label })` mit `items`, `count(before, after)`,
`refresh()` und den Ereignissen `select` und `change`. Verhalten wie bisher im Reiselogbuch. Die Zähler und entfernten Smileys bleiben Daten der App, die Bean ändert nur ihren Inhalt.
Neu für VoiceOver: Die Leiste ist eine benannte Gruppe. Bean-Katalog: neue Vorführung. Testfälle APD-149/S-90 bis APD-149/S-97.

## CHANGELOG Reiselogbuch

**Smiley-Leisten aus der AD-Bean `emojibar`.** Aussehen, Verhalten und die Daten im Backup (`moodUsage`, `hiddenMoods`, `foodUsage`, `hiddenFood`) sind unverändert. VoiceOver nennt die
Leisten jetzt ‚Smileys‘ und ‚Smileys Essen‘.

**Hinweis ‚gesperrt‘ aus der AD-Bean `notice`.** Aussehen bei normaler Schrift unverändert, eigenes CSS und Markup (`.lockinfo`, `.lockbar`) entfallen. Der Hinweis über einem gelöschten
Reiselogbuch sieht genauso aus: Das Symbol ist 26 statt 20 px groß, ‚Wiederherstellen‘ steht am iPhone und am iPad hoch bündig unter dem Text.

### Testfälle (User)

1. iPad hoch und quer, iPhone hoch: ein gesperrtes Reiselogbuch öffnen und rollen. Erwartet: Der Hinweis sieht aus wie bisher und bleibt unter der Kopfzeile stehen.
2. Das x antippen. Erwartet: Der Hinweis ist weg, das Schloss steht vor dem Titel, die Vorschau bleibt stehen.
3. Ein gelöschtes Reiselogbuch öffnen, ‚Wiederherstellen‘ antippen. Erwartet: Der Hinweis sieht aus wie ‚gesperrt‘, mit Papierkorb; danach ist das Reiselogbuch wieder in der Liste.
4. Einstellungen › Bedienungshilfen › größerer Text ganz groß, gesperrtes Reiselogbuch öffnen und rollen. Erwartet: Nichts ragt hinaus, der Hinweis rollt mit, die Vorschau ist zu lesen.
5. Einen Tag erfassen, in der Smiley-Leiste antippen, 1 s drücken und ↺ antippen. Erwartet: wie bisher – Antippen fügt ein, langes Drücken fragt ‚Entfernen‘, ↺ fragt ‚Zurücksetzen‘.
