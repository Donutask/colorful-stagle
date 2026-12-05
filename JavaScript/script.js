"use strict";
let testingMode = false;
var Game;
(function (Game) {
    const guessList = document.getElementById("guesses");
    const guessTemplate = document.getElementById("guessTemplate");
    Game.guessButton = document.getElementById("guessButton");
    Game.hintRow = document.getElementById("hintRow");
    const unitHint = document.getElementById("unitHint");
    const unitHintLocked = document.getElementById("unitHintLocked");
    const artworkViewerLocked = document.getElementById("artworkHintLocked");
    const artworkViewerButton = document.getElementById("viewArtworkButton");
    const artworkDialogue = document.getElementById("jacketViewer");
    const artworkDialogueImg = document.getElementById("jacketViewerImg");
    Game.musicBaseURL = "https://pjsk.cleista.cc/api/asset/en/music/short/";
    Game.jacketBaseURL = "https://assets.cleista.cc/en/music/jacket/";
    const startPlaybackSeconds = 1;
    Game.maxGuesses = 6;
    let chosenSong;
    Game.unlimitedMode = false;
    let hasDoneDaily = false;
    let guesses = [];
    let guessElements;
    Game.guessCount = () => {
        if (guesses == null) {
            return 0;
        }
        else {
            return guesses.length;
        }
    };
    Game.hasFailed = false;
    function GetDay() {
        const epochOffset = 20772;
        let daysSinceEpoch = Math.floor(Date.now() / 8.64e7);
        return daysSinceEpoch - epochOffset;
    }
    Game.GetDay = GetDay;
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
    function MakeGuessList() {
        guessList.innerHTML = "";
        const hints = [
            "+2s",
            "+4s",
            "+8s",
            "Unit",
            "Artwork",
            "Last Guess"
        ];
        guessElements = [];
        for (let i = 0; i < Game.maxGuesses; i++) {
            let clone = guessTemplate.content.cloneNode(true);
            clone.querySelector(".guessHint").innerHTML = hints[i];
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
    function UpdateGuessList() {
        var _a;
        if (guessElements == null) {
            MakeGuessList();
        }
        for (let i = 0; i < guesses.length; i++) {
            const songId = guesses[i];
            let guessElement = guessElements[i];
            guessElement.classList.add("guessMade");
            let guessText;
            if (songId == 0) {
                guessText = "<img class='unitIcon' src='Images/unit_icons/skip.svg'>Skipped";
            }
            else {
                guessText = (_a = ChoicesManager.GetSongLabelFromId(songId)) !== null && _a !== void 0 ? _a : `<img class='unitIcon' src='Images/unit_icons/unknown.svg'>Unknown (#${songId})`;
            }
            const labelElement = guessElement.querySelector(".guessSong");
            labelElement.innerHTML = guessText;
        }
    }
    Game.UpdateGuessList = UpdateGuessList;
    function Guess() {
        let guessElement = guessElements[Game.guessCount()];
        guessElement.classList.add("guessMade");
        let songId;
        if (ChoicesManager.songChoicesElement.value == "") {
            songId = 0;
        }
        else {
            songId = parseInt(ChoicesManager.songChoicesElement.value);
        }
        guesses.push(songId);
        UpdateGuessList();
        DeselectSong();
        if (songId == chosenSong.id) {
            Game.hasFailed = false;
            ResultsScreen.MakeResultsScreen(chosenSong);
        }
        else {
            GrantHints();
        }
        SaveLoad.SaveCurrentRound(new RoundData(guesses, chosenSong.id, Game.hasFailed, Game.unlimitedMode));
    }
    Game.Guess = Guess;
    function DeselectSong() {
        if (ChoicesManager.choices != null) {
            ChoicesManager.songChoicesElement.value = "";
            ChoicesManager.choices.removeActiveItems();
        }
        Game.guessButton.innerHTML = "Skip";
    }
    function GrantHints() {
        Game.hintRow.classList.remove("hidden");
        if (Game.guessCount() <= 0) {
            AudioPlayer.SetAllowedPlayback(startPlaybackSeconds);
        }
        else if (Game.guessCount() == 1) {
            AudioPlayer.SetAllowedPlayback(3);
        }
        else if (Game.guessCount() == 2) {
            AudioPlayer.SetAllowedPlayback(7);
        }
        else if (Game.guessCount() >= 3) {
            AudioPlayer.SetAllowedPlayback(15);
        }
        if (Game.guessCount() >= 4) {
            ChoicesManager.FilterChoicesToUnits([chosenSong.unit]);
            unitHint.innerHTML = chosenSong.GetUnitIconHTML() + chosenSong.GetUnitDisplayName();
            unitHintLocked.classList.add("hidden");
        }
        else {
            unitHint.textContent = "";
            unitHintLocked.classList.remove("hidden");
        }
        if (Game.guessCount() >= 5) {
            artworkViewerLocked.classList.add("hidden");
            artworkViewerButton.classList.remove("hidden");
            artworkDialogueImg.src = chosenSong.GetJacketURL();
        }
        else {
            artworkViewerLocked.classList.remove("hidden");
            artworkViewerButton.classList.add("hidden");
        }
        if (Game.guessCount() >= Game.maxGuesses) {
            Fail();
        }
    }
    function Fail() {
        Game.hasFailed = true;
        ResultsScreen.MakeResultsScreen(chosenSong);
    }
    function OnGameOver() {
        if (!hasDoneDaily) {
            hasDoneDaily = true;
        }
    }
    Game.OnGameOver = OnGameOver;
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
    function NewGame() {
        ApplyRoundData(null);
        if (testingMode || (hasDoneDaily && !Game.unlimitedMode)) {
            Game.unlimitedMode = true;
        }
        Game.hasFailed = false;
        ChooseSongForCurrentMode();
        ResetGuessList();
        if (SongFilter.HasFilter()) {
            ChoicesManager.FilterChoicesToUnits(Prefs.unitFilter);
        }
        else {
            ChoicesManager.ResetChoices();
        }
        AudioPlayer.SetAllowedPlayback(startPlaybackSeconds);
        UpdateState();
    }
    Game.NewGame = NewGame;
    function UpdateState() {
        AudioPlayer.ShowLoading();
        ResultsScreen.HideResultsScreen();
        Game.guessButton.disabled = true;
        artworkDialogueImg.src = "";
        DeselectSong();
        UpdateGuessList();
        GrantHints();
        if (testingMode) {
            AudioPlayer.SetAudioURL("Audio/hello_world.mp3");
        }
        else {
            AudioPlayer.SetAudioURL(chosenSong.GetAudioURL());
        }
        if (guesses.includes(chosenSong.id)) {
            ResultsScreen.MakeResultsScreen(chosenSong);
        }
    }
    function ChooseSongForCurrentMode() {
        if (testingMode) {
            chosenSong = songs.filter(({ id }) => id == 184)[0];
        }
        else {
            if (Game.unlimitedMode) {
                chosenSong = GetRandomSong();
            }
            else {
                chosenSong = GetDailySong(GetDay());
            }
        }
    }
    function ApplyRoundData(savedRound) {
        const dailySong = GetDailySong(GetDay());
        let reset;
        if (savedRound) {
            guesses = savedRound.guesses;
            if (guesses.length > Game.maxGuesses) {
                guesses = guesses.slice(0, Game.maxGuesses);
            }
            Game.hasFailed = savedRound.failed;
            Game.unlimitedMode = savedRound.isUnlimited;
            const found = songs.find(({ id }) => { return id == savedRound.songID; });
            if (found == undefined) {
                reset = true;
            }
            else {
                chosenSong = found;
                if (!Game.unlimitedMode && dailySong.id != chosenSong.id) {
                    reset = true;
                }
                else {
                    reset = false;
                }
            }
        }
        else {
            reset = true;
        }
        if (reset) {
            guesses = [];
            Game.hasFailed = false;
            Game.unlimitedMode = false;
            chosenSong = dailySong;
        }
    }
    window.addEventListener("DOMContentLoaded", () => {
        let params = new URLSearchParams(document.location.search);
        if (params.has("test")) {
            testingMode = true;
        }
        else {
            testingMode = false;
        }
        let querySongStr = params.get("song");
        if (querySongStr != null) {
            let querySongObj = songs.find(({ id }) => id == parseInt(querySongStr));
            if (querySongObj) {
                chosenSong = querySongObj;
            }
            else {
                console.warn("Song doesn't exist with id " + querySongStr);
            }
        }
        if (!chosenSong) {
            ApplyRoundData(SaveLoad.LoadSavedRound());
        }
        UpdateState();
    });
})(Game || (Game = {}));
