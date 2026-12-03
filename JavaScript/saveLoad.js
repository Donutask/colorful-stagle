"use strict";
class Preferences {
    constructor(unitFilter, showJapanese, showRuby, chosenCharacter) {
        this.unitFilter = unitFilter;
        this.showJapanese = showJapanese;
        this.showRuby = showRuby;
        this.chosenCharacter = chosenCharacter;
    }
    static replacer(key, value) {
        if (key == "chosenCharacter") {
            return value.characterId;
        }
        return value;
    }
    static reviver(key, value) {
        if (key == "chosenCharacter") {
            let c = characters.find(({ characterId }) => characterId == parseInt(value));
            return c;
        }
        return value;
    }
}
class RoundData {
    constructor(guesses, songID, failed, isUnlimited) {
        this.guesses = guesses;
        this.songID = songID;
        this.failed = failed;
        this.isUnlimited = isUnlimited;
    }
    ;
}
var SaveLoad;
(function (SaveLoad) {
    var _a;
    function LoadGeneric(key, reviver) {
        let stored = localStorage.getItem(key);
        if (stored) {
            try {
                console.log(stored);
                let parsed = JSON.parse(stored, reviver);
                console.log(parsed);
                return parsed;
            }
            catch (_a) {
                return null;
            }
        }
        else {
            return null;
        }
    }
    function Save(saveKey, saveValue, replacer) {
        let json = JSON.stringify(saveValue, replacer);
        console.log(json);
        localStorage.setItem(saveKey, json);
    }
    function noReplace(key, value) {
        return value;
    }
    const keyPreferences = "colorful_stagle_prefs";
    SaveLoad.Prefs = (_a = LoadGeneric(keyPreferences, Preferences.reviver)) !== null && _a !== void 0 ? _a : new Preferences([], false, false, characters[20]);
    function SavePrefs() { Save(keyPreferences, SaveLoad.Prefs, Preferences.replacer); }
    SaveLoad.SavePrefs = SavePrefs;
    const keyCurrentRound = "colorful_stagle_round";
    function SaveCurrentRound(data) {
        Save(keyCurrentRound, data, noReplace);
    }
    SaveLoad.SaveCurrentRound = SaveCurrentRound;
    function LoadSavedRound() {
        return LoadGeneric(keyCurrentRound, noReplace);
    }
    SaveLoad.LoadSavedRound = LoadSavedRound;
})(SaveLoad || (SaveLoad = {}));
let Prefs = SaveLoad.Prefs;
