// HTBAH-Creator - Settings Tab Controller

const SettingsTab = {
  init(character, app) {
    this.character = character;
    this.app = app;
    this.setupEventListeners();
  },

  setupEventListeners() {
    // Custom skill form
    const formSkill = document.getElementById("form-settings-add-skill");
    if (formSkill) {
      formSkill.addEventListener("submit", (e) => {
        e.preventDefault();
        this.addCustomSkill();
      });
    }

    // JSON import file listener
    const importInput = document.getElementById("settings-import-file");
    if (importInput) {
      importInput.addEventListener("change", (e) => {
        this.importCharacter(e);
      });
    }

    // Reset button listener
    const resetBtn = document.getElementById("btn-settings-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        this.resetAllData();
      });
    }
  },

  render() {
    this.renderCustomSkillsList();
    this.renderCustomSpeciesEditor();
  },

  addCustomSkill() {
    const nameInput = document.getElementById("settings-skill-name");
    const groupSelect = document.getElementById("settings-skill-group");
    const descInput = document.getElementById("settings-skill-desc");

    if (!nameInput || nameInput.value.trim() === "") {
      alert("Bitte einen Fähigkeitsnamen eingeben.");
      return;
    }

    const newSkill = {
      name: nameInput.value.trim(),
      group: groupSelect ? groupSelect.value : "Handeln",
      desc: descInput ? descInput.value.trim() : ""
    };

    // Check duplicates
    const allPresets = HTBAH_SKILLS[newSkill.group] || [];
    const isDuplicatePreset = allPresets.some(s => s.name.toLowerCase() === newSkill.name.toLowerCase());
    const isDuplicateCustom = this.character.customSkills.some(s => s.name.toLowerCase() === newSkill.name.toLowerCase());

    if (isDuplicatePreset || isDuplicateCustom) {
      alert(`Eine Fähigkeit mit dem Namen "${newSkill.name}" existiert bereits!`);
      return;
    }

    this.character.customSkills.push(newSkill);
    this.character.save();

    nameInput.value = "";
    if (descInput) descInput.value = "";

    this.renderCustomSkillsList();
    this.app.updateSummary();
    this.app.showNotification(`Benutzerdefinierte Fähigkeit "${newSkill.name}" erstellt.`);
  },

  deleteCustomSkill(name) {
    if (!confirm(`Fähigkeit "${name}" wirklich löschen? Dadurch werden auch alle darauf verteilten Punkte gelöscht.`)) return;

    this.character.customSkills = this.character.customSkills.filter(s => s.name !== name);
    delete this.character.skillsHorseshoe[name]; // Clean up allocated points
    this.character.save();

    this.renderCustomSkillsList();
    this.app.updateSummary();
  },

  renderCustomSkillsList() {
    const container = document.getElementById("settings-custom-skills-list");
    if (!container) return;
    container.innerHTML = "";

    if (this.character.customSkills.length === 0) {
      container.innerHTML = `<li class="settings-list-item empty">Keine benutzerdefinierten Fähigkeiten erstellt.</li>`;
      return;
    }

    this.character.customSkills.forEach(s => {
      const li = document.createElement("li");
      li.className = "settings-list-item glass";
      li.innerHTML = `
        <div class="item-info">
          <strong>${s.name}</strong> (${s.group})
          ${s.desc ? `<p class="item-subtext">${s.desc}</p>` : ""}
        </div>
        <button class="btn-danger-sm" onclick="SettingsTab.deleteCustomSkill('${s.name}')">Löschen</button>
      `;
      container.appendChild(li);
    });
  },

  renderCustomSpeciesEditor() {
    const editor = document.getElementById("custom-species-editor-container");
    if (!editor) return;
    editor.innerHTML = "";

    // We render this editor only if they have selected "Custom" or want to configure it.
    // However, it is always nice to let them prepare it in Settings.
    
    // List all possible skills to attach modifiers to
    let skillsList = [];
    for (const group in HTBAH_SKILLS) {
      HTBAH_SKILLS[group].forEach(s => {
        skillsList.push({ name: s.name, group: group });
      });
    }
    // Also include custom skills
    this.character.customSkills.forEach(s => {
      skillsList.push({ name: s.name, group: s.group });
    });

    const customName = this.character.customSpeciesName || "Eigene Spezies";
    const customSpecial = this.character.customSpeciesSpecial || "";

    let skillsModHtml = "";
    skillsList.forEach(s => {
      const currentMod = this.character.customSpeciesMods[s.name] || 0;
      skillsModHtml += `
        <div class="species-mod-row">
          <label class="mod-label">${s.name} (${s.group[0]}):</label>
          <input type="number" class="input-mod" value="${currentMod}" data-skill="${s.name}" onchange="SettingsTab.updateCustomSpeciesMod('${s.name}', this.value)">
        </div>
      `;
    });

    editor.innerHTML = `
      <div class="custom-species-form glass">
        <h4>Eigene Spezies konfigurieren</h4>
        <p class="subtext">Wähle „[Eigene Spezies]" im Profil-Tab aus, damit diese Spezies-Werte auf deinen Charakterbogen angewendet werden.</p>
        
        <div class="form-group">
          <label for="custom-species-name-input">Spezies-Name:</label>
          <input type="text" id="custom-species-name-input" value="${customName}" oninput="SettingsTab.updateCustomSpeciesName(this.value)">
        </div>

        <div class="form-group">
          <label for="custom-species-special-input">Besondere Eigenschaft / Beschreibung:</label>
          <textarea id="custom-species-special-input" rows="2" oninput="SettingsTab.updateCustomSpeciesSpecial(this.value)">${customSpecial}</textarea>
        </div>

        <h5>Fähigkeiten Modifikatoren (Boni / Mali)</h5>
        <div class="species-mods-grid">
          ${skillsModHtml}
        </div>
      </div>
    `;
  },

  updateCustomSpeciesName(value) {
    this.character.customSpeciesName = value;
    this.character.save();
    this.app.updateSummary();
  },

  updateCustomSpeciesSpecial(value) {
    this.character.customSpeciesSpecial = value;
    this.character.save();
    this.app.updateSummary();
  },

  updateCustomSpeciesMod(skillName, value) {
    const num = parseInt(value) || 0;
    if (num === 0) {
      delete this.character.customSpeciesMods[skillName];
    } else {
      this.character.customSpeciesMods[skillName] = num;
    }
    this.character.save();
    this.app.updateSummary();
    
    // In case skill numbers need to refresh immediately on screens
    if (this.character.species === "Custom") {
      this.app.updateSummary();
    }
  },

  importCharacter(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      const success = this.character.importJSON(content);
      if (success) {
        alert("Charakter erfolgreich geladen!");
        // Refresh page completely to load new character state
        window.location.reload();
      } else {
        alert("Fehler beim Importieren: Ungültiges Dateiformat.");
      }
    };
    reader.readAsText(file);
  },

  resetAllData() {
    if (!confirm("Möchtest du wirklich alle Charakterdaten und Einstellungen löschen? Dies setzt die App komplett zurück.")) {
      return;
    }
    localStorage.removeItem("htbah_creator_character");
    window.location.reload();
  }
};

window.SettingsTab = SettingsTab;
