import { getTrendingMovies } from "../api/tmdb.js";
import { createMovieCard } from "../components/movieCard.js";


function displayTrendingMovies(movies) {
  const trendingGrid = document.getElementById("trendingPageGrid");

  trendingGrid.innerHTML = "";

  if (movies.length === 0) {
    trendingGrid.textContent = "No trending movies available.";
    return;
  }

  movies.forEach((movie) => {
    const movieCard = createMovieCard(movie);

    trendingGrid.appendChild(movieCard);
  });
}

export async function initializeTrendingPage() {
  const trendingGrid = document.getElementById("trendingPageGrid");
  const trendingCount = document.getElementById("trendingCount");

  try {
    trendingGrid.textContent = "Loading trending movies...";

    const movies = await getTrendingMovies();

    displayTrendingMovies(movies);

    trendingCount.textContent = `${movies.length} trending movies`;

    console.log("Trending movies loaded successfully!");
  } catch (error) {
    console.error("Unable to load trending movies:", error);

    trendingGrid.textContent =
      "Unable to load trending movies. Please try again.";
  }
}
