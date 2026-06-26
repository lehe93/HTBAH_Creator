// HTBAH-Creator - JSON & PDF Export Utility

const ExportTab = {
  init(character, app) {
    this.character = character;
    this.app = app;
  },

  // Export character state to a local JSON file
  exportJSON() {
    const filename = `${this.character.name.trim() || "Unbenannter_Charakter"}_htbah.json`;
    const jsonStr = this.character.exportJSON();
    
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    this.app.showNotification("JSON erfolgreich exportiert!");
  },

  // Export character state to a beautiful PDF using jsPDF
  exportPDF() {
    if (!window.jspdf) {
      alert("jsPDF Bibliothek konnte nicht geladen werden. Bitte Internetverbindung prüfen.");
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF("p", "mm", "a4");
    const char = this.character;

    // Layout configuration
    let y = 15;
    const leftMargin = 15;
    const rightMargin = 195;
    const width = 180;

    // Helper functions for PDF styling
    const drawHeader = (title) => {
      doc.setFillColor(74, 30, 84); // Deep Purplish
      doc.rect(leftMargin, y, width, 8, "F");
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(255, 255, 255);
      doc.text(title.toUpperCase(), leftMargin + 4, y + 5.5);
      y += 14;
    };

    const drawTitle = () => {
      // Main Title
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(40, 40, 40);
      doc.text("HOW TO BE A HERO", leftMargin, y + 4);
      y += 10;

      // Subtitle (below the main title with a clean line break)
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(120, 120, 120);
      const systemName = char.skillMode === "classic" ? "Klassisch" : "Horseshoe-System";
      doc.text(`Charakterbogen (${systemName})`, leftMargin, y);
      y += 4;

      // Golden Accent Header bar (under the titles to separate them)
      doc.setFillColor(201, 168, 76); // Gold accent
      doc.rect(leftMargin, y, width, 1.5, "F");
      y += 8;
    };

    // --- PAGE 1: CHARACTER INFOS & GENERAL STATS & SKILLS ---
    drawTitle();

    // 1. General Profile
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(74, 30, 84);
    doc.text("ALLGEMEINE INFORMATIONEN", leftMargin, y);
    y += 4;
    doc.setDrawColor(200, 200, 200);
    doc.line(leftMargin, y, rightMargin, y);
    y += 5;

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(50, 50, 50);

    const profileData = [
      `Name: ${char.name || "N/A"}`,
      `Spezies: ${char.speciesDetails.name} (${char.speciesDetails.origin})`,
      `Stufe: ${char.level} (${char.levelMode === "xp" ? `${char.xp} EP` : "Milestone"})`,
      `Beruf: ${char.job || "N/A"}`,
      `Alter: ${char.age || "N/A"}`,
      `Geschlecht: ${char.gender || "N/A"}`,
      `Aussehen: ${char.appearance || "N/A"}`,
      `Familienstand: ${char.familyStatus || "N/A"}`,
      `Religion: ${char.religion || "N/A"}`
    ];

    let row = 0;
    let col = 0;
    profileData.forEach((text, i) => {
      col = i % 3;
      row = Math.floor(i / 3);
      doc.text(text, leftMargin + col * 60, y + row * 6);
    });
    y += (row + 1) * 6 + 4;

    // Species bonuses/maluses
    const speciesMods = char.speciesDetails.mods || {};
    const modEntries = Object.entries(speciesMods);
    if (modEntries.length > 0 || (char.speciesDetails.special && char.speciesDetails.special !== "Keine")) {
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(74, 30, 84);
      doc.text("Spezies-Modifikatoren:", leftMargin, y);
      y += 4;

      if (modEntries.length > 0) {
        const bonuses = modEntries.filter(([, v]) => v > 0).map(([k, v]) => `+${v} ${k}`).join("  |  ");
        const maluses = modEntries.filter(([, v]) => v < 0).map(([k, v]) => `${v} ${k}`).join("  |  ");

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(8);
        if (bonuses) {
          doc.setTextColor(40, 140, 60);
          doc.text(`Boni: ${bonuses}`, leftMargin, y);
          y += 4;
        }
        if (maluses) {
          doc.setTextColor(180, 50, 50);
          doc.text(`Mali: ${maluses}`, leftMargin, y);
          y += 4;
        }
      }

      const special = char.speciesDetails.special;
      if (special && special !== "Keine") {
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(74, 30, 84);
        doc.text("Sonderfähigkeit:", leftMargin, y);
        doc.setFont("Helvetica", "normal");
        doc.setTextColor(50, 50, 50);
        const specialLines = doc.splitTextToSize(special, width);
        doc.text(specialLines, leftMargin + 32, y);
        y += specialLines.length * 4;
      }
      y += 2;
    }



    // 2. Vital Stats Box
    doc.setFillColor(248, 246, 249); // light background
    doc.rect(leftMargin, y, width, 22, "F");
    doc.setDrawColor(220, 220, 220);
    doc.rect(leftMargin, y, width, 22, "S");

    // LP Display
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(40, 40, 40);
    doc.text("LEBENSPUNKTE (LP)", leftMargin + 6, y + 6);
    doc.setFontSize(12);
    doc.setTextColor(190, 50, 50); // Red
    doc.text(`${char.maxLp} / ${char.maxLp}`, leftMargin + 6, y + 14);

    // Arkaneum Display
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(40, 40, 40);
    doc.text("ARKANEUM (AR)", leftMargin + 65, y + 6);
    doc.setFontSize(12);
    if (char.isMagicEnabled) {
      doc.setTextColor(50, 90, 180); // Blue
      doc.text(`${char.currentArkaneum} / ${char.maxArkaneum}`, leftMargin + 65, y + 14);
    } else {
      doc.setTextColor(120, 120, 120);
      doc.text("Nicht magisch", leftMargin + 65, y + 14);
    }

    // Geistesblitzpunkte (GBP)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(40, 40, 40);
    doc.text("GEISTESBLITZPUNKTE (GBP)", leftMargin + 120, y + 6);

    const drawGbpBoxes = (boxX, boxY, count) => {
      for (let i = 0; i < count; i++) {
        doc.setDrawColor(201, 168, 76); // Gold border
        doc.rect(boxX + i * 5, boxY - 2.8, 3, 3, "S");
      }
    };

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(60, 60, 60);

    const gbpHandeln = char.getGeistesblitzpunkte("Handeln");
    const gbpWissen = char.getGeistesblitzpunkte("Wissen");
    const gbpSoziales = char.getGeistesblitzpunkte("Soziales");

    doc.text("Handeln:", leftMargin + 120, y + 11);
    drawGbpBoxes(leftMargin + 138, y + 11, gbpHandeln);

    doc.text("Wissen:", leftMargin + 120, y + 15);
    drawGbpBoxes(leftMargin + 138, y + 15, gbpWissen);

    doc.text("Soziales:", leftMargin + 120, y + 19);
    drawGbpBoxes(leftMargin + 138, y + 19, gbpSoziales);

    y += 28;

    // 3. Skills Sheet
    drawHeader("Fähigkeiten & Begabungen");

    const renderPDFGroup = (groupName) => {
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(74, 30, 84);
      const begabung = char.getBegabungswert(groupName);
      doc.text(`${groupName.toUpperCase()}  (Begabungswert: +${begabung})`, leftMargin, y);
      y += 4;
      doc.setDrawColor(220, 220, 220);
      doc.line(leftMargin, y, rightMargin, y);
      y += 4;

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(9.5); // Slightly larger font size
      doc.setTextColor(60, 60, 60);

      let list = [];
      if (char.skillMode === "horseshoe") {
        // Resolve all standard preset skills and filter by their active group
        const allPresetSkills = [];
        for (const defaultGroup in HTBAH_SKILLS) {
          HTBAH_SKILLS[defaultGroup].forEach(s => {
            const mod = char.modifiedStandardSkills && char.modifiedStandardSkills[s.name];
            const activeGroup = mod && mod.group ? mod.group : defaultGroup;
            if (activeGroup === groupName) {
              allPresetSkills.push(s.name);
            }
          });
        }
        const customs = char.customSkills.filter(cs => cs.group === groupName).map(s => s.name);
        list = [...allPresetSkills, ...customs];
      } else {
        list = (char.skillsClassic[groupName] || []).map(s => s.name);
      }

      if (list.length === 0) {
        doc.text("Keine Fähigkeiten zugewiesen.", leftMargin + 4, y);
        y += 7;
        return;
      }

      // Render 2 columns
      const half = Math.ceil(list.length / 2);
      for (let i = 0; i < half; i++) {
        const item1 = list[i];
        const val1 = char.getSkillTotalValue(item1, groupName);
        const alloc1 = char.skillMode === "horseshoe" 
          ? (char.skillsHorseshoe[item1] || 0) 
          : (char.skillsClassic[groupName].find(x => x.name === item1)?.points || 0);
        
        const displayName1 = char.skillMode === "horseshoe" ? char.getSkillDisplayName(item1) : item1;
        doc.setFont("Helvetica", "bold");
        doc.setTextColor(40, 40, 40);
        doc.text(`${displayName1}:`, leftMargin + 2, y);
        doc.setFont("Helvetica", "normal");
        doc.setTextColor(80, 80, 80);
        doc.text(`${val1}  (Basis: ${alloc1})`, leftMargin + 40, y); // Removed % sign
 
        const nextIndex = i + half;
        if (nextIndex < list.length) {
          const item2 = list[nextIndex];
          const val2 = char.getSkillTotalValue(item2, groupName);
          const alloc2 = char.skillMode === "horseshoe" 
            ? (char.skillsHorseshoe[item2] || 0) 
            : (char.skillsClassic[groupName].find(x => x.name === item2)?.points || 0);
 
          const displayName2 = char.skillMode === "horseshoe" ? char.getSkillDisplayName(item2) : item2;
          doc.setFont("Helvetica", "bold");
          doc.setTextColor(40, 40, 40);
          doc.text(`${displayName2}:`, leftMargin + 92, y);
          doc.setFont("Helvetica", "normal");
          doc.setTextColor(80, 80, 80);
          doc.text(`${val2}  (Basis: ${alloc2})`, leftMargin + 130, y); // Removed % sign
        }
        y += 6.5; // Slightly increased row height for larger text

        // Check if page overflow
        if (y > 275) {
          doc.addPage();
          y = 15;
        }
      }
      y += 4;
    };

    renderPDFGroup("Handeln");
    renderPDFGroup("Wissen");
    renderPDFGroup("Soziales");

    // --- PAGE 2: INVENTORY & COMBAT SKILLS & SPELLS ---
    doc.addPage();
    y = 15;
    drawHeader("Waffen, Gegenstände & Ausrüstung");

    // Weapons List
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(74, 30, 84);
    doc.text("AUSGERÜSTETE WAFFEN", leftMargin, y);
    y += 4;
    doc.line(leftMargin, y, rightMargin, y);
    y += 5;

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);

    if (char.weapons.length === 0) {
      doc.text("Keine Waffen ausgerüstet.", leftMargin + 2, y);
      y += 7;
    } else {
      char.weapons.forEach(w => {
        doc.setFont("Helvetica", "bold");
        doc.setTextColor(40, 40, 40);
        doc.text(`${w.name}`, leftMargin + 2, y);
        doc.setFont("Helvetica", "normal");
        doc.setTextColor(80, 80, 80);
        doc.text(`Schaden: ${w.dmg} ${w.bonus ? `(+${w.bonus})` : ""}  |  Klasse: ${w.type || "Eigene"}`, leftMargin + 50, y);
        y += 4.5;
        if (w.desc) {
          doc.setFontSize(8);
          doc.setTextColor(120, 120, 120);
          const lines = doc.splitTextToSize(`- ${w.desc}`, 175);
          doc.text(lines, leftMargin + 4, y);
          y += lines.length * 3.5 + 1;
        }
        y += 1;
        doc.setFontSize(9);
      });
    }
    y += 4;

    // General Items & Currency
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(74, 30, 84);
    doc.text(`ALLGEMEINES INVENTAR (Währung: ${char.currencyAmount} ${char.currencyName})`, leftMargin, y);
    y += 4;
    doc.line(leftMargin, y, rightMargin, y);
    y += 5;

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);

    if (char.items.length === 0) {
      doc.text("Keine sonstigen Gegenstände im Rucksack.", leftMargin + 2, y);
      y += 7;
    } else {
      // 2 column item render
      const halfItem = Math.ceil(char.items.length / 2);
      for (let i = 0; i < halfItem; i++) {
        const it1 = char.items[i];
        doc.setFont("Helvetica", "bold");
        doc.text(`${it1.name} (x${it1.count})`, leftMargin + 2, y);
        
        let lines1 = null;
        if (it1.desc) {
          doc.setFont("Helvetica", "normal");
          doc.setFontSize(8);
          doc.setTextColor(120, 120, 120);
          lines1 = doc.splitTextToSize(` - ${it1.desc}`, 50);
          doc.text(lines1, leftMargin + 35, y);
          doc.setFontSize(9);
        }

        const nextItIdx = i + halfItem;
        let lines2 = null;
        if (nextItIdx < char.items.length) {
          const it2 = char.items[nextItIdx];
          doc.setFont("Helvetica", "bold");
          doc.setTextColor(40, 40, 40);
          doc.text(`${it2.name} (x${it2.count})`, leftMargin + 92, y);
          if (it2.desc) {
            doc.setFont("Helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(120, 120, 120);
            lines2 = doc.splitTextToSize(` - ${it2.desc}`, 55);
            doc.text(lines2, leftMargin + 125, y);
            doc.setFontSize(9);
          }
        }
        
        const lineCount1 = lines1 ? lines1.length : 1;
        const lineCount2 = lines2 ? lines2.length : 1;
        const maxLines = Math.max(lineCount1, lineCount2);
        y += maxLines * 4 + 1.5;
      }
    }
    y += 6;

    // Unlocked Combat Abilities
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(74, 30, 84);
    doc.text("FREIGESCHALTETE KAMPFFÄHIGKEITEN", leftMargin, y);
    y += 4;
    doc.line(leftMargin, y, rightMargin, y);
    y += 5;

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(60, 60, 60);

    // Evaluate abilities
    const nkVal = char.getSkillTotalValue("Nahkampf", "Handeln");
    const fkVal = char.getSkillTotalValue("Fernkampf", "Handeln");
    const tdVal = char.getSkillTotalValue("Tierdressur", "Handeln");
    let abList = [];

    HTBAH_GENERAL_ABILITIES["Nahkampf"].forEach(ab => {
      if (nkVal >= ab.req) abList.push({ name: ab.name, source: "Allg. Nahkampf", desc: ab.desc });
    });
    HTBAH_GENERAL_ABILITIES["Fernkampf"].forEach(ab => {
      if (fkVal >= ab.req) abList.push({ name: ab.name, source: "Allg. Fernkampf", desc: ab.desc });
    });
    HTBAH_GENERAL_ABILITIES["Tierdressur"].forEach(ab => {
      if (tdVal >= ab.req) abList.push({ name: ab.name, source: "Allg. Tierdressur", desc: ab.desc });
    });

    const uniqueWeaponTypes = [...new Set(char.weapons.map(w => w.type))].filter(Boolean);
    uniqueWeaponTypes.forEach(wType => {
      const presets = HTBAH_WEAPON_SKILLS[wType];
      if (presets) {
        const val = char.getSkillTotalValue(presets.talent, presets.talent === "Arkane Kunde" ? "Wissen" : "Handeln");
        presets.skills.forEach(sk => {
          if (val >= sk.req) abList.push({ name: sk.name, source: `${wType} Fähigkeit`, desc: sk.desc });
        });
      }
    });

    if (abList.length === 0) {
      doc.text("Keine Kampf- oder Waffenfähigkeiten freigeschaltet.", leftMargin + 2, y);
      y += 7;
    } else {
      abList.forEach(ab => {
        // Page overflow check before drawing ability title
        if (y > 270) {
          doc.addPage();
          y = 15;
        }

        doc.setFont("Helvetica", "bold");
        doc.setTextColor(40, 40, 40);
        doc.text(`${ab.name} [${ab.source}]`, leftMargin + 2, y);
        y += 4;

        doc.setFont("Helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(100, 100, 100);

        // Auto-wrap description using splitTextToSize to prevent overflow
        const lines = doc.splitTextToSize(ab.desc, 175);
        doc.text(lines, leftMargin + 4, y);
        y += lines.length * 3.5 + 2;

        doc.setFontSize(8.5);
      });
    }
    y += 4;

    // Spellbook
    if (char.isMagicEnabled) {
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(74, 30, 84);
      const schoolObj = char.getMagicSchools().find(s => s.id === char.magicSchool);
      const schoolName = schoolObj ? schoolObj.name : char.magicSchool;
      doc.text(`ZAUBERBUCH (${schoolName.toUpperCase()})`, leftMargin, y);
      y += 4;
      doc.line(leftMargin, y, rightMargin, y);
      y += 5;

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(60, 60, 60);

      const schoolSpells = char.getSpellsForSchool(char.magicSchool) || [];

      if (schoolSpells.length === 0) {
        doc.text("Keine Zaubersprüche für diese Schule vorhanden.", leftMargin + 2, y);
        y += 7;
      } else {
        schoolSpells.forEach(s => {
          // Page overflow check before drawing spell title
          if (y > 265) {
            doc.addPage();
            y = 15;
          }

          doc.setFont("Helvetica", "bold");
          doc.setTextColor(40, 40, 40);
          doc.text(`${s.displayName} (${s.cost} AR)`, leftMargin + 2, y);
          y += 4;

          doc.setFont("Helvetica", "normal");
          doc.setFontSize(7.5);
          doc.setTextColor(100, 100, 100);

          // Auto-wrap description using splitTextToSize to prevent overflow
          const lines = doc.splitTextToSize(s.desc, 170);
          doc.text(lines, leftMargin + 4, y);
          y += lines.length * 3.5 + 2;

          doc.setFontSize(8.5);
        });
      }
    }

    // Save/Download PDF
    const pdfFilename = `${char.name.trim() || "Unbenannter_Charakter"}_htbah_bogen.pdf`;
    doc.save(pdfFilename);
    this.app.showNotification("PDF erfolgreich exportiert!");
  }
};

window.ExportTab = ExportTab;
