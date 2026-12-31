/* ---------- Zeitpunkte und falsch gehende Uhren (Zentralkern-Architektur 11.7) ---------- */

// Ein Zeitpunkt sind Millisekunden, weltweit gleich. Mit Kalendertagen rechnet calendar in calendar.js, beides wird nie vermischt.
// Eine Änderung ist nie älter als der Stand, auf dem sie beruht, auch wenn die Uhr nachgeht
const changedAt = (previous = 0, now = Date.now()) => Math.max(now, previous + 1);
// Ein Backup liegt mehr als fünf Minuten in der Zukunft: eine der beiden Uhren geht falsch
const clockIsOff = (savedAt, now = Date.now()) => savedAt - now > 5 * 60_000;

