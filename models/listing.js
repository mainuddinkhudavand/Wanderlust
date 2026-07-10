const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  image: {
    url:String,
    filename:String,
  },
  price: Number,
  location: String,
  country: String,
  reviews: [
    {
      type:Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  owner: {
    type: Schema.Types.ObjectId,
    ref:"User",
  },
 geometry: {
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    },
  },
  category: {
    type: String,
    enum: ["Trending", "Rooms", "Iconic Cities", "Mountains", "Castles", "Amazing Pools", "Camping", "Farms", "Arctic", "Domes", "Boats"],
    default: "Trending"
  }
});

listingSchema.pre("save", function(next) {
  if (!this.category) {
    const text = ((this.title || "") + " " + (this.description || "")).toLowerCase();
    if (text.includes("beach") || text.includes("pool") || text.includes("lake") || text.includes("ocean") || text.includes("sea")) {
      this.category = "Amazing Pools";
    } else if (text.includes("mountain") || text.includes("cabin") || text.includes("hill") || text.includes("valley")) {
      this.category = "Mountains";
    } else if (text.includes("loft") || text.includes("city") || text.includes("town") || text.includes("apartment") || text.includes("urban")) {
      this.category = "Iconic Cities";
    } else if (text.includes("castle") || text.includes("historic") || text.includes("palace") || text.includes("villa") || text.includes("fort")) {
      this.category = "Castles";
    } else if (text.includes("camp") || text.includes("tent") || text.includes("glamping") || text.includes("rv")) {
      this.category = "Camping";
    } else if (text.includes("farm") || text.includes("nature") || text.includes("wood") || text.includes("ranch") || text.includes("countryside")) {
      this.category = "Farms";
    } else if (text.includes("snow") || text.includes("arctic") || text.includes("cold") || text.includes("winter") || text.includes("glacier")) {
      this.category = "Arctic";
    } else if (text.includes("dome") || text.includes("igloo") || text.includes("yurt")) {
      this.category = "Domes";
    } else if (text.includes("boat") || text.includes("ship") || text.includes("yacht") || text.includes("houseboat") || text.includes("canal")) {
      this.category = "Boats";
    } else if (text.includes("room") || text.includes("bed") || text.includes("studio") || text.includes("suite")) {
      this.category = "Rooms";
    } else {
      this.category = "Trending";
    }
  }
  next();
});

listingSchema.post("findOneAndDelete", async (listing) => {
  if(listing) {
    await Review.deleteMany({ _id: {$in: listing.reviews}});
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
