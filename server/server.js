require("dotenv").config();
const express = require("express");
const session = require("express-session");
const path = require("path");

const productsRouter = require("./routes/products");
const authRouter = require("./routes/auth");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) {
  console.warn(
    "[AVISO] ADMIN_PASSWORD ou SESSION_SECRET não definidos. " +
    "Copie server/.env.example para server/.env e configure antes de usar em produção."
  );
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret-troque-isso",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 8, // 8 horas
      // secure: true, // habilite quando estiver servindo via HTTPS
    },
  })
);

// API
app.use("/api/products", productsRouter);
app.use("/api", authRouter);

// Site estático (inclui /admin.html)
const publicDir = path.join(__dirname, "..", "public");
app.use(express.static(publicDir));

// Fallback simples para páginas conhecidas
app.get("/", (req, res) => res.sendFile(path.join(publicDir, "index.html")));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Erro interno no servidor." });
});

app.listen(PORT, () => {
  console.log(`CRUA site rodando em http://localhost:${PORT}`);
});
