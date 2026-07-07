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

  wizardPrevBtn.style.visibility = state.wizardStep === 1 ? "hidden" : "visible";

  if (state.wizardStep === 3) {
    wizardNextBtn.style.display = "none";
  } else {
    wizardNextBtn.style.display = "inline-flex";
    if (state.wizardStep === 1) {
      wizardNextBtn.textContent = "Next";
    } else if (state.wizardStep === 2) {
      wizardNextBtn.textContent = "Generate Steps";
    }
    wizardNextBtn.disabled = false;
  }
}
