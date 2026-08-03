// Servidor estático simples para hospedar o build web do Expo no Railway.
// Serve os arquivos gerados em /dist e faz fallback para index.html
// em qualquer rota que não seja um arquivo real (necessário para SPA/roteamento do app).
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;
const DIST_DIR = path.join(__dirname, "dist");

app.use(
  express.static(DIST_DIR, {
    // Os bundles JS do Expo já têm hash no nome do arquivo, então podem
    // ser cacheados por bastante tempo sem risco de servir versão antiga.
    maxAge: "1y",
    setHeaders: (res, filePath) => {
      if (filePath.endsWith("index.html")) {
        res.setHeader("Cache-Control", "no-cache");
      }
    },
  })
);

// Qualquer rota que não bateu em um arquivo estático cai no index.html
// (o roteamento de telas é feito no lado do cliente, pelo React Navigation).
// Usamos um middleware (não app.get("*", ...)) porque o Express 5 exige
// nomear parâmetros de wildcard em rotas ("*" sozinho dá erro de parsing).
app.use((req, res) => {
  res.sendFile(path.join(DIST_DIR, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Servindo build web em http://localhost:${PORT}`);
});
