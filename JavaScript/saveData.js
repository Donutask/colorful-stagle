"use strict";
class SaveData {
    constructor(currentRound, chosenCharacter, unitFilter) {
        this.currentRound = currentRound;
        this.chosenCharacter = chosenCharacter;
        this.unitFilter = unitFilter;
    }
}
class RoundData {
    constructor(guesses, songID, isUnlimited) {
        this.guesses = guesses;
        this.songID = songID;
        this.isUnlimited = isUnlimited;
    }
    ;
}
