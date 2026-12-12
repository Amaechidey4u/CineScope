const BASE_URL = "https://cinescope-api.famousgdb.workers.dev";

export async function fetchFromTMDB(endpoint, signal) {
  try {
    const response = await fetch(`${BASE_URL}/3${endpoint}`, {
      headers: {
        accept: "application/json",
      },
      signal,
    });

    if (!response.ok) {
      throw new Error(`TMDB Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    console.error("TMDB API Error:", error);
    throw error;
  }
}

export async function getPopularMovies() {
  const data = await fetchFromTMDB("/movie/popular");
  return data.results;
}

export async function getTrendingMovies() {
  const data = await fetchFromTMDB("/trending/movie/week");
  return data.results;
}

export async function getTopRatedMovies() {
  const data = await fetchFromTMDB("/movie/top_rated");
  return data.results;
}

export async function getUpcomingMovies() {
  const data = await fetchFromTMDB("/movie/upcoming");
  return data.results;
}

export async function getMovieGenres() {
  const data = await fetchFromTMDB("/genre/movie/list");
  return data.genres;
}

export async function searchMovies(query, page = 1, signal) {
  const params = new URLSearchParams({
    query: query,
    page: page,
    include_adult: false,
  });

  const data = await fetchFromTMDB(`/search/movie?${params}`, signal);

  return data;
}

export async function getDiscoverMovies(
  page = 1,
  genreId = "",
  sortBy = "popularity.desc",
  signal,
) {
  const params = new URLSearchParams({
    page: page,
    sort_by: sortBy,
  });

  if (genreId) {
    params.append("with_genres", genreId);
  }

  const data = await fetchFromTMDB(`/discover/movie?${params}`, signal);

  return data;
}

export async function getMovieDetails(movieId) {
  const data = await fetchFromTMDB(
    `/movie/${movieId}?append_to_response=credits,videos,similar`,
  );

  return data;
}
