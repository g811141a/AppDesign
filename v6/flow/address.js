/* ---------- Adressen der Ansichten (Zentralkern-Architektur 6.7) ---------- */

// Eine Ansicht ist { entry, item, deleted }: entry und item sind Kennungen oder null. Mit deleted ist es ‚Zuletzt gelöscht‘, entry dann die Vorschau eines gelöschten Eintrags.
// In der Adresse stehen nur Kennungen: #/ · #/trip/<Kennung> · #/trip/<Kennung>/item/<Kennung> · #/deleted. Die Vorschau hat keine eigene, sie heißt auch #/deleted
//   viewOf({ … }) → eingefrorene Ansicht · isSameView(a, b) · parentView(view) → die Ansicht darüber, die Liste hat keine (null)
//   addressOf(view, model) → Text · viewAt(Adresse, model) → Ansicht, null: unbekannt oder kaputt. Ob es den Eintrag gibt, weiß hier niemand
//   levelsOf(view, { narrow, current }) → [Ansicht, …] was im Verlauf des Browsers steht, das Oberste zuletzt. Schmal liegt die Liste unter dem Eintrag.
//     Breit steht sie daneben, ein Eintrag ist dort keine Ebene tiefer, und unter ‚Zuletzt gelöscht‘ liegt der gewählte Eintrag (current)
const viewOf = ({ entry = null, item = null, deleted = false } = {}) => Object.freeze({ entry, item, deleted }), LIST_VIEW = viewOf();
const isSameView = (a, b) => a.entry === b.entry && a.item === b.item && a.deleted === b.deleted;
// Was im Verlauf oder Speicher des Fensters steht, kann jeder geschrieben haben
const isView = v => Boolean(v) && [v.entry, v.item].every(id => id === null || typeof id === 'string' && id !== '') && typeof v.deleted === 'boolean' && !(v.item !== null && (v.entry === null || v.deleted));
const parentView = ({ entry, item, deleted }) => item !== null ? viewOf({ entry }) : entry !== null ? viewOf({ deleted }) : deleted ? LIST_VIEW : null;
function addressOf({ entry, item, deleted }, model) {
  if (deleted) return '#/deleted'; if (entry === null) return '#/';
  try { return `#/${model.entry}/${encodeURIComponent(entry)}${item === null ? '' : `/${model.items.entry}/${encodeURIComponent(item)}`}`; } catch { return '#/'; }   // halbe Zeichen in einer fremden Kennung haben keine Adresse
}
function viewAt(address, model) {
  if (['', '#', '#/'].includes(address)) return LIST_VIEW; if (address === '#/deleted') return viewOf({ deleted: true });
  const [start, name, entry, itemName, item, ...more] = address.split('/'), part = text => { try { return decodeURIComponent(text); } catch { return ''; } };
  if (start !== '#' || name !== model.entry || more.length || itemName !== undefined && itemName !== model.items?.entry) return null;
  const view = viewOf({ entry: part(entry ?? ''), item: itemName === undefined ? null : part(item ?? '') }); return isView(view) ? view : null;
}
function levelsOf(view, { narrow, current }) {
  const { entry, item, deleted } = view, below = narrow || current === null ? LIST_VIEW : viewOf({ entry: current });
  if (deleted) return narrow && entry !== null ? [below, viewOf({ deleted }), view] : [below, view];
  if (entry === null) return [view];
  const own = item === null ? [view] : [viewOf({ entry }), view]; return narrow ? [below, ...own] : own;
}
