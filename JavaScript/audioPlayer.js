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
    const gameGuessingSeconds = 15;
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
        if (pendingPlaybackSetSeconds != null) {
            SetAllowedPlayback(pendingPlaybackSetSeconds);
            pendingPlaybackSetSeconds = null;
        }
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
    function Results() {
        SetPauseState(false);
        SetAllowedPlayback(Infinity);
        AudioPlayer.audioMedia.currentTime = 0;
        playerSeek.value = "0";
    }
    AudioPlayer.Results = Results;
    function SetAudioURL(url) {
        AudioPlayer.audioMedia.src = url;
        AudioPlayer.audioMedia.currentTime = 0;
        playerSeek.value = "0";
    }
    AudioPlayer.SetAudioURL = SetAudioURL;
    let pendingPlaybackSetSeconds = null;
    function SetAllowedPlayback(seconds) {
        console.log(seconds);
        if (isNaN(AudioPlayer.audioMedia.duration)) {
            pendingPlaybackSetSeconds = seconds;
            return;
        }
        let max;
        if (!isFinite(seconds)) {
            AudioPlayer.currentAllowedPlaybackSeconds = AudioPlayer.audioMedia.duration;
            max = AudioPlayer.currentAllowedPlaybackSeconds;
            document.documentElement.style.setProperty("--audioMarkersVisibility", "hidden");
        }
        else {
            if (seconds > AudioPlayer.audioMedia.duration) {
                AudioPlayer.currentAllowedPlaybackSeconds = AudioPlayer.audioMedia.duration;
                max = AudioPlayer.currentAllowedPlaybackSeconds;
            }
            else {
                AudioPlayer.currentAllowedPlaybackSeconds = seconds;
                max = gameGuessingSeconds;
            }
            document.documentElement.style.setProperty("--audioMarkersVisibility", "visible");
        }
        playerSeek.max = max.toString();
        let jaText = new Intl.NumberFormat("ja", {
            numberingSystem: "hanidec",
        }).format(Math.round(AudioPlayer.currentAllowedPlaybackSeconds)) + "秒";
        let enText = Math.round(AudioPlayer.currentAllowedPlaybackSeconds) + "s";
        playerLength.innerHTML = AboutMenu.MakeMultilingualText(enText, jaText);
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
