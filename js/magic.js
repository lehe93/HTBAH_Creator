// HTBAH-Creator - Magic and Spells Tab Controller

const MagicTab = {
  init(character, app) {
    this.character = character;
    this.app = app;
    this.searchQuery = "";
    this.setupEventListeners();
  },

  setupEventListeners() {
    const magicToggle = document.getElementById("magic-user-toggle");
    if (magicToggle) {
      magicToggle.addEventListener("change", (e) => {
        this.character.magicUser = e.target.checked;
        this.character.save();
        this.render();
        this.app.updateSummary();
      });
    }

    const schoolSelect = document.getElementById("magic-school-select");
    if (schoolSelect) {
      schoolSelect.addEventListener("change", (e) => {
        this.character.magicSchool = e.target.value;
        this.character.save();
        this.render();
        this.app.updateSummary();
      });
    }

    const searchInput = document.getElementById("magic-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderSpellsList();
      });
    }
  },

  render() {
    const magicToggle = document.getElementById("magic-user-toggle");
    if (magicToggle) {
      magicToggle.checked = this.character.magicUser;
    }

    const maxDisplay = document.getElementById("magic-max-arkaneum-display");
    if (maxDisplay) {
      maxDisplay.textContent = this.character.maxArkaneum;
    }

    const schoolSelect = document.getElementById("magic-school-select");
    if (schoolSelect) {
      schoolSelect.value = this.character.magicSchool;
    }

    const disabledView = document.getElementById("magic-disabled-view");
    const enabledView = document.getElementById("magic-enabled-view");
    const lowSkillView = document.getElementById("magic-low-skill-view");
    const lowSkillCurrentValue = document.getElementById("magic-low-skill-current-value");

    const arkaneKundeVal = this.character.getSkillTotalValue("Arkane Kunde", "Wissen");

    if (this.character.magicUser) {
      if (disabledView) disabledView.classList.add("hidden");
      
      if (arkaneKundeVal < 10) {
        if (enabledView) enabledView.classList.add("hidden");
        if (lowSkillView) {
          lowSkillView.classList.remove("hidden");
          if (lowSkillCurrentValue) {
            lowSkillCurrentValue.textContent = `Aktueller Wert: ${arkaneKundeVal} Punkte.`;
          }
        }
      } else {
        if (lowSkillView) lowSkillView.classList.add("hidden");
        if (enabledView) enabledView.classList.remove("hidden");
        this.renderSpellsList();
        this.updateArkaneumDisplay();
      }
    } else {
      if (disabledView) disabledView.classList.remove("hidden");
      if (enabledView) enabledView.classList.add("hidden");
      if (lowSkillView) lowSkillView.classList.add("hidden");
    }
  },

  renderSpellsList() {
    const container = document.getElementById("spells-list-container");
    if (!container) return;
    container.innerHTML = "";

    const school = this.character.magicSchool;
    const spells = HTBAH_SPELLS[school] || [];
    
    // Filter spells based on search query
    const filteredSpells = spells.filter(spell => {
      return spell.name.toLowerCase().includes(this.searchQuery) ||
             spell.desc.toLowerCase().includes(this.searchQuery);
    });

    if (filteredSpells.length === 0) {
      container.innerHTML = `<div class="empty-state">Keine Zaubersprüche gefunden.</div>`;
      return;
    }

    filteredSpells.forEach(spell => {
      const isKnown = this.character.knownSpells.includes(spell.name);
      const card = document.createElement("div");
      card.className = `spell-card glass ${isKnown ? "known" : ""}`;
      
      card.innerHTML = `
        <div class="spell-header">
          <label class="spell-checkbox-container">
            <input type="checkbox" ${isKnown ? "checked" : ""} onchange="MagicTab.toggleSpell('${spell.name}')">
            <span class="checkmark"></span>
            <span class="spell-name-label">${spell.name}</span>
          </label>
          <span class="spell-cost-badge">${spell.cost} Arkaneum</span>
        </div>
        <p class="spell-desc">${spell.desc}</p>
        <div class="spell-footer">
          <button class="btn-primary-sm btn-cast" ${!isKnown || this.character.currentArkaneum < spell.cost ? "disabled" : ""} onclick="MagicTab.castSpell('${spell.name}', ${spell.cost})">Zaubern</button>
        </div>
      `;

      container.appendChild(card);
    });
  },

  toggleSpell(spellName) {
    const index = this.character.knownSpells.indexOf(spellName);
    if (index === -1) {
      this.character.knownSpells.push(spellName);
    } else {
      this.character.knownSpells.splice(index, 1);
    }
    this.character.save();
    this.renderSpellsList();
    this.app.updateSummary();
  },

  castSpell(spellName, cost) {
    if (this.character.currentArkaneum >= cost) {
      this.character.currentArkaneum -= cost;
      this.character.save();
      this.updateArkaneumDisplay();
      this.renderSpellsList();
      this.app.updateSummary();
      
      // Floating notification
      this.app.showNotification(`Zauber "${spellName}" gewirkt! -${cost} Arkaneum.`);
    } else {
      alert("Nicht genügend Arkaneum!");
    }
  },

  adjustArkaneum(amount) {
    let newVal = this.character.currentArkaneum + amount;
    newVal = Math.max(0, Math.min(this.character.maxArkaneum, newVal));
    this.character.currentArkaneum = newVal;
    this.character.save();
    
    this.updateArkaneumDisplay();
    this.renderSpellsList();
    this.app.updateSummary();
  },

  restArkaneum() {
    this.character.currentArkaneum = this.character.maxArkaneum;
    this.character.save();
    
    this.updateArkaneumDisplay();
    this.renderSpellsList();
    this.app.updateSummary();
    this.app.showNotification("Arkaneum vollständig regeneriert!");
  },

  updateArkaneumDisplay() {
    const currentEl = document.getElementById("arkaneum-current");
    const maxEl = document.getElementById("arkaneum-max");
    const barEl = document.getElementById("arkaneum-bar");
    const curseBanner = document.getElementById("arkanfluch-banner");

    const current = this.character.currentArkaneum;
    const max = this.character.maxArkaneum;

    if (currentEl) currentEl.textContent = current;
    if (maxEl) maxEl.textContent = max;

    if (barEl) {
      const pct = max > 0 ? (current / max) * 100 : 0;
      barEl.style.width = `${pct}%`;
    }

    // Check Arkanfluch: If current Arkaneum < cost of cheapest spell in school
    const school = this.character.magicSchool;
    const spells = HTBAH_SPELLS[school] || [];
    let minCost = 5; // Default fallback
    if (spells.length > 0) {
      minCost = Math.min(...spells.map(s => s.cost));
    }

    const hasCurse = current < minCost;

    if (curseBanner) {
      if (hasCurse) {
        curseBanner.classList.remove("hidden");
      } else {
        curseBanner.classList.add("hidden");
      }
    }

    this.hasArkanfluch = hasCurse;
  }
};

window.MagicTab = MagicTab;
