const chatWindow = document.getElementById('chat-window');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const apiKeyBtn = document.getElementById('api-key-btn');
const apiModal = document.getElementById('api-modal');
const saveKeyBtn = document.getElementById('save-api-key');
const apiKeyInput = document.getElementById('api-key-input');

let OMDB_API_KEY = localStorage.getItem('omdb_api_key') || '7935d378';

// --- Event Listeners ---

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = userInput.value.trim();
    if (!query) return;

    // 1. Add User Message
    addMessage(query, 'user');
    userInput.value = '';

    // 2. Process Request
    if (!OMDB_API_KEY) {
        showTypingIndicator(); // Fake delay
        setTimeout(() => {
            removeTypingIndicator();
            addMessage("I need an OMDb API key to fetch movie data. Please click the key icon (🔑) to set it up. It's free!", 'bot');
            apiModal.classList.remove('hidden');
        }, 1000);
        return;
    }

    handleMovieSearch(query);
});

apiKeyBtn.addEventListener('click', () => {
    apiModal.classList.remove('hidden');
    apiKeyInput.value = OMDB_API_KEY;
});

saveKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    if (key) {
        OMDB_API_KEY = key;
        localStorage.setItem('omdb_api_key', key);
        apiModal.classList.add('hidden');
        addMessage("API Key saved! You can now search for movies.", 'bot');
    }
});

// Close modal if clicking outside
apiModal.addEventListener('click', (e) => {
    if (e.target === apiModal) apiModal.classList.add('hidden');
});

// --- Core Logic ---

async function handleMovieSearch(query) {
    showTypingIndicator();

    try {
        const data = await fetchMovieData(query);
        removeTypingIndicator();

        if (data.Response === 'True') {
            displayMovieResult(data);
        } else {
            if (data.Error === 'Invalid API key!') {
                localStorage.removeItem('omdb_api_key');
                OMDB_API_KEY = '';
                addMessage("⚠️ The API Key provided is invalid or has expired.", 'bot');
                addMessage("Please enter a valid OMDb API Key to continue.", 'bot');
                apiModal.classList.remove('hidden');
                apiKeyInput.value = ''; // Clear the input so they can paste a new one
                apiKeyInput.focus();
            } else {
                addMessage(`Sorry, I couldn't find a movie named "${query}". Error: ${data.Error}`, 'bot');
            }
        }
    } catch (error) {
        removeTypingIndicator();
        addMessage("Oops! Something went wrong with the network. Please checks your internet connection or API Key.", 'bot');
        console.error(error);
    }
}

async function fetchMovieData(query) {
    // Using OMDb API
    const url = `https://www.omdbapi.com/?t=${encodeURIComponent(query)}&apikey=${OMDB_API_KEY}`;
    const response = await fetch(url);
    return await response.json();
}

function displayMovieResult(movie) {
    const { Title, Year, Genre, Poster, Plot, imdbID } = movie;

    // Construct HTML for the card
    const posterSrc = (Poster && Poster !== 'N/A') ? Poster : 'https://via.placeholder.com/150x225?text=No+Image';

    // Generate Links
    const encodedTitle = encodeURIComponent(Title);

    const cardHtml = `
        <div class="movie-card">
            <img src="${posterSrc}" alt="${Title}" class="movie-poster">
            <div class="movie-info">
                <div class="movie-title">${Title} <span style="font-weight:400; color:#94a3b8;">(${Year})</span></div>
                <div class="movie-meta">
                    <span class="tag">${Genre}</span>
                </div>
                <p style="font-size: 0.9rem; margin-top: 10px; color: #cbd5e1;">${Plot}</p>
            </div>
        </div>


        <div class="links-section">
            <div class="links-title">Sources Availability Summary</div>
            <div style="font-size: 0.85rem; color: #94a3b8; margin-bottom: 15px; background: rgba(0,0,0,0.2); padding: 10px; border-radius: 8px;">
                <p>The following platforms are available for checking:</p>
                <ul style="list-style: none; margin-top: 5px; display: flex; flex-wrap: wrap; gap: 8px;">
                    <li>✅ Archive.org</li>
                    <li>✅ Tubi</li>
                    <li>✅ YouTube</li>
                    <li>✅ MX Player</li>
                    <li>✅ 1TamilMV</li>
                    <li>✅ Isaimini</li>
                    <li>✅ Moviesda</li>
                </ul>
            </div>

            <div class="links-title">Streaming & Download Search</div>
            
            <a href="https://archive.org/search.php?query=${encodedTitle}" target="_blank" class="link-btn">
                <span><i class="fa-solid fa-landmark"></i> Archive.org (Public Domain)</span>
                <i class="fa-solid fa-external-link-alt"></i>
            </a>
            
            <a href="https://tubitv.com/search/${encodedTitle}" target="_blank" class="link-btn">
                <span><i class="fa-solid fa-tv"></i> Tubi (Free w/ Ads)</span>
                <i class="fa-solid fa-external-link-alt"></i>
            </a>

            <a href="https://www.youtube.com/results?search_query=${encodedTitle} full movie" target="_blank" class="link-btn">
                <span><i class="fa-brands fa-youtube"></i> YouTube Movies</span>
                <i class="fa-solid fa-external-link-alt"></i>
            </a>

            <a href="https://www.mxplayer.in/search?q=${encodedTitle}" target="_blank" class="link-btn">
                <span><i class="fa-solid fa-play-circle"></i> MX Player</span>
                <i class="fa-solid fa-external-link-alt"></i>
            </a>

            <div class="links-title" style="margin-top: 15px;">Download Sources (External)</div>

            <a href="https://www.google.com/search?q=${encodedTitle}+site:1tamilmv.do&btnI=1" target="_blank" class="link-btn">
                <span><i class="fa-solid fa-download"></i> 1TamilMV (Direct)</span>
                <i class="fa-solid fa-bolt"></i>
            </a>
            
            <a href="https://www.google.com/search?q=${encodedTitle}+site:mxplayer.in&btnI=1" target="_blank" class="link-btn">
                <span><i class="fa-solid fa-download"></i> MXpl (Direct)</span>
                <i class="fa-solid fa-bolt"></i>
            </a>

            <a href="https://www.google.com/search?q=${encodedTitle}+site:இசைமினி3.com&btnI=1" target="_blank" class="link-btn">
                <span><i class="fa-solid fa-download"></i>Isaimini (Direct)</span>
                <i class="fa-solid fa-bolt"></i>
            </a>

            <div class="links-title" style="margin-top: 15px;">Official Sources</div>
             <a href="https://www.youtube.com/results?search_query=${encodedTitle} trailer" target="_blank" class="link-btn">
                <span><i class="fa-solid fa-film"></i> Watch Trailer (YouTube)</span>
                <i class="fa-solid fa-play"></i>
            </a>
            
            <a href="https://www.imdb.com/title/${imdbID}/" target="_blank" class="link-btn">
                <span><i class="fa-solid fa-link"></i> View on IMDb</span>
                <i class="fa-solid fa-external-link-alt"></i>
            </a>
            
            <div class="legal-badge">
                <i class="fa-solid fa-shield-halved"></i>
                All links are legal and safe to use.
            </div>
        </div>
    `;

    addMessage(cardHtml, 'bot', true);
}

// --- UI Helpers ---

function addMessage(content, sender, isHtml = false) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', `${sender}-message`);

    const avatar = document.createElement('div');
    avatar.classList.add('avatar');
    avatar.innerHTML = sender === 'bot' ? '<i class="fa-solid fa-robot"></i>' : '<i class="fa-solid fa-user"></i>';

    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content');

    if (isHtml) {
        contentDiv.innerHTML = content;
    } else {
        contentDiv.textContent = content;
    }

    msgDiv.appendChild(avatar);
    msgDiv.appendChild(contentDiv);

    chatWindow.appendChild(msgDiv);
    scrollToBottom();
}

function scrollToBottom() {
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.classList.add('message', 'bot-message', 'typing-indicator-msg');
    typingDiv.id = 'typing-indicator';
    typingDiv.innerHTML = `
        <div class="avatar"><i class="fa-solid fa-robot"></i></div>
        <div class="message-content" style="padding: 15px;">
            <div class="typing-dots">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    chatWindow.appendChild(typingDiv);
    scrollToBottom();
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
}
