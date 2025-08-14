import Swal, { resolve } from "sweetalert2";
import newSheet from "./NewSheet";

const SheetSelection = ({
    spreadSheets,
    sheetNum,
    setSheetMenu,
    setSheetNum,
}) => {
    const handleContextMenu = (e, spreadSheetIndex) => {
        setSheetMenu({
            visible: true,
            x: e.pageX,
            y: e.pageY,
            spreadSheetIndex,
        })
        e.preventDefault()
    }

    return (
        spreadSheets.length > 0 && <div className="flex w-full">
            {spreadSheets.map((spreadSheet, spreadSheetIndex) => (
                <button
                className={`py-2 px-4 border-y border-solid border-blue-400 w-full
                ${sheetNum===spreadSheetIndex ? "bg-blue-300" : "bg-blue-100"}
                ${spreadSheetIndex===0 && "rounded-tl-xl border-l"}
                ${spreadSheetIndex===spreadSheets.length-1 && "rounded-tr-xl border-r"}
                `}
                onContextMenu={(e) => handleContextMenu(e, spreadSheetIndex)}
                onClick={(e)=>{
                    sheetNum!==spreadSheetIndex && setSheetNum(spreadSheetIndex)
                }}
                >
                    {`Sheet ${spreadSheetIndex + 1}`}
                </button>
            ))}
        </div>
    )
}

export const SheetMenu = ({
    sheetMenu,
    sheetNum,
    emptyCell,
    setSheetMenu,
    setSheetNum,
    setSpreadSheets,
}) => {
    return (
        <div className={`flex flex-col bg-white border border-gray-700 fixed z-10 rounded-md ${sheetMenu.visible?"":"hidden"}`}
        style={{
            top: `${sheetMenu["y"]}px`,
            left: `${sheetMenu["x"]}px`
        }}
        >
            <button
            className="text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200 rounded-t-md"
            onClick={async ()=>{
                setSheetMenu(prevSheetMenu => ({...prevSheetMenu, "visible": false}))
                const value = await newSheet()
                if (value) {
                    setSpreadSheets(prevSpreadSheets => [
                        ...prevSpreadSheets.slice(0, sheetMenu["spreadSheetIndex"]),
                        Array.from({length: value.rows}, (_, i) => Array.from({length: value.cols}, (_, j) => ({...emptyCell({}), "is_selected": (i===0&&j===0)}))),
                        ...prevSpreadSheets.slice(sheetMenu["spreadSheetIndex"])
                    ])
                    setSheetNum(sheetMenu["spreadSheetIndex"])
                }
            }}
            >
                {`Add new sheet before`}
            </button>
            <button
            className="text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200 rounded-t-md"
            onClick={async ()=>{
                setSheetMenu(prevSheetMenu => ({...prevSheetMenu, "visible": false}))
                const value = await newSheet()
                if (value) {
                    setSpreadSheets(prevSpreadSheets => [
                        ...prevSpreadSheets.slice(0, sheetMenu["spreadSheetIndex"]+1),
                        Array.from({length: value.rows}, (_, i) => Array.from({length: value.cols}, (_, j) => ({...emptyCell({}), "is_selected": (i===0&&j===0)}))),
                        ...prevSpreadSheets.slice(sheetMenu["spreadSheetIndex"]+1)
                    ])
                    setSheetNum(sheetMenu["spreadSheetIndex"]+1)
                }
            }}
            >
                {`Add new sheet after`}
            </button>
            <button
            className="text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200 rounded-t-md"
            onClick={async (e) => {
                setSheetMenu(prevSheetMenu => ({...prevSheetMenu, "visible": false}))
                const { value } = await Swal.fire({
                    title: `Are you sure to delete Sheet ${sheetMenu["spreadSheetIndex"] + 1}`,
                    focusConfirm: false,
                    confirmButtonText: 'Confirm',
                })
                if (value) {
                    setSpreadSheets(prevSpreadSheets => prevSpreadSheets.filter((spreadSheet, spreadSheetIndex) => spreadSheetIndex !== sheetMenu["spreadSheetIndex"]))
                }
            }}
            >
                {`Delete Sheet ${sheetMenu["spreadSheetIndex"] + 1}`}
            </button>
        </div>
    )
}

export default SheetSelection