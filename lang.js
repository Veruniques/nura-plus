/* All copy, in three languages. hero / story / fin / done are the giant lines: [left, right] or [left, right, left, right] around the can. */
const LANG = {
  cs: {
    nav: ['Příchutě', 'O nás', 'E-shop'],
    hero: ['Žízeň si', 'nevybírá.', 'Ty', 'ano.'],
    sub: 'Tři plechovky, každá je jiná: s\u00a0vlákninou, s\u00a0proteinem a\u00a0s\u00a0hořčíkem.',
    cold: ['Nejlepší je studená', 'Tady na výběr moc není.'], back: ['Má i druhou stranu', 'Zepředu, co piješ. Zezadu, proč.'],
    which: 'Tak kterou?', inside: 'Co je uvnitř?',
    scene: ['Budík v\u00a0šest. Venku tma.', 'Nástupiště 2. Vlak měl jet před hodinou.', 'Týden u moře. Od úterý prší.', 'Někdo vybírá podle chuti. Někdo podle složení. Někdo podle toho, co mu dneska ladí k\u00a0outfitu.'],
    story: [['Pondělí si', 'nevybereš.', 'Pití', 'ano.'], ['Zpoždění si', 'nevybereš.', 'Příchuť', 'ano.'], ['Počasí si', 'nevybereš.', 'Plechovku', 'ano.'], ['My se', 'neptáme.', 'Vyber', 'si.']],
    fin: ['Dáš si', 'taky?'], done: ['Dobrá', 'volba.'],
    first: 'Kde koupím NURA+?', where: 'Nejdřív v\u00a0e-shopu. Další místa budeme postupně přidávat na mapu.', whereOpen: 'V\u00a0e-shopu. Další místa postupně přidáváme na mapu.', shop: 'Do e-shopu', map: 'Ukázat na mapě', form: 'E-shop otevíráme brzy. Nech nám e-mail a\u00a0pošleme ti odkaz.', mail: 'Tvůj e-mail', yes: 'Ano, chci.',
    preview: 'Náhled webu. E-mail se zatím nikam neukládá.', ok: 'Ozveme se.', okPreview: 'Ozveme se. (Náhled: e-mail se zatím neuložil.)', bad: 'Tomuhle e-mailu něco chybí. Mrkneš na něj?', fail: 'E-mail se neuložil. Zkus to prosím ještě jednou.',
    acc: ['Složení a alergeny', 'Výživové údaje', 'Doplníme, jakmile bude schválená etiketa.'], note: 'Údaje jsou pracovní, do potvrzení finálních receptur.', turn: 'Otočit plechovku',
    aria: { open: 'Otevřít detail plechovky', prev: 'Předchozí příchuť', next: 'Další příchuť', shut: 'Zavřít detail', pick: 'Vyber příchuť' },
    f: [
      { name: 'Broskev + vanilka', pick: 'Žlutou.', take: 'Beru žlutou', line: 'Broskev asi čekáš. Vanilku možná ne.', desc: 'Perlivá limonáda s vlákninou. Broskev asi čekáš. Vanilku možná ne.', fact: '5 g vlákniny · 330 ml', wow: 'Počkat. Broskev s vanilkou?' },
      { name: 'Modrá malina + limetka', pick: 'Modrou.', take: 'Beru modrou', line: 'Trénink není podmínkou.', desc: 'Proteinová voda s ovocnou chutí. Trénink není podmínkou.', fact: '10 g proteinu · 330 ml', wow: 'Počkat. Tohle je protein?' },
      { name: 'Jahoda + citron', pick: 'Růžovou.', take: 'Beru růžovou', line: 'Jahoda by to vzala nasladko. Citron má jiný názor.', desc: 'Voda s hořčíkem a vitamínem B6. Jahoda by to vzala nasladko. Citron má jiný názor.', fact: 'Hořčík + B6 · 330 ml', wow: 'Počkat. Citron si prosadil svou?' }]
  },
  sk: {
    nav: ['Príchute', 'O nás', 'E-shop'],
    hero: ['Smäd si', 'nevyberá.', 'Ty', 'áno.'],
    sub: 'Tri plechovky, každá je iná: s\u00a0vlákninou, s\u00a0proteínom a\u00a0s\u00a0horčíkom.',
    cold: ['Najlepšia je studená', 'Tu na výber veľmi nie je.'], back: ['Má aj druhú stranu', 'Vpredu, čo piješ. Vzadu, prečo.'],
    which: 'Tak ktorú?', inside: 'Čo je vnútri?',
    scene: ['Budík o\u00a0šiestej. Vonku tma.', 'Nástupište 2. Vlak mal ísť pred hodinou.', 'Týždeň pri mori. Od utorka prší.', 'Niekto vyberá podľa chuti. Niekto podľa zloženia. Niekto podľa toho, čo mu dnes ladí k\u00a0outfitu.'],
    story: [['Pondelok si', 'nevyberieš.', 'Pitie', 'áno.'], ['Meškanie si', 'nevyberieš.', 'Príchuť', 'áno.'], ['Počasie si', 'nevyberieš.', 'Plechovku', 'áno.'], ['My sa', 'nepýtame.', 'Vyber', 'si.']],
    fin: ['Dáš si', 'aj ty?'], done: ['Dobrá', 'voľba.'],
    first: 'Kde kúpim NURA+?', where: 'Najprv v\u00a0e-shope. Ďalšie miesta budeme postupne pridávať na mapu.', whereOpen: 'V\u00a0e-shope. Ďalšie miesta postupne pridávame na mapu.', shop: 'Do e-shopu', map: 'Ukázať na mape', form: 'E-shop otvárame čoskoro. Nechaj nám e-mail a\u00a0pošleme ti odkaz.', mail: 'Tvoj e-mail', yes: 'Áno, chcem.',
    preview: 'Náhľad webu. E-mail sa zatiaľ nikam neukladá.', ok: 'Ozveme sa.', okPreview: 'Ozveme sa. (Náhľad: e-mail sa zatiaľ neuložil.)', bad: 'Tomuto e-mailu niečo chýba. Mrkneš naň?', fail: 'E-mail sa neuložil. Skús to, prosím, ešte raz.',
    acc: ['Zloženie a alergény', 'Výživové údaje', 'Doplníme, keď bude schválená etiketa.'], note: 'Údaje sú pracovné, do potvrdenia finálnych receptúr.', turn: 'Otočiť plechovku',
    aria: { open: 'Otvoriť detail plechovky', prev: 'Predchádzajúca príchuť', next: 'Ďalšia príchuť', shut: 'Zavrieť detail', pick: 'Vyber príchuť' },
    f: [
      { name: 'Broskyňa + vanilka', pick: 'Žltú.', take: 'Beriem žltú', line: 'Broskyňu asi čakáš. Vanilku možno nie.', desc: 'Perlivá limonáda s vlákninou. Broskyňu asi čakáš. Vanilku možno nie.', fact: '5 g vlákniny · 330 ml', wow: 'Počkať. Broskyňa s vanilkou?' },
      { name: 'Modrá malina + limetka', pick: 'Modrú.', take: 'Beriem modrú', line: 'Tréning nie je podmienkou.', desc: 'Proteínová voda s ovocnou chuťou. Tréning nie je podmienkou.', fact: '10 g proteínu · 330 ml', wow: 'Počkať. Toto je proteín?' },
      { name: 'Jahoda + citrón', pick: 'Ružovú.', take: 'Beriem ružovú', line: 'Jahoda by to zobrala nasladko. Citrón má iný názor.', desc: 'Voda s horčíkom a vitamínom B6. Jahoda by to zobrala nasladko. Citrón má iný názor.', fact: 'Horčík + B6 · 330 ml', wow: 'Počkať. Citrón si presadil svoje?' }],
    can: { claim: ['Smäd si nevyberá.', 'Ty áno.'], info: ['Zloženie, alergény, výživové údaje', 'a objem doplníme', 'zo schválenej etikety.'],
      zluta: { flavour: 'broskyňa a vanilka', scene: ['Otvorená jedna pokladňa', 'z ôsmich.'], no: ['Rad', 'si nevyberieš.'], yes: 'Pitie áno.', line: ['Broskyňu asi čakáš.', 'Vanilku možno nie.'] },
      modra: { flavour: 'modrá malina a limetka', scene: ['Jedna čiarka.', 'Keď stojíš na stoličke.'], no: ['Signál', 'si nevyberieš.'], yes: 'Príchuť áno.', line: ['Či máš dnes', 'tréning, sa nepýtame.'] },
      ruzova: { flavour: 'jahoda a citrón', scene: ['Hotel pri mori.', 'Okno do dvora.'], no: ['Výhľad', 'si nevyberieš.'], yes: 'Plechovku áno.', line: ['Jahoda by to zobrala nasladko.', 'Citrón má iný názor.'] } }
  },
  en: {
    nav: ['Flavours', 'About', 'Shop'],
    hero: ['Thirst isn’t', 'picky.', 'You', 'are.'],
    sub: 'Three cans, each one different: with fibre, with protein and with magnesium.',
    cold: ['Best served cold', 'No choice there, sorry.'], back: ['There’s a flip side', 'Front: what you’re drinking. Back: why.'],
    which: 'So, which one?', inside: 'What’s inside?',
    scene: ['Alarm at six. Still dark out.', 'Platform 2. The train was due an hour ago.', 'A week by the sea. Raining since Tuesday.', 'Some choose by taste. Some by what’s inside. Some by what goes with today’s outfit.'],
    story: [['Can’t pick', 'Mondays.', 'Can pick', 'a drink.'], ['Can’t pick', 'the delay.', 'Can pick', 'the flavour.'], ['Can’t pick', 'the weather.', 'Can pick', 'the can.'], ['We don’t', 'ask.', 'You', 'pick.']],
    fin: ['Want', 'one?'], done: ['Good', 'choice.'],
    first: 'Where can I buy NURA+?', where: 'Online first. We’ll keep adding more places to the map.', whereOpen: 'Online. We keep adding more places to the map.', shop: 'Go to the shop', map: 'Show on the map', form: 'Our online shop opens soon. Leave your e-mail and we’ll send you the link.', mail: 'Your e-mail', yes: 'Yes, please.',
    preview: 'Site preview. E-mails aren’t saved yet.', ok: 'We’ll be in touch.', okPreview: 'We’ll be in touch. (Preview: this e-mail wasn’t saved.)', bad: 'Something’s missing in that e-mail. Take another look?', fail: 'Your e-mail wasn’t saved. Please try again.',
    acc: ['Ingredients and allergens', 'Nutrition', 'Coming as soon as the label is approved.'], note: 'Working figures, until the final recipes are confirmed.', turn: 'Turn the can',
    aria: { open: 'Open can details', prev: 'Previous flavour', next: 'Next flavour', shut: 'Close details', pick: 'Pick a flavour' },
    f: [
      { name: 'Peach + vanilla', pick: 'Yellow.', take: 'I’ll take yellow', line: 'You saw the peach coming. Maybe not the vanilla.', desc: 'Sparkling soda with fibre. You saw the peach coming. Maybe not the vanilla.', fact: '5 g fibre · 330 ml', wow: 'Wait. Peach and vanilla?' },
      { name: 'Blue raspberry + lime', pick: 'Blue.', take: 'I’ll take blue', line: 'No workout required.', desc: 'Protein water that tastes of fruit. No workout required.', fact: '10 g protein · 330 ml', wow: 'Wait. This is protein?' },
      { name: 'Strawberry + lemon', pick: 'Pink.', take: 'I’ll take pink', line: 'Strawberry wants it sweet. Lemon disagrees.', desc: 'Water with magnesium and vitamin B6. Strawberry wants it sweet. Lemon disagrees.', fact: 'Magnesium + B6 · 330 ml', wow: 'Wait. The lemon won?' }],
    can: { claim: ['Thirst isn’t picky.', 'You are.'], info: ['Ingredients, allergens, nutrition', 'and volume to follow', 'from the approved label.'],
      zluta: { flavour: 'peach and vanilla', plus: 'Peach + vanilla', scene: ['One till open', 'out of eight.'], no: ['Can’t pick', 'the queue.'], yes: 'Can pick a drink.', line: ['You saw the peach coming.', 'Maybe not the vanilla.'] },
      modra: { flavour: 'blue raspberry and lime', plus: 'Blue raspberry + lime', scene: ['One bar of signal.', 'If you stand on a chair.'], no: ['Can’t pick', 'the reception.'], yes: 'Can pick the flavour.', line: ['Did you work out today?', 'None of our business.'] },
      ruzova: { flavour: 'strawberry and lemon', plus: 'Strawberry + lemon', scene: ['Seaside hotel.', 'Window onto the car park.'], no: ['Can’t pick', 'the view.'], yes: 'Can pick the can.', line: ['Strawberry wants it sweet.', 'Lemon disagrees.'] } }
  }
};
LANG.sk.can.zluta.plus = 'Broskyňa + vanilka'; LANG.sk.can.modra.plus = 'Modrá malina + limetka'; LANG.sk.can.ruzova.plus = 'Jahoda + citrón';
