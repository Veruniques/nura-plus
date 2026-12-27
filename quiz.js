/* "Která je pro mě?" Six questions, points for [Fiber Soda, Protein Water, Functional Water].
   Nothing is stored or sent. A tie goes to the flavour picked in the last question.
   It asks about food and habits only, on purpose: no symptoms, no weight, no promises about health. */
const QUIZ_POINTS = [
  [[0, 0, 0], [1, 0, 0], [3, 0, 0]],   /* vegetables, pulses, wholegrain */
  [[0, 0, 0], [0, 1, 0], [0, 3, 0]],   /* protein in meals */
  [[0, 0, 0], [0, 0, 1], [0, 0, 3]],   /* nuts and seeds */
  [[0, 3, 0], [0, 0, 1], [1, 0, 0]],   /* movement */
  [[0, 2, 0], [2, 0, 0], [0, 0, 2]],   /* when */
  [[2, 0, 0], [0, 2, 0], [0, 0, 2]]    /* taste */
];
/* each question: [question, [answer, reason shown in the result], ...] */
LANG.cs.quiz = {
  open: 'Která je pro mě?', of: 'z', back: 'Zpět', again: 'Znovu', points: 'Body podle odpovědí', take: ['Dej si žlutou.', 'Dej si modrou.', 'Dej si růžovou.'],
  note: 'Orientační tip podle tvých odpovědí, ne výživové poradenství. Odpovědi nikam neukládáme.',
  q: [
    ['Jak často jíš zeleninu, luštěniny nebo celozrnné?', ['Každý den'], ['Párkrát týdně', 'Zelenina jen párkrát týdně? Žlutá má vlákninu.'], ['Počítají se hranolky?', 'Hranolky se nepočítají. Vláknina ano.']],
    ['A co bílkoviny? Maso, vejce, tvaroh, tofu.', ['V každém hlavním jídle'], ['Jednou denně', 'Bílkoviny jednou denně. Modrá jich pár přidá.'], ['Rohlík je taky jídlo', 'Rohlík je taky jídlo. Na bílkoviny ale nestačí.']],
    ['Ořechy a semínka?', ['Skoro denně'], ['Občas', 'Ořechy jen občas. Růžová má hořčík.'], ['Jen když jsou v čokoládě', 'Ořechy jen v čokoládě. Hořčík máme v růžové.']],
    ['Jak se hýbeš?', ['Pravidelně trénuju', 'Trénink není podmínkou. Ale když už trénuješ, protein sedí.'], ['Chodím. Schody se počítají.', 'Schody se počítají.'], ['Hlavně palcem po displeji', 'Palec má natrénováno. Zbytek si dá limonádu.']],
    ['Kdy si ji otevřeš?', ['Po pohybu', 'Po pohybu si dáš protein.'], ['Místo limonády', 'Chceš limonádu. Tohle je limonáda.'], ['Když se den protáhne', 'Den se protáhne. Růžová počká v\u00a0lednici.']],
    ['A na co máš chuť?', ['Broskev + vanilka', 'A hlavně máš chuť na broskev s\u00a0vanilkou.'], ['Modrá malina + limetka', 'A hlavně máš chuť na modrou malinu s\u00a0limetkou.'], ['Jahoda + citron', 'A hlavně máš chuť na jahodu s\u00a0citronem.']]
  ]
};
LANG.sk.quiz = {
  open: 'Ktorá je pre mňa?', of: 'z', back: 'Späť', again: 'Znova', points: 'Body podľa odpovedí', take: ['Daj si žltú.', 'Daj si modrú.', 'Daj si ružovú.'],
  note: 'Orientačný tip podľa tvojich odpovedí, nie výživové poradenstvo. Odpovede nikam neukladáme.',
  q: [
    ['Ako často ješ zeleninu, strukoviny alebo celozrnné?', ['Každý deň'], ['Párkrát do týždňa', 'Zelenina len párkrát do týždňa? Žltá má vlákninu.'], ['Rátajú sa hranolky?', 'Hranolky sa nerátajú. Vláknina áno.']],
    ['A čo bielkoviny? Mäso, vajcia, tvaroh, tofu.', ['V každom hlavnom jedle'], ['Raz denne', 'Bielkoviny raz denne. Modrá ich pár pridá.'], ['Aj rožok je jedlo', 'Aj rožok je jedlo. Na bielkoviny však nestačí.']],
    ['Orechy a semienka?', ['Skoro denne'], ['Občas', 'Orechy len občas. Ružová má horčík.'], ['Len keď sú v čokoláde', 'Orechy len v čokoláde. Horčík máme v ružovej.']],
    ['Ako sa hýbeš?', ['Pravidelne trénujem', 'Tréning nie je podmienkou. Ale keď už trénuješ, proteín sedí.'], ['Chodím. Schody sa rátajú.', 'Schody sa rátajú.'], ['Hlavne palcom po displeji', 'Palec má natrénované. Zvyšok si dá limonádu.']],
    ['Kedy si ju otvoríš?', ['Po pohybe', 'Po pohybe si dáš proteín.'], ['Namiesto limonády', 'Chceš limonádu. Toto je limonáda.'], ['Keď sa deň natiahne', 'Deň sa natiahne. Ružová počká v\u00a0chladničke.']],
    ['A na čo máš chuť?', ['Broskyňa + vanilka', 'A hlavne máš chuť na broskyňu s\u00a0vanilkou.'], ['Modrá malina + limetka', 'A hlavne máš chuť na modrú malinu s\u00a0limetkou.'], ['Jahoda + citrón', 'A hlavne máš chuť na jahodu s\u00a0citrónom.']]
  ]
};
LANG.en.quiz = {
  open: 'Which one’s for me?', of: 'of', back: 'Back', again: 'Start over', points: 'Points from your answers', take: ['Have the yellow one.', 'Have the blue one.', 'Have the pink one.'],
  note: 'A rough tip based on your answers, not nutrition advice. We don’t store your answers.',
  q: [
    ['How often do you eat vegetables, pulses or wholegrains?', ['Every day'], ['A few times a week', 'Vegetables only a few times a week? Yellow has fibre.'], ['Do chips count?', 'Chips don’t count. Fibre does.']],
    ['And protein? Meat, eggs, cheese, tofu.', ['In every main meal'], ['Once a day', 'Protein once a day. Blue adds a bit more.'], ['Toast is a meal', 'Toast is a meal. Just not much of a protein one.']],
    ['Nuts and seeds?', ['Almost daily'], ['Sometimes', 'Nuts only sometimes. Pink has magnesium.'], ['Only inside chocolate', 'Nuts only inside chocolate. Pink has the magnesium.']],
    ['How do you move?', ['I train regularly', 'No workout required. But since you do, protein fits.'], ['I walk. Stairs count.', 'Stairs count.'], ['Mostly with my thumb', 'Your thumb is in shape. The rest of you gets a soda.']],
    ['When will you open it?', ['After moving', 'After moving, you’ll have protein.'], ['Instead of a soda', 'You want a soda. This is a soda.'], ['When the day drags on', 'The day drags on. Pink waits in the fridge.']],
    ['And what do you fancy?', ['Peach + vanilla', 'And mostly, you fancy peach and vanilla.'], ['Blue raspberry + lime', 'And mostly, you fancy blue raspberry and lime.'], ['Strawberry + lemon', 'And mostly, you fancy strawberry and lemon.']]
  ]
};
