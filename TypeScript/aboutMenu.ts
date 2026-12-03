namespace AboutMenu {
    const aboutDialogue = document.getElementById("aboutDialogue") as HTMLDialogElement;
    const aboutTitle = document.getElementById('howToPlayTitle') as HTMLElement;
    const japaneseTitlesCheckbox = document.getElementById("showJapaneseTitles") as HTMLInputElement;
    const showRubyCheckbox = document.getElementById("showRubyText") as HTMLInputElement;
    const lastUpdatedLabel = document.getElementById("lastUpdated") as HTMLElement;

    export function Open() {
        lastUpdatedLabel.innerText = "Song List Last Updated: " + SONGS_LAST_UPDATED;
        japaneseTitlesCheckbox.checked = Prefs.showJapanese;
        showRubyCheckbox.checked = Prefs.showRuby;

        aboutDialogue.showModal();
        aboutTitle.scrollIntoView();
    }

    export function Close() {
        aboutDialogue.close();
        SaveLoad.SavePrefs();
    }

    showRubyCheckbox.addEventListener("change", () => {
        Prefs.showRuby = showRubyCheckbox.checked;
        UpdateJapaneseTitlesVisibility();
    });
    japaneseTitlesCheckbox.addEventListener("change", () => {
        Prefs.showJapanese = japaneseTitlesCheckbox.checked;
        UpdateJapaneseTitlesVisibility();
    });


    function UpdateJapaneseTitlesVisibility() {
        document.documentElement.style.setProperty("--japaneseTitleDisplay", Prefs.showJapanese ? "inline" : "none");
        document.documentElement.style.setProperty("--rubyDisplay", Prefs.showRuby ? "ruby-text" : "none");
    }

    document.addEventListener("DOMContentLoaded", UpdateJapaneseTitlesVisibility);
}