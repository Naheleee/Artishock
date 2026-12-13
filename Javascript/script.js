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

if (magazineSection) {
    const magazineFrame = magazineSection.querySelector(".magazine-frame");
    if (magazineFrame) {
        const frameCount = 24;
        const initialFrame = 12;
        let activeFrame = initialFrame;
        let touchFrameActive = false;

        const setMagazineFrame = (frameNumber) => {
            const nextFrame = Math.max(1, Math.min(frameCount, frameNumber));
            if (nextFrame === activeFrame && magazineFrame.dataset.loadedFrame === String(nextFrame)) return;

            activeFrame = nextFrame;
            magazineFrame.dataset.loadedFrame = String(nextFrame);
            magazineFrame.src = `Assets/Frames_magazine/${String(nextFrame).padStart(4, "0")}.png`;
            magazineFrame.alt = `Artishock magazine frame ${nextFrame}`;
        };

        setMagazineFrame(initialFrame);

        const updateFrameFromPointer = (event) => {
            const bounds = magazineSection.getBoundingClientRect();
            const horizontalPosition = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
            const frameNumber = frameCount - Math.round(horizontalPosition * (frameCount - 1));
            setMagazineFrame(frameNumber);
        };

        magazineSection.addEventListener("pointermove", (event) => {
            if (event.pointerType === "touch" && !touchFrameActive) return;
            updateFrameFromPointer(event);
        });

        magazineSection.addEventListener("pointerdown", (event) => {
            if (event.pointerType === "touch") {
                touchFrameActive = true;
                magazineSection.setPointerCapture?.(event.pointerId);
                updateFrameFromPointer(event);
            }
        });

        magazineSection.addEventListener("pointerup", (event) => {
            if (event.pointerType === "touch") {
                touchFrameActive = false;
                magazineSection.releasePointerCapture?.(event.pointerId);
            }
        });
        magazineSection.addEventListener("pointercancel", () => {
            touchFrameActive = false;
        });
    }
}

if (editionsList && editionImage) {
    const editionRows = editionsList.querySelectorAll("tbody tr");
    const editionInteractionMedia = window.matchMedia(
        "(max-width: 599px), (hover: none), (pointer: coarse)"
    );
    const mobileEditionsMedia = window.matchMedia("(max-width: 599px)");
    const editionFigure = document.querySelector(".editions-image");
    const editionHeader = editionsList.querySelector("thead");
    const defaultCoverSrc = editionImage.getAttribute("src");
    const defaultCoverAlt = editionImage.alt;
    let mobileEditionUpdatePending = false;

    const setEditionCover = (row) => {
        const cover = row.dataset.cover;
        if (!cover) {
            editionImage.src = defaultCoverSrc;
            editionImage.alt = defaultCoverAlt;
            return;
        }

        editionImage.src = `Assets/Edizioni_passate/${cover}.png`;
        editionImage.alt = `Cover of edition ${row.cells[0].textContent.trim()}`;
    };

    const selectEdition = (row) => {
        editionRows.forEach((edition) => {
            const selected = edition === row;
            edition.classList.toggle("selected", selected);
            edition.querySelector(".edition-select").setAttribute("aria-pressed", selected);
        });

        setEditionCover(row);
    };

    const initialSelectedRow = editionsList.querySelector("tbody tr.selected");
    if (initialSelectedRow) selectEdition(initialSelectedRow);

    const restoreSelectedCover = () => {
        const selectedRow = editionsList.querySelector("tbody tr.selected");
        if (selectedRow) setEditionCover(selectedRow);
    };

    const updateMobileEdition = () => {
        mobileEditionUpdatePending = false;
        if (!mobileEditionsMedia.matches || !editionFigure) return;

        const coverBottom = editionFigure.getBoundingClientRect().bottom;
        const activationBoundary = Math.max(
            coverBottom,
            editionHeader.getBoundingClientRect().bottom
        );
        const visibleRows = Array.from(editionRows).filter((row) => {
            if (!row.dataset.cover) return false;

            const bounds = row.getBoundingClientRect();
            return bounds.bottom > activationBoundary && bounds.top < window.innerHeight;
        });
        const firstEditionRow = editionRows[0];
        const firstEditionBounds = firstEditionRow && firstEditionRow.getBoundingClientRect();
        const firstEditionIsVisibleBelowHeader = firstEditionBounds
            && firstEditionBounds.top >= activationBoundary
            && firstEditionBounds.top < window.innerHeight;
        const firstRowIsUnderHeader = visibleRows.length > 0
            && visibleRows[0].getBoundingClientRect().top < activationBoundary;
        const activeRow = firstEditionIsVisibleBelowHeader
            ? firstEditionRow
            : firstRowIsUnderHeader
                ? visibleRows[1] || visibleRows[0]
                : visibleRows[0];

        if (activeRow && (
            !activeRow.classList.contains("selected")
            || activeRow.querySelector(".edition-select").getAttribute("aria-pressed") !== "true"
        )) {
            selectEdition(activeRow);
        }
    };

    const scheduleMobileEditionUpdate = () => {
        if (mobileEditionUpdatePending) return;
        mobileEditionUpdatePending = true;
        window.requestAnimationFrame(updateMobileEdition);
    };

    window.addEventListener("scroll", scheduleMobileEditionUpdate, { passive: true });
    window.addEventListener("resize", scheduleMobileEditionUpdate);
    scheduleMobileEditionUpdate();

    editionRows.forEach((row) => {
        const button = row.querySelector(".edition-select");
        if (editionInteractionMedia.matches) {
            button.disabled = true;
            button.setAttribute("aria-disabled", "true");
        }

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

        row.addEventListener("pointerenter", () => {
            if (!editionInteractionMedia.matches) setEditionCover(row);
        });
        row.addEventListener("pointerleave", () => {
            if (!editionInteractionMedia.matches) restoreSelectedCover();
        });
        row.addEventListener("focusin", () => {
            if (!editionInteractionMedia.matches) setEditionCover(row);
        });
        row.addEventListener("focusout", (event) => {
            if (!editionInteractionMedia.matches && !row.contains(event.relatedTarget)) {
                restoreSelectedCover();
            }
        });
    });

    editionInteractionMedia.addEventListener("change", () => {
        editionRows.forEach((row) => {
            const button = row.querySelector(".edition-select");
            const isInteractionDisabled = editionInteractionMedia.matches;
            button.disabled = isInteractionDisabled;
            button.toggleAttribute("aria-disabled", isInteractionDisabled);
        });
    });

    editionsList.addEventListener("click", (event) => {
        if (editionInteractionMedia.matches) return;

        const row = event.target.closest("tbody tr");
        if (!row) return;

        selectEdition(row);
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

const curatorLists = document.querySelectorAll(".teachers-list, .students-title");
const deviceLayoutMedia = window.matchMedia("(max-width: 999px)");
let curatorUpdatePending = false;

const updateActiveCurator = () => {
    curatorUpdatePending = false;
    const viewportCenter = window.innerHeight / 2;

    curatorLists.forEach((list) => {
        const names = list.querySelectorAll(":scope > span:not(:first-child)");
        let activeName = null;

        if (deviceLayoutMedia.matches) {
            activeName = Array.from(names).find((name) => {
                const bounds = name.getBoundingClientRect();
                return bounds.top <= viewportCenter && bounds.bottom >= viewportCenter;
            });
        }

        names.forEach((name) => {
            name.classList.toggle("is-scroll-active", name === activeName);
        });
    });
};

const scheduleActiveCuratorUpdate = () => {
    if (curatorUpdatePending) return;
    curatorUpdatePending = true;
    window.requestAnimationFrame(updateActiveCurator);
};

window.addEventListener("scroll", scheduleActiveCuratorUpdate, { passive: true });
window.addEventListener("resize", scheduleActiveCuratorUpdate);
scheduleActiveCuratorUpdate();

let lastScrollY = window.scrollY;
let upwardScrollDistance = 0;
const navRevealThreshold = 48;

if (nav) {
    const setNavigationHidden = (hidden) => {
        if (nav.classList.contains("is-hidden") === hidden) return;

        nav.classList.toggle("is-hidden", hidden);
        nav.classList.toggle("is-hiding", hidden);
        nav.classList.toggle("is-showing", !hidden);
    };

    nav.addEventListener("focusin", () => {
        upwardScrollDistance = 0;
        setNavigationHidden(false);
    });

    window.addEventListener("scroll", () => {
        const currentScrollY = window.scrollY;
        const sectionMidpoint = magazineSection
            ? magazineSection.getBoundingClientRect().top + currentScrollY + magazineSection.offsetHeight / 2
            : Infinity;

        if (currentScrollY <= sectionMidpoint) {
            upwardScrollDistance = 0;
            setNavigationHidden(false);
        } else if (currentScrollY > lastScrollY) {
            upwardScrollDistance = 0;
            setNavigationHidden(true);
        } else if (currentScrollY < lastScrollY && nav.classList.contains("is-hidden")) {
            upwardScrollDistance += lastScrollY - currentScrollY;
            if (upwardScrollDistance >= navRevealThreshold) {
                upwardScrollDistance = 0;
                setNavigationHidden(false);
            }
        }

        lastScrollY = currentScrollY;
    }, {
        passive: true
    });
}