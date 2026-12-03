"use strict";
var ResultsScreen;
(function (ResultsScreen) {
    const contentContainer = document.getElementById("content");
    const gameScreen = document.getElementById("gameContainer");
    const guessInterface = document.getElementById("guessingInterface");
    const winScreen = document.getElementById("winContainer");
    const winHeading = document.getElementById("winText");
    const winImage = document.getElementById("winSongImg");
    const winTitle = document.getElementById("winSongTitle");
    const dailyContainer = document.getElementById("dailyContainer");
    const playAgainButton = document.getElementById("newGame");
    const dailyDayLabel = document.getElementById("dayLabel");
    ResultsScreen.aboutDialogue = document.getElementById("aboutDialogue");
    const unitFilterButton = document.getElementById("unitFilterButton");
    const failAudio = new Audio("Audio/Finish.mp3");
    const clearAudio = new Audio("Audio/Clear.mp3");
    const firstTryAudio = new Audio("Audio/FullCombo.mp3");
    function HideResultsScreen() {
        if (Game.unlimitedMode) {
            unitFilterButton.classList.remove("hidden");
        }
        else {
            unitFilterButton.classList.add("hidden");
        }
        winScreen.hidden = false;
        contentContainer.style.setProperty("height", "100dvh");
        gameScreen.classList.remove("hidden");
        guessInterface.classList.remove("hidden");
        winScreen.classList.add("hidden");
        winImage.src = "Images/loading_jacket.svg";
    }
    ResultsScreen.HideResultsScreen = HideResultsScreen;
    function MakeResultsScreen(failed, chosenSong) {
        gameScreen.classList.add("hidden");
        guessInterface.classList.add("hidden");
        winScreen.classList.remove("hidden");
        contentContainer.style.setProperty("height", "100%");
        Game.hintRow.classList.add("hidden");
        AudioPlayer.Results();
        if (failed || !isFinite(Game.guessCount)) {
            Game.guessCount = Infinity;
            winHeading.innerHTML = `The song was...`;
            failAudio.play().catch((_) => { });
            try {
            }
            catch (_a) { }
        }
        else {
            const guessCount = Game.guessCount;
            if (guessCount == 1) {
                winHeading.innerHTML = 'You got the song in just one guess!';
                firstTryAudio.play().catch((_) => { });
            }
            else if (guessCount <= 0) {
                winHeading.innerHTML = `You somehow got the song in <b>${guessCount}</b> guesses.`;
            }
            else {
                winHeading.innerHTML = `You got the song in <b>${guessCount}</b> guesses` + (guessCount >= CharacterPicker.highGuessCountThreshold ? "." : "!");
                clearAudio.play().catch((_) => { });
            }
        }
        winTitle.innerHTML = chosenSong.GetSongLabelHTML();
        if (testingMode) {
            winImage.src = "Images/loading_jacket.svg";
        }
        else {
            winImage.src = chosenSong.GetJacketURL();
        }
        CharacterPicker.SetStickers();
        unitFilterButton.classList.remove("hidden");
        if (Game.unlimitedMode || testingMode) {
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
            dailyDayLabel.textContent = Game.GetDay().toString();
            playAgainButton.textContent = "Play Unlimited";
            Game.SaveDailyResult();
        }
    }
    ResultsScreen.MakeResultsScreen = MakeResultsScreen;
})(ResultsScreen || (ResultsScreen = {}));
