// check-replication.js — à lancer sur un SECONDARY : prouve que les données y sont.
//   docker exec mongo2 mongosh --quiet --file /scripts/check-replication.js
const h = db.hello();
print("Nœud :", h.me, "| primary ? ", h.isWritablePrimary, "| secondary ? ", h.secondary);
db.getMongo().setReadPref("secondaryPreferred");   // autorise la lecture sur un secondaire

const orders = db.getSiblingDB("ecommerce").orders;
print("Nombre de commandes visibles ici :", orders.countDocuments());
orders.find({}, { _id: 0, orderId: 1, customerId: 1, product: 1, price: 1, status: 1 })
      .sort({ orderId: 1 })
      .forEach(d => printjson(d));
