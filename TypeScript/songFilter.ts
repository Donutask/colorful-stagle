namespace SongFilter {
    const unitFilterDialogue = document.getElementById("unitFilterDialogue") as HTMLDialogElement;
    const unitFilterToggleAll = document.getElementById("unitFilterToggleAll") as HTMLInputElement;

    let toggleAllState: boolean;

    export function HasFilter(): boolean { return Prefs.unitFilter != null && Prefs.unitFilter.length > 0 };

    // Only songs from specific unit
    export function GetFilteredSongs(): Song[] {
        return songs.filter(({ unit }) => Prefs.unitFilter.includes(unit));
    }

    export function OpenSongFilter() {
        toggleAllState = Prefs.unitFilter.length > 0;
        unitFilterToggleAll.checked = !toggleAllState;

        const checkboxes = document.getElementsByName('unitFilter');

        checkboxes.forEach(checkbox => {
            const element = checkbox as HTMLInputElement;
            if (Prefs.unitFilter == null || Prefs.unitFilter.length <= 0 || Prefs.unitFilter.includes(element.value as Unit)) {
                element.checked = true;
            } else {
                element.checked = false;
            }
        });
        unitFilterDialogue.showModal();
    }

    export function CloseSongFilter() {
        const checkboxes = document.getElementsByName('unitFilter');

        Prefs.unitFilter = [];
        let checkedCount = 0;
        checkboxes.forEach(checkbox => {
            const element = checkbox as HTMLInputElement;
            if (element.checked) {
                Prefs.unitFilter.push(element.value as Unit);
                checkedCount++;
            }
        });

        if (checkedCount <= 0) {
            alert("Please select at least one unit.");
            return;
        }

        if (Prefs.unitFilter.length > 0) {
            if (Prefs.unitFilter.length == 1 && Prefs.unitFilter[0] == Unit.other) {
                // Exclude mixed songs from those not by the main groups
            } else {
                Prefs.unitFilter.push(Unit.all);
            }

            // All filters on, so not actually filtering
            if (Prefs.unitFilter.length >= 8) {
                Prefs.unitFilter = [];
            }
        }

        SaveLoad.SavePrefs();

        unitFilterDialogue.close();
    }
    export function SongFilterToggleAll() {
        const checkboxes = document.getElementsByName('unitFilter');

        checkboxes.forEach(checkbox => {
            const element = checkbox as HTMLInputElement;
            element.checked = toggleAllState;
        });

        toggleAllState = !toggleAllState;
    }
}