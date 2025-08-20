import Swal, { resolve } from "sweetalert2";
import newSheetPrompt from "./NewSheet";

const SheetSelection = ({
    state,
    dispatch,
}) => {
    const handleContextMenu = (e, sheetIndex) => {
        dispatch({
            type: 'UPDATE_SHEET_MENU',
            payload: {
                visible: true,
                x: e.pageX,
                y: e.pageY,
                sheet_index: sheetIndex,
            }
        })
        dispatch({ type: "HIDE_CELL_MENU" })
        e.preventDefault()
    }

    const { spreadsheets, current_sheet_index } = state

    return (
        spreadsheets.length > 0 && current_sheet_index!==null && <div className="flex w-full">
            {spreadsheets.map((_, spreadSheetIndex) => (
                <button
                className={`py-2 px-4 border-y border-solid border-blue-400 w-full hover:bg-blue-400 transition-all
                ${current_sheet_index===spreadSheetIndex ? "bg-blue-300" : "bg-blue-100"}
                ${spreadSheetIndex===0 && "rounded-tl-xl border-l"}
                ${spreadSheetIndex===spreadsheets.length-1 && "rounded-tr-xl border-r"}
                `}
                onContextMenu={(e) => handleContextMenu(e, spreadSheetIndex)}
                onClick={(e)=>{
                    state.current_sheet_index!==spreadSheetIndex && dispatch({
                        type: "SET_CURRENT_INDEX",
                        payload: {
                            sheet_index: spreadSheetIndex,
                        }
                    })
                }}
                >
                    {`Sheet ${spreadSheetIndex + 1}`}
                </button>
            ))}
        </div>
    )
}

export const SheetMenu = ({
    state,
    dispatch,
}) => {
    const {sheet_menu} = state
    return (
        <div className={`flex flex-col bg-white border border-gray-700 fixed z-10 border border-gray-200 rounded-md ${sheet_menu.visible?"":"hidden"}`}
        style={{
            top: `${sheet_menu.y}px`,
            left: `${sheet_menu.x}px`
        }}
        >
            <button
            className="text-left px-4 py-1 transition-all hover:bg-gray-100 border-y border-gray-200"
            onClick={async ()=>{
                dispatch({ type: "HIDE_SHEET_MENU" })
                const { height, width } = await newSheetPrompt()
                if (height && width) {
                    dispatch({
                        type: "INSERT_SHEET",
                        payload: {
                            after: false,
                            height,
                            width,
                        },
                    })
                }
            }}
            >
                {`Add new sheet before`}
            </button>
            <button
            className="text-left px-4 py-1 transition-all hover:bg-gray-100 border-y border-gray-200"
            onClick={async ()=>{
                dispatch({ type: "HIDE_SHEET_MENU" })
                const { height, width } = await newSheetPrompt()
                if (height && width) {
                    dispatch({
                        type: "INSERT_SHEET",
                        payload: {
                            after: true,
                            height,
                            width,
                        },
                    })
                }
            }}
            >
                {`Add new sheet after`}
            </button>
            <button
            className="text-left px-4 py-1 transition-all hover:bg-gray-100 border-y border-gray-200"
            onClick={async (e) => {
                dispatch({ type: "HIDE_SHEET_MENU" })
                const { value } = await Swal.fire({
                    title: `Are you sure to delete Sheet ${sheet_menu.sheet_index + 1}`,
                    focusConfirm: false,
                    confirmButtonText: 'Confirm',
                })
                if (value) {
                    const { sheet_index } = sheet_menu
                    dispatch({
                        type: "DELETE_SHEET",
                        payload: {
                            sheet_index,
                        },
                    })
                }
            }}
            >
                {`Delete Sheet ${sheet_menu.sheet_index + 1}`}
            </button>
        </div>
    )
}

export default SheetSelection