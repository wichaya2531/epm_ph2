import Swal from "sweetalert2"

const Spreadsheet = ({
    sheetNum,
    spreadSheets,
    sheetMenu,
    emptyCell,
    setSpreadSheets,
    setCellMenu,
    setSheetMenu,
}) => {
    const handleContextMenu = (e, rowIndex, colIndex) => { // right click
        setCellMenu({
            visible: true,
            x: e.pageX,
            y: e.pageY,
            rowIndex,
            colIndex
        })
        e.preventDefault()
    }
    return (
            <div className="w-full border border-gray-200">
                {spreadSheets.length > 0
                ?
                <table className="w-fit">
                    {spreadSheets[sheetNum].map((row, rowIndex) => {
                        return (
                            <tr className="m-0 p-0">
                                {row.map((col, colIndex) => {
                                    return (
                                        <td className={`m-0 p-0 border-solid border-gray-200 border
                                        ${rowIndex===0 && "border-t-black"}
                                        ${colIndex===0 && "border-l-black"}
                                        ${rowIndex===[...spreadSheets][sheetNum].length-1 && "border-b-black"}
                                        ${colIndex===row.length - 1 && "border-r-black"}
                                        `}>
                                            <textarea
                                            className="m-0 resize"
                                            style={{width: `${col.width}px`, height: `${col.height}px`}}
                                            onClick={(e)=>{
                                                setSpreadSheets(prevSpreadSheets => [...prevSpreadSheets].map((spreadSheet, index) => index===sheetNum
                                                ?
                                                spreadSheet.map((newRow, newRowIndex) => newRow.map((newCol, newColIndex) => {
                                                    const height = e.target.offsetHeight
                                                    const width = e.target.offsetWidth
                                                    if(rowIndex===newRowIndex) {
                                                        newCol.height = height
                                                    }
                                                    if(colIndex === newColIndex) {
                                                        newCol.width = width
                                                    }
                                                    return newCol
                                                }))
                                                :
                                                spreadSheet))
                                            }}
                                            value={col.cell}
                                            onChange={(e)=> {
                                                setSpreadSheets(prevSpreadSheets => [...prevSpreadSheets].map((spreadSheet, index) => index === sheetNum
                                                ?
                                                spreadSheet.map((newRow, newRowIndex) => rowIndex === newRowIndex
                                                    ?
                                                        newRow.map((newCol, newColIndex) => colIndex === newColIndex
                                                        ?
                                                            {...newCol, "cell": e.target.value}
                                                        : newCol)  
                                                    : newRow)
                                                : spreadSheet)
                                                )
                                        }}
                                            onContextMenu={(e) => handleContextMenu(e, rowIndex, colIndex)}
                                            />
                                        </td>
                                    )
                                })}
                            </tr>
                        )
                    })}
                </table>
                :
                <div className="w-full h-32 flex justify-center items-center">
                    <button className="bg-green-400 py-2 px-4 rounded-3xl transition-all h-fit hover:py-3 hover:px-5 hover:bg-green-500 font-bold"
                    onClick={async (e) => {
                        setSheetMenu(prevSheetMenu => ({...prevSheetMenu, "visible": false}))
                        const { value } = await Swal.fire({
                            title: 'New Sheet',
                            html: `
                            <div class="flex justify-center">
                                <div>
                                    <div>
                                        Rows
                                    </div>
                                    <div>
                                        <input id="prompt-table-rows" type="number" min="1" max="50" value="5" class="swal2-input" placeholder="Row">
                                    </div>
                                </div>
                                <div>
                                    <div>
                                        Columns
                                    </div>
                                    <div>
                                        <input id="prompt-table-cols" type="number" min="1" max="50" value="5" class="swal2-input" placeholder="Column">
                                    </div>
                                </div>
                            </div>
                            `,
                            focusConfirm: false,
                            confirmButtonText: 'Confirm',
                                preConfirm: () => {
                                const rows = parseInt(document.getElementById('prompt-table-rows').value);
                                const cols = parseInt(document.getElementById('prompt-table-cols').value);
                                if (!rows || !cols || rows < 1 || cols < 1) {
                                    Swal.showValidationMessage('Incorrect Input');
                                    return;
                                }
                                return { rows, cols };
                            }
                        });
                        if (value) {
                            setSpreadSheets(prevSpreadSheets => [
                                ...prevSpreadSheets.slice(0, sheetMenu["spreadSheetIndex"]+1),
                                Array.from({length: value.rows}, (_, i) => Array.from({length: value.cols}, (_, j) => emptyCell({}))),
                                ...prevSpreadSheets.slice(sheetMenu["spreadSheetIndex"]+1)
                            ])
                        }
                    }}
                    >
                        Create a Sheet now
                    </button>
                </div>
                }
            </div>
    )
}

export const CellMenu = ({
    sheetNum,
    cellMenu,
    columnLength,
    setCellMenu,
    setSpreadSheets,
    setColumnLength,
    emptyCell,
}) => {

    const InsertColBefore = () => (
        <button
        className="text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200 rounded-t-md"
        onClick={()=>{
            setSpreadSheets(prevSpreadSheets => [...prevSpreadSheets].map((spreadSheet, index) => index === sheetNum
            ?
            spreadSheet.map((newRow, newRowIndex) => [
                ...newRow.slice(0, cellMenu.colIndex),
                emptyCell({height: [...spreadSheet][newRowIndex][cellMenu.colIndex].height}),
                ...newRow.slice(cellMenu.colIndex)
            ])
            :
            spreadSheet
            ))
            setCellMenu(prevCellMenu => ({...prevCellMenu, "visible": false}))
            setColumnLength(prevColumnLength => prevColumnLength + 1)
        }}
        >
            Insert column before
        </button>
    )
    const InsertColAfter = () => (
        <button
        className="text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200"
        onClick={()=>{
            setSpreadSheets(prevSpreadSheets => [...prevSpreadSheets].map((spreadSheet, index) => index === sheetNum
            ?
            spreadSheet.map((newRow, newRowIndex) => [
                ...newRow.slice(0, cellMenu.colIndex+1),
                emptyCell({height: [...spreadSheet][newRowIndex][cellMenu.colIndex].height}),
                ...newRow.slice(cellMenu.colIndex+1)
            ])
            :
            spreadSheet
            ))
            setCellMenu(prevCellMenu => ({...prevCellMenu, "visible": false}))
            setColumnLength(prevColumnLength => prevColumnLength + 1)
        }}
        >
            Insert column after
        </button>
    )
    const InsertRowBefore = () => (
        <button
        className="text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200"
        onClick={()=>{
            setSpreadSheets(prevSpreadSheets => prevSpreadSheets.map((spreadSheet, index) => index === sheetNum
            ?
            [...spreadSheet.slice(0, cellMenu.rowIndex), Array.from({length: columnLength}, (_, i) => emptyCell({width: [...spreadSheet][cellMenu.rowIndex][i].width})), ...spreadSheet.slice(cellMenu.rowIndex)]
            :
            spreadSheet
            ))
            setCellMenu(prevCellMenu => ({...prevCellMenu, "visible": false}))
        }}
        >
            Insert row before
        </button>
    )
    const InsertRowAfter = () => (
        <button
        className="text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200"
        onClick={()=>{
            setSpreadSheets(prevSpreadSheets => prevSpreadSheets.map((spreadSheet, index) => index === sheetNum
            ?
            [...spreadSheet.slice(0, cellMenu.rowIndex+1), Array.from({length: columnLength}, (_, i) => emptyCell({width: [...spreadSheet][cellMenu.rowIndex][i].width})), ...spreadSheet.slice(cellMenu.rowIndex+1)]
            :
            spreadSheet
            ))
            setCellMenu(prevCellMenu => ({...prevCellMenu, "visible": false}))
        }}
        >
            Insert row after
        </button>
    )
    const DeleteCol = () => (
        <button
        className="text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200"
        onClick={()=>{
            setSpreadSheets(prevSpreadSheets => prevSpreadSheets.map((spreadSheet, index) => index === sheetNum
            ?
            [...spreadSheet].map((newRow, newRowIndex) => newRow.filter((_, i) => i !== cellMenu.colIndex))
            :
            spreadSheet
            ))
            setCellMenu(prevCellMenu => ({...prevCellMenu, "visible": false}))
            setColumnLength(prevColumnLength => prevColumnLength - 1)
        }}
        >
            Delete column
        </button>
    )
    const DeleteRow = () => (
        <button
        className="text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200 rounded-b-md"
        onClick={()=>{
            setSpreadSheets(prevSpreadSheets => prevSpreadSheets.map((spreadSheet, index) => index === sheetNum
            ?
            [...spreadSheet].filter((_, i) => i !== cellMenu.rowIndex)
            :
            spreadSheet
            ))
            setCellMenu(prevCellMenu => ({...prevCellMenu, "visible": false}))
        }}
        >
            Delete row
        </button>
    )
    return (
        <div className={`flex flex-col w-80 bg-white border border-gray-700 fixed z-9999 rounded-md ${cellMenu.visible?"":"hidden"}`}
        style={{
            top: `${cellMenu.y}px`,
            left: `${cellMenu.x}px`
        }}
        >
            <div
            className={`flex flex-col text-left`}
            >
                <InsertColBefore/>
                <InsertColAfter/>
                <InsertRowBefore/>
                <InsertRowAfter/>
                <DeleteCol/>
                <DeleteRow/>
            </div>
        </div>
    )
}

export default Spreadsheet