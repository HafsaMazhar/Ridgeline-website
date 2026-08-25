import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

const UPLOADS = "/mnt/user-data/uploads";
const files = fs.readdirSync(UPLOADS).filter((f) => f.endsWith(".html"));

function textOf($el) {
  return $el.first().text().replace(/\s+/g, " ").trim();
}

const out = {};

for (const file of files) {
  const html = fs.readFileSync(path.join(UPLOADS, file), "utf-8");
  const $ = cheerio.load(html);

  const title = textOf($("title"));
  const h1 = textOf($("h1"));
  const breadcrumb = textOf($(".breadcrumb"));
  const tagPill = textOf($(".tag-pill"));
  const introP = textOf($(".tool-header p, .wrap-narrow > p").first());
  const hasQuizCard = $(".quiz-card").length > 0;
  const hasInputCard = $(".input-card").length > 0;
  const hasCompareCards = $(".compare-cards, .comparison-grid, .rank-list, .ranking-list").length > 0;
  const hasCityHero = /city|metro|state/.test(file);
  const priceNums = [...html.matchAll(/\$[\d,]+/g)].map((m) => m[0]);
  const resultAmt = textOf($(".amt, .price-range .amt, .co2-hero .amt, .export-hero .amt").first());
  const sliderDefaults = $(".readout .num").map((i, el) => $(el).text().trim()).get();
  const faqQuestions = $(".faq-q, .faq-item h4, details summary").map((i, el) => $(el).text().trim()).get();

  out[file] = { title, h1, breadcrumb, tagPill, introP, hasQuizCard, hasInputCard, hasCompareCards, hasCityHero, priceNums: priceNums.slice(0, 8), resultAmt, sliderDefaults, faqQuestions: faqQuestions.slice(0, 6) };
}

fs.writeFileSync("/home/claude/ridgeline/scripts/mockup-extract.json", JSON.stringify(out, null, 2));
console.log("Extracted", files.length, "files");
