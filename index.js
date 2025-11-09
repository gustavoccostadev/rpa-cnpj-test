import { lerCSV, escreverCSV } from "./services/csv.js";
import { buscarCNPJs } from "./services/browser.js";
import { log } from "./utils/helpers.js";

async function main() {
  log.info("📂 Lendo nomes do arquivo input.csv...");
  const nomes = await lerCSV("input.csv");

  log.info(`Total de nomes encontrados: ${nomes.length}`);
  const resultados = await buscarCNPJs(nomes);

  log.info("📝 Salvando resultados em output.csv...");
  await escreverCSV(resultados, "output.csv");

  log.success("✅ Busca finalizada com sucesso!");
}

main();
