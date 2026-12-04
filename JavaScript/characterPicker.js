"use strict";
var CharacterPicker;
(function (CharacterPicker) {
    const characterDialogue = document.getElementById("characterPicker");
    const charactersContainer = document.getElementById("charactersContainer");
    const metaThemeColour = document.getElementById("metaThemeColour");
    const stickerImageL = document.getElementById("winStickerL");
    const stickerImageR = document.getElementById("winStickerR");
    let madePicker;
    CharacterPicker.highGuessCountThreshold = 4;
    function SetThemeCharacter(characterId) {
        const character = characters[characterId - 1];
        Prefs.chosenCharacter = character;
        ThemeToCurrentCharacter();
        SaveLoad.SavePrefs();
    }
    CharacterPicker.SetThemeCharacter = SetThemeCharacter;
    function ThemeToCurrentCharacter() {
        document.documentElement.style.setProperty("--colour-primary", Prefs.chosenCharacter.colour);
        metaThemeColour.content = Prefs.chosenCharacter.colour;
        SetStickers();
    }
    function SetStickers() {
        try {
            let stickerURL = ChooseSticker(Game.guessCount());
            stickerImageL.src = stickerURL;
            stickerImageR.src = stickerURL;
        }
        catch (_a) {
        }
    }
    CharacterPicker.SetStickers = SetStickers;
    function ChooseSticker(guessCount) {
        let stickerCharacter;
        if (Prefs.chosenCharacter) {
            stickerCharacter = Prefs.chosenCharacter;
        }
        else {
            stickerCharacter = characters[20];
        }
        const base = stickerCharacter.GetCharacterStickerBaseURL();
        let additional = "";
        if (Game.hasFailed) {
            additional = "fail";
        }
        else if (guessCount >= CharacterPicker.highGuessCountThreshold) {
            additional = "high";
        }
        else if (guessCount > 1) {
            additional = "low";
        }
        else {
            additional = "first";
        }
        return base + additional + ".png";
    }
    function MakePicker() {
        madePicker = true;
        characters.forEach(c => {
            const button = document.createElement("button");
            button.className = "characterPickerButton circleButton";
            button.innerHTML = "<img class='characterPickerButtonImage' src='" + c.GetCharacterImageURL() + "' width=90 height=90>";
            button.addEventListener("click", () => {
                SetThemeCharacter(c.characterId);
                characterDialogue.close();
            });
            charactersContainer.appendChild(button);
        });
    }
    function ShowPicker() {
        if (!madePicker) {
            MakePicker();
        }
        characterDialogue.showModal();
    }
    CharacterPicker.ShowPicker = ShowPicker;
    ThemeToCurrentCharacter();
})(CharacterPicker || (CharacterPicker = {}));
