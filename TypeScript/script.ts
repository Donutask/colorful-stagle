namespace Game {
    // HTML ELEMENTS
    const contentContainer = document.getElementById("content") as HTMLElement;
    const gameScreen = document.getElementById("gameContainer") as HTMLElement;
    const gameTitle = document.getElementById("title") as HTMLElement;
    const guessInterface = document.getElementById("guessingInterface") as HTMLElement;
    const loadingText = document.getElementById("loadingMusic") as HTMLElement;
    const guessList = document.getElementById("guesses") as HTMLElement;
    const guessTemplate = document.getElementById("guessTemplate") as HTMLTemplateElement;
    export const guessButton = document.getElementById("guessButton") as HTMLButtonElement;

    const unitHint = document.getElementById("unitHint") as HTMLElement;
    const unitHintLocked = document.getElementById("unitHintLocked") as HTMLElement;
    const artworkViewerLocked = document.getElementById("artworkHintLocked") as HTMLElement;
    const artworkViewerButton = document.getElementById("viewArtworkButton") as HTMLButtonElement;
    const artworkDialogue = document.getElementById("jacketViewer") as HTMLDialogElement;
    const artworkDialogueImg = document.getElementById("jacketViewerImg") as HTMLImageElement;

    const winScreen = document.getElementById("winContainer") as HTMLElement;
    const winHeading = document.getElementById("winText") as HTMLElement;
    const winImage = document.getElementById("winSongImg") as HTMLImageElement;
    const winTitle = document.getElementById("winSongTitle") as HTMLElement;

    const dailyContainer = document.getElementById("dailyContainer") as HTMLElement;
    const playAgainButton = document.getElementById("newGame") as HTMLButtonElement;
    const dailyDayLabel = document.getElementById("dayLabel") as HTMLElement;

    export const aboutDialogue = document.getElementById("aboutDialogue") as HTMLDialogElement;
    const japaneseTitlesCheckbox = document.getElementById("showJapaneseTitles") as HTMLInputElement;
    const unitFilterButton = document.getElementById("unitFilterButton") as HTMLButtonElement;

    // CONSTANTS
    export const musicBaseURL = "https://pjsk.cleista.cc/api/asset/en/music/short/";
    export const jacketBaseURL = "https://assets.cleista.cc/en/music/jacket/"
    const startPlaybackSeconds = 1;
    export const maxGuesses = 6;

    const dailyCompletionKey = "dailyCompletionDate";
    const dailyGuessesKey = "dailyGuessCount";
    export const unitFilterKey = "unitFilters";
    const showJapaneseKey = "japaneseTitles";

    // DEBUGGING
    const testingMode = true;

    // GAME PARAMETERS
    let chosenSong: Song;
    export let guessCount: number = 0;
    let unlimitedMode = false;
    let hasDoneDaily = false;
    export let showJapaneseTitles: boolean = false;
    let guessElements: HTMLElement[];


    function UtcDate(): Date {
        const now = new Date();
        const utc = new Date(now.getTime() + now.getTimezoneOffset() * 60000);

        return utc;
    }

    // Day since release of game
    function GetDay() {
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
        if (guessCount > maxGuesses) {
            MakeResultsScreen();
            return;
        }

        let guessElement = guessElements[guessCount - 1];
        guessElement.classList.add("guessMade");

        let guessText;
        if (ChoicesManager.songChoicesElement.value == "") {
            guessText = "Skipped"
        } else {
            let songId = parseInt(ChoicesManager.songChoicesElement.value);

            if (songId == chosenSong.id) {
                MakeResultsScreen();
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
            AudioPlayer.IncreaseAllowedPlayback(2);
        }
        else if (guessCount == 3) {
            AudioPlayer.IncreaseAllowedPlayback(5);
        }
        else if (guessCount == 4) {
            AudioPlayer.IncreaseAllowedPlayback(5);
        }
        else if (guessCount == 5) {
            // unit
            ChoicesManager.FilterChoicesToUnits([chosenSong.unit]);
            unitHint.innerHTML = chosenSong.GetUnitIconHTML() + chosenSong.GetUnitDisplayName();
            unitHintLocked.classList.add("hidden");
        } else if (guessCount == 6) {
            // jacket
            artworkViewerLocked.classList.add("hidden");
            artworkViewerButton.classList.remove("hidden");
            artworkDialogueImg.src = chosenSong.GetJacketURL();
        }
    }

    function MakeGuessList() {
        guessList.innerHTML = "";

        const hints = [
            "+2s",
            "+2s",
            "+5s",
            "+5s",
            "Unit",
            "Artwork"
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


    function MakeResultsScreen() {
        gameScreen.classList.add("hidden");
        guessInterface.classList.add("hidden");
        winScreen.classList.remove("hidden");
        artworkViewerButton.classList.add("hidden");
        contentContainer.style.setProperty("height", "100%");

        AudioPlayer.SetAllowedPlayback(Infinity);

        if (guessCount > maxGuesses) {
            winHeading.innerHTML = `The song was...`;
        } else {
            if (guessCount == 1) {
                winHeading.innerHTML = 'You got the song in just one guess!';
            } else if (guessCount <= 0) {
                winHeading.innerHTML = `You somehow got the song in <b>${guessCount}</b> guesses.`;
            } else {
                winHeading.innerHTML = `You got the song in <b>${guessCount}</b> guesses` + (guessCount >= CharacterPicker.highGuessCountThreshold ? "." : "!");
            }
        }

        winTitle.textContent = chosenSong.displayName;

        if (testingMode) {
            winImage.src = "Images/loading_jacket.svg";
        } else {
            winImage.src = chosenSong.GetJacketURL();
        }

        CharacterPicker.SetStickers();

        unitFilterButton.classList.remove("hidden");

        if (unlimitedMode || testingMode) {
            dailyContainer.classList.add("hidden");
            if (testingMode) {
                playAgainButton.textContent = "Keep Testing";
            } else {
                playAgainButton.textContent = "New Song";
            }
        } else {
            dailyContainer.classList.remove("hidden");
            dailyDayLabel.textContent = GetDay().toString();
            playAgainButton.textContent = "Play Unlimited";

            if (!hasDoneDaily) {
                localStorage.setItem(dailyCompletionKey, UtcDate().toISOString())
                localStorage.setItem(dailyGuessesKey, guessCount.toString())

                hasDoneDaily = true;
            }
        }
    }

    // Artwork image for current song
    export function NewGame() {
        if (testingMode || (hasDoneDaily && !unlimitedMode)) {
            unlimitedMode = true;
        }

        loadingText.hidden = false;
        guessButton.disabled = true;
        artworkDialogueImg.src = "";
        loadingText.innerText = "Loading song. Please wait...";
        loadingText.classList.remove("hidden");
        loadingText.classList.add("loadingAnimated")
        contentContainer.style.setProperty("height", "100dvh");

        unitHint.textContent = "";
        unitHintLocked.classList.remove("hidden");
        artworkViewerLocked.classList.remove("hidden");
        artworkViewerButton.classList.add("hidden");

        AudioPlayer.SetAllowedPlayback(startPlaybackSeconds);

        guessCount = 0;
        ResetGuessList();

        DeselectSong();
        if (SongFilter.HasFilter()) {
            ChoicesManager.ResetChoices();
        } else {
            ChoicesManager.FilterChoicesToUnits(SongFilter.unitFilters);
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
            gameTitle.textContent = "Test Mode";
            AudioPlayer.SetAudioURL("Audio/hello_world.mp3");
        } else {
            AudioPlayer.SetAudioURL(chosenSong.GetAudioURL());
        }

        if (unlimitedMode) {
            unitFilterButton.classList.remove("hidden");
        } else {
            unitFilterButton.classList.add("hidden");
        }

        gameScreen.classList.remove("hidden");
        guessInterface.classList.remove("hidden");
        winScreen.classList.add("hidden");
        winImage.src = "Images/loading_jacket.svg"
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
        document.documentElement.style.setProperty("--japaneseTitleDisplay", showJapaneseTitles ? "inline" : "none")
    }

    // Hide loading when done loading
    AudioPlayer.audioMedia.addEventListener("loadeddata", () => {
        loadingText.innerText = "";
        loadingText.classList.remove("loadingAnimated");
        loadingText.classList.add("hidden");
        guessButton.disabled = false;
    });

    // When page loads, get a song
    window.addEventListener("load", () => {
        // some elements hidden from DOM when page is loading
        winScreen.hidden = false;
        artworkViewerButton.hidden = false;

        // load unit filters
        let unitFilterJson = localStorage.getItem(unitFilterKey) ?? "[]";
        SongFilter.unitFilters = JSON.parse(unitFilterJson);

        NewGame();

        CheckLastDoneDate();
        if (hasDoneDaily && !testingMode) {
            guessCount = parseInt(localStorage.getItem(dailyGuessesKey) ?? "0");
            MakeResultsScreen();
        }

        showJapaneseTitles = (localStorage.getItem(showJapaneseKey) ?? "false") == "true";
        japaneseTitlesCheckbox.checked = showJapaneseTitles;
        japaneseTitlesCheckbox.addEventListener("change", () => {
            showJapaneseTitles = japaneseTitlesCheckbox.checked;
            localStorage.setItem(showJapaneseKey, showJapaneseTitles ? "true" : "false");
            UpdateJapaneseTitlesVisibility();
        });
        UpdateJapaneseTitlesVisibility();

        ChoicesManager.MakeChoices();
    });

    //About screen text
    (document.getElementById("lastUpdated") as HTMLElement).innerText = "Song List Last Updated: " + SONGS_LAST_UPDATED;
}