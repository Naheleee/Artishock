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
const languageLabels = document.querySelectorAll(
    ".nav-link-label, .curator-language-label, .edition-label, .descrizionemagazine, .edition-language-label"
);
const nav = document.querySelector("ul.nav");
const magazineSection = document.querySelector("#section1-magazine");
const sections = document.querySelectorAll(".sections");
const gradientSymbols = document.querySelectorAll(".gradient-symbol1, .gradient-symbol2");
const articleCards = document.querySelector(".article-cards");
const editionsList = document.querySelector(".editions-list");
const editionImage = document.querySelector(".editions-image img");
const languageButton = document.querySelector(".language-button");
const languagePreferenceKey = "artishock.language";
let selectedLanguage = window.localStorage.getItem(languagePreferenceKey) === "it" ? "it" : "en";

const updateLanguageUI = () => {
    languageLabels.forEach((label) => {
        label.textContent = selectedLanguage === "it"
            ? label.dataset.languageIt
            : label.dataset.languageEn;
    });

    if (languageButton) {
        languageButton.dataset.language = selectedLanguage;
        languageButton.setAttribute("aria-pressed", String(selectedLanguage === "it"));
        languageButton.setAttribute(
            "aria-label",
            selectedLanguage === "it" ? "Switch to English" : "Switch to Italian"
        );
    }
};

updateLanguageUI();

if (magazineSection) {
    const magazineFrame = magazineSection.querySelector(".magazine-frame");
    if (magazineFrame) {
        const frameCount = 24;
        const initialFrame = 12;
        let activeFrame = initialFrame;
        let touchFrameActive = false;
        let touchDragStart = null;
        let frameOffsetX = 0;
        let frameOffsetY = 0;
        let frameResetTimer = null;
        const frameImages = new Array(frameCount + 1);
        frameImages[initialFrame] = magazineFrame;
        magazineFrame.dataset.loadedFrame = String(initialFrame);

        const preloadMagazineFrames = async () => {
            let nextFrame = 1;
            let allFramesLoaded = true;

            const loadFrame = async (frameNumber) => {
                const image = frameNumber === initialFrame ? magazineFrame : new Image();
                image.decoding = "async";
                image.fetchPriority = "high";
                if (frameNumber !== initialFrame) {
                    image.src = `Assets/Frames_magazine/${String(frameNumber).padStart(4, "0")}.png`;
                }

                try {
                    if (typeof image.decode === "function") {
                        await image.decode();
                    } else if (!image.complete) {
                        await new Promise((resolve, reject) => {
                            image.addEventListener("load", resolve, { once: true });
                            image.addEventListener("error", reject, { once: true });
                        });
                    }

                    if (image.naturalWidth === 0) {
                        throw new Error("Image has no decoded pixels.");
                    }
                    frameImages[frameNumber] = image;
                } catch (error) {
                    allFramesLoaded = false;
                    console.error("Failed to preload magazine frame.", image.src, error);
                }
            };

            const workers = Array.from({ length: 4 }, async () => {
                while (nextFrame <= frameCount) {
                    const frameNumber = nextFrame;
                    nextFrame += 1;
                    await loadFrame(frameNumber);
                }
            });

            await Promise.all(workers);
            return allFramesLoaded;
        };

        preloadMagazineFrames();

        const setMagazineFrame = (frameNumber) => {
            const nextFrame = Math.max(1, Math.min(frameCount, frameNumber));
            if (!frameImages[nextFrame]) return;
            if (nextFrame === activeFrame && magazineFrame.dataset.loadedFrame === String(nextFrame)) return;

            activeFrame = nextFrame;
            magazineFrame.dataset.loadedFrame = String(nextFrame);
            magazineFrame.src = `Assets/Frames_magazine/${String(nextFrame).padStart(4, "0")}.png`;
            magazineFrame.alt = `Artishock magazine frame ${nextFrame}`;
        };

        const updateFrameFromPointer = (event) => {
            const bounds = magazineSection.getBoundingClientRect();
            const controlInset = bounds.width * 0.15;
            const horizontalPosition = Math.max(
                0,
                Math.min(1, (event.clientX - bounds.left - controlInset) / (bounds.width - controlInset * 2))
            );
            const frameNumber = frameCount - Math.round(horizontalPosition * (frameCount - 1));
            setMagazineFrame(frameNumber);
        };

        const resetMagazineFrame = () => {
            if (frameResetTimer) window.clearInterval(frameResetTimer);

            magazineFrame.classList.remove("is-dragging");
            magazineFrame.classList.add("is-resetting");
            frameOffsetX = 0;
            frameOffsetY = 0;
            magazineFrame.style.setProperty("--frame-offset-x", "0px");
            magazineFrame.style.setProperty("--frame-offset-y", "0px");

            const direction = activeFrame > initialFrame ? -1 : 1;
            frameResetTimer = window.setInterval(() => {
                if (activeFrame === initialFrame) {
                    window.clearInterval(frameResetTimer);
                    frameResetTimer = null;
                    magazineFrame.classList.remove("is-resetting");
                    return;
                }

                setMagazineFrame(activeFrame + direction);
            }, 45);
        };

        magazineSection.addEventListener("pointermove", (event) => {
            if (event.pointerType === "touch" && !touchFrameActive) return;
            updateFrameFromPointer(event);

            if (event.pointerType === "mouse") {
                const bounds = magazineSection.getBoundingClientRect();
                const verticalPosition = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
                frameOffsetY = (verticalPosition - 0.5) * 24;
                magazineFrame.classList.add("is-desktop-hovering");
                magazineFrame.style.setProperty("--frame-offset-y", `${frameOffsetY}px`);
            }
        });

        magazineSection.addEventListener("pointerleave", (event) => {
            if (event.pointerType !== "mouse") return;

            frameOffsetY = 0;
            magazineFrame.style.setProperty("--frame-offset-y", "0px");
        });

        magazineFrame.addEventListener("pointerdown", (event) => {
            if (event.pointerType === "touch") {
                event.preventDefault();
                if (frameResetTimer) {
                    window.clearInterval(frameResetTimer);
                    frameResetTimer = null;
                }
                touchFrameActive = true;
                magazineFrame.classList.remove("is-resetting");
                magazineFrame.classList.add("is-dragging");
                touchDragStart = {
                    pointerId: event.pointerId,
                    x: event.clientX,
                    y: event.clientY,
                    offsetX: frameOffsetX,
                    offsetY: frameOffsetY
                };
                magazineFrame.setPointerCapture?.(event.pointerId);
                updateFrameFromPointer(event);
            }
        });

        magazineFrame.addEventListener("pointermove", (event) => {
            if (!touchFrameActive || event.pointerType !== "touch" || !touchDragStart) return;
            if (event.pointerId !== touchDragStart.pointerId) return;
            event.preventDefault();

            const sectionBounds = magazineSection.getBoundingClientRect();
            const frameBounds = magazineFrame.getBoundingClientRect();
            const maxOffsetX = Math.max(0, (sectionBounds.width - frameBounds.width) / 2 - 10);
            const maxOffsetY = Math.max(0, (sectionBounds.height - frameBounds.height) / 2 - 10);

            frameOffsetX = Math.max(-maxOffsetX, Math.min(
                maxOffsetX,
                touchDragStart.offsetX + event.clientX - touchDragStart.x
            ));
            frameOffsetY = Math.max(-maxOffsetY, Math.min(
                maxOffsetY,
                touchDragStart.offsetY + event.clientY - touchDragStart.y
            ));

            magazineFrame.style.setProperty("--frame-offset-x", `${frameOffsetX}px`);
            magazineFrame.style.setProperty("--frame-offset-y", `${frameOffsetY}px`);
            updateFrameFromPointer(event);
        });

        magazineFrame.addEventListener("pointerup", (event) => {
            if (event.pointerType === "touch") {
                touchFrameActive = false;
                touchDragStart = null;
                if (magazineFrame.hasPointerCapture?.(event.pointerId)) {
                    magazineFrame.releasePointerCapture(event.pointerId);
                }
                resetMagazineFrame();
            }
        });
        magazineFrame.addEventListener("pointercancel", () => {
            touchFrameActive = false;
            touchDragStart = null;
            resetMagazineFrame();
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

        editionImage.src = `Assets/Edizioni_passate/${cover}.jpg`;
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
    let mobileActiveRow = initialSelectedRow && initialSelectedRow.dataset.cover
        ? initialSelectedRow
        : editionRows.find((row) => row.dataset.cover) || null;
    let lastMobileScrollY = window.scrollY;
    let mobileScrollDirection = 0;

    const restoreSelectedCover = () => {
        const selectedRow = editionsList.querySelector("tbody tr.selected");
        if (selectedRow) setEditionCover(selectedRow);
    };

    const updateMobileEdition = () => {
        mobileEditionUpdatePending = false;
        if (!mobileEditionsMedia.matches || !editionFigure) return;

        const currentScrollY = window.scrollY;
        if (currentScrollY !== lastMobileScrollY) {
            mobileScrollDirection = currentScrollY > lastMobileScrollY ? 1 : -1;
            lastMobileScrollY = currentScrollY;
        }

        const coverBottom = editionFigure.getBoundingClientRect().bottom;
        const activationBoundary = Math.max(
            coverBottom,
            editionHeader.getBoundingClientRect().bottom
        );
        const coverRows = Array.from(editionRows).filter((row) => row.dataset.cover);
        const visibleRows = coverRows.filter((row) => {
            const bounds = row.getBoundingClientRect();
            return bounds.bottom > activationBoundary && bounds.top < window.innerHeight;
        });

        if (visibleRows.length === 0) return;
        if (!mobileActiveRow || !visibleRows.includes(mobileActiveRow)) {
            mobileActiveRow = visibleRows[0];
        }

        const activeIndex = coverRows.indexOf(mobileActiveRow);
        const activeBounds = mobileActiveRow.getBoundingClientRect();
        const previousRow = coverRows[activeIndex - 1];
        const nextRow = coverRows[activeIndex + 1];
        const hysteresis = 10;

        if (mobileScrollDirection >= 0 && nextRow && activeBounds.bottom <= activationBoundary + hysteresis) {
            const nextBounds = nextRow.getBoundingClientRect();
            if (visibleRows.includes(nextRow) && nextBounds.top <= activationBoundary + hysteresis) {
                mobileActiveRow = nextRow;
            }
        } else if (mobileScrollDirection <= 0 && previousRow) {
            const previousBounds = previousRow.getBoundingClientRect();
            if (previousBounds.top <= activationBoundary - hysteresis) {
                mobileActiveRow = previousRow;
            }
        }

        const activeRow = mobileActiveRow;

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
    let articleCardsLoadId = 0;

    const loadArticleCards = async (language) => {
        const loadId = ++articleCardsLoadId;

        try {
            const languageFile = language === "it" ? "ITA" : "ENG";
            const response = await fetch(`JSON/chapters_${languageFile}.json`);
            if (!response.ok) {
                throw new Error(`Could not load articles: ${response.status}`);
            }
            const data = await response.json();
            if (!Array.isArray(data.chapters)) {
                throw new Error("Article data must contain a chapters array.");
            }

            if (loadId !== articleCardsLoadId) return;

            articleCards.querySelectorAll(".article-card, .article-cards-error").forEach((card) => card.remove());
            data.chapters.forEach((chapter) => {
                const card = document.createElement("a");
                card.className = chapter.card_style === "pink"
                    ? "article-card article-card--pink col-1"
                    : "article-card col-1";
                card.href = chapter.url;

                const title = document.createElement("h3");
                title.textContent = chapter.title;

                card.append(title);

                const subtitleText = articleCardSubtitles.get(chapter.chapter_number) || chapter.description;
                if (typeof subtitleText === "string" && subtitleText.trim()) {
                    const subtitle = document.createElement("p");
                    subtitle.className = "article-card-subtitle";
                    subtitle.textContent = subtitleText;
                    card.append(subtitle);
                }

                if (typeof chapter.page_range === "string" && chapter.page_range.trim()) {
                    const pages = document.createElement("h3");
                    pages.className = "article-card-pages";
                    pages.textContent = chapter.page_range.replace(/\s+/g, "");
                    card.append(pages);
                } else if (chapter.card_indicator === "right-arrow") {
                    const pages = document.createElement("h3");
                    pages.className = "article-card-pages";
                    pages.setAttribute("aria-hidden", "true");

                    const arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                    arrow.setAttribute("viewBox", "0 0 24 24");
                    arrow.setAttribute("focusable", "false");

                    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                    path.setAttribute("d", "M4 12h15M13 5l7 7-7 7");
                    arrow.append(path);
                    pages.append(arrow);
                    card.append(pages);
                }

                articleCards.append(card);
            });
        } catch (error) {
            if (loadId !== articleCardsLoadId) return;

            console.error("Failed to load article cards.", error);
            articleCards.querySelectorAll(".article-card").forEach((card) => card.remove());

            let errorMessage = articleCards.querySelector(".article-cards-error");
            if (!errorMessage) {
                errorMessage = document.createElement("p");
                errorMessage.className = "article-cards-error";
                errorMessage.setAttribute("role", "status");
                articleCards.append(errorMessage);
            }
            errorMessage.textContent = "Articles could not be loaded.";
        }
    };

    if (languageButton) {
        languageButton.addEventListener("click", () => {
            selectedLanguage = selectedLanguage === "en" ? "it" : "en";
            window.localStorage.setItem(languagePreferenceKey, selectedLanguage);
            updateLanguageUI();
            loadArticleCards(selectedLanguage);
        });
    }

    loadArticleCards(selectedLanguage);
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
        const names = list.querySelectorAll(":scope > span:not(:first-child):not(.curator-legend)");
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