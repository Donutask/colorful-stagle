// DEBUGGING
const testingMode = false;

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

    // GAME PARAMETERS
    let chosenSong: Song;
    export let unlimitedMode = false;
    let hasDoneDaily = false;

    let guesses: number[] = [];
    let guessElements: HTMLElement[];
    export const guessCount = (): number => {
        if (guesses == null) {
            return 0;
        } else {
            return guesses.length;
        }
    };
    export let hasFailed: boolean = false;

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

    export function UpdateGuessList() {
        if (guessElements == null) { MakeGuessList(); }

        for (let i = 0; i < guesses.length; i++) {
            const songId = guesses[i];

            let guessElement = guessElements[i];
            guessElement.classList.add("guessMade");
            let guessText;
            if (songId == 0) {
                guessText = "Skipped";
            }
            else {
                guessText = ChoicesManager.GetSongLabelFromId(songId);
            }

            (guessElement.querySelector(".guessSong") as HTMLElement).innerHTML = guessText;
        }
    }

    export function Guess() {
        let guessElement = guessElements[guessCount()];
        guessElement.classList.add("guessMade");

        let songId;
        if (ChoicesManager.songChoicesElement.value == "") {
            songId = 0;
        } else {
            songId = parseInt(ChoicesManager.songChoicesElement.value);
        }
        guesses.push(songId);

        UpdateGuessList();
        SaveLoad.SaveCurrentRound(new RoundData(guesses, chosenSong.id, hasFailed, unlimitedMode));
        DeselectSong();

        if (songId == chosenSong.id) {
            hasFailed = false;
            ResultsScreen.MakeResultsScreen(chosenSong);
        } else {
            GrantHints();
        }
    }

    function DeselectSong() {
        if (ChoicesManager.choices != null) {
            ChoicesManager.songChoicesElement.value = ""
            ChoicesManager.choices.removeActiveItems();
        }
        guessButton.innerText = "Skip";
    }

    function GrantHints() {
        hintRow.classList.remove("hidden");

        if (guessCount() == 1) {
            AudioPlayer.SetAllowedPlayback(3);
        }
        else if (guessCount() == 2) {
            AudioPlayer.SetAllowedPlayback(7);
        }
        else if (guessCount() >= 3) {
            AudioPlayer.SetAllowedPlayback(15);
        }
        if (guessCount() >= 4) {
            // unit
            ChoicesManager.FilterChoicesToUnits([chosenSong.unit]);
            unitHint.innerHTML = chosenSong.GetUnitIconHTML() + chosenSong.GetUnitDisplayName();
            unitHintLocked.classList.add("hidden");
        } else {
            unitHint.textContent = "";
            unitHintLocked.classList.remove("hidden");
        }
        if (guessCount() >= 5) {
            // jacket
            artworkViewerLocked.classList.add("hidden");
            artworkViewerButton.classList.remove("hidden");
            artworkDialogueImg.src = chosenSong.GetJacketURL();
        } else {
            artworkViewerLocked.classList.remove("hidden");
            artworkViewerButton.classList.add("hidden");
        }

        if (guessCount() >= maxGuesses) {
            Fail();
        }
    }

    function Fail() {
        Game.hasFailed = true;
        ResultsScreen.MakeResultsScreen(chosenSong);
    }

    export function OnGameOver() {
        if (!hasDoneDaily) {
            hasDoneDaily = true;
        }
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

    // Creates a new game with new state
    export function NewGame() {
        ApplyRoundData(null);

        if (testingMode || (hasDoneDaily && !unlimitedMode)) {
            unlimitedMode = true;
        }

        hasFailed = false;
        ChooseSongForCurrentMode();
        ResetGuessList();
        if (SongFilter.HasFilter()) {
            ChoicesManager.FilterChoicesToUnits(Prefs.unitFilter);
        } else {
            ChoicesManager.ResetChoices();
        }
        AudioPlayer.SetAllowedPlayback(startPlaybackSeconds);

        UpdateState();
    }

    function UpdateState() {
        AudioPlayer.ShowLoading();
        ResultsScreen.HideResultsScreen();

        guessButton.disabled = true;
        artworkDialogueImg.src = "";

        DeselectSong();
        UpdateGuessList();
        GrantHints();

        if (testingMode) {
            AudioPlayer.SetAudioURL("Audio/hello_world.mp3");
        } else {
            AudioPlayer.SetAudioURL(chosenSong.GetAudioURL());
        }
    }

    function ChooseSongForCurrentMode() {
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
    }

    showRubyCheckbox.addEventListener("change", () => {
        Prefs.showRuby = showRubyCheckbox.checked;
        UpdateJapaneseTitlesVisibility();
        SaveLoad.SavePrefs();
    });
    japaneseTitlesCheckbox.addEventListener("change", () => {
        Prefs.showJapanese = japaneseTitlesCheckbox.checked;
        UpdateJapaneseTitlesVisibility();
        SaveLoad.SavePrefs();
    });

    function UpdateJapaneseTitlesVisibility() {
        document.documentElement.style.setProperty("--japaneseTitleDisplay", Prefs.showJapanese ? "inline" : "none");
        document.documentElement.style.setProperty("--rubyDisplay", Prefs.showRuby ? "ruby-text" : "none");
    }

    function ApplyRoundData(savedRound: RoundData | null) {
        const dailySong = GetDailySong(GetDay());
        let reset: boolean;

        if (savedRound) {
            guesses = savedRound.guesses;
            hasFailed = savedRound.failed;
            unlimitedMode = savedRound.isUnlimited;
            const found = songs.find(({ id }) => { return id == savedRound.songID; });
            if (found == undefined) {
                reset = true;
            } else {
                chosenSong = found;

                if (!unlimitedMode && dailySong.id != chosenSong.id) {
                    //wrong day, reset
                    reset = true;
                } else {
                    reset = false;
                }
            }
        } else {
            reset = true;
        }

        if (reset) {
            guesses = [];
            hasFailed = false;
            unlimitedMode = false;
            chosenSong = dailySong;
        }
    }

    // When page loads, get a song
    window.addEventListener("DOMContentLoaded", () => {
        ApplyRoundData(SaveLoad.LoadSavedRound());
        UpdateState();

        japaneseTitlesCheckbox.checked = Prefs.showJapanese;
        showRubyCheckbox.checked = Prefs.showRuby;
        UpdateJapaneseTitlesVisibility();
    });

    //About screen text
    (document.getElementById("lastUpdated") as HTMLElement).innerText = "Song List Last Updated: " + SONGS_LAST_UPDATED;
}