const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const MONGO_URL = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  await Listing.deleteMany({});
  initData.data = initData.data.map((obj) => ({
    ...obj, 
    owner: '68cacff2c4eeeef1aa4585cf',
    geometry: {
      type: "Point",
      coordinates: [77.2090, 28.6139] // Default New Delhi coordinates [lng, lat]
    }
  }));
  await Listing.create(initData.data);
  console.log("data was initialized");
  await mongoose.disconnect();
  process.exit(0);
};

initDB();
