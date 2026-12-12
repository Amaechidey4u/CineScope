import {
  getPopularMovies,
  getTrendingMovies,
  getTopRatedMovies,
  getUpcomingMovies,
  getMovieGenres,
} from "./api/tmdb.js";

import {
  createMovieCard,
  createMovieCardSkeleton,
} from "./components/movieCard.js";

import { createGenreCard } from "./components/genreCard.js";

const currentYear = document.getElementById("currentYear");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

function displayMovies(movies, containerId) {
  const container = document.getElementById(containerId);

  if (!container) return;

  container.innerHTML = "";

  movies.forEach((movie) => {
    const movieCard = createMovieCard(movie);
    container.appendChild(movieCard);
  });
}

function displayGenres(genres) {
  const genreContainer = document.getElementById("genreGrid");

  if (!genreContainer) return;

  genreContainer.innerHTML = "";

  genres.forEach((genre) => {
    const genreCard = createGenreCard(genre);
    genreContainer.appendChild(genreCard);
  });
}

function displayMovieSkeletons(container, count = 5) {
  if (!container) return;

  container.innerHTML = "";

  for (let i = 0; i < count; i++) {
    container.appendChild(createMovieCardSkeleton());
  }
}

function displayErrorMessage(container, retryCallback) {
  if (!container) return;

  container.innerHTML = `
    <div class="error-message">
      <p>Unable to load movies right now.</p>
      <button class="retry-button" type="button">
        Try Again
      </button>
    </div>
  `;

  const retryButton = container.querySelector(".retry-button");

  retryButton.addEventListener("click", retryCallback);
}

async function loadHomepageMovies() {
  const trendingContainer = document.getElementById("trendingMovies");
  const popularContainer = document.getElementById("popularMovies");
  const topRatedContainer = document.getElementById("topRatedMovies");
  const upcomingContainer = document.getElementById("upcomingMovies");

  displayMovieSkeletons(trendingContainer);
  displayMovieSkeletons(popularContainer);
  displayMovieSkeletons(topRatedContainer);
  displayMovieSkeletons(upcomingContainer);

  try {
    const [
      trendingMovies,
      popularMovies,
      topRatedMovies,
      upcomingMovies,
      genres,
    ] = await Promise.all([
      getTrendingMovies(),
      getPopularMovies(),
      getTopRatedMovies(),
      getUpcomingMovies(),
      getMovieGenres(),
    ]);

    displayMovies(trendingMovies, "trendingMovies");
    displayMovies(popularMovies, "popularMovies");
    displayMovies(topRatedMovies, "topRatedMovies");
    displayMovies(upcomingMovies, "upcomingMovies");

    displayGenres(genres);

    console.log("All homepage movie sections loaded successfully!");
  } catch (error) {
    console.error("Unable to load homepage movies:", error.message);

    displayErrorMessage(trendingContainer, loadHomepageMovies);
    displayErrorMessage(popularContainer, loadHomepageMovies);
    displayErrorMessage(topRatedContainer, loadHomepageMovies);
    displayErrorMessage(upcomingContainer, loadHomepageMovies);
  }
}

function initializeNavigation() {
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  if (!menuToggle || !navMenu) return;

  menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("active");

    menuToggle.classList.toggle("active", isOpen);

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu",
    );
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("active");
      menuToggle.classList.remove("active");

      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      navMenu.classList.remove("active");
      menuToggle.classList.remove("active");

      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    }
  });
}

initializeNavigation();

const currentPage = document.body.dataset.page;

if (currentPage === "movies") {
  import("./pages/movies.js").then(({ initializeMoviesPage }) => {
    initializeMoviesPage();
  });
} else if (currentPage === "movie-details") {
  import("./pages/movieDetails.js").then(({ initializeMovieDetailsPage }) => {
    initializeMovieDetailsPage();
  });
} else if (currentPage === "watchlist") {
  import("./pages/watchlist.js").then(({ initializeWatchlistPage }) => {
    initializeWatchlistPage();
  });
} else if (currentPage === "genres") {
  import("./pages/genres.js").then(({ initializeGenresPage }) => {
    initializeGenresPage();
  });
} else if (currentPage === "trending") {
  import("./pages/trending.js").then(({ initializeTrendingPage }) => {
    initializeTrendingPage();
  });
} else if (document.getElementById("trendingMovies")) {
  loadHomepageMovies();
}
