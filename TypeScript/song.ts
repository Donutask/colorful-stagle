class Song {
    id: number;
    displayName: string;
    pronunciation: string;
    japaneseName: string;
    japanesePronunciation: string;
    unit: Unit;
    assetbundleName: string;

    constructor(id: number, name: string, pronunciation: string, japaneseName: string, japanesePronunciation: string, unit: string, assetbundleName: string) {
        this.id = id;
        this.unit = unit as Unit;
        this.displayName = name;
        this.pronunciation = pronunciation;
        this.assetbundleName = assetbundleName;
        this.japaneseName = japaneseName;
        this.japanesePronunciation = japanesePronunciation;
    }

    public GetUnitDisplayName() {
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
                return "Other"
        }
    }

    public GetUnitAbbreviatedName() {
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
                return "other"
        }
    }

    // Artwork img
    public GetJacketURL() {
        // jacket ids need leading 0s
        let jacketId;
        if (this.id < 10) {
            jacketId = "00" + this.id;
        } else if (this.id < 100) {
            jacketId = "0" + this.id;
        } else {
            jacketId = this.id.toString();
        }
        return Game.jacketBaseURL + `jacket_s_${jacketId}/jacket_s_${jacketId}.webp`
    }

    // Short excerpt of the song
    public GetAudioURL() {
        return Game.musicBaseURL + `${this.assetbundleName}/${this.assetbundleName}_short.mp3`;
    }

    public GetUnitIconHTML() {
        return `<img class='unitIcon' src='Images/unit_icons/${this.unit}.svg'>`;
    }

    GetJapaneseHTML() {
        let japanese = "";
        // Show japanese title, if it exists (some songs exclusive to en) and it is distinct.
        // Hiding the title is done through css
        if (this.japaneseName != "" && this.japaneseName != this.displayName) {
            let innerRuby = "";
            if (this.japanesePronunciation != null && (this.japaneseName != this.japanesePronunciation)) {
                innerRuby = `<rp>(</rp><rt>${this.japanesePronunciation}</rt><rp>)</rp>`
            }
            let markupName = ""
            if (innerRuby) {
                markupName = "<ruby lang='ja'>" + this.japaneseName + innerRuby + "</ruby>"
            } else {
                markupName = this.japaneseName;
            }

            japanese = " <i class=japaneseSongName>「" + markupName + "」</i>"
        }

        return japanese;
    }

    public GetSongLabelHTML() {
        return this.GetUnitIconHTML() + this.displayName + this.GetJapaneseHTML();
    }
}

// Band/group
// These are the internal names used in musicTags.json files
enum Unit {
    all = "all",
    other = "other",
    vocaloid = "vocaloid",
    idol = "idol",
    street = "street",
    theme_park = "theme_park",
    light_music_club = "light_music_club",
    school_refusal = "school_refusal"
}