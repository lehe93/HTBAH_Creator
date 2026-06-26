// HTBAH-Creator - Main Application Coordinator

const App = {
  character: null,
  activeTab: "system",

  init() {
    // 1. Initialize character model & load state
    this.character = new HTBAHCharacter();
    this.character.load();

    // 2. Initialize tab sub-controllers
    SkillsTab.init(this.character, this);
    MagicTab.init(this.character, this);
    WeaponsTab.init(this.character, this);
    SettingsTab.init(this.character, this);
    ExportTab.init(this.character, this);

    // 3. Setup event listeners
    this.setupSystemListeners();
    this.setupProfileListeners();
    this.setupTabNavigation();
    this.setupLevelListeners();
    this.setupExportListeners();

    // 4. Set initial UI state
    this.fillProfileInputs();
    this.fillLevelInputs();
    this.renderActiveTab();
    this.updateSummary();
  },

  setupSystemListeners() {
    const cardHorseshoe = document.getElementById("system-card-horseshoe");
    const cardClassic = document.getElementById("system-card-classic");

    if (cardHorseshoe && cardClassic) {
      cardHorseshoe.addEventListener("click", () => {
        this.character.skillMode = "horseshoe";
        this.character.save();
        this.updateSummary();
        this.renderActiveTab();
        SkillsTab.render();
        WeaponsTab.render();
      });

      cardClassic.addEventListener("click", () => {
        this.character.skillMode = "classic";
        this.character.save();
        this.updateSummary();
        this.renderActiveTab();
        SkillsTab.render();
        WeaponsTab.render();
      });
    }
  },

  setupProfileListeners() {
    const fields = [
      { id: "char-name", prop: "name" },
      { id: "char-age", prop: "age" },
      { id: "char-gender", prop: "gender" },
      { id: "char-appearance", prop: "appearance" },
      { id: "char-job", prop: "job" },
      { id: "char-family", prop: "familyStatus" },
      { id: "char-religion", prop: "religion" },
      { id: "char-bio", prop: "biography" }
    ];

    fields.forEach(f => {
      const el = document.getElementById(f.id);
      if (el) {
        el.addEventListener("input", (e) => {
          this.character[f.prop] = e.target.value;
          this.character.save();
          this.updateSummary();
        });
      }
    });

    // Species select handler
    const speciesSelect = document.getElementById("char-species");
    if (speciesSelect) {
      this.populateSpeciesDropdown();

      speciesSelect.addEventListener("change", (e) => {
        this.character.species = e.target.value;
        this.character.save();
        this.updateSummary();
        this.renderSpeciesInfoPanel();

        // Refresh skills tab since changing species updates modifier badges & totals!
        SkillsTab.render();
      });
    }

    // Ruleset skill mode change handler
    const skillModeSelect = document.getElementById("char-skill-mode");
    if (skillModeSelect) {
      skillModeSelect.addEventListener("change", (e) => {
        this.character.skillMode = e.target.value;
        this.character.save();
        this.updateSummary();

        // Refresh skills tab when the system changes
        SkillsTab.render();
      });
    }

    // Portrait image upload handler (reads as base64 data URL)
    const portraitInput = document.getElementById("char-portrait-input");
    if (portraitInput) {
      portraitInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            this.character.portrait = event.target.result;
            this.character.save();
            this.updatePortraitDisplay();
            this.updateSummary();
          };
          reader.readAsDataURL(file);
        }
      });
    }
  },

  populateSpeciesDropdown() {
    const speciesSelect = document.getElementById("char-species");
    if (!speciesSelect) return;

    speciesSelect.innerHTML = "";

    // Add all species (standard + custom) from character model
    this.character.getAllSpecies().forEach(s => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = `${s.name} (${s.origin})`;
      speciesSelect.appendChild(opt);
    });

    speciesSelect.value = this.character.species;
    this.renderSpeciesInfoPanel();
  },

  renderSpeciesInfoPanel() {
    const panel = document.getElementById("species-info-panel");
    if (!panel) return;
    const details = this.character.speciesDetails;
    if (!details) { panel.innerHTML = ""; return; }

    const mods = details.mods || {};
    const modEntries = Object.entries(mods);
    if (modEntries.length === 0 && !details.special) {
      panel.innerHTML = "";
      return;
    }

    const bonuses = modEntries.filter(([, v]) => v > 0)
      .map(([k, v]) => `<span class="species-badge bonus">+${v} ${k}</span>`).join("");
    const maluses = modEntries.filter(([, v]) => v < 0)
      .map(([k, v]) => `<span class="species-badge malus">${v} ${k}</span>`).join("");

    panel.innerHTML = `
      <div class="species-info-box glass">
        <div class="species-info-name">${details.name} <span class="species-info-origin">(${details.origin})</span></div>
        ${details.desc ? `<p class="species-info-desc">${details.desc}</p>` : ""}
        ${modEntries.length > 0 ? `<div class="species-mod-chips">${bonuses}${maluses}</div>` : ""}
        ${details.special && details.special !== "Keine" ? `<div class="species-special"><strong>Sonderfähigkeit:</strong> ${details.special}</div>` : ""}
      </div>
    `;
  },

  toggleCustomSpeciesVisibility() {
    // Legacy stub – no longer needed, kept to avoid JS errors if called elsewhere
  },

  setupLevelListeners() {
    // Mode toggles
    const xpModeBtn = document.getElementById("btn-level-xp");
    const milestoneModeBtn = document.getElementById("btn-level-milestone");
    const xpGroup = document.getElementById("level-group-xp");
    const milestoneGroup = document.getElementById("level-group-milestone");

    const toggleLevelUI = (mode) => {
      this.character.levelMode = mode;
      if (mode === "xp") {
        xpModeBtn?.classList.add("active");
        milestoneModeBtn?.classList.remove("active");
        xpGroup?.classList.remove("hidden");
        milestoneGroup?.classList.remove("hidden");
      } else {
        milestoneModeBtn?.classList.add("active");
        xpModeBtn?.classList.remove("active");
        milestoneGroup?.classList.remove("hidden");
        xpGroup?.classList.add("hidden");
      }
      this.character.save();
      this.updateSummary();
      SkillsTab.render();
      MagicTab.render();
      WeaponsTab.render();
    };

    xpModeBtn?.addEventListener("click", () => toggleLevelUI("xp"));
    milestoneModeBtn?.addEventListener("click", () => toggleLevelUI("milestone"));

    // Inputs
    const xpInput = document.getElementById("level-xp-input");
    if (xpInput) {
      xpInput.addEventListener("input", (e) => {
        const val = Math.max(0, parseInt(e.target.value) || 0);
        this.character.updateXp(val);
        xpInput.value = this.character.xp;
        this.character.save();

        // Sync level input dynamically
        const milestoneInput = document.getElementById("level-milestone-input");
        if (milestoneInput) {
          milestoneInput.value = this.character.level;
        }

        this.updateSummary();
        SkillsTab.render();
        MagicTab.render();
        WeaponsTab.render();
      });
    }

    const milestoneInput = document.getElementById("level-milestone-input");
    if (milestoneInput) {
      milestoneInput.addEventListener("input", (e) => {
        const val = Math.max(1, parseInt(e.target.value) || 1);
        if (this.character.levelMode === "xp") {
          this.character.xpLevel = val;
          this.character.xp = 0;
          const xpInput = document.getElementById("level-xp-input");
          if (xpInput) xpInput.value = 0;
        } else {
          this.character.milestoneLevel = val;
        }
        this.character.save();
        this.updateSummary();
        SkillsTab.render();
        MagicTab.render();
        WeaponsTab.render();
      });
    }
  },

  setupTabNavigation() {
    const tabButtons = document.querySelectorAll(".nav-tab-btn");
    tabButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const targetTab = btn.getAttribute("data-tab");
        this.switchTab(targetTab);
      });
    });
  },

  setupExportListeners() {
    const exportJsonBtn = document.getElementById("btn-export-json");
    if (exportJsonBtn) {
      exportJsonBtn.addEventListener("click", () => ExportTab.exportJSON());
    }

    const exportPdfBtn = document.getElementById("btn-export-pdf");
    if (exportPdfBtn) {
      exportPdfBtn.addEventListener("click", () => ExportTab.exportPDF());
    }
  },

  switchTab(tabId) {
    this.activeTab = tabId;

    // Update active class on nav buttons
    const tabButtons = document.querySelectorAll(".nav-tab-btn");
    tabButtons.forEach(btn => {
      if (btn.getAttribute("data-tab") === tabId) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Render tab view
    this.renderActiveTab();
  },

  renderActiveTab() {
    // Show/hide magic tab navbar button based on system mode
    const navBtnMagic = document.getElementById("nav-btn-magic");
    if (navBtnMagic) {
      if (this.character.skillMode === "classic") {
        navBtnMagic.classList.add("hidden");
        // If current active tab is magic, switch back to system
        if (this.activeTab === "magic") {
          this.switchTab("system");
          return;
        }
      } else {
        navBtnMagic.classList.remove("hidden");
      }
    }

    // System Cards visual state synchronization
    const cardHorseshoe = document.getElementById("system-card-horseshoe");
    const cardClassic = document.getElementById("system-card-classic");
    if (cardHorseshoe && cardClassic) {
      const btnHorseshoe = cardHorseshoe.querySelector(".btn-select-system");
      const btnClassic = cardClassic.querySelector(".btn-select-system");
      
      if (this.character.skillMode === "classic") {
        cardClassic.classList.add("active");
        cardHorseshoe.classList.remove("active");
        
        if (btnClassic) {
          btnClassic.className = "btn-select-system btn-primary";
          btnClassic.textContent = "Ausgewählt";
        }
        if (btnHorseshoe) {
          btnHorseshoe.className = "btn-select-system btn-secondary";
          btnHorseshoe.textContent = "Dieses System wählen";
        }
      } else {
        cardHorseshoe.classList.add("active");
        cardClassic.classList.remove("active");
        
        if (btnHorseshoe) {
          btnHorseshoe.className = "btn-select-system btn-primary";
          btnHorseshoe.textContent = "Ausgewählt";
        }
        if (btnClassic) {
          btnClassic.className = "btn-select-system btn-secondary";
          btnClassic.textContent = "Dieses System wählen";
        }
      }
    }

    const tabs = document.querySelectorAll(".tab-content");
    tabs.forEach(tab => {
      if (tab.id === `tab-${this.activeTab}`) {
        tab.classList.remove("hidden");
      } else {
        tab.classList.add("hidden");
      }
    });

    // Call sub-controller renders
    if (this.activeTab === "skills") {
      SkillsTab.render();
    } else if (this.activeTab === "magic") {
      MagicTab.render();
    } else if (this.activeTab === "weapons") {
      WeaponsTab.render();
    } else if (this.activeTab === "settings") {
      SettingsTab.render();
    }
  },

  fillProfileInputs() {
    const fields = [
      { id: "char-name", prop: "name" },
      { id: "char-age", prop: "age" },
      { id: "char-gender", prop: "gender" },
      { id: "char-appearance", prop: "appearance" },
      { id: "char-job", prop: "job" },
      { id: "char-family", prop: "familyStatus" },
      { id: "char-religion", prop: "religion" },
      { id: "char-bio", prop: "biography" }
    ];

    fields.forEach(f => {
      const el = document.getElementById(f.id);
      if (el) el.value = this.character[f.prop];
    });

    this.populateSpeciesDropdown();
    this.updatePortraitDisplay();
  },

  fillLevelInputs() {
    const xpInput = document.getElementById("level-xp-input");
    if (xpInput) xpInput.value = this.character.xp;

    const milestoneInput = document.getElementById("level-milestone-input");
    if (milestoneInput) {
      milestoneInput.value = this.character.levelMode === "xp" ? this.character.level : this.character.milestoneLevel;
    }

    // Trigger initial UI setup
    const mode = this.character.levelMode;
    const xpModeBtn = document.getElementById("btn-level-xp");
    const milestoneModeBtn = document.getElementById("btn-level-milestone");
    const xpGroup = document.getElementById("level-group-xp");
    const milestoneGroup = document.getElementById("level-group-milestone");

    if (mode === "xp") {
      xpModeBtn?.classList.add("active");
      milestoneModeBtn?.classList.remove("active");
      xpGroup?.classList.remove("hidden");
      milestoneGroup?.classList.remove("hidden");
    } else {
      milestoneModeBtn?.classList.add("active");
      xpModeBtn?.classList.remove("active");
      milestoneGroup?.classList.remove("hidden");
      xpGroup?.classList.add("hidden");
    }

    this.updateXpProgressBar();
    this.updateLevelTableHighlight();
  },

  updatePortraitDisplay() {
    const portraitPreview = document.getElementById("char-portrait-preview");
    const sidebarAvatar = document.getElementById("sidebar-avatar-img");

    if (this.character.portrait) {
      if (portraitPreview) {
        portraitPreview.innerHTML = `<img src="${this.character.portrait}" alt="Portrait Preview" class="portrait-img">`;
      }
      if (sidebarAvatar) {
        sidebarAvatar.src = this.character.portrait;
        sidebarAvatar.classList.remove("hidden");
        const placeholder = document.getElementById("sidebar-avatar-placeholder");
        if (placeholder) placeholder.classList.add("hidden");
      }
    } else {
      if (portraitPreview) {
        portraitPreview.innerHTML = `<p class="placeholder-text">Kein Porträt hochgeladen</p>`;
      }
      if (sidebarAvatar) {
        sidebarAvatar.classList.add("hidden");
        const placeholder = document.getElementById("sidebar-avatar-placeholder");
        if (placeholder) placeholder.classList.remove("hidden");
      }
    }
  },

  // Recalculates sidebar numbers and layouts
  updateSummary() {
    // 1. Sidebar profile
    const nameEl = document.getElementById("summary-name");
    const speciesEl = document.getElementById("summary-species");
    const levelEl = document.getElementById("summary-level");

    if (nameEl) nameEl.textContent = this.character.name || "Unbenannter Charakter";
    if (speciesEl) speciesEl.textContent = this.character.speciesDetails.name;
    if (levelEl) levelEl.textContent = `Stufe ${this.character.level}`;

    // 2. Lebenspunkte (LP) bar
    const lpCurrentEl = document.getElementById("summary-lp-current");
    const lpMaxEl = document.getElementById("summary-lp-max");
    const lpBarEl = document.getElementById("summary-lp-bar");

    if (lpCurrentEl) lpCurrentEl.textContent = this.character.maxLp;
    if (lpMaxEl) lpMaxEl.textContent = this.character.maxLp;
    if (lpBarEl) lpBarEl.style.width = "100%"; // Character sheet defaults to full health

    // 3. Geistesblitzpunkte (GBP)
    const gbpHandelnEl = document.getElementById("summary-gbp-handeln");
    const gbpWissenEl = document.getElementById("summary-gbp-wissen");
    const gbpSozialesEl = document.getElementById("summary-gbp-soziales");

    if (gbpHandelnEl) gbpHandelnEl.textContent = this.character.getGeistesblitzpunkte("Handeln");
    if (gbpWissenEl) gbpWissenEl.textContent = this.character.getGeistesblitzpunkte("Wissen");
    if (gbpSozialesEl) gbpSozialesEl.textContent = this.character.getGeistesblitzpunkte("Soziales");

    // 4. Begabungswerte
    const begHandelnEl = document.getElementById("summary-beg-handeln");
    const begWissenEl = document.getElementById("summary-beg-wissen");
    const begSozialesEl = document.getElementById("summary-beg-soziales");

    if (begHandelnEl) begHandelnEl.textContent = `+${this.character.getBegabungswert("Handeln")}`;
    if (begWissenEl) begWissenEl.textContent = `+${this.character.getBegabungswert("Wissen")}`;
    if (begSozialesEl) begSozialesEl.textContent = `+${this.character.getBegabungswert("Soziales")}`;

    // 5. Magic details
    const magicPanel = document.getElementById("summary-magic-panel");
    if (magicPanel) {
      if (this.character.isMagicEnabled) {
        magicPanel.classList.remove("hidden");

        const schoolEl = document.getElementById("summary-magic-school");
        const arValEl = document.getElementById("summary-magic-ar");
        const arBarEl = document.getElementById("summary-magic-ar-bar");

        const schoolObj = this.character.getMagicSchools().find(s => s.id === this.character.magicSchool);
        if (schoolEl) schoolEl.textContent = schoolObj ? schoolObj.name : this.character.magicSchool;
        if (arValEl) arValEl.textContent = `${this.character.currentArkaneum} / ${this.character.maxArkaneum}`;
        if (arBarEl) {
          const pct = this.character.maxArkaneum > 0 ? (this.character.currentArkaneum / this.character.maxArkaneum) * 100 : 0;
          arBarEl.style.width = `${pct}%`;
        }
      } else {
        magicPanel.classList.add("hidden");
      }
    }

    // 6. Active Arkanfluch notification (sidebar banner)
    const arkanfluchSidebar = document.getElementById("sidebar-arkanfluch-indicator");
    if (arkanfluchSidebar) {
      // Re-evaluate MagicTab's warning flag
      const school = this.character.magicSchool;
      const spells = HTBAH_SPELLS[school] || [];
      let minCost = 5;
      if (spells.length > 0) {
        minCost = Math.min(...spells.map(s => s.cost));
      }
      const hasCurse = this.character.isMagicEnabled && (this.character.currentArkaneum < minCost);

      if (hasCurse) {
        arkanfluchSidebar.classList.remove("hidden");
      } else {
        arkanfluchSidebar.classList.add("hidden");
      }
    }

    // 7. General Inventory Counts & Currency
    const currencyEl = document.getElementById("summary-currency-text");
    if (currencyEl) {
      currencyEl.textContent = `${this.character.currencyAmount} ${this.character.currencyName}`;
    }

    const itemsCountEl = document.getElementById("summary-items-count");
    if (itemsCountEl) {
      const wCount = this.character.weapons.length;
      const iCount = this.character.items.reduce((sum, item) => sum + item.count, 0);
      itemsCountEl.textContent = `${wCount} Waffen, ${iCount} Gegenstände`;
    }

    // 8. Update skills budget display globally to keep sidebar bar & values in sync
    if (window.SkillsTab && typeof window.SkillsTab.updateBudgetDisplay === "function") {
      window.SkillsTab.updateBudgetDisplay();
    }

    // 9. Update Geistesblitzpunkte (GBP) checkboxes in sidebar
    this.updateGbpCheckboxes();

    // 10. Update XP progress bar and level table highlight
    this.updateXpProgressBar();
    this.updateLevelTableHighlight();
  },

  updateGbpCheckboxes() {
    const groups = ["Handeln", "Wissen", "Soziales"];
    groups.forEach(group => {
      const container = document.getElementById(`gbp-checkboxes-${group}`);
      if (!container) return;
      container.innerHTML = "";

      const maxGbp = this.character.getGeistesblitzpunkte(group);

      // Sync array size in character data
      if (!this.character.gbpUsed) {
        this.character.gbpUsed = { "Handeln": [], "Wissen": [], "Soziales": [] };
      }
      if (!this.character.gbpUsed[group]) {
        this.character.gbpUsed[group] = [];
      }

      const usedArray = this.character.gbpUsed[group];
      // Adjust size
      if (usedArray.length < maxGbp) {
        while (usedArray.length < maxGbp) usedArray.push(false);
      } else if (usedArray.length > maxGbp) {
        usedArray.length = maxGbp;
      }

      for (let i = 0; i < maxGbp; i++) {
        const isChecked = usedArray[i];
        const wrapper = document.createElement("label");
        wrapper.className = "gbp-checkbox-wrapper";
        wrapper.title = `${group}: Geistesblitzpunkt ${i + 1} verbrauchen`;
        wrapper.innerHTML = `
          <input type="checkbox" ${isChecked ? "checked" : ""} data-group="${group}" data-index="${i}">
          <span class="gbp-box"></span>
        `;

        const input = wrapper.querySelector("input");
        input.addEventListener("change", (e) => {
          this.character.gbpUsed[group][i] = e.target.checked;
          this.character.save();
        });

        container.appendChild(wrapper);
      }
    });
  },

  updateXpProgressBar() {
    const container = document.getElementById("xp-progress-container");
    const label = document.getElementById("xp-progress-label");
    const bar = document.getElementById("xp-progress-bar");
    if (!container || !label || !bar) return;

    if (this.character.levelMode !== "xp") {
      container.style.display = "none";
      return;
    }
    container.style.display = "";

    const currentLevel = this.character.xpLevel || 1;
    const currentXp = this.character.xp || 0;
    const requiredXp = this.character.getXpForLevel(currentLevel + 1);

    if (requiredXp <= 0) {
      // Max level reached
      label.textContent = `Stufe ${currentLevel} · Maximalstufe erreicht!`;
      bar.style.width = "100%";
    } else {
      const pct = Math.min(100, (currentXp / requiredXp) * 100);
      const reqFormatted = requiredXp.toLocaleString("de-DE");
      label.textContent = `Stufe ${currentLevel} · ${currentXp.toLocaleString("de-DE")} / ${reqFormatted} EP`;
      bar.style.width = `${pct}%`;
    }
  },

  updateLevelTableHighlight() {
    const currentLevel = this.character.level;
    // Remove all existing highlights
    for (let i = 1; i <= 11; i++) {
      const row = document.getElementById(`level-row-${i}`);
      if (row) row.classList.remove("active");
    }
    // Highlight current level
    const activeRow = document.getElementById(`level-row-${currentLevel}`);
    if (activeRow) activeRow.classList.add("active");
  },

  showNotification(text) {
    const container = document.getElementById("notification-toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "notification-toast glass animate-fade-in-out";
    toast.textContent = text;

    container.appendChild(toast);

    // Remove toast after animation completes (3 seconds)
    setTimeout(() => {
      toast.classList.add("animate-fade-out");
      setTimeout(() => {
        container.removeChild(toast);
      }, 500);
    }, 2500);
  }
};

// Start app on load
window.addEventListener("DOMContentLoaded", () => {
  App.init();
});
window.App = App;
