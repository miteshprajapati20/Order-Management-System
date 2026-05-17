const cloudinary = require("cloudinary").v2;
const fs = require("fs");

exports.uploadImageToCloudinary = async (filePath, folder) => {
  try {
    const options = { folder };
    options.resource_type = "auto";
    if (!filePath) return null;
    //upload the file on cloudinary
    const response = await cloudinary.uploader.upload(filePath, options);
    // file has been uploaded successfull
    //console.log("file is uploaded on cloudinary ", response.url);
    fs.unlinkSync(filePath);
    return response;
  } catch (error) {
    fs.unlinkSync(filePath); // remove the locally saved temporary file as the upload operation got failed
    return null;
  }
};
