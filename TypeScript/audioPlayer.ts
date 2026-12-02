namespace AudioPlayer {
    export const audioMedia = document.getElementById("audio") as HTMLAudioElement;
    const playerContainer = document.getElementById("audioInterface") as HTMLElement;
    const playerButton = document.getElementById("audioPlay") as HTMLButtonElement;
    const playerButtonImg = document.getElementById("audioPlayImg") as HTMLImageElement;

    const playerSeek = document.getElementById("audioSeek") as HTMLInputElement;

    const playerLength = document.getElementById("audioAllowedLength") as HTMLElement;

    const loadingText = document.getElementById("loadingMusic") as HTMLElement;

    export let currentAllowedPlaybackSeconds: number;

    playerButton.addEventListener("click", () => {
        SetPauseState(audioMedia.paused);
    });

    audioMedia.addEventListener("timeupdate", () => {
        playerSeek.value = audioMedia.currentTime.toString();
        UpdateSliderCSS();

        if (audioMedia.currentTime > currentAllowedPlaybackSeconds) {
            audioMedia.currentTime = currentAllowedPlaybackSeconds;
            SetPauseState(false);
        } else if (audioMedia.currentTime >= audioMedia.duration) {
            SetPauseState(false);
        }
    })

    // Play the start if attempting to play again at the end
    audioMedia.addEventListener("play", () => {
        if (audioMedia.currentTime >= (currentAllowedPlaybackSeconds - 1)) {
            audioMedia.currentTime = 0;
        }
    });


    // Hide loading when done loading
    audioMedia.addEventListener("loadeddata", () => {
        loadingText.innerText = "";
        loadingText.classList.remove("loadingAnimated");
        loadingText.classList.add("hidden");
        playerContainer.classList.remove("hidden");
        Game.guessButton.disabled = false;

        SetPauseState(false);
        SetAllowedPlayback(currentAllowedPlaybackSeconds);
    });


    playerSeek.addEventListener("input", () => {
        let value = parseFloat(playerSeek.value);
        if (value > currentAllowedPlaybackSeconds) {
            value = currentAllowedPlaybackSeconds;
            playerSeek.value = value.toString();
        }

        audioMedia.currentTime = value;
        UpdateSliderCSS();
    })

    function UpdateSliderCSS() {
        playerSeek.style.setProperty("--progress", ((parseFloat(playerSeek.value) / parseFloat(playerSeek.max)) * 100) + "%")

    }

    function SetPauseState(doPlay: boolean) {
        const baseURL = "Images/ui_icons/"

        if (doPlay) {
            audioMedia.play();
            playerButtonImg.src = baseURL + "pause.svg";
        } else {
            audioMedia.pause();
            playerButtonImg.src = baseURL + "play.svg";
        }
    }


    export function SetAudioURL(url: string) {
        audioMedia.src = url;
        audioMedia.currentTime = 0;
        playerSeek.value = "0";
    }

    export function SetAllowedPlayback(seconds: number) {
        currentAllowedPlaybackSeconds = seconds;

        if (seconds == Infinity) {
            // When audio finishes loading, it will recall this function
            if (isNaN(audioMedia.duration)) { return; }

            playerSeek.max = audioMedia.duration.toString();
            playerLength.innerText = Math.round(audioMedia.duration) + "s";
            document.documentElement.style.setProperty("--audioMarkersVisibility", "hidden");
        } else {
            // some are shorter than 15s :(
            //eg Butterfly on Your Right Shoulder
            playerSeek.max = (!isNaN(audioMedia.duration) && audioMedia.duration >= 15) ? "15" : audioMedia.duration.toString();
            playerLength.innerText = seconds + "s";
            document.documentElement.style.setProperty("--audioMarkersVisibility", "visible");
        }
    }

    export function IncreaseAllowedPlayback(addSeconds: number) {
        SetAllowedPlayback(currentAllowedPlaybackSeconds + addSeconds);
    }

    export function ShowLoading() {

        loadingText.hidden = false;
        loadingText.innerText = "Loading song. Please wait...";
        loadingText.classList.remove("hidden");
        loadingText.classList.add("loadingAnimated")
        playerContainer.classList.add("hidden");
    }

}