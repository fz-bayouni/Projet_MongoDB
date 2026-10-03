// init-replica-set.js — initialise le Replica Set "rs0" (3 membres).
// À lancer UNE SEULE FOIS, sur mongo1 :
//   docker exec mongo1 mongosh --quiet --file /scripts/init-replica-set.js
const config = {
  _id: "rs0",
  members: [
    { _id: 0, host: "mongo1:27017", priority: 1 },
    { _id: 1, host: "mongo2:27017", priority: 1 },
    { _id: 2, host: "mongo3:27017", priority: 1 }
  ]
};

let already = true;
try { rs.status(); } catch (e) { already = false; }

if (already) {
  print("Le Replica Set est déjà initialisé — rien à faire.");
} else {
  printjson(rs.initiate(config));
}

// Attente de l'élection du premier primary (30 s max)
let primary = null;
for (let i = 0; i < 30 && !primary; i++) {
  try {
    const p = rs.status().members.find(m => m.stateStr === "PRIMARY");
    if (p) primary = p.name;
  } catch (e) {}
  if (!primary) sleep(1000);
}
print(primary ? "PRIMARY élu : " + primary : "Aucun primary après 30 s — relancer check-status.js");
