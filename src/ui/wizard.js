export function renderWizard(state, elements) {
  const { wizardPrevBtn, wizardNextBtn } = elements;

  document.querySelectorAll(".wizard-step").forEach((el) => {
    if (parseInt(el.dataset.step, 10) === state.wizardStep) {
      el.classList.add("active");
    } else {
      el.classList.remove("active");
    }
  });

  document.querySelectorAll(".step-indicator").forEach((el) => {
    el.classList.toggle("active", parseInt(el.dataset.ind, 10) === state.wizardStep);
    el.classList.toggle("completed", parseInt(el.dataset.ind, 10) < state.wizardStep);
  });

  document.querySelectorAll(".step-connector").forEach((el) => {
    el.classList.toggle("completed", parseInt(el.dataset.connector, 10) < state.wizardStep);
  });

  wizardPrevBtn.style.display = "inline-flex";
  wizardPrevBtn.disabled = state.wizardStep === 1;

  wizardNextBtn.style.display = "inline-flex";
  wizardNextBtn.querySelector(".wizard-next-label").textContent = "Continue";
  wizardNextBtn.disabled = state.wizardStep === 3;
}
