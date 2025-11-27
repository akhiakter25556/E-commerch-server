const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection URI
const uri = `mongodb+srv://${process.env.PRODUCT_USER}:${process.env.PRODUCT_PASS}@nextdb.64ytkim.mongodb.net/${process.env.DB_NAME}?retryWrites=true&w=majority&appName=nextDB`;

// Mongo Client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});


async function run() {
  try {
    // Connect to MongoDB
    await client.connect();
    console.log("✅ MongoDB Connected Successfully!");

    const db = client.db(process.env.DB_NAME);
    const productCollection = db.collection("products");
    const orderCollection = db.collection("orders");
    const eventCollection = db.collection("events");

    // -------------------------------
    // ROOT
    app.get("/", (req, res) => {
      res.send("🚀 Backend Server Running");
    });

    // -------------------------------
    // PRODUCTS ROUTES
    // Get all products
    app.get("/products", async (req, res) => {
      const products = await productCollection.find().toArray();
      res.json(products);
    });

    // Get single product
    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      const product = await productCollection.findOne({ _id: new ObjectId(id) });
      res.json(product);
    });

    // Add product
    app.post("/products", async (req, res) => {
      const newProduct = req.body;
      const result = await productCollection.insertOne(newProduct);
      res.status(201).json(result);
    });

    // Update product
    app.put("/products/:id", async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;
      const result = await productCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedData }
      );
      res.json(result);
    });

    // Delete product
    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      const result = await productCollection.deleteOne({ _id: new ObjectId(id) });
      res.json(result);
    });

    // -------------------------------
    // ORDERS ROUTES
    // Create order
    app.post("/orders", async (req, res) => {
      const orderData = req.body;
      const result = await orderCollection.insertOne(orderData);
      res.status(201).json(result);
    });

    // Get all orders
    app.get("/orders", async (req, res) => {
      const orders = await orderCollection.find().toArray();
      res.json(orders);
    });

    // -------------------------------
    // EVENTS ROUTES
    // Create event
    app.post("/events", async (req, res) => {
      try {
        const event = req.body;
        const result = await eventCollection.insertOne(event);
        res.status(201).json(result);
      } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to create event" });
      }
    });

    // Get all events
    app.get("/events", async (req, res) => {
      const events = await eventCollection.find().toArray();
      res.json(events);
    });

  } catch (err) {
    console.error("❌ MongoDB Connection Error:", err);
  }
}

run().catch(console.dir);

app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
