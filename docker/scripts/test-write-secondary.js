// test-write-secondary.js — tente une écriture DIRECTE sur un secondaire.
//   docker exec mongo2 mongosh --quiet --file /scripts/test-write-secondary.js
// (adapter le nom du conteneur : choisir un SECONDARY)
const h = db.hello();
print("Nœud :", h.me, "| primary ? ", h.isWritablePrimary, "| secondary ? ", h.secondary);
try {
  const r = db.getSiblingDB("ecommerce").orders.insertOne({
    orderId: "ORD-TEST-SECONDARY", customerId: "CUS999", product: "Test", price: 1, status: "test"
  });
  print("ATTENTION : l'écriture a été ACCEPTÉE (ce nœud est probablement le primary).");
  printjson(r);
} catch (e) {
  print("Écriture REFUSÉE");
  print("name     :", e.name);
  print("codeName :", e.codeName);
  print("code     :", e.code);
  print("message  :", e.message);
}
