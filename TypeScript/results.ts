namespace ResultsScreen {
    const contentContainer = document.getElementById("content") as HTMLElement;
    const gameScreen = document.getElementById("gameContainer") as HTMLElement;
    const guessInterface = document.getElementById("guessingInterface") as HTMLElement;

    const winScreen = document.getElementById("winContainer") as HTMLElement;
    const winHeading = document.getElementById("winText") as HTMLElement;
    const winImage = document.getElementById("winSongImg") as HTMLImageElement;
    const winTitle = document.getElementById("winSongTitle") as HTMLElement;

    const dailyContainer = document.getElementById("dailyContainer") as HTMLElement;
    const playAgainButton = document.getElementById("newGame") as HTMLButtonElement;
    const dailyDayLabel = document.getElementById("dayLabel") as HTMLElement;

    export const aboutDialogue = document.getElementById("aboutDialogue") as HTMLDialogElement;
    const unitFilterButton = document.getElementById("unitFilterButton") as HTMLButtonElement;

    const failAudio = new Audio("Audio/Finish.mp3");
    const clearAudio = new Audio("Audio/Clear.mp3");
    const firstTryAudio = new Audio("Audio/FullCombo.mp3");

    export function HideResultsScreen() {
        if (Game.unlimitedMode) {
            unitFilterButton.classList.remove("hidden");
        } else {
            unitFilterButton.classList.add("hidden");
        }
        winScreen.hidden = false;
        contentContainer.style.setProperty("height", "100dvh");
        gameScreen.classList.remove("hidden");
        guessInterface.classList.remove("hidden");
        winScreen.classList.add("hidden");
        winImage.src = "Images/loading_jacket.svg"
    }

    export function MakeResultsScreen(chosenSong: Song) {
        gameScreen.classList.add("hidden");
        guessInterface.classList.add("hidden");
        winScreen.classList.remove("hidden");
        contentContainer.style.setProperty("height", "100%");
        Game.hintRow.classList.add("hidden");

        AudioPlayer.Results();

        // Silently fail audio playing because browser is likely to reject it for autoplay
        if (Game.hasFailed) {
            winHeading.innerHTML = `The song was...`;

            failAudio.play().catch((_: DOMException) => { });

            try {
            } catch { }
        } else {
            const guessCount = Game.guessCount();

            if (guessCount == 1) {
                winHeading.innerHTML = 'You got the song in just one guess!';
                firstTryAudio.play().catch((_: DOMException) => { });

            } else if (guessCount <= 0) {
                winHeading.innerHTML = `You somehow got the song in <b>${guessCount}</b> guesses.`;
            } else {
                winHeading.innerHTML = `You got the song in <b>${guessCount}</b> guesses` + (guessCount >= CharacterPicker.highGuessCountThreshold ? "." : "!");
                clearAudio.play().catch((_: DOMException) => { });
            }
        }

        winTitle.innerHTML = chosenSong.GetSongLabelHTML();

        if (testingMode) {
            winImage.src = "Images/loading_jacket.svg";
        } else {
            winImage.src = chosenSong.GetJacketURL();
        }

        CharacterPicker.SetStickers();

        unitFilterButton.classList.remove("hidden");

        if (Game.unlimitedMode || testingMode) {
            dailyContainer.classList.add("hidden");
            if (testingMode) {
                playAgainButton.textContent = "Keep Testing";
            } else {
                playAgainButton.innerHTML = AboutMenu.MakeMultilingualText("New Song", "次うた");
            }
        } else {
            dailyContainer.classList.remove("hidden");
            dailyDayLabel.textContent = Game.GetDay().toString();
            // I don't have translation for that
            playAgainButton.innerHTML = AboutMenu.MakeMultilingualText("Play Unlimited", "次うた");
        }

        Game.OnGameOver();
    }
}