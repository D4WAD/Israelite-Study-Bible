import { build as esbuild } from "esbuild";
import { build as viteBuild } from "vite";
import { rm, readFile } from "fs/promises";
import { execSync } from "child_process";
import pg from "pg";

// server deps to bundle to reduce openat(2) syscalls
// which helps cold start times
const allowlist = [
  "@google/generative-ai",
  "axios",
  "connect-pg-simple",
  "cors",
  "date-fns",
  "drizzle-orm",
  "drizzle-zod",
  "express",
  "express-rate-limit",
  "express-session",
  "jsonwebtoken",
  "memorystore",
  "multer",
  "nanoid",
  "nodemailer",
  "openai",
  "passport",
  "passport-local",
  "pg",
  "stripe",
  "uuid",
  "ws",
  "xlsx",
  "zod",
  "zod-validation-error",
];

async function seedDatabase() {
  console.log("checking database state...");

  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

  let bookCount = 0;
  let apocryphaCount = 0;
  let strongsCount = 0;
  let dictionaryCount = 0;
  let tablesMissing = false;

  try {
    const [booksResult, apocryphaResult, strongsResult, dictResult] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM books"),
      pool.query("SELECT COUNT(*) FROM books WHERE testament = 'Apocrypha'"),
      pool.query("SELECT COUNT(*) FROM strongs"),
      pool.query("SELECT COUNT(*) FROM dictionary"),
    ]);
    bookCount = parseInt(booksResult.rows[0].count, 10);
    apocryphaCount = parseInt(apocryphaResult.rows[0].count, 10);
    strongsCount = parseInt(strongsResult.rows[0].count, 10);
    dictionaryCount = parseInt(dictResult.rows[0].count, 10);
    console.log(`books: ${bookCount} (apocrypha: ${apocryphaCount}), strongs: ${strongsCount}, dictionary: ${dictionaryCount}`);
  } catch {
    tablesMissing = true;
    console.log("tables missing — will push schema and seed everything");
  } finally {
    await pool.end();
  }

  if (tablesMissing || bookCount === 0) {
    console.log("pushing database schema...");
    execSync("npx drizzle-kit push --force", { stdio: "inherit" });

    console.log("seeding KJV Bible...");
    execSync("node scripts/seed.mjs", { stdio: "inherit" });

    console.log("seeding Apocrypha...");
    execSync("node scripts/seed-apocrypha.mjs", { stdio: "inherit" });

    console.log("seeding Strong's concordance...");
    execSync("node scripts/seed-strongs.mjs", { stdio: "inherit" });

    console.log("seeding Bible Dictionary...");
    execSync("node scripts/seed-dictionary.mjs", { stdio: "inherit" });

    console.log("database seeding complete.");
  }

  // Seed individual missing pieces without clearing existing data
  if (apocryphaCount === 0 || bookCount < 80) {
    console.log(`Apocrypha missing or incomplete (${apocryphaCount} apocrypha, ${bookCount} total books) — seeding now...`);
    execSync("node scripts/seed-apocrypha.mjs", { stdio: "inherit" });
    console.log("Apocrypha seeding complete.");
  } else {
    console.log(`Apocrypha already present (${apocryphaCount} books), skipping.`);
  }

  if (strongsCount < 14000) {
    console.log(`Strong's incomplete (${strongsCount} entries) — re-seeding...`);
    execSync("node scripts/seed-strongs.mjs", { stdio: "inherit" });
    console.log("Strong's seeding complete.");
  } else {
    console.log(`Strong's already present (${strongsCount} entries), skipping.`);
  }

  if (dictionaryCount < 370) {
    console.log(`Dictionary incomplete (${dictionaryCount} entries) — seeding now...`);
    execSync("node scripts/seed-dictionary.mjs", { stdio: "inherit" });
    console.log("Dictionary seeding complete.");
  } else {
    console.log(`Dictionary already present (${dictionaryCount} entries), skipping.`);
  }

  const pool2 = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const origCheck = await pool2.query("SELECT COUNT(*) as cnt FROM verses WHERE original_text IS NULL");
    const missingOriginal = parseInt(origCheck.rows[0].cnt, 10);
    if (missingOriginal > 0) {
      console.log(`original_text missing for ${missingOriginal} verses — populating now...`);
      execSync("node scripts/populate-original-text.mjs", { stdio: "inherit" });
      console.log("original_text population complete.");
    } else {
      console.log("original_text already populated, skipping.");
    }

    const enrichCheck = await pool2.query("SELECT COUNT(*) as total, COUNT(gloss) as with_gloss FROM strongs");
    const totalStrongs = parseInt(enrichCheck.rows[0].total, 10);
    const withGloss = parseInt(enrichCheck.rows[0].with_gloss, 10);
    if (totalStrongs > 0 && withGloss < totalStrongs * 0.9) {
      console.log(`Strong's enrichment incomplete (${withGloss}/${totalStrongs} have gloss) — enriching now...`);
      execSync("node scripts/enrich-strongs.mjs", { stdio: "inherit" });
      console.log("Strong's enrichment complete.");
    } else {
      console.log(`Strong's enrichment already complete (${withGloss}/${totalStrongs}), skipping.`);
    }
  } finally {
    await pool2.end();
  }
}

async function buildAll() {
  await seedDatabase();

  await rm("dist", { recursive: true, force: true });

  console.log("building client...");
  await viteBuild();

  console.log("building server...");
  const pkg = JSON.parse(await readFile("package.json", "utf-8"));
  const allDeps = [
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {}),
  ];
  const externals = allDeps.filter((dep) => !allowlist.includes(dep));

  await esbuild({
    entryPoints: ["server/index.ts"],
    platform: "node",
    bundle: true,
    format: "cjs",
    outfile: "dist/index.cjs",
    define: {
      "process.env.NODE_ENV": '"production"',
    },
    minify: true,
    external: externals,
    logLevel: "info",
  });
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
