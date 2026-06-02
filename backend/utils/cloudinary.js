const cloudinary = require("cloudinary").v2;
const { Readable } = require("stream");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

exports.uploadToCloudinary = (buffer, folder = "profile_photos") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        transformation: [
          { width: 400, height: 400, crop: "fill", gravity: "face" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (err, result) => {
        if (err) return reject(err);
        resolve(result.secure_url);
      },
    );

    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
};

exports.deleteFromCloudinary = async (imageUrl) => {
  if (!imageUrl) return;
  const parts = imageUrl.split("/");
  const filenameWithExt = parts[parts.length - 1];
  const folder = parts[parts.length - 2];
  const publicId = `${folder}/${filenameWithExt.split(".")[0]}`;
  await cloudinary.uploader.destroy(publicId);
};
