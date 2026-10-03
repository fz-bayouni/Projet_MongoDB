// watch-election.js — observe le Replica Set toutes les 250 ms et horodate chaque changement d'état.
// À lancer sur un membre QUI RESTE EN VIE, AVANT d'arrêter le primary :
//   docker exec mongo2 mongosh --quiet --file /scripts/watch-election.js
// Pendant que ce script tourne, arrêter le primary dans un autre terminal.
// Les horaires sont en UTC (comparer avec l'heure d'arrêt prise en UTC).
const MAX_SECONDS = 120;
const now = () => new Date().toISOString();
let lastSig = "", tLost = null, tElected = null, hadPrimary = false;

for (let i = 0; i < MAX_SECONDS * 4; i++) {
  let members;
  try { members = rs.status().members; } catch (e) { print(now(), "rs.status() indisponible :", e.message); sleep(250); continue; }

  const sig = members.map(m => m.name + "=" + m.stateStr + "(h" + m.health + ")").join(" | ");
  if (sig !== lastSig) { print(now(), " ", sig); lastSig = sig; }

  const healthyPrimary = members.find(m => m.stateStr === "PRIMARY" && m.health === 1);
  if (healthyPrimary) {
    if (hadPrimary && tLost && !tElected) {
      tElected = new Date();
      print("\n>>> NOUVEAU PRIMARY :", healthyPrimary.name, "détecté à", tElected.toISOString());
      break;
    }
    hadPrimary = true;
  } else if (hadPrimary && !tLost) {
    tLost = new Date();
    print("\n>>> PRIMARY perdu (vu par ce script) à", tLost.toISOString(), "\n");
  }
  sleep(250);
}

if (tLost && tElected) print("Durée entre 'primary perdu' et 'nouveau primary' (vue du script) :", (tElected - tLost) / 1000, "s");
else print("Fin d'observation sans cycle complet perdu→élu : consulter les lignes ci-dessus et les logs.");
