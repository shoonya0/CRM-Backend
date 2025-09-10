const bcrypt = require("bcryptjs");

// Utility script to hash passwords
async function hashPassword(password) {
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log(`Password: ${password}`);
    console.log(`Hashed: ${hashedPassword}`);
    return hashedPassword;
  } catch (error) {
    console.error("Error hashing password:", error);
  }
}

// If run directly from command line
if (require.main === module) {
  const password = process.argv[2] || "password123";
  hashPassword(password);
}

module.exports = hashPassword;
