const siteImagePaths = [
    "Assets/Images/crocino.png",
    "Assets/Images/favicon.png",
    "Assets/Images/rel_symbol_1.png",
    "Assets/Images/rel_symbol_2.png",
    "Assets/Images/rel_symbol_3.png",
    "Assets/Images/stu_symbol_1.png",
    "Assets/Images/stu_symbol_2.png",
    "Assets/Images/stu_symbol_3.png",
    "Articoli/01_articolo/01a_img1.jpg",
    "Articoli/01_articolo/01b_img1.jpg",
    "Articoli/02_articolo/02a_img1.jpg",
    "Articoli/02_articolo/02b_img1.jpg",
    "Articoli/03_articolo/03a_img1.jpg",
    "Articoli/03_articolo/03b_img1.jpg",
    "Articoli/04_articolo/04a_img1.jpg",
    "Articoli/04_articolo/04b_img1.jpg",
    "Articoli/05_articolo/05a_img1.png",
    "Articoli/05_articolo/05b_img1.png",
    "Articoli/06_articolo/06a_img1.png",
    "Articoli/06_articolo/06b_img1.png",
    "Articoli/07_articolo/07a_img1.png",
    "Articoli/07_articolo/07b_img1.png",
    "Articoli/07_articolo/Punti_di_luce.svg",
    "Articoli/08_articolo/08a_img1.jpg",
    "Articoli/08_articolo/08b_img1.jpg",
    "Articoli/09_articolo/09a_img1.jpg",
    "Articoli/09_articolo/09b_img1.jpg",
    "Articoli/10_articolo/10a_img1.jpg",
    "Articoli/10_articolo/10b_img1.jpg",
    "Articoli/11_articolo/11a_img1.jpg",
    "Articoli/11_articolo/11b_img1.jpg",
    "Articoli/12_articolo/12a_img1.jpg",
    "Articoli/12_articolo/12b_img1.jpg",
    "Articoli/13_articolo/13a_img1.jpg",
    "Articoli/13_articolo/13b_img1.jpg",
    "Articoli/14_articolo/14a_img1.jpg",
    "Articoli/14_articolo/14b_img1.jpg",
    "Articoli/14_articolo/14a_img2.jpg",
    "Articoli/14_articolo/14b_img2.jpg",
    "Articoli/14_articolo/14a_img3.jpg",
    "Articoli/14_articolo/14b_img3.jpg",
    "Assets/Edizioni_passate/AC00.jpg",
    "Assets/Edizioni_passate/AC01.jpg",
    "Assets/Edizioni_passate/AC02.jpg",
    "Assets/Edizioni_passate/AC05.jpg",
    "Assets/Edizioni_passate/AC06.jpg",
    "Assets/Edizioni_passate/AC07.jpg",
    "Assets/Edizioni_passate/AC08.jpg",
    "Assets/Edizioni_passate/AC09.jpg",
    "Assets/Edizioni_passate/AC10.jpg",
    "Assets/Edizioni_passate/AC11.jpg",
    "Assets/Edizioni_passate/AC12.jpg",
    "Assets/Edizioni_passate/AC13.jpg",
    "Assets/Edizioni_passate/AC14.jpg",
    "Assets/Edizioni_passate/AC15.jpg",
    "Assets/Edizioni_passate/AC16.jpg",
    "Assets/Edizioni_passate/AC17.jpg",
    "Assets/Edizioni_passate/AC18.jpg",
    "Assets/Edizioni_passate/AC19.jpg",
    "Assets/Edizioni_passate/AC21.jpg",
    "Assets/Edizioni_passate/AC20.jpg",
    "Assets/Edizioni_passate/AS24.jpg",
    "Assets/Edizioni_passate/SE22.jpg",
    "Assets/Edizioni_passate/SE23.jpg"
];

const magazineFramePaths = Array.from(
    { length: 24 },
    (_, index) => `Assets/Frames_magazine/${String(index + 1).padStart(4, "0")}.png`
);

function preloadImages(siteRoot, imagePaths, fetchPriority, workerLimit) {
    const loadedImageUrls = new Set(
        Array.from(document.images)
            .filter((image) => image.complete && image.naturalWidth > 0)
            .map((image) => image.currentSrc)
    );
    const imageUrls = imagePaths
        .map((path) => new URL(path, siteRoot).href)
        .filter((url) => !loadedImageUrls.has(url));
    let nextImageIndex = 0;

    const loadNextImage = () => {
        const url = imageUrls[nextImageIndex];
        nextImageIndex += 1;
        if (!url) return Promise.resolve();

        return new Promise((resolve) => {
            const image = new Image();
            image.decoding = "async";
            image.fetchPriority = fetchPriority;
            image.onload = () => {
                if (typeof image.decode !== "function") {
                    resolve();
                    return;
                }

                image.decode().then(resolve).catch((error) => {
                    console.error("Failed to decode a preloaded image.", url, error);
                    resolve();
                });
            };
            image.onerror = () => {
                console.error("Failed to preload image.", url);
                resolve();
            };
            image.src = url;
        });
    };

    const workerCount = Math.min(workerLimit, imageUrls.length);
    return Promise.all(Array.from({ length: workerCount }, async () => {
        while (nextImageIndex < imageUrls.length) {
            await loadNextImage();
        }
    }));
}

function startPreloading(siteRoot) {
    preloadImages(siteRoot, magazineFramePaths, "high", 6).catch((error) => {
        console.error("Magazine frame preloading failed.", error);
    });

    const startBackgroundPreloading = () => {
        const start = () => {
            preloadImages(siteRoot, siteImagePaths, "low", 3).catch((error) => {
                console.error("Background image preloading failed.", error);
            });
        };

        if (typeof window.requestIdleCallback === "function") {
            window.requestIdleCallback(start, { timeout: 2000 });
        } else {
            window.setTimeout(start, 1000);
        }
    };

    if (document.readyState === "complete") {
        startBackgroundPreloading();
    } else {
        window.addEventListener("load", startBackgroundPreloading, { once: true });
    }
}

const preloaderScript = document.currentScript;
const siteRoot = new URL(preloaderScript.dataset.siteRoot);
startPreloading(siteRoot);
