import { createMovieCard } from "../components/movieCard.js";

function getSavedMovies() {
  try {
    return JSON.parse(localStorage.getItem("cinescope-watchlist")) || [];
  } catch (error) {
    console.error("Unable to retrieve watchlist:", error);
    return [];
  }
}

function saveMovies(movies) {
  localStorage.setItem("cinescope-watchlist", JSON.stringify(movies));
}

function displayWatchlistCount(count) {
  const countElement = document.getElementById("watchlistCount");

  countElement.textContent = `${count} ${count === 1 ? "movie" : "movies"} saved`;
}

function removeMovie(movieId) {
  const savedMovies = getSavedMovies();

  const updatedMovies = savedMovies.filter((movie) => movie.id !== movieId);

  saveMovies(updatedMovies);

  displayWatchlist();
}

function displayWatchlist() {
  const watchlistGrid = document.getElementById("watchlistGrid");
  const emptyWatchlist = document.getElementById("emptyWatchlist");

  const savedMovies = getSavedMovies();

  watchlistGrid.innerHTML = "";

  displayWatchlistCount(savedMovies.length);

  if (savedMovies.length === 0) {
    emptyWatchlist.hidden = false;
    return;
  }

  emptyWatchlist.hidden = true;

  savedMovies.forEach((movie) => {
    const movieCard = createMovieCard(movie);

    const removeButton = document.createElement("button");

    removeButton.classList.add("remove-watchlist-btn");
    removeButton.textContent = "Remove";
    removeButton.type = "button";

    removeButton.addEventListener("click", () => {
      removeMovie(movie.id);
    });

    movieCard.appendChild(removeButton);

    watchlistGrid.appendChild(movieCard);
  });
}

export function initializeWatchlistPage() {
  displayWatchlist();

  console.log("Watchlist loaded successfully!");
}
