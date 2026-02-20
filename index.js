const apiKey = "d7f43bee3cc7b12addbfe8e59dcd7a43";
const imgApi = "https://image.tmdb.org/t/p/w500";
const searchURl = `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=`;
const form = document.getElementById("search-form");
const query = document.getElementById("search-input");
const result = document.getElementById("result");

let page = 1;
let isSearching = false;

async function fetchData(url){
    try{
        const response = await fetch(url);
        if(!response.ok){
            throw new Error("Network response was not ok.");
        }
        return await response.json();
    } catch (error) {
        return null;
    }
}

async function fetchAndShowResult(url){
    const data = await fetchData(url);
    if(data && data.results){
        showResult(data.results); 
    }
}

function createMovieCard(movie){
    const { poster_path, original_title, release_date, overview } = movie;

    const imagePath = poster_path 
        ? imgApi + poster_path 
        : "./img-01.jpeg";

    const truncatedTitle = original_title.length > 15
        ? original_title.slice(0, 15) + "..."
        : original_title;

    const formattedDate = release_date || "No release date";

    const cardTemplate = `
    <div class="column">
        <div class="card">
            <a class="card-media" href="${imagePath}">
                <img src="${imagePath}" alt="${original_title}" width="100%" />
            </a>
            <div class="card-content">
                <div class="card-header">
                    <div class="left-content">
                        <h3 style="font-weight: 600">${truncatedTitle}</h3>
                        <span style="color: #12efec">${formattedDate}</span>
                    </div>
                    <div class="right-content">
                        <a href="${imagePath}" target="_blank"
                        class="card-btn">See Cover</a>
                    </div>
                </div>
                <div class="info">
                    ${overview || "No overview yet"}
                </div>
            </div>
        </div>
    </div>
     `;
    return cardTemplate;
}

function clearResult(){
    result.innerHTML = "";
}

function showResult(item){
    const newContent = item.map(createMovieCard).join("");
    result.innerHTML += newContent || "<p>No result found.</p>";
}

async function loadMoreResult(){
    if(isSearching){
        return;
    }
    page++;
    const searchTerm = query.value;
    const url = searchTerm 
        ? `${searchURl}${searchTerm}&page=${page}`
        : `https://api.themoviedb.org/3/discover/movie?sort_by=popularity.desc&api_key=${apiKey}&page=${page}`;
    await fetchAndShowResult(url);
}

function detectEnd(){
    const { scrollTop, clientHeight, scrollHeight } = document.documentElement;
    if(scrollTop + clientHeight >= scrollHeight - 20){
        loadMoreResult(); 
    }
}

async function handleSearch(e){
    e.preventDefault();
    const searchTerm = query.value.trim();
    if(searchTerm){
        isSearching = true;
        page = 1; 
        clearResult();
        const newUrl = `${searchURl}${searchTerm}&page=${page}`;
        await fetchAndShowResult(newUrl);
        query.value = "";
    }
}

form.addEventListener('submit', handleSearch);
window.addEventListener('scroll', detectEnd);
window.addEventListener('resize', detectEnd);

async function init(){
    clearResult();
    const url = `https://api.themoviedb.org/3/discover/movie?sort_by=popularity.desc&api_key=${apiKey}&page=${page}`;
    isSearching = false;
    await fetchAndShowResult(url);
}

init();