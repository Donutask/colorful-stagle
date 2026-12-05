"use strict";
var ChoicesManager;
(function (ChoicesManager) {
    ChoicesManager.songChoicesElement = document.getElementById('choices');
    let choiceList;
    function MakeChoices() {
        choiceList = [];
        songs.forEach(song => {
            choiceList.push({
                value: song.id,
                label: song.GetSongLabelHTML(),
                customProperties: {
                    title: song.displayName,
                    unit: song.GetUnitDisplayName(),
                    unitId: song.unit,
                    pronunciation: song.pronunciation,
                    abbreviation: song.GetUnitAbbreviatedName(),
                    japanese: song.japanesePronunciation,
                },
            });
        });
        ChoicesManager.choices = new Choices(ChoicesManager.songChoicesElement, {
            choices: choiceList,
            searchFields: ['customProperties.pronunciation', 'customProperties.unit', 'customProperties.title', 'customProperties.abbreviation', 'customProperties.japanese'],
            searchResultLimit: -1,
            searchPlaceholderValue: "Search for a song",
            placeholderValue: "No song selected",
            sorter: sortByLabel,
            shouldSort: true,
            allowHTML: true,
            position: "top"
        });
        ChoicesManager.songChoicesElement.addEventListener("change", () => {
            Game.guessButton.innerHTML = "Guess";
        });
        ChoicesManager.songChoicesElement.value = "";
    }
    document.addEventListener("DOMContentLoaded", MakeChoices);
    function FilterChoicesToUnits(units) {
        if (ChoicesManager.choices == null) {
            return;
        }
        if (units == null || units.length <= 0) {
            return;
        }
        let filteredChoices = choiceList.filter((c) => units.includes(c.customProperties.unitId));
        ChoicesManager.choices.clearChoices(true, true);
        ChoicesManager.choices.setChoices(filteredChoices);
        ChoicesManager.songChoicesElement.value = "";
    }
    ChoicesManager.FilterChoicesToUnits = FilterChoicesToUnits;
    function ResetChoices() {
        if (ChoicesManager.choices == null) {
            return;
        }
        ChoicesManager.choices.clearChoices(true, true);
        ChoicesManager.choices.setChoices(choiceList);
        ChoicesManager.songChoicesElement.value = "";
    }
    ChoicesManager.ResetChoices = ResetChoices;
    function GetSongLabelFromId(songId) {
        let choice = choiceList.find(({ value }) => value == songId);
        if (choice == undefined) {
            return null;
        }
        else {
            return choice.label;
        }
    }
    ChoicesManager.GetSongLabelFromId = GetSongLabelFromId;
    const sortByLabel = (a, b) => {
        const labelA = a.label.split(">")[1];
        const labelB = b.label.split(">")[1];
        const aLetter = startsWithLetter(labelA);
        const bLetter = startsWithLetter(labelB);
        if (aLetter !== bLetter)
            return aLetter ? -1 : 1;
        return labelA.localeCompare(labelB, undefined, {
            sensitivity: 'base',
            numeric: true,
            ignorePunctuation: true,
        });
    };
    const startsWithLetter = (str) => /^\p{L}/u.test(str);
})(ChoicesManager || (ChoicesManager = {}));
