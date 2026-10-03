// insert-data.js — insère des commandes e-commerce.
// À exécuter avec une connexion "replicaSet" (elle se connecte toute seule au PRIMARY) :
//   docker exec mongo1 mongosh "mongodb://mongo1:27017,mongo2:27017,mongo3:27017/?replicaSet=rs0" --quiet --file /scripts/insert-data.js
const shop = db.getSiblingDB("ecommerce");
const h = db.hello();
print("Connecté à :", h.me, "| primary courant :", h.primary);

const orders = [
  { orderId: "ORD001", customerId: "CUS001", productId: "PRD101", product: "Laptop", quantity: 1, price: 8500, currency: "MAD", status: "paid", createdAt: ISODate("2026-09-01T09:12:00Z") },
  { orderId: "ORD002", customerId: "CUS002", productId: "PRD205", product: "Smartphone", quantity: 1, price: 4200, currency: "MAD", status: "paid", createdAt: ISODate("2026-09-01T11:40:00Z") },
  { orderId: "ORD003", customerId: "CUS001", productId: "PRD310", product: "Souris sans fil", quantity: 2, price: 180, currency: "MAD", status: "shipped", createdAt: ISODate("2026-09-02T14:05:00Z") },
  { orderId: "ORD004", customerId: "CUS003", productId: "PRD102", product: "Écran 27 pouces", quantity: 1, price: 2300, currency: "MAD", status: "pending", createdAt: ISODate("2026-09-03T08:30:00Z") },
  { orderId: "ORD005", customerId: "CUS004", productId: "PRD410", product: "Casque Bluetooth", quantity: 1, price: 650, currency: "MAD", status: "paid", createdAt: ISODate("2026-09-03T16:22:00Z") },
  { orderId: "ORD006", customerId: "CUS002", productId: "PRD311", product: "Clavier mécanique", quantity: 1, price: 720, currency: "MAD", status: "delivered", createdAt: ISODate("2026-09-04T10:15:00Z") },
  { orderId: "ORD007", customerId: "CUS005", productId: "PRD205", product: "Smartphone", quantity: 2, price: 8400, currency: "MAD", status: "paid", createdAt: ISODate("2026-09-05T13:48:00Z") },
  { orderId: "ORD008", customerId: "CUS003", productId: "PRD520", product: "Disque SSD 1 To", quantity: 1, price: 950, currency: "MAD", status: "cancelled", createdAt: ISODate("2026-09-06T09:00:00Z") },
  { orderId: "ORD009", customerId: "CUS006", productId: "PRD101", product: "Laptop", quantity: 1, price: 8500, currency: "MAD", status: "pending", createdAt: ISODate("2026-09-07T17:33:00Z") },
  { orderId: "ORD010", customerId: "CUS004", productId: "PRD612", product: "Webcam HD", quantity: 1, price: 380, currency: "MAD", status: "shipped", createdAt: ISODate("2026-09-08T12:10:00Z") },
  { orderId: "ORD011", customerId: "CUS001", productId: "PRD410", product: "Casque Bluetooth", quantity: 1, price: 650, currency: "MAD", status: "delivered", createdAt: ISODate("2026-09-09T15:55:00Z") },
  { orderId: "ORD012", customerId: "CUS005", productId: "PRD701", product: "Tablette", quantity: 1, price: 3100, currency: "MAD", status: "paid", createdAt: ISODate("2026-09-10T10:20:00Z") }
];

shop.orders.deleteMany({});   // permet de relancer le script proprement
const res = shop.orders.insertMany(orders, { writeConcern: { w: "majority" } });
print("Documents insérés :", Object.keys(res.insertedIds).length);
shop.orders.createIndex({ customerId: 1 });
print("Total dans ecommerce.orders :", shop.orders.countDocuments());
