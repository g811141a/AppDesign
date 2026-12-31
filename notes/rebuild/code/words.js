// Gemeinsame Aktionen: Bedeutung, Icon und Wort stehen einmal in AppDesign. Eine App nennt nur die Rolle
const ACTIONS = {
  delete:  { icon: 'trash',      de: 'Löschen',      en: 'Delete',  entry: { de: '{entry} löschen',   en: 'Delete {entry}' } },
  remove:  { icon: 'minus',      de: 'Entfernen',    en: 'Remove',  entry: { de: '{entry} entfernen', en: 'Remove {entry}' } },
  discard: { icon: 'trash',      de: 'Verwerfen',    en: 'Discard', entry: { de: '{entry} verwerfen', en: 'Discard {entry}' } },
  reset:   { icon: 'rotate-ccw', de: 'Zurücksetzen', en: 'Reset',   entry: { de: '{entry} zurücksetzen', en: 'Reset {entry}' } },
};
// Beschriftung eines Befehls: mit Rolle immer das gemeinsame Wort, sonst der Text der App
const commandLabel = (command, language, texts, entry) => !command.role ? texts[language][command.id]
  : entry ? ACTIONS[command.role].entry[language].replace('{entry}', entry) : ACTIONS[command.role][language];
