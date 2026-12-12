export function createGenreCard(genre) {
  const card = document.createElement("a");

  card.classList.add("genre-card");

  card.href = `./movies.html?genre=${genre.id}`;

  card.innerHTML = `
    <div class="genre-card-content">
      <h3>${genre.name}</h3>
      <span>Explore Movies ↗</span>
    </div>
  `;

  return card;
}
