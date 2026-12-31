/* ---------- Speicher der Seite (AD-Bean storage, seit 5.11.0) ---------- */

// Seit 5.11.0 (APD-142 Schritt 4, APD-142/W-21): Darstellung und Glas stehen in den Daten der AD-Bean storage – das eine Exemplar der Seite (AD.storage, unten
// im Abschnitt der Bean angelegt). Ohne storage (Prüfseite ohne App) gilt ‚auto‘, Glas ein, und nichts wird gespeichert.
let storage = null;
const pageStorage = () => storage;   // für createBackup (dort heißt die Eigenschaft ebenso storage)

