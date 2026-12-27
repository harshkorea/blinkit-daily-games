"use strict";

const TOTAL_GLASSES = 8;
const STORAGE_KEY = "hydration-tracker-completed-glasses";

const glassGrid = document.getElementById("glassGrid");
const completedCount = document.getElementById("completedCount");
const progressFill = document.getElementById("progressFill");
const progressTrack = document.querySelector(".progress-track");
const celebration = document.getElementById("celebration");
const resetButton = document.getElementById("resetButton");
const interactionHint = document.getElementById("interactionHint");

let completedGlasses = loadProgress();

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!Array.isArray(saved)) {
      return [];
    }

    return saved.filter(
      (number) =>
        Number.isInteger(number) &&
        number >= 1 &&
        number <= TOTAL_GLASSES
    );
  } catch {
    return [];
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(completedGlasses));
}

function createGlass(number) {
  const isComplete = completedGlasses.includes(number);

  const card = document.createElement("button");
  card.type = "button";
  card.className = `glass-card${isComplete ? " is-complete" : ""}`;
  card.dataset.glass = String(number);
  card.setAttribute("aria-pressed", String(isComplete));
  card.setAttribute(
    "aria-label",
    `Glass ${number} of ${TOTAL_GLASSES}${
      isComplete ? ", completed" : ", not completed"
    }`
  );

  card.innerHTML = `
    <span class="checkbox" aria-hidden="true">
      <span class="check">✓</span>
    </span>
    <span class="glass-illustration" aria-hidden="true">
      <span class="glass">
        <span class="water"></span>
      </span>
    </span>
  `;

  card.addEventListener("click", () => toggleGlass(number));

  return card;
}

function renderGlasses() {
  glassGrid.replaceChildren();

  for (let number = 1; number <= TOTAL_GLASSES; number += 1) {
    glassGrid.append(createGlass(number));
  }
}

function updateInterface() {
  const count = completedGlasses.length;
  const percentage = (count / TOTAL_GLASSES) * 100;

  completedCount.textContent = String(count);
  progressFill.style.width = `${percentage}%`;

  progressTrack.setAttribute("aria-valuenow", String(count));
  progressTrack.setAttribute(
    "aria-valuetext",
    `${count} of ${TOTAL_GLASSES} glasses completed`
  );

  interactionHint.textContent =
    count === TOTAL_GLASSES
      ? "A perfectly refreshed day"
      : "Tick every glass you drink";

  celebration.hidden = count !== TOTAL_GLASSES;
}

function toggleGlass(number) {
  if (completedGlasses.includes(number)) {
    completedGlasses = completedGlasses.filter(
      (glassNumber) => glassNumber !== number
    );
  } else {
    completedGlasses = [...completedGlasses, number].sort((a, b) => a - b);
  }

  saveProgress();
  renderGlasses();
  updateInterface();
}

resetButton.addEventListener("click", () => {
  completedGlasses = [];
  saveProgress();
  renderGlasses();
  updateInterface();
  resetButton.focus();
});

renderGlasses();
updateInterface();