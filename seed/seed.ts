import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import {
  initialProfile,
  initialProjects,
  initialSkillGroups,
  initialExperience,
  initialEducation,
  initialAchievements,
} from "../lib/mockData";

dotenv.config({ path: ".env.local" });
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log("🌱 Starting portfolio database seed...");

  // 1. Seed Profile
  const { data: existingProfile } = await supabase.from("profile").select("id").limit(1);
  if (!existingProfile || existingProfile.length === 0) {
    const { error } = await supabase.from("profile").insert(initialProfile);
    if (error) console.error("Error seeding profile:", error.message);
    else console.log("✓ Profile seeded");
  } else {
    console.log("✓ Profile already exists");
  }

  // 2. Seed Projects
  for (const proj of initialProjects) {
    const { error } = await supabase.from("projects").upsert(proj, { onConflict: "slug" });
    if (error) console.error(`Error seeding project ${proj.title}:`, error.message);
    else console.log(`✓ Project seeded: ${proj.title}`);
  }

  // 3. Seed Skill Groups and Skills
  for (const group of initialSkillGroups) {
    const { data: groupData } = await supabase
      .from("skill_groups")
      .select("id")
      .eq("name", group.name)
      .maybeSingle();

    let groupId = groupData?.id;

    if (!groupId) {
      const { data: newGroup, error: insertError } = await supabase
        .from("skill_groups")
        .insert({ name: group.name, sort_order: group.sort_order })
        .select("id")
        .single();
      if (insertError) {
        console.error(`Error creating skill group ${group.name}:`, insertError.message);
        continue;
      }
      groupId = newGroup.id;
    }

    // Insert skills
    for (let i = 0; i < group.skills.length; i++) {
      const skillName = group.skills[i];
      await supabase
        .from("skills")
        .upsert(
          { group_id: groupId, name: skillName, sort_order: i + 1 },
          { onConflict: "group_id, name" }
        );
    }
    console.log(`✓ Skill group seeded: ${group.name}`);
  }

  // 4. Seed Experience
  for (const exp of initialExperience) {
    const { error } = await supabase.from("experience").upsert(exp, { onConflict: "role, company" });
    if (error) {
      await supabase.from("experience").insert(exp);
    }
  }
  console.log("✓ Experience seeded");

  // 5. Seed Education
  for (const edu of initialEducation) {
    await supabase.from("education").insert(edu);
  }
  console.log("✓ Education seeded");

  // 6. Seed Achievements
  for (const ach of initialAchievements) {
    await supabase.from("achievements").insert(ach);
  }
  console.log("✓ Achievements seeded");

  console.log("🎉 Database seeding completed successfully!");
}

seed().catch((err) => {
  console.error("Seeding failed with error:", err);
  process.exit(1);
});
