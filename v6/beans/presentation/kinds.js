/* ---------- AD-Bean presentation: Arten auf dem Stapel (Umsetzungsplan Schritt 2.2) ---------- */

const PRESENTATION_KINDS = ['sheet', 'alert', 'menu', 'submenu', 'popover', 'activity'];
// Das Hinweisfenster zeigt eine andere Bean, presentation kennt nur ihre Anmeldung: presenters.set('alert', { show, close }). Beides läuft sofort:
//   show(content)   zeigt { title, message, wide, action } und liefert ein Versprechen, erfüllt, sobald das Fenster zu ist, egal wer es schließt
//   close()         schließt es
// Ohne Anmeldung zeigt present nichts, meldet das mit console.error und liefert null wie bei einer unbekannten Art.
const presenters = new Map();
