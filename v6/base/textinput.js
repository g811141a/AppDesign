/* ---------- Eingabefelder: was andere von ihnen brauchen (Umsetzungsplan Schritt 2.2) ---------- */

// Wer Eingabefelder mit Schaltfläche und Cursor versorgt, meldet sich mit textInput.connect({ detach, moveToEnd }) an. Beides läuft sofort:
//   detach(el)     vor einem Neuaufbau von el: die Schaltfläche im Feld herausnehmen, danach steht sie wieder am Feld mit Fokus
//   moveToEnd(f)   Cursor ans Ende, solange das Feld nach dem Antippen noch ohne Auswahl ist
let textInputOwner = null;
const textInput = {
  connect(owner) { textInputOwner = owner; },
  detach(el) { textInputOwner?.detach(el); },
  moveToEnd(f) { textInputOwner?.moveToEnd(f); },
};
