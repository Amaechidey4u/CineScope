const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

export function createMovieCard(movie) {
  const card = document.createElement("article");

  card.classList.add("movie-card");

  const poster = movie.poster_path
    ? `${IMAGE_BASE_URL}${movie.poster_path}`
    : "./assets/images/placeholder.jpg";

  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

  card.innerHTML = `
    <a href="./movie.html?id=${movie.id}" class="movie-card-link">
      <div class="movie-poster">
        <img
          src="${poster}"
          alt="${movie.title} poster"
          loading="lazy"
        >

        <span class="movie-rating">
          ★ ${rating}
        </span>
      </div>

      <div class="movie-info">
        <h3>${movie.title}</h3>
        <p>${movie.release_date ? movie.release_date.slice(0, 4) : "Release date unavailable"}</p>
      </div>
    </a>
  `;

  return card;
}

export function createMovieCardSkeleton() {
  const card = document.createElement("article");

  card.classList.add("movie-card", "movie-card-skeleton");

  card.innerHTML = `
    <div class="movie-poster skeleton"></div>

    <div class="movie-info">
      <span class="skeleton skeleton-title"></span>
      <span class="skeleton skeleton-year"></span>
    </div>
  `;

  return card;
}
