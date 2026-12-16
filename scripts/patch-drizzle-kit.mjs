// Patches drizzle-kit for MySQL introspection casing issues on Linux:
// 1. SELECT table_name, column_name vs uppercase row key access (TABLE_NAME).
// 2. Internal MySQL json_valid() check constraints treated as user constraints.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const binPath = resolve(process.cwd(), "node_modules/drizzle-kit/bin.cjs");

if (existsSync(binPath)) {
  let content = readFileSync(binPath, "utf8");
  let modified = false;

  // 1. Primary keys casing
  const pkTarget = `const tableName = tableToPkRow["TABLE_NAME"];
        const columnName = tableToPkRow["COLUMN_NAME"];
        const position = tableToPkRow["ordinal_position"];`;
  const pkReplacement = `const tableName = tableToPkRow["TABLE_NAME"] || tableToPkRow["table_name"];
        const columnName = tableToPkRow["COLUMN_NAME"] || tableToPkRow["column_name"];
        const position = tableToPkRow["ordinal_position"] || tableToPkRow["ORDINAL_POSITION"];`;

  if (content.includes(pkTarget)) {
    content = content.replace(pkTarget, pkReplacement);
    modified = true;
  }

  // 2. Check constraints casing and json_valid skip
  const ccTarget = `      for (const checkConstraintRow of checkConstraints) {
        const constraintName = checkConstraintRow["CONSTRAINT_NAME"];
        const constraintValue = checkConstraintRow["CHECK_CLAUSE"];
        const tableName = checkConstraintRow["TABLE_NAME"];
        const tableInResult = result[tableName];
        tableInResult.checkConstraint[constraintName] = {
          name: constraintName,
          value: constraintValue
        };
      }`;
  const ccReplacement = `      for (const checkConstraintRow of checkConstraints) {
        const constraintName = checkConstraintRow["CONSTRAINT_NAME"] || checkConstraintRow["constraint_name"];
        const constraintValue = checkConstraintRow["CHECK_CLAUSE"] || checkConstraintRow["check_clause"];
        const tableName = checkConstraintRow["TABLE_NAME"] || checkConstraintRow["table_name"];
        if (constraintValue && constraintValue.toLowerCase().startsWith("json_valid(")) {
          continue;
        }
        const tableInResult = result[tableName];
        if (tableInResult && tableInResult.checkConstraint) {
          tableInResult.checkConstraint[constraintName] = {
            name: constraintName,
            value: constraintValue
          };
        }
      }`;

  if (content.includes(ccTarget)) {
    content = content.replace(ccTarget, ccReplacement);
    modified = true;
  }

  if (modified) {
    writeFileSync(binPath, content, "utf8");
    console.log("[drizzle-kit] MySQL introspection patch applied successfully.");
  }
}

// 3. Patch Next.js @next/font Google loader for URLs with dynamic query parameters (?kit=...)
const nextFontLoaderPath = resolve(process.cwd(), "node_modules/next/dist/compiled/@next/font/dist/google/loader.js");
if (existsSync(nextFontLoaderPath)) {
  let fontContent = readFileSync(nextFontLoaderPath, "utf8");
  const fontTarget = `const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];`;
  const fontReplacement = `const ext = (/\\.(woff|woff2|eot|ttf|otf)($|\\?)/.exec(googleFontFileUrl) || [])[1] || 'woff2';`;
  if (fontContent.includes(fontTarget)) {
    fontContent = fontContent.replace(fontTarget, fontReplacement);
    writeFileSync(nextFontLoaderPath, fontContent, "utf8");
    console.log("[next/font] Google Font URL extension patch applied successfully.");
  }
}
