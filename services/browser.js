import puppeteer from "puppeteer";
import { Launcher } from "chrome-launcher";
import { delay, log } from "../utils/helpers.js";

const chromePath = Launcher.getInstallations()[0];

// Função principal que busca CNPJs
export async function buscarCNPJs(nomes) {
  const resultados = [];

  const browser = await puppeteer.launch({
    headless: false,
    executablePath: chromePath,
    args: ["--start-maximized"],
    defaultViewport: null,
  });

  const page = await browser.newPage();

  for (const nome of nomes) {
    log.info(`🔍 Pesquisando: ${nome}`);

    try {
      await page.goto("https://cnpja.com");
      await page.waitForSelector(
        'input[placeholder="Pesquisar CNPJ, razão social, nome fantasia ou sócio"]',
        { visible: true, timeout: 10000 }
      );
      await page.click(
        'input[placeholder="Pesquisar CNPJ, razão social, nome fantasia ou sócio"]'
      );

      await page.type(
        'input[placeholder="Pesquisar CNPJ, razão social, nome fantasia ou sócio"]',
        nome + " CNPJ",
        { delay: 100 }
      );

      await delay(2500);

      // Captura texto da página
      const resultado = await page.evaluate(() => {
        const texto = document.body.innerText;
        const cnpjRegex = /\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/g;
        let cnpjs = texto.match(cnpjRegex);

        if (cnpjs && cnpjs.length > 0) {
          const cnpjIndesejado = "37.335.118/0001-80";
          cnpjs = cnpjs.filter((c) => !c.includes(cnpjIndesejado));
          if (cnpjs.length > 0) return `CNPJs encontrados: ${cnpjs.join(", ")}`;
        }

        if (texto.match(/empresa|razão social|CNPJ|LTDA|EIRELI|MEI/i)) {
          return "Possível empresa encontrada no resultado.";
        }

        return null;
      });

      if (resultado) {
        resultados.push({ nome, resultado, status: "Encontrado" });
        log.success(`✅ Encontrado: ${nome}`);
      } else {
        resultados.push({
          nome,
          resultado: "Nenhum CNPJ ou empresa encontrada",
          status: "Não encontrado",
        });
        log.warn(`⚠️ Nenhum resultado para ${nome}`);
      }

      await delay(1000);
    } catch (err) {
      log.error(`Erro ao pesquisar ${nome}: ${err.message}`);
      resultados.push({ nome, resultado: "Erro na busca", status: "Erro" });
      await page.screenshot({
        path: `./erros/${nome.replace(/\s+/g, "_")}.png`,
        fullPage: true,
      });
    }
  }

  await browser.close();
  return resultados;
}
