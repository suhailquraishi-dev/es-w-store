/**
 * Next 14.2.32 crashes the production build when a Google Fonts file URL
 * does not end in .woff2/.woff/.ttf/.otf/.eot:
 *   TypeError: Cannot read properties of null (reading '1')
 *   at next/dist/compiled/@next/font/dist/google/loader.js:112
 * The file has already been downloaded; only the filename extension is missing.
 */
const fs = require("fs");
const path = require("path");

const loaderPath = path.join(
    __dirname,
    "../node_modules/next/dist/compiled/@next/font/dist/google/loader.js"
);

if (!fs.existsSync(loaderPath)) {
    console.warn("Skipping next font loader patch; loader.js was not installed.");
    process.exit(0);
}

const original = "const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];";
const patched = [
    "const normalizedFontUrl = String(googleFontFileUrl).trim().replace(/^[\"']|[\"']$/g, \"\").split(/[?#]/)[0];",
    "const ext = (/\\.(woff2|woff|eot|ttf|otf)$/.exec(normalizedFontUrl) || [])[1] || \"woff2\";",
].join("\n            ");

const source = fs.readFileSync(loaderPath, "utf8");
if (source.includes("normalizedFontUrl")) {
    process.exit(0);
}
if (!source.includes(original)) {
    console.error("Could not patch next font loader; the expected line was not found.");
    process.exit(1);
}

fs.writeFileSync(loaderPath, source.replace(original, patched));
console.log("Patched next Google font loader.");
