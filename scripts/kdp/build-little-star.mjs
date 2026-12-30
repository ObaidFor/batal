#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const sourcePdf = path.join(
  root,
  "attached_assets/01_Little_Star_1796057249717.pdf",
);
const generatedRoot = path.join(root, "attached_assets/generated_images");
const outputDir = path.join(
  root,
  "generated-artifacts/kdp-little-star-original-style",
);
const assetDir = path.join(outputDir, "assets");
const htmlDir = path.join(outputDir, "html");
const sourcePagesDir = path.join(outputDir, "source-pages");
const additionPagesDir = path.join(outputDir, "addition-pages");
const chromium = "/repl/tools/bin/chromium";

if (!existsSync(sourcePdf)) {
  throw new Error(`Could not find the attached source PDF: ${sourcePdf}`);
}
if (!existsSync(chromium)) {
  throw new Error(`Could not find Chromium: ${chromium}`);
}

for (const dir of [assetDir, htmlDir, sourcePagesDir, additionPagesDir]) {
  mkdirSync(dir, { recursive: true });
}

const run = (command, args, options = {}) =>
  execFileSync(command, args, { stdio: "inherit", ...options });

const fileUrl = (filePath) => pathToFileURL(filePath).href;
const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const fontFiles = [
  {
    name: "Amiri-Regular.ttf",
    url: "https://fonts.gstatic.com/s/amiri/v30/J7aRnpd8CGxBHqUp.ttf",
  },
  {
    name: "Amiri-Bold.ttf",
    url: "https://fonts.gstatic.com/s/amiri/v30/J7acnpd8CGxBHp2VkZY4.ttf",
  },
  {
    name: "Tajawal-Regular.ttf",
    url: "https://fonts.gstatic.com/s/tajawal/v12/Iura6YBj_oCad4k1rzY.ttf",
  },
  {
    name: "Tajawal-Bold.ttf",
    url: "https://fonts.gstatic.com/s/tajawal/v12/Iurf6YBj_oCad4k1l4qkLrY.ttf",
  },
];

for (const font of fontFiles) {
  const destination = path.join(assetDir, font.name);
  if (!existsSync(destination)) {
    run("curl", ["-fL", "--retry", "2", font.url, "-o", destination]);
  }
}

const addedStoryPages = [
  {
    titleEn: "A Kind Little Turtle",
    titleAr: "سلحفاة صغيرة لطيفة",
    en: "By the stream, they found a little turtle caught in soft reeds.",
    ar: "عند الجدول، وجدوا سلحفاة صغيرة عالقة بين القصب.",
    image: "little-star-scene-11.png",
    alt: "Julia and Cotton gently helping a little turtle by the stream",
  },
  {
    titleEn: "The Star’s Path",
    titleAr: "طريق النجمة",
    en: "The star led Julia and Cotton across the stepping stones.",
    ar: "قادت النجمة جوليا وقطن فوق حجارة العبور.",
    image: "little-star-scene-12.png",
    alt: "Julia and Cotton follow the star toward the wish flower",
  },
];

const bonusPages = [
  {
    titleEn: "Julia’s Garden",
    titleAr: "حديقة جوليا",
    en: "Color Julia’s scarf and flowers.",
    ar: "لوّن وشاح جوليا وأزهارها.",
    image: "little-star-extra-01-julia.png",
  },
  {
    titleEn: "Cotton the Rabbit",
    titleAr: "قطن الأرنب",
    en: "Give Cotton a colorful carrot.",
    ar: "لوّن الجزرة التي يحملها قطن.",
    image: "little-star-extra-02-cotton.png",
  },
  {
    titleEn: "Little Star",
    titleAr: "النجمة الصغيرة",
    en: "Choose bright colors for the star.",
    ar: "اختر ألواناً زاهية للنجمة.",
    image: "little-star-extra-03-little-star.png",
  },
  {
    titleEn: "The Wish Flower",
    titleAr: "زهرة الأمنيات",
    en: "Color every petal your way.",
    ar: "لوّن بتلات الزهرة كما تحب.",
    image: "little-star-extra-04-wish-flower.png",
  },
  {
    titleEn: "A Little Turtle",
    titleAr: "سلحفاة صغيرة",
    en: "Give the turtle a bright shell.",
    ar: "لوّن صدفة السلحفاة بألوان جميلة.",
    image: "little-star-extra-05-turtle.png",
  },
  {
    titleEn: "The Leaf Boat",
    titleAr: "قارب الورقة",
    en: "Color Julia and Cotton’s river ride.",
    ar: "لوّن رحلة جوليا وقطن في النهر.",
    image: "little-star-extra-06-leaf-boat.png",
  },
  {
    titleEn: "The Old Tree",
    titleAr: "الشجرة العجوز",
    en: "Add colors to the forest tree.",
    ar: "أضف الألوان إلى شجرة الغابة.",
    image: "little-star-extra-07-old-tree.png",
  },
  {
    titleEn: "The Star Family",
    titleAr: "عائلة النجوم",
    en: "Color the stars together.",
    ar: "لوّن النجوم معاً.",
    image: "little-star-extra-08-star-family.png",
  },
  {
    titleEn: "Forest Friends",
    titleAr: "أصدقاء الغابة",
    en: "Color Julia, Cotton, and their forest home.",
    ar: "لوّن جوليا وقطن وبيتهما في الغابة.",
    image: "little-star-extra-09-forest-flowers.png",
  },
];

const colorTestSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 840">
  <g fill="white" stroke="#111" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="150" cy="150" r="74"/>
    <rect x="335" y="76" width="148" height="148" rx="10"/>
    <path d="M670 74 756 224H584Z"/>
    <path d="m150 338 28 58 64 9-46 45 11 64-57-30-57 30 11-64-46-45 64-9z"/>
    <path d="M350 495c-52-39-14-108 34-72 48-36 86 33 34 72l-34 30z"/>
    <g transform="translate(640 405)">
      <circle cx="0" cy="0" r="38"/>
      <ellipse cx="0" cy="-72" rx="29" ry="48"/>
      <ellipse cx="0" cy="72" rx="29" ry="48"/>
      <ellipse cx="-72" cy="0" rx="48" ry="29"/>
      <ellipse cx="72" cy="0" rx="48" ry="29"/>
      <ellipse cx="-51" cy="-51" rx="29" ry="48" transform="rotate(-45 -51 -51)"/>
      <ellipse cx="51" cy="-51" rx="29" ry="48" transform="rotate(45 51 -51)"/>
      <ellipse cx="-51" cy="51" rx="29" ry="48" transform="rotate(45 -51 51)"/>
      <ellipse cx="51" cy="51" rx="29" ry="48" transform="rotate(-45 51 51)"/>
    </g>
    <path d="M145 735q70-42 140 0t140 0 140 0 140 0 140 0"/>
  </g>
</svg>`;

const fontCss = `
  @font-face { font-family: Amiri; src: url("${fileUrl(path.join(assetDir, "Amiri-Regular.ttf"))}") format("truetype"); font-weight: 400; }
  @font-face { font-family: Amiri; src: url("${fileUrl(path.join(assetDir, "Amiri-Bold.ttf"))}") format("truetype"); font-weight: 700; }
  @font-face { font-family: Tajawal; src: url("${fileUrl(path.join(assetDir, "Tajawal-Regular.ttf"))}") format("truetype"); font-weight: 400; }
  @font-face { font-family: Tajawal; src: url("${fileUrl(path.join(assetDir, "Tajawal-Bold.ttf"))}") format("truetype"); font-weight: 700; }
`;

const originalStyleCss = `
  @page { size: A4 portrait; margin: 10mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #fff; color: #263b35; font-family: Tajawal, Arial, sans-serif; }
  .sheet {
    position: relative; width: 100%; height: 276mm; overflow: hidden;
    display: flex; flex-direction: column; break-after: page; page-break-after: always;
    background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .sheet:last-child { break-after: auto; page-break-after: auto; }
  .copy { flex: none; padding: 3mm 0 2mm; text-align: center; }
  .copy h2 { margin: 0; color: #224943; font: 700 22pt/1.3 Amiri, serif; }
  .copy h3 { margin: 0; color: #997743; font: 700 18pt/1.45 Amiri, serif; }
  .copy p { margin: 1.4mm auto 0; color: #46564d; font: 500 11pt/1.45 Tajawal, Arial, sans-serif; }
  .copy p[dir="rtl"] { font: 400 13pt/1.55 Tajawal, Arial, sans-serif; }
  .art { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 0 1mm; }
  .art img { display: block; width: 100%; height: 100%; object-fit: contain; }
  .test-art svg { display: block; width: 100%; height: 100%; object-fit: contain; }
`;

function pageMarkup(page, imagePath) {
  return `
    <article class="sheet">
      <div class="copy">
        <h2>${escapeHtml(page.titleEn)}</h2>
        <h3 lang="ar" dir="rtl">${escapeHtml(page.titleAr)}</h3>
        <p>${escapeHtml(page.en)}</p>
        <p lang="ar" dir="rtl">${escapeHtml(page.ar)}</p>
      </div>
      <div class="art"><img src="${fileUrl(imagePath)}" alt="${escapeHtml(page.alt ?? page.titleEn)}"></div>
    </article>`;
}

const additionImages = [];
const allAdded = [...addedStoryPages, ...bonusPages];
for (let index = 0; index < allAdded.length; index += 1) {
  const page = allAdded[index];
  const source = path.join(generatedRoot, page.image);
  const destination = path.join(
    assetDir,
    `addition-${String(index + 1).padStart(2, "0")}.png`,
  );
  if (!existsSync(source)) {
    throw new Error(`Missing new illustration: ${source}`);
  }
  run("magick", [
    source,
    "-colorspace",
    "Gray",
    "-filter",
    "Lanczos",
    "-resize",
    "2480x2480!",
    "-threshold",
    "86%",
    "-type",
    "bilevel",
    "-strip",
    destination,
  ]);
  additionImages.push(destination);
}

const colorTestPage = `
  <article class="sheet">
    <div class="copy">
      <h2>Color Test Page</h2>
      <h3 lang="ar" dir="rtl">صفحة تجربة الألوان</h3>
      <p>Try your crayons here.</p>
      <p lang="ar" dir="rtl">جرّب ألوانك هنا.</p>
    </div>
    <div class="art test-art">${colorTestSvg}</div>
  </article>`;

const additionHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Julia &amp; Cotton — The Little Star — Interior</title>
  <style>${fontCss}${originalStyleCss}</style>
</head>
<body>
  ${colorTestPage}
  ${allAdded.map((page, index) => pageMarkup(page, additionImages[index])).join("\n")}
</body>
</html>`;
const additionHtmlPath = path.join(htmlDir, "additions.html");
const additionsPdf = path.join(outputDir, "additions.pdf");
writeFileSync(additionHtmlPath, additionHtml, "utf8");

function printPdf(htmlPath, pdfPath, profileName) {
  const profileDir = mkdtempSync(path.join(os.tmpdir(), `chromium-${profileName}-`));
  try {
    run(chromium, [
      "--headless",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--no-first-run",
      "--no-default-browser-check",
      "--no-pdf-header-footer",
      "--run-all-compositor-stages-before-draw",
      "--virtual-time-budget=8000",
      `--user-data-dir=${profileDir}`,
      `--print-to-pdf=${pdfPath}`,
      pathToFileURL(htmlPath).href,
    ]);
  } finally {
    rmSync(profileDir, { recursive: true, force: true });
  }
}

printPdf(additionHtmlPath, additionsPdf, "little-star-additions");

const sourcePrefix = path.join(sourcePagesDir, "original-");
run("pdfseparate", ["-f", "1", "-l", "13", sourcePdf, `${sourcePrefix}%d.pdf`]);
const additionsPrefix = path.join(additionPagesDir, "addition-");
run("pdfseparate", ["-f", "1", "-l", "12", additionsPdf, `${additionsPrefix}%d.pdf`]);

const originalPage = (page) => path.join(sourcePagesDir, `original-${page}.pdf`);
const additionPage = (page) => path.join(additionPagesDir, `addition-${page}.pdf`);
const mergeOrder = [
  additionPage(1), // color test
  originalPage(2),
  originalPage(3),
  originalPage(4),
  originalPage(5),
  additionPage(2), // story scene 5
  originalPage(6),
  originalPage(7),
  originalPage(8),
  additionPage(3), // story scene 9
  originalPage(9),
  originalPage(10),
  originalPage(11),
  ...Array.from({ length: 9 }, (_, index) => additionPage(index + 4)),
  originalPage(12), // shared waving ending
  originalPage(13), // original draw page
];

const interiorPdf = path.join(
  outputDir,
  "Julia-Cotton-Book-1-Little-Star-Interior-Original-Style.pdf",
);
run("pdfunite", [...mergeOrder, interiorPdf]);

const coverFrontPrefix = path.join(assetDir, "front-render");
run("pdftoppm", [
  "-png",
  "-r",
  "300",
  "-f",
  "1",
  "-l",
  "1",
  sourcePdf,
  coverFrontPrefix,
]);
const coverFrontSource = readdirSync(assetDir)
  .filter((name) => name.startsWith("front-render-") && name.endsWith(".png"))
  .sort()[0];
if (!coverFrontSource) {
  throw new Error("Could not render the original front cover.");
}
const coverFrontBleed = path.join(assetDir, "original-front-cover-with-bleed.png");
run("magick", [
  path.join(assetDir, coverFrontSource),
  "-fuzz",
  "2%",
  "-trim",
  "+repage",
  "-filter",
  "Lanczos",
  "-resize",
  "2574x3600^",
  "-gravity",
  "center",
  "-extent",
  "2574x3600",
  "-strip",
  coverFrontBleed,
]);

const coverCss = `
  @page { size: 16.844048in 11.94in; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Tajawal, Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .wrap { position: relative; width: 16.844048in; height: 11.94in; overflow: hidden; background: #163b37; color: #fff8e8; }
  .back { position: absolute; left: .125in; top: .125in; width: 8.27in; height: 11.69in; padding: .6in .56in 1.45in; background: #163b37; }
  .back-series { margin: 0 0 .8in; color: #f3dca7; font: 700 10pt Tajawal, sans-serif; text-align: center; letter-spacing: .08em; }
  .back h1 { margin: 0 0 .3in; color: #fff8e8; font: 700 22pt/1.3 Amiri, serif; text-align: center; }
  .back p { margin: 0 0 .18in; color: #f2ead6; font: 400 14pt/1.62 Tajawal, sans-serif; }
  .back p[dir="rtl"] { color: #f4dcaa; font: 400 15pt/1.7 Tajawal, sans-serif; text-align: right; }
  .barcode { position: absolute; right: .25in; bottom: .25in; width: 2in; height: 1.2in; background: #fff; }
  .spine { position: absolute; left: 8.395in; top: .125in; width: .054048in; height: 11.69in; background: #163b37; }
  .front { position: absolute; left: 8.449048in; top: 0; width: 8.395in; height: 11.94in; object-fit: cover; object-position: center; }
`;
const coverHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Julia &amp; Cotton — The Little Star — Full Wrap Cover</title>
  <style>${fontCss}${coverCss}</style>
</head>
<body>
  <main class="wrap">
    <section class="back">
      <p class="back-series">JULIA &amp; COTTON · جوليا وقطن</p>
      <h1>The Little Star</h1>
      <p>Join Julia and Cotton as a little star leads them through the forest and across a river to a wish flower. A gentle story about kindness and friendship.</p>
      <p lang="ar" dir="rtl">انضموا إلى جوليا وقطن في مغامرة تقودهما فيها نجمة صغيرة عبر الغابة والنهر إلى زهرة الأمنيات. قصة هادئة عن اللطف والصداقة.</p>
      <div class="barcode" aria-label="Reserved barcode area"></div>
    </section>
    <div class="spine" aria-hidden="true"></div>
    <img class="front" src="${fileUrl(coverFrontBleed)}" alt="Original book cover artwork and lettering">
  </main>
</body>
</html>`;
const coverHtmlPath = path.join(htmlDir, "full-wrap-cover-original-style.html");
const coverPdf = path.join(
  outputDir,
  "Julia-Cotton-Book-1-Little-Star-Full-Wrap-Cover-Original-Style.pdf",
);
writeFileSync(coverHtmlPath, coverHtml, "utf8");
printPdf(coverHtmlPath, coverPdf, "little-star-cover-original-style");

const interiorInfo = execFileSync("pdfinfo", [interiorPdf], { encoding: "utf8" });
const coverInfo = execFileSync("pdfinfo", [coverPdf], { encoding: "utf8" });
const interiorPages = Number(interiorInfo.match(/^Pages:\s+(\d+)/m)?.[1]);
const coverPages = Number(coverInfo.match(/^Pages:\s+(\d+)/m)?.[1]);
if (interiorPages !== 24) {
  throw new Error(`Expected 24 interior pages, got ${interiorPages}.`);
}
if (coverPages !== 1) {
  throw new Error(`Expected one full-wrap cover page, got ${coverPages}.`);
}

console.log(`Interior PDF: ${interiorPdf}`);
console.log(`Full-wrap cover PDF: ${coverPdf}`);
console.log("Interior pages: 24 (cover excluded)");
console.log(coverInfo.match(/^Page size:.*$/m)?.[0] ?? "Cover size unavailable");
