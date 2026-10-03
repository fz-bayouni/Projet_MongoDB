// check-status.js — affiche primary, secondaries, état des membres et configuration.
// Utilisable sur n'importe quel membre vivant :
//   docker exec mongo2 mongosh --quiet --file /scripts/check-status.js
const st = rs.status();
print("=== Replica Set :", st.set, "| heure (UTC) :", new Date().toISOString(), "===");
print("Nœud interrogé :", db.hello().me);

print("\n--- État des membres ---");
console.table(st.members.map(m => ({
  nom: m.name,
  etat: m.stateStr,
  sante: m.health,
  uptime_s: m.uptime,
  optime: m.optimeDate ? m.optimeDate.toISOString() : "-",
  syncSource: m.syncSourceHost || "-"
})));

const prim = st.members.filter(m => m.stateStr === "PRIMARY").map(m => m.name);
const sec  = st.members.filter(m => m.stateStr === "SECONDARY").map(m => m.name);
print("PRIMARY    :", prim.length ? prim.join(", ") : "(aucun)");
print("SECONDARY  :", sec.length ? sec.join(", ") : "(aucun)");

print("\n--- Configuration ---");
const cfg = rs.conf();
print("_id :", cfg._id, "| version :", cfg.version,
      "| electionTimeoutMillis :", cfg.settings.electionTimeoutMillis,
      "| heartbeatIntervalMillis :", cfg.settings.heartbeatIntervalMillis);
console.table(cfg.members.map(m => ({ _id: m._id, host: m.host, priority: m.priority, votes: m.votes, arbiter: m.arbiterOnly })));

// Informations d'élection (renseignées surtout sur le primary actuel)
const em = st.electionCandidateMetrics;
if (em) {
  print("\n--- Dernière élection (vue par ce nœud) ---");
  print("lastElectionReason :", em.lastElectionReason);
  print("lastElectionDate   :", em.lastElectionDate ? em.lastElectionDate.toISOString() : "-");
}
