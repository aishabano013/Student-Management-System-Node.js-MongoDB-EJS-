import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';

const app = express();

app.use(express.urlencoded({ extended: true }));

// MongoDB setup
const url = "mongodb://localhost:27017";
const dbName = "school";

const client = new MongoClient(url);

// EJS setup
app.set("view engine", "ejs");

client.connect().then((connection) => {

    console.log("MongoDB Connected Successfully");

    const db = connection.db(dbName);
    const collection = db.collection("student");

    // =========================
    // UI + SEARCH (FIXED)
    // =========================
    app.get("/ui", async (req, res) => {

        const search = req.query.search || "";

        let query = {};

        if (search.trim() !== "") {
            query = {
                name: { $regex: search, $options: "i" }
            };
        }

        const results = await collection.find(query).toArray();

        // IMPORTANT: always send search (prevents EJS crash)
        res.render("students", {
            results: results,
            search: search
        });
    });

    // =========================
    // ADD PAGE
    // =========================
    app.get("/add", (req, res) => {
        res.render("add");
    });

    // ADD STUDENT (CREATE)
    app.post("/add", async (req, res) => {

        await collection.insertOne(req.body);

        res.redirect("/ui");
    });

    // =========================
    // DELETE STUDENT
    // =========================
    app.get("/delete/:id", async (req, res) => {

        const id = req.params.id;

        await collection.deleteOne({
            _id: new ObjectId(id)
        });

        res.redirect("/ui");
    });

    // =========================
    // EDIT PAGE
    // =========================
    app.get("/edit/:id", async (req, res) => {

        const id = req.params.id;

        const student = await collection.findOne({
            _id: new ObjectId(id)
        });

        res.render("edit", { student });
    });

    // UPDATE STUDENT
    app.post("/update/:id", async (req, res) => {

        const id = req.params.id;

        await collection.updateOne(
            { _id: new ObjectId(id) },
            { $set: req.body }
        );

        res.redirect("/ui");
    });

}).catch((err) => {
    console.log("MongoDB Error:", err);
});

// START SERVER
app.listen(5700, () => {
    console.log("Server running at http://localhost:5700/ui");
});