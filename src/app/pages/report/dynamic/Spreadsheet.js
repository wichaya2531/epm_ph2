import Swal from "sweetalert2"
import newSheetPrompt from "./NewSheet"
import { canUnmerge, getBoundingBox, getRectangleInfo, hasOnlyOneRectangle } from "./utils"
import Resizable from "./Resizable"
import { useEffect, useState } from "react"
import { FormatAlignCenter, FormatAlignLeft, FormatAlignRight, VerticalAlignBottom, VerticalAlignCenter, VerticalAlignTop } from "@mui/icons-material"

const Spreadsheet = ({
    state,
    dispatch,
}) => {
    const handleContextMenu = (e, rowIndex, colIndex) => { // right click
        e.preventDefault()
        dispatch({
            type: "UPDATE_CELL_MENU",
            payload: {
                visible: true,
                x: e.pageX,
                y: e.pageY,
                row_index: rowIndex,
                col_index: colIndex,
            }
        })
        dispatch({ type: "HIDE_SHEET_MENU" })
        dispatch({
            type: "RIGHT_CLICK_ON_CELL",
            payload: {
                row_index: rowIndex,
                col_index: colIndex,
                e,
            }
        })
    }

    const handleClick = (e, rowIndex, colIndex) => {
        dispatch({
            type: "CLICK_ON_CELL",
            payload: {
                row_index: rowIndex,
                col_index: colIndex,
                e,
            }
        })
    }

    const { spreadsheets, current_sheet_index, } = state

    return  (
        <div className="w-full border border-gray-200 overflow-scroll p-2">
            {spreadsheets.length > 0 && current_sheet_index!==null ? <table className="w-min"
            onMouseLeave={(e)=>{
                dispatch({
                    type: "STOP_DRAG_ON_CELL",
                })
            }}
            >
                {spreadsheets[current_sheet_index].map((row, rowIndex) => {
                    return (
                        <tr className="m-0 p-0 border-black">
                            {row.map((col, colIndex) => col.visible && (
                                    <td
                                    style={{
                                        width: col.cell_expand_width > 1
                                        ?
                                        Array.from({length: col.cell_expand_width}).map((_, i) => i+colIndex).reduce((acc, vColIndex) => {
                                            return acc += spreadsheets[current_sheet_index][rowIndex][vColIndex].width + 2 // + border-width
                                        }, 0)
                                        :
                                        col.width,
                                        height: col.cell_expand_height > 1
                                        ?
                                        Array.from({length: col.cell_expand_height}).map((_, i) => i+rowIndex).reduce((acc, vRowIndex) => {
                                            return acc += spreadsheets[current_sheet_index][vRowIndex][colIndex].height + 2 // + border-width
                                        }, 0)
                                        :
                                        col.height,
                                        cursor: col.is_selected?"text":"cell"
                                    }}
                                    className={`m-0 p-0 border-solid border
                                    `}
                                    colSpan={col.cell_expand_width}
                                    rowSpan={col.cell_expand_height}
                                    onMouseDown={(e)=>{
                                        e.preventDefault()
                                        dispatch({
                                            type: "START_DRAG_ON_CELL",
                                            payload: {
                                                row_index: rowIndex,
                                                col_index: colIndex,
                                                e,
                                            },
                                        })
                                    }}
                                    onMouseEnter={(e)=>{
                                        dispatch({
                                            type: "DRAG_ON_CELL",
                                            payload: {
                                                row_index: rowIndex,
                                                col_index: colIndex,
                                                e,
                                            },
                                        })
                                    }}
                                    onMouseUp={(e)=>{
                                        dispatch({
                                            type: "STOP_DRAG_ON_CELL",
                                        })
                                    }}
                                    onClick={(e)=>{
                                        const inputElem = e.target.children[0]
                                        if(inputElem){
                                            if(inputElem.tagName === "INPUT"){
                                                inputElem.focus()
                                            }
                                        }
                                        dispatch({
                                            type: "CLICK_ON_CELL",
                                            payload: {
                                                row_index: rowIndex,
                                                col_index: colIndex,
                                                e,
                                            }
                                        })
                                    }}
                                    onContextMenu={(e) => handleContextMenu(e, rowIndex, colIndex)}
                                    >
                                        <Resizable
                                        state={state}
                                        dispatch={dispatch}
                                        rowIndex={rowIndex}
                                        colIndex={colIndex}
                                        expandWidth={col.cell_expand_width}
                                        expandHeight={col.cell_expand_height}
                                        height={col.height}
                                        width={col.width}
                                        isSelected={col.is_selected}
                                        textAlignVertical={col.text_align_vertical}
                                        >
                                            <input
                                            type="text"
                                            className="all-unset"
                                            style={{
                                                textAlign: col.text_align,
                                                fontSize: `${col.font_size}px`,
                                                height: `${2*col.font_size-8}px`,
                                                width: "100%",
                                                margin: "0",
                                                padding: "0 5px",
                                            }}
                                            value={col.cell}
                                            onChange={(e)=>dispatch({
                                                type: "INPUT_CHANGED",
                                                payload: {
                                                    e,
                                                    row_index: rowIndex,
                                                    col_index: colIndex,
                                                }
                                            })}
                                            />
                                        </Resizable>
                                    </td>
                                )
                            )}
                        </tr>
                    )
                })}
            </table>
            :
            <div className="w-full h-32 flex justify-center items-center">
                <button className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-xl transition-all h-fit font-bold"
                onClick={async (e) => {
                    const { rows, cols } = await newSheetPrompt()
                    if (rows && cols) {
                        dispatch({
                            type: "INSERT_SHEET",
                            payload: {
                                after: false,
                                height: rows,
                                width: cols,
                            },
                        })
                    }
                }}
                >
                    Create a Sheet now
                </button>
            </div>}
        </div>
    )
}

export const CellMenu = ({
    state,
    dispatch,
}) => {
    const { cell_menu, spreadsheets, current_sheet_index } = state

    const InsertColBefore = () => (
        <button
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border-y border-gray-200`}
        onClick={()=>{
            const { row_index, col_index } = cell_menu
            dispatch({
                type: "INSERT_COLUMN",
                payload: {
                    after: false,
                    row_index,
                    col_index,
                },
            })
        }}
        >
            Insert column before
        </button>
    )
    const InsertColAfter = () => (
        <button
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border-y border-gray-200`}
        onClick={()=>{
            const { row_index, col_index } = cell_menu
            dispatch({
                type: "INSERT_COLUMN",
                payload: {
                    after: true,
                    col_index,
                },
            })
        }}
        >
            Insert column after
        </button>
    )
    const InsertRowBefore = () => (
        <button
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border-y border-gray-200`}
        onClick={()=>{
            const { row_index, col_index } = cell_menu
            dispatch({
                type: "INSERT_COLUMN",
                payload: {
                    after: false,
                    row_index,
                },
            })
        }}
        >
            Insert row before
        </button>
    )
    const InsertRowAfter = () => (
        <button
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border-y border-gray-200`}
        onClick={()=>{
            const { row_index, col_index } = cell_menu
            dispatch({
                type: "INSERT_COLUMN",
                payload: {
                    after: true,
                    row_index,
                },
            })
        }}
        >
            Insert row after
        </button>
    )
    const DeleteCol = () => (
        <button
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border-y border-gray-200`}
        onClick={()=>{
            const { row_index, col_index } = cell_menu
            dispatch({
                type: "DELETE_COLUMN",
                payload: { col_index },
            })
        }}
        >
            Delete column
        </button>
    )
    const DeleteRow = () => (
        <button
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border-y border-gray-200`}
        onClick={()=>{
            const { row_index, col_index } = cell_menu
            dispatch({
                type: "DELETE_ROW",
                payload: { row_index },
            })
        }}
        >
            Delete row
        </button>
    )
    const MergeCells = () => (
        <button
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border-y border-gray-200`}
        onClick={()=>{
            dispatch({ type: "MERGE_CELLS" })
        }}
        >
            Merge Cells
        </button>
    )
    const UnmergeCells = () => (
        <button
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200
        rounded-b-md
        `}
        onClick={()=>{
            dispatch({ type: "UNMERGE_CELLS" })
        }}
        >
            Unmerge Cells
        </button>
    )

    const TextAlignButton = ({children, alignSelected, align}) => (
        <button
        className={`flex justify-center items-center bg-gray-100 w-8 h-8 p-1 rounded-md hover:bg-gray-300 transition-all
            ${alignSelected && "bg-gray-300"}
        `}
        onClick={()=>{
            const { row_index, col_index } = cell_menu
            dispatch({
                type: "SET_TEXT_ALIGN",
                payload: {
                    row_index,
                    col_index,
                    align,
                }
            })
        }}
        >
            {children}
        </button>
    )

    const TextSetting = () => {
        const { text_align, text_align_vertical, font_size } = spreadsheets[current_sheet_index][cell_menu.row_index][cell_menu.col_index]
        return (
        <div className="flex gap-2 w-full items-center justify-center">
            <div className="flex gap-1">
                <label>
                    Font Size:
                </label>
                <input
                type="number"
                className="w-14 border border-black text-lg px-1"
                min={12}
                onChange={(e)=>{
                    dispatch({
                        type: "SET_FONT_SIZE",
                        payload: {
                            e
                        },
                    })
                    e.target.value
                }}
                value={font_size}
                />
            </div>
            <div className="flex flex-col gap-2 h-32 items-center justify-center">
                <TextAlignButton
                alignSelected={text_align_vertical==="items-start"}
                align={{
                    vertical: "items-start"
                }}
                >
                    <VerticalAlignTop />
                </TextAlignButton>
                <TextAlignButton
                alignSelected={text_align_vertical==="items-center"}
                align={{
                    vertical: "items-center"
                }}
                >
                    <VerticalAlignCenter />
                </TextAlignButton>
                <TextAlignButton
                alignSelected={text_align_vertical==="items-end"}
                align={{
                    vertical: "items-end"
                }}
                >
                    <VerticalAlignBottom />
                </TextAlignButton>
            </div>
            <div className="flex justify-center items-center gap-2 h-10">
                <TextAlignButton
                alignSelected={text_align==="start"}
                align={{
                    horizontal: "start",
                }}
                >
                    <FormatAlignLeft />
                </TextAlignButton>
                <TextAlignButton
                alignSelected={text_align==="center"}
                align={{
                    horizontal: "center",
                }}
                >
                    <FormatAlignCenter />
                </TextAlignButton>
                <TextAlignButton
                alignSelected={text_align==="end"}
                align={{
                    horizontal: "end",
                }}
                >
                    <FormatAlignRight />
                </TextAlignButton>
            </div>
        </div>
    )}

    return spreadsheets.length > 0 && current_sheet_index!==null && (
        <div className={`flex flex-col w-80 bg-white border border-gray-700 fixed z-10 rounded-md ${state.cell_menu.visible?"":"hidden"}`}
        style={{
            top: `${state.cell_menu.y}px`,
            left: `${state.cell_menu.x}px`
        }}
        >
            <div
            className={`flex flex-col text-left border border-gray-200 rounded-md`}
            >
                <TextSetting/>
                <InsertColBefore/>
                <InsertColAfter/>
                <InsertRowBefore/>
                <InsertRowAfter/>
                <DeleteCol/>
                <DeleteRow/>
                <MergeCells/>
                <UnmergeCells/>
            </div>
        </div>
    )
}

export default Spreadsheet