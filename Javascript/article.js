const transitionStyle = document.createElement("style");
const isIOSSafari = detectIOSSafari();
const isMobileViewport = window.matchMedia("(max-width: 999px)").matches;
const mobileVideoMedia = window.matchMedia("(max-width: 999px)");

if (isMobileViewport) {
    document.documentElement.classList.add("is-native-youtube-controls");
}

function detectIOSSafari() {
    const userAgent = navigator.userAgent;
    const isIOS = /iPad|iPhone|iPod/.test(userAgent)
        || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/.test(userAgent)
        && !/(CriOS|FxiOS|EdgiOS|OPiOS)/.test(userAgent);
    return isIOS && isSafari;
}

const imagePreloaderScript = document.createElement("script");
imagePreloaderScript.src = new URL("image-preloader.js", document.currentScript.src).href;
imagePreloaderScript.dataset.siteRoot = new URL("../../", document.baseURI).href;
imagePreloaderScript.addEventListener("error", () => {
    console.error("Could not load background image preloading.");
});
document.head.append(imagePreloaderScript);

transitionStyle.textContent = `
    html,
    body {
        height: 100%;
        overflow: hidden;
    }
    main {
        height: 100vh;
        height: 100dvh;
        min-height: 0;
        touch-action: pan-y;
    }
    .article-page-transition {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: #000;
        opacity: 0;
        pointer-events: none;
        transition: opacity 450ms ease;
    }
    html.article-page-navigation-active,
    body.article-page-navigation-active {
        overflow: hidden !important;
    }
    .bottom-section {
        line-height: 1.3;
    }
    h2.titolo {
        font-size: 4rem !important;
        line-height: 1 !important;
        letter-spacing: -0.02em !important;
    }
    p.sottotitolo {
        font-size: 2rem !important;
        line-height: 1 !important;
        letter-spacing: 0 !important;
    }
    p.testo {
        font-size: 1rem !important;
        line-height: 1.1 !important;
        letter-spacing: 0 !important;
    }
    @media (min-width: 1000px) {
        main {
            align-content: start;
        }
        .bottom-section {
            position: absolute;
            left: 30px;
            right: 30px;
            bottom: 30px;
            grid-column: span 12;
            align-self: end;
        }
        h2.titolo {
            min-height: 1lh;
        }
        p.sottotitolo,
        p.testo {
            min-height: 13.2rem;
        }
        p.sottotitolo {
            line-height: 1;
        }
    }
    .back-home .interlocalarrow {
        font-size: 2rem;
        margin-left: 10px;
        margin-top: 10px;
    }
    @media (max-width: 999px) {
        h2.titolo {
            font-size: clamp(1.75rem, 6vw, 3rem) !important;
        }
        main {
            grid-template-rows: auto auto auto auto minmax(0, 1fr) auto;
            align-content: start;
        }
        img.immaginearticolo,
        h2.titolo,
        p.sottotitolo,
        p.testo,
        p.didascalia {
            grid-column: span 6;
        }
        img.immaginearticolo,
        h2.titolo,
        p.sottotitolo {
            margin-bottom: 12px;
        }
        
        p.col-6.testo {
            min-height: 0;
            max-height: 100%;
            overflow-x: hidden;
            overflow-y: auto;
            overscroll-behavior: contain;
            scrollbar-width: none;
            touch-action: pan-y;
            font-size: clamp(1rem, 5vw, 1.25rem);
            line-height: 1.25;
        }
        p.col-6.testo::-webkit-scrollbar {
            display: none;
        }
        .article-text-fade {
            position: absolute;
            z-index: 3;
            height: 44px;
            pointer-events: none;
            background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #000 100%);
            opacity: 0;
            transition: opacity 350ms ease;
        }
        p.col-6.sottotitolo {
            font-size: clamp(1.5rem, 4vw, 1.75rem) !important;
            line-height: 1;
        }
        .points-image,
        .visit-image {
            grid-column: span 6;
        }
        .points-restart-badge,
        .visit-badge {
            top: 95%;
        }
        .bottom-section {
            position: relative;
            left: auto;
            right: auto;
            bottom: auto;
            grid-column: span 6;
            grid-template-columns: repeat(6, minmax(0, 1fr));
            grid-template-rows: auto auto;
            gap: 10px;
        }
        main::after {
            display: none;
        }
        .nomistudenti {
            grid-column: 1 / span 6;
            grid-row: 1;
            gap: 10px;
        }
        .paginearticolo {
            grid-column: 3 / span 2;
            grid-row: 2;
            justify-self: center;
        }
        .navigazione {
            display: contents;
        }
        .previous-article-btn {
            grid-column: 1 / span 2;
            grid-row: 2;
            justify-self: start;
        }
        .next-article-btn {
            grid-column: 5 / span 2;
            grid-row: 2;
            justify-self: end;
        }
        .back-home {
            position: relative;
            top: auto;
            left: auto;
            grid-column: 1;
            grid-row: 1;
            justify-self: start;
            align-self: start;
        }
        .back-home .interlocalarrow {
            margin: 0;
        }
        .navbar {
            display: none;
        }
    }
    .visit-badge,
    .points-restart-badge {
        animation: article-badge-wiggle 6s ease-in-out infinite;
        transform-origin: 50% 50%;
        rotate: none;
    }
    @keyframes article-badge-wiggle {
        0%, 17%, 100% { transform: translate(-50%, -50%) rotate(20deg); }
        19% { transform: translate(-50%, -50%) rotate(14deg); }
        21% { transform: translate(-50%, -50%) rotate(26deg); }
        23% { transform: translate(-50%, -50%) rotate(15deg); }
        25% { transform: translate(-50%, -50%) rotate(25deg); }
        27% { transform: translate(-50%, -50%) rotate(17deg); }
        29% { transform: translate(-50%, -50%) rotate(20deg); }
    }
    .navigazione,
    .previous-article-btn,
    .next-article-btn,
    .nomistudenti,
    .paginearticolo {
        position: relative;
        z-index: 10001;
    }
    .navbar span[role="link"] {
        cursor: pointer;
    }
    .navbar span {
        background-color: color-mix(in srgb, var(--color-pink) var(--segment-opacity, 0%), transparent);
    }
    .navbar span[role="link"]:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 2px;
        z-index: 1;
    }
    .previous-article-btn,
    .next-article-btn {
        transition: opacity 450ms ease;
    }
    @media (max-width: 999px) and (max-height: 700px) {
        main {
            gap: 4px;
            padding: 20px;
        }
        img.immaginearticolo,
        .video-player {
            max-height: 14vh;
        }
        h2.titolo {
            font-size: clamp(1.5rem, 4.5vh, 2rem) !important;
        }
        p.col-6.testo {
            font-size: clamp(1rem, 2.1vh, 1.125rem);
            line-height: 1.1;
        }
        .bottom-section {
            font-size: clamp(0.625rem, 1.8vh, 0.75rem);
        }
    }
    @media (min-width: 1000px) and (max-height: 800px) {
        main {
            gap: 12px;
            padding: 20px;
        }
        .bottom-section {
            left: 20px;
            right: 20px;
            bottom: 20px;
        }
        img.immaginearticolo,
        .video-player {
            max-height: 40vh;
        }
        h2.titolo {
            font-size: clamp(2rem, 6vh, 4rem);
        }
        p.sottotitolo {
            font-size: clamp(1.25rem, 3.5vh, 2rem);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .visit-badge,
        .points-restart-badge {
            animation: none;
            transform: translate(-50%, -50%) rotate(20deg);
        }
    }
`;
document.head.append(transitionStyle);

const transitionOverlay = document.createElement("div");
transitionOverlay.className = "article-page-transition";
transitionOverlay.setAttribute("aria-hidden", "true");
document.body.append(transitionOverlay);

let isTransitioning = false;
let chapterData = null;
const pointsIntroPlayedKey = "artishock.points-of-light-intro-played";
const navigationEntry = window.performance.getEntriesByType("navigation")[0];

if (navigationEntry && navigationEntry.type === "reload") {
    window.sessionStorage.removeItem(pointsIntroPlayedKey);
}

const wait = (milliseconds) => new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
});

async function waitForArticleImages(main) {
    await Promise.all([...main.querySelectorAll("img")].map(async (image) => {
        if (!image.complete) {
            await new Promise((resolve) => {
                image.addEventListener("load", resolve, { once: true });
                image.addEventListener("error", resolve, { once: true });
            });
        }

        if (image.naturalWidth === 0) {
            console.error("Failed to load article image.", image.currentSrc || image.src);
            return;
        }

        if (typeof image.decode === "function") {
            try {
                await image.decode();
            } catch (error) {
                console.error("Failed to decode article image.", error);
            }
        }
    }));
}

async function loadChapterData() {
    if (chapterData) return chapterData;

    const siteRoot = new URL("../../", document.baseURI);
    const response = await fetch(new URL("JSON/chapters.json", siteRoot), {
        cache: "no-cache"
    });
    if (!response.ok) {
        throw new Error(`Could not load chapters: ${response.status}`);
    }

    chapterData = await response.json();
    if (!Array.isArray(chapterData.chapters)) {
        throw new Error("Article data must contain a chapters array.");
    }
    return chapterData;
}

async function navigateTo(target, { updateHistory = true } = {}) {
    if (!target || isTransitioning) return;
    isTransitioning = true;

    const siteRoot = new URL("../../", document.baseURI);
    const targetUrl = new URL(target.url, siteRoot);
    const oldNavigation = document.querySelector(".navigazione");

    transitionOverlay.style.pointerEvents = "auto";
    transitionOverlay.style.opacity = "1";
    document.documentElement.classList.add("article-page-navigation-active");
    document.body.classList.add("article-page-navigation-active");

    try {
        const [response] = await Promise.all([
            fetch(targetUrl),
            wait(450)
        ]);
        if (!response.ok) {
            throw new Error(`Could not load article: ${response.status}`);
        }

        const html = await response.text();
        const targetDocument = new DOMParser().parseFromString(html, "text/html");
        const targetMain = targetDocument.querySelector("main");
        const currentMain = document.querySelector("main");
        const targetTitle = targetDocument.querySelector("title");
        const targetStylesheet = targetDocument.querySelector('link[rel="stylesheet"]');

        if (!targetMain || !currentMain) {
            throw new Error("Article page structure is missing.");
        }

        const targetIntro = targetMain.querySelector(".points-intro");
        if (targetIntro) {
            const introPlayed = window.sessionStorage.getItem(pointsIntroPlayedKey) === "true";
            if (!introPlayed || window.pointsOfLightIntroReady !== true) {
                if (targetUrl.href === window.location.href) {
                    window.location.reload();
                } else {
                    window.location.assign(targetUrl.href);
                }
                return;
            }
            targetIntro.remove();
        }

        if (targetStylesheet) {
            const currentStylesheet = document.querySelector('link[rel="stylesheet"]');
            const stylesheetUrl = new URL(targetStylesheet.getAttribute("href"), targetUrl);
            if (currentStylesheet) {
                currentStylesheet.href = stylesheetUrl.href;
            }
        }

        currentMain.innerHTML = targetMain.innerHTML;

        if (targetTitle) {
            document.title = targetTitle.textContent;
        }

        const newNavigation = document.querySelector(".navigazione");
        if (oldNavigation && newNavigation) {
            newNavigation.replaceWith(oldNavigation);
        }

        if (updateHistory) {
            window.history.pushState({}, "", targetUrl.href);
        }
        await initArticlePage();
        await waitForArticleImages(currentMain);

        requestAnimationFrame(() => {
            transitionOverlay.style.opacity = "0";
        });
        window.setTimeout(() => {
            transitionOverlay.style.pointerEvents = "none";
            document.documentElement.classList.remove("article-page-navigation-active");
            document.body.classList.remove("article-page-navigation-active");
            isTransitioning = false;
        }, 450);
    } catch (error) {
        console.error("Failed to navigate to article.", error);
        transitionOverlay.style.opacity = "0";
        transitionOverlay.style.pointerEvents = "none";
        document.documentElement.classList.remove("article-page-navigation-active");
        document.body.classList.remove("article-page-navigation-active");
        isTransitioning = false;
    }
}

window.addEventListener("popstate", async () => {
    try {
        const data = await loadChapterData();
        const siteRoot = new URL("../../", document.baseURI);
        const chapter = data.chapters.find((entry) => (
            typeof entry.url === "string"
            && new URL(entry.url, siteRoot).pathname === window.location.pathname
        ));

        if (!chapter) {
            throw new Error("Could not find the current article in chapter data.");
        }
        await navigateTo(chapter, { updateHistory: false });
    } catch (error) {
        console.error("Failed to navigate using browser history.", error);
    }
});

function setupArticleTextScroll(articleText) {
    if (!articleText) return;

    let textFade = articleText.nextElementSibling;
    if (!textFade || !textFade.classList.contains("article-text-fade")) {
        textFade = document.createElement("span");
        textFade.className = "article-text-fade";
        textFade.setAttribute("aria-hidden", "true");
        articleText.after(textFade);
    }

    const updateFade = () => {
        if (window.matchMedia("(min-width: 1000px)").matches) {
            textFade.style.opacity = "0";
            textFade.style.width = "0";
            return;
        }

        const remaining = articleText.scrollHeight - articleText.scrollTop - articleText.clientHeight;
        const main = articleText.closest("main");
        if (main) {
            const textRect = articleText.getBoundingClientRect();
            const mainRect = main.getBoundingClientRect();
            textFade.style.left = `${textRect.left - mainRect.left}px`;
            textFade.style.top = `${textRect.bottom - mainRect.top - 44}px`;
            textFade.style.width = `${textRect.width}px`;
        }
        textFade.style.opacity = remaining > 8 ? "1" : "0";
    };

    if (!articleText.dataset.scrollFadeBound) {
        articleText.dataset.scrollFadeBound = "true";
        articleText.addEventListener("scroll", updateFade, { passive: true });
        window.addEventListener("resize", updateFade);
    }
    window.requestAnimationFrame(updateFade);
}

async function initArticlePage() {
    const articleTitle = document.querySelector(".titolo");
    const subtitle = document.querySelector(".sottotitolo");
    const articleText = document.querySelector(".testo");
    const studentList = document.querySelector(".nomistudenti");
    const pageRange = document.querySelector(".paginearticolo");
    const previousButton = document.querySelector(".previous-article-btn");
    const nextButton = document.querySelector(".next-article-btn");
    const navbar = document.querySelector(".navbar");

    if (!articleTitle && !subtitle && !articleText && !studentList && !pageRange && !previousButton && !nextButton && !navbar) return;

    const siteRoot = new URL("../../", document.baseURI);
    try {
        const data = await loadChapterData();
        const chapter = data.chapters.find((entry) => (
            typeof entry.url === "string"
            && new URL(entry.url, siteRoot).pathname === window.location.pathname
        ));

        if (!chapter) {
            throw new Error("Could not find the current article in chapter data.");
        }

        if (typeof chapter.title !== "string" || !chapter.title.trim()) {
            throw new Error("Article title is missing.");
        }
        if (typeof chapter.description !== "string" || !chapter.description.trim()) {
            throw new Error("Article description is missing.");
        }
        if (typeof chapter.text !== "string" || !chapter.text.trim()) {
            throw new Error("Article text is missing.");
        }
        if (articleTitle) {
            articleTitle.textContent = chapter.title;
        }
        if (subtitle) {
            subtitle.textContent = chapter.description;
        }
        if (articleText) {
            articleText.textContent = chapter.text;
            setupArticleTextScroll(articleText);
        }
        const videoThumbnail = document.querySelector(".video-thumbnail img");
        if (videoThumbnail) {
            const chapterVideos = Array.isArray(chapter.videos)
                ? chapter.videos
                : [{ thumbnail: chapter.image }];
            if (!chapterVideos.length
                || chapterVideos.some((video) => (
                    !video
                    || typeof video.thumbnail !== "string"
                    || !video.thumbnail.trim()
                ))) {
                throw new Error("Article video thumbnails are missing.");
            }
            const firstThumbnail = mobileVideoMedia.matches
                && typeof chapterVideos[0].mobileThumbnail === "string"
                ? chapterVideos[0].mobileThumbnail
                : chapterVideos[0].thumbnail;
            videoThumbnail.src = new URL(firstThumbnail, siteRoot).href;

            const videoOptions = document.querySelectorAll("[data-video-select]");
            videoOptions.forEach((option) => {
                const videoIndex = Number(option.dataset.videoIndex);
                const video = chapterVideos[videoIndex];
                if (video) {
                    option.dataset.videoThumbnail = new URL(video.thumbnail, siteRoot).href;
                    if (typeof video.mobileThumbnail === "string" && video.mobileThumbnail.trim()) {
                        option.dataset.videoMobileThumbnail = new URL(video.mobileThumbnail, siteRoot).href;
                    }
                    if (typeof video.id === "string" && video.id.trim()) {
                        option.dataset.videoId = video.id;
                    }
                }
            });
        }
        document.title = chapter.title;

        const chapterIndex = data.chapters.indexOf(chapter);
            const enableNavigationButton = (button, target) => {
                if (!button) return;

                if (!target) {
                    button.style.transition = "none";
                    button.style.opacity = "1";
                    button.style.pointerEvents = "none";
                    button.setAttribute("aria-hidden", "true");
                    button.removeAttribute("role");
                    button.removeAttribute("tabindex");
                    button.onclick = null;
                    button.onkeydown = null;
                    void button.offsetWidth;
                    requestAnimationFrame(() => {
                        button.style.transition = "";
                        button.style.opacity = "0";
                    });
                    return;
                }

                const wasHidden = button.getAttribute("aria-hidden") === "true";
                if (wasHidden) {
                    button.style.transition = "none";
                    button.style.opacity = "0";
                    void button.offsetWidth;
                    requestAnimationFrame(() => {
                        button.style.transition = "";
                        button.style.opacity = "1";
                    });
                } else {
                    button.style.opacity = "1";
                }
                button.style.pointerEvents = "auto";
                button.removeAttribute("aria-hidden");
                button.setAttribute("role", "link");
                button.setAttribute("tabindex", "0");
                button.style.cursor = "pointer";

                button.onclick = () => navigateTo(target);
                button.onkeydown = (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        navigateTo(target);
                    }
                };
            };

            enableNavigationButton(previousButton, chapterIndex > 0 ? data.chapters[chapterIndex - 1] : null);
            enableNavigationButton(nextButton, chapterIndex >= 0 && chapterIndex < data.chapters.length - 1
                ? data.chapters[chapterIndex + 1]
                : null);

            if (navbar) {
                navbar.removeAttribute("aria-hidden");
                navbar.setAttribute("role", "navigation");
                navbar.setAttribute("aria-label", "Article pages");

                const segments = navbar.querySelectorAll("span");
                const lastSegmentIndex = segments.length - 1;
                const gradientLength = 13;

                segments.forEach((segment, index) => {
                    const distance = Math.abs(index - chapterIndex);
                    const opacity = lastSegmentIndex <= 0 || distance === 0
                        ? 1
                        : distance >= gradientLength
                            ? 0
                            : 0.5 * (gradientLength - distance) / (gradientLength - 1);
                    segment.style.setProperty("--segment-opacity", `${opacity * 100}%`);

                    const target = data.chapters[index];
                    if (!target) {
                        segment.removeAttribute("role");
                        segment.removeAttribute("tabindex");
                        segment.removeAttribute("aria-label");
                        segment.onclick = null;
                        segment.onkeydown = null;
                        return;
                    }

                    segment.setAttribute("role", "link");
                    segment.setAttribute("tabindex", "0");
                    segment.setAttribute("aria-label", `Go to article: ${target.title}`);
                    if (index === chapterIndex) {
                        segment.setAttribute("aria-current", "page");
                    } else {
                        segment.removeAttribute("aria-current");
                    }
                    segment.onclick = () => navigateTo(target);
                    segment.onkeydown = (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            navigateTo(target);
                        }
                    };
                });
            }

            if (studentList) {
                if (!Array.isArray(chapter.students) || !chapter.students.every((student) => (
                    student && typeof student.name === "string" && student.name.trim()
                ))) {
                    throw new Error("Article student data must contain names.");
                }

                const names = chapter.students.map((student) => {
                    const name = document.createElement("p");
                    name.className = "singolonome";
                    name.textContent = student.name;
                    return name;
                });

                studentList.replaceChildren(...names);
            }

            if (pageRange) {
                if (typeof chapter.page_range !== "string" || !chapter.page_range.trim()) {
                    throw new Error("Article page range is missing.");
                }
                pageRange.textContent = chapter.page_range.replace("-", " - ");
            }
    } catch (error) {
        console.error("Failed to load article data.", error);
        if (subtitle && !subtitle.textContent) {
            subtitle.textContent = "Article description could not be loaded.";
        }
        if (articleText && !articleText.textContent) {
            articleText.textContent = "Article text could not be loaded.";
            setupArticleTextScroll(articleText);
        }
        if (studentList) {
            const message = document.createElement("p");
            message.className = "singolonome";
            message.textContent = "Student names could not be loaded.";
            studentList.replaceChildren(message);
        }
    }
}

async function navigateBySwipe(direction) {
    try {
        const data = await loadChapterData();
        const siteRoot = new URL("../../", document.baseURI);
        const chapterIndex = data.chapters.findIndex((chapter) => (
            typeof chapter.url === "string"
            && new URL(chapter.url, siteRoot).pathname === window.location.pathname
        ));

        if (chapterIndex < 0) {
            throw new Error("Could not find the current article in chapter data.");
        }

        const target = data.chapters[chapterIndex + direction];
        if (target) await navigateTo(target);
    } catch (error) {
        console.error("Failed to navigate between articles by swipe.", error);
    }
}

let swipeStart = null;
const swipeThreshold = 60;

document.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.pointerType === "mouse" || !(event.target instanceof Element)) return;
    if (event.target.closest("a, button, input, select, textarea, [role='link']")) return;

    swipeStart = {
        x: event.clientX,
        y: event.clientY,
        pointerId: event.pointerId
    };
});

document.addEventListener("pointerup", (event) => {
    if (!swipeStart || event.pointerId !== swipeStart.pointerId) return;

    const deltaX = event.clientX - swipeStart.x;
    const deltaY = event.clientY - swipeStart.y;
    swipeStart = null;

    if (Math.abs(deltaX) < swipeThreshold || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    void navigateBySwipe(deltaX < 0 ? 1 : -1);
});

document.addEventListener("pointercancel", () => {
    swipeStart = null;
});

let wheelSwipeDistance = 0;
let wheelSwipeDirection = 0;
let wheelSwipeTriggered = false;
let wheelSwipeResetTimer;
const wheelSwipeThreshold = 80;
const wheelSwipeIdleTimeout = 800;

document.addEventListener("wheel", (event) => {
    if (event.ctrlKey || !(event.target instanceof Element)) return;
    if (event.target.closest("a, button, input, select, textarea, [role='link']")) return;

    window.clearTimeout(wheelSwipeResetTimer);
    wheelSwipeResetTimer = window.setTimeout(() => {
        wheelSwipeDistance = 0;
        wheelSwipeDirection = 0;
        wheelSwipeTriggered = false;
    }, wheelSwipeIdleTimeout);

    const deltaScale = event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? window.innerWidth
            : 1;
    const deltaX = event.deltaX * deltaScale;
    const deltaY = event.deltaY * deltaScale;

    if (Math.abs(deltaX) <= Math.abs(deltaY)) {
        wheelSwipeDistance = 0;
        wheelSwipeDirection = 0;
        return;
    }

    if (wheelSwipeTriggered) return;

    const direction = deltaX < 0 ? -1 : 1;
    if (wheelSwipeDirection !== direction) {
        wheelSwipeDistance = 0;
        wheelSwipeDirection = direction;
    }

    wheelSwipeDistance += Math.abs(deltaX);
    if (wheelSwipeDistance >= wheelSwipeThreshold) {
        wheelSwipeTriggered = true;
        void navigateBySwipe(direction);
    }
}, {
    passive: true
});

initArticlePage();

document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const videoOption = event.target.closest("[data-video-select]");
    if (videoOption) {
        const videoId = videoOption.getAttribute("data-video-id");
        const videoPlayer = document.querySelector("#video-player");
        const playButton = videoPlayer && videoPlayer.querySelector("[data-video-play]");
        const videoThumbnail = videoPlayer && videoPlayer.querySelector(".video-thumbnail img");
        const videoSelector = videoOption.closest(".video-selector");
        const videoOptions = videoSelector && videoSelector.querySelectorAll("[data-video-select]");
        if (!playButton || !videoThumbnail || !videoOptions) {
            console.error("Could not select article video: video data is missing.");
            return;
        }

        videoOptions.forEach((option) => {
            option.setAttribute("aria-pressed", String(option === videoOption));
        });
        if (videoId) {
            playButton.setAttribute("data-video-id", videoId);
            playButton.removeAttribute("aria-disabled");
        } else {
            playButton.removeAttribute("data-video-id");
            playButton.setAttribute("aria-disabled", "true");
        }
        const thumbnail = getArticleVideoThumbnail(videoOption);
        if (thumbnail) {
            videoThumbnail.src = thumbnail;
        }
        return;
    }

    const playButton = event.target.closest("[data-video-play]");
    if (playButton) {
        if (playButton.getAttribute("aria-disabled") === "true") return;

        const overlay = document.querySelector(".video-overlay");
        const closeButton = overlay && overlay.querySelector(".video-overlay-close");
        const videoId = playButton.getAttribute("data-video-id");
        if (!overlay || !closeButton || !videoId) {
            console.error("Could not open article video: player data is missing.");
            return;
        }

        overlay.classList.add("is-visible");
        overlay.setAttribute("aria-hidden", "false");
        document.body.classList.add("video-overlay-open");
        closeButton.focus();
        initializeArticleVideo(videoId);
        resetArticleVideoControlsTimer();
        return;
    }

    if (event.target.closest(".video-overlay-close")) {
        closeArticleVideo();
    }

    const videoEmbed = event.target.closest(".video-embed");
    if (videoEmbed && articleVideoPlayer) {
        toggleArticleVideoPlayback();
        return;
    }

    const playbackButton = event.target.closest("[data-video-playback]");
    if (playbackButton && articleVideoPlayer) {
        toggleArticleVideoPlayback();
    }

    const muteButton = event.target.closest("[data-video-mute]");
    if (muteButton && articleVideoPlayer) {
        const volumeSlider = muteButton.closest(".video-volume-control")
            ?.querySelector(".video-volume");
        const isMuted = articleVideoPlayer.isMuted()
            || articleVideoPlayer.getVolume() === 0;
        if (isMuted) {
            const restoredVolume = Number(volumeSlider?.dataset.previousVolume || 50);
            articleVideoPlayer.setVolume(restoredVolume);
            articleVideoPlayer.unMute();
        } else {
            volumeSlider.dataset.previousVolume = String(articleVideoPlayer.getVolume());
            articleVideoPlayer.mute();
        }
        updateArticleVideoControls(articleVideoPlayer);
        muteButton.setAttribute("aria-pressed", String(!isMuted));
        muteButton.setAttribute("aria-label", isMuted ? "Mute video" : "Unmute video");
        if (volumeSlider) {
            const controlVolume = isMuted
                ? Number(volumeSlider.dataset.previousVolume || 50)
                : 0;
            volumeSlider.value = String(controlVolume);
            volumeSlider.style.setProperty("--volume-progress", `${controlVolume}%`);
            volumeSlider.setAttribute("aria-valuetext", `${controlVolume}%`);
        }
        muteButton.closest(".video-volume-control").classList.toggle("is-visible");
    }

    const captionsButton = event.target.closest("[data-video-captions]");
    if (captionsButton && articleVideoPlayer) {
        const enableCaptions = captionsButton.getAttribute("aria-pressed") !== "true";
        setArticleVideoCaptions(enableCaptions);
    }

    const fullscreenButton = event.target.closest("[data-video-fullscreen]");
    if (fullscreenButton) {
        const overlay = document.querySelector(".video-overlay");
        if (isArticleVideoFullscreen(overlay)) {
            exitArticleVideoFullscreen().catch((error) => {
                console.error("Could not exit fullscreen mode for the video.", error);
            });

        } else if (overlay
            && (typeof overlay.requestFullscreen === "function"
                || typeof overlay.webkitRequestFullscreen === "function"
                || window.matchMedia("(max-width: 999px)").matches)) {
            enterArticleVideoFullscreen(overlay).catch((error) => {
                console.error("Could not enter fullscreen mode for the video.", error);
            });
        }
    }
});

function getArticleVideoThumbnail(videoOption) {
    if (mobileVideoMedia.matches && videoOption.dataset.videoMobileThumbnail) {
        return videoOption.dataset.videoMobileThumbnail;
    }
    return videoOption.dataset.videoThumbnail;
}

function syncArticleVideoThumbnail() {
    const selectedOption = document.querySelector("[data-video-select][aria-pressed=\"true\"]");
    const videoThumbnail = document.querySelector(".video-thumbnail img");
    const thumbnail = selectedOption && getArticleVideoThumbnail(selectedOption);
    if (videoThumbnail && thumbnail) videoThumbnail.src = thumbnail;
}

mobileVideoMedia.addEventListener("change", syncArticleVideoThumbnail);

document.addEventListener("fullscreenchange", updateArticleVideoFullscreenControlFromDocument);
document.addEventListener("webkitfullscreenchange", updateArticleVideoFullscreenControlFromDocument);

async function enterArticleVideoFullscreen(overlay) {
    const isMobile = window.matchMedia("(max-width: 999px)").matches;
    const isPortrait = window.innerHeight > window.innerWidth;
    const iframe = articleVideoPlayer?.getIframe?.();
    const targets = isMobileViewport && iframe
        ? [iframe, document.documentElement, document.body, overlay].filter(Boolean)
        : [overlay];
    let nativeFullscreenEntered = false;

    for (const target of targets) {
        const fullscreenMethods = [
            target.requestFullscreen,
            target.webkitRequestFullscreen,
            target.webkitEnterFullscreen
        ].filter((method) => typeof method === "function");

        for (const method of fullscreenMethods) {
            try {
                await method.call(target);
                nativeFullscreenEntered = true;
                break;
            } catch (error) {
                console.warn("Could not use native fullscreen method.", error);
            }
        }
        if (nativeFullscreenEntered) break;
    }

    if (!nativeFullscreenEntered) {
        if (isMobile && isPortrait) {
            applyMobileLandscapeFallback(overlay);
            updateArticleVideoFullscreenControl(true);
            return;
        }
        throw new Error("Native fullscreen is unavailable.");
    }

    if (nativeFullscreenEntered && isMobileViewport
        && !isIOSSafari
        && window.screen?.orientation
        && typeof window.screen.orientation.lock === "function") {
        try {
            await window.screen.orientation.lock("landscape");
        } catch (error) {
            console.warn("Could not lock video orientation to landscape.", error);
        }
    }
}

function applyMobileLandscapeFallback(overlay) {
    overlay.classList.add("mobile-landscape-fallback");
    const content = overlay.querySelector(".video-overlay-content");
    if (!content) return;

    content.style.setProperty("position", "fixed", "important");
    content.style.setProperty("inset", "50% auto auto 50%", "important");
    content.style.setProperty("width", "100svh", "important");
    content.style.setProperty("height", "100svw", "important");
    content.style.setProperty("transform", "translate(-50%, -50%) rotate(90deg)", "important");
}

function isArticleVideoFullscreen(overlay) {
    const iframe = articleVideoPlayer?.getIframe?.();
    return document.fullscreenElement === overlay
        || document.fullscreenElement === iframe
        || document.fullscreenElement === document.documentElement
        || document.fullscreenElement === document.body
        || document.webkitFullscreenElement === overlay
        || document.webkitFullscreenElement === iframe
        || document.webkitFullscreenElement === document.documentElement
        || document.webkitFullscreenElement === document.body
        || overlay?.classList.contains("mobile-landscape-fallback");
}

function updateArticleVideoFullscreenControlFromDocument() {
    const overlay = document.querySelector(".video-overlay");
    if (!overlay) return;

    updateArticleVideoFullscreenControl(isArticleVideoFullscreen(overlay));
}

window.addEventListener("orientationchange", () => {
    window.setTimeout(handleArticleVideoOrientation, 200);
});

window.addEventListener("resize", () => {
    window.clearTimeout(articleVideoOrientationTimer);
    articleVideoOrientationTimer = window.setTimeout(handleArticleVideoOrientation, 200);
});

async function handleArticleVideoOrientation() {
    if (isIOSSafari || isMobileViewport) return;
    if (!window.matchMedia("(max-width: 999px)").matches) return;

    const overlay = document.querySelector(".video-overlay");
    if (!overlay?.classList.contains("is-visible")) return;

    const isLandscape = window.innerWidth > window.innerHeight;
    const isFullscreen = isArticleVideoFullscreen(overlay);
    if (isLandscape && !isFullscreen) {
        try {
            await enterArticleVideoFullscreen(overlay);
        } catch (error) {
            console.error("Could not enter fullscreen mode for the video.", error);
        }
    } else if (!isLandscape && isFullscreen) {
        try {
            await exitArticleVideoFullscreen();
        } catch (error) {
            console.error("Could not exit fullscreen mode for the video.", error);
        }
    }
}

async function exitArticleVideoFullscreen() {
    if (window.screen?.orientation
        && typeof window.screen.orientation.unlock === "function") {
        window.screen.orientation.unlock();
    }
    if (document.fullscreenElement && typeof document.exitFullscreen === "function") {
        await document.exitFullscreen();
    } else if (document.webkitFullscreenElement
        && typeof document.webkitExitFullscreen === "function") {
        document.webkitExitFullscreen();
    }
    const overlay = document.querySelector(".video-overlay");
    if (overlay) {
        overlay.classList.remove("mobile-landscape-fallback");
        const content = overlay.querySelector(".video-overlay-content");
        ["position", "inset", "width", "height", "transform"].forEach((property) => {
            content?.style.removeProperty(property);
        });
    }
    updateArticleVideoFullscreenControl(false);
}

function updateArticleVideoFullscreenControl(isFullscreen) {
    const fullscreenButton = document.querySelector("[data-video-fullscreen]");
    if (!fullscreenButton) return;

    fullscreenButton.setAttribute("aria-pressed", String(isFullscreen));
    fullscreenButton.setAttribute("aria-label", isFullscreen
        ? "Exit fullscreen"
        : "Enter fullscreen");
}

document.addEventListener("input", (event) => {
    const volumeSlider = event.target.closest(".video-volume");
    if (volumeSlider && articleVideoPlayer) {
        const volume = Number(volumeSlider.value);
        articleVideoPlayer.setVolume(volume);
        if (volume > 0) {
            volumeSlider.dataset.previousVolume = String(volume);
            articleVideoPlayer.unMute();
        } else {
            articleVideoPlayer.mute();
        }
        updateArticleVideoControls(articleVideoPlayer);
        const muteButton = document.querySelector("[data-video-mute]");
        if (muteButton) {
            muteButton.setAttribute("aria-pressed", String(volume === 0));
            muteButton.setAttribute("aria-label", volume === 0
                ? "Unmute video"
                : "Mute video");
        }
        volumeSlider.value = String(volume);
        volumeSlider.style.setProperty("--volume-progress", `${volume}%`);
        volumeSlider.setAttribute("aria-valuetext", `${volume}%`);
        return;
    }

    const timeline = event.target.closest(".video-timeline");
    if (!timeline || !articleVideoPlayer) return;

    const duration = articleVideoPlayer.getDuration();
    if (!duration) return;
    const seekTime = Number(timeline.value) / 100 * duration;
    articleVideoPlayer.seekTo(seekTime, true);
    updateArticleVideoTimeline(articleVideoPlayer, seekTime);
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeArticleVideo();
    }
});

function closeArticleVideo() {
    const overlay = document.querySelector(".video-overlay.is-visible");
    if (!overlay) return;

    const wasFullscreen = isArticleVideoFullscreen(overlay);
    overlay.classList.remove("is-visible");
    overlay.setAttribute("aria-hidden", "true");
    articleVideoRequest += 1;
    if (articleVideoPlayer) {
        articleVideoPlayer.destroy();
        articleVideoPlayer = null;
    }
    window.clearInterval(articleVideoTimer);
    articleVideoTimer = null;
    window.clearTimeout(articleVideoControlsTimer);
    articleVideoControlsTimer = null;
    window.clearTimeout(articleVideoOrientationTimer);
    articleVideoOrientationTimer = null;
    overlay.classList.remove("controls-hidden", "mobile-landscape-fallback");
    const content = overlay.querySelector(".video-overlay-content");
    ["position", "inset", "width", "height", "transform"].forEach((property) => {
        content?.style.removeProperty(property);
    });
    articleCaptionsEnabled = false;
    articleCaptionsModuleReady = false;
    document.body.classList.remove("video-overlay-open");
    const playButton = document.querySelector("[data-video-play]");
    if (playButton) playButton.focus();
    if (wasFullscreen) {
        exitArticleVideoFullscreen().catch((error) => {
            console.error("Could not exit fullscreen mode for the video.", error);
        });
    }
}

let articleVideoPlayer = null;
let articleVideoRequest = 0;
let youtubeApiPromise = null;
let articleVideoTimer = null;
let articleVideoControlsTimer = null;
let articleVideoOrientationTimer = null;
let articleCaptionsEnabled = false;
let articleCaptionsModuleReady = false;

function loadYouTubeApi() {
    if (window.YT && typeof window.YT.Player === "function") {
        return Promise.resolve(window.YT);
    }
    if (youtubeApiPromise) return youtubeApiPromise;

    youtubeApiPromise = new Promise((resolve, reject) => {
        const previousReadyHandler = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            if (typeof previousReadyHandler === "function") previousReadyHandler();
            resolve(window.YT);
        };

        const apiScript = document.createElement("script");
        apiScript.src = "https://www.youtube.com/iframe_api";
        apiScript.addEventListener("error", () => {
            reject(new Error("Could not load the YouTube IFrame API."));
        });
        document.head.append(apiScript);
    });

    return youtubeApiPromise;
}

function initializeArticleVideo(videoId) {
    const request = ++articleVideoRequest;
    const embedHost = document.querySelector(".video-embed");
    if (!embedHost) {
        console.error("Could not initialize article video: player container is missing.");
        return;
    }

    embedHost.replaceChildren();
    const embed = document.createElement("div");
    embedHost.append(embed);

    loadYouTubeApi().then((youtube) => {
        if (request !== articleVideoRequest) return;
        articleVideoPlayer = new youtube.Player(embed, {
            videoId,
            playerVars: {
                autoplay: 1,
                cc_lang_pref: "it",
                controls: isMobileViewport ? 1 : 0,
                disablekb: isMobileViewport ? 0 : 1,
                fs: isMobileViewport ? 1 : 0,
                playsinline: isMobileViewport ? 0 : 1,
                rel: 0
            },
            events: {
                onReady: (event) => {
                    const iframe = event.target.getIframe();
                    iframe.setAttribute("allow", "fullscreen; accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
                    iframe.setAttribute("allowfullscreen", "");
                    iframe.setAttribute("webkitallowfullscreen", "");
                    iframe.setAttribute("mozallowfullscreen", "");
                    iframe.allowFullscreen = true;
                    iframe.addEventListener("fullscreenchange", updateArticleVideoFullscreenControlFromDocument);
                    iframe.addEventListener("webkitfullscreenchange", updateArticleVideoFullscreenControlFromDocument);
                    iframe.addEventListener("webkitbeginfullscreen", updateArticleVideoFullscreenControlFromDocument);
                    iframe.addEventListener("webkitendfullscreen", updateArticleVideoFullscreenControlFromDocument);
                    event.target.playVideo();
                    if (typeof event.target.loadModule === "function") {
                        event.target.loadModule("captions");
                    }
                    updateArticleVideoControls(event.target);
                    window.clearInterval(articleVideoTimer);
                    articleVideoTimer = window.setInterval(() => {
                        if (articleVideoPlayer) updateArticleVideoTimeline(articleVideoPlayer);
                    }, 250);
                },
                onStateChange: (event) => updateArticleVideoControls(event.target),
                onApiChange: (event) => {
                    try {
                        const captionOptions = event.target.getOptions("captions");
                        if (Array.isArray(captionOptions) && captionOptions.includes("track")) {
                            articleCaptionsModuleReady = true;
                            setArticleVideoCaptions(articleCaptionsEnabled);
                        }
                    } catch (error) {
                        console.error("Could not load video subtitles.", error);
                    }
                },
                onError: (event) => {
                    console.error(`Could not play article video (YouTube error ${event.data}).`);
                }
            }
        });
    }).catch((error) => {
        console.error(error.message);
    });
}

function updateArticleVideoControls(player) {
    const playbackButton = document.querySelector("[data-video-playback]");
    const muteButton = document.querySelector("[data-video-mute]");
    if (!playbackButton || !muteButton) return;

    const isPlaying = player.getPlayerState() === window.YT.PlayerState.PLAYING;
    playbackButton.setAttribute("aria-label", isPlaying ? "Pause video" : "Play video");
    playbackButton.setAttribute("aria-pressed", String(isPlaying));

    const isMuted = player.isMuted() || player.getVolume() === 0;
    muteButton.setAttribute("aria-label", isMuted ? "Unmute video" : "Mute video");
    muteButton.setAttribute("aria-pressed", String(isMuted));

    updateArticleVideoVolume(player);
    updateArticleVideoCaptionControl();
}

function updateArticleVideoVolume(player) {
    const volumeSlider = document.querySelector(".video-volume");
    const muteButton = document.querySelector("[data-video-mute]");
    if (!volumeSlider || !muteButton) return;

    const volume = player.isMuted() ? 0 : player.getVolume();
    if (volume > 0) volumeSlider.dataset.previousVolume = String(volume);
    const isMuted = volume === 0;
    volumeSlider.value = String(volume);
    volumeSlider.style.setProperty("--volume-progress", `${volume}%`);
    volumeSlider.setAttribute("aria-valuetext", `${volume}%`);
    muteButton.setAttribute("aria-pressed", String(isMuted));
    muteButton.setAttribute("aria-label", isMuted ? "Unmute video" : "Mute video");
}

function updateArticleVideoCaptionControl() {
    const captionsButton = document.querySelector("[data-video-captions]");
    if (!captionsButton) return;

    captionsButton.setAttribute("aria-pressed", String(articleCaptionsEnabled));
    captionsButton.setAttribute("aria-label", articleCaptionsEnabled
        ? "Turn subtitles off"
        : "Turn subtitles on");
}

function setArticleVideoCaptions(enableCaptions) {
    articleCaptionsEnabled = enableCaptions;
    updateArticleVideoCaptionControl();
    if (!articleVideoPlayer) return;

    try {
        articleVideoPlayer.setOption("captions", "track", enableCaptions
            ? { languageCode: "it" }
            : {});
    } catch (error) {
        console.error("Could not change video subtitles.", error);
    }
}

function toggleArticleVideoPlayback() {
    if (!articleVideoPlayer) return;

    const state = articleVideoPlayer.getPlayerState();
    const isPlaying = state === window.YT.PlayerState.PLAYING || state === window.YT.PlayerState.BUFFERING;
    const playbackButton = document.querySelector("[data-video-playback]");
    if (playbackButton) {
        playbackButton.setAttribute("aria-pressed", String(!isPlaying));
        playbackButton.setAttribute("aria-label", isPlaying ? "Play video" : "Pause video");
    }
    if (isPlaying) {
        articleVideoPlayer.pauseVideo();
    } else {
        articleVideoPlayer.playVideo();
    }
}

function resetArticleVideoControlsTimer() {
    const overlay = document.querySelector(".video-overlay.is-visible");
    if (!overlay) return;

    overlay.classList.remove("controls-hidden");
    window.clearTimeout(articleVideoControlsTimer);
    articleVideoControlsTimer = window.setTimeout(() => {
        overlay.classList.add("controls-hidden");
    }, 5000);
}

document.addEventListener("mousemove", resetArticleVideoControlsTimer);
document.addEventListener("keydown", resetArticleVideoControlsTimer);
document.addEventListener("touchstart", resetArticleVideoControlsTimer, { passive: true });
document.addEventListener("touchmove", resetArticleVideoControlsTimer, { passive: true });

function updateArticleVideoTimeline(player, forcedTime) {
    const timeline = document.querySelector(".video-timeline");
    const timeLabel = document.querySelector("[data-video-time]");
    if (!timeline || !timeLabel) return;

    const duration = player.getDuration();
    const currentTime = forcedTime ?? player.getCurrentTime();
    const progress = duration ? Math.min(100, currentTime / duration * 100) : 0;
    timeline.value = String(progress);
    timeline.style.setProperty("--timeline-progress", `${progress}%`);
    timeline.setAttribute("aria-valuetext", `${formatVideoTime(currentTime)} of ${formatVideoTime(duration)}`);
    timeLabel.textContent = `${formatVideoTime(currentTime)} / ${formatVideoTime(duration)}`;
}

function formatVideoTime(seconds) {
    const safeSeconds = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;
    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}
