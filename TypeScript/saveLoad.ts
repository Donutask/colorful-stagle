
type Replacer = (replacerKey: string, replacerValue: any) => any

class Preferences {
    constructor(
        public unitFilter: Unit[],
        public japaneseSongNames: boolean,
        public japaneseInterface: boolean,
        public showRuby: boolean,
        // Character ID for theming
        public chosenCharacter: Character,
    ) {
    }

    static replacer(key: string, value: any) {
        if (key == "chosenCharacter") {
            return (value as Character).characterId;
        }

        return value;
    }
    static reviver(key: string, value: any) {
        if (key == "chosenCharacter") {
            let c = characters.find(({ characterId }) => characterId == parseInt(value));
            return c;
        }

        return value;
    }
}


class RoundData {
    constructor(
        // List of song ids guessed this round
        public guesses: number[],
        // Correct song id (no cheating!)
        public songID: number,
        // True: success, or in progress. False: used all guesses and didn't get right
        public failed: boolean,
        // False: daily mode
        public isUnlimited: boolean
    ) { };
}

namespace SaveLoad {
    function LoadGeneric<Type>(key: string, reviver: Replacer): Type | null {
        let stored = localStorage.getItem(key);
        if (stored) {
            try {
                // console.log(stored);
                let parsed = JSON.parse(stored, reviver)
                // console.log(parsed);

                return parsed as Type;
            } catch {
                return null;
            }
        } else {
            return null;
        }
    }

    function Save(saveKey: string, saveValue: any, replacer: Replacer) {
        let json = JSON.stringify(saveValue, replacer);
        localStorage.setItem(saveKey, json);
    }
    function noReplace(key: string, value: any) {
        return value;
    }

    const keyPreferences = "colorful_stagle_prefs";
    export let Prefs: Preferences = LoadGeneric<Preferences>(keyPreferences, Preferences.reviver) ?? new Preferences([], false, false, false, characters[20]);
    export function SavePrefs() { Save(keyPreferences, Prefs, Preferences.replacer); }

    const keyCurrentRound = "colorful_stagle_round";
    export function SaveCurrentRound(data: RoundData) {
        Save(keyCurrentRound, data, noReplace);
    }
    export function LoadSavedRound(): RoundData | null {
        return LoadGeneric<RoundData>(keyCurrentRound, noReplace);
    }
}

let Prefs = SaveLoad.Prefs;
