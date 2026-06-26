// HTBAH-Creator - Skills Tab Controller

const SkillsTab = {
  init(character, app) {
    this.character = character;
    this.app = app;
    this.setupEventListeners();
  },

  setupEventListeners() {
    // Event listener for adding custom skills in classic mode
    const addSkillBtns = document.querySelectorAll(".btn-add-classic-skill");
    addSkillBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        const group = e.target.getAttribute("data-group");
        this.showAddClassicSkillModal(group);
      });
    });
  },

  render() {
    // Render each group
    this.renderGroup("Handeln", "skills-container-handeln");
    this.renderGroup("Wissen", "skills-container-wissen");
    this.renderGroup("Soziales", "skills-container-soziales");
    
    // Update summary panels on the page
    this.updateBudgetDisplay();
  },

  renderGroup(groupName, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";

    if (this.character.skillMode === "horseshoe") {
      // Resolve all standard preset skills and filter by their active group
      const allPresetSkills = [];
      for (const defaultGroup in HTBAH_SKILLS) {
        HTBAH_SKILLS[defaultGroup].forEach(s => {
          const mod = this.character.modifiedStandardSkills && this.character.modifiedStandardSkills[s.name];
          const activeGroup = mod && mod.group ? mod.group : defaultGroup;
          const activeDesc = mod && mod.desc !== undefined ? mod.desc : s.desc;
          if (activeGroup === groupName) {
            allPresetSkills.push({ name: s.name, desc: activeDesc });
          }
        });
      }
      // Combine with user-configured custom skills from settings
      const customSkills = this.character.customSkills.filter(cs => cs.group === groupName);
      const allSkills = [...allPresetSkills, ...customSkills];

      if (allSkills.length === 0) {
        container.innerHTML = `<div class="empty-state">Keine Fähigkeiten in dieser Gruppe.</div>`;
        return;
      }

      allSkills.forEach(skill => {
        const skillCard = this.createSkillCard(skill.name, groupName, skill.desc, false);
        container.appendChild(skillCard);
      });
    } else {
      // Classic Mode: List user-defined skills
      const classicSkills = this.character.skillsClassic[groupName] || [];

      if (classicSkills.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <p>Noch keine Fähigkeiten hinzugefügt.</p>
            <button class="btn-primary-sm btn-add-classic" onclick="SkillsTab.showAddClassicSkillModal('${groupName}')">+ Hinzufügen</button>
          </div>`;
        return;
      }

      // Add a header/button for adding skills
      const addHeader = document.createElement("div");
      addHeader.className = "classic-group-header";
      addHeader.innerHTML = `
        <button class="btn-primary-sm btn-add-classic" onclick="SkillsTab.showAddClassicSkillModal('${groupName}')">+ Fähigkeit hinzufügen</button>
      `;
      container.appendChild(addHeader);

      classicSkills.forEach(skill => {
        const skillCard = this.createSkillCard(skill.name, groupName, "", true);
        container.appendChild(skillCard);
      });
    }
  },

  createSkillCard(name, groupName, desc, isClassic) {
    const card = document.createElement("div");
    card.className = "skill-card glass";

    const allocatedPoints = isClassic 
      ? (this.character.skillsClassic[groupName].find(i => i.name === name)?.points || 0)
      : (this.character.skillsHorseshoe[name] || 0);

    const begabung = this.character.getBegabungswert(groupName);
    const speciesMod = isClassic ? 0 : this.character.getSpeciesMod(name);
    const total = this.character.getSkillTotalValue(name, groupName);
    const thresholds = this.character.getRollThresholds(total);

    // Badges for species mods
    let modBadgeHtml = "";
    if (speciesMod > 0) {
      modBadgeHtml = `<span class="badge badge-success">+${speciesMod} (${this.character.speciesDetails.name})</span>`;
    } else if (speciesMod < 0) {
      modBadgeHtml = `<span class="badge badge-danger">${speciesMod} (${this.character.speciesDetails.name})</span>`;
    }

    // Classic delete button
    const deleteButtonHtml = isClassic 
      ? `<button class="btn-delete-skill" onclick="SkillsTab.deleteClassicSkill('${name}', '${groupName}')" title="Fähigkeit löschen">×</button>` 
      : "";

    const displayName = isClassic ? name : this.character.getSkillDisplayName(name);

    card.innerHTML = `
      <div class="skill-info">
        <div class="skill-title-row">
          <h4 class="skill-name" title="${desc}">${displayName}</h4>
          ${modBadgeHtml}
          ${deleteButtonHtml}
        </div>
        ${desc ? `<p class="skill-desc">${desc}</p>` : ""}
        <div class="skill-details">
          <span class="detail-item"><strong>Punkte:</strong> ${allocatedPoints}</span>
          <span class="detail-item"><strong>Begabung:</strong> +${begabung}</span>
        </div>
        <div class="skill-thresholds">
          <span class="threshold success" title="Standard-Erfolg bei einem W100-Wurf">Erfolg: ≤${thresholds.success}</span>
          <span class="threshold crit-success" title="Kritischer Erfolg bei einem W100-Wurf">Krit. Erfolg: ≤${thresholds.critSuccess}</span>
          <span class="threshold crit-failure" title="Kritischer Misserfolg bei einem W100-Wurf">Krit. Patzer: ≥${thresholds.critFailure}</span>
        </div>
      </div>
      <div class="skill-controls">
        <div class="total-display">
          <div class="total-circle">${total}</div>
          <span class="total-label">Gesamt</span>
        </div>
        <div class="points-adjuster">
          <button class="btn-adjust minus" onclick="SkillsTab.adjustPoints('${name}', '${groupName}', -10, ${isClassic})">-10</button>
          <button class="btn-adjust minus" onclick="SkillsTab.adjustPoints('${name}', '${groupName}', -1, ${isClassic})">-1</button>
          <button class="btn-adjust plus" onclick="SkillsTab.adjustPoints('${name}', '${groupName}', 1, ${isClassic})">+1</button>
          <button class="btn-adjust plus" onclick="SkillsTab.adjustPoints('${name}', '${groupName}', 10, ${isClassic})">+10</button>
        </div>
      </div>
    `;

    return card;
  },

  adjustPoints(name, groupName, amount, isClassic) {
    const currentAllocated = isClassic 
      ? (this.character.skillsClassic[groupName].find(i => i.name === name)?.points || 0)
      : (this.character.skillsHorseshoe[name] || 0);

    let newAllocated = currentAllocated + amount;
    
    // Constrain allocated points between 0 and 100
    newAllocated = Math.max(0, Math.min(100, newAllocated));

    // Calculate budget impact
    const difference = newAllocated - currentAllocated;
    if (this.character.remainingFp < difference) {
      // Over budget warning/clamp
      const maxPossibleAdd = this.character.remainingFp;
      if (maxPossibleAdd > 0) {
        newAllocated = currentAllocated + maxPossibleAdd;
      } else {
        alert("Fähigkeitspunkte-Budget überschritten! Du hast keine freien Punkte mehr.");
        return;
      }
    }

    if (isClassic) {
      const items = this.character.skillsClassic[groupName] || [];
      const match = items.find(i => i.name === name);
      if (match) {
        match.points = newAllocated;
      }
    } else {
      this.character.skillsHorseshoe[name] = newAllocated;
    }

    this.character.save();
    
    // Refresh only the affected parts and summary
    this.render();
    this.app.updateSummary();
  },

  showAddClassicSkillModal(group) {
    const name = prompt(`Gib den Namen für die neue Fähigkeit in der Begabung "${group}" ein:`);
    if (!name || name.trim() === "") return;

    const trimmedName = name.trim();

    // Check duplicates
    const groupItems = this.character.skillsClassic[group] || [];
    if (groupItems.some(i => i.name.toLowerCase() === trimmedName.toLowerCase())) {
      alert("Eine Fähigkeit mit diesem Namen existiert bereits in dieser Gruppe!");
      return;
    }

    groupItems.push({
      name: trimmedName,
      points: 0
    });

    this.character.save();
    this.render();
    this.app.updateSummary();
  },

  deleteClassicSkill(name, groupName) {
    if (!confirm(`Möchtest du die Fähigkeit "${name}" wirklich löschen?`)) return;

    const items = this.character.skillsClassic[groupName] || [];
    this.character.skillsClassic[groupName] = items.filter(i => i.name !== name);

    this.character.save();
    this.render();
    this.app.updateSummary();
  },

  updateBudgetDisplay() {
    const maxFpEl = document.getElementById("fp-budget-max");
    const spentFpEl = document.getElementById("fp-budget-spent");
    const remainingFpEl = document.getElementById("fp-budget-remaining");
    const fpBarEl = document.getElementById("fp-budget-bar");

    if (maxFpEl) maxFpEl.textContent = this.character.maxFp;
    if (spentFpEl) spentFpEl.textContent = this.character.spentFp;
    if (remainingFpEl) {
      remainingFpEl.textContent = this.character.remainingFp;
      if (this.character.remainingFp === 0) {
        remainingFpEl.className = "value text-gold";
      } else {
        remainingFpEl.className = "value";
      }
    }

    if (fpBarEl) {
      const percentage = (this.character.spentFp / this.character.maxFp) * 100;
      fpBarEl.style.width = `${Math.min(100, percentage)}%`;
      if (percentage > 100) {
        fpBarEl.style.backgroundColor = "var(--color-danger)";
      } else {
        fpBarEl.style.backgroundColor = "var(--color-gold)";
      }
    }
  }
};

// Bind to window to allow simple inline onclick handlers
window.SkillsTab = SkillsTab;
