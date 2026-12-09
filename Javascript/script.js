const pointsIntroPlayedKey = "artishock.points-of-light-intro-played";
const navigationEntry = window.performance.getEntriesByType("navigation")[0];

if (navigationEntry && navigationEntry.type === "reload") {
    window.sessionStorage.removeItem(pointsIntroPlayedKey);
}

const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".sections");
const gradientSymbols = document.querySelectorAll(".gradient-symbol1, .gradient-symbol2");
const articleCards = document.querySelector(".article-cards");
const editionsList = document.querySelector(".editions-list");
const editionImage = document.querySelector(".editions-image img");

if (editionsList && editionImage) {
    editionsList.querySelectorAll(".edition-select").forEach((button) => {
        const arrow = document.createElement("span");
        arrow.className = "interlocalarrow edition-arrow";
        arrow.setAttribute("aria-hidden", "true");

        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("focusable", "false");

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M4 12h15M13 5l7 7-7 7");
        svg.append(path);
        arrow.append(svg);
        button.closest("tr").lastElementChild.append(arrow);
    });

    editionsList.addEventListener("click", (event) => {
        const row = event.target.closest("tbody tr");
        if (!row) return;

        editionsList.querySelectorAll("tbody tr").forEach((edition) => {
            const selected = edition === row;
            edition.classList.toggle("selected", selected);
            edition.querySelector(".edition-select").setAttribute("aria-pressed", selected);
        });

        const cover = row.dataset.cover;
        if (cover) {
            editionImage.src = `Edizioni_passate/${cover}.png`;
            editionImage.alt = `Cover of edition ${row.cells[0].textContent.trim()}`;
        }
    });
}

if (articleCards) {
    const articleCardSubtitles = new Map(
        Array.from(articleCards.querySelectorAll("template[data-chapter-number]"), (template) => [
            Number(template.dataset.chapterNumber),
            template.content.textContent.trim()
        ])
    );

    fetch("JSON/chapters.json")
        .then((response) => {
            if (!response.ok) {
                throw new Error(`Could not load articles: ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            if (!Array.isArray(data.chapters)) {
                throw new Error("Article data must contain a chapters array.");
            }

            data.chapters.forEach((chapter) => {
                const card = document.createElement("a");
                card.className = "article-card col-1";
                card.href = chapter.url;

                const title = document.createElement("h3");
                title.textContent = chapter.title;

                const subtitle = document.createElement("p");
                subtitle.className = "article-card-subtitle";
                subtitle.textContent = articleCardSubtitles.get(chapter.chapter_number) || chapter.description;

                const pages = document.createElement("h3");
                pages.className = "article-card-pages";
                pages.textContent = chapter.page_range.replace(/\s+/g, "");

                card.append(title, subtitle, pages);
                articleCards.append(card);
            });
        })
        .catch((error) => {
            console.error("Failed to load article cards.", error);
            articleCards.textContent = "Articles could not be loaded.";
        });
}

gradientSymbols.forEach((symbol) => {
    const gradientSquares = symbol.querySelectorAll("span");
    gradientSquares.forEach((square, index) => {
        const position = gradientSquares.length > 1
            ? index / (gradientSquares.length - 1) * 100
            : 0;
        square.style.setProperty("--gradient-position", `${position}%`);
    });
});

const updateActiveLink = () => {
    const viewportCenter = window.innerHeight / 2;
    const activeSection = Array.from(sections).find((section) => {
        const {
            top,
            bottom
        } = section.getBoundingClientRect();
        return top <= viewportCenter && bottom > viewportCenter;
    });

    if (!activeSection) return;

    navLinks.forEach((link) => {
        const isActive = link.hash === `#${activeSection.id}`;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
};

window.addEventListener("scroll", updateActiveLink, {
    passive: true
});
window.addEventListener("resize", updateActiveLink);
updateActiveLink();