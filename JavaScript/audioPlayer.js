"use strict";
var AudioPlayer;
(function (AudioPlayer) {
    AudioPlayer.audioMedia = document.getElementById("audio");
    const playerContainer = document.getElementById("audioInterface");
    const playerButton = document.getElementById("audioPlay");
    const playerButtonImg = document.getElementById("audioPlayImg");
    const playerSeek = document.getElementById("audioSeek");
    const playerLength = document.getElementById("audioAllowedLength");
    const loadingText = document.getElementById("loadingMusic");
    playerButton.addEventListener("click", () => {
        SetPauseState(AudioPlayer.audioMedia.paused);
    });
    AudioPlayer.audioMedia.addEventListener("timeupdate", () => {
        playerSeek.value = AudioPlayer.audioMedia.currentTime.toString();
        UpdateSliderCSS();
        if (AudioPlayer.audioMedia.currentTime > AudioPlayer.currentAllowedPlaybackSeconds) {
            AudioPlayer.audioMedia.currentTime = AudioPlayer.currentAllowedPlaybackSeconds;
            SetPauseState(false);
        }
        else if (AudioPlayer.audioMedia.currentTime >= AudioPlayer.audioMedia.duration) {
            SetPauseState(false);
        }
    });
    AudioPlayer.audioMedia.addEventListener("play", () => {
        if (AudioPlayer.audioMedia.currentTime >= (AudioPlayer.currentAllowedPlaybackSeconds - 1)) {
            AudioPlayer.audioMedia.currentTime = 0;
        }
    });
    AudioPlayer.audioMedia.addEventListener("loadeddata", () => {
        loadingText.innerText = "";
        loadingText.classList.remove("loadingAnimated");
        loadingText.classList.add("hidden");
        playerContainer.classList.remove("hidden");
        Game.guessButton.disabled = false;
        SetPauseState(false);
        SetAllowedPlayback(AudioPlayer.currentAllowedPlaybackSeconds);
    });
    playerSeek.addEventListener("input", () => {
        let value = parseFloat(playerSeek.value);
        if (value > AudioPlayer.currentAllowedPlaybackSeconds) {
            value = AudioPlayer.currentAllowedPlaybackSeconds;
            playerSeek.value = value.toString();
        }
        AudioPlayer.audioMedia.currentTime = value;
        UpdateSliderCSS();
    });
    function UpdateSliderCSS() {
        playerSeek.style.setProperty("--progress", ((parseFloat(playerSeek.value) / parseFloat(playerSeek.max)) * 100) + "%");
    }
    function SetPauseState(doPlay) {
        const baseURL = "Images/ui_icons/";
        if (doPlay) {
            AudioPlayer.audioMedia.play();
            playerButtonImg.src = baseURL + "pause.svg";
        }
        else {
            AudioPlayer.audioMedia.pause();
            playerButtonImg.src = baseURL + "play.svg";
        }
    }
    function SetAudioURL(url) {
        AudioPlayer.audioMedia.src = url;
        AudioPlayer.audioMedia.currentTime = 0;
        playerSeek.value = "0";
    }
    AudioPlayer.SetAudioURL = SetAudioURL;
    function SetAllowedPlayback(seconds) {
        AudioPlayer.currentAllowedPlaybackSeconds = seconds;
        if (seconds == Infinity) {
            if (isNaN(AudioPlayer.audioMedia.duration)) {
                return;
            }
            playerSeek.max = AudioPlayer.audioMedia.duration.toString();
            playerLength.innerText = Math.round(AudioPlayer.audioMedia.duration) + "s";
            document.documentElement.style.setProperty("--audioMarkersVisibility", "hidden");
        }
        else {
            playerSeek.max = (!isNaN(AudioPlayer.audioMedia.duration) && AudioPlayer.audioMedia.duration >= 15) ? "15" : AudioPlayer.audioMedia.duration.toString();
            playerLength.innerText = seconds + "s";
            document.documentElement.style.setProperty("--audioMarkersVisibility", "visible");
        }
    }
    AudioPlayer.SetAllowedPlayback = SetAllowedPlayback;
    function IncreaseAllowedPlayback(addSeconds) {
        SetAllowedPlayback(AudioPlayer.currentAllowedPlaybackSeconds + addSeconds);
    }
    AudioPlayer.IncreaseAllowedPlayback = IncreaseAllowedPlayback;
    function ShowLoading() {
        loadingText.hidden = false;
        loadingText.innerText = "Loading song. Please wait...";
        loadingText.classList.remove("hidden");
        loadingText.classList.add("loadingAnimated");
        playerContainer.classList.add("hidden");
    }
    AudioPlayer.ShowLoading = ShowLoading;
})(AudioPlayer || (AudioPlayer = {}));
