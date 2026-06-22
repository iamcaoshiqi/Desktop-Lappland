const petActions = document.querySelector("#pet-actions");
const openManager = document.querySelector("#open-manager");
const alwaysOnTopToggle = document.querySelector("#always-on-top-toggle");

let operators = [];
let currentOperatorId = "lappland-decadenza";
let currentActionId = "relax";

function findOperator(operatorId) {
  return operators.find((operator) => operator.id === operatorId) || operators[0];
}

function renderPetMenu() {
  const operator = findOperator(currentOperatorId);
  if (!operator) {
    return;
  }

  document.documentElement.style.setProperty("--theme-color", operator.theme);
  petActions.replaceChildren();
  operator.actions.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pet-action";
    button.classList.toggle("active", action.id === currentActionId);
    button.innerHTML = `
      <span class="pet-dot" aria-hidden="true"></span>
      <span class="pet-action-name">${action.name}</span>
      <span class="pet-action-label">${action.label}</span>
    `;
    button.addEventListener("click", () => {
      currentActionId = action.id;
      renderPetMenu();
      window.desktopPet.setPetSelection({
        operatorId: currentOperatorId,
        actionId: action.id
      });
    });
    petActions.append(button);
  });
}

window.desktopPet.getOperators().then((data) => {
  operators = data.operators;
  currentOperatorId = data.selectedOperatorId;
  currentActionId = data.selectedActionId;
  alwaysOnTopToggle.checked = data.petAlwaysOnTop !== false;
  renderPetMenu();
});

window.desktopPet.onPetSelection((selection) => {
  currentOperatorId = selection.operatorId;
  currentActionId = selection.actionId;
  renderPetMenu();
});

openManager.addEventListener("click", () => {
  window.desktopPet.hidePetMenu();
  window.desktopPet.openManager();
});

alwaysOnTopToggle.addEventListener("change", () => {
  window.desktopPet.setPetAlwaysOnTop(alwaysOnTopToggle.checked);
});
