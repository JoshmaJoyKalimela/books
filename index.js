const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware to parse JSON
app.use(express.json());

// Path to local JSON file
const filePath = path.join(__dirname, "books.json");

// Helper: Read books from file
function readBooks() {
  try {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading books file:", err);
    return [];
  }
}

// Helper: Write books to file
function writeBooks(books) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(books, null, 2));
  } catch (err) {
    console.error("Error writing books file:", err);
  }
}

// ✅ GET /books → return all books
app.get("/books", (req, res) => {
  const books = readBooks();
  res.json(books);
});

// ✅ BONUS: GET /books/available → only available books
app.get("/books/available", (req, res) => {
  const books = readBooks();
  const availableBooks = books.filter((b) => b.available);
  res.json(availableBooks);
});

// ✅ POST /books → add new book with auto-increment id
app.post("/books", (req, res) => {
  const { title, author, available } = req.body;
  if (!title || !author || typeof available !== "boolean") {
    return res.status(400).json({ error: "Invalid book data" });
  }

  const books = readBooks();
  const newId = books.length > 0 ? books[books.length - 1].id + 1 : 1;
  const newBook = { id: newId, title, author, available };

  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});

// ✅ PUT /books/:id → update book by id
app.put("/books/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { title, author, available } = req.body;

  const books = readBooks();
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  if (title !== undefined) books[index].title = title;
  if (author !== undefined) books[index].author = author;
  if (available !== undefined) books[index].available = available;

  writeBooks(books);
  res.json(books[index]);
});

// ✅ DELETE /books/:id → delete a book by id
app.delete("/books/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const books = readBooks();

  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Book not found" });
  }

  const deletedBook = books.splice(index, 1);
  writeBooks(books);

  res.json({ message: "Book deleted successfully", deletedBook });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
