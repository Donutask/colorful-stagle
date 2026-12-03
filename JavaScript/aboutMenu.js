"use strict";
var AboutMenu;
(function (AboutMenu) {
    const aboutDialogue = document.getElementById("aboutDialogue");
    const aboutTitle = document.getElementById('howToPlayTitle');
    const japaneseSongNamesCheckbox = document.getElementById("showJapaneseTitles");
    const japaneseInterfaceCheckbox = document.getElementById("japaneseInterface");
    const showRubyCheckbox = document.getElementById("showRubyText");
    const lastUpdatedLabel = document.getElementById("lastUpdated");
    function Open() {
        lastUpdatedLabel.innerText = "Song List Last Updated: " + SONGS_LAST_UPDATED;
        japaneseSongNamesCheckbox.checked = Prefs.japaneseSongNames;
        showRubyCheckbox.checked = Prefs.showRuby;
        japaneseInterfaceCheckbox.checked = Prefs.japaneseInterface;
        aboutDialogue.showModal();
        aboutTitle.scrollIntoView();
    }
    AboutMenu.Open = Open;
    function Close() {
        aboutDialogue.close();
        SaveLoad.SavePrefs();
    }
    AboutMenu.Close = Close;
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
    });
    function UpdateJapaneseTitlesVisibility() {
        document.documentElement.style.setProperty("--englishInterfaceDisplay", Prefs.japaneseInterface ? "none" : "inline");
        document.documentElement.style.setProperty("--japaneseInterfaceDisplay", Prefs.japaneseInterface ? "inline" : "none");
        document.documentElement.style.setProperty("--japaneseSongNameDisplay", Prefs.japaneseSongNames ? "inline" : "none");
        document.documentElement.style.setProperty("--rubyDisplay", Prefs.showRuby ? "ruby-text" : "none");
        document.title = Prefs.japaneseInterface ? "カラフルステージル！" : "Colorful Stagle";
    }
    function MakeMultilingualText(enText, jaText) {
        return `<span lang='en' class='englishText'>${enText}</span><span lang='ja' class='japaneseText'>${jaText}</span>`;
    }
    AboutMenu.MakeMultilingualText = MakeMultilingualText;
    document.addEventListener("DOMContentLoaded", UpdateJapaneseTitlesVisibility);
})(AboutMenu || (AboutMenu = {}));
