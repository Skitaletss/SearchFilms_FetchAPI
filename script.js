class MovieService {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseUrl = 'https://www.omdbapi.com/';
    }

    async search(title, type = '', page = 1) {
        try {
            const params = new URLSearchParams({
                apikey: this.apiKey,
                s: title,
                page: page
            });

            if (type) {
                params.append('type', type);
            }

            const response = await fetch(`${this.baseUrl}?${params}`);
            const data = await response.json();

            if (data.Response === 'False') {
                throw new Error(data.Error);
            }

            return data;
        } catch (error) {
            console.error('Search error:', error);
            throw error;
        }
    }

    async getMovie(movieId) {
        try {
            const params = new URLSearchParams({
                apikey: this.apiKey,
                i: movieId,
                plot: 'full'
            });

            const response = await fetch(`${this.baseUrl}?${params}`);
            const data = await response.json();

            if (data.Response === 'False') {
                throw new Error(data.Error);
            }

            return data;
        } catch (error) {
            console.error('Get movie error:', error);
            throw error;
        }
    }
}

class DOMController {
    constructor() {
        this.filmsSection = document.getElementById('filmsSection');
        this.filmsGrid = document.getElementById('filmsGrid');
        this.loader = document.getElementById('loader');
        this.moreBtn = document.getElementById('moreBtn');
        this.modal = document.getElementById('modal');
        this.modalLoader = document.getElementById('modalLoader');
        this.modalDetails = document.getElementById('modalDetails');
    }

    showLoader() {
        this.loader.classList.remove('hidden');
    }

    hideLoader() {
        this.loader.classList.add('hidden');
    }

    showFilmsSection() {
        this.filmsSection.classList.remove('hidden');
    }

    clearFilms() {
        this.filmsGrid.innerHTML = '';
    }

    renderFilms(movies) {
        movies.forEach((movie, index) => {
            const card = document.createElement('div');
            card.className = 'film-card';
            card.style.animationDelay = `${index * 0.1}s`;

            const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : '';
            const posterHTML = posterUrl 
                ? `<img src="${posterUrl}" alt="${movie.Title}">`
                : '<span>🎬</span>';

            card.innerHTML = `
                <div class="film-poster">
                    ${posterHTML}
                </div>
                <div class="film-info">
                    <h3 class="film-title">${movie.Title}</h3>
                    <p class="film-year">${movie.Year}</p>
                    <button class="details-btn" data-id="${movie.imdbID}">
                        <span>Details</span>
                    </button>
                </div>
            `;

            this.filmsGrid.appendChild(card);
        });
    }

    showMoreButton() {
        this.moreBtn.classList.remove('hidden');
    }

    hideMoreButton() {
        this.moreBtn.classList.add('hidden');
    }

    disableMoreButton() {
        this.moreBtn.disabled = true;
    }

    enableMoreButton() {
        this.moreBtn.disabled = false;
    }

    openModal() {
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        this.modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    showModalLoader() {
        this.modalLoader.classList.remove('hidden');
        this.modalDetails.classList.add('hidden');
    }

    hideModalLoader() {
        this.modalLoader.classList.add('hidden');
    }

    renderMovieDetails(movie) {
        const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : '';
        const posterHTML = posterUrl 
            ? `<img src="${posterUrl}" alt="${movie.Title}">`
            : '<div style="padding: 100px; text-align: center; font-size: 4rem;">🎬</div>';

        this.modalDetails.innerHTML = `
            <div class="modal-poster-wrapper">
                <div class="modal-poster">
                    ${posterHTML}
                </div>
            </div>
            <div class="modal-info">
                <h2>${movie.Title}</h2>
                <p><strong>Released:</strong> ${movie.Released}</p>
                <p><strong>Genre:</strong> ${movie.Genre}</p>
                <p><strong>Country:</strong> ${movie.Country}</p>
                <p><strong>Director:</strong> ${movie.Director}</p>
                <p><strong>Writer:</strong> ${movie.Writer}</p>
                <p><strong>Actors:</strong> ${movie.Actors}</p>
                <p><strong>Awards:</strong> ${movie.Awards}</p>
                ${movie.Plot !== 'N/A' ? `<p><strong>Plot:</strong> ${movie.Plot}</p>` : ''}
                ${movie.imdbRating !== 'N/A' ? `<p><strong>IMDB Rating:</strong> ${movie.imdbRating}/10</p>` : ''}
            </div>
        `;
        this.modalDetails.classList.remove('hidden');
    }

    showError(message) {
        alert(message);
    }
}

class App {
    constructor() {
        this.movieService = new MovieService('aa1d2179');
        this.domController = new DOMController();
        
        this.currentSearch = {
            title: '',
            type: '',
            page: 1,
            totalResults: 0
        };

        this.initEventListeners();
    }

    initEventListeners() {
        document.getElementById('searchForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSearch();
        });

        this.domController.moreBtn.addEventListener('click', () => {
            this.loadMoreMovies();
        });

        document.getElementById('closeModal').addEventListener('click', () => {
            this.domController.closeModal();
        });

        this.domController.modal.addEventListener('click', (e) => {
            if (e.target === this.domController.modal) {
                this.domController.closeModal();
            }
        });

        this.domController.filmsGrid.addEventListener('click', (e) => {
            if (e.target.closest('.details-btn')) {
                const movieId = e.target.closest('.details-btn').dataset.id;
                this.showMovieDetails(movieId);
            }
        });
    }

    async handleSearch() {
        const title = document.getElementById('title').value.trim();
        const type = document.getElementById('type').value;

        if (!title) {
            this.domController.showError('Будь ласка, введіть назву фільму');
            return;
        }

        if (title.length < 3) {
            this.domController.showError('Будь ласка, введіть принаймні 3 символи для пошуку');
            return;
        }

        this.currentSearch = {
            title,
            type,
            page: 1,
            totalResults: 0
        };

        this.domController.clearFilms();
        this.domController.showFilmsSection();
        this.domController.hideMoreButton();
        this.domController.showLoader();

        try {
            const data = await this.movieService.search(title, type, 1);
            
            this.currentSearch.totalResults = parseInt(data.totalResults);
            
            this.domController.hideLoader();
            this.domController.renderFilms(data.Search);

            const totalPages = Math.ceil(this.currentSearch.totalResults / 10);
            if (totalPages > 1) {
                this.domController.showMoreButton();
                this.domController.enableMoreButton();
            }

        } catch (error) {
            this.domController.hideLoader();
            let errorMessage = 'Помилка пошуку: ' + error.message;
            
            if (error.message.includes('Too many results')) {
                errorMessage = `⚠️ Знайдено занадто багато результатів!\n\n` +
                             `API OMDB вимагає більш точного запиту.\n\n` +
                             `Спробуйте:\n` +
                             `• Вводити повну назву англійською: "Home Alone" замість "Один дома"\n` +
                             `• Додати рік випуску: "Home Alone 1990"\n` +
                             `• Використовувати повну назву: "The Matrix" замість "Matrix"\n\n` +
                             `Приклади правильних запитів:\n` +
                             `✓ "Guardians of the Galaxy"\n` +
                             `✓ "Iron Man"\n` +
                             `✓ "The Godfather"`;
            } else if (error.message.includes('Movie not found')) {
                errorMessage = '❌ Фільм не знайдено.\n\nСпробуйте:\n• Перевірити правильність назви\n• Ввести назву англійською\n• Використати інший варіант назви';
            }
            
            this.domController.showError(errorMessage);
        }
    }

    async loadMoreMovies() {
        this.currentSearch.page++;
        
        this.domController.disableMoreButton();
        this.domController.showLoader();

        try {
            const data = await this.movieService.search(
                this.currentSearch.title,
                this.currentSearch.type,
                this.currentSearch.page
            );

            this.domController.hideLoader();
            this.domController.renderFilms(data.Search);
            this.domController.enableMoreButton();

            const totalPages = Math.ceil(this.currentSearch.totalResults / 10);
            if (this.currentSearch.page >= totalPages) {
                this.domController.hideMoreButton();
            }

        } catch (error) {
            this.domController.hideLoader();
            this.domController.enableMoreButton();
            this.domController.showError('Помилка завантаження: ' + error.message);
        }
    }

    async showMovieDetails(movieId) {
        this.domController.openModal();
        this.domController.showModalLoader();

        try {
            const movie = await this.movieService.getMovie(movieId);
            this.domController.hideModalLoader();
            this.domController.renderMovieDetails(movie);
        } catch (error) {
            this.domController.hideModalLoader();
            this.domController.closeModal();
            this.domController.showError('Помилка завантаження деталей: ' + error.message);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
});
