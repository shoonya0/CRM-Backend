const fs = require("fs");
const path = require("path");

const dbPath = path.join(__dirname, "..", "db.json");

// Read the database
const readDB = () => {
  try {
    const data = fs.readFileSync(dbPath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database:", error);
    return { users: [], leads: [], activities: [] };
  }
};

// Write to the database
const writeDB = (data) => {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error("Error writing to database:", error);
    return false;
  }
};

// Get all items from a collection
const getAll = (collection) => {
  const db = readDB();
  return db[collection] || [];
};

// Get item by ID from a collection
const getById = (collection, id) => {
  const db = readDB();
  const items = db[collection] || [];
  return items.find((item) => item.id === id);
};

// Create a new item in a collection
const create = (collection, item) => {
  const db = readDB();
  if (!db[collection]) {
    db[collection] = [];
  }
  db[collection].push(item);
  writeDB(db);
  return item;
};

// Update an item in a collection
const update = (collection, id, updates) => {
  const db = readDB();
  const items = db[collection] || [];
  const index = items.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  db[collection][index] = { ...db[collection][index], ...updates };
  writeDB(db);
  return db[collection][index];
};

// Delete an item from a collection
const remove = (collection, id) => {
  const db = readDB();
  const items = db[collection] || [];
  const index = items.findIndex((item) => item.id === id);

  if (index === -1) {
    return false;
  }

  db[collection].splice(index, 1);
  writeDB(db);
  return true;
};

// Find items by a specific field
const findBy = (collection, field, value) => {
  const db = readDB();
  const items = db[collection] || [];
  return items.filter((item) => item[field] === value);
};

// Find one item by a specific field
const findOneBy = (collection, field, value) => {
  const db = readDB();
  const items = db[collection] || [];
  return items.find((item) => item[field] === value);
};

module.exports = {
  readDB,
  writeDB,
  getAll,
  getById,
  create,
  update,
  remove,
  findBy,
  findOneBy,
};
