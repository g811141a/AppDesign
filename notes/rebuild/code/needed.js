// Welche Beans gehören ins Paket einer App? Die genannten und alles, was sie brauchen – sonst nichts
function neededBeans(cards, uses) {
  const result = [];
  const visit = (id, from) => {
    if (!cards[id]) throw new Error(`${from} nennt ‚${id}‘, diese Bean gibt es nicht`);
    if (result.includes(id)) return;
    cards[id].requires.forEach(r => visit(r, id));
    result.push(id);                                      // Reihenfolge: erst, was gebraucht wird
  };
  uses.forEach(id => visit(id, 'app.js'));
  return result;
}
