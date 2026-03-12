1.1.1)sélectionner/crée la base : use fraudshield_banking

1.1.2)La commande pour importer un fichier CSV est : mongoimport
Les parametres essentiels a utiliser sont : 
db        : nom de la base de données cible
collection: nom de la collection cible
type csv  : format du fichier source
headerline: indique que la 1ère ligne contient les noms de champs
file      : chemin vers le fichier CSV

1.1.3)Nombre de documents importés :
db.transactions.countDocuments()

Vérifier la structure d'un document :
db.transactions.findOne()

mongoimport traite par défaut toutes les colonnes CSV comme des strings.
Pour que des colonnes soient reconnues comme nombres, il faut utiliser --columnsHaveTypes avec mongoimport

1.2.1)Afficher les 5 premières transactions :
db.transactions.find().limit(5)

1.2.2)utiliser updateMany

2.1.1) db.transactions.countDocuments({ Fraud_Label: "Fraud" })
J'ai 2423 fraude
2423/50000*100=4.85
j'ai 4.85% de fraude 

2.1.2)le montant est de 9 millions, elle n'est pas frauduleuse
{
  _id: ObjectId('69aed4770a7777b513daa4e3'),
  Transaction_ID: 902451,
  Customer_ID: 77250,
  'Transaction_Amount (in Million)': 9,
  Transaction_Time: '19:23',
  Transaction_Date: 2025-01-17T00:00:00.000Z,
  Transaction_Type: 'ATM',
  Merchant_ID: 27515,
  Merchant_Category: 'ATM',
  Transaction_Location: 'Singapore',
  Customer_Home_Location: 'Lahore',
  Distance_From_Home: 215,
  Device_ID: 480487,
  IP_Address: '140.98.205.212',
  Card_Type: 'Credit',
  'Account_Balance (in Million)': 4,
  Daily_Transaction_Count: 4,
  Weekly_Transaction_Count: 9,
  'Avg_Transaction_Amount (in Million)': 5,
  'Max_Transaction_Last_24h (in Million)': 8,
  Is_International_Transaction: true,
  Is_New_Merchant: true,
  Failed_Transaction_Count: 1,
  Unusual_Time_Transaction: false,
  Previous_Fraud_Count: 1,
  Fraud_Label: 'Normal'
}

2.1.3)db.transactions.aggregate([
  { $group: { _id: "$Customer_ID", nb_transactions: { $sum: 1 } } },
  { $sort: { nb_transactions: -1 } },
  { $limit: 10 },
  { $project: { Customer_ID: "$_id", nb_transactions: 1, _id: 0 } }
])

2.2.1)
db.transactions.aggregate([
  {
    $match: {
      'Transaction_Amount (in Million)': { $gt: 5 },
      Is_International_Transaction: true,
      Card_Type: "Credit",
      Previous_Fraud_Count: { $gt: 0 }
    }
  },
  {
    $group: {
      _id: null,
      total:   { $sum: 1 },
      fraudes: { $sum: { $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0] } }
    }
  },
  {
    $project: {
      _id: 0, total: 1, fraudes: 1,
      taux_pct: {
        $round: [{ $multiply: [{ $divide: ["$fraudes", "$total"] }, 100] }, 2]
      }
    }
  }
])

{
  total: 2667,
  fraudes: 173,
  taux_pct: 6.49
}

2.2.2)j'ai 1231 fraudes

2.2.3)db.transactions.find(
  { Merchant_Category: { $in: ["Electronics", "Jewelry", "Luxury Goods"] } },
  { Transaction_ID: 1, Transaction_Amount: 1, Merchant_Category: 1, Fraud_Label: 1, _id: 0 }
)

2.3.1)db.transactions.updateMany(
  {
    Customer_ID: "CUST0012345",
    Transaction_Date: {
      $gte: ISODate("2024-01-15T00:00:00Z"),
      $lte: ISODate("2024-01-15T23:59:59Z")
    },
    Fraud_Label: "Fraud"
  },
  { $set: { Fraud_Label: "Legitimate" } }
)

2.3.2)