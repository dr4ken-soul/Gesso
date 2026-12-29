// Gesso proof page script. Owns only the disclosure behaviour and the copy action,
// including its failure state. The page is readable with this script absent.
(function () {
  const toggle = document.querySelector(".nav-toggle");
  const panel = document.getElementById("menu-panel");
  const close = document.querySelector(".menu-close");
  const copy = document.querySelector(".copy");
  const target = document.getElementById("step");

  if (toggle && panel) {
    const firstLink = () => panel.querySelector("a");

    const open = () => {
      panel.removeAttribute("hidden");
      toggle.setAttribute("aria-expanded", "true");
      const link = firstLink();
      if (link) link.focus();
    };

    const shut = (returnFocus) => {
      panel.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", "false");
      if (returnFocus) toggle.focus();
    };

    toggle.addEventListener("click", () => {
      if (panel.hasAttribute("hidden")) open();
      else shut(true);
    });

    if (close) {
      close.addEventListener("click", () => shut(true));
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hasAttribute("hidden")) {
        shut(true);
      }
    });

    document.addEventListener("click", (e) => {
      if (!panel.hasAttribute("hidden") && !panel.contains(e.target) && !toggle.contains(e.target)) {
        shut(false);
      }
    });
  }

  if (copy && target) {
    const fallback = () => {
      copy.textContent = "Copy failed";
      const hint = document.querySelector(".manual-hint");
      if (hint) hint.textContent = "Select the code block below and copy manually.";
      setTimeout(() => {
        copy.textContent = "Copy the CI step";
      }, 1600);
    };
    if (navigator.clipboard && window.isSecureContext) {
      copy.addEventListener("click", async () => {
        const text = (target.textContent || "").trim();
        try {
          await navigator.clipboard.writeText(text);
          copy.textContent = "Copied";
          setTimeout(() => {
            copy.textContent = "Copy the CI step";
          }, 1600);
        } catch (e) {
          fallback();
        }
      });
    } else {
      copy.addEventListener("click", fallback);
    }
  }
})();
