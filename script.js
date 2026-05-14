(function () {
    const modalTriggers = document.querySelectorAll("[data-modal-target]");
    const closeButtons = document.querySelectorAll("[data-close-modal]");
    const scrollButtons = document.querySelectorAll("[data-scroll-target]");
    const copyButton = document.querySelector("[data-copy-text]");
    const copyStatus = document.getElementById("copy-status");
    const fitForm = document.getElementById("fit-form");
    const fitStatus = document.getElementById("fit-status");
    const logoButton = document.querySelector(".logo-button");

    let activeModal = null;
    let lastFocusedElement = null;

    function getFocusableElements(container) {
        return Array.from(
            container.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
        ).filter((element) => element.offsetParent !== null);
    }

    function openModal(id) {
        const modal = document.getElementById(`mod-${id}`);

        if (!modal) {
            return;
        }

        lastFocusedElement = document.activeElement;
        modal.hidden = false;
        activeModal = modal;

        const focusableElements = getFocusableElements(modal);
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        }
    }

    function closeModal() {
        if (!activeModal) {
            return;
        }

        activeModal.hidden = true;
        activeModal = null;

        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus();
        }
    }

    function trapModalFocus(event) {
        if (!activeModal || event.key !== "Tab") {
            return;
        }

        const focusableElements = getFocusableElements(activeModal);
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (!firstElement || !lastElement) {
            return;
        }

        if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
        }
    }

    modalTriggers.forEach((trigger) => {
        trigger.addEventListener("click", () => {
            openModal(trigger.dataset.modalTarget);
        });
    });

    closeButtons.forEach((button) => {
        button.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && activeModal) {
            closeModal();
            return;
        }

        trapModalFocus(event);
    });

    document.addEventListener("click", (event) => {
        if (activeModal && event.target === activeModal) {
            closeModal();
        }
    });

    scrollButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const target = document.getElementById(button.dataset.scrollTarget);
            if (target) {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });

    if (copyButton && copyStatus) {
        copyButton.addEventListener("click", async () => {
            const textToCopy = copyButton.dataset.copyText;

            try {
                await navigator.clipboard.writeText(textToCopy);
                copyStatus.textContent = "Newsletter code copied.";
            } catch (error) {
                copyStatus.textContent = `Newsletter code: ${textToCopy}`;
            }
        });
    }

    if (fitForm && fitStatus) {
        fitForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const height = document.getElementById("user-height");
            const weight = document.getElementById("user-weight");

            if (!height.value || !weight.value) {
                height.setAttribute("aria-invalid", height.value ? "false" : "true");
                weight.setAttribute("aria-invalid", weight.value ? "false" : "true");
                fitStatus.textContent = "Enter both height and weight to calculate your fit.";
                return;
            }

            if (!/^\d+$/.test(height.value) || !/^\d+$/.test(weight.value)) {
                height.setAttribute("aria-invalid", /^\d+$/.test(height.value) ? "false" : "true");
                weight.setAttribute("aria-invalid", /^\d+$/.test(weight.value) ? "false" : "true");
                fitStatus.textContent = "Use numbers only for height and weight.";
                return;
            }

            height.setAttribute("aria-invalid", "false");
            weight.setAttribute("aria-invalid", "false");
            fitStatus.textContent = "Fit estimate received. A consultant will confirm the recommendation.";
        });
    }

    if (logoButton) {
        logoButton.addEventListener("click", () => {
            window.location.reload();
        });
    }
})();
