
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  CLOUDINARY_CLOUD_NAME: "sjgzamvs",
  CLOUDINARY_API_KEY: "994674878465938",
  CLOUDINARY_API_SECRET: "AlLgMogNoaTi59m2XhmeLaQ_xGw",
  secure: true,
});

module.exports = cloudinary;
