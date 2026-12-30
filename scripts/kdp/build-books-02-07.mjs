#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const outputRoot = path.join(
  root,
  "generated-artifacts/kdp-books-02-07-original-style",
);
const generatedRoot = path.join(outputRoot, "generated-images");
const commonFontDir = path.join(
  root,
  "generated-artifacts/kdp-little-star-original-style/assets",
);
const fontDir = path.join(outputRoot, "assets/fonts");
const chromium = "/repl/tools/bin/chromium";
const totalInteriorPages = 24;
const storyArtSize = "2480x2480!";

if (!existsSync(chromium)) {
  throw new Error(`Could not find Chromium: ${chromium}`);
}

for (const dir of [outputRoot, fontDir]) {
  mkdirSync(dir, { recursive: true });
}

const run = (command, args, options = {}) =>
  execFileSync(command, args, { stdio: "inherit", ...options });
const readText = (command, args) =>
  execFileSync(command, args, { encoding: "utf8" });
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
  const destination = path.join(fontDir, font.name);
  const previous = path.join(commonFontDir, font.name);
  if (!existsSync(destination) && existsSync(previous)) {
    copyFileSync(previous, destination);
  }
  if (!existsSync(destination)) {
    run("curl", ["-fL", "--retry", "2", font.url, "-o", destination]);
  }
}

const fontCss = `
  @font-face { font-family: Amiri; src: url("${fileUrl(path.join(fontDir, "Amiri-Regular.ttf"))}") format("truetype"); font-weight: 400; }
  @font-face { font-family: Amiri; src: url("${fileUrl(path.join(fontDir, "Amiri-Bold.ttf"))}") format("truetype"); font-weight: 700; }
  @font-face { font-family: Tajawal; src: url("${fileUrl(path.join(fontDir, "Tajawal-Regular.ttf"))}") format("truetype"); font-weight: 400; }
  @font-face { font-family: Tajawal; src: url("${fileUrl(path.join(fontDir, "Tajawal-Bold.ttf"))}") format("truetype"); font-weight: 700; }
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
  .art img, .art svg { display: block; width: 100%; height: 100%; object-fit: contain; }
`;

const lineArt = (body, decor = "") => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 800" role="img">
  <g fill="#fff" stroke="#111" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
    ${decor}
    ${body}
  </g>
</svg>`;

const iconArt = {
  car: `<path d="M140 470h620l-42-138q-14-42-58-42H313q-45 0-72 41l-93 139Z"/><path d="M208 457 282 346q13-20 39-20h95v131Z"/><path d="M438 326h204q25 0 34 26l34 105H438Z"/><circle cx="280" cy="490" r="65"/><circle cx="645" cy="490" r="65"/><path d="M125 470v-65h70M760 416h38v62h-52"/>`,
  towTruck: `<path d="M105 440h410v205H105Z"/><path d="M515 490h130l95 100v55H515Z"/><path d="M600 490v100h110l-75-100Z"/><circle cx="225" cy="666" r="58"/><circle cx="625" cy="666" r="58"/><path d="M300 440V315h110v125m-55-125v-90h34l72 116m-25 57 120-76"/>`,
  garage: `<path d="m155 360 295-210 295 210v330H155Z"/><path d="M255 390h390v300H255Z"/><path d="M285 430h330M285 485h330M285 540h330M285 595h330M285 650h330"/>`,
  wheel: `<circle cx="450" cy="425" r="260"/><circle cx="450" cy="425" r="190"/><circle cx="450" cy="425" r="54"/><path d="M450 235v136M450 479v136M260 425h136M504 425h136M316 291l96 96M488 463l96 96M584 291l-96 96M412 463l-96 96"/>`,
  tree: `<path d="M387 665V415h126v250Z"/><path d="M450 432V290M450 373l-98-96M450 342l101-112"/><circle cx="327" cy="253" r="102"/><circle cx="455" cy="180" r="118"/><circle cx="577" cy="263" r="100"/><circle cx="376" cy="335" r="102"/><circle cx="537" cy="349" r="102"/>`,
  duck: `<path d="M215 520q52-160 216-160 145 0 190 111l92 3q42 2 52 38-9 36-57 39l-70 2q-60 110-203 110-166 0-220-143Z"/><circle cx="548" cy="425" r="14"/><path d="m657 471 105-8-74 54Z"/><path d="M345 655v47m74-48v48"/>`,
  plant: `<path d="M304 510h292l-40 180H345Z"/><path d="M450 510V315"/><path d="M450 418q-110 5-137-95 108-20 137 95ZM450 363q33-108 138-103-14 105-138 103Z"/><path d="M373 510q-14-74 77-120"/>`,
  rabbit: `<ellipse cx="450" cy="563" rx="176" ry="137"/><circle cx="450" cy="359" r="130"/><path d="M372 262q-59-203-7-225 67-25 78 215M495 254q8-217 73-207 59 10-8 233"/><circle cx="403" cy="362" r="12"/><circle cx="496" cy="362" r="12"/><path d="M438 400q12-12 24 0-11 22-24 0Zm-30 35q42 32 84 0M367 663l-56 56m222-56 56 56"/>`,
  shell: `<path d="M220 605q12-236 230-340 218 104 230 340H220Z"/><path d="M450 265v340M450 265 310 605M450 265l140 340M450 265 230 605M450 265l220 340M315 605 365 330M585 605 535 330M220 605h460"/>`,
  starfish: `<path d="m450 176 84 169 188 27-136 132 32 187-168-89-168 89 32-187-136-132 188-27Z"/><circle cx="413" cy="377" r="10"/><circle cx="487" cy="377" r="10"/><path d="M420 415q30 25 60 0M450 330v-74M555 397l55-34M516 494l34 61M384 494l-34 61M345 397l-55-34"/>`,
  turtle: `<ellipse cx="438" cy="448" rx="205" ry="142"/><path d="M300 367q138-133 276 0v151q-138 137-276 0Z"/><path d="M300 367 438 518l138-151M438 367v151M300 443h276"/><circle cx="690" cy="430" r="73"/><circle cx="714" cy="409" r="10"/><path d="M681 474q36 28 70 0M280 382l-95-87q-54-31-62 26l44 118m429-57 93-87q54-31 62 26l-44 118M302 528l-78 109q-35 52 24 59l119-93m205-78 78 109q35 52-24 59l-119-93"/>`,
  crab: `<ellipse cx="450" cy="470" rx="190" ry="125"/><circle cx="392" cy="390" r="13"/><circle cx="508" cy="390" r="13"/><path d="M365 504q85 77 170 0M260 447l-118-93-70 44 54 95 104 20M640 447l118-93 70 44-54 95-104 20M235 537l-130 110m220-70-80 142m420-212 130 110m-220-70 80 142"/><path d="M210 354q-50-62 12-93 68-8 72 69m396 24q50-62-12-93-68-8-72 69"/>`,
  fish: `<path d="M170 440q170-195 400 0-230 195-400 0Z"/><path d="m563 440 173-128v256Z"/><circle cx="325" cy="407" r="13"/><path d="M425 355q-50 85 0 170m-85-143q-48 58 0 117"/>`,
  dolphin: `<path d="M155 496q145-206 425-135l96-110 42 173q61 18 83 78-61 90-171 78-223 125-475-84Z"/><path d="m420 423 83-149 40 126m-105 133q62 105 139 140l-8-131"/><circle cx="660" cy="448" r="12"/>`,
  seaweed: `<path d="M265 690q-55-173 8-345t-13-205m180 550q-55-173 8-345t-13-205m179 550q-55-173 8-345t-13-205"/><path d="M286 480q85 8 105-80m-91-41q-86 12-99-70m261 258q85 8 105-80m-91-41q-86 12-99-70m261 258q85 8 105-80m-91-41q-86 12-99-70"/>`,
  coral: `<path d="M450 690V360m0 120-124-117m124 32 145-123m-145 248-159 44m159-72 176 72"/><path d="M326 363v-90m-1 90-75-67m220-24v-91m0 91 93-76m50-46v-83m0 83 70-56m-480 424v-93m0 93-96-55m557 55v-105m0 105 100-55"/>`,
  plane: `<path d="M110 450 383 405 520 210q28-39 68-34l28 14-63 223 200-34q54-9 77 32-22 42-78 40l-202-8 52 188-30 22q-42 0-65-40L384 475l-274 26-73-36Z"/><circle cx="300" cy="442" r="14"/><circle cx="356" cy="433" r="14"/>`,
  cloud: `<path d="M190 520q-75-20-75-98 0-81 86-93 28-113 143-113 102 0 139 97 40-47 99-47 108 0 119 106 94 11 94 100 0 92-104 99H236q-46 0-46-51Z"/>`,
  rainbow: `<path d="M180 660a270 270 0 0 1 540 0M250 660a200 200 0 0 1 400 0M320 660a130 130 0 0 1 260 0"/><path d="M130 660h80m520 0h80"/><path d="M116 597q-35-6-35-41 0-34 37-38 11-48 61-48 44 0 59 43 18-21 44-21 46 0 51 46 41 5 41 44"/>`,
  captain: `<path d="M260 411q-5-150 190-180 195 30 190 180Z"/><path d="M190 430q260-78 520 0l-20 92q-240-65-480 0Z"/><circle cx="450" cy="295" r="30"/><path d="M385 427h130"/>`,
  suitcase: `<rect x="220" y="330" width="460" height="360" rx="38"/><path d="M355 330v-80q0-42 42-42h106q42 0 42 42v80M220 465h460M450 465v225"/>`,
  tower: `<path d="M300 685V360h300v325Z"/><path d="M260 360h380V278H260Z"/><path d="M360 278V190h180v88M375 360v123h72V360m64 0v123h72V360"/><path d="M450 190v-64"/>`,
  seatbelt: `<path d="m250 220 390 390m-63-390L250 610"/><rect x="373" y="360" width="160" height="145" rx="24"/><path d="M426 408h56v54h-56Z"/>`,
  train: `<path d="M155 470h535q85 0 85 95v80H155Z"/><path d="M155 470V365h210v200H155M365 400h210v165H365M575 400h115v165H575"/><path d="M205 365v-88h118v88m-86 205h98"/><circle cx="270" cy="663" r="58"/><circle cx="620" cy="663" r="58"/><path d="M745 470h55v175h-65"/>`,
  ticket: `<path d="M180 280h540v150q-55 0-55 55t55 55v150H180V540q55 0 55-55t-55-55Z"/><path d="M450 280v90m0 65v90m0 65v95"/>`,
  bridge: `<path d="M130 330q320-225 640 0v310H130Z"/><path d="M130 415q320-225 640 0M200 400v240m105-290v290m145-325v325m145-290v290m105-240v240M90 650h720"/>`,
  tunnel: `<path d="M130 680V430a320 320 0 0 1 640 0v250Z"/><path d="M230 680V430a220 220 0 0 1 440 0v250Z"/><path d="M70 690h760"/>`,
  windmill: `<path d="M392 420h116l55 295H337Z"/><circle cx="450" cy="350" r="44"/><path d="m450 350-15-250 31-10 10 260m-26 0 242-79 13 30-240 91m-9-42 143 210-25 20-145-206m-1-24-209-138 12-30 222 132"/>`,
  clock: `<circle cx="450" cy="400" r="260"/><circle cx="450" cy="400" r="205"/><path d="M450 250v160l125 75"/><path d="M450 130v-55m0 650v-55m270-270h55m-650 0h55M260 210l-32-32m444 444-32-32m0-380 32-32m-444 444 32-32"/>`,
  basket: `<path d="M210 420h480l-60 270H270Z"/><path d="M310 420q12-190 140-190t140 190M290 500h320m-300 83h280m-185-162v270m110-270v270"/>`,
  rocket: `<path d="M450 130q218 130 188 404L450 670 262 534q-30-274 188-404Z"/><circle cx="450" cy="355" r="77"/><path d="m270 475-118 124 151-20m327-104 118 124-151-20M390 624l60 100 60-100"/>`,
  satellite: `<rect x="350" y="300" width="200" height="220" rx="28"/><path d="M350 360H190v-120h160M550 360h160v-120H550M350 460H190v120h160m360-120H550"/><circle cx="450" cy="410" r="45"/><path d="M450 300V205m-55 0h110m-55 315v105"/>`,
  saturn: `<circle cx="450" cy="420" r="175"/><ellipse cx="450" cy="420" rx="360" ry="105" transform="rotate(-15 450 420)"/><path d="M310 335q135 88 275 8M302 440q140 73 296-8"/>`,
  moon: `<path d="M575 190q-230 40-245 255 0 210 245 260-98 100-250 63-231-56-231-318 0-250 231-307 151-37 250 47Z"/><circle cx="333" cy="420" r="28"/><circle cx="405" cy="520" r="18"/><circle cx="367" cy="335" r="14"/>`,
  rover: `<path d="M215 470h475v145H215Z"/><circle cx="300" cy="640" r="58"/><circle cx="600" cy="640" r="58"/><path d="M440 470 500 285h115l50 185M500 285l-78-95m78 95 101-90"/><circle cx="556" cy="340" r="18"/><path d="M300 470v-88h110v88"/>`,
  comet: `<path d="m630 248 60-105 30 111 108 56-111 30-58 107-28-111-106-58Z"/><path d="M545 430Q370 472 202 621M560 472Q390 566 257 692M533 390Q363 397 180 497"/>`,
  helmet: `<path d="M205 505a245 245 0 0 1 490 0v127H205Z"/><path d="M280 500a170 145 0 0 1 340 0v53H280Z"/><path d="M205 632h490v64H205Z"/><circle cx="450" cy="275" r="24"/>`,
  earth: `<circle cx="450" cy="420" r="260"/><path d="M332 250q70-65 128-25l34 74-63 47-8 71-74-23-38-68-51 4m235 79 63 15 51 72-24 88-91 32-53-56 17-82-42-57m-91 162-43-60 20-95"/>`,
  butterfly: `<path d="M450 390q-115-205-270-169-105 24-38 157 50 99 250 90-182 35-187 146-5 100 103 61 104-39 142-194"/><path d="M450 390q115-205 270-169 105 24 38 157-50 99-250 90 182 35 187 146 5 100-103 61-104-39-142-194"/><path d="M450 363v247m0-228q-36-104-87-121m87 121q36-104 87-121"/>`,
  ant: `<circle cx="300" cy="455" r="75"/><ellipse cx="450" cy="455" rx="85" ry="72"/><ellipse cx="625" cy="455" rx="115" ry="95"/><path d="m280 385-60-90m105 95 32-100m-50 233-85 120m130-100-45 118m155-240 76-112m-75 161 96 100m-87-143 108-45"/>`,
  mushroom: `<path d="M215 410q0-205 235-205t235 205Z"/><path d="M378 410h144l43 285H335Z"/><circle cx="355" cy="330" r="25"/><circle cx="455" cy="275" r="32"/><circle cx="550" cy="343" r="26"/><path d="M365 540h170m-158 86h146"/>`,
  deer: `<path d="M320 390q-28-110 65-145 97-38 176 25 53 42 23 130l-26 135H360Z"/><path d="M360 390q-85-76-113-170m94 142q-94 5-137-65m327 94q85-76 113-170m-94 142q94 5 137-65"/><circle cx="395" cy="391" r="12"/><circle cx="505" cy="391" r="12"/><path d="M420 450q30 28 60 0m-125 260V560m190 150V560"/>`,
  pinecone: `<path d="M450 125Q310 255 285 495q-22 198 165 255 187-57 165-255Q590 255 450 125Z"/><path d="M350 280q100-72 200 0m-228 88q128-78 256 0m-277 92q149-82 298 0m-292 94q146-78 292 0m-255 88q127-76 254 0M450 205v48m0 92v44m0 95v44m0 94v43"/>`,
  leafboat: `<path d="M200 500q250-275 500 0-250 210-500 0Z"/><path d="M450 510V260m0 155q-82-83-170-68m170 0q82-83 170-68"/><path d="M235 630q215 80 430 0"/>`,
  flower: `<circle cx="450" cy="390" r="67"/><ellipse cx="450" cy="235" rx="72" ry="125"/><ellipse cx="450" cy="545" rx="72" ry="125"/><ellipse cx="295" cy="390" rx="125" ry="72"/><ellipse cx="605" cy="390" rx="125" ry="72"/><ellipse cx="340" cy="280" rx="72" ry="125" transform="rotate(-45 340 280)"/><ellipse cx="560" cy="280" rx="72" ry="125" transform="rotate(45 560 280)"/><path d="M450 610v95m0-45q-90-65-155-10m155 10q80-75 155-30"/>`,
  star: `<path d="m450 125 86 178 196 28-141 138 33 195-174-92-174 92 33-195-141-138 196-28Z"/><circle cx="395" cy="390" r="12"/><circle cx="505" cy="390" r="12"/><path d="M420 435q30 28 60 0"/>`,
  picnic: `<path d="M180 520h540l-70 170H250Z"/><path d="M270 520q25-160 175-160t175 160M260 590h380m-290-70v170m130-170v170"/><path d="M130 710q320 75 640 0"/>`,
};

const themeDecor = {
  cars: `<path d="M90 700h720"/>`,
  ocean: `<path d="M40 690q50-40 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0"/>`,
  sky: ``,
  train: `<path d="M50 700h800M80 730h70m70 0h70m70 0h70m70 0h70m70 0h70m70 0h70m70 0h70"/>`,
  space: ``,
  forest: `<path d="M70 705q190-45 380 0t380 0"/>`,
};

const svgForIcon = (icon, theme, index) => {
  const body = iconArt[icon];
  if (!body) throw new Error(`Missing SVG icon: ${icon}`);
  const decor = themeDecor[theme] ?? "";
  return lineArt(body, decor);
};

const activitySvgs = {
  cars: lineArt(
    `<path d="M200 610C240 500 320 500 350 410S460 330 500 390s85 90 125 0 65-100 100-170" fill="none" stroke-dasharray="18 24"/><path d="M130 650h120m445-430h110"/><path d="M720 380h105l-20-48q-8-22-32-22h-40l-34 44Z"/><circle cx="755" cy="385" r="18"/><circle cx="805" cy="385" r="18"/><g transform="translate(20 370) scale(.28)">${iconArt.rabbit}</g>`,
  ),
  ocean: lineArt(
    `<path d="M85 680q55-45 110 0t110 0 110 0 110 0 110 0 110 0 110 0"/><path d="M110 255q32-96 95 0t95 0 95 0 95 0 95 0 95 0 95 0"/><path d="M165 540q5-78 65-110 60 32 65 110H165Zm210 0q5-78 65-110 60 32 65 110h-130Zm210 0q5-78 65-110 60 32 65 110H585Z"/><path d="M375 245q5-78 65-110 60 32 65 110H375Zm210 0q5-78 65-110 60 32 65 110H585Z"/><rect x="688" y="555" width="115" height="100" rx="12"/><path d="M688 585h115"/>`,
  ),
  sky: lineArt(
    `<path d="M130 530q-48-115 60-150 52-130 178-64 80-83 155-5 130-12 151 102 101 4 92 112-6 62-85 62H213q-70 0-83-57Z"/><path d="M205 600C310 470 420 635 535 500S690 465 750 365" fill="none" stroke-dasharray="16 23"/><path d="M600 265h190m-85-38v80"/><path d="m550 265 72-18 38-72 22 5-18 72 87-15q25 0 33 20-8 18-34 16l-88-4 17 72-21 8-45-77-74 11-26-16Z"/>`,
  ),
  train: lineArt(
    `<path d="M120 430h340q65 0 65 65v75H120Z"/><path d="M120 430V330h150v160H120m150-130h150v130H270"/><circle cx="200" cy="580" r="38"/><circle cx="440" cy="580" r="38"/><path d="M90 650h265m110 0h70"/><path d="M535 650h100m50 0h110" fill="none" stroke-dasharray="16 20"/><path d="M625 650h140"/>`,
  ),
  space: lineArt(
    `<circle cx="250" cy="330" r="85"/><circle cx="455" cy="500" r="125"/><circle cx="670" cy="305" r="68"/><path d="m165 585 18 35 38 6-28 27 7 38-35-18-35 18 7-38-28-27 38-6Zm545 218 15 29 32 5-23 23 6 32-30-15-29 15 5-32-23-23 32-5Z"/><path d="m530 210 14 27 30 5-22 21 5 30-27-14-27 14 5-30-22-21 30-5Z"/>`,
  ),
  forest: lineArt(
    `<g transform="translate(40 50) scale(.35)">${iconArt.pinecone}</g><g transform="translate(320 50) scale(.35)">${iconArt.pinecone}</g><g transform="translate(600 50) scale(.35)">${iconArt.pinecone}</g><g transform="translate(185 355) scale(.35)">${iconArt.pinecone}</g><g transform="translate(465 355) scale(.35)">${iconArt.pinecone}</g><rect x="716" y="576" width="115" height="95" rx="10"/><path d="M716 607h115"/>`,
  ),
};

const books = [
  {
    id: "02-cars",
    theme: "cars",
    number: 2,
    file: "02_Cars_1796065819856.pdf",
    slug: "Kind-Little-Car",
    title: "The Kind Little Car",
    titleAr: "السيارة الصغيرة اللطيفة",
    activityTitle: "Follow the Road",
    activityTitleAr: "اتبع الطريق",
    activityEn: "Trace the road to help Cotton reach the little car.",
    activityAr: "تتبّع الطريق لتساعد قطن على الوصول إلى السيارة.",
    activity: "cars",
    synopsis:
      "Join Julia and Cotton as they care for a kind little car, help their friends, and plant a tree together.",
    synopsisAr:
      "رافقوا جوليا وقطن وهما يعتنيان بسيارة صغيرة لطيفة، ويساعدان أصدقاءهما، ويزرعان شجرة معًا.",
    newScenes: [
      {
        titleEn: "A Garden Gate",
        titleAr: "بوابة الحديقة",
        en: "Together, they rolled through the garden gate with their tiny tree.",
        ar: "مرّوا معًا عبر بوابة الحديقة ومعهم شتلتهم الصغيرة.",
        image: "kdp-cars-scene-11.png",
      },
      {
        titleEn: "A Friendly Signal",
        titleAr: "إشارة طلب المساعدة",
        en: "Julia and Cotton waved to a helpful tow truck near the muddy road.",
        ar: "لوّحت جوليا وقطن لشاحنة السحب قرب الطريق الموحل.",
        image: "kdp-cars-scene-12.png",
      },
    ],
    additionalScenes: [
      { after: 1, titleEn: "Along the Garden Path", titleAr: "على درب الحديقة", en: "The little car rolled slowly while Julia and Cotton walked beside her.", ar: "سارت السيارة الصغيرة بهدوء، ومشت جوليا وقطن بجانبها.", image: "book02-new-01.png" },
      { after: 2, titleEn: "Sparkling Windows", titleAr: "نوافذ لامعة", en: "Cotton dried the windows as Julia polished a bright headlight.", ar: "جفّف قطن النوافذ بينما لمّعت جوليا مصباحًا.", image: "book02-new-02.png" },
      { after: 3, titleEn: "A Sunny Garden Plan", titleAr: "خطة الحديقة المشمسة", en: "They chose a sunny spot for the little tree.", ar: "اختاروا مكانًا مشمسًا لشتلتهم الصغيرة.", image: "book02-new-03.png" },
      { after: 5, titleEn: "Over the Little Bridge", titleAr: "فوق الجسر الصغير", en: "They crossed a small bridge on the way to the garden.", ar: "عبروا جسرًا صغيرًا في طريقهم إلى الحديقة.", image: "book02-new-04.png" },
      { after: 6, titleEn: "Ducklings Reach the Pond", titleAr: "البطّات تصل إلى البركة", en: "The duck family reached the pond while the car waited.", ar: "وصلت عائلة البط إلى البركة، وانتظرت السيارة.", image: "book02-new-05.png" },
      { after: 8, titleEn: "Back on the Road", titleAr: "عدنا إلى الطريق", en: "The tow truck gently pulled the little car onto firm ground.", ar: "سحبت شاحنة السحب السيارة الصغيرة برفق إلى أرض ثابتة.", image: "book02-new-06.png" },
      { after: 9, titleEn: "Watering Day", titleAr: "يوم السقي", en: "Julia and Cotton watered their tree together.", ar: "سقت جوليا وقطن شجرتهما معًا.", image: "book02-new-07.png" },
      { after: 10, titleEn: "A Thank-You Picnic", titleAr: "نزهة شكر", en: "The friends shared a picnic beneath the growing tree.", ar: "تقاسم الأصدقاء نزهة تحت الشجرة النامية.", image: "book02-new-08.png" },
    ],
    characterPage: {
      titleEn: "Julia and Cotton",
      titleAr: "جوليا وقطن",
      en: "Ready for another little-car adventure!",
      ar: "مستعدان لمغامرة جديدة مع السيارة الصغيرة!",
      image: "book02-characters.png",
    },
    pageReplacements: [
      {
        sourcePdfPage: 4,
        titleEn: "Ready to Roll",
        titleAr: "جاهزة للانطلاق",
        en: "Julia pumped a soft tire while Cotton cheered.",
        ar: "نفخت جوليا إطارًا ليّنًا، وصفّق قطن فرحًا.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/cars-ready-roll-garden.png",
      },
      {
        sourcePdfPage: 5,
        titleEn: "A Growing Gift",
        titleAr: "هدية تنمو",
        en: "They packed a little tree for their friends’ garden.",
        ar: "حملا شتلة صغيرة لزراعتها في حديقة الأصدقاء.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/cars-tree-at-gate.png",
      },
      {
        sourcePdfPage: 9,
        titleEn: "Help on Wheels",
        titleAr: "مساعدة على عجلات",
        en: "A friendly tow truck came to help the little car.",
        ar: "جاءت شاحنة سحب ودودة لمساعدة السيارة الصغيرة.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/cars-help-on-wheels-clear.png",
      },
    ],
  },
  {
    id: "03-ocean",
    theme: "ocean",
    number: 3,
    file: "03_Ocean_1796065819856.pdf",
    slug: "Little-Turtle-Journey",
    title: "The Little Turtle’s Journey",
    titleAr: "رحلة السلحفاة الصغيرة",
    activityTitle: "Count the Shells",
    activityTitleAr: "عُدّ الأصداف",
    activityEn: "Count the shells and write the total in the box.",
    activityAr: "عُدّ الأصداف واكتب المجموع في المربع.",
    activity: "ocean",
    synopsis:
      "Julia and Cotton meet a tiny turtle by the sea and discover shells, gentle waves, and friendly ocean animals.",
    synopsisAr:
      "تلتقي جوليا وقطن بسلحفاة صغيرة قرب البحر، وتكتشفان الأصداف والأمواج الهادئة وأصدقاء البحر.",
    newScenes: [
      {
        titleEn: "A Starfish Guide",
        titleAr: "نجمة بحر مرشدة",
        en: "A friendly starfish showed the little turtle a quiet tide pool.",
        ar: "أرشدت نجمة بحر ودودة السلحفاة الصغيرة إلى بركة هادئة.",
        image: "kdp-ocean-scene-11.png",
      },
      {
        titleEn: "A Bubble Trail",
        titleAr: "درب الفقاعات",
        en: "They followed the bubbles with the dolphin and their tiny turtle friend.",
        ar: "تبعوا الفقاعات مع الدلفين وصديقتهم السلحفاة الصغيرة.",
        image: "kdp-ocean-scene-12.png",
      },
    ],
    additionalScenes: [
      { after: 1, titleEn: "A Shallow Splash", titleAr: "رذاذ لطيف", en: "The tiny turtle dipped her toes into a calm tide pool.", ar: "غمرت السلحفاة الصغيرة قدميها في بركة هادئة.", image: "book03-new-01.png" },
      { after: 2, titleEn: "A Star in the Sand", titleAr: "نجمة على الرمل", en: "Julia and Cotton spotted a small starfish beside the tracks.", ar: "رأت جوليا وقطن نجمة بحر صغيرة بجانب الآثار.", image: "book03-new-02.png" },
      { after: 3, titleEn: "A Tiny Sandcastle", titleAr: "قلعة رملية صغيرة", en: "They made a little sandcastle decorated with empty shells.", ar: "صنعوا قلعة رملية صغيرة وزينوها بأصداف فارغة.", image: "book03-new-03.png" },
      { after: 5, titleEn: "A Quiet Cove", titleAr: "خليج هادئ", en: "They waited in a sheltered cove while a gentle wave passed.", ar: "انتظروا في خليج هادئ حتى مرّت موجة لطيفة.", image: "book03-new-04.png" },
      { after: 6, titleEn: "Fish in the Seaweed", titleAr: "أسماك بين الأعشاب", en: "The small turtle swam beside a few fish and seaweed.", ar: "سبحت السلحفاة الصغيرة قرب أسماك وأعشاب بحرية.", image: "book03-new-05.png" },
      { after: 8, titleEn: "Swimming with Family", titleAr: "السباحة مع العائلة", en: "The little turtle swam close beside her family.", ar: "سبحت السلحفاة الصغيرة بالقرب من عائلتها.", image: "book03-new-06.png" },
      { after: 9, titleEn: "Friends Around the Coral", titleAr: "أصدقاء حول المرجان", en: "Sea friends gathered gently around a coral garden.", ar: "اجتمع أصدقاء البحر بهدوء حول حديقة المرجان.", image: "book03-new-07.png" },
      { after: 10, titleEn: "Home in the Blue Sea", titleAr: "العودة إلى البحر الأزرق", en: "The tiny turtle reached home as Julia and Cotton waved from shore.", ar: "عادت السلحفاة الصغيرة إلى بيتها ولوّحت لها جوليا وقطن من الشاطئ.", image: "book03-new-08.png" },
    ],
    characterPage: {
      titleEn: "Julia, Cotton, and the Little Turtle",
      titleAr: "جوليا وقطن والسلحفاة الصغيرة",
      en: "A seaside day with their tiny turtle friend.",
      ar: "يوم على الشاطئ مع صديقتهما السلحفاة الصغيرة.",
      image: "book03-characters.png",
    },
  },
  {
    id: "04-sky",
    theme: "sky",
    number: 4,
    file: "04_Sky_1796065819856.pdf",
    slug: "Adventure-in-the-Sky",
    title: "Adventure in the Sky",
    titleAr: "مغامرة في السماء",
    activityTitle: "Trace the Flight Path",
    activityTitleAr: "تتبّع مسار الطائرة",
    activityEn: "Trace the dotted path through the clouds.",
    activityAr: "تتبّع الخط المنقّط بين الغيوم.",
    activity: "sky",
    synopsis:
      "Fly with Julia and Cotton on a gentle trip above the clouds, with a kind captain and a rainbow view.",
    synopsisAr:
      "حلّقوا مع جوليا وقطن في رحلة هادئة فوق الغيوم، مع قبطان لطيف وإطلالة على قوس قزح.",
    newScenes: [
      {
        titleEn: "The Flight Plan",
        titleAr: "خطة الرحلة",
        en: "The bear captain showed Julia and Cotton the route before takeoff.",
        ar: "عرض القبطان الدبّ على جوليا وقطن مسار الرحلة قبل الإقلاع.",
        image: "book04-plane-flight-plan.png",
      },
      {
        titleEn: "Above the Clouds",
        titleAr: "فوق الغيوم",
        en: "Their little passenger jet glided above the clouds toward a rainbow.",
        ar: "حلّقت طائرتهما الصغيرة فوق الغيوم باتجاه قوس قزح.",
        image: "book04-plane-rainbow.png",
      },
    ],
    additionalScenes: [
      { after: 1, titleEn: "Wave to the Ground Crew", titleAr: "تحية لطاقم الأرض", en: "Julia and Cotton waved as the ground crew prepared the small jet.", ar: "لوّحت جوليا وقطن لطاقم المطار وهو يجهّز الطائرة الصغيرة.", image: "book04-plane-ground-crew.png" },
      { after: 2, titleEn: "Waiting at the Gate", titleAr: "انتظار عند البوابة", en: "They watched their passenger jet from the airport gate.", ar: "شاهدا طائرة الركاب من بوابة المطار.", image: "book04-plane-gate.png" },
      { after: 3, titleEn: "A Peek in the Cockpit", titleAr: "نظرة إلى قمرة القيادة", en: "The kind bear captain showed them the cockpit before boarding.", ar: "أراهما القبطان الدبّ اللطيف قمرة القيادة قبل الصعود.", image: "book04-cockpit-bear.png" },
      { after: 5, titleEn: "Climbing into the Sky", titleAr: "صعود إلى السماء", en: "Julia and Cotton watched a small passenger jet rise above the runway.", ar: "شاهدت جوليا وقطن طائرة ركاب صغيرة وهي ترتفع فوق المدرج.", image: "book04-plane-climb.png" },
      { after: 6, titleEn: "A Calm Cloud Passage", titleAr: "عبور هادئ بين الغيوم", en: "The little passenger jet glided between broad, soft clouds.", ar: "انزلقت طائرة الركاب الصغيرة بين غيوم واسعة وهادئة.", image: "book04-plane-clouds.png" },
      { after: 8, titleEn: "A River from Above", titleAr: "نهر من الأعلى", en: "They saw a winding river and tiny fields below.", ar: "شاهدا نهرًا متعرجًا وحقولًا صغيرة في الأسفل.", image: "book04-new-06.png" },
      { after: 9, titleEn: "Wheels Touch Down", titleAr: "ملامسة العجلات للأرض", en: "Julia and Cotton watched a small passenger jet land gently.", ar: "شاهدت جوليا وقطن طائرة ركاب صغيرة وهي تهبط برفق.", image: "book04-plane-touchdown.png" },
      { after: 10, titleEn: "One Last Wave", titleAr: "تلويحة أخيرة", en: "Julia and Cotton waved goodbye to their bear captain beside the jet.", ar: "لوّحت جوليا وقطن مودّعين القبطان الدبّ بجانب الطائرة.", image: "book04-plane-last-wave.png" },
    ],
    characterPage: {
      titleEn: "Julia and Cotton",
      titleAr: "جوليا وقطن",
      en: "Ready to fly on another gentle adventure!",
      ar: "مستعدان للتحليق في مغامرة هادئة جديدة!",
      image: "book04-plane-characters.png",
    },
    pageReplacements: [
      {
        sourcePdfPage: 2,
        titleEn: "A Day to Fly",
        titleAr: "يوم للطيران",
        en: "Julia and Cotton arrive at the little airport.",
        ar: "وصلت جوليا وقطن إلى المطار الصغير.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/book04-plane-arrival.png",
      },
      {
        sourcePdfPage: 4,
        titleEn: "Hello, Captain!",
        titleAr: "مرحبًا أيها القبطان",
        en: "A kind captain welcomes them aboard.",
        ar: "رحّب بهما قبطان لطيف على متن الطائرة.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/book04-plane-boarding.png",
      },
      {
        sourcePdfPage: 6,
        titleEn: "Up We Go",
        titleAr: "نحو السماء",
        en: "The airplane lifts gently into the sky.",
        ar: "ارتفعت الطائرة بهدوء نحو السماء.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/book04-plane-takeoff.png",
      },
      {
        sourcePdfPage: 9,
        titleEn: "Tiny Houses Below",
        titleAr: "بيوت صغيرة في الأسفل",
        en: "Houses and hills look tiny from above.",
        ar: "بدت البيوت والتلال صغيرة من الأعلى.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/book04-plane-houses.png",
      },
      {
        sourcePdfPage: 10,
        titleEn: "A Gentle Landing",
        titleAr: "هبوط هادئ",
        en: "The captain brings them safely to land.",
        ar: "هبط القبطان بهما بسلام.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/book04-unified-plane-gentle-landing.png",
      },
      {
        sourcePdfPage: 11,
        titleEn: "Thank You, Captain",
        titleAr: "شكرًا أيها القبطان",
        en: "They thank the captain for a wonderful flight.",
        ar: "شكرت جوليا وقطن القبطان على الرحلة الجميلة.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/book04-plane-thank-you.png",
      },
    ],
  },
  {
    id: "05-train",
    theme: "train",
    number: 5,
    file: "05_Train_1796065819856.pdf",
    slug: "Train-Journey",
    title: "A Train Journey",
    titleAr: "رحلة بالقطار",
    activityTitle: "Complete the Tracks",
    activityTitleAr: "أكمل السكة",
    activityEn: "Draw the missing rails to help the train continue.",
    activityAr: "ارسم القضبان الناقصة ليتابع القطار طريقه.",
    activity: "train",
    synopsis:
      "Ride with Julia and Cotton past flower fields, a river, a tunnel, and the little garden station.",
    synopsisAr:
      "اركبوا مع جوليا وقطن مرورًا بحقول الأزهار والنهر والنفق ومحطة الحديقة الصغيرة.",
    newScenes: [
      {
        titleEn: "The Whistle Sounds",
        titleAr: "صوت الصفّارة",
        en: "The train gave a friendly whistle before leaving the station.",
        ar: "أطلق القطار صفّارة ودودة قبل مغادرة المحطة.",
        image: "kdp-train-scene-11.png",
      },
      {
        titleEn: "Windmill Fields",
        titleAr: "حقول الطاحونة",
        en: "The train rolled past a windmill and wide flower fields.",
        ar: "مرّ القطار بجانب طاحونة هواء وحقول أزهار واسعة.",
        image: "kdp-train-scene-12.png",
      },
    ],
    additionalScenes: [
      { after: 1, titleEn: "The Station Bell", titleAr: "جرس المحطة", en: "The station bell rang as the train arrived.", ar: "رنّ جرس المحطة عند وصول القطار.", image: "book05-new-01.png" },
      { after: 2, titleEn: "Tickets, Please", titleAr: "التذاكر من فضلك", en: "The conductor checked their tickets with a friendly smile.", ar: "فحص المحصّل تذكرتيهما بابتسامة ودودة.", image: "book05-new-02.png" },
      { after: 3, titleEn: "A Wave from the Window", titleAr: "تلويحة من النافذة", en: "Julia and Cotton waved as the train began to move.", ar: "لوّحت جوليا وقطن مع بدء القطار في الحركة.", image: "book05-new-03.png" },
      { after: 5, titleEn: "A Sheep in the Meadow", titleAr: "خروف في المرعى", en: "A gentle sheep watched the train pass the flower fields.", ar: "راقب خروف لطيف القطار وهو يمر بحقول الأزهار.", image: "book05-new-04.png" },
      { after: 6, titleEn: "Ducks Below the Bridge", titleAr: "بطّات أسفل الجسر", en: "The ducks paddled safely below while the train crossed above.", ar: "سبحت البطّات بأمان أسفل الجسر بينما عبر القطار أعلاه.", image: "book05-new-05.png" },
      { after: 8, titleEn: "The Hilltop View", titleAr: "إطلالة من قمة التل", en: "Julia and Cotton admired the hills from the train window.", ar: "تأملت جوليا وقطن التلال من نافذة القطار.", image: "book05-new-06.png" },
      { after: 9, titleEn: "Garden Station Friends", titleAr: "أصدقاء محطة الحديقة", en: "They met a gardener beside the little garden station.", ar: "التقيا ببستاني قرب محطة الحديقة الصغيرة.", image: "book05-new-07.png" },
      { after: 10, titleEn: "The Ride Home", titleAr: "رحلة العودة", en: "They boarded the train home after their picnic.", ar: "استقلا القطار عائدين إلى المنزل بعد النزهة.", image: "book05-new-08.png" },
    ],
    characterPage: {
      titleEn: "Julia and Cotton",
      titleAr: "جوليا وقطن",
      en: "All aboard for another train adventure!",
      ar: "هيا إلى رحلة قطار جديدة!",
      image: "book05-characters.png",
    },
    pageReplacements: [
      {
        sourcePdfPage: 2,
        titleEn: "At the Station",
        titleAr: "في المحطة",
        en: "Julia and Cotton arrive for their train adventure.",
        ar: "وصلت جوليا وقطن إلى المحطة لبدء رحلتهما.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/train-station-simple.png",
      },
      {
        sourcePdfPage: 3,
        titleEn: "Two Little Tickets",
        titleAr: "تذكرتان صغيرتان",
        en: "They buy two tickets to the hilltop garden.",
        ar: "اشتريا تذكرتين إلى حديقة التل.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/train-tickets-simple.png",
      },
      {
        sourcePdfPage: 4,
        titleEn: "All Aboard",
        titleAr: "هيا نركب",
        en: "A friendly conductor welcomes them aboard.",
        ar: "رحّب بهما محصّل التذاكر عند باب العربة.",
        image: "generated-artifacts/kdp-books-02-07-original-style/generated-images/train-boarding-simple.png",
      },
    ],
  },
  {
    id: "06-space",
    theme: "space",
    number: 6,
    file: "06_Space_1796065819856.pdf",
    slug: "Journey-to-Space",
    title: "A Journey to Space",
    titleAr: "رحلة إلى الفضاء",
    activityTitle: "Circle the Planets",
    activityTitleAr: "ضع دائرة حول الكواكب",
    activityEn: "Circle the planets among the stars.",
    activityAr: "ضع دائرة حول الكواكب بين النجوم.",
    activity: "space",
    synopsis:
      "Blast off with Julia and Cotton to visit the Moon, Saturn, a friendly satellite, and a little rover.",
    synopsisAr:
      "انطلقوا مع جوليا وقطن لزيارة القمر وزحل وقمر صناعي ودود وعربة صغيرة.",
    newScenes: [
      {
        titleEn: "Ready for the Moon",
        titleAr: "استعداد للهبوط على القمر",
        en: "Their little rocket floated gently toward the Moon.",
        ar: "اقترب صاروخهما الصغير بهدوء من القمر.",
        image: "kdp-space-scene-11.png",
      },
      {
        titleEn: "A Comet’s Trail",
        titleAr: "أثر المذنب",
        en: "A friendly comet left a sparkling trail outside their window.",
        ar: "ترك مذنب ودود أثرًا لامعًا خارج نافذتهما.",
        image: "kdp-space-scene-12.png",
      },
    ],
    additionalScenes: [
      { after: 1, titleEn: "Space Suits Ready", titleAr: "بدلات الفضاء جاهزة", en: "Julia and Cotton put on their space suits beside the rocket.", ar: "ارتدت جوليا وقطن بدلات الفضاء قرب الصاروخ.", image: "book06-new-01.png" },
      { after: 2, titleEn: "Pointing to the Moon", titleAr: "الإشارة إلى القمر", en: "They followed the Moon on their star map.", ar: "حدّدت جوليا وقطن موقع القمر على خريطتهما النجمية.", image: "book06-new-02.png" },
      { after: 3, titleEn: "Hello, Earth", titleAr: "مرحبًا يا أرض", en: "They waved to Earth from their rocket window.", ar: "لوّحت جوليا وقطن لكوكب الأرض من نافذة الصاروخ.", image: "book06-new-03.png" },
      { after: 5, titleEn: "A Gentle Moon Walk", titleAr: "نزهة هادئة على القمر", en: "They walked carefully across the Moon and left tiny footprints.", ar: "سارا بحذر على القمر وتركا آثارًا صغيرة.", image: "book06-new-04.png" },
      { after: 6, titleEn: "The Rover Finds a Rock", titleAr: "العربة تعثر على صخرة", en: "The little rover found a round Moon rock for them to see.", ar: "عثرت العربة الصغيرة على صخرة قمرية مستديرة ليرياها.", image: "book06-new-05.png" },
      { after: 8, titleEn: "Waving to the Planets", titleAr: "تلويح للكواكب", en: "They waved as the planets shone along their way home.", ar: "لوّحت جوليا وقطن للكواكب اللامعة في طريق العودة.", image: "book06-new-06.png" },
      { after: 9, titleEn: "Home Comes into View", titleAr: "الأرض تظهر من بعيد", en: "Their rocket turned toward Earth for the gentle trip home.", ar: "اتجه صاروخهما نحو الأرض في رحلة العودة الهادئة.", image: "book06-new-07.png" },
      { after: 10, titleEn: "A Safe Landing", titleAr: "هبوط آمن", en: "They landed safely and waved beside their rocket.", ar: "هبطت جوليا وقطن بأمان ولوّحا بجانب الصاروخ.", image: "book06-new-08.png" },
    ],
    characterPage: {
      titleEn: "Julia and Cotton",
      titleAr: "جوليا وقطن",
      en: "Ready to explore the stars again!",
      ar: "مستعدان لاستكشاف النجوم من جديد!",
      image: "book06-characters.png",
    },
  },
  {
    id: "07-forest",
    theme: "forest",
    number: 7,
    file: "07_Forest_1796065819856.pdf",
    slug: "Forest-Journey",
    title: "A Forest Journey",
    titleAr: "رحلة في الغابة",
    activityTitle: "Count the Pinecones",
    activityTitleAr: "عُدّ أكواز الصنوبر",
    activityEn: "Count the pinecones and write the total in the box.",
    activityAr: "عُدّ أكواز الصنوبر واكتب المجموع في المربع.",
    activity: "forest",
    synopsis:
      "Walk with Julia and Cotton beneath tall trees, meet forest friends, and enjoy a quiet picnic.",
    synopsisAr:
      "سيروا مع جوليا وقطن تحت الأشجار العالية، وتعرّفوا على أصدقاء الغابة، واستمتعوا بنزهة هادئة.",
    newScenes: [
      {
        titleEn: "A Squirrel Shares",
        titleAr: "السنجاب يشارك",
        en: "A little squirrel shared an acorn beneath the giant tree.",
        ar: "شاركهما سنجاب صغير حبة بلوط تحت الشجرة العملاقة.",
        image: "kdp-forest-scene-11.png",
      },
      {
        titleEn: "A Leafy Rest",
        titleAr: "استراحة بين الأوراق",
        en: "Julia and Cotton rested with a gentle deer under a leafy tree.",
        ar: "استراحت جوليا وقطن مع غزال لطيف تحت شجرة مورقة.",
        image: "kdp-forest-scene-12.png",
      },
    ],
    additionalScenes: [
      { after: 1, titleEn: "A Bird Above the Path", titleAr: "طائر فوق الدرب", en: "A little bird sang from a low branch as they walked.", ar: "غنّى طائر صغير من غصن منخفض وهما يسيران.", image: "book07-new-01.png" },
      { after: 2, titleEn: "A Nest in the Hollow", titleAr: "عش في تجويف الشجرة", en: "They noticed a nest safely tucked inside the old tree.", ar: "لاحظا عشًا آمنًا داخل الشجرة القديمة.", image: "book07-new-02.png" },
      { after: 3, titleEn: "Crossing Stepping Stones", titleAr: "عبور حجارة الجدول", en: "Julia and Cotton crossed the shallow stream on stepping stones.", ar: "عبرت جوليا وقطن الجدول الضحل فوق حجارة العبور.", image: "book07-new-03.png" },
      { after: 5, titleEn: "A Ferny Archway", titleAr: "قوس من السرخس", en: "They walked beneath a leafy arch between the tall ferns.", ar: "سارا تحت قوس مورق بين نباتات السرخس الطويلة.", image: "book07-new-04.png" },
      { after: 6, titleEn: "A Leaf Shelter", titleAr: "مأوى من ورقة", en: "They shared a broad leaf for shelter from a gentle drizzle.", ar: "تقاسما ورقة عريضة تقيهما رذاذ المطر الخفيف.", image: "book07-new-05.png" },
      { after: 8, titleEn: "The Forest Basket", titleAr: "سلة الغابة", en: "They placed a few pinecones and leaves in their basket.", ar: "وضعا بعض أكواز الصنوبر والأوراق في سلتهما.", image: "book07-new-06.png" },
      { after: 9, titleEn: "A Picnic Visitor", titleAr: "زائر النزهة", en: "A tiny hedgehog greeted them beside the picnic blanket.", ar: "رحّب بهما قنفذ صغير بجانب بساط النزهة.", image: "book07-new-07.png" },
      { after: 10, titleEn: "A Sunset Wave", titleAr: "تلويحة عند الغروب", en: "Julia and Cotton waved as the forest path glowed in the evening.", ar: "لوّحت جوليا وقطن بينما أضاء درب الغابة بضوء المساء.", image: "book07-new-08.png" },
    ],
    characterPage: {
      titleEn: "Julia and Cotton",
      titleAr: "جوليا وقطن",
      en: "Ready for another walk in the woods!",
      ar: "مستعدان لنزهة جديدة في الغابة!",
      image: "book07-characters.png",
    },
    pageReplacements: [
      {
        sourcePdfPage: 5,
        titleEn: "A Little Stream",
        titleAr: "جدول صغير",
        en: "They float a leaf boat along a quiet stream.",
        ar: "أطلقت جوليا وقطن قاربًا من ورقة في جدول هادئ.",
        image: "artifacts/mockup-sandbox/public/images/forest-book7-page-04-cotton.png",
      },
      {
        sourcePdfPage: 9,
        titleEn: "Pinecone Hunt",
        titleAr: "البحث عن كوز الصنوبر",
        en: "They find pinecones and leaves for their nature basket.",
        ar: "جمعت جوليا وقطن أكواز الصنوبر والأوراق في سلتهما.",
        image: "artifacts/mockup-sandbox/public/images/forest-book7-page-08.png",
        frame: true,
      },
    ],
  },
];

function activityMarkup(book) {
  return `
    <article class="sheet">
      <div class="copy">
        <h2>${escapeHtml(book.activityTitle)}</h2>
        <h3 lang="ar" dir="rtl">${escapeHtml(book.activityTitleAr)}</h3>
        <p>${escapeHtml(book.activityEn)}</p>
        <p lang="ar" dir="rtl">${escapeHtml(book.activityAr)}</p>
      </div>
      <div class="art">${activitySvgs[book.activity]}</div>
    </article>`;
}

function pageMarkup(page, artMarkup) {
  return `
    <article class="sheet">
      <div class="copy">
        <h2>${escapeHtml(page.titleEn)}</h2>
        <h3 lang="ar" dir="rtl">${escapeHtml(page.titleAr)}</h3>
        <p>${escapeHtml(page.en)}</p>
        <p lang="ar" dir="rtl">${escapeHtml(page.ar)}</p>
      </div>
      <div class="art">${artMarkup}</div>
    </article>`;
}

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

function coverMarkup(book, coverFront) {
  return `<!doctype html>
  <html lang="en"><head><meta charset="utf-8">
  <title>Julia &amp; Cotton — Book ${book.number} — Full Wrap Cover</title>
  <style>${fontCss}${coverCss}</style></head>
  <body><main class="wrap">
    <section class="back">
      <p class="back-series">JULIA &amp; COTTON · جوليا وقطن</p>
      <h1>${escapeHtml(book.title)}</h1>
      <p>${escapeHtml(book.synopsis)}</p>
      <p lang="ar" dir="rtl">${escapeHtml(book.synopsisAr)}</p>
      <div class="barcode" aria-label="Reserved barcode area"></div>
    </section>
    <div class="spine" aria-hidden="true"></div>
    <img class="front" src="${fileUrl(coverFront)}" alt="Original cover artwork">
  </main></body></html>`;
}

function makeCover(book, sourcePdf, bookDir, htmlDir, assetDir) {
  const renderPrefix = path.join(assetDir, "front-render");
  run("pdftoppm", [
    "-png", "-r", "300", "-f", "1", "-l", "1", sourcePdf, renderPrefix,
  ]);
  const renderName = readdirSync(assetDir)
    .filter((name) => name.startsWith("front-render-") && name.endsWith(".png"))
    .sort()[0];
  if (!renderName) throw new Error(`Could not render cover for book ${book.number}.`);
  const frontBleed = path.join(assetDir, "original-front-cover-with-bleed.png");
  run("magick", [
    path.join(assetDir, renderName),
    "-fuzz", "2%", "-trim", "+repage", "-filter", "Lanczos",
    "-resize", "2574x3600^", "-gravity", "center",
    "-extent", "2574x3600", "-strip", frontBleed,
  ]);
  const htmlPath = path.join(htmlDir, "full-wrap-cover.html");
  const pdfPath = path.join(
    bookDir,
    `Julia-Cotton-Book-${book.number}-${book.slug}-Full-Wrap-Cover.pdf`,
  );
  writeFileSync(htmlPath, coverMarkup(book, frontBleed), "utf8");
  printPdf(htmlPath, pdfPath, `book-${book.number}-cover`);
  return pdfPath;
}

function buildOneBook(book) {
  const sourcePdf = path.join(root, "attached_assets", book.file);
  if (!existsSync(sourcePdf)) {
    throw new Error(`Missing source PDF for book ${book.number}: ${sourcePdf}`);
  }
  const bookDir = path.join(outputRoot, `book-${String(book.number).padStart(2, "0")}`);
  const assetDir = path.join(bookDir, "assets");
  const htmlDir = path.join(bookDir, "html");
  const sourcePagesDir = path.join(bookDir, "source-pages");
  const additionPagesDir = path.join(bookDir, "addition-pages");
  const replacementPagesDir = path.join(bookDir, "replacement-pages");
  for (const dir of [
    bookDir,
    assetDir,
    htmlDir,
    sourcePagesDir,
    additionPagesDir,
    replacementPagesDir,
  ]) {
    mkdirSync(dir, { recursive: true });
  }

  if (book.additionalScenes.length !== 8 || !book.characterPage) {
    throw new Error(`Book ${book.number} must have eight new story scenes and a character page.`);
  }
  const addedScenes = [...book.newScenes, ...book.additionalScenes];
  const addedArt = [];
  for (let index = 0; index < addedScenes.length; index += 1) {
    const scene = addedScenes[index];
    const source = path.join(generatedRoot, scene.image);
    const destination = path.join(
      assetDir,
      `added-story-scene-${String(index + 1).padStart(2, "0")}.png`,
    );
    if (!existsSync(source)) throw new Error(`Missing illustration: ${source}`);
    run("magick", [
      source, "-colorspace", "Gray", "-filter", "Lanczos",
      "-resize", storyArtSize, "-threshold", "86%", "-type", "bilevel",
      "-strip", destination,
    ]);
    addedArt.push(destination);
  }
  const characterSource = path.join(generatedRoot, book.characterPage.image);
  const characterArt = path.join(assetDir, "character-coloring-page.png");
  if (!existsSync(characterSource)) {
    throw new Error(`Missing character-page illustration: ${characterSource}`);
  }
  run("magick", [
    characterSource, "-colorspace", "Gray", "-filter", "Lanczos",
    "-resize", storyArtSize, "-threshold", "86%", "-type", "bilevel",
    "-strip", characterArt,
  ]);

  const additionHtml = `<!doctype html>
  <html lang="en"><head><meta charset="utf-8">
  <title>Julia &amp; Cotton — ${escapeHtml(book.title)} — Added Pages</title>
  <style>${fontCss}${originalStyleCss}</style></head><body>
  ${activityMarkup(book)}
  ${addedScenes.map((scene, index) =>
    pageMarkup(
      scene,
      `<img src="${fileUrl(addedArt[index])}" alt="${escapeHtml(scene.titleEn)}">`,
    )).join("\n")}
  ${pageMarkup(
    book.characterPage,
    `<img src="${fileUrl(characterArt)}" alt="${escapeHtml(book.characterPage.titleEn)}">`,
  )}
  </body></html>`;
  const additionHtmlPath = path.join(htmlDir, "additions.html");
  const additionPdf = path.join(bookDir, "additions.pdf");
  writeFileSync(additionHtmlPath, additionHtml, "utf8");
  printPdf(additionHtmlPath, additionPdf, `book-${book.number}-additions`);

  const replacementArt = [];
  for (let index = 0; index < (book.pageReplacements ?? []).length; index += 1) {
    const replacement = book.pageReplacements[index];
    const source = path.resolve(root, replacement.image);
    const destination = path.join(
      assetDir,
      `replacement-${String(index + 1).padStart(2, "0")}.png`,
    );
    if (!existsSync(source)) {
      throw new Error(`Missing replacement illustration: ${source}`);
    }
    run("magick", [
      source, "-colorspace", "Gray", "-filter", "Lanczos",
      "-resize", storyArtSize, "-threshold", "86%", "-type", "bilevel",
      "-strip", destination,
    ]);
    if (replacement.frame) {
      const framed = path.join(
        assetDir,
        `replacement-${String(index + 1).padStart(2, "0")}-framed.png`,
      );
      run("magick", [
        destination,
        "-stroke", "#111",
        "-strokewidth", "18",
        "-fill", "none",
        "-draw", "rectangle 72,72 2408,2408",
        "-type", "bilevel",
        framed,
      ]);
      copyFileSync(framed, destination);
    }
    replacementArt.push(destination);
  }

  let replacementPdf;
  if ((book.pageReplacements ?? []).length > 0) {
    const replacementHtml = `<!doctype html>
    <html lang="en"><head><meta charset="utf-8">
    <title>Julia &amp; Cotton — ${escapeHtml(book.title)} — Updated Artwork</title>
    <style>${fontCss}${originalStyleCss}</style></head><body>
    ${book.pageReplacements.map((page, index) =>
      pageMarkup(
        page,
        `<img src="${fileUrl(replacementArt[index])}" alt="${escapeHtml(page.titleEn)}">`,
      )).join("\n")}
    </body></html>`;
    const replacementHtmlPath = path.join(htmlDir, "updated-artwork.html");
    replacementPdf = path.join(bookDir, "updated-artwork.pdf");
    writeFileSync(replacementHtmlPath, replacementHtml, "utf8");
    printPdf(replacementHtmlPath, replacementPdf, `book-${book.number}-art-updates`);
    run("pdfseparate", [
      "-f", "1",
      "-l", String(book.pageReplacements.length),
      replacementPdf,
      path.join(replacementPagesDir, "replacement-%d.pdf"),
    ]);
  }

  run("pdfseparate", [
    "-f", "1", "-l", "13", sourcePdf,
    path.join(sourcePagesDir, "original-%d.pdf"),
  ]);
  run("pdfseparate", [
    "-f", "1", "-l", "12", additionPdf,
    path.join(additionPagesDir, "addition-%d.pdf"),
  ]);
  const originalPage = (page) => path.join(sourcePagesDir, `original-${page}.pdf`);
  const additionPage = (page) => path.join(additionPagesDir, `addition-${page}.pdf`);
  const replacementPageMap = new Map(
    (book.pageReplacements ?? []).map((page, index) => [
      page.sourcePdfPage,
      path.join(replacementPagesDir, `replacement-${index + 1}.pdf`),
    ]),
  );
  const sourcePage = (page) => replacementPageMap.get(page) ?? originalPage(page);
  const addedStoryPageByPosition = new Map(
    book.additionalScenes.map((scene, index) => [
      scene.after,
      additionPage(book.newScenes.length + index + 2),
    ]),
  );
  const order = [additionPage(1)];
  for (let storyNumber = 1; storyNumber <= 10; storyNumber += 1) {
    order.push(sourcePage(storyNumber + 1));
    if (storyNumber === 4) order.push(additionPage(2));
    if (storyNumber === 7) order.push(additionPage(3));
    if (addedStoryPageByPosition.has(storyNumber)) {
      order.push(addedStoryPageByPosition.get(storyNumber));
    }
  }
  order.push(additionPage(12), originalPage(12), originalPage(13));
  const interiorPdf = path.join(
    bookDir,
    `Julia-Cotton-Book-${book.number}-${book.slug}-Interior.pdf`,
  );
  run("pdfunite", [...order, interiorPdf]);
  if (book.id === "04-sky") {
    const frameHtmlPath = path.join(htmlDir, "interior-page-frame.html");
    const framePdfPath = path.join(bookDir, "interior-page-frame.pdf");
    const cleanedInteriorPdf = path.join(bookDir, "interior-cleaned.pdf");
    const framedInteriorPdf = path.join(bookDir, "interior-framed.pdf");
    writeFileSync(
      frameHtmlPath,
      `<!doctype html>
      <html lang="en"><head><meta charset="utf-8">
      <title>Julia &amp; Cotton — Book 4 — Page Frame</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        html, body { margin: 0; padding: 0; width: 210mm; height: 297mm; }
        .page-frame {
          position: absolute;
          left: 8mm;
          top: 8mm;
          width: 194mm;
          height: 281mm;
          border: 1pt solid #111;
          box-sizing: border-box;
        }
      </style></head>
      <body><div class="page-frame" aria-hidden="true"></div></body></html>`,
      "utf8",
    );
    printPdf(frameHtmlPath, framePdfPath, "book-4-page-frame");
    run("mutool", ["clean", interiorPdf, cleanedInteriorPdf]);
    rmSync(framedInteriorPdf, { force: true });
    run("qpdf", [
      "--overlay",
      framePdfPath,
      "--repeat=1",
      "--",
      cleanedInteriorPdf,
      framedInteriorPdf,
    ]);
    renameSync(framedInteriorPdf, interiorPdf);
    rmSync(cleanedInteriorPdf, { force: true });
  }
  const coverPdf = makeCover(book, sourcePdf, bookDir, htmlDir, assetDir);

  const interiorInfo = readText("pdfinfo", [interiorPdf]);
  const coverInfo = readText("pdfinfo", [coverPdf]);
  const interiorPages = Number(interiorInfo.match(/^Pages:\s+(\d+)/m)?.[1]);
  const coverPages = Number(coverInfo.match(/^Pages:\s+(\d+)/m)?.[1]);
  if (interiorPages !== totalInteriorPages) {
    throw new Error(`Book ${book.number}: expected 24 interior pages, found ${interiorPages}.`);
  }
  if (coverPages !== 1) {
    throw new Error(`Book ${book.number}: expected one full-wrap cover page, found ${coverPages}.`);
  }
  if (!/^Page size:.*\(A4\)/m.test(interiorInfo)) {
    throw new Error(`Book ${book.number}: interior page size is not A4.`);
  }
  return { book, interiorPdf, coverPdf, interiorInfo, coverInfo };
}

const bookFilters = process.env.BOOK_FILTER
  ? process.env.BOOK_FILTER.split(",").map((value) => value.trim())
  : [];
const selectedBooks = bookFilters.length
  ? books.filter((book) => bookFilters.includes(book.id))
  : books;
if (selectedBooks.length === 0) {
  throw new Error(`No book matches BOOK_FILTER=${process.env.BOOK_FILTER}.`);
}
const results = selectedBooks.map(buildOneBook);
for (const result of results) {
  console.log(`\nBook ${result.book.number}: ${result.book.title}`);
  console.log(`Interior: ${result.interiorPdf}`);
  console.log(`Cover:    ${result.coverPdf}`);
  console.log(result.interiorInfo.match(/^Pages:.*$/m)?.[0]);
  console.log(result.interiorInfo.match(/^Page size:.*$/m)?.[0]);
  console.log(result.coverInfo.match(/^Page size:.*$/m)?.[0]);
}
console.log(`\nBuilt ${results.length} books; each interior contains ${totalInteriorPages} pages, excluding its separate cover.`);
