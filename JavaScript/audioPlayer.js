"use strict";
var AudioPlayer;
(function (AudioPlayer) {
    AudioPlayer.audioMedia = document.getElementById("audio");
    const playerButton = document.getElementById("audioPlay");
    const playerButtonImg = document.getElementById("audioPlayImg");
    const playerSeek = document.getElementById("audioSeek");
    const audioMarkers = document.getElementsByClassName("audioMarker");
    const playerLength = document.getElementById("audioAllowedLength");
    playerButton.addEventListener("click", () => {
        SetPauseState(AudioPlayer.audioMedia.paused);
    });
    AudioPlayer.audioMedia.addEventListener("timeupdate", () => {
        playerSeek.value = AudioPlayer.audioMedia.currentTime.toString();
        if (AudioPlayer.audioMedia.currentTime > AudioPlayer.currentAllowedPlaybackSeconds) {
            AudioPlayer.audioMedia.currentTime = AudioPlayer.currentAllowedPlaybackSeconds;
            SetPauseState(false);
        }
    });
    AudioPlayer.audioMedia.addEventListener("play", () => {
        if (AudioPlayer.audioMedia.currentTime >= (AudioPlayer.currentAllowedPlaybackSeconds - 1)) {
            AudioPlayer.audioMedia.currentTime = 0;
        }
    });
    playerSeek.addEventListener("input", () => {
        let value = parseFloat(playerSeek.value);
        if (value > AudioPlayer.currentAllowedPlaybackSeconds) {
            value = AudioPlayer.currentAllowedPlaybackSeconds;
            playerSeek.value = value.toString();
        }
        AudioPlayer.audioMedia.currentTime = value;
    });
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
            playerSeek.max = AudioPlayer.audioMedia.duration.toString();
            playerLength.innerText = Math.round(AudioPlayer.audioMedia.duration) + "s";
            document.documentElement.style.setProperty("--audioMarkersVisibility", "hidden");
        }
        else {
            playerSeek.max = "15";
            playerLength.innerText = seconds + "s";
            document.documentElement.style.setProperty("--audioMarkersVisibility", "visible");
        }
    }
    AudioPlayer.SetAllowedPlayback = SetAllowedPlayback;
    function IncreaseAllowedPlayback(addSeconds) {
        SetAllowedPlayback(AudioPlayer.currentAllowedPlaybackSeconds + addSeconds);
    }
    AudioPlayer.IncreaseAllowedPlayback = IncreaseAllowedPlayback;
})(AudioPlayer || (AudioPlayer = {}));
