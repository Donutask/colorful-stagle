namespace AudioPlayer {
    export const audioMedia = document.getElementById("audio") as HTMLAudioElement;
    const playerButton = document.getElementById("audioPlay") as HTMLButtonElement;
    const playerButtonImg = document.getElementById("audioPlayImg") as HTMLImageElement;

    const playerSeek = document.getElementById("audioSeek") as HTMLInputElement;
    const audioMarkers = document.getElementsByClassName("audioMarker");

    const playerLength = document.getElementById("audioAllowedLength") as HTMLElement;

    export let currentAllowedPlaybackSeconds: number;

    playerButton.addEventListener("click", () => {
        SetPauseState(audioMedia.paused);
    });

    audioMedia.addEventListener("timeupdate", () => {
        playerSeek.value = audioMedia.currentTime.toString();

        if (audioMedia.currentTime > currentAllowedPlaybackSeconds) {
            audioMedia.currentTime = currentAllowedPlaybackSeconds;
            SetPauseState(false);
        }
    })

    // Play the start if attempting to play again at the end
    audioMedia.addEventListener("play", () => {
        if (audioMedia.currentTime >= (currentAllowedPlaybackSeconds - 1)) {
            audioMedia.currentTime = 0;
        }
    });

    playerSeek.addEventListener("input", () => {
        let value = parseFloat(playerSeek.value);
        if (value > currentAllowedPlaybackSeconds) {
            value = currentAllowedPlaybackSeconds;
            playerSeek.value = value.toString();
        }

        audioMedia.currentTime = value;
    })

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
            playerSeek.max = audioMedia.duration.toString();
            playerLength.innerText = Math.round(audioMedia.duration) + "s";
            document.documentElement.style.setProperty("--audioMarkersVisibility", "hidden");
        } else {
            playerSeek.max = "15";
            playerLength.innerText = seconds + "s";
            document.documentElement.style.setProperty("--audioMarkersVisibility", "visible");
        }
    }

    export function IncreaseAllowedPlayback(addSeconds: number) {
        SetAllowedPlayback(currentAllowedPlaybackSeconds + addSeconds);
    }

}