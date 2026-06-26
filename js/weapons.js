// HTBAH-Creator - Weapons and Inventory Tab Controller

const WeaponsTab = {
  editingWeaponId: null,
  editingItemId: null,

  init(character, app) {
    this.character = character;
    this.app = app;
    this.setupEventListeners();
  },

  setupEventListeners() {
    // Add Weapon form handler
    const formWeapon = document.getElementById("form-add-weapon");
    if (formWeapon) {
      formWeapon.addEventListener("submit", (e) => {
        e.preventDefault();
        this.addWeaponFromForm();
      });
    }

    // Weapon preset selector change
    const presetSelect = document.getElementById("weapon-preset-select");
    if (presetSelect) {
      presetSelect.addEventListener("change", (e) => {
        this.fillWeaponFormFromPreset(e.target.value);
      });
    }

    // Add Item form handler
    const formItem = document.getElementById("form-add-item");
    if (formItem) {
      formItem.addEventListener("submit", (e) => {
        e.preventDefault();
        this.addItemFromForm();
      });
    }

    // Item preset selector change
    const itemPresetSelect = document.getElementById("item-preset-select");
    if (itemPresetSelect) {
      itemPresetSelect.addEventListener("change", (e) => {
        this.fillItemFormFromPreset(e.target.value);
      });
    }

    // Currency updates
    const currencyNameInput = document.getElementById("currency-name-select");
    if (currencyNameInput) {
      currencyNameInput.addEventListener("change", (e) => {
        this.character.currencyName = e.target.value;
        this.character.save();
        this.app.updateSummary();
      });
    }

    const currencyAmountInput = document.getElementById("currency-amount-input");
    if (currencyAmountInput) {
      currencyAmountInput.addEventListener("input", (e) => {
        this.character.currencyAmount = parseInt(e.target.value) || 0;
        this.character.save();
        this.app.updateSummary();
      });
    }
  },

  render() {
    // Fill currency info
    const currencyNameInput = document.getElementById("currency-name-select");
    if (currencyNameInput) {
      // Ensure custom currencies from settings are also listed as options
      // (For now, standard options: Credits, Dollar, Gold, Taler/Schillinge)
      currencyNameInput.value = this.character.currencyName;
    }

    const currencyAmountInput = document.getElementById("currency-amount-input");
    if (currencyAmountInput) {
      currencyAmountInput.value = this.character.currencyAmount;
    }

    // Populate weapon preset selector
    const presetSelect = document.getElementById("weapon-preset-select");
    if (presetSelect) {
      const selectedValue = presetSelect.value;
      presetSelect.innerHTML = `<option value="">-- Preset wählen --</option>`;
      const allPresets = this.getWeaponPresets();
      for (const type in allPresets) {
        const opt = document.createElement("option");
        opt.value = type;
        opt.textContent = `${type} (${allPresets[type].dmg})`;
        presetSelect.appendChild(opt);
      }
      presetSelect.value = selectedValue;
    }

    // Populate item preset selector
    const itemPresetSelect = document.getElementById("item-preset-select");
    if (itemPresetSelect) {
      const selectedValue = itemPresetSelect.value;
      itemPresetSelect.innerHTML = `<option value="">-- Vorlage wählen --</option>`;
      if (this.character.customItems) {
        this.character.customItems.forEach(item => {
          const opt = document.createElement("option");
          opt.value = item.name;
          opt.textContent = item.name;
          itemPresetSelect.appendChild(opt);
        });
      }
      itemPresetSelect.value = selectedValue;
    }

    // Adapt layout for classic mode (hide abilities column and make grid 1-column)
    const abilitiesCol = document.getElementById("weapons-abilities-column");
    const weaponsLayout = document.querySelector(".weapons-layout");
    if (this.character.skillMode === "classic") {
      if (abilitiesCol) abilitiesCol.classList.add("hidden");
      if (weaponsLayout) weaponsLayout.classList.add("classic-mode");
    } else {
      if (abilitiesCol) abilitiesCol.classList.remove("hidden");
      if (weaponsLayout) weaponsLayout.classList.remove("classic-mode");
    }

    this.renderWeaponsList();
    this.renderItemsList();
    this.renderAbilities();
  },

  fillWeaponFormFromPreset(presetName) {
    const nameInput = document.getElementById("weapon-name-input");
    const typeSelect = document.getElementById("weapon-type-select");
    const dmgInput = document.getElementById("weapon-dmg-input");
    const descInput = document.getElementById("weapon-desc-input");

    if (!presetName) {
      if (nameInput) nameInput.value = "";
      if (typeSelect) typeSelect.value = "Nahkampf";
      if (dmgInput) dmgInput.value = "1W10";
      if (descInput) descInput.value = "";
      return;
    }

    const allPresets = this.getWeaponPresets();
    const preset = allPresets[presetName];
    if (preset) {
      if (nameInput) nameInput.value = presetName;
      if (typeSelect) {
        typeSelect.value = preset.talent === "Fernkampf" ? "Fernkampf" :
          preset.talent === "Arkane Kunde" ? "Magie" : "Nahkampf";
      }
      if (dmgInput) dmgInput.value = preset.dmg;
      if (descInput) descInput.value = preset.desc;
    }
  },

  addWeaponFromForm() {
    const nameInput = document.getElementById("weapon-name-input");
    const typeSelect = document.getElementById("weapon-type-select");
    const dmgInput = document.getElementById("weapon-dmg-input");
    const bonusInput = document.getElementById("weapon-bonus-input");
    const descInput = document.getElementById("weapon-desc-input");

    if (!nameInput || nameInput.value.trim() === "") {
      alert("Bitte einen Waffennamen eingeben.");
      return;
    }

    const newWeapon = {
      id: "w-" + Date.now(),
      name: nameInput.value.trim(),
      type: document.getElementById("weapon-preset-select")?.value || "Eigene Waffe", // weapon class preset
      category: typeSelect ? typeSelect.value : "Nahkampf", // Nahkampf, Fernkampf, Magie
      dmg: dmgInput ? dmgInput.value.trim() : "1W10",
      bonus: parseInt(bonusInput?.value) || 0,
      desc: descInput ? descInput.value.trim() : ""
    };

    this.character.weapons.push(newWeapon);
    this.character.save();

    // Reset Form
    nameInput.value = "";
    if (dmgInput) dmgInput.value = "1W10";
    if (bonusInput) bonusInput.value = "0";
    if (descInput) descInput.value = "";
    const presetSelect = document.getElementById("weapon-preset-select");
    if (presetSelect) presetSelect.value = "";

    this.renderWeaponsList();
    this.renderAbilities();
    this.app.updateSummary();
    this.app.showNotification(`Waffe "${newWeapon.name}" hinzugefügt.`);
  },

  deleteWeapon(id) {
    const weapon = this.character.weapons.find(w => w.id === id);
    if (!weapon) return;

    if (!confirm(`Waffe "${weapon.name}" wirklich löschen?`)) return;

    this.character.weapons = this.character.weapons.filter(w => w.id !== id);
    if (this.editingWeaponId === id) {
      this.editingWeaponId = null;
    }
    this.character.save();

    this.renderWeaponsList();
    this.renderAbilities();
    this.app.updateSummary();
  },

  renderWeaponsList() {
    const container = document.getElementById("weapons-list-container");
    if (!container) return;
    container.innerHTML = "";

    if (this.character.weapons.length === 0) {
      container.innerHTML = `<div class="empty-state">Noch keine Waffen ausgerüstet.</div>`;
      return;
    }

    this.character.weapons.forEach(w => {
      const card = document.createElement("div");
      const isEditing = this.editingWeaponId === w.id;
      card.className = "inventory-card glass weapon" + (isEditing ? " editing" : "");
      
      if (isEditing) {
        card.innerHTML = `
          <form onsubmit="event.preventDefault(); WeaponsTab.saveWeaponEdit('${w.id}')" class="edit-form-inline">
            <div class="edit-form-row">
              <input type="text" id="edit-weapon-name-${w.id}" value="${w.name}" placeholder="Name der Waffe" required>
              <input type="text" id="edit-weapon-dmg-${w.id}" value="${w.dmg}" placeholder="Grundschaden" class="short" required>
            </div>
            <div class="edit-form-row">
              <select id="edit-weapon-category-${w.id}">
                <option value="Nahkampf" ${w.category === "Nahkampf" ? "selected" : ""}>Nahkampf</option>
                <option value="Fernkampf" ${w.category === "Fernkampf" ? "selected" : ""}>Fernkampf</option>
                <option value="Magie" ${w.category === "Magie" ? "selected" : ""}>Magie (Arkanfokus)</option>
              </select>
              <input type="number" id="edit-weapon-bonus-${w.id}" value="${w.bonus}" placeholder="Bonus" class="short">
            </div>
            <div class="edit-form-row">
              <input type="text" id="edit-weapon-desc-${w.id}" value="${w.desc}" placeholder="Beschreibung / Effekte">
            </div>
            <div class="edit-form-actions">
              <button type="submit" class="btn-primary-sm">Speichern</button>
              <button type="button" class="btn-secondary-sm" onclick="WeaponsTab.cancelWeaponEdit()">Abbrechen</button>
            </div>
          </form>
        `;
      } else {
        card.innerHTML = `
          <div class="card-details">
            <div class="card-title-row">
              <h4 class="card-name">${w.name}</h4>
              <span class="badge badge-gold">${w.dmg} ${w.bonus ? `(+${w.bonus})` : ""}</span>
            </div>
            <p class="card-meta">Typ: ${w.type || "Eigene"} (${w.category})</p>
            ${w.desc ? `<p class="card-desc">${w.desc}</p>` : ""}
          </div>
          <div class="card-actions">
            <button class="btn-edit-card" onclick="WeaponsTab.startWeaponEdit('${w.id}')" title="Bearbeiten">✏️</button>
            <button class="btn-delete-card" onclick="WeaponsTab.deleteWeapon('${w.id}')" title="Löschen">×</button>
          </div>
        `;
      }
      container.appendChild(card);
    });
  },

  addItemFromForm() {
    const nameInput = document.getElementById("item-name-input");
    const countInput = document.getElementById("item-count-input");
    const descInput = document.getElementById("item-desc-input");

    if (!nameInput || nameInput.value.trim() === "") {
      alert("Bitte einen Gegenstandsnamen eingeben.");
      return;
    }

    const newItem = {
      id: "i-" + Date.now(),
      name: nameInput.value.trim(),
      count: parseInt(countInput ? countInput.value : 1) || 1,
      desc: descInput ? descInput.value.trim() : ""
    };

    this.character.items.push(newItem);
    this.character.save();

    nameInput.value = "";
    if (countInput) countInput.value = "1";
    if (descInput) descInput.value = "";
    const itemPresetSelect = document.getElementById("item-preset-select");
    if (itemPresetSelect) itemPresetSelect.value = "";
 
    this.renderItemsList();
    this.app.updateSummary();
  },

  deleteItem(id) {
    const item = this.character.items.find(i => i.id === id);
    if (!item) return;

    if (!confirm(`Gegenstand "${item.name}" wirklich löschen?`)) return;

    this.character.items = this.character.items.filter(i => i.id !== id);
    if (this.editingItemId === id) {
      this.editingItemId = null;
    }
    this.character.save();
    this.renderItemsList();
    this.app.updateSummary();
  },

  adjustItemCount(id, amount) {
    const item = this.character.items.find(i => i.id === id);
    if (item) {
      item.count = Math.max(1, item.count + amount);
      this.character.save();
      this.renderItemsList();
      this.app.updateSummary();
    }
  },

  renderItemsList() {
    const container = document.getElementById("items-list-container");
    if (!container) return;
    container.innerHTML = "";

    if (this.character.items.length === 0) {
      container.innerHTML = `<div class="empty-state">Das Inventar ist leer.</div>`;
      return;
    }

    this.character.items.forEach(item => {
      const card = document.createElement("div");
      const isEditing = this.editingItemId === item.id;
      card.className = "inventory-card glass item" + (isEditing ? " editing" : "");
      
      if (isEditing) {
        card.innerHTML = `
          <form onsubmit="event.preventDefault(); WeaponsTab.saveItemEdit('${item.id}')" class="edit-form-inline">
            <div class="edit-form-row">
              <input type="text" id="edit-item-name-${item.id}" value="${item.name}" placeholder="Gegenstandsname" required>
              <input type="number" id="edit-item-count-${item.id}" value="${item.count}" placeholder="Anzahl" class="short" min="1" required>
            </div>
            <div class="edit-form-row">
              <input type="text" id="edit-item-desc-${item.id}" value="${item.desc}" placeholder="Kurzbeschreibung">
            </div>
            <div class="edit-form-actions">
              <button type="submit" class="btn-primary-sm">Speichern</button>
              <button type="button" class="btn-secondary-sm" onclick="WeaponsTab.cancelItemEdit()">Abbrechen</button>
            </div>
          </form>
        `;
      } else {
        card.innerHTML = `
          <div class="card-details">
            <div class="card-title-row">
              <h4 class="card-name">${item.name}</h4>
              <div class="count-adjuster">
                <button class="btn-count-adjust" onclick="WeaponsTab.adjustItemCount('${item.id}', -1)">-</button>
                <span class="count-display">${item.count}</span>
                <button class="btn-count-adjust" onclick="WeaponsTab.adjustItemCount('${item.id}', 1)">+</button>
              </div>
            </div>
            ${item.desc ? `<p class="card-desc">${item.desc}</p>` : ""}
          </div>
          <div class="card-actions">
            <button class="btn-edit-card" onclick="WeaponsTab.startItemEdit('${item.id}')" title="Bearbeiten">✏️</button>
            <button class="btn-delete-card" onclick="WeaponsTab.deleteItem('${item.id}')" title="Löschen">×</button>
          </div>
        `;
      }
      container.appendChild(card);
    });
  },

  // Calculate and display all unlocked abilities (General & Weapon-based)
  renderAbilities() {
    const generalContainer = document.getElementById("unlocked-general-abilities");
    const weaponContainer = document.getElementById("unlocked-weapon-abilities");

    if (!generalContainer || !weaponContainer) return;

    generalContainer.innerHTML = "";
    weaponContainer.innerHTML = "";

    // 1. Check General Abilities (Nahkampf, Fernkampf, Tierdressur)
    const nkVal = this.character.getSkillTotalValue("Nahkampf", "Handeln");
    const fkVal = this.character.getSkillTotalValue("Fernkampf", "Handeln");
    const tdVal = this.character.getSkillTotalValue("Tierdressur", "Handeln");

    let generalUnlocked = [];

    HTBAH_GENERAL_ABILITIES["Nahkampf"].forEach(ab => {
      if (nkVal >= ab.req) generalUnlocked.push({ ...ab, source: "Nahkampf" });
    });

    HTBAH_GENERAL_ABILITIES["Fernkampf"].forEach(ab => {
      if (fkVal >= ab.req) generalUnlocked.push({ ...ab, source: "Fernkampf" });
    });

    HTBAH_GENERAL_ABILITIES["Tierdressur"].forEach(ab => {
      if (tdVal >= ab.req) generalUnlocked.push({ ...ab, source: "Tierdressur" });
    });

    if (generalUnlocked.length === 0) {
      generalContainer.innerHTML = `<div class="empty-state">Keine allgemeinen Kampffähigkeiten freigeschaltet (erfordert höhere Nahkampf-, Fernkampf- oder Tierdressur-Werte).</div>`;
    } else {
      generalUnlocked.forEach(ab => {
        const item = this.createAbilityItem(ab.name, ab.req, ab.source, ab.desc);
        generalContainer.appendChild(item);
      });
    }

    // 2. Check Weapon-specific Abilities based on carried weapons
    // We get unique weapon types currently carried
    const carriedWeaponTypes = [...new Set(this.character.weapons.map(w => w.type))].filter(Boolean);
    let weaponUnlocked = [];

    carriedWeaponTypes.forEach(wType => {
      const allPresets = this.getWeaponPresets();
      const weaponPresets = allPresets[wType];
      if (!weaponPresets) return;

      // Determine which talent governs this weapon
      const talentName = weaponPresets.talent;
      // Get talent group
      const talentGroup = talentName === "Arkane Kunde" ? "Wissen" : "Handeln";
      const talentVal = this.character.getSkillTotalValue(talentName, talentGroup);

      weaponPresets.skills.forEach(skill => {
        if (talentVal >= skill.req) {
          weaponUnlocked.push({
            name: skill.name,
            req: skill.req,
            source: `${wType} (${talentName})`,
            desc: skill.desc
          });
        }
      });
    });

    if (weaponUnlocked.length === 0) {
      weaponContainer.innerHTML = `
        <div class="empty-state">
          Keine waffenspezifischen Fähigkeiten freigeschaltet.
          <p class="subtext">Erfordert ausgerüstete Waffen vom passenden Typ (z.B. Dolche, Bögen, Arkanstab) und entsprechende Punktwerte in den Talenten.</p>
        </div>`;
    } else {
      weaponUnlocked.forEach(ab => {
        const item = this.createAbilityItem(ab.name, ab.req, ab.source, ab.desc);
        weaponContainer.appendChild(item);
      });
    }
  },

  createAbilityItem(name, req, source, desc) {
    const el = document.createElement("div");
    el.className = "ability-item glass";
    el.innerHTML = `
      <div class="ability-header">
        <h5 class="ability-title">${name}</h5>
        <span class="badge badge-gold">${source} (Ab ${req} Pkt.)</span>
      </div>
      <p class="ability-desc">${desc}</p>
    `;
    return el;
  },

  startWeaponEdit(id) {
    this.editingWeaponId = id;
    this.editingItemId = null; // Abort other editing if active
    this.renderWeaponsList();
  },

  cancelWeaponEdit() {
    this.editingWeaponId = null;
    this.renderWeaponsList();
  },

  saveWeaponEdit(id) {
    const nameInput = document.getElementById(`edit-weapon-name-${id}`);
    const dmgInput = document.getElementById(`edit-weapon-dmg-${id}`);
    const categorySelect = document.getElementById(`edit-weapon-category-${id}`);
    const bonusInput = document.getElementById(`edit-weapon-bonus-${id}`);
    const descInput = document.getElementById(`edit-weapon-desc-${id}`);

    if (!nameInput || nameInput.value.trim() === "") {
      alert("Bitte einen Waffennamen eingeben.");
      return;
    }

    const weapon = this.character.weapons.find(w => w.id === id);
    if (weapon) {
      weapon.name = nameInput.value.trim();
      weapon.dmg = dmgInput ? dmgInput.value.trim() : "1W10";
      weapon.category = categorySelect ? categorySelect.value : "Nahkampf";
      weapon.bonus = parseInt(bonusInput?.value) || 0;
      weapon.desc = descInput ? descInput.value.trim() : "";

      this.character.save();
      this.app.showNotification(`Waffe "${weapon.name}" aktualisiert.`);
    }

    this.editingWeaponId = null;
    this.renderWeaponsList();
    this.renderAbilities();
    this.app.updateSummary();
  },

  startItemEdit(id) {
    this.editingItemId = id;
    this.editingWeaponId = null; // Abort other editing if active
    this.renderItemsList();
  },

  cancelItemEdit() {
    this.editingItemId = null;
    this.renderItemsList();
  },

  saveItemEdit(id) {
    const nameInput = document.getElementById(`edit-item-name-${id}`);
    const countInput = document.getElementById(`edit-item-count-${id}`);
    const descInput = document.getElementById(`edit-item-desc-${id}`);

    if (!nameInput || nameInput.value.trim() === "") {
      alert("Bitte einen Gegenstandsnamen eingeben.");
      return;
    }

    const item = this.character.items.find(i => i.id === id);
    if (item) {
      item.name = nameInput.value.trim();
      item.count = parseInt(countInput ? countInput.value : 1) || 1;
      item.desc = descInput ? descInput.value.trim() : "";

      this.character.save();
      this.app.showNotification(`Gegenstand "${item.name}" aktualisiert.`);
    }

    this.editingItemId = null;
    this.renderItemsList();
    this.app.updateSummary();
  },

  getWeaponPresets() {
    const presets = {};
    const modMap = this.character.modifiedStandardWeapons || {};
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
    if (this.character.customWeapons) {
      this.character.customWeapons.forEach(w => {
        presets[w.name] = {
          dmg: w.dmg,
          desc: w.desc,
          talent: w.talent,
          isCustom: true,
          skills: []
        };
      });
    }
    return presets;
  },

  fillItemFormFromPreset(presetName) {
    const nameInput = document.getElementById("item-name-input");
    const descInput = document.getElementById("item-desc-input");

    if (!presetName) {
      if (nameInput) nameInput.value = "";
      if (descInput) descInput.value = "";
      return;
    }

    if (this.character.customItems) {
      const preset = this.character.customItems.find(i => i.name === presetName);
      if (preset) {
        if (nameInput) nameInput.value = preset.name;
        if (descInput) descInput.value = preset.desc;
      }
    }
  }
};

window.WeaponsTab = WeaponsTab;
