"use strict";
var SongFilter;
(function (SongFilter) {
    const unitFilterDialogue = document.getElementById("unitFilterDialogue");
    const unitFilterToggleAll = document.getElementById("unitFilterToggleAll");
    let toggleAllState;
    function HasFilter() { return Prefs.unitFilter != null && Prefs.unitFilter.length > 0; }
    SongFilter.HasFilter = HasFilter;
    ;
    function GetFilteredSongs() {
        return songs.filter(({ unit }) => Prefs.unitFilter.includes(unit));
    }
    SongFilter.GetFilteredSongs = GetFilteredSongs;
    function OpenSongFilter() {
        toggleAllState = Prefs.unitFilter.length > 0;
        unitFilterToggleAll.checked = !toggleAllState;
        const checkboxes = document.getElementsByName('unitFilter');
        checkboxes.forEach(checkbox => {
            const element = checkbox;
            if (Prefs.unitFilter == null || Prefs.unitFilter.length <= 0 || Prefs.unitFilter.includes(element.value)) {
                element.checked = true;
            }
            else {
                element.checked = false;
            }
        });
        unitFilterDialogue.showModal();
    }
    SongFilter.OpenSongFilter = OpenSongFilter;
    function CloseSongFilter() {
        const checkboxes = document.getElementsByName('unitFilter');
        Prefs.unitFilter = [];
        let checkedCount = 0;
        checkboxes.forEach(checkbox => {
            const element = checkbox;
            if (element.checked) {
                Prefs.unitFilter.push(element.value);
                checkedCount++;
            }
        });
        if (checkedCount <= 0) {
            alert("Please select at least one unit.");
            return;
        }
        if (Prefs.unitFilter.length > 0) {
            if (Prefs.unitFilter.length == 1 && Prefs.unitFilter[0] == Unit.other) {
            }
            else {
                Prefs.unitFilter.push(Unit.all);
            }
            if (Prefs.unitFilter.length >= 8) {
                Prefs.unitFilter = [];
            }
        }
        SaveLoad.SavePrefs();
        unitFilterDialogue.close();
    }
    SongFilter.CloseSongFilter = CloseSongFilter;
    function SongFilterToggleAll() {
        const checkboxes = document.getElementsByName('unitFilter');
        checkboxes.forEach(checkbox => {
            const element = checkbox;
            element.checked = toggleAllState;
        });
        toggleAllState = !toggleAllState;
    }
    SongFilter.SongFilterToggleAll = SongFilterToggleAll;
})(SongFilter || (SongFilter = {}));
