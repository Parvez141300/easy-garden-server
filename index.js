require('dotenv').config();
const express = require('express');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const cors = require('cors');
const port = process.env.PORT || 3000;

// middleware
app.use(cors());
app.use(express.json());




app.get('/', (req, res) => {
    res.send('server is running')
})



const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.shcxnwl.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        const tipInfoCollection = client.db("gardenDB").collection("tip_info");
        const featuredGardenersCollection = client.db("gardenDB").collection("featured_gardeners");

        app.get('/featured-gardeners', async (req, res) => {
            const query = { status: "active" }
            const result = await featuredGardenersCollection.find(query).limit(6).toArray();
            res.send(result)
        })
        app.get('/explore-gardeners', async (req, res) => {
            const result = await featuredGardenersCollection.find().toArray();
            res.send(result)
        })

        app.get('/tip-info-public', async (req, res) => {
            const query = { availability: "Public" };
            const result = await tipInfoCollection.find(query).toArray();
            res.send(result)
        })

        app.get('/tip-info-publics', async (req, res) => {
            const selectedLevel = req.query.category;
            console.log(selectedLevel);
            const availability = { availability: "Public" }
            const data = await tipInfoCollection.find(availability).toArray();
            console.log(data);
            const levelOrder = {
                Easy: 1,
                Medium: 2,
                Hard: 3
            };

            const sorted = data.sort((a, b) => {

                const aIsMatch = a.difficulty === selectedLevel ? 0 : 1;
                const bIsMatch = b.difficulty === selectedLevel ? 0 : 1;


                if (aIsMatch === bIsMatch) {
                    return levelOrder[a.difficulty] - levelOrder[b.difficulty];
                }

                return aIsMatch - bIsMatch;
            });

            res.send(sorted);
        });

        app.get('/tip-info-public-and-private', async (req, res) => {
            const result = await tipInfoCollection.find().toArray();
            res.send(result)
        })

        app.get('/tip-info-public/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await tipInfoCollection.findOne(query);
            res.send(result)
        })

        app.put('/tip-info-public/:id', async (req, res) => {
            const id = req.params.id;
            const tipInfo = req.body;
            console.log(tipInfo);
            const query = { _id: new ObjectId(id) };
            const updateData = {
                $set: tipInfo
            }
            const result = await tipInfoCollection.updateOne(query, updateData, { upsert: true });
            res.send(result);
        })

        app.get('/tip-info', async (req, res) => {
            const result = await tipInfoCollection.find().limit(6).toArray();
            res.send(result)
        })

        app.post('/tip-info', async (req, res) => {
            const tipInfo = req.body;
            const result = await tipInfoCollection.insertOne(tipInfo);
            res.send(result)
        })

        app.put('/tip-info-public-and-private/:id', async (req, res) => {
            const id = req.params.id;
            const tip = req.body;
            const filter = { _id: new ObjectId(id) };
            const updateDoc = {
                $set: tip
            };
            const result = await tipInfoCollection.updateOne(filter, updateDoc);
            res.send(result);
        })

        app.delete('/tip-info-public-and-private/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await tipInfoCollection.deleteOne(query);
            res.send(result);
        })



        // Connect the client to the server	(optional starting in v4.7)
        // await client.connect();
        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        
        // await client.close();
    }
}
run().catch(console.dir);




app.listen(port, () => {
    console.log(`Server is running on this ${port}`);
})
