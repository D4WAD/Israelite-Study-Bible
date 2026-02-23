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

  let needsSeed = false;
  try {
    const result = await pool.query("SELECT COUNT(*) FROM books");
    const count = parseInt(result.rows[0].count, 10);
    needsSeed = count === 0;
    console.log(`books table has ${count} rows`);
  } catch {
    needsSeed = true;
    console.log("books table does not exist yet — will seed after db:push");
  } finally {
    await pool.end();
  }

  if (!needsSeed) {
    console.log("database already seeded, skipping.");
    return;
  }

  console.log("pushing database schema...");
  execSync("npx drizzle-kit push --force", { stdio: "inherit" });

  console.log("seeding KJV Bible...");
  execSync("node scripts/seed.mjs", { stdio: "inherit" });

  console.log("seeding Apocrypha...");
  execSync("node scripts/seed-apocrypha.mjs", { stdio: "inherit" });

  console.log("seeding Strong's concordance...");
  execSync("node scripts/seed-strongs.mjs", { stdio: "inherit" });

  console.log("database seeding complete.");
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
