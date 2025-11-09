import fs from "fs";
import csv from "fast-csv";

// Lê planilha CSV e retorna lista de nomes
export async function lerCSV(caminho) {
  const nomes = [];
  return new Promise((resolve, reject) => {
    fs.createReadStream(caminho)
      .pipe(csv.parse({ headers: true }))
      .on("data", (row) => nomes.push(row.nome))
      .on("end", () => resolve(nomes))
      .on("error", reject);
  });
}

// Escreve resultados em um CSV
export async function escreverCSV(resultados, caminho) {
  const ws = fs.createWriteStream(caminho);
  csv.write(resultados, { headers: true }).pipe(ws);
}
