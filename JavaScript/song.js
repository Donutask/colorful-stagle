"use strict";
class Song {
    constructor(id, name, pronunciation, japaneseName, japanesePronunciation, unit, assetbundleName) {
        this.id = id;
        this.unit = unit;
        this.displayName = name;
        this.pronunciation = pronunciation;
        this.assetbundleName = assetbundleName;
        this.japaneseName = japaneseName;
        this.japanesePronunciation = japanesePronunciation;
    }
    GetUnitDisplayName() {
        switch (this.unit) {
            case Unit.vocaloid:
                return "Virtual Singer";
            case Unit.idol:
                return "More More Jump";
            case Unit.street:
                return "Vivid Bad Squad";
            case Unit.theme_park:
                return "Wonderlands X Showtime";
            case Unit.light_music_club:
                return "Leo/need";
            case Unit.school_refusal:
                return "Nightcord at 25:00";
            case Unit.all:
                return "All";
            default:
                return "Other";
        }
    }
    GetUnitAbbreviatedName() {
        switch (this.unit) {
            case Unit.vocaloid:
                return "vs";
            case Unit.idol:
                return "mmj";
            case Unit.street:
                return "vbs";
            case Unit.theme_park:
                return "wxs";
            case Unit.light_music_club:
                return "ln";
            case Unit.school_refusal:
                return "n25";
            case Unit.all:
                return "all";
            default:
                return "other";
        }
    }
    GetJacketURL() {
        let jacketId;
        if (this.id < 10) {
            jacketId = "00" + this.id;
        }
        else if (this.id < 100) {
            jacketId = "0" + this.id;
        }
        else {
            jacketId = this.id.toString();
        }
        return Game.jacketBaseURL + `jacket_s_${jacketId}/jacket_s_${jacketId}.webp`;
    }
    GetAudioURL() {
        return Game.musicBaseURL + `${this.assetbundleName}/${this.assetbundleName}_short.mp3`;
    }
    GetUnitIconHTML() {
        return `<img class='unitIcon' src='Images/unit_icons/${this.unit}.svg'>`;
    }
    GetJapaneseHTML() {
        let japanese = "";
        if (this.japaneseName != "" && this.japaneseName != this.displayName) {
            let innerRuby = "";
            if (this.japanesePronunciation != null && (this.japaneseName != this.japanesePronunciation)) {
                innerRuby = `<rp>(</rp><rt>${this.japanesePronunciation}</rt><rp>)</rp>`;
            }
            let markupName = "";
            if (innerRuby) {
                markupName = "<ruby lang='ja'>" + this.japaneseName + innerRuby + "</ruby>";
            }
            else {
                markupName = this.japaneseName;
            }
            japanese = " <i class=japaneseSongName>「" + markupName + "」</i>";
        }
        return japanese;
    }
    GetSongLabelHTML() {
        return this.GetUnitIconHTML() + this.displayName + this.GetJapaneseHTML();
    }
}
var Unit;
(function (Unit) {
    Unit["all"] = "all";
    Unit["other"] = "other";
    Unit["vocaloid"] = "vocaloid";
    Unit["idol"] = "idol";
    Unit["street"] = "street";
    Unit["theme_park"] = "theme_park";
    Unit["light_music_club"] = "light_music_club";
    Unit["school_refusal"] = "school_refusal";
})(Unit || (Unit = {}));
