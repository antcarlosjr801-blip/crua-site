function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return next();
  }
  return res.status(401).json({ error: "Não autenticado. Faça login no painel." });
}

module.exports = { requireAdmin };
