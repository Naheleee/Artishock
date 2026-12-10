const pointsIntroPlayedKey = "artishock.points-of-light-intro-played";
const navigationEntry = window.performance.getEntriesByType("navigation")[0];

const imagePreloaderScript = document.createElement("script");
imagePreloaderScript.src = new URL("image-preloader.js", document.currentScript.src).href;
imagePreloaderScript.dataset.siteRoot = new URL("./", document.baseURI).href;
imagePreloaderScript.addEventListener("error", () => {
    console.error("Could not load background image preloading.");
});
document.head.append(imagePreloaderScript);

if (navigationEntry && navigationEntry.type === "reload") {
    window.sessionStorage.removeItem(pointsIntroPlayedKey);
}

const navLinks = document.querySelectorAll(".nav-link");
const nav = document.querySelector("ul.nav");
const magazineSection = document.querySelector("#section1-magazine");
const sections = document.querySelectorAll(".sections");
const gradientSymbols = document.querySelectorAll(".gradient-symbol1, .gradient-symbol2");
const articleCards = document.querySelector(".article-cards");
const editionsList = document.querySelector(".editions-list");
const editionImage = document.querySelector(".editions-image img");

if (editionsList && editionImage) {
    const editionRows = editionsList.querySelectorAll("tbody tr");

    const setEditionCover = (row) => {
        const cover = row.dataset.cover;
        if (!cover) return;

        editionImage.src = `Edizioni_passate/${cover}.png`;
        editionImage.alt = `Cover of edition ${row.cells[0].textContent.trim()}`;
    };

    const restoreSelectedCover = () => {
        const selectedRow = editionsList.querySelector("tbody tr.selected");
        if (selectedRow) setEditionCover(selectedRow);
    };

    editionRows.forEach((row) => {
        const button = row.querySelector(".edition-select");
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

        row.addEventListener("pointerenter", () => setEditionCover(row));
        row.addEventListener("pointerleave", restoreSelectedCover);
        row.addEventListener("focusin", () => setEditionCover(row));
        row.addEventListener("focusout", (event) => {
            if (!row.contains(event.relatedTarget)) restoreSelectedCover();
        });
    });

    editionsList.addEventListener("click", (event) => {
        const row = event.target.closest("tbody tr");
        if (!row) return;

        editionsList.querySelectorAll("tbody tr").forEach((edition) => {
            const selected = edition === row;
            edition.classList.toggle("selected", selected);
            edition.querySelector(".edition-select").setAttribute("aria-pressed", selected);
        });

        setEditionCover(row);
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

let lastScrollY = window.scrollY;
let upwardScrollDistance = 0;
const navRevealThreshold = 48;

if (nav) {
    nav.addEventListener("focusin", () => {
        upwardScrollDistance = 0;
        nav.classList.remove("is-hidden");
    });

    window.addEventListener("scroll", () => {
        const currentScrollY = window.scrollY;
        const sectionMidpoint = magazineSection
            ? magazineSection.getBoundingClientRect().top + currentScrollY + magazineSection.offsetHeight / 2
            : Infinity;

        if (currentScrollY <= sectionMidpoint) {
            upwardScrollDistance = 0;
            nav.classList.remove("is-hidden");
        } else if (currentScrollY > lastScrollY) {
            upwardScrollDistance = 0;
            nav.classList.add("is-hidden");
        } else if (currentScrollY < lastScrollY && nav.classList.contains("is-hidden")) {
            upwardScrollDistance += lastScrollY - currentScrollY;
            if (upwardScrollDistance >= navRevealThreshold) {
                upwardScrollDistance = 0;
                nav.classList.remove("is-hidden");
            }
        }

        lastScrollY = currentScrollY;
    }, {
        passive: true
    });
}