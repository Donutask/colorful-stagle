// Set with the ?test parameter
let testingMode = false;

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
            (clone.querySelector(".guessHint") as HTMLElement).innerHTML = hints[i];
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
                guessText = "<img class='unitIcon' src='Images/unit_icons/skip.svg'>Skipped";
            }
            else {
                guessText = ChoicesManager.GetSongLabelFromId(songId)
                    ?? `<img class='unitIcon' src='Images/unit_icons/unknown.svg'>Unknown (#${songId})`;
            }

            const labelElement = guessElement.querySelector(".guessSong") as HTMLElement;
            labelElement.innerHTML = guessText;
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
        DeselectSong();

        if (songId == chosenSong.id) {
            hasFailed = false;
            ResultsScreen.MakeResultsScreen(chosenSong);
        } else {
            GrantHints();
        }

        SaveLoad.SaveCurrentRound(new RoundData(guesses, chosenSong.id, hasFailed, unlimitedMode));
    }

    function DeselectSong() {
        if (ChoicesManager.choices != null) {
            ChoicesManager.songChoicesElement.value = ""
            ChoicesManager.choices.removeActiveItems();
        }
        guessButton.innerHTML = "Skip"
    }

    function GrantHints() {
        hintRow.classList.remove("hidden");

        if (guessCount() <= 0) {
            AudioPlayer.SetAllowedPlayback(startPlaybackSeconds);
        }
        else if (guessCount() == 1) {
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

    // Called when loading existing game or creating new game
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

        if (guesses.includes(chosenSong.id)) {
            ResultsScreen.MakeResultsScreen(chosenSong);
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


    function ApplyRoundData(savedRound: RoundData | null) {
        const dailySong = GetDailySong(GetDay());
        let reset: boolean;

        if (savedRound) {
            guesses = savedRound.guesses;
            if (guesses.length > maxGuesses) {
                guesses = guesses.slice(0, maxGuesses);
            }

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
        let params = new URLSearchParams(document.location.search);
        if (params.has("test")) {
            testingMode = true;
        } else {
            testingMode = false;
        }

        let querySongStr = params.get("song");
        if (querySongStr != null) {
            let querySongObj = songs.find(({ id }) => id == parseInt(querySongStr));
            if (querySongObj) {
                chosenSong = querySongObj;
            } else {
                console.warn("Song doesn't exist with id " + querySongStr);
            }
        }
        if (!chosenSong) {
            ApplyRoundData(SaveLoad.LoadSavedRound());
        }
        UpdateState();
    });
}