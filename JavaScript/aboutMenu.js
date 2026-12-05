"use strict";
var AboutMenu;
(function (AboutMenu) {
    const aboutDialogue = document.getElementById("aboutDialogue");
    const aboutTitle = document.getElementById('howToPlayTitle');
    const japaneseSongNamesCheckbox = document.getElementById("showJapaneseTitles");
    const showRubyCheckbox = document.getElementById("showRubyText");
    const lastUpdatedLabel = document.getElementById("lastUpdated");
    function Open() {
        lastUpdatedLabel.innerText = "Song List Last Updated: " + SONGS_LAST_UPDATED;
        japaneseSongNamesCheckbox.checked = Prefs.japaneseSongNames;
        showRubyCheckbox.checked = Prefs.showRuby;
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
    function UpdateJapaneseTitlesVisibility() {
        document.documentElement.style.setProperty("--japaneseSongNameDisplay", Prefs.japaneseSongNames ? "inline" : "none");
        document.documentElement.style.setProperty("--rubyDisplay", Prefs.showRuby ? "ruby-text" : "none");
    }
    document.addEventListener("DOMContentLoaded", UpdateJapaneseTitlesVisibility);
})(AboutMenu || (AboutMenu = {}));
