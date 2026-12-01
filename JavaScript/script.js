"use strict";
var Game;
(function (Game) {
    const contentContainer = document.getElementById("content");
    const gameScreen = document.getElementById("gameContainer");
    const gameTitle = document.getElementById("title");
    const guessInterface = document.getElementById("guessingInterface");
    const loadingText = document.getElementById("loadingMusic");
    const guessList = document.getElementById("guesses");
    const guessTemplate = document.getElementById("guessTemplate");
    Game.guessButton = document.getElementById("guessButton");
    const unitHint = document.getElementById("unitHint");
    const unitHintLocked = document.getElementById("unitHintLocked");
    const artworkViewerLocked = document.getElementById("artworkHintLocked");
    const artworkViewerButton = document.getElementById("viewArtworkButton");
    const artworkDialogue = document.getElementById("jacketViewer");
    const artworkDialogueImg = document.getElementById("jacketViewerImg");
    const winScreen = document.getElementById("winContainer");
    const winHeading = document.getElementById("winText");
    const winImage = document.getElementById("winSongImg");
    const winTitle = document.getElementById("winSongTitle");
    const dailyContainer = document.getElementById("dailyContainer");
    const playAgainButton = document.getElementById("newGame");
    const dailyDayLabel = document.getElementById("dayLabel");
    Game.aboutDialogue = document.getElementById("aboutDialogue");
    const japaneseTitlesCheckbox = document.getElementById("showJapaneseTitles");
    const unitFilterButton = document.getElementById("unitFilterButton");
    Game.musicBaseURL = "https://pjsk.cleista.cc/api/asset/en/music/short/";
    Game.jacketBaseURL = "https://assets.cleista.cc/en/music/jacket/";
    const startPlaybackSeconds = 1;
    Game.maxGuesses = 6;
    const dailyCompletionKey = "dailyCompletionDate";
    const dailyGuessesKey = "dailyGuessCount";
    Game.unitFilterKey = "unitFilters";
    const showJapaneseKey = "japaneseTitles";
    const testingMode = true;
    let chosenSong;
    Game.guessCount = 0;
    let unlimitedMode = false;
    let hasDoneDaily = false;
    Game.showJapaneseTitles = false;
    let guessElements;
    function UtcDate() {
        const now = new Date();
        const utc = new Date(now.getTime() + now.getTimezoneOffset() * 60000);
        return utc;
    }
    function GetDay() {
        const epochOffset = 20772;
        let daysSinceEpoch = Math.floor(Date.now() / 8.64e7);
        return daysSinceEpoch - epochOffset;
    }
    function GetDailySong(day) {
        let songId = randomSongIds[day % randomSongIds.length];
        return songs.filter(({ id }) => id == songId)[0];
    }
    function GetRandomSong() {
        let songsToSelectFrom;
        if (SongFilter.HasFilter()) {
            songsToSelectFrom = SongFilter.GetFilteredSongs();
        }
        else {
            songsToSelectFrom = songs;
        }
        return songsToSelectFrom[Math.floor(Math.random() * songsToSelectFrom.length)];
    }
    function Guess() {
        Game.guessCount++;
        if (Game.guessCount > Game.maxGuesses) {
            MakeResultsScreen();
            return;
        }
        let guessElement = guessElements[Game.guessCount - 1];
        guessElement.classList.add("guessMade");
        let guessText;
        if (ChoicesManager.songChoicesElement.value == "") {
            guessText = "Skipped";
        }
        else {
            let songId = parseInt(ChoicesManager.songChoicesElement.value);
            if (songId == chosenSong.id) {
                MakeResultsScreen();
                return;
            }
            else {
                guessText = ChoicesManager.songChoicesElement.options[ChoicesManager.songChoicesElement.selectedIndex].innerText;
                ChoicesManager.choices.removeChoice(songId);
            }
        }
        guessElement.querySelector(".guessSong").innerHTML = guessText;
        GrantHints();
        DeselectSong();
    }
    Game.Guess = Guess;
    function DeselectSong() {
        if (ChoicesManager.choices != null) {
            ChoicesManager.songChoicesElement.value = "";
            ChoicesManager.choices.removeActiveItems();
        }
        Game.guessButton.innerText = "Skip";
    }
    function GrantHints() {
        if (Game.guessCount == 1) {
            AudioPlayer.IncreaseAllowedPlayback(2);
        }
        else if (Game.guessCount == 2) {
            AudioPlayer.IncreaseAllowedPlayback(2);
        }
        else if (Game.guessCount == 3) {
            AudioPlayer.IncreaseAllowedPlayback(5);
        }
        else if (Game.guessCount == 4) {
            AudioPlayer.IncreaseAllowedPlayback(5);
        }
        else if (Game.guessCount == 5) {
            ChoicesManager.FilterChoicesToUnits([chosenSong.unit]);
            unitHint.innerHTML = chosenSong.GetUnitIconHTML() + chosenSong.GetUnitDisplayName();
            unitHintLocked.classList.add("hidden");
        }
        else if (Game.guessCount == 6) {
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
        ];
        guessElements = [];
        for (let i = 0; i < Game.maxGuesses; i++) {
            let clone = guessTemplate.content.cloneNode(true);
            clone.querySelector(".guessHint").innerText = hints[i];
            guessElements.push(clone.querySelector("li"));
            guessList.appendChild(clone);
        }
    }
    function ResetGuessList() {
        if (guessElements == null) {
            MakeGuessList();
        }
        guessElements.forEach(guess => {
            guess.classList.remove("guessMade");
            guess.querySelector(".guessSong").innerText = "";
        });
    }
    function ViewArtwork() {
        artworkDialogue.showModal();
        if (artworkDialogueImg.src != "") {
            artworkDialogueImg.src = chosenSong.GetJacketURL();
        }
    }
    Game.ViewArtwork = ViewArtwork;
    function HideArtwork() {
        artworkDialogue.close();
    }
    Game.HideArtwork = HideArtwork;
    function MakeResultsScreen() {
        gameScreen.classList.add("hidden");
        guessInterface.classList.add("hidden");
        winScreen.classList.remove("hidden");
        artworkViewerButton.classList.add("hidden");
        contentContainer.style.setProperty("height", "100%");
        AudioPlayer.SetAllowedPlayback(Infinity);
        if (Game.guessCount > Game.maxGuesses) {
            winHeading.innerHTML = `The song was...`;
        }
        else {
            if (Game.guessCount == 1) {
                winHeading.innerHTML = 'You got the song in just one guess!';
            }
            else if (Game.guessCount <= 0) {
                winHeading.innerHTML = `You somehow got the song in <b>${Game.guessCount}</b> guesses.`;
            }
            else {
                winHeading.innerHTML = `You got the song in <b>${Game.guessCount}</b> guesses` + (Game.guessCount >= CharacterPicker.highGuessCountThreshold ? "." : "!");
            }
        }
        winTitle.textContent = chosenSong.displayName;
        if (testingMode) {
            winImage.src = "Images/loading_jacket.svg";
        }
        else {
            winImage.src = chosenSong.GetJacketURL();
        }
        CharacterPicker.SetStickers();
        unitFilterButton.classList.remove("hidden");
        if (unlimitedMode || testingMode) {
            dailyContainer.classList.add("hidden");
            if (testingMode) {
                playAgainButton.textContent = "Keep Testing";
            }
            else {
                playAgainButton.textContent = "New Song";
            }
        }
        else {
            dailyContainer.classList.remove("hidden");
            dailyDayLabel.textContent = GetDay().toString();
            playAgainButton.textContent = "Play Unlimited";
            if (!hasDoneDaily) {
                localStorage.setItem(dailyCompletionKey, UtcDate().toISOString());
                localStorage.setItem(dailyGuessesKey, Game.guessCount.toString());
                hasDoneDaily = true;
            }
        }
    }
    function NewGame() {
        if (testingMode || (hasDoneDaily && !unlimitedMode)) {
            unlimitedMode = true;
        }
        loadingText.hidden = false;
        Game.guessButton.disabled = true;
        artworkDialogueImg.src = "";
        loadingText.innerText = "Loading song. Please wait...";
        loadingText.classList.remove("hidden");
        loadingText.classList.add("loadingAnimated");
        contentContainer.style.setProperty("height", "100dvh");
        unitHint.textContent = "";
        unitHintLocked.classList.remove("hidden");
        artworkViewerLocked.classList.remove("hidden");
        artworkViewerButton.classList.add("hidden");
        AudioPlayer.SetAllowedPlayback(startPlaybackSeconds);
        Game.guessCount = 0;
        ResetGuessList();
        DeselectSong();
        if (SongFilter.HasFilter()) {
            ChoicesManager.ResetChoices();
        }
        else {
            ChoicesManager.FilterChoicesToUnits(SongFilter.unitFilters);
        }
        if (testingMode) {
            chosenSong = songs.filter(({ id }) => id == 184)[0];
        }
        else {
            if (unlimitedMode) {
                chosenSong = GetRandomSong();
            }
            else {
                chosenSong = GetDailySong(GetDay());
            }
        }
        if (testingMode) {
            gameTitle.textContent = "Test Mode";
            AudioPlayer.SetAudioURL("Audio/hello_world.mp3");
        }
        else {
            AudioPlayer.SetAudioURL(chosenSong.GetAudioURL());
        }
        if (unlimitedMode) {
            unitFilterButton.classList.remove("hidden");
        }
        else {
            unitFilterButton.classList.add("hidden");
        }
        gameScreen.classList.remove("hidden");
        guessInterface.classList.remove("hidden");
        winScreen.classList.add("hidden");
        winImage.src = "Images/loading_jacket.svg";
    }
    Game.NewGame = NewGame;
    function CheckLastDoneDate() {
        let lastDoneValue = localStorage.getItem(dailyCompletionKey);
        if (lastDoneValue) {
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
        document.documentElement.style.setProperty("--japaneseTitleDisplay", Game.showJapaneseTitles ? "inline" : "none");
    }
    AudioPlayer.audioMedia.addEventListener("loadeddata", () => {
        loadingText.innerText = "";
        loadingText.classList.remove("loadingAnimated");
        loadingText.classList.add("hidden");
        Game.guessButton.disabled = false;
    });
    window.addEventListener("load", () => {
        var _a, _b, _c;
        winScreen.hidden = false;
        artworkViewerButton.hidden = false;
        let unitFilterJson = (_a = localStorage.getItem(Game.unitFilterKey)) !== null && _a !== void 0 ? _a : "[]";
        SongFilter.unitFilters = JSON.parse(unitFilterJson);
        NewGame();
        CheckLastDoneDate();
        if (hasDoneDaily && !testingMode) {
            Game.guessCount = parseInt((_b = localStorage.getItem(dailyGuessesKey)) !== null && _b !== void 0 ? _b : "0");
            MakeResultsScreen();
        }
        Game.showJapaneseTitles = ((_c = localStorage.getItem(showJapaneseKey)) !== null && _c !== void 0 ? _c : "false") == "true";
        japaneseTitlesCheckbox.checked = Game.showJapaneseTitles;
        japaneseTitlesCheckbox.addEventListener("change", () => {
            Game.showJapaneseTitles = japaneseTitlesCheckbox.checked;
            localStorage.setItem(showJapaneseKey, Game.showJapaneseTitles ? "true" : "false");
            UpdateJapaneseTitlesVisibility();
        });
        UpdateJapaneseTitlesVisibility();
        ChoicesManager.MakeChoices();
    });
    document.getElementById("lastUpdated").innerText = "Song List Last Updated: " + SONGS_LAST_UPDATED;
})(Game || (Game = {}));
