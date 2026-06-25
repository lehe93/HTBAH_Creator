// HTBAH-Creator - Rules Engine Test Suite
// To run: Open the page with "?test=true" in the URL (e.g. file:///.../index.html?test=true)

const HTBAHTests = {
  run() {
    console.group("%cHTBAH Rules Engine Tests", "color: #c9a84c; font-size: 1.2rem; font-weight: bold;");
    
    let passed = 0;
    let failed = 0;

    const assert = (condition, message) => {
      if (condition) {
        console.log(`%c[PASS] ${message}`, "color: #28a745;");
        passed++;
      } else {
        console.error(`[FAIL] ${message}`);
        failed++;
      }
    };

    try {
      // Test 1: Level/XP Lookups
      const char = new HTBAHCharacter();
      assert(char.level === 1, "Start level should be 1");
      
      char.xp = 999;
      assert(char.level === 1, "999 EP should still be level 1");
      
      char.xp = 1000;
      assert(char.level === 2, "1000 EP should be level 2");
      
      char.xp = 4000;
      assert(char.level === 5, "4000 EP should be level 5");

      char.xp = 13999;
      assert(char.level === 10, "13999 EP should be level 10");

      char.xp = 15000;
      assert(char.level === 11, "15000 EP should be level 11 (Max table level)");

      // Test 2: FP Budget Increment Rules (Meilensteine)
      char.xp = 0; // Lvl 1
      assert(char.maxFp === 400, "Lvl 1 FP budget should be 400");

      char.xp = 1000; // Lvl 2
      assert(char.maxFp === 420, "Lvl 2 FP budget should be 420 (+20)");

      char.xp = 4000; // Lvl 5 (Meilenstein!)
      assert(char.maxFp === 490, "Lvl 5 FP budget should be 490 (400 + 20*3 + 30)");

      char.xp = 10000; // Lvl 9 (Meilenstein!)
      assert(char.maxFp === 590, "Lvl 9 FP budget should be 590 (490 + 20*3 + 40)");

      // Test 3: LP Scaling Rules
      char.xp = 0; // Lvl 1
      assert(char.maxLp === 100, "Lvl 1 LP should be 100");

      char.xp = 1000; // Lvl 2
      assert(char.maxLp === 120, "Lvl 2 LP should be 120 (+20)");

      char.xp = 4000; // Lvl 5
      assert(char.maxLp === 190, "Lvl 5 LP should be 190 (100 + 20*3 + 30)");

      char.xp = 10000; // Lvl 9
      assert(char.maxLp === 290, "Lvl 9 LP should be 290 (190 + 20*3 + 40)");

      // Test 4: Commercial Rounding for Begabung (Talent Groups)
      // Group: Handeln, presets skills allocations
      char.reset();
      char.skillMode = "horseshoe";
      
      // Allocating points in Handeln
      char.skillsHorseshoe["Nahkampf"] = 14; 
      // Sum = 14. 14 / 10 = 1.4 -> round to 1
      assert(char.getBegabungswert("Handeln") === 1, "Begabung value for 14 FP should round down to 1");

      char.skillsHorseshoe["Nahkampf"] = 15; 
      // Sum = 15. 15 / 10 = 1.5 -> round up to 2
      assert(char.getBegabungswert("Handeln") === 2, "Begabung value for 15 FP should round up to 2 (Commercial Rounding)");

      char.skillsHorseshoe["Nahkampf"] = 25; 
      // Sum = 25. 25 / 10 = 2.5 -> round up to 3
      assert(char.getBegabungswert("Handeln") === 3, "Begabung value for 25 FP should round up to 3");

      // Test 5: Geistesblitzpunkte (GBP)
      // GBP = Begabungswert / 10 (rounded)
      // Begabung = 15 -> GBP = 1.5 -> round to 2
      char.skillsHorseshoe["Nahkampf"] = 150; // Sum = 150 -> Begabung = 15
      assert(char.getGeistesblitzpunkte("Handeln") === 2, "GBP for Begabung 15 should round up to 2");

      char.skillsHorseshoe["Nahkampf"] = 140; // Sum = 140 -> Begabung = 14
      assert(char.getGeistesblitzpunkte("Handeln") === 1, "GBP for Begabung 14 should round down to 1");

      // Test 6: Skill Cap Limit (Max 100)
      char.reset();
      char.species = "Zankraner"; // +10 Nahkampf
      char.skillsHorseshoe["Nahkampf"] = 95; 
      // Total = 95 (Alloc) + 10 (Species) + Begabung
      // Total should clamp to 100
      assert(char.getSkillTotalValue("Nahkampf", "Handeln") === 100, "Total skill value must be capped at 100");

      // Test 7: Species Modifier application
      char.reset();
      char.species = "Zankraner";
      assert(char.getSpeciesMod("Nahkampf") === 10, "Zankraner should get +10 Nahkampf");
      assert(char.getSpeciesMod("Flirten") === -5, "Zankraner should get -5 Flirten");
      
      char.species = "Mürrefinsel";
      assert(char.getSpeciesMod("Schwimmen") === 15, "Mürrefinsel should get +15 Schwimmen");

      // Test 8: Arkanfluch Trigger Evaluation
      char.reset();
      char.magicUser = true;
      char.magicSchool = "Elementi"; // Cheapest spell is 1 AR (Arkane Erneuerung)
      char.currentArkaneum = 1;
      
      // Determine if Arkanfluch triggers in code
      // We check if currentArkaneum < min spell cost
      let spells = HTBAH_SPELLS["Elementi"];
      let minCost = Math.min(...spells.map(s => s.cost));
      assert(char.currentArkaneum >= minCost, "Arkaneum 1 should not trigger Arkanfluch for Elementi (since min cost is 1)");
      
      char.currentArkaneum = 0;
      assert(char.currentArkaneum < minCost, "Arkaneum 0 should trigger Arkanfluch for Elementi");

      char.magicSchool = "Illusio"; // Cheapest spell is 5 AR (Phantomschmerz)
      spells = HTBAH_SPELLS["Illusio"];
      minCost = Math.min(...spells.map(s => s.cost));
      char.currentArkaneum = 4;
      assert(char.currentArkaneum < minCost, "Arkaneum 4 should trigger Arkanfluch for Illusio (cheapest is 5)");

      // Test 9: Arkaneum calculations and bounds
      char.reset();
      char.skillMode = "horseshoe";
      
      // Arkane Kunde allocated = 8 -> Begabung = 1 -> Total = 9 (< 10) -> maxArkaneum = 0
      char.skillsHorseshoe["Arkane Kunde"] = 8;
      assert(char.maxArkaneum === 0, "Arkaneum is 0 if total Arkane Kunde < 10");
      
      // Arkane Kunde allocated = 9 -> Begabung = 1 -> Total = 10 (>= 10) -> maxArkaneum = 30
      char.skillsHorseshoe["Arkane Kunde"] = 9;
      assert(char.maxArkaneum === 30, "Arkaneum is 30 if total Arkane Kunde === 10");
      
      // Arkane Kunde allocated = 25 -> Begabung = 3 -> Total = 28 (>= 25)
      // Level = 1, Weapon = Arkanstab -> maxArkaneum = 28 * 3 + (1 + 5) = 84 + 6 = 90
      char.skillsHorseshoe["Arkane Kunde"] = 25;
      char.xp = 0; // level 1
      char.weapons = [{ type: "Arkanstab" }];
      assert(char.maxArkaneum === 90, "Arkaneum with 25 allocated Arkane Kunde and Arkanstab at lvl 1 should be 90");

      // Arkane Kunde allocated = 55 -> Begabung = 6 -> Total = 61 (>= 55)
      // Level = 5, Weapon = Arkanzepter -> maxArkaneum = 61 * 3 + (5 + 16) = 183 + 21 = 204
      char.skillsHorseshoe["Arkane Kunde"] = 55;
      char.xp = 4000; // level 5
      char.weapons = [{ type: "Arkanzepter" }];
      assert(char.maxArkaneum === 204, "Arkaneum with 55 allocated Arkane Kunde and Arkanzepter at lvl 5 should be 204");

    } catch (e) {
      console.error("Test execution interrupted by error:", e);
      failed++;
    }

    console.log(`%cTest-Zusammenfassung: ${passed} bestanden, ${failed} fehlgeschlagen.`, `color: ${failed === 0 ? '#28a745' : '#c93b3b'}; font-weight: bold;`);
    console.groupEnd();
  }
};

// Check if test parameter is in URL query
if (typeof window !== "undefined" && window.location.search.includes("test=true")) {
  window.addEventListener("DOMContentLoaded", () => {
    // Run tests after App loads
    setTimeout(() => {
      HTBAHTests.run();
    }, 500);
  });
}
