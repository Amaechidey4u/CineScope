import { getMovieGenres } from "../api/tmdb.js";
import { createGenreCard } from "../components/genreCard.js";


function displayGenres(genres) {
  const genreGrid = document.getElementById("allGenresGrid");

  genreGrid.innerHTML = "";

  genres.forEach((genre) => {
    const genreCard = createGenreCard(genre);

    genreGrid.appendChild(genreCard);
  });
}


export async function initializeGenresPage() {
  const genreGrid = document.getElementById("allGenresGrid");

  try {
    genreGrid.textContent = "Loading movie genres...";

    const genres = await getMovieGenres();

    displayGenres(genres);

    console.log("Genres loaded successfully!");
  } catch (error) {
    console.error("Unable to load genres:", error);

    genreGrid.textContent = "Unable to load genres. Please try again.";
  }
}
