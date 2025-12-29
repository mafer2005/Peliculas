const axios = require('axios');

const API_KEY = '7e1a67f3e4f5774f6514f1102ede4ef2';
const BASE_URL = 'https://api.themoviedb.org/3';

// MENU
async function getMoviesMenu({ titulo, genero }) {
    try {
        let url = `${BASE_URL}/discover/movie`;
        const params = {
            api_key: API_KEY,
            language: 'es-MX',
        };

        if (titulo) {
            url = `${BASE_URL}/search/movie`;
            params.query = titulo;
        }

        if (genero) {
            params.with_genres = genero;
        }

        const response = await axios.get(url, { params });

        return response.data.results.map(movie => ({
            id: movie.id,
            titulo: movie.title,
            descripcion: movie.overview,
            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null,
            generos: movie.genre_ids
        }));

    } catch (error) {
        console.error('Error en getMoviesMenu:', error.message);
        return [];
    }
}

// DETALLE DE PELÍCULA
async function getMovieData(id) {
    try {
        const info = await axios.get(
            `${BASE_URL}/movie/${id}`,
            { params: { api_key: API_KEY, language: 'es-MX' } }
        );

        const videos = await axios.get(
            `${BASE_URL}/movie/${id}/videos`,
            { params: { api_key: API_KEY, language: 'es-MX' } }
        );

        const credits = await axios.get(
            `${BASE_URL}/movie/${id}/credits`,
            { params: { api_key: API_KEY, language: 'es-MX' } }
        );

        return {
            titulo: info.data.title,
            descripcion: info.data.overview,
            poster: info.data.poster_path
                ? `https://image.tmdb.org/t/p/w500${info.data.poster_path}`
                : null,
            genero: info.data.genres,
            trailer: videos.data.results.find(v => v.type === "Trailer")?.key || null,

            fecha_estreno: info.data.release_date,
            idioma_original: info.data.original_language,
            pais_produccion: info.data.production_countries,
            presupuesto: info.data.budget,
            recaudacion: info.data.revenue,

            popularidad: info.data.popularity,
            calificacion: info.data.vote_average,
            tendencia: info.data.vote_count,

            actores: credits.data.cast.
            slice(0, 10)
            .map(a => ({
                nombre: a.name,
                personaje: a.character,
                importancia: a.order,
                foto: a.profile_path
                    ? `https://image.tmdb.org/t/p/w500${a.profile_path}`
                    : null
            }))
        };

    } catch (err) {
        console.error('Error al obtener datos:', err.message);
        return null;
    }
}

module.exports = { getMoviesMenu, getMovieData };
