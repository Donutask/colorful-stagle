namespace AboutMenu {
    const aboutDialogue = document.getElementById("aboutDialogue") as HTMLDialogElement;
    const aboutTitle = document.getElementById('howToPlayTitle') as HTMLElement;
    const japaneseSongNamesCheckbox = document.getElementById("showJapaneseTitles") as HTMLInputElement;
    const japaneseInterfaceCheckbox = document.getElementById("japaneseInterface") as HTMLInputElement;
    const showRubyCheckbox = document.getElementById("showRubyText") as HTMLInputElement;
    const lastUpdatedLabel = document.getElementById("lastUpdated") as HTMLElement;

    export function Open() {
        lastUpdatedLabel.innerText = "Song List Last Updated: " + SONGS_LAST_UPDATED;
        japaneseSongNamesCheckbox.checked = Prefs.japaneseSongNames;
        showRubyCheckbox.checked = Prefs.showRuby;
        japaneseInterfaceCheckbox.checked = Prefs.japaneseInterface;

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
    japaneseSongNamesCheckbox.addEventListener("change", () => {
        Prefs.japaneseSongNames = japaneseSongNamesCheckbox.checked;
        UpdateJapaneseTitlesVisibility();
    });
    japaneseInterfaceCheckbox.addEventListener("change", () => {
        Prefs.japaneseInterface = japaneseInterfaceCheckbox.checked;
        UpdateJapaneseTitlesVisibility();
    })

    function UpdateJapaneseTitlesVisibility() {
        document.documentElement.style.setProperty("--englishInterfaceDisplay", Prefs.japaneseInterface ? "none" : "inline");
        document.documentElement.style.setProperty("--japaneseInterfaceDisplay", Prefs.japaneseInterface ? "inline" : "none");

        document.documentElement.style.setProperty("--japaneseSongNameDisplay", Prefs.japaneseSongNames ? "inline" : "none");
        document.documentElement.style.setProperty("--rubyDisplay", Prefs.showRuby ? "ruby-text" : "none");

        document.title = Prefs.japaneseInterface ? "カラフルステージル！" : "Colorful Stagle"
    }

    export function MakeMultilingualText(enText: string, jaText: string): string {
        return `<span lang='en' class='englishText'>${enText}</span><span lang='ja' class='japaneseText'>${jaText}</span>`;
    }

    document.addEventListener("DOMContentLoaded", UpdateJapaneseTitlesVisibility);
}