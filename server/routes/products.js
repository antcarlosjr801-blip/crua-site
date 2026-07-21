const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { readAll, writeAll, nextId } = require("../data/store");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// ---------- Upload de imagem ----------
const uploadDir = path.join(__dirname, "..", "..", "public", "img", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    cb(ok ? null : new Error("Formato de imagem inválido (use JPG, PNG ou WebP)"), ok);
  },
});

// ---------- Rotas públicas ----------
router.get("/", (req, res) => {
  res.json(readAll());
});

// ---------- Rotas protegidas (admin) ----------
router.post("/", requireAdmin, upload.single("image"), (req, res) => {
  const products = readAll();
  const { name, description, price, sizes } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: "Nome e preço são obrigatórios." });
  }

  const product = {
    id: nextId(products),
    name,
    description: description || "",
    price: Number(price),
    sizes: sizes ? String(sizes).split(",").map((s) => s.trim()).filter(Boolean) : [],
    image: req.file ? `/img/uploads/${req.file.filename}` : null,
  };

  products.push(product);
  writeAll(products);
  res.status(201).json(product);
});

router.put("/:id", requireAdmin, upload.single("image"), (req, res) => {
  const products = readAll();
  const idx = products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Produto não encontrado." });

  const { name, description, price, sizes } = req.body;
  const current = products[idx];

  const updated = {
    ...current,
    name: name ?? current.name,
    description: description ?? current.description,
    price: price !== undefined ? Number(price) : current.price,
    sizes: sizes !== undefined
      ? String(sizes).split(",").map((s) => s.trim()).filter(Boolean)
      : current.sizes,
    image: req.file ? `/img/uploads/${req.file.filename}` : current.image,
  };

  products[idx] = updated;
  writeAll(products);
  res.json(updated);
});

router.delete("/:id", requireAdmin, (req, res) => {
  const products = readAll();
  const idx = products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Produto não encontrado." });

  const [removed] = products.splice(idx, 1);
  writeAll(products);
  res.json({ removed: true, id: removed.id });
});

module.exports = router;
