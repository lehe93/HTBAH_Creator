// HTBAH-Creator - Settings Tab Controller

const SettingsTab = {
  editingSkillId: null,
  editingSchoolId: null,
  editingSpellId: null,
  editingWeaponPresetId: null,
  editingItemPresetId: null,

  init(character, app) {
    this.character = character;
    this.app = app;
    this.setupEventListeners();
    this.updateMagicSchoolDropdowns();
  },

  setupEventListeners() {
    // Custom skill form
    const formSkill = document.getElementById("form-settings-add-skill");
    if (formSkill) {
      formSkill.addEventListener("submit", (e) => {
        e.preventDefault();
        this.addOrUpdateCustomSkill();
      });
    }

    // Custom weapon preset form
    const formWeapon = document.getElementById("form-settings-add-weapon");
    if (formWeapon) {
      formWeapon.addEventListener("submit", (e) => {
        e.preventDefault();
        this.addOrUpdateCustomWeapon();
      });
    }

    // Custom item preset form
    const formItem = document.getElementById("form-settings-add-item");
    if (formItem) {
      formItem.addEventListener("submit", (e) => {
        e.preventDefault();
        this.addOrUpdateCustomItem();
      });
    }

    // Custom magic school form
    const formSchool = document.getElementById("form-settings-add-school");
    if (formSchool) {
      formSchool.addEventListener("submit", (e) => {
        e.preventDefault();
        this.addOrUpdateMagicSchool();
      });
    }

    // Custom spell form
    const formSpell = document.getElementById("form-settings-add-spell");
    if (formSpell) {
      formSpell.addEventListener("submit", (e) => {
        e.preventDefault();
        this.addOrUpdateSpell();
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
    this.renderCustomWeaponsList();
    this.renderCustomItemsList();
    this.renderMagicSchoolsList();
    this.renderSpellsList();
    this.renderSpeciesManager();
    this.updateMagicSchoolDropdowns();
  },

  addOrUpdateCustomSkill() {
    const editIdInput = document.getElementById("settings-skill-edit-id");
    const nameInput = document.getElementById("settings-skill-name");
    const groupSelect = document.getElementById("settings-skill-group");
    const descInput = document.getElementById("settings-skill-desc");

    if (!nameInput || nameInput.value.trim() === "") {
      alert("Bitte einen Fähigkeitsnamen eingeben.");
      return;
    }

    const editId = editIdInput ? editIdInput.value : "";
    const nameVal = nameInput.value.trim();
    const groupVal = groupSelect ? groupSelect.value : "Handeln";
    const descVal = descInput ? descInput.value.trim() : "";

    // Check if editing standard skill
    const isStandard = Object.keys(HTBAH_SKILLS).some(group => 
      HTBAH_SKILLS[group].some(s => s.name === editId)
    );

    if (editId) {
      if (isStandard) {
        // Edit standard skill
        if (!this.character.modifiedStandardSkills) {
          this.character.modifiedStandardSkills = {};
        }
        this.character.modifiedStandardSkills[editId] = {
          name: nameVal,
          group: groupVal,
          desc: descVal
        };
        this.app.showNotification(`Standard-Fähigkeit "${editId}" aktualisiert.`);
      } else {
        // Edit custom skill
        if (!this.character.customSkills) {
          this.character.customSkills = [];
        }
        const index = this.character.customSkills.findIndex(s => s.name === editId);
        if (index !== -1) {
          const oldName = editId;
          const newName = nameVal;
          
          this.character.customSkills[index] = {
            name: newName,
            group: groupVal,
            desc: descVal
          };

          // Rename point allocated key
          if (oldName !== newName) {
            if (this.character.skillsHorseshoe[oldName] !== undefined) {
              this.character.skillsHorseshoe[newName] = this.character.skillsHorseshoe[oldName];
              delete this.character.skillsHorseshoe[oldName];
            }
          }
          this.app.showNotification(`Fähigkeit "${newName}" aktualisiert.`);
        }
      }
    } else {
      // Create new custom skill
      const newSkill = {
        name: nameVal,
        group: groupVal,
        desc: descVal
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
      this.app.showNotification(`Fähigkeit "${newSkill.name}" erstellt.`);
    }

    this.character.save();
    this.cancelSkillPresetEdit();
    this.renderCustomSkillsList();
    this.app.updateSummary();
  },

  startSkillPresetEdit(name) {
    let isCustom = this.character.customSkills.some(s => s.name === name);
    let skill = null;
    if (isCustom) {
      skill = this.character.customSkills.find(s => s.name === name);
    } else {
      let standardSkill = null;
      for (const group in HTBAH_SKILLS) {
        const found = HTBAH_SKILLS[group].find(s => s.name === name);
        if (found) {
          standardSkill = { name: found.name, group: group, desc: found.desc };
          break;
        }
      }
      if (standardSkill) {
        const mod = (this.character.modifiedStandardSkills && this.character.modifiedStandardSkills[name]) || {};
        skill = {
          name: name,
          displayName: mod.name !== undefined ? mod.name : name,
          group: mod.group !== undefined ? mod.group : standardSkill.group,
          desc: mod.desc !== undefined ? mod.desc : standardSkill.desc
        };
      }
    }
    if (!skill) return;

    this.editingSkillId = name;
    document.getElementById("settings-skill-edit-id").value = name;
    document.getElementById("settings-skill-name").value = isCustom ? skill.name : skill.displayName;
    document.getElementById("settings-skill-group").value = skill.group;
    document.getElementById("settings-skill-desc").value = skill.desc;

    document.getElementById("btn-settings-skill-submit").textContent = "Fähigkeit speichern";
    document.getElementById("btn-settings-skill-cancel").classList.remove("hidden");
  },

  cancelSkillPresetEdit() {
    this.editingSkillId = null;
    const editIdInput = document.getElementById("settings-skill-edit-id");
    if (editIdInput) editIdInput.value = "";
    
    const nameInput = document.getElementById("settings-skill-name");
    if (nameInput) nameInput.value = "";

    const descInput = document.getElementById("settings-skill-desc");
    if (descInput) descInput.value = "";

    const submitBtn = document.getElementById("btn-settings-skill-submit");
    if (submitBtn) submitBtn.textContent = "Fähigkeit erstellen";

    const cancelBtn = document.getElementById("btn-settings-skill-cancel");
    if (cancelBtn) cancelBtn.classList.add("hidden");
  },

  deleteCustomSkill(name) {
    if (!confirm(`Fähigkeit "${name}" wirklich löschen? Dadurch werden auch alle darauf verteilten Punkte gelöscht.`)) return;

    this.character.customSkills = this.character.customSkills.filter(s => s.name !== name);
    delete this.character.skillsHorseshoe[name]; // Clean up allocated points
    this.character.save();

    if (this.editingSkillId === name) {
      this.cancelSkillPresetEdit();
    }
    this.renderCustomSkillsList();
    this.app.updateSummary();
  },

  resetStandardSkill(name) {
    if (this.character.modifiedStandardSkills && this.character.modifiedStandardSkills[name]) {
      delete this.character.modifiedStandardSkills[name];
      this.character.save();
      if (this.editingSkillId === name) {
        this.cancelSkillPresetEdit();
      }
      this.renderCustomSkillsList();
      this.app.updateSummary();
      this.app.showNotification(`Fähigkeit "${name}" auf Standardwert zurückgesetzt.`);
    }
  },

  renderCustomSkillsList() {
    const container = document.getElementById("settings-custom-skills-list");
    if (!container) return;
    container.innerHTML = "";

    // 1. Render standard skills
    const modMap = this.character.modifiedStandardSkills || {};
    for (const group in HTBAH_SKILLS) {
      HTBAH_SKILLS[group].forEach(s => {
        const mod = modMap[s.name];
        const displayName = mod ? mod.name : s.name;
        const activeGroup = mod ? mod.group : group;
        const desc = mod ? mod.desc : s.desc;
        const isModified = !!mod;

        const li = document.createElement("li");
        li.className = "settings-list-item glass";

        const badgeHtml = isModified
          ? `<span class="badge badge-purple" style="font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Standard (Editiert)</span>`
          : `<span class="badge badge-gold" style="font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Standard</span>`;

        li.innerHTML = `
          <div class="item-info">
            <strong>${displayName}</strong> ${badgeHtml} <br>
            <span style="font-size: 0.85rem; color: var(--color-text-muted);">Gruppe: ${activeGroup}</span>
            ${desc ? `<p class="item-subtext">${desc}</p>` : ""}
          </div>
          <div class="card-actions">
            <button class="btn-primary-sm" onclick="SettingsTab.startSkillPresetEdit('${s.name}')">Bearbeiten</button>
            ${isModified ? `<button class="btn-danger-sm" onclick="SettingsTab.resetStandardSkill('${s.name}')" style="margin-left: 5px;">Reset</button>` : ""}
          </div>
        `;
        container.appendChild(li);
      });
    }

    // 2. Render custom skills
    const customSkills = this.character.customSkills || [];
    if (customSkills.length > 0) {
      customSkills.forEach(s => {
        const li = document.createElement("li");
        li.className = "settings-list-item glass";
        li.innerHTML = `
          <div class="item-info">
            <strong>${s.name}</strong> <span class="badge" style="background-color: var(--color-primary); color: #fff; font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Eigene</span> <br>
            <span style="font-size: 0.85rem; color: var(--color-text-muted);">Gruppe: ${s.group}</span>
            ${s.desc ? `<p class="item-subtext">${s.desc}</p>` : ""}
          </div>
          <div class="card-actions">
            <button class="btn-primary-sm" onclick="SettingsTab.startSkillPresetEdit('${s.name}')">Bearbeiten</button>
            <button class="btn-danger-sm" onclick="SettingsTab.deleteCustomSkill('${s.name}')">Löschen</button>
          </div>
        `;
        container.appendChild(li);
      });
    }
  },

  renderSpeciesManager() {
    const container = document.getElementById("settings-species-manager");
    if (!container) return;

    // Build skill list for mod grid
    let skillsList = [];
    for (const group in HTBAH_SKILLS) {
      HTBAH_SKILLS[group].forEach(s => skillsList.push({ name: s.name, group }));
    }
    (this.character.customSkills || []).forEach(s => skillsList.push({ name: s.name, group: s.group }));

    const buildModGrid = (existingMods = {}) => {
      return skillsList.map(s => {
        const val = existingMods[s.name] || 0;
        return `<div class="species-mod-row">
          <label class="mod-label">${s.name} <span style="color:var(--color-text-muted);font-size:0.75rem">(${s.group[0]})</span>:</label>
          <input type="number" class="input-mod" value="${val}" data-skill="${s.name}">
        </div>`;
      }).join("");
    };

    // --- Zone A: Standard species ---
    const standardHtml = HTBAH_SPECIES.map(s => {
      const override = this.character.modifiedStandardSpecies?.[s.name] || {};
      const isModified = !!this.character.modifiedStandardSpecies?.[s.name];
      const displayName = override.name || s.name;
      const mods = override.mods || s.mods || {};
      const modChips = Object.entries(mods).map(([k, v]) =>
        `<span class="species-badge ${v > 0 ? "bonus" : "malus"}">${v > 0 ? "+" : ""}${v} ${k}</span>`
      ).join("");
      return `
        <li class="settings-list-item glass" id="species-std-item-${s.name.replace(/\s/g, "_")}">
          <div class="item-info">
            <strong>${displayName}</strong>
            ${isModified ? `<span class="badge" style="background:var(--color-gold);color:#1a1028;font-size:0.7rem;padding:2px 6px;margin-left:6px;vertical-align:middle;">Bearbeitet</span>` : ""}
            <br><span style="font-size:0.8rem;color:var(--color-text-muted);">${override.origin || s.origin}</span>
            <div class="species-mod-chips" style="margin-top:4px;">${modChips}</div>
          </div>
          <div class="card-actions">
            <button class="btn-primary-sm" onclick="SettingsTab.startStandardSpeciesEdit('${s.name}')">Bearbeiten</button>
            ${isModified ? `<button class="btn-secondary-sm" onclick="SettingsTab.resetStandardSpeciesOverride('${s.name}')">Zurücksetzen</button>` : ""}
          </div>
        </li>`;
    }).join("");

    // --- Zone B: New custom species form ---
    const editingId = this._editingCustomSpeciesId || null;
    const editingCustom = editingId ? this.character.customSpeciesList.find(s => s.id === editingId) : null;
    const formTitle = editingCustom ? `Eigene Spezies bearbeiten: ${editingCustom.name}` : "Neue eigene Spezies erstellen";
    const customFormHtml = `
      <div class="settings-card glass" style="margin-bottom:16px;">
        <h4 style="color:var(--color-gold);margin-bottom:12px;">${formTitle}</h4>
        <input type="hidden" id="settings-species-edit-id" value="${editingId || ""}">
        <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
          <div class="form-group">
            <label for="settings-species-name">Name der Spezies:</label>
            <input type="text" id="settings-species-name" value="${editingCustom?.name || ""}" placeholder="z.B. Sandvolk">
          </div>
          <div class="form-group">
            <label for="settings-species-origin">Herkunftsplanet:</label>
            <input type="text" id="settings-species-origin" value="${editingCustom?.origin || ""}" placeholder="z.B. Wüstenmond Xerx">
          </div>
          <div class="form-group" style="grid-column:span 2;">
            <label for="settings-species-desc">Kurzbeschreibung:</label>
            <input type="text" id="settings-species-desc" value="${editingCustom?.desc || ""}" placeholder="Kurze Beschreibung der Spezies">
          </div>
          <div class="form-group" style="grid-column:span 2;">
            <label for="settings-species-special">Sonderfähigkeit:</label>
            <textarea id="settings-species-special" rows="2" placeholder="Spezielle Fähigkeiten oder Eigenschaften">${editingCustom?.special || ""}</textarea>
          </div>
        </div>
        <h5 style="margin-bottom:8px;font-size:0.85rem;">Fähigkeiten-Modifikatoren (Boni / Mali)</h5>
        <div class="species-mods-grid">${buildModGrid(editingCustom?.mods || {})}</div>
        <div class="edit-form-actions" style="margin-top:12px;">
          <button class="btn-primary" onclick="SettingsTab.saveCustomSpecies()" style="width:100%;">
            ${editingCustom ? "Änderungen speichern" : "Eigene Spezies erstellen"}
          </button>
          ${editingCustom ? `<button class="btn-secondary-sm" style="margin-top:8px;width:100%;" onclick="SettingsTab.cancelCustomSpeciesEdit()">Abbrechen</button>` : ""}
        </div>
      </div>`;

    // --- Zone C: Custom species list ---
    const customList = (this.character.customSpeciesList || []);
    const customListHtml = customList.length === 0
      ? `<p class="subtext" style="color:var(--color-text-muted);font-size:0.85rem;">Noch keine eigenen Spezies erstellt.</p>`
      : `<ul class="settings-list">${customList.map(s => {
        const mods = s.mods || {};
        const chips = Object.entries(mods).map(([k, v]) =>
          `<span class="species-badge ${v > 0 ? "bonus" : "malus"}">${v > 0 ? "+" : ""}${v} ${k}</span>`
        ).join("");
        return `<li class="settings-list-item glass">
          <div class="item-info">
            <strong>${s.name}</strong> <span class="badge" style="background:var(--color-primary);color:#fff;font-size:0.7rem;padding:2px 6px;margin-left:6px;vertical-align:middle;">Eigene</span>
            <br><span style="font-size:0.8rem;color:var(--color-text-muted);">${s.origin || "Unbekannt"}</span>
            <div class="species-mod-chips" style="margin-top:4px;">${chips}</div>
          </div>
          <div class="card-actions">
            <button class="btn-primary-sm" onclick="SettingsTab.startCustomSpeciesEdit('${s.id}')">Bearbeiten</button>
            <button class="btn-danger-sm" onclick="SettingsTab.deleteCustomSpecies('${s.id}')">Löschen</button>
          </div>
        </li>`;
      }).join("")}</ul>`;

    container.innerHTML = `
      <div class="settings-card glass" style="margin-bottom:20px;">
        <h3 style="color:var(--color-gold);margin-bottom:8px;">Spezies verwalten</h3>
        <p class="subtext" style="font-size:0.8rem;color:var(--color-text-muted);margin-bottom:16px;">
          Bearbeite die Boni und Mali der Standard-Spezies oder erstelle völlig neue eigene Spezies für deine Kampagne.
        </p>
        <h4 style="font-size:0.95rem;margin-bottom:10px;">Standard-Spezies</h4>
        <ul class="settings-list" style="margin-bottom:0;">${standardHtml}</ul>

        <!-- Inline edit area for standard species (populated by startStandardSpeciesEdit) -->
        <div id="standard-species-edit-area" style="margin-top:16px;"></div>
      </div>

      ${customFormHtml}

      <div class="settings-card glass">
        <h4 style="font-size:0.95rem;margin-bottom:10px;">Eigene Spezies</h4>
        ${customListHtml}
      </div>
    `;
  },

  startStandardSpeciesEdit(name) {
    const editArea = document.getElementById("standard-species-edit-area");
    if (!editArea) return;
    const base = HTBAH_SPECIES.find(s => s.name === name);
    if (!base) return;
    const override = this.character.modifiedStandardSpecies?.[name] || {};

    let skillsList = [];
    for (const group in HTBAH_SKILLS) {
      HTBAH_SKILLS[group].forEach(s => skillsList.push({ name: s.name, group }));
    }
    (this.character.customSkills || []).forEach(s => skillsList.push({ name: s.name, group: s.group }));

    const currentMods = override.mods || base.mods || {};
    const modGridHtml = skillsList.map(s => {
      const val = currentMods[s.name] || 0;
      return `<div class="species-mod-row">
        <label class="mod-label">${s.name} <span style="color:var(--color-text-muted);font-size:0.75rem">(${s.group[0]})</span>:</label>
        <input type="number" class="input-mod" value="${val}" data-skill="${s.name}">
      </div>`;
    }).join("");

    editArea.innerHTML = `
      <div class="custom-species-form glass" style="margin-top:0;">
        <h4 style="color:var(--color-gold);margin-bottom:12px;">${base.name} bearbeiten</h4>
        <input type="hidden" id="std-species-edit-key" value="${name}">
        <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
          <div class="form-group">
            <label>Name (überschreiben):</label>
            <input type="text" id="std-species-name" value="${override.name || base.name}">
          </div>
          <div class="form-group">
            <label>Herkunftsplanet:</label>
            <input type="text" id="std-species-origin" value="${override.origin || base.origin}">
          </div>
          <div class="form-group" style="grid-column:span 2;">
            <label>Beschreibung:</label>
            <input type="text" id="std-species-desc" value="${override.desc || base.desc || ""}">
          </div>
          <div class="form-group" style="grid-column:span 2;">
            <label>Sonderfähigkeit:</label>
            <textarea id="std-species-special" rows="2">${override.special || base.special || ""}</textarea>
          </div>
        </div>
        <h5 style="margin-bottom:8px;font-size:0.85rem;">Fähigkeiten-Modifikatoren</h5>
        <div class="species-mods-grid" id="std-species-mod-grid">${modGridHtml}</div>
        <div class="edit-form-actions" style="margin-top:12px;">
          <button class="btn-primary" onclick="SettingsTab.saveStandardSpeciesOverride()" style="width:100%;">Änderungen speichern</button>
          <button class="btn-secondary-sm" onclick="SettingsTab.cancelStandardSpeciesEdit()" style="margin-top:8px;width:100%;">Abbrechen</button>
        </div>
      </div>
    `;
    editArea.scrollIntoView({ behavior: "smooth", block: "nearest" });
  },

  saveStandardSpeciesOverride() {
    const key = document.getElementById("std-species-edit-key")?.value;
    if (!key) return;

    const name = document.getElementById("std-species-name")?.value.trim() || key;
    const origin = document.getElementById("std-species-origin")?.value.trim() || "";
    const desc = document.getElementById("std-species-desc")?.value.trim() || "";
    const special = document.getElementById("std-species-special")?.value.trim() || "";

    const mods = {};
    document.querySelectorAll("#std-species-mod-grid .input-mod").forEach(input => {
      const skill = input.dataset.skill;
      const val = parseInt(input.value) || 0;
      if (val !== 0) mods[skill] = val;
    });

    this.character.modifiedStandardSpecies[key] = { name, origin, desc, special, mods };
    this.character.save();
    this.app.populateSpeciesDropdown();
    this.app.renderSpeciesInfoPanel();
    this.app.updateSummary();
    if (this.character.species === key) {
      this.app.SkillsTab?.render();
    }
    this.renderSpeciesManager();
    this.app.showNotification(`Spezies „${name}" gespeichert.`);
  },

  cancelStandardSpeciesEdit() {
    const editArea = document.getElementById("standard-species-edit-area");
    if (editArea) editArea.innerHTML = "";
  },

  resetStandardSpeciesOverride(name) {
    if (!confirm(`Möchtest du die Änderungen an „${name}" wirklich zurücksetzen?`)) return;
    delete this.character.modifiedStandardSpecies[name];
    this.character.save();
    this.app.populateSpeciesDropdown();
    this.app.renderSpeciesInfoPanel();
    this.app.updateSummary();
    this.renderSpeciesManager();
    this.app.showNotification(`Spezies „${name}" zurückgesetzt.`);
  },

  startCustomSpeciesEdit(id) {
    this._editingCustomSpeciesId = id;
    this.renderSpeciesManager();
    const form = document.getElementById("settings-species-edit-id")?.closest(".settings-card");
    if (form) form.scrollIntoView({ behavior: "smooth", block: "nearest" });
  },

  cancelCustomSpeciesEdit() {
    this._editingCustomSpeciesId = null;
    this.renderSpeciesManager();
  },

  saveCustomSpecies() {
    const editId = document.getElementById("settings-species-edit-id")?.value || "";
    const name = document.getElementById("settings-species-name")?.value.trim();
    const origin = document.getElementById("settings-species-origin")?.value.trim() || "";
    const desc = document.getElementById("settings-species-desc")?.value.trim() || "";
    const special = document.getElementById("settings-species-special")?.value.trim() || "";

    if (!name) { alert("Bitte einen Namen für die Spezies eingeben."); return; }

    const mods = {};
    document.querySelectorAll(".species-mods-grid .input-mod").forEach(input => {
      const skill = input.dataset.skill;
      const val = parseInt(input.value) || 0;
      if (val !== 0) mods[skill] = val;
    });

    if (editId) {
      // Update existing
      const idx = this.character.customSpeciesList.findIndex(s => s.id === editId);
      if (idx >= 0) {
        this.character.customSpeciesList[idx] = { id: editId, name, origin, desc, special, mods };
      }
    } else {
      // Create new
      const newId = `sp_${Date.now()}`;
      this.character.customSpeciesList.push({ id: newId, name, origin, desc, special, mods });
    }

    this._editingCustomSpeciesId = null;
    this.character.save();
    this.app.populateSpeciesDropdown();
    this.app.renderSpeciesInfoPanel();
    this.app.updateSummary();
    this.renderSpeciesManager();
    this.app.showNotification(`Spezies „${name}" gespeichert.`);
  },

  deleteCustomSpecies(id) {
    const sp = this.character.customSpeciesList.find(s => s.id === id);
    if (!confirm(`Möchtest du die Spezies „${sp?.name || id}" wirklich löschen?`)) return;
    this.character.customSpeciesList = this.character.customSpeciesList.filter(s => s.id !== id);
    // If character was using this species, reset to Morbianer
    if (this.character.species === id) {
      this.character.species = "Morbianer";
      this.app.populateSpeciesDropdown();
    }
    this.character.save();
    this.app.renderSpeciesInfoPanel();
    this.app.updateSummary();
    this.renderSpeciesManager();
    this.app.showNotification(`Spezies gelöscht.`);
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
  },

  addOrUpdateCustomWeapon() {
    const editIdInput = document.getElementById("settings-weapon-edit-id");
    const nameInput = document.getElementById("settings-weapon-name");
    const dmgInput = document.getElementById("settings-weapon-dmg");
    const talentSelect = document.getElementById("settings-weapon-talent");
    const descInput = document.getElementById("settings-weapon-desc");

    if (!nameInput || nameInput.value.trim() === "") {
      alert("Bitte einen Waffen-Namen eingeben.");
      return;
    }

    const editId = editIdInput ? editIdInput.value : "";
    const weaponData = {
      name: nameInput.value.trim(),
      dmg: dmgInput ? dmgInput.value.trim() : "1W10",
      talent: talentSelect ? talentSelect.value : "Nahkampf",
      desc: descInput ? descInput.value.trim() : ""
    };

    if (editId && !editId.startsWith("wp-")) {
      // Modifying a standard weapon preset
      const oldName = editId;
      const newDmg = weaponData.dmg;
      const newDesc = weaponData.desc;
      const newCategory = weaponData.talent === "Fernkampf" ? "Fernkampf" :
                          weaponData.talent === "Arkane Kunde" ? "Magie" : "Nahkampf";

      // Propagate changes to equipped weapons of this type
      if (this.character.weapons) {
        this.character.weapons.forEach(w => {
          if (w.type === oldName) {
            w.dmg = newDmg;
            w.desc = newDesc;
            w.category = newCategory;
          }
        });
      }

      if (!this.character.modifiedStandardWeapons) {
        this.character.modifiedStandardWeapons = {};
      }
      this.character.modifiedStandardWeapons[editId] = {
        dmg: weaponData.dmg,
        talent: weaponData.talent,
        desc: weaponData.desc
      };
      this.app.showNotification(`Standard-Waffenvorlage "${editId}" aktualisiert.`);
    } else {
      // Custom weapon logic
      if (!this.character.customWeapons) {
        this.character.customWeapons = [];
      }

      if (editId) {
        // Update custom weapon preset and propagate changes to equipped weapons
        const existing = this.character.customWeapons.find(w => w.id === editId);
        if (existing) {
          const oldName = existing.name;
          const newName = weaponData.name;
          const newDmg = weaponData.dmg;
          const newDesc = weaponData.desc;
          const newCategory = weaponData.talent === "Fernkampf" ? "Fernkampf" :
                              weaponData.talent === "Arkane Kunde" ? "Magie" : "Nahkampf";

          if (this.character.weapons) {
            this.character.weapons.forEach(w => {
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
          }
        }

        const index = this.character.customWeapons.findIndex(w => w.id === editId);
        if (index !== -1) {
          weaponData.id = editId;
          this.character.customWeapons[index] = weaponData;
          this.app.showNotification(`Wappen-Vorlage "${weaponData.name}" aktualisiert.`);
        }
      } else {
        // Create new
        weaponData.id = "wp-" + Date.now();
        // Check duplicate name
        const isDuplicate = this.character.customWeapons.some(w => w.name.toLowerCase() === weaponData.name.toLowerCase()) || 
                            (HTBAH_WEAPON_SKILLS[weaponData.name] !== undefined);
        if (isDuplicate) {
          alert(`Eine Waffen-Vorlage mit dem Namen "${weaponData.name}" existiert bereits!`);
          return;
        }
        this.character.customWeapons.push(weaponData);
        this.app.showNotification(`Waffenvorlage "${weaponData.name}" erstellt.`);
      }
    }

    this.character.save();
    this.cancelWeaponPresetEdit();
    this.renderCustomWeaponsList();
    this.app.updateSummary();
  },

  startWeaponPresetEdit(id) {
    const isCustom = id.startsWith("wp-");
    let weapon = null;
    if (isCustom) {
      if (!this.character.customWeapons) return;
      weapon = this.character.customWeapons.find(w => w.id === id);
    } else {
      const standardPreset = HTBAH_WEAPON_SKILLS[id];
      if (standardPreset) {
        const mod = (this.character.modifiedStandardWeapons && this.character.modifiedStandardWeapons[id]) || {};
        weapon = {
          id: id,
          name: id,
          dmg: mod.dmg !== undefined ? mod.dmg : standardPreset.dmg,
          talent: mod.talent !== undefined ? mod.talent : standardPreset.talent,
          desc: mod.desc !== undefined ? mod.desc : standardPreset.desc
        };
      }
    }
    if (!weapon) return;

    this.editingWeaponPresetId = id;
    document.getElementById("settings-weapon-edit-id").value = id;
    
    const nameEl = document.getElementById("settings-weapon-name");
    nameEl.value = weapon.name;
    nameEl.readOnly = !isCustom; // Read-only for standard weapons to prevent name changes

    document.getElementById("settings-weapon-dmg").value = weapon.dmg;
    document.getElementById("settings-weapon-talent").value = weapon.talent;
    document.getElementById("settings-weapon-desc").value = weapon.desc;

    document.getElementById("btn-settings-weapon-submit").textContent = "Vorlage speichern";
    document.getElementById("btn-settings-weapon-cancel").classList.remove("hidden");
  },

  cancelWeaponPresetEdit() {
    this.editingWeaponPresetId = null;
    document.getElementById("settings-weapon-edit-id").value = "";
    
    const nameEl = document.getElementById("settings-weapon-name");
    nameEl.value = "";
    nameEl.readOnly = false; // Make writable again

    document.getElementById("settings-weapon-dmg").value = "1W10";
    document.getElementById("settings-weapon-talent").value = "Nahkampf";
    document.getElementById("settings-weapon-desc").value = "";

    document.getElementById("btn-settings-weapon-submit").textContent = "Vorlage erstellen";
    document.getElementById("btn-settings-weapon-cancel").classList.add("hidden");
  },

  deleteCustomWeapon(id) {
    if (!this.character.customWeapons) return;
    const weapon = this.character.customWeapons.find(w => w.id === id);
    if (!weapon) return;

    if (!confirm(`Waffen-Vorlage "${weapon.name}" wirklich löschen?`)) return;

    this.character.customWeapons = this.character.customWeapons.filter(w => w.id !== id);
    if (this.editingWeaponPresetId === id) {
      this.cancelWeaponPresetEdit();
    }
    this.character.save();
    this.renderCustomWeaponsList();
    this.app.updateSummary();
  },

  resetStandardWeapon(name) {
    if (this.character.modifiedStandardWeapons && this.character.modifiedStandardWeapons[name]) {
      delete this.character.modifiedStandardWeapons[name];

      // Revert equipped standard weapons of this type back to defaults
      const defaultPreset = HTBAH_WEAPON_SKILLS[name];
      if (defaultPreset && this.character.weapons) {
        const defaultCategory = defaultPreset.talent === "Fernkampf" ? "Fernkampf" :
                                defaultPreset.talent === "Arkane Kunde" ? "Magie" : "Nahkampf";
        this.character.weapons.forEach(w => {
          if (w.type === name) {
            w.dmg = defaultPreset.dmg;
            w.desc = defaultPreset.desc;
            w.category = defaultCategory;
          }
        });
      }

      this.character.save();
      if (this.editingWeaponPresetId === name) {
        this.cancelWeaponPresetEdit();
      }
      this.renderCustomWeaponsList();
      this.app.updateSummary();
      this.app.showNotification(`Vorlage "${name}" auf Standardwert zurückgesetzt.`);
    }
  },

  renderCustomWeaponsList() {
    const container = document.getElementById("settings-custom-weapons-list");
    if (!container) return;
    container.innerHTML = "";

    // 1. Render standard weapons
    const modMap = this.character.modifiedStandardWeapons || {};
    for (const key in HTBAH_WEAPON_SKILLS) {
      const standard = HTBAH_WEAPON_SKILLS[key];
      const mod = modMap[key];
      const dmg = mod ? mod.dmg : standard.dmg;
      const talent = mod ? mod.talent : standard.talent;
      const desc = mod ? mod.desc : standard.desc;
      const isModified = !!mod;

      const li = document.createElement("li");
      li.className = "settings-list-item glass";

      const badgeHtml = isModified
        ? `<span class="badge badge-purple" style="font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Standard (Editiert)</span>`
        : `<span class="badge badge-gold" style="font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Standard</span>`;

      li.innerHTML = `
        <div class="item-info">
          <strong>${key}</strong> ${badgeHtml} <br>
          <span style="font-size: 0.85rem; color: var(--color-text-muted);">${dmg}, ${talent}</span>
          ${desc ? `<p class="item-subtext">${desc}</p>` : ""}
        </div>
        <div class="card-actions">
          <button class="btn-primary-sm" onclick="SettingsTab.startWeaponPresetEdit('${key}')">Bearbeiten</button>
          ${isModified ? `<button class="btn-danger-sm" onclick="SettingsTab.resetStandardWeapon('${key}')" style="margin-left: 5px;">Reset</button>` : ""}
        </div>
      `;
      container.appendChild(li);
    }

    // 2. Render custom weapons
    if (this.character.customWeapons && this.character.customWeapons.length > 0) {
      this.character.customWeapons.forEach(w => {
        const li = document.createElement("li");
        li.className = "settings-list-item glass";
        li.innerHTML = `
          <div class="item-info">
            <strong>${w.name}</strong> <span class="badge" style="background-color: var(--color-primary); color: #fff; font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Eigene</span> <br>
            <span style="font-size: 0.85rem; color: var(--color-text-muted);">${w.dmg}, ${w.talent}</span>
            ${w.desc ? `<p class="item-subtext">${w.desc}</p>` : ""}
          </div>
          <div class="card-actions">
            <button class="btn-primary-sm" onclick="SettingsTab.startWeaponPresetEdit('${w.id}')">Bearbeiten</button>
            <button class="btn-danger-sm" onclick="SettingsTab.deleteCustomWeapon('${w.id}')">Löschen</button>
          </div>
        `;
        container.appendChild(li);
      });
    }
  },

  addOrUpdateCustomItem() {
    const editIdInput = document.getElementById("settings-item-edit-id");
    const nameInput = document.getElementById("settings-item-name");
    const descInput = document.getElementById("settings-item-desc");

    if (!nameInput || nameInput.value.trim() === "") {
      alert("Bitte einen Gegenstands-Namen eingeben.");
      return;
    }

    const editId = editIdInput ? editIdInput.value : "";
    const itemData = {
      name: nameInput.value.trim(),
      desc: descInput ? descInput.value.trim() : ""
    };

    if (!this.character.customItems) {
      this.character.customItems = [];
    }

    if (editId) {
      // Update
      const index = this.character.customItems.findIndex(i => i.id === editId);
      if (index !== -1) {
        itemData.id = editId;
        this.character.customItems[index] = itemData;
        this.app.showNotification(`Gegenstands-Vorlage "${itemData.name}" aktualisiert.`);
      }
    } else {
      // Create new
      itemData.id = "ip-" + Date.now();
      // Check duplicate name
      const isDuplicate = this.character.customItems.some(i => i.name.toLowerCase() === itemData.name.toLowerCase());
      if (isDuplicate) {
        alert(`Eine Gegenstands-Vorlage mit dem Namen "${itemData.name}" existiert bereits!`);
        return;
      }
      this.character.customItems.push(itemData);
      this.app.showNotification(`Gegenstandsvorlage "${itemData.name}" erstellt.`);
    }

    this.character.save();
    this.cancelItemPresetEdit();
    this.renderCustomItemsList();
    this.app.updateSummary();
  },

  startItemPresetEdit(id) {
    if (!this.character.customItems) return;
    const item = this.character.customItems.find(i => i.id === id);
    if (!item) return;

    this.editingItemPresetId = id;
    document.getElementById("settings-item-edit-id").value = id;
    document.getElementById("settings-item-name").value = item.name;
    document.getElementById("settings-item-desc").value = item.desc;

    document.getElementById("btn-settings-item-submit").textContent = "Vorlage speichern";
    document.getElementById("btn-settings-item-cancel").classList.remove("hidden");
  },

  cancelItemPresetEdit() {
    this.editingItemPresetId = null;
    document.getElementById("settings-item-edit-id").value = "";
    document.getElementById("settings-item-name").value = "";
    document.getElementById("settings-item-desc").value = "";

    document.getElementById("btn-settings-item-submit").textContent = "Vorlage erstellen";
    document.getElementById("btn-settings-item-cancel").classList.add("hidden");
  },

  deleteCustomItem(id) {
    if (!this.character.customItems) return;
    const item = this.character.customItems.find(i => i.id === id);
    if (!item) return;

    if (!confirm(`Gegenstands-Vorlage "${item.name}" wirklich löschen?`)) return;

    this.character.customItems = this.character.customItems.filter(i => i.id !== id);
    if (this.editingItemPresetId === id) {
      this.cancelItemPresetEdit();
    }
    this.character.save();
    this.renderCustomItemsList();
    this.app.updateSummary();
  },

  renderCustomItemsList() {
    const container = document.getElementById("settings-custom-items-list");
    if (!container) return;
    container.innerHTML = "";

    if (!this.character.customItems || this.character.customItems.length === 0) {
      container.innerHTML = `<li class="settings-list-item empty">Keine benutzerdefinierten Gegenstands-Vorlagen erstellt.</li>`;
      return;
    }

    this.character.customItems.forEach(i => {
      const li = document.createElement("li");
      li.className = "settings-list-item glass";
      li.innerHTML = `
        <div class="item-info">
          <strong>${i.name}</strong>
          ${i.desc ? `<p class="item-subtext">${i.desc}</p>` : ""}
        </div>
        <div class="card-actions">
          <button class="btn-primary-sm" onclick="SettingsTab.startItemPresetEdit('${i.id}')">Bearbeiten</button>
          <button class="btn-danger-sm" onclick="SettingsTab.deleteCustomItem('${i.id}')">Löschen</button>
        </div>
      `;
      container.appendChild(li);
    });
  },

  addOrUpdateMagicSchool() {
    const editIdInput = document.getElementById("settings-school-edit-id");
    const nameInput = document.getElementById("settings-school-name");
    const descInput = document.getElementById("settings-school-desc");

    if (!nameInput || nameInput.value.trim() === "") {
      alert("Bitte einen Namen für die Magieschule eingeben.");
      return;
    }

    const editId = editIdInput ? editIdInput.value : "";
    const nameVal = nameInput.value.trim();
    const descVal = descInput ? descInput.value.trim() : "";

    const standardSchools = Object.keys(HTBAH_SPELLS);
    const isStandard = standardSchools.includes(editId);

    if (editId) {
      if (isStandard) {
        if (!this.character.modifiedStandardSchools) {
          this.character.modifiedStandardSchools = {};
        }
        this.character.modifiedStandardSchools[editId] = {
          name: nameVal,
          desc: descVal
        };
        this.app.showNotification(`Standard-Magieschule "${editId}" aktualisiert.`);
      } else {
        const index = this.character.customMagicSchools.findIndex(cs => cs.id === editId);
        if (index !== -1) {
          this.character.customMagicSchools[index] = {
            id: editId,
            name: nameVal,
            desc: descVal
          };
          this.app.showNotification(`Magieschule "${nameVal}" aktualisiert.`);
        }
      }
    } else {
      // Check duplicate name in both standard and custom
      const schools = this.character.getMagicSchools();
      const isDuplicate = schools.some(s => s.name.toLowerCase() === nameVal.toLowerCase());
      if (isDuplicate) {
        alert(`Eine Magieschule mit dem Namen "${nameVal}" existiert bereits!`);
        return;
      }

      const newSchool = {
        id: "sc-" + Date.now(),
        name: nameVal,
        desc: descVal
      };
      if (!this.character.customMagicSchools) {
        this.character.customMagicSchools = [];
      }
      this.character.customMagicSchools.push(newSchool);
      this.app.showNotification(`Magieschule "${newSchool.name}" erstellt.`);
    }

    this.character.save();
    this.cancelSchoolEdit();
    this.renderMagicSchoolsList();
    this.updateMagicSchoolDropdowns();
    this.app.updateSummary();
  },

  startSchoolEdit(id) {
    const standardSchools = Object.keys(HTBAH_SPELLS);
    const isStandard = standardSchools.includes(id);
    let school = null;

    if (isStandard) {
      const mod = (this.character.modifiedStandardSchools && this.character.modifiedStandardSchools[id]) || {};
      const defaultDesc = id === "Elementi" ? "Beherrschung der vier Elemente." :
                          id === "Illusio" ? "Trugbilder und Sinnestäuschungen." :
                          id === "Alchemos" ? "Brauen von Elixieren und Säuren." :
                          id === "Natura" ? "Natur und Gestaltwandlung." : "Erschaffen von mechanischen Dienern.";
      school = {
        id: id,
        name: mod.name !== undefined ? mod.name : id,
        desc: mod.desc !== undefined ? mod.desc : defaultDesc
      };
    } else {
      school = this.character.customMagicSchools.find(cs => cs.id === id);
    }

    if (!school) return;

    this.editingSchoolId = id;
    document.getElementById("settings-school-edit-id").value = id;
    document.getElementById("settings-school-name").value = school.name;
    document.getElementById("settings-school-desc").value = school.desc;

    document.getElementById("btn-settings-school-submit").textContent = "Magieschule speichern";
    document.getElementById("btn-settings-school-cancel").classList.remove("hidden");
  },

  cancelSchoolEdit() {
    this.editingSchoolId = null;
    document.getElementById("settings-school-edit-id").value = "";
    document.getElementById("settings-school-name").value = "";
    document.getElementById("settings-school-desc").value = "";

    document.getElementById("btn-settings-school-submit").textContent = "Magieschule erstellen";
    document.getElementById("btn-settings-school-cancel").classList.add("hidden");
  },

  deleteSchool(id) {
    const school = this.character.customMagicSchools.find(cs => cs.id === id);
    if (!school) return;

    if (!confirm(`Magieschule "${school.name}" wirklich löschen? Dadurch werden auch alle darin erstellten Zauber gelöscht.`)) return;

    this.character.customMagicSchools = this.character.customMagicSchools.filter(cs => cs.id !== id);
    // Clean up spells in this school
    this.character.customSpells = this.character.customSpells.filter(s => s.school !== id);
    
    // Reset active character magic school if it was this one
    if (this.character.magicSchool === id) {
      this.character.magicSchool = "Elementi";
    }

    this.character.save();
    if (this.editingSchoolId === id) {
      this.cancelSchoolEdit();
    }
    this.renderMagicSchoolsList();
    this.updateMagicSchoolDropdowns();
    this.app.updateSummary();
  },

  resetStandardSchool(id) {
    if (this.character.modifiedStandardSchools && this.character.modifiedStandardSchools[id]) {
      delete this.character.modifiedStandardSchools[id];
      this.character.save();
      if (this.editingSchoolId === id) {
        this.cancelSchoolEdit();
      }
      this.renderMagicSchoolsList();
      this.updateMagicSchoolDropdowns();
      this.app.updateSummary();
      this.app.showNotification(`Magieschule "${id}" auf Standardwert zurückgesetzt.`);
    }
  },

  renderMagicSchoolsList() {
    const container = document.getElementById("settings-magic-schools-list");
    if (!container) return;
    container.innerHTML = "";

    const schools = this.character.getMagicSchools();
    schools.forEach(s => {
      const li = document.createElement("li");
      li.className = "settings-list-item glass";

      let badgeHtml = "";
      let actionsHtml = "";

      if (s.isCustom) {
        badgeHtml = `<span class="badge" style="background-color: var(--color-primary); color: #fff; font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Eigene</span>`;
        actionsHtml = `
          <button class="btn-primary-sm" onclick="SettingsTab.startSchoolEdit('${s.id}')">Bearbeiten</button>
          <button class="btn-danger-sm" onclick="SettingsTab.deleteSchool('${s.id}')">Löschen</button>
        `;
      } else {
        badgeHtml = s.isModified
          ? `<span class="badge badge-purple" style="font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Standard (Editiert)</span>`
          : `<span class="badge badge-gold" style="font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Standard</span>`;
        actionsHtml = `
          <button class="btn-primary-sm" onclick="SettingsTab.startSchoolEdit('${s.id}')">Bearbeiten</button>
          ${s.isModified ? `<button class="btn-danger-sm" onclick="SettingsTab.resetStandardSchool('${s.id}')" style="margin-left: 5px;">Reset</button>` : ""}
        `;
      }

      li.innerHTML = `
        <div class="item-info">
          <strong>${s.name}</strong> ${badgeHtml}
          ${s.desc ? `<p class="item-subtext">${s.desc}</p>` : ""}
        </div>
        <div class="card-actions">
          ${actionsHtml}
        </div>
      `;
      container.appendChild(li);
    });
  },

  updateMagicSchoolDropdowns() {
    const schools = this.character.getMagicSchools();
    
    // 1. Settings spell school select
    const spellSchoolSelect = document.getElementById("settings-spell-school");
    if (spellSchoolSelect) {
      const prevVal = spellSchoolSelect.value;
      spellSchoolSelect.innerHTML = "";
      schools.forEach(s => {
        const option = document.createElement("option");
        option.value = s.id;
        option.textContent = s.name;
        spellSchoolSelect.appendChild(option);
      });
      if (schools.some(s => s.id === prevVal)) {
        spellSchoolSelect.value = prevVal;
      }
    }

    // 2. Settings spell filter select
    const filterSelect = document.getElementById("settings-spell-filter-school");
    if (filterSelect) {
      const prevVal = filterSelect.value;
      filterSelect.innerHTML = "";
      
      schools.forEach(s => {
        const option = document.createElement("option");
        option.value = s.id;
        option.textContent = s.name;
        filterSelect.appendChild(option);
      });
      if (schools.some(s => s.id === prevVal)) {
        filterSelect.value = prevVal;
      } else if (schools.length > 0) {
        filterSelect.value = schools[0].id;
      }
    }

    // 3. Magic tab selected school select
    const magicSchoolSelect = document.getElementById("magic-school-select");
    if (magicSchoolSelect) {
      const prevVal = this.character.magicSchool;
      magicSchoolSelect.innerHTML = "";
      schools.forEach(s => {
        const option = document.createElement("option");
        option.value = s.id;
        option.textContent = s.name;
        magicSchoolSelect.appendChild(option);
      });
      if (schools.some(s => s.id === prevVal)) {
        magicSchoolSelect.value = prevVal;
      } else {
        magicSchoolSelect.value = "Elementi";
      }
    }
  },

  addOrUpdateSpell() {
    const editIdInput = document.getElementById("settings-spell-edit-id");
    const schoolSelect = document.getElementById("settings-spell-school");
    const nameInput = document.getElementById("settings-spell-name");
    const costInput = document.getElementById("settings-spell-cost");
    const descInput = document.getElementById("settings-spell-desc");

    if (!nameInput || nameInput.value.trim() === "") {
      alert("Bitte einen Zaubernamen eingeben.");
      return;
    }

    const editId = editIdInput ? editIdInput.value : "";
    const schoolVal = schoolSelect ? schoolSelect.value : "";
    const nameVal = nameInput.value.trim();
    const costVal = parseInt(costInput ? costInput.value : "0") || 0;
    const descVal = descInput ? descInput.value.trim() : "";

    // Determine if it is a standard spell key (original name)
    let isStandard = false;
    for (const schoolId in HTBAH_SPELLS) {
      if (HTBAH_SPELLS[schoolId].some(s => s.name === editId)) {
        isStandard = true;
        break;
      }
    }

    if (editId) {
      if (isStandard) {
        if (!this.character.modifiedStandardSpells) {
          this.character.modifiedStandardSpells = {};
        }
        this.character.modifiedStandardSpells[editId] = {
          name: nameVal,
          cost: costVal,
          desc: descVal
        };
        this.app.showNotification(`Standard-Zauber "${editId}" aktualisiert.`);
      } else {
        const index = this.character.customSpells.findIndex(s => s.id === editId);
        if (index !== -1) {
          this.character.customSpells[index] = {
            id: editId,
            school: schoolVal,
            name: nameVal,
            cost: costVal,
            desc: descVal
          };
          this.app.showNotification(`Zauberspruch "${nameVal}" aktualisiert.`);
        }
      }
    } else {
      // Check duplicate name in selected school
      const schoolSpells = this.character.getSpellsForSchool(schoolVal);
      const isDuplicate = schoolSpells.some(s => s.name.toLowerCase() === nameVal.toLowerCase());
      if (isDuplicate) {
        alert(`Ein Zauberspruch mit dem Namen "${nameVal}" existiert bereits in dieser Schule!`);
        return;
      }

      const newSpell = {
        id: "sp-" + Date.now(),
        school: schoolVal,
        name: nameVal,
        cost: costVal,
        desc: descVal
      };
      if (!this.character.customSpells) {
        this.character.customSpells = [];
      }
      this.character.customSpells.push(newSpell);
      this.app.showNotification(`Zauberspruch "${newSpell.name}" erstellt.`);
    }

    this.character.save();
    this.cancelSpellEdit();
    this.renderSpellsList();
    if (window.MagicTab) MagicTab.render();
    this.app.updateSummary();
  },

  startSpellEdit(id) {
    const isCustom = id.startsWith("sp-");
    let spell = null;
    if (isCustom) {
      spell = this.character.customSpells.find(s => s.id === id);
    } else {
      let standardSpell = null;
      let schoolId = null;
      for (const sId in HTBAH_SPELLS) {
        const found = HTBAH_SPELLS[sId].find(sp => sp.name === id);
        if (found) {
          standardSpell = found;
          schoolId = sId;
          break;
        }
      }
      if (standardSpell) {
        const mod = (this.character.modifiedStandardSpells && this.character.modifiedStandardSpells[id]) || {};
        spell = {
          id: id,
          school: schoolId,
          name: mod.name !== undefined ? mod.name : id,
          cost: mod.cost !== undefined ? mod.cost : standardSpell.cost,
          desc: mod.desc !== undefined ? mod.desc : standardSpell.desc,
          isStandard: true
        };
      }
    }

    if (!spell) return;

    this.editingSpellId = id;
    document.getElementById("settings-spell-edit-id").value = id;
    document.getElementById("settings-spell-school").value = spell.school;
    document.getElementById("settings-spell-school").disabled = !isCustom;
    document.getElementById("settings-spell-name").value = spell.name;
    document.getElementById("settings-spell-cost").value = spell.cost;
    document.getElementById("settings-spell-desc").value = spell.desc;

    document.getElementById("btn-settings-spell-submit").textContent = "Zauberspruch speichern";
    document.getElementById("btn-settings-spell-cancel").classList.remove("hidden");
  },

  cancelSpellEdit() {
    this.editingSpellId = null;
    document.getElementById("settings-spell-edit-id").value = "";
    document.getElementById("settings-spell-school").disabled = false;
    document.getElementById("settings-spell-name").value = "";
    document.getElementById("settings-spell-cost").value = "";
    document.getElementById("settings-spell-desc").value = "";

    document.getElementById("btn-settings-spell-submit").textContent = "Zauberspruch erstellen";
    document.getElementById("btn-settings-spell-cancel").classList.add("hidden");
  },

  deleteSpell(id) {
    const spell = this.character.customSpells.find(s => s.id === id);
    if (!spell) return;

    if (!confirm(`Zauberspruch "${spell.name}" wirklich löschen?`)) return;

    this.character.customSpells = this.character.customSpells.filter(s => s.id !== id);
    this.character.save();
    
    if (this.editingSpellId === id) {
      this.cancelSpellEdit();
    }
    this.renderSpellsList();
    if (window.MagicTab) MagicTab.render();
    this.app.updateSummary();
  },

  resetStandardSpell(name) {
    if (this.character.modifiedStandardSpells && this.character.modifiedStandardSpells[name]) {
      delete this.character.modifiedStandardSpells[name];
      this.character.save();
      if (this.editingSpellId === name) {
        this.cancelSpellEdit();
      }
      this.renderSpellsList();
      if (window.MagicTab) MagicTab.render();
      this.app.updateSummary();
      this.app.showNotification(`Zauberspruch "${name}" auf Standardwert zurückgesetzt.`);
    }
  },

  renderSpellsList() {
    const container = document.getElementById("settings-spells-list");
    if (!container) return;
    container.innerHTML = "";

    const filterSchoolSelect = document.getElementById("settings-spell-filter-school");
    if (!filterSchoolSelect) return;
    const activeSchoolId = filterSchoolSelect.value;
    if (!activeSchoolId) {
      container.innerHTML = `<li class="settings-list-item empty">Wähle zuerst eine Magieschule aus.</li>`;
      return;
    }

    const spells = this.character.getSpellsForSchool(activeSchoolId);
    if (spells.length === 0) {
      container.innerHTML = `<li class="settings-list-item empty">Keine Zaubersprüche in dieser Schule vorhanden.</li>`;
      return;
    }

    spells.forEach(s => {
      const li = document.createElement("li");
      li.className = "settings-list-item glass";

      let badgeHtml = "";
      let actionsHtml = "";
      const spellId = s.isCustom ? s.id : s.name;

      if (s.isCustom) {
        badgeHtml = `<span class="badge" style="background-color: var(--color-primary); color: #fff; font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Eigene</span>`;
        actionsHtml = `
          <button class="btn-primary-sm" onclick="SettingsTab.startSpellEdit('${spellId}')">Bearbeiten</button>
          <button class="btn-danger-sm" onclick="SettingsTab.deleteSpell('${spellId}')">Löschen</button>
        `;
      } else {
        badgeHtml = s.isModified
          ? `<span class="badge badge-purple" style="font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Standard (Editiert)</span>`
          : `<span class="badge badge-gold" style="font-size: 0.7rem; padding: 2px 6px; margin-left: 6px; vertical-align: middle;">Standard</span>`;
        actionsHtml = `
          <button class="btn-primary-sm" onclick="SettingsTab.startSpellEdit('${spellId}')">Bearbeiten</button>
          ${s.isModified ? `<button class="btn-danger-sm" onclick="SettingsTab.resetStandardSpell('${spellId}')" style="margin-left: 5px;">Reset</button>` : ""}
        `;
      }

      li.innerHTML = `
        <div class="item-info">
          <strong>${s.name}</strong> ${badgeHtml} <br>
          <span style="font-size: 0.85rem; color: var(--color-text-muted);">Kosten: ${s.cost} Arkaneum</span>
          ${s.desc ? `<p class="item-subtext">${s.desc}</p>` : ""}
        </div>
        <div class="card-actions">
          ${actionsHtml}
        </div>
      `;
      container.appendChild(li);
    });
  }
};

window.SettingsTab = SettingsTab;
