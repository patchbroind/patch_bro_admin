import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://hopysfyqeftrzxigtfad.supabase.co";
const supabaseKey =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_Rj5HeiO5hNeVAvwxEOZAgw_TWjvbx94";

console.log("=== PATCH BRO DATABASE TABLE VERIFIER & SETUP ===");
console.log(`Connecting to Supabase at: ${supabaseUrl}`);

const client = createClient(supabaseUrl, supabaseKey);

async function checkStatus() {
  console.log("\nChecking 'categories' table status...");
  const catRes = await client.from("categories").select("id, name").limit(3);
  if (catRes.error) {
    console.log(`❌ categories table: ${catRes.error.message} (${catRes.error.code})`);
  } else {
    console.log(`✅ categories table exists! Found ${catRes.data.length} sample rows.`);
  }

  console.log("\nChecking 'skills' table status...");
  const skillRes = await client.from("skills").select("id, name, code").limit(3);
  if (skillRes.error) {
    console.log(`❌ skills table: ${skillRes.error.message} (${skillRes.error.code})`);
  } else {
    console.log(`✅ skills table exists! Found ${skillRes.data.length} sample rows.`);
  }

  const migrationPath = path.resolve(__dirname, "../supabase/migrations/06_categories_and_skills_auto_setup.sql");
  if (catRes.error || skillRes.error) {
    console.log("\n--------------------------------------------------------------");
    console.log("📌 ACTION REQUIRED TO GENERATE TABLES IN YOUR DATABASE:");
    console.log("1. Open your Supabase SQL Editor:");
    console.log("   https://supabase.com/dashboard/project/hopysfyqeftrzxigtfad/sql/new");
    console.log("2. Copy and paste the contents of:");
    console.log(`   ${migrationPath}`);
    console.log("3. Click 'Run' in Supabase to create both tables with RLS and seed data.");
    console.log("--------------------------------------------------------------\n");
  } else {
    console.log("\n🎉 Both categories and skills tables are live and ready in the database!");
  }
}

checkStatus();
