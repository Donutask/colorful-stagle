// DEBUGGING
const testingMode = true;

namespace Game {
    // HTML ELEMENTS
    const guessList = document.getElementById("guesses") as HTMLElement;
    const guessTemplate = document.getElementById("guessTemplate") as HTMLTemplateElement;
    export const guessButton = document.getElementById("guessButton") as HTMLButtonElement;

    export const hintRow = document.getElementById("hintRow") as HTMLElement;
    const unitHint = document.getElementById("unitHint") as HTMLElement;
    const unitHintLocked = document.getElementById("unitHintLocked") as HTMLElement;
    const artworkViewerLocked = document.getElementById("artworkHintLocked") as HTMLElement;
    const artworkViewerButton = document.getElementById("viewArtworkButton") as HTMLButtonElement;
    const artworkDialogue = document.getElementById("jacketViewer") as HTMLDialogElement;
    const artworkDialogueImg = document.getElementById("jacketViewerImg") as HTMLImageElement;

    export const aboutDialogue = document.getElementById("aboutDialogue") as HTMLDialogElement;
    const japaneseTitlesCheckbox = document.getElementById("showJapaneseTitles") as HTMLInputElement;
    const showRubyCheckbox = document.getElementById("showRubyText") as HTMLInputElement;

    // CONSTANTS
    export const musicBaseURL = "https://pjsk.cleista.cc/api/asset/en/music/short/";
    export const jacketBaseURL = "https://assets.cleista.cc/en/music/jacket/"
    const startPlaybackSeconds = 1;
    export const maxGuesses = 6;

    const dailyCompletionKey = "dailyCompletionDate";
    const dailyGuessesKey = "dailyGuessCount";
    export const unitFilterKey = "unitFilters";
    const showJapaneseKey = "japaneseTitles";

    // GAME PARAMETERS
    let chosenSong: Song;
    export let guessCount: number = 0;
    export let unlimitedMode = false;
    let hasDoneDaily = false;
    export let showJapaneseTitles: boolean = false;
    export let showRubyText: boolean = false;
    let guessElements: HTMLElement[];


    function UtcDate(): Date {
        const now = new Date();
        const utc = new Date(now.getTime() + now.getTimezoneOffset() * 60000);

        return utc;
    }

    // Day since release of game
    export function GetDay() {
        const epochOffset = 20772;
        let daysSinceEpoch = Math.floor(Date.now() / 8.64e7);
        return daysSinceEpoch - epochOffset;
    }

    function GetDailySong(day: number): Song {
        let songId = randomSongIds[day % randomSongIds.length];
        return songs.filter(({ id }) => id == songId)[0];
    }

    function GetRandomSong(): Song {
        let songsToSelectFrom;
        if (SongFilter.HasFilter()) {
            songsToSelectFrom = SongFilter.GetFilteredSongs();
        } else {
            songsToSelectFrom = songs;
        }
        return songsToSelectFrom[Math.floor(Math.random() * songsToSelectFrom.length)];
    }

    export function Guess() {
        guessCount++;

        let guessElement = guessElements[guessCount - 1];
        guessElement.classList.add("guessMade");

        let guessText;
        if (ChoicesManager.songChoicesElement.value == "") {
            guessText = "Skipped"
        } else {
            let songId = parseInt(ChoicesManager.songChoicesElement.value);

            if (songId == chosenSong.id) {
                ResultsScreen.MakeResultsScreen(false, chosenSong);
                return;
            } else {
                guessText = ChoicesManager.songChoicesElement.options[ChoicesManager.songChoicesElement.selectedIndex].innerText;
                ChoicesManager.choices.removeChoice(songId);
            }
        }
        (guessElement.querySelector(".guessSong") as HTMLElement).innerHTML = guessText;

        GrantHints();
        DeselectSong();
    }

    function DeselectSong() {
        if (ChoicesManager.choices != null) {
            ChoicesManager.songChoicesElement.value = ""
            ChoicesManager.choices.removeActiveItems();
        }
        guessButton.innerText = "Skip";
    }

    function GrantHints() {
        if (guessCount == 1) {
            AudioPlayer.IncreaseAllowedPlayback(2);
        }
        else if (guessCount == 2) {
            AudioPlayer.IncreaseAllowedPlayback(4);
        }
        else if (guessCount == 3) {
            AudioPlayer.IncreaseAllowedPlayback(8);
        }
        else if (guessCount == 4) {
            // unit
            ChoicesManager.FilterChoicesToUnits([chosenSong.unit]);
            unitHint.innerHTML = chosenSong.GetUnitIconHTML() + chosenSong.GetUnitDisplayName();
            unitHintLocked.classList.add("hidden");
        } else if (guessCount == 5) {
            // jacket
            artworkViewerLocked.classList.add("hidden");
            artworkViewerButton.classList.remove("hidden");
            artworkDialogueImg.src = chosenSong.GetJacketURL();
        } else if (guessCount >= maxGuesses) {
            Fail();
        }
    }

    function Fail() {
        ResultsScreen.MakeResultsScreen(true, chosenSong);
    }

    export function SaveDailyResult() {
        if (!hasDoneDaily) {
            localStorage.setItem(dailyCompletionKey, UtcDate().toISOString())
            localStorage.setItem(dailyGuessesKey, guessCount.toString())

            hasDoneDaily = true;
        }
    }

    function MakeGuessList() {
        guessList.innerHTML = "";

        const hints = [
            "+2s",
            "+4s",
            "+8s",
            "Unit",
            "Artwork",
            "Last Guess"
        ]

        guessElements = [];
        for (let i = 0; i < maxGuesses; i++) {
            let clone = guessTemplate.content.cloneNode(true) as DocumentFragment;
            (clone.querySelector(".guessHint") as HTMLElement).innerText = hints[i];
            guessElements.push(clone.querySelector("li") as HTMLElement);

            guessList.appendChild(clone);
        }
    }

    function ResetGuessList() {
        if (guessElements == null) { MakeGuessList(); }

        guessElements.forEach(guess => {
            guess.classList.remove("guessMade");
            (guess.querySelector(".guessSong") as HTMLElement).innerText = "";
        });
    }

    export function ViewArtwork() {
        artworkDialogue.showModal();
        if (artworkDialogueImg.src != "") {
            artworkDialogueImg.src = chosenSong.GetJacketURL();
        }
    }

    export function HideArtwork() {
        artworkDialogue.close();
    }

    // Artwork image for current song
    export function NewGame() {
        if (testingMode || (hasDoneDaily && !unlimitedMode)) {
            unlimitedMode = true;
        }

        AudioPlayer.ShowLoading();
        ResultsScreen.HideResultsScreen();

        guessButton.disabled = true;
        artworkDialogueImg.src = "";

        hintRow.classList.remove("hidden");
        unitHint.textContent = "";
        unitHintLocked.classList.remove("hidden");
        artworkViewerLocked.classList.remove("hidden");
        artworkViewerButton.classList.add("hidden");

        AudioPlayer.SetAllowedPlayback(startPlaybackSeconds);

        guessCount = 0;
        ResetGuessList();

        DeselectSong();
        if (SongFilter.HasFilter()) {
            ChoicesManager.FilterChoicesToUnits(SongFilter.unitFilters);
        } else {
            ChoicesManager.ResetChoices();
        }

        if (testingMode) {
            // Song called Hello, World
            chosenSong = songs.filter(({ id }) => id == 184)[0];
        } else {
            if (unlimitedMode) {
                chosenSong = GetRandomSong();
            } else {
                chosenSong = GetDailySong(GetDay());
            }
        }

        if (testingMode) {
            AudioPlayer.SetAudioURL("Audio/hello_world.mp3");
        } else {
            AudioPlayer.SetAudioURL(chosenSong.GetAudioURL());
        }
    }

    function CheckLastDoneDate() {
        let lastDoneValue = localStorage.getItem(dailyCompletionKey);

        if (lastDoneValue) {
            // The last done value should be ms since epoch, so this will create a UTC date.
            const lastDoneDate = new Date(lastDoneValue);
            const now = UtcDate();

            if (lastDoneDate.getFullYear() == now.getFullYear()
                && lastDoneDate.getMonth() == now.getMonth()
                && lastDoneDate.getDate() == now.getDate()) {

                hasDoneDaily = true;
            }
        }
    }

    function UpdateJapaneseTitlesVisibility() {
        document.documentElement.style.setProperty("--japaneseTitleDisplay", showJapaneseTitles ? "inline" : "none");
        document.documentElement.style.setProperty("--rubyDisplay", showRubyText ? "ruby-text" : "none");
    }

    function SaveJapaneseSettings() {
        let value;
        if (showJapaneseTitles) {
            if (showRubyText) {
                value = "ruby";
            } else {
                value = "true";
            }
        } else {
            value = 'false';
        }
        localStorage.setItem(showJapaneseKey, value);

    }

    // When page loads, get a song
    window.addEventListener("load", () => {
        // some elements hidden from DOM when page is loading
        artworkViewerButton.hidden = false;

        // load unit filters
        let unitFilterJson = localStorage.getItem(unitFilterKey) ?? "[]";
        SongFilter.unitFilters = JSON.parse(unitFilterJson);

        NewGame();

        CheckLastDoneDate();
        if (hasDoneDaily && !testingMode) {
            guessCount = parseInt(localStorage.getItem(dailyGuessesKey) ?? "0");
            ResultsScreen.MakeResultsScreen(false, chosenSong);
        }

        const japaneseSettingValue = localStorage.getItem(showJapaneseKey) ?? "false";
        showJapaneseTitles = japaneseSettingValue == "true" || japaneseSettingValue == "ruby";
        showRubyText = japaneseSettingValue == "ruby";
        japaneseTitlesCheckbox.checked = showJapaneseTitles;
        japaneseTitlesCheckbox.addEventListener("change", () => {
            showJapaneseTitles = japaneseTitlesCheckbox.checked;
            SaveJapaneseSettings();
            UpdateJapaneseTitlesVisibility();
        });
        showRubyCheckbox.checked = showRubyText;
        showRubyCheckbox.addEventListener("change", () => {
            showRubyText = showRubyCheckbox.checked;
            SaveJapaneseSettings();
            UpdateJapaneseTitlesVisibility();
        });
        UpdateJapaneseTitlesVisibility();

        ChoicesManager.MakeChoices();
    });

    //About screen text
    (document.getElementById("lastUpdated") as HTMLElement).innerText = "Song List Last Updated: " + SONGS_LAST_UPDATED;
}