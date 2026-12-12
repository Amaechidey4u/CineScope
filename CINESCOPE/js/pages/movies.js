import {
  getDiscoverMovies,
  getMovieGenres,
  searchMovies,
} from "../api/tmdb.js";

import { createMovieCard } from "../components/movieCard.js";

let currentPage = 1;
let currentGenre = "";
let currentSort = "popularity.desc";
let currentQuery = "";
let searchTimer;
let activeController = null;

const movieGrid = document.getElementById("allMoviesGrid");
const genreFilter = document.getElementById("genreFilter");
const sortFilter = document.getElementById("sortFilter");
const movieSearch = document.getElementById("movieSearch");
const searchButton = document.getElementById("searchButton");
const resultsTitle = document.getElementById("resultsTitle");
const resultsCount = document.getElementById("resultsCount");
const pagination = document.getElementById("pagination");

function displayMovies(movies) {
  movieGrid.innerHTML = "";

  if (movies.length === 0) {
    movieGrid.innerHTML = "<p>No movies found. Try another search.</p>";
    return;
  }

  movies.forEach((movie) => {
    const card = createMovieCard(movie);
    movieGrid.appendChild(card);
  });
}

function displayPagination(totalPages) {
  pagination.innerHTML = "";

  const previousButton = document.createElement("button");
  previousButton.textContent = "Previous";
  previousButton.disabled = currentPage <= 1;

  previousButton.addEventListener("click", () => {
    currentPage--;
    loadMovies();
  });

  const pageInfo = document.createElement("span");
  pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

  const nextButton = document.createElement("button");
  nextButton.textContent = "Next";
  nextButton.disabled = currentPage >= totalPages;

  nextButton.addEventListener("click", () => {
    currentPage++;
    loadMovies();
  });

  pagination.append(previousButton, pageInfo, nextButton);
}

async function loadMovies() {
  if (activeController) {
    activeController.abort();
  }

  activeController = new AbortController();

  const signal = activeController.signal;
  try {
    movieGrid.innerHTML = "<p>Loading movies...</p>";
    pagination.innerHTML = "";

    let data;

    if (currentQuery) {
      data = await searchMovies(currentQuery, currentPage, signal);
      resultsTitle.textContent = `Search Results: ${currentQuery}`;
    } else {
      data = await getDiscoverMovies(
        currentPage,
        currentGenre,
        currentSort,
        signal,
      );
      resultsTitle.textContent = "Discover Movies";
    }

    displayMovies(data.results);

    resultsCount.textContent = `${data.total_results.toLocaleString()} movies found`;

    const totalPages = Math.min(data.total_pages, 500);

    if (totalPages > 1) {
      displayPagination(totalPages);
    }
  } catch (error) {
    if (error.name === "AbortError") {
      return;
    }

    console.error("Unable to load movies:", error);

    movieGrid.innerHTML = "<p>Unable to load movies. Please try again.</p>";
  }
}

async function loadGenres() {
  try {
    const genres = await getMovieGenres();

    genres.forEach((genre) => {
      const option = document.createElement("option");

      option.value = genre.id;
      option.textContent = genre.name;

      genreFilter.appendChild(option);
    });

    const params = new URLSearchParams(window.location.search);
    const genreId = params.get("genre");

    if (genreId && genres.some((genre) => String(genre.id) === genreId)) {
      currentGenre = genreId;
      genreFilter.value = genreId;
    }
  } catch (error) {
    console.error("Unable to load genres:", error);
  }
}

function handleLiveSearch() {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    currentQuery = movieSearch.value.trim();
    currentPage = 1;

    loadMovies();
  }, 500);
}

movieSearch.addEventListener("input", handleLiveSearch);

movieSearch.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    clearTimeout(searchTimer);

    currentQuery = movieSearch.value.trim();
    currentPage = 1;

    loadMovies();
  }
});

searchButton.addEventListener("click", () => {
  clearTimeout(searchTimer);

  currentQuery = movieSearch.value.trim();
  currentPage = 1;

  loadMovies();
});

genreFilter.addEventListener("change", () => {
  currentGenre = genreFilter.value;
  currentQuery = "";
  movieSearch.value = "";
  currentPage = 1;

  clearTimeout(searchTimer);

  loadMovies();
});

sortFilter.addEventListener("change", () => {
  currentSort = sortFilter.value;
  currentPage = 1;
  loadMovies();
});

export async function initializeMoviesPage() {
  await loadGenres();
  await loadMovies();
}
