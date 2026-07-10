const Listing = require("../models/listing");

async function geocodeNominatim(locationQuery) {
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationQuery)}&format=json&limit=1`, {
      headers: {
        'User-Agent': 'WanderlustApp/1.0'
      }
    });
    const data = await response.json();
    if (data && data.length > 0) {
      return {
        type: "Point",
        coordinates: [parseFloat(data[0].lon), parseFloat(data[0].lat)]
      };
    }
  } catch (err) {
    console.error("Geocoding failed, using fallback:", err);
  }
  return {
    type: "Point",
    coordinates: [77.2090, 28.6139] // Fallback New Delhi
  };
}


module.exports.index = async (req, res) => {
  const { search, category } = req.query;
  let filter = {};
  if (search && search.trim() !== "") {
    const regex = new RegExp(search.trim(), "i");
    filter = {
      $or: [
        { title: regex },
        { location: regex },
        { country: regex }
      ]
    };
  }
  if (category && category.trim() !== "") {
    filter.category = category.trim();
  }
  const allListings = await Listing.find(filter);
  res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
  .populate({
    path: "reviews",
    populate: {
      path: "author",
     },
    })
  .populate("owner");
  if(!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  console.log(listing);
  res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res, next) => {
  const geometry = await geocodeNominatim(req.body.listing.location);

  let url = req.file.path;
  let filename = req.file.filename;
  if (!process.env.CLOUD_NAME) {
    url = `/uploads/${req.file.filename}`;
  }
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };

  newListing.geometry = geometry;

  let savedListing = await newListing.save(); 
  console.log(savedListing);
  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if(!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }

  let originalImageUrl = listing.image ? listing.image.url : "";
  if (originalImageUrl && originalImageUrl.includes("/upload")) {
    originalImageUrl = originalImageUrl.replace("/upload","/upload/w_250");
  }
  res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  
  if (typeof req.file !== "undefined"){
    let url = req.file.path;
    let filename = req.file.filename;
    if (!process.env.CLOUD_NAME) {
      url = `/uploads/${req.file.filename}`;
    }
    listing.image = { url, filename };
    await listing.save();
  }
  req.flash("success", "Listing Updated");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};