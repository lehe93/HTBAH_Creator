// HTBAH-Creator - Character State and Calculations

class HTBAHCharacter {
  constructor() {
    this.reset();
  }

  reset() {
    this.name = "";
    this.age = "";
    this.gender = "";
    this.appearance = "";
    this.job = "";
    this.familyStatus = "";
    this.religion = "";
    this.species = "Morbianer"; // Preset or "Custom"
    this.customSpeciesName = "";
    this.customSpeciesMods = {}; // { skillName: value }
    this.customSpeciesSpecial = "";
    this.biography = "";
    this.portrait = ""; // Data URL

    // Level & XP
    this.levelMode = "xp"; // "xp" or "milestone"
    this.xp = 0;
    this.milestoneLevel = 1;

    // Magic
    this.magicUser = false;
    this.magicSchool = "Elementi";
    this.currentArkaneum = 50;
    this.maxArkaneumInput = 50; // Editable max Arkaneum field
    this.knownSpells = []; // array of spell names

    // Skills
    this.skillMode = "horseshoe"; // "classic" or "horseshoe"
    // Horseshoe allocates directly to fixed skill names
    this.skillsHorseshoe = {}; // { skillName: points }
    // Classic allocates to custom name list within the 3 groups
    this.skillsClassic = {
      "Handeln": [], // [ { name: "custom skill", points: 20 }, ... ]
      "Wissen": [],
      "Soziales": []
    };

    // Inventory & Currency
    this.currencyName = "Credits";
    this.currencyAmount = 100;
    this.weapons = []; // [ { id, name, type, dmg, bonus, desc }, ... ]
    this.items = []; // [ { id, name, count, desc }, ... ]

    // Settings overrides
    this.customSkills = []; // [ { name, group, desc } ]
  }

  // Get active character level
  get level() {
    if (this.levelMode === "xp") {
      let activeLevel = 1;
      for (const entry of HTBAH_LEVEL_TABLE) {
        if (this.xp >= entry.xp) {
          activeLevel = entry.level;
        } else {
          break;
        }
      }
      return activeLevel;
    } else {
      return parseInt(this.milestoneLevel) || 1;
    }
  }

  // Get max LP based on level
  get maxLp() {
    const lvl = this.level;
    let lp = 100;
    for (let i = 2; i <= lvl; i++) {
      if (i === 5) lp += 30;
      else if (i === 9) lp += 40;
      else lp += 20;
    }
    return lp;
  }

  // Get total skill points (FP) budget based on level
  get maxFp() {
    const lvl = this.level;
    let fp = 400;
    for (let i = 2; i <= lvl; i++) {
      if (i === 5) fp += 30;
      else if (i === 9) fp += 40;
      else fp += 20;
    }
    return fp;
  }

  // Get spent skill points (FP)
  get spentFp() {
    let spent = 0;
    if (this.skillMode === "horseshoe") {
      // Sum spent points in Horseshoe skills
      for (const skillName in this.skillsHorseshoe) {
        spent += this.skillsHorseshoe[skillName] || 0;
      }
    } else {
      // Sum spent points in Classic skills
      for (const group in this.skillsClassic) {
        for (const item of this.skillsClassic[group]) {
          spent += item.points || 0;
        }
      }
    }
    return spent;
  }

  // Get remaining skill points (FP)
  get remainingFp() {
    return this.maxFp - this.spentFp;
  }

  // Get details of active species
  get speciesDetails() {
    if (this.species === "Custom") {
      return {
        name: this.customSpeciesName || "Benutzerdefiniert",
        origin: "Unbekannt",
        desc: "Eine selbst erstellte Spezies.",
        mods: this.customSpeciesMods || {},
        special: this.customSpeciesSpecial || "Keine"
      };
    }
    return HTBAH_SPECIES.find(s => s.name === this.species) || HTBAH_SPECIES[2]; // Default to Morbianer
  }

  // Get species mod for a specific skill
  getSpeciesMod(skillName) {
    const details = this.speciesDetails;
    if (details && details.mods && details.mods[skillName] !== undefined) {
      return details.mods[skillName];
    }
    return 0;
  }

  // Sum of allocated skill points in a group (for Begabung calculation)
  getGroupAllocatedSum(groupName) {
    let sum = 0;
    if (this.skillMode === "horseshoe") {
      // Sum all skills in group
      const skillsInGroup = HTBAH_SKILLS[groupName] || [];
      for (const s of skillsInGroup) {
        sum += this.skillsHorseshoe[s.name] || 0;
      }
      // Also sum custom settings skills belonging to this group
      const customSkillsInGroup = this.customSkills.filter(cs => cs.group === groupName);
      for (const s of customSkillsInGroup) {
        sum += this.skillsHorseshoe[s.name] || 0;
      }
    } else {
      // Classic mode
      const items = this.skillsClassic[groupName] || [];
      for (const item of items) {
        sum += item.points || 0;
      }
    }
    return sum;
  }

  // Calculate Begabungswert for a group: sum of points / 10 (commercially rounded)
  getBegabungswert(groupName) {
    const sum = this.getGroupAllocatedSum(groupName);
    return Math.round(sum / 10);
  }

  // Calculate Geistesblitzpunkte (GBP) per group: Begabungswert / 10 (commercially rounded)
  getGeistesblitzpunkte(groupName) {
    const begabung = this.getBegabungswert(groupName);
    return Math.round(begabung / 10);
  }

  // Get total skill value: allocated + Begabungswert + species bonus (capped at 100)
  getSkillTotalValue(skillName, groupName) {
    let allocated = 0;
    if (this.skillMode === "horseshoe") {
      allocated = this.skillsHorseshoe[skillName] || 0;
    } else {
      // For classic, find by name in the group list
      const items = this.skillsClassic[groupName] || [];
      const match = items.find(i => i.name === skillName);
      allocated = match ? match.points : 0;
    }

    const begabung = this.getBegabungswert(groupName);
    const speciesMod = this.getSpeciesMod(skillName);
    const total = allocated + begabung + speciesMod;
    return Math.max(0, Math.min(100, total));
  }

  // Calculate critical limits for a skill value
  getRollThresholds(skillValue) {
    // Kritischer Erfolg: Wurf <= 10% des Fähigkeitswerts
    const critSuccess = Math.floor(skillValue * 0.1);
    // Kritischer Misserfolg: Wurf >= (Fähigkeitswert * 0.1 + 90)
    const critFailure = Math.min(100, Math.max(91, Math.round(skillValue * 0.1 + 90)));
    return {
      success: skillValue,
      critSuccess: Math.max(1, critSuccess),
      critFailure: critFailure
    };
  }

  // Max Arkaneum based on Arkane Kunde points + weapon skills bonuses
  get maxArkaneum() {
    // We get Arkane Kunde value
    const arkaneKundeVal = this.getSkillTotalValue("Arkane Kunde", "Wissen");
    if (arkaneKundeVal < 10) return 0;

    let max = arkaneKundeVal * 3;

    // Check weapon skills for Arkanstab / Arkanzepter
    // Arkanstab:
    // 25 pts: +lvl+5, 55 pts: +lvl+10, 85 pts: +lvl+15 (needs Arkane Kunde skill)
    // Arkanzepter:
    // 25 pts: +lvl+8, 55 pts: +lvl+16, 85 pts: +lvl+24 (needs Arkane Kunde & Arkanzepter equipped)
    const lvl = this.level;
    const hasArkanstab = this.weapons.some(w => w.type === "Arkanstab");
    const hasArkanzepter = this.weapons.some(w => w.type === "Arkanzepter");

    if (hasArkanstab && arkaneKundeVal >= 25) {
      if (arkaneKundeVal >= 85) max += lvl + 15;
      else if (arkaneKundeVal >= 55) max += lvl + 10;
      else max += lvl + 5;
    }

    if (hasArkanzepter && arkaneKundeVal >= 25) {
      if (arkaneKundeVal >= 85) max += lvl + 24;
      else if (arkaneKundeVal >= 55) max += lvl + 16;
      else max += lvl + 8;
    }

    return max;
  }

  // Derived property: Magic is enabled if skillMode is horseshoe and both manual checkbox is true AND Arkane Kunde >= 10
  get isMagicEnabled() {
    if (this.skillMode !== "horseshoe") return false;
    const arkaneKundeVal = this.getSkillTotalValue("Arkane Kunde", "Wissen");
    return this.magicUser && arkaneKundeVal >= 10;
  }

  // Get minimum XP required for a given level
  getXpForLevel(level) {
    const entry = HTBAH_LEVEL_TABLE.find(e => e.level === level);
    if (entry) return entry.xp;
    // Extrapolate if above level 11
    if (level > 11) {
      return 14000 + (level - 11) * 2000;
    }
    return 0;
  }

  // Load from local storage
  load() {
    try {
      const data = localStorage.getItem("htbah_creator_character");
      if (data) {
        const parsed = JSON.parse(data);
        Object.assign(this, parsed);
        return true;
      }
    } catch (e) {
      console.error("Failed to load character data:", e);
    }
    return false;
  }

  // Save to local storage
  save() {
    try {
      const maxArk = this.maxArkaneum;
      if (this.currentArkaneum > maxArk) {
        this.currentArkaneum = maxArk;
      }
      localStorage.setItem("htbah_creator_character", JSON.stringify(this));
    } catch (e) {
      console.error("Failed to save character data:", e);
    }
  }

  // Generate JSON string for export
  exportJSON() {
    return JSON.stringify(this, null, 2);
  }

  // Import from JSON string
  importJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      // Basic validation
      if (parsed && typeof parsed === "object") {
        this.reset();
        Object.assign(this, parsed);
        this.save();
        return true;
      }
    } catch (e) {
      console.error("Failed to import character:", e);
    }
    return false;
  }
}
