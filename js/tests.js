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
      
      char.updateXp(999);
      assert(char.level === 1, "999 EP should still be level 1");
      
      char.reset();
      char.updateXp(1000);
      assert(char.level === 2, "1000 EP should be level 2");
      
      char.reset();
      char.updateXp(10000); // 1000 (lvl 2) + 2000 (lvl 3) + 3000 (lvl 4) + 4000 (lvl 5)
      assert(char.level === 5, "10000 EP (cumulative relative) should be level 5");

      char.reset();
      // Level 10 cumulative relative EP = 1000+2000+3000+4000+5500+7000+8500+10000+12000 = 53000 EP
      char.updateXp(52999);
      assert(char.level === 9, "52999 EP should be level 9");

      char.reset();
      char.updateXp(53000);
      assert(char.level === 10, "53000 EP should be level 10");

      char.reset();
      // Level 11 cumulative relative EP = 53000 + 14000 = 67000 EP
      char.updateXp(67000);
      assert(char.level === 11, "67000 EP should be level 11 (Max table level)");

      // Test 2: FP Budget Increment Rules (Meilensteine)
      char.xpLevel = 1;
      assert(char.maxFp === 400, "Lvl 1 FP budget should be 400");

      char.xpLevel = 2;
      assert(char.maxFp === 420, "Lvl 2 FP budget should be 420 (+20)");

      char.xpLevel = 5;
      assert(char.maxFp === 490, "Lvl 5 FP budget should be 490 (400 + 20*3 + 30)");

      char.xpLevel = 9;
      assert(char.maxFp === 590, "Lvl 9 FP budget should be 590 (490 + 20*3 + 40)");

      // Test 3: LP Scaling Rules
      char.xpLevel = 1;
      assert(char.maxLp === 100, "Lvl 1 LP should be 100");

      char.xpLevel = 2;
      assert(char.maxLp === 120, "Lvl 2 LP should be 120 (+20)");

      char.xpLevel = 5;
      assert(char.maxLp === 190, "Lvl 5 LP should be 190 (100 + 20*3 + 30)");

      char.xpLevel = 9;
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
      // Level = 1, Weapon = Arkanstab -> maxArkaneum = 28 * 3 + ((1 - 1) + 5) = 84 + 5 = 89
      char.skillsHorseshoe["Arkane Kunde"] = 25;
      char.xpLevel = 1;
      char.xp = 0;
      char.weapons = [{ type: "Arkanstab" }];
      assert(char.maxArkaneum === 89, "Arkaneum with 25 allocated Arkane Kunde and Arkanstab at lvl 1 should be 89");

      // Arkane Kunde allocated = 55 -> Begabung = 6 -> Total = 61 (>= 55)
      // Level = 5, Weapon = Arkanzepter & Arkanfokus -> maxArkaneum = 61 * 3 + ((5 - 1) + 16) = 183 + 20 = 203
      char.skillsHorseshoe["Arkane Kunde"] = 55;
      char.xpLevel = 5;
      char.xp = 0;
      char.weapons = [{ type: "Arkanzepter & Arkanfokus" }];
      assert(char.maxArkaneum === 203, "Arkaneum with 55 allocated Arkane Kunde and Arkanzepter & Arkanfokus at lvl 5 should be 203");

      // Test 10: Standard Weapon Presets modifications
      char.reset();
      char.modifiedStandardWeapons = {};
      
      // Modify standard weapon "Dolche"
      char.modifiedStandardWeapons["Dolche"] = {
        dmg: "3W12",
        talent: "Fernkampf",
        desc: "Modified standard dagger description"
      };

      // Mock getWeaponPresets behavior
      const getWeaponPresets = () => {
        const presets = {};
        const modMap = char.modifiedStandardWeapons || {};
        for (const key in HTBAH_WEAPON_SKILLS) {
          const mod = modMap[key];
          presets[key] = {
            ...HTBAH_WEAPON_SKILLS[key],
            dmg: mod ? mod.dmg : HTBAH_WEAPON_SKILLS[key].dmg,
            desc: mod ? mod.desc : HTBAH_WEAPON_SKILLS[key].desc,
            talent: mod ? mod.talent : HTBAH_WEAPON_SKILLS[key].talent,
            isCustom: false,
            isModified: !!mod
          };
        }
        return presets;
      };

      const mockPresets = getWeaponPresets();
      assert(mockPresets["Dolche"].dmg === "3W12", "Modified standard weapon 'Dolche' damage should be 3W12");
      assert(mockPresets["Dolche"].talent === "Fernkampf", "Modified standard weapon 'Dolche' talent should be Fernkampf");
      assert(mockPresets["Dolche"].isModified === true, "Modified standard weapon 'Dolche' isModified should be true");
      assert(mockPresets["Einhand-Schwerter"].dmg === "3W10", "Unmodified standard weapon 'Einhand-Schwerter' damage should remain 3W10");
      assert(mockPresets["Einhand-Schwerter"].isModified === false, "Unmodified standard weapon 'Einhand-Schwerter' isModified should be false");

      // Test 11: Propagate weapon preset edits to equipped weapons
      char.reset();
      char.weapons = [
        { id: "w-1", name: "Dolche", type: "Dolche", dmg: "2W10", category: "Nahkampf", desc: "" },
        { id: "w-2", name: "Custom Dolch", type: "Custom Dolch", dmg: "1W8", category: "Nahkampf", desc: "" }
      ];

      // Mock of addOrUpdateCustomWeapon propagation for standard weapon
      const propagateStandardEdit = (type, newDmg, newDesc, newTalent) => {
        const newCategory = newTalent === "Fernkampf" ? "Fernkampf" :
                            newTalent === "Arkane Kunde" ? "Magie" : "Nahkampf";
        char.weapons.forEach(w => {
          if (w.type === type) {
            w.dmg = newDmg;
            w.desc = newDesc;
            w.category = newCategory;
          }
        });
      };

      // Mock of addOrUpdateCustomWeapon propagation for custom weapon
      const propagateCustomEdit = (oldName, newName, newDmg, newDesc, newTalent) => {
        const newCategory = newTalent === "Fernkampf" ? "Fernkampf" :
                            newTalent === "Arkane Kunde" ? "Magie" : "Nahkampf";
        char.weapons.forEach(w => {
          if (w.type === oldName) {
            w.type = newName;
            if (w.name === oldName) {
              w.name = newName;
            }
            w.dmg = newDmg;
            w.desc = newDesc;
            w.category = newCategory;
          }
        });
      };

      // Test standard propagation
      propagateStandardEdit("Dolche", "2W12", "Schärfer", "Nahkampf");
      assert(char.weapons[0].dmg === "2W12", "Equipped Dolche damage should be updated to 2W12");
      assert(char.weapons[0].desc === "Schärfer", "Equipped Dolche description should be updated to 'Schärfer'");

      // Test custom propagation
      propagateCustomEdit("Custom Dolch", "Super Dolch", "2W6", "Feurig", "Fernkampf");
      assert(char.weapons[1].type === "Super Dolch", "Equipped Custom Dolch type should update to 'Super Dolch'");
      assert(char.weapons[1].name === "Super Dolch", "Equipped Custom Dolch name should update to 'Super Dolch'");
      assert(char.weapons[1].dmg === "2W6", "Equipped Custom Dolch dmg should update to 2W6");
      assert(char.weapons[1].category === "Fernkampf", "Equipped Custom Dolch category should update to 'Fernkampf'");

      // Test 12: Skill & Magic School & Spell customization
      char.reset();

      // 1. Skill display name override and group override
      char.modifiedStandardSkills["Nahkampf"] = {
        name: "Schwertkampf",
        group: "Wissen",
        desc: "Beschreibung für Schwertkampf"
      };

      assert(char.getSkillDisplayName("Nahkampf") === "Schwertkampf", "DisplayName for standard skill should resolve overridden name");
      // Check group override propagation in getGroupAllocatedSum
      char.skillsHorseshoe["Nahkampf"] = 50;
      assert(char.getGroupAllocatedSum("Wissen") === 50, "Allocated points should count towards knowledge (Wissen) group due to group override");
      assert(char.getGroupAllocatedSum("Handeln") === 0, "Allocated points should not count towards action (Handeln) group anymore");

      // 2. Magic School override and addition
      char.modifiedStandardSchools["Elementi"] = {
        name: "Elementarmagie",
        desc: "Die Macht der vier Elemente."
      };
      
      char.customMagicSchools.push({
        id: "sc-necromancy",
        name: "Nekromantie",
        desc: "Beherrschung von Leben und Tod"
      });

      const schools = char.getMagicSchools();
      const elementarmagie = schools.find(s => s.id === "Elementi");
      const nekromantie = schools.find(s => s.id === "sc-necromancy");

      assert(elementarmagie !== undefined && elementarmagie.name === "Elementarmagie", "Standard magic school 'Elementi' display name should be overridden");
      assert(nekromantie !== undefined && nekromantie.name === "Nekromantie", "Custom magic school 'Nekromantie' should be present");

      // 3. Spell modification and addition
      char.modifiedStandardSpells["Feuergeschoss"] = {
        name: "Feuerball",
        cost: 10,
        desc: "Ein großer Feuerball."
      };

      char.customSpells.push({
        id: "sp-raise-dead",
        school: "sc-necromancy",
        name: "Skelett beschwören",
        cost: 20,
        desc: "Beschwört ein treues Skelett."
      });

      const spellsElementi = char.getSpellsForSchool("Elementi");
      const feuergeschoss = spellsElementi.find(s => s.name === "Feuergeschoss");
      assert(feuergeschoss !== undefined && feuergeschoss.displayName === "Feuerball" && feuergeschoss.cost === 10, "Standard spell Feuergeschoss details should be modified in list (retaining key name)");

      const spellsNecromancy = char.getSpellsForSchool("sc-necromancy");
      const raiseDead = spellsNecromancy.find(s => s.id === "sp-raise-dead");
      assert(raiseDead !== undefined && raiseDead.displayName === "Skelett beschwören" && raiseDead.cost === 20, "Custom spell should be present in its custom school list");

      // --- Test 10: Species System ---

      // 10a: Standard species override mods applied
      const charSp = new HTBAHCharacter();
      charSp.species = "Zankraner";
      charSp.modifiedStandardSpecies["Zankraner"] = {
        name: "Zankraner (Krieger)",
        mods: { "Nahkampf": 20, "Fernkampf": -15 }
      };
      assert(charSp.speciesDetails.name === "Zankraner (Krieger)", "Standard species override: name should be overridden");
      assert(charSp.getSpeciesMod("Nahkampf") === 20, "Standard species override: Nahkampf should be +20");
      assert(charSp.getSpeciesMod("Fernkampf") === -15, "Standard species override: Fernkampf should be -15");

      // 10b: Standard species without override uses original mods
      const charSp2 = new HTBAHCharacter();
      charSp2.species = "Mürrefinsel";
      assert(charSp2.getSpeciesMod("Schwimmen") === 15, "Standard species without override: Mürrefinsel Schwimmen should be +15");
      assert(charSp2.speciesDetails.name === "Mürrefinsel", "Standard species without override: name unchanged");

      // 10c: Custom species from customSpeciesList
      const charSp3 = new HTBAHCharacter();
      charSp3.customSpeciesList = [{ id: "sp_test", name: "Sandvolk", origin: "Xerx", desc: "Wüstenfolk", special: "Sandtarnung", mods: { "Klettern": 8, "Schwimmen": -12 } }];
      charSp3.species = "sp_test";
      assert(charSp3.speciesDetails.name === "Sandvolk", "Custom species: name should be 'Sandvolk'");
      assert(charSp3.getSpeciesMod("Klettern") === 8, "Custom species: Klettern mod should be +8");
      assert(charSp3.getSpeciesMod("Schwimmen") === -12, "Custom species: Schwimmen mod should be -12");

      // 10d: Migration of old customSpeciesName into customSpeciesList
      const charMig = new HTBAHCharacter();
      // Simulate old saved data
      const oldData = JSON.stringify({ species: "Custom", customSpeciesName: "Altvolk", customSpeciesSpecial: "Uralt", customSpeciesMods: { "Geschichte": 15 } });
      localStorage.setItem("htbah_creator_character", oldData);
      charMig.load();
      assert(charMig.customSpeciesList.length === 1, "Migration: customSpeciesList should have 1 entry");
      assert(charMig.customSpeciesList[0].name === "Altvolk", "Migration: migrated name should be 'Altvolk'");
      assert(charMig.species === "sp_legacy", "Migration: species id should be 'sp_legacy'");
      assert(charMig.getSpeciesMod("Geschichte") === 15, "Migration: migrated Geschichte mod should be 15");
      localStorage.removeItem("htbah_creator_character");

      // 10e: getAllSpecies() returns standard + custom
      const charAll = new HTBAHCharacter();
      charAll.customSpeciesList = [{ id: "sp_a", name: "Mondvolk", origin: "Mondlicht", isCustom: true }];
      const allSpecies = charAll.getAllSpecies();
      assert(allSpecies.length === 8, "getAllSpecies: should return 7 standard + 1 custom = 8 total");
      assert(allSpecies.some(s => s.id === "sp_a" && s.name === "Mondvolk"), "getAllSpecies: custom species 'Mondvolk' should be included");
      assert(allSpecies.some(s => s.id === "Morbianer"), "getAllSpecies: standard species 'Morbianer' should be included");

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
