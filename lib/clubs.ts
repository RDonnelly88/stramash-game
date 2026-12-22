/** Every club that has been in the Premiership since it began in 2013, in the order the player data numbers them. */
export const CLUBS = [
  "Aberdeen",
  "Celtic",
  "Dundee",
  "Dundee United",
  "Falkirk",
  "Hearts",
  "Hibs",
  "Kilmarnock",
  "Livingston",
  "Motherwell",
  "Partick Thistle",
  "Rangers",
  "Ross County",
  "St Johnstone",
  "St Mirren",
  "Hamilton",
  "Inverness",
];

/** Clubs that go by more than one name, and what else to find them by. */
const ALSO: Record<string, string> = {
  Hearts: "heart of midlothian",
  Hibs: "hibernian",
  Hamilton: "hamilton academical accies",
  Inverness: "inverness caledonian thistle caley ict",
};

/** Every club that's been in the Scottish leagues since 2013, to be named in Sequences. */
export const SCOTTISH = [
  ...CLUBS,
  "Airdrieonians",
  "Albion Rovers",
  "Alloa Athletic",
  "Annan Athletic",
  "Arbroath",
  "Ayr United",
  "Berwick Rangers",
  "Bonnyrigg Rose",
  "Brechin City",
  "Clyde",
  "Cove Rangers",
  "Cowdenbeath",
  "Dumbarton",
  "Dunfermline Athletic",
  "East Fife",
  "East Kilbride",
  "East Stirlingshire",
  "Edinburgh City",
  "Elgin City",
  "Forfar Athletic",
  "Greenock Morton",
  "Kelty Hearts",
  "Montrose",
  "Peterhead",
  "Queen of the South",
  "Queen's Park",
  "Raith Rovers",
  "Stenhousemuir",
  "Stirling Albion",
  "Stranraer",
  "The Spartans",
]
  .toSorted()
  .map((n) => ({ n, ...(ALSO[n] && { k: ALSO[n] }) }));
