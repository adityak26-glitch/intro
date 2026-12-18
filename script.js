const concepts = {
  commerce: {
    title: "Forma Store",
    image: "assets/commerce.svg",
    description: "A fictional footwear storefront exploring an editorial product presentation. The concept focuses on a clear product story, simple navigation and a prominent shopping journey.",
    tags: ["Ecommerce", "Product design", "Storefront"]
  },
  ads: {
    title: "Sunform Campaign",
    image: "assets/ads.svg",
    description: "A fictional skincare campaign exploring an AI assisted creative workflow. The concept pairs a warm product visual with a short headline and a consistent brand palette.",
    tags: ["Ad creative", "Copywriting", "Brand visuals"]
  },
  storage: {
    title: "Vaultspace",
    image: "assets/storage.svg",
    description: "A file storage interface concept for organizing documents and media. The layout brings folders, navigation and storage usage into one easy to scan dashboard.",
    tags: ["Web application", "Dashboard", "UI design"]
  }
};

const dialog = document.querySelector("#project-dialog");
let opener = null;
document.querySelectorAll("[data-project]").forEach(button => {
  button.addEventListener("click", () => {
    const concept = concepts[button.dataset.project];
    if (!concept) return;
    opener = button;
    document.querySelector("#dialog-title").textContent = concept.title;
    document.querySelector("#dialog-description").textContent = concept.description;
    document.querySelector("#dialog-image").src = concept.image;
    document.querySelector("#dialog-image").alt = concept.title + " concept artwork";
    const tags = document.querySelector("#dialog-tags");
    tags.replaceChildren(...concept.tags.map(label => {
      const tag = document.createElement("span");
      tag.textContent = label;
      return tag;
    }));
    dialog.showModal();
    document.body.classList.add("dialog-open");
  });
});
document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  document.body.classList.remove("dialog-open");
  if (opener) opener.focus();
});

const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector("#navigation");
function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
  nav.classList.remove("open");
}
menu.addEventListener("click", () => {
  const expanded = menu.getAttribute("aria-expanded") === "true";
  if (expanded) closeMenu();
  else {
    menu.setAttribute("aria-expanded", "true");
    nav.classList.add("open");
  }
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenu();
});
document.querySelector("#year").textContent = new Date().getFullYear();
