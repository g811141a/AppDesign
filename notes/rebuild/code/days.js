// Kalendertag als Text. Gerechnet wird in UTC, damit die Sommerzeit nichts verschiebt
const pad = n => String(n).padStart(2, '0');
// Heute ist der Tag am Ort des Geräts
const today = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

// Eine Änderung ist nie älter als der Stand, auf dem sie beruht, auch wenn die Uhr nachgeht
const changedAt = (previous = 0, now = Date.now()) => Math.max(now, previous + 1);
// Ein Backup liegt mehr als fünf Minuten in der Zukunft: eine der beiden Uhren geht falsch
const clockIsOff = (savedAt, now = Date.now()) => savedAt - now > 5 * 60_000;
