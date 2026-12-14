
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log(
      `MongoDB Connected: ${connection.connection.host}`
    );
    
  } catch (error) {
    console.error("MongoDB Error Name:", error.name);
    console.error("MongoDB Error Code:", error.code);
    console.error("MongoDB Error Message:", error.message);
    console.error("Detailed Reason:");
    console.dir(error.reason, { depth: 5 });

    throw error;
  }
};

module.exports = connectDB;
