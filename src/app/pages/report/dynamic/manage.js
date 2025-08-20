import Swal from "sweetalert2"
import { getBoundingBox, getRectangleInfo, hasOnlyOneRectangle } from "./utils"

const initialSheetMenu = {
    visible: false,
    x: 0,
    y: 0,
    sheet_index: 0,
}

export const reducer = (state, action) => {
    const {
        latest_selected_cell,
        current_sheet_index,
        cell_menu,
        sheet_menu,
        spreadsheets,
        dragging_cell,
    } = state

    const { payload={} } = action
    const { height, width, row_index, col_index, sheet_index, e } = payload
    switch (action.type) {
        case "SET_CURRENT_SHEET_INDEX":
            return {
                ...state,
                current_sheet_index: sheet_index
            }
        // CELL_MENU
        case "HIDE_CELL_MENU":
            return {
                ...state,
                cell_menu: {
                    ...cell_menu,
                    visible: false
                },
            }
        case 'SHOW_CELL_MENU':
            return {
                ...state,
                cell_menu: {
                    ...cell_menu,
                    visible: true
                },
            }
        // SHEET_MENU
        case 'HIDE_SHEET_MENU':
            return {
                ...state,
                sheet_menu: {
                    ...sheet_menu,
                    visible: false
                },
            }
        case 'SHOW_SHEET_MENU':
            return {
                ...state,
                sheet_menu: {
                    ...sheet_menu,
                    visible: true
                },
            }
        case 'UPDATE_CELL_MENU':
            return {
                ...state,
                cell_menu:{
                    ...cell_menu,
                    ...Object.fromEntries(
                        Object.entries(payload).filter(([_, value]) => (value !== null && value !== undefined))
                    ),
                }
            }
        case 'UPDATE_SHEET_MENU':
            return {
                ...state,
                sheet_menu: {
                    ...sheet_menu,
                    ...Object.fromEntries(
                        Object.entries(payload).filter(([_, value]) => (value !== null && value !== undefined))
                    ),
                }
            }
        // CELL_ACTION
        case 'RIGHT_CLICK_ON_CELL':
            console.log(spreadsheets)
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0, current_sheet_index),
                    spreadsheets[current_sheet_index].map((row, rowIndex) => row.map((col, colIndex)=>{
                        if(e.ctrlKey){
                            if(col_index===colIndex && row_index===rowIndex){
                                return {
                                    ...col,
                                    is_selected: true,
                                }
                            }
                            else {
                                return {
                                    ...col,
                                    is_selected: false,
                                }
                            }
                        }
                        else {
                            if(!spreadsheets[current_sheet_index][row_index][col_index].is_selected) {
                                return (col_index===colIndex && row_index===rowIndex) ? {
                                    ...col,
                                    is_selected: true,
                                } : {
                                    ...col,
                                    is_selected: false
                                }
                            }
                            else{
                                return col
                            }
                        }
                    })),
                    ...spreadsheets.slice(current_sheet_index + 1),
                ]
            }
        case "CLICK_ON_CELL":
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0, current_sheet_index),
                    spreadsheets[current_sheet_index].map((row, rowIndex) => row.map((col, colIndex)=>{
                        // select cell with shift
                        if(e.shiftKey){
                            const startRowIndex = Math.min(row_index, latest_selected_cell.row_index)
                            const startColIndex = Math.min(col_index, latest_selected_cell.col_index)
                            const endRowIndex = Math.max(row_index, latest_selected_cell.row_index)
                            const endColIndex = Math.max(col_index, latest_selected_cell.col_index)
                            if(
                                startRowIndex <= rowIndex &&
                                rowIndex < row_index + spreadsheets[current_sheet_index][endRowIndex][endColIndex].cell_expand_height &&
                                startColIndex <= colIndex &&
                                colIndex < col_index + spreadsheets[current_sheet_index][endRowIndex][endColIndex].cell_expand_width
                            ){
                                return {
                                    ...col,
                                    is_selected: true,
                                }
                            }
                            else{
                                return {
                                    ...col,
                                    is_selected: false,
                                }
                            }
                        }
                        // select cell with ctrl
                        else if(e.ctrlKey) {
                            if(
                                row_index <= rowIndex &&
                                rowIndex < row_index + spreadsheets[current_sheet_index][row_index][col_index].cell_expand_height &&
                                col_index <= colIndex &&
                                colIndex < col_index + spreadsheets[current_sheet_index][row_index][col_index].cell_expand_width
                            ) {
                                return {
                                    ...col,
                                    is_selected: !col.is_selected,
                                }
                            }
                            else {
                                return col
                            }
                        }
                        // select cell without control
                        else {
                            if(
                                row_index <= rowIndex &&
                                rowIndex < row_index + spreadsheets[current_sheet_index][row_index][col_index].cell_expand_height &&
                                col_index <= colIndex &&
                                colIndex < col_index + spreadsheets[current_sheet_index][row_index][col_index].cell_expand_width
                            ) {
                                return {
                                    ...col,
                                    is_selected: true,
                                }
                            }
                            else{
                                return {
                                    ...col,
                                    is_selected: false,
                                }
                            }
                        }
                    })),
                    ...spreadsheets.slice(current_sheet_index + 1),
                ],
                latest_selected_cell: {
                    row_index,
                    col_index,
                },
            }
        case "START_DRAG_ON_CELL":
            if(e.button===0) {
                return {
                    ...state,
                    dragging_cell: dragging_cell === null ? {
                        row_index,
                        col_index,
                    }: dragging_cell,
                    spreadsheets: [
                        ...spreadsheets.slice(0, current_sheet_index),
                        spreadsheets[current_sheet_index].map((row, rowIndex) => row.map((col, colIndex) => {
                            return {
                                ...col,
                                is_selected: false,
                            }
                        })),
                        ...spreadsheets.slice(current_sheet_index + 1),
                    ]
                }
            }
            else {
                return state
            }
        case "DRAG_ON_CELL":
            if(dragging_cell) {
                const startRowIndex = Math.min(row_index, dragging_cell.row_index)
                const startColIndex = Math.min(col_index, dragging_cell.col_index)
                const endRowIndex = Math.max(row_index, dragging_cell.row_index)
                const endColIndex = Math.max(col_index, dragging_cell.col_index)
                return {
                    ...state,
                    spreadsheets: [
                        ...spreadsheets.slice(0, current_sheet_index),
                        spreadsheets[current_sheet_index].map((row, rowIndex) => row.map((col, colIndex) => {
                            if(
                                startRowIndex <= rowIndex &&
                                rowIndex < endRowIndex + spreadsheets[current_sheet_index][endRowIndex][endColIndex].cell_expand_height &&
                                startColIndex <= colIndex &&
                                colIndex < endColIndex + spreadsheets[current_sheet_index][endRowIndex][endColIndex].cell_expand_width
                            ) {
                                return {
                                    ...col,
                                    is_selected: true,
                                }
                            }
                            else {
                                return {
                                    ...col,
                                    is_selected: false,
                                }
                            }
                        })),
                        ...spreadsheets.slice(current_sheet_index + 1),
                    ]
                }
            }
            else {
                return state
            }
            
        case "STOP_DRAG_ON_CELL":
            return {
                ...state,
                dragging_cell: null,
            }
        case "INPUT_CHANGED":
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0 ,current_sheet_index),
                    [
                        ...spreadsheets[current_sheet_index].slice(0, row_index),
                        [
                            ...[...spreadsheets[current_sheet_index][row_index]].slice(0, col_index),
                            {
                                ...spreadsheets[current_sheet_index][row_index][col_index],
                                "cell": e.target.value
                            }
                            ,
                            ...[...spreadsheets[current_sheet_index][row_index]].slice(col_index + 1),
                        ],
                        ...spreadsheets[current_sheet_index].slice(row_index + 1),
                    ],
                    ...spreadsheets.slice(current_sheet_index + 1),
                ],
            }
        
        case "INSERT_SHEET":
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0, sheet_menu.sheet_index + payload.after ? 1 : 0),
                    Array.from({ length: height }, (
                        _,
                        i,
                    ) => Array.from({ length: width }, (
                        _,
                        j,
                    ) => ({
                            ...emptyCell({}),
                            is_selected: (i===0 && j===0)
                        })),
                    ),
                    ...spreadsheets.slice(sheet_menu.sheet_index + payload.after ? 1 : 0),
                ],
                current_sheet_index: sheet_menu.sheet_index + payload.after ? 1 : 0,
                sheet_menu: initialSheetMenu,
            }
        case "DELETE_SHEET":
            return {
                ...state,
                spreadsheets: spreadsheets.filter((_, index) => index !== sheet_index),
                current_sheet_index: current_sheet_index > spreadsheets.length - 2
                ?
                current_sheet_index===0
                    ?
                    null
                    :
                    spreadsheets.length - 2
                :
                current_sheet_index,
                sheet_menu: initialSheetMenu,
            }
        case "INSERT_COLUMN":
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0 , current_sheet_index),
                    spreadsheets[current_sheet_index].map((row, rowIndex)=>{
                        return row.splice(
                            col_index + payload.after ? 1 : 0,
                            0,
                            emptyCell({
                                height: row[0].height
                            })
                        )
                    }),
                    ...spreadsheets.slice(current_sheet_index + 1),
                ],
                cell_menu: {
                    ...cell_menu,
                    visible: false,
                },
            }
        case "INSERT_ROW":
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0 ,current_sheet_index),
                    spreadsheets[current_sheet_index].splice(
                        row_index + payload.after ? 1 : 0,
                        0,
                        Array.from({
                            length: spreadsheets[0][0].length
                        }, (_, i) => emptyCell({
                            width: spreadsheets[0][col_index].width
                        })),
                    ),
                    ...spreadsheets.slice(current_sheet_index + 1),
                ],
                cell_menu: {
                    ...cell_menu,
                    visible: false,
                },
            }
        case "DELETE_COLUMN":
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0 , current_sheet_index),
                    spreadsheets[current_sheet_index].map((row, _)=>{
                        return row.filter((_, i) => i === col_index)
                    }),
                    ...spreadsheets.slice(current_sheet_index + 1),
                ],
                cell_menu: {
                    ...cell_menu,
                    visible: false,
                },
            }
        case "DELETE_ROW":
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0 ,current_sheet_index),
                    spreadsheets[current_sheet_index].filter((_, i) => i === row_index),
                    ...spreadsheets.slice(current_sheet_index + 1),
                ],
                cell_menu: {
                    ...cell_menu,
                    visible: false,
                },
            }
        case "MERGE_CELLS":
            const rectangleInfo = getRectangleInfo(spreadsheets[current_sheet_index])
            const canMerge = hasOnlyOneRectangle(spreadsheets[current_sheet_index])
            if(canMerge) {
                return {
                    ...state,
                    spreadsheets: [
                        ...spreadsheets.slice(0 ,current_sheet_index),
                        spreadsheets[current_sheet_index].map((row, rowIndex) => row.map((col, colIndex)=>{
                            if (rowIndex === rectangleInfo.row && colIndex === rectangleInfo.col) {
                                return {
                                    ...col,
                                    cell_expand_width: rectangleInfo.width,
                                    cell_expand_height: rectangleInfo.height,
                                }
                            }
                            else if (
                                rectangleInfo.row <= rowIndex && rowIndex < rectangleInfo.row + rectangleInfo.height &&
                                rectangleInfo.col <= colIndex && colIndex < rectangleInfo.col + rectangleInfo.width
                            ) {
                                return {
                                    ...col,
                                    visible: false
                                }
                            }
                            else {
                                return col
                            }
                        })),
                        ...spreadsheets.slice(current_sheet_index + 1),
                    ],
                    cell_menu: {
                        ...cell_menu,
                        visible: false,
                    },
                }
            }
            else {
                const errorThai = "ไม่สามารถ Merge cell ได้"
                const errorEnglish = "Unable to merge cell"
                alert(`${errorThai}\n${errorEnglish}`)
                return {
                    ...state,
                    cell_menu: {
                        ...cell_menu,
                        visible: false,
                    }
                }
            }
        case "UNMERGE_CELLS":
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0, current_sheet_index),
                    spreadsheets[current_sheet_index].map((row, rowIndex) => row.map((col, colIndex)=>{
                        if(
                            col.is_selected
                        ) {
                            return {
                                ...col,
                                cell_expand_height: 1,
                                cell_expand_width: 1,
                                "visible": true,
                            }
                        }
                        else {
                            return col
                        }
                    })),
                    ...spreadsheets.slice(current_sheet_index + 1),
                ],
                cell_menu: {
                    ...cell_menu,
                    visible: false,
                },
            }
        case "SET_TEXT_ALIGN":
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0 ,current_sheet_index),
                    spreadsheets[current_sheet_index].map((row, rowIndex) => row.map((col, colIndex) => {
                        if(col.is_selected) {
                            return {
                                ...col,
                                text_align: payload.align.horizontal ?? col.text_align,
                                text_align_vertical: payload.align.vertical ?? col.text_align_vertical,
                            }
                        }
                        else {
                            return col
                        }
                    })),
                    ...spreadsheets.slice(current_sheet_index + 1),
                ],
            }
        case "SET_FONT_SIZE":
            return {
                ...state,
                spreadsheets: [
                    ...spreadsheets.slice(0 ,current_sheet_index),
                    spreadsheets[current_sheet_index].map((row, rowIndex) => row.map((col, colIndex) => {
                        if(col.is_selected) {
                            return {
                                ...col,
                                font_size: e.target.value,
                            }
                        }
                        else {
                            return col
                        }
                    })),
                    ...spreadsheets.slice(current_sheet_index + 1),
                ]
            }
        case "RESIZE_CELL":
            if(e.target.tagName==="DIV") {
                return {
                    ...state,
                    spreadsheets: [
                        ...spreadsheets.slice(0 ,current_sheet_index),
                        spreadsheets[current_sheet_index].map((row, rowIndex) => row.map((col, colIndex) => {
                            if(row_index === rowIndex && spreadsheets[current_sheet_index][row_index][col_index].cell_expand_height === 1) {
                                return {
                                    ...col,
                                    height: height ?? e.target.offsetHeight,
                                }
                            }
                            if(col_index === colIndex && spreadsheets[current_sheet_index][row_index][col_index].cell_expand_width === 1) {
                                return {
                                    ...col,
                                    width: width ?? e.target.offsetWidth,
                                }
                            }
                            return col
                        })),
                        ...spreadsheets.slice(current_sheet_index + 1),
                    ],
                }
            }
            else {
                return state
            }
        default:
            break
    }
}

export const emptyCell = ({
    height,
    width,
}) => ({
    "cell": "",
    "width": width ?? 150,
    "height": height ?? 50,
    "cell_expand_width": 1,
    "cell_expand_height": 1,
    "is_selected": false,
    "visible": true,
    "text_align": "start",
    "text_align_vertical": "items-start",
    "font_size": 16,
})