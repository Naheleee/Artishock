(() => {
const intro = document.querySelector("#points-intro");
const game = document.querySelector("#points-intro-game");
const errorMessage = document.querySelector("#points-intro-error");
const continueButton = document.querySelector("#points-intro-continue");
const restartButton = document.querySelector("#points-intro-restart");
const animationVelocity = 1000;
const playedStorageKey = "artishock.points-of-light-intro-played";
let isRunning = false;

if (window.sessionStorage.getItem(playedStorageKey) === "true") {
    intro.classList.add("is-hidden");
}

const wait = (milliseconds) => new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
});

async function loadDrawing() {
    const response = await fetch("Punti_di_luce.svg");
    if (!response.ok) {
        throw new Error(`Could not load the drawing (${response.status}).`);
    }

    const source = await response.text();
    const svgDocument = new DOMParser().parseFromString(source, "image/svg+xml");
    const svg = svgDocument.documentElement;
    if (svgDocument.querySelector("parsererror") || svg.localName !== "svg") {
        throw new Error("The SVG drawing could not be read.");
    }

    return svg;
}

async function startDrawing(svg, orderedGroups, activeRestartButton) {
    if (isRunning) return;
    isRunning = true;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const replaying = intro.classList.contains("is-hidden");
    const connections = svg.querySelector(".points-intro-connections");
    activeRestartButton.hidden = true;
    window.sessionStorage.setItem(playedStorageKey, "true");
    intro.classList.remove("artwork-hidden", "is-hidden");
    connections.replaceChildren();
    svg.classList.remove("shapes-filled");
    if (replaying) {
        await wait(reducedMotion ? 0 : 1000);
    }

    const shuffledGroups = [...orderedGroups];
    for (let index = shuffledGroups.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffledGroups[index], shuffledGroups[randomIndex]] = [shuffledGroups[randomIndex], shuffledGroups[index]];
    }

    await Promise.all(shuffledGroups.map(async (points) => {
        const start = Math.floor(Math.random() * points.length);
        const direction = Math.random() < 0.5 ? 1 : -1;
        for (let index = 0; index < points.length; index++) {
            const current = (start + direction * index + points.length) % points.length;
            const next = (current + direction + points.length) % points.length;
            const firstDot = points[current].dot;
            const secondDot = points[next].dot;
            const line = document.createElementNS(svg.namespaceURI, "line");
            const x1 = Number(firstDot.getAttribute("cx"));
            const y1 = Number(firstDot.getAttribute("cy"));
            const x2 = Number(secondDot.getAttribute("cx"));
            const y2 = Number(secondDot.getAttribute("cy"));
            const length = Math.hypot(x2 - x1, y2 - y1);

            line.setAttribute("x1", x1);
            line.setAttribute("y1", y1);
            line.setAttribute("x2", x2);
            line.setAttribute("y2", y2);
            line.setAttribute("class", "connection");
            line.style.strokeDasharray = length;
            line.style.strokeDashoffset = length;
            line.style.setProperty("--draw-distance", length);
            line.style.setProperty("--draw-duration", `${length / animationVelocity * 1000}ms`);

            const finished = new Promise((resolve) => {
                line.addEventListener("animationend", resolve, { once: true });
            });
            connections.append(line);
            if (!reducedMotion) {
                await finished;
            }
        }
    }));

    await wait(1000);
    svg.classList.add("shapes-filled");
    await wait(reducedMotion ? 0 : 2000);
    await wait(1000);
    intro.classList.add("artwork-hidden");
    await wait(reducedMotion ? 0 : 1000);
    await wait(500);
    intro.classList.add("is-hidden");
    await wait(reducedMotion ? 0 : 1000);
    activeRestartButton.hidden = false;
    isRunning = false;
}

async function initializeIntro() {
    try {
        const svg = await loadDrawing();
        const circles = [...svg.querySelectorAll("circle")];
        const labels = [...svg.querySelectorAll("text")];
        const groups = new Map();

        for (const [index, label] of labels.entries()) {
            const match = label.textContent.trim().match(/^(\d+)([a-z])$/i);
            const dot = circles[index];
            if (!match || !dot) {
                continue;
            }

            const [, number, letter] = match;
            const key = letter.toUpperCase();
            if (!groups.has(key)) {
                groups.set(key, []);
            }
            groups.get(key).push({ number: Number(number), dot });
        }

        const orderedGroups = [...groups.entries()]
            .sort(([letterA], [letterB]) => letterA.localeCompare(letterB))
            .map(([, points]) => points.sort((a, b) => a.number - b.number));
        if (orderedGroups.length === 0) {
            throw new Error("The SVG drawing does not contain any labeled points.");
        }

        const connections = document.createElementNS(svg.namespaceURI, "g");
        connections.setAttribute("class", "points-intro-connections");
        connections.setAttribute("aria-hidden", "true");
        svg.insertBefore(connections, svg.firstChild);

        const shapes = document.createElementNS(svg.namespaceURI, "g");
        shapes.setAttribute("aria-hidden", "true");
        const shape = document.createElementNS(svg.namespaceURI, "path");
        shape.setAttribute("class", "shape");
        shape.setAttribute("fill-rule", "evenodd");
        shape.setAttribute("d", orderedGroups.map((points) => (
            `M${points.map(({ dot }) => `${dot.getAttribute("cx")},${dot.getAttribute("cy")}`).join(" L")}Z`
        )).join(""));
        shapes.append(shape);
        svg.insertBefore(shapes, connections);
        game.replaceChildren(svg);

        const playAnimation = () => {
            const activeMain = document.querySelector("main");
            if (!intro.isConnected && activeMain) {
                activeMain.prepend(intro);
            }

            const activeRestartButton = document.querySelector("#points-intro-restart") || restartButton;
            startDrawing(svg, orderedGroups, activeRestartButton).catch((error) => {
                isRunning = false;
                console.error("Failed to play the Points of Light intro.", error);
                errorMessage.textContent = "The animation could not finish. Continue to the article.";
                errorMessage.hidden = false;
                continueButton.hidden = false;
                intro.classList.remove("artwork-hidden", "is-hidden");
                intro.classList.add("is-ready");
            });
        };
        document.addEventListener("click", (event) => {
            if (event.target instanceof Element && event.target.closest("#points-intro-restart")) {
                playAnimation();
            }
        });
        window.pointsOfLightIntroReady = true;
        if (window.sessionStorage.getItem(playedStorageKey) === "true") {
            intro.classList.add("is-ready");
            intro.remove();
            return;
        }
        intro.classList.add("is-ready");
        await wait(2000);
        playAnimation();
    } catch (error) {
        console.error("Failed to load the Points of Light intro.", error);
        restartButton.hidden = true;
        errorMessage.textContent = "The animation could not be loaded. Continue to the article.";
        errorMessage.hidden = false;
        continueButton.hidden = false;
        intro.classList.remove("is-hidden");
        intro.classList.add("is-ready");
    }

    continueButton.addEventListener("click", () => intro.remove());
}

initializeIntro();
})();
