const cards = document.querySelectorAll(".project-card");

cards.forEach((card) => {
  card.addEventListener("click", (e) => {
    const href = card.getAttribute("href");
    e.preventDefault();
    window.location.href = href;
  });
});
