import Swal from "sweetalert2";

const newSheetPrompt = async () => {
    const { value } = await Swal.fire({
        title: 'New Sheet',
        html: `
        <div class="flex justify-center">
            <div>
                <div>
                    rows
                </div>
                <div>
                    <input id="prompt-table-rows" type="number" min="2" max="50" value="5" class="swal2-input" placeholder="Row">
                </div>
            </div>
            <div>
                <div>
                    Columns
                </div>
                <div>
                    <input id="prompt-table-cols" type="number" min="2" max="50" value="5" class="swal2-input" placeholder="Column">
                </div>
            </div>
        </div>
        `,
        focusConfirm: false,
        confirmButtonText: 'Confirm',
            preConfirm: () => {
            const rows = parseInt(document.getElementById('prompt-table-rows').value);
            const cols = parseInt(document.getElementById('prompt-table-cols').value);
            if (!rows || !cols) {
                Swal.showValidationMessage('Incorrect Input');
                return;
            }
            if (rows <= 1 || cols <= 1) {
                Swal.showValidationMessage('Minimum rows and columns are 2');
                return;
            }
            return { rows, cols };
        }
    });
    return value
}

export default newSheetPrompt