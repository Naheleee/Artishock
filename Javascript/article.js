const studentList = document.querySelector(".nomistudenti");

if (studentList) {
    const siteRoot = new URL("../../", document.baseURI);

    fetch(new URL("JSON/chapters.json", siteRoot))
        .then((response) => {
            if (!response.ok) {
                throw new Error(`Could not load chapters: ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            if (!Array.isArray(data.chapters)) {
                throw new Error("Article data must contain a chapters array.");
            }

            const chapter = data.chapters.find((entry) => (
                typeof entry.url === "string"
                && new URL(entry.url, siteRoot).pathname === window.location.pathname
            ));

            if (!chapter) {
                throw new Error("Could not find the current article in chapter data.");
            }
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
        })
        .catch((error) => {
            console.error("Failed to load article student names.", error);
            const message = document.createElement("p");
            message.className = "singolonome";
            message.textContent = "Student names could not be loaded.";
            studentList.replaceChildren(message);
        });
}
