import { getMovieDetails } from "../api/tmdb.js";
import { createMovieCard } from "../components/movieCard.js";

const BACKDROP_URL = "https://image.tmdb.org/t/p/w1280";
const POSTER_URL = "https://image.tmdb.org/t/p/w500";
const PROFILE_URL = "https://image.tmdb.org/t/p/w185";

const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");

function formatRuntime(minutes) {
  if (!minutes) return "Runtime unavailable";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m`;
}

function displayMovieDetails(movie) {
  const backdrop = document.getElementById("movieBackdrop");
  const poster = document.getElementById("moviePoster");
  const title = document.getElementById("movieTitle");
  const tagline = document.getElementById("movieTagline");
  const meta = document.getElementById("movieMeta");
  const genres = document.getElementById("movieGenres");
  const overview = document.getElementById("movieOverview");

  if (movie.backdrop_path) {
    backdrop.style.backgroundImage = `url("${BACKDROP_URL}${movie.backdrop_path}")`;
  }

  poster.src = movie.poster_path
    ? `${POSTER_URL}${movie.poster_path}`
    : "./assets/images/placeholder.jpg";

  poster.alt = `${movie.title} poster`;

  title.textContent = movie.title;
  tagline.textContent = movie.tagline || "";

  const releaseYear = movie.release_date
    ? movie.release_date.slice(0, 4)
    : "Year unavailable";

  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

  meta.textContent = `${releaseYear}  •  ${formatRuntime(movie.runtime)}  •  ★ ${rating}`;

  genres.innerHTML = "";

  movie.genres.forEach((genre) => {
    const genreTag = document.createElement("span");
    genreTag.classList.add("genre-tag");
    genreTag.textContent = genre.name;
    genres.appendChild(genreTag);
  });

  overview.textContent = movie.overview || "No movie overview available.";
}

function displayCast(cast) {
  const castGrid = document.getElementById("castGrid");

  castGrid.innerHTML = "";

  const mainCast = cast.slice(0, 12);

  if (mainCast.length === 0) {
    castGrid.textContent = "Cast information is unavailable.";
    return;
  }

  mainCast.forEach((person) => {
    const castCard = document.createElement("article");
    castCard.classList.add("cast-card");

    const image = document.createElement("img");

    image.src = person.profile_path
      ? `${PROFILE_URL}${person.profile_path}`
      : "./assets/images/placeholder.jpg";

    image.alt = person.name;
    image.loading = "lazy";

    const name = document.createElement("h3");
    name.textContent = person.name;

    const character = document.createElement("p");
    character.textContent = person.character || "Character unavailable";

    castCard.append(image, name, character);
    castGrid.appendChild(castCard);
  });
}

function displayTrailer(videos) {
  const trailerContainer = document.getElementById("trailerContainer");

  trailerContainer.innerHTML = "";

  const trailer =
    videos.find(
      (video) =>
        video.site === "YouTube" && video.type === "Trailer" && video.official,
    ) ||
    videos.find(
      (video) => video.site === "YouTube" && video.type === "Trailer",
    );

  if (!trailer) {
    trailerContainer.textContent = "No trailer is currently available.";
    return;
  }

  const iframe = document.createElement("iframe");

  iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailer.key)}`;
  iframe.title = `${trailer.name} - Movie trailer`;
  iframe.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowFullscreen = true;
  iframe.loading = "lazy";

  trailerContainer.appendChild(iframe);
}

function displaySimilarMovies(movies) {
  const similarContainer = document.getElementById("similarMovies");

  similarContainer.innerHTML = "";

  if (!movies || movies.length === 0) {
    similarContainer.textContent = "No similar movies available.";
    return;
  }

  movies.slice(0, 10).forEach((movie) => {
    const card = createMovieCard(movie);
    similarContainer.appendChild(card);
  });
}

function getWatchlist() {
  try {
    return JSON.parse(localStorage.getItem("cinescope-watchlist")) || [];
  } catch {
    return [];
  }
}

function initializeWatchlistButton(movie) {
  const button = document.getElementById("watchlistButton");

  const updateButton = () => {
    const watchlist = getWatchlist();

    const isSaved = watchlist.some((savedMovie) => savedMovie.id === movie.id);

    button.textContent = isSaved ? "Remove from Watchlist" : "Add to Watchlist";

    button.setAttribute("aria-pressed", String(isSaved));
  };

  button.addEventListener("click", () => {
    let watchlist = getWatchlist();

    const isSaved = watchlist.some((savedMovie) => savedMovie.id === movie.id);

    if (isSaved) {
      watchlist = watchlist.filter((savedMovie) => savedMovie.id !== movie.id);
    } else {
      watchlist.push({
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        release_date: movie.release_date,
      });
    }

    localStorage.setItem("cinescope-watchlist", JSON.stringify(watchlist));

    updateButton();
  });

  updateButton();
}

export async function initializeMovieDetailsPage() {
  const title = document.getElementById("movieTitle");
  const overview = document.getElementById("movieOverview");

  if (!movieId) {
    title.textContent = "Movie not found";
    overview.textContent = "No movie ID was provided in the page URL.";
    return;
  }

  try {
    title.textContent = "Loading movie details...";

    const movie = await getMovieDetails(movieId);

    displayMovieDetails(movie);
    displayCast(movie.credits?.cast || []);
    displayTrailer(movie.videos?.results || []);
    displaySimilarMovies(movie.similar?.results || []);

    initializeWatchlistButton(movie);

    document.title = `${movie.title} | CineScope`;

    console.log("Movie details loaded successfully!");
  } catch (error) {
    console.error("Unable to load movie details:", error);

    title.textContent = "Unable to load movie";
    overview.textContent =
      "Something went wrong while loading this movie. Please try again.";
  }
}
