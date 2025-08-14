import Swal from "sweetalert2"
import newSheet from "./NewSheet"
import { getRectangleInfo, hasOnlyOneRectangle } from "./utils"
import Resizable from "./Resizable"
import { useEffect, useState } from "react"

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
    
    useEffect(()=>{
        
        console.log("test")
    }, [spreadSheets])

    return (
            <div className="w-full border border-gray-200 overflow-scroll p-2">
                {spreadSheets.length > 0
                ?
                <table className="w-min">
                    {spreadSheets[sheetNum].map((row, rowIndex) => {
                        return (
                            <tr className="m-0 p-0">
                                {row.map((col, colIndex) => col["visible"] && (
                                        <td
                                        style={{
                                            height: col.height,
                                            width: col.width,
                                        }}
                                        className={`m-0 p-0 border-solid border-black border-2
                                        ${col["is_selected"] && "border-green-300"}
                                        `}
                                        colSpan={col["cell_expand_width"]}
                                        rowSpan={col["cell_expand_height"]}
                                        >
                                            <Resizable
                                            rowIndex={rowIndex}
                                            colIndex={colIndex}
                                            expandWidth={col.cell_expand_width}
                                            expandHeight={col.cell_expand_height}
                                            spreadSheets={spreadSheets}
                                            setSpreadSheets={setSpreadSheets}
                                            sheetNum={sheetNum}
                                            height={col.height}
                                            width={col.width}
                                            >
                                                <input
                                                type="text"
                                                className="m-0 w-full h-full"
                                                style={{}}
                                                onClick={(e)=>{                                    
                                                    const arrRectangleRowIndex = Array.from({length: col.cell_expand_height}).map((_, i) => i+rowIndex)
                                                    const arrRectangleColIndex = Array.from({length: col.cell_expand_width}).map((_, i) => i+colIndex)
                                                    setSpreadSheets(prevSpreadSheets => [...prevSpreadSheets].map((spreadSheet, index) => index===sheetNum
                                                    ?
                                                    spreadSheet.map((newRow, newRowIndex) => newRow.map((newCol, newColIndex) => {
                                                        // select cell with shift
                                                        if(e.shiftKey){
                                                            
                                                        }
                                                        // select cell with ctrl
                                                        else if(e.ctrlKey){
                                                            if(arrRectangleColIndex.includes(newColIndex) && arrRectangleRowIndex.includes(newRowIndex)) {
                                                                newCol["is_selected"] = true
                                                            }
                                                        }
                                                        // select cell without control
                                                        else {
                                                            if(arrRectangleColIndex.includes(newColIndex) && arrRectangleRowIndex.includes(newRowIndex)) {
                                                                newCol["is_selected"] = true
                                                            }
                                                            else {
                                                                newCol["is_selected"] = false
                                                            }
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
                    <button className="bg-green-400 py-2 px-4 rounded-3xl transition-all h-fit hover:py-3 hover:px-5 hover:bg-green-500 font-bold"
                    onClick={async (e) => {
                        setSheetMenu(prevSheetMenu => ({...prevSheetMenu, "visible": false}))
                        const value = await newSheet()
                        if (value) {
                            setSpreadSheets(prevSpreadSheets => [
                                ...prevSpreadSheets.slice(0, sheetMenu["spreadSheetIndex"]+1),
                                Array.from({length: value.rows}, (_, i) => Array.from({length: value.cols}, (_, j) => ({...emptyCell({}), "is_selected": (i===0&&j===0)}))),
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
    spreadSheets, //Debug
}) => {

    const InsertColBefore = () => (
        <button
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200
        rounded-t-md
        `}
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
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200
        `}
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
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200
        `}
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
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200
        `}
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
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200
        `}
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
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200
        rounded-b-md
        `}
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
    const MergeCells = () => (
        <button
        className={`text-left px-4 py-1 transition-all hover:bg-gray-100 border border-gray-200
        rounded-b-md
        `}
        onClick={()=>{
            if(hasOnlyOneRectangle([...spreadSheets][sheetNum])) {
                const rectangleInfo = getRectangleInfo([...spreadSheets][sheetNum])
                console.log(rectangleInfo)
                const arrRectangleRowIndex = Array.from({length: rectangleInfo["height"]}).map((_, i) => i+rectangleInfo["row"])
                const arrRectangleColIndex = Array.from({length: rectangleInfo["width"]}).map((_, i) => i+rectangleInfo["col"])
                setSpreadSheets(prevSpreadSheets => prevSpreadSheets.map((spreadSheet, index) => index === sheetNum
                ?
                [...spreadSheet].map((prevRow, prevRowIndex) => prevRow.map((prevCol, prevColIndex) => {
                    if(prevRowIndex === rectangleInfo["row"] && prevColIndex === rectangleInfo["col"]){
                        return {
                            ...prevCol,
                            "cell_expand_width": rectangleInfo["width"],
                            "cell_expand_height": rectangleInfo["height"],
                        }
                    }
                    else if (arrRectangleRowIndex.includes(prevRowIndex) && arrRectangleColIndex.includes(prevColIndex)) {
                        return {
                            ...prevCol,
                            "visible": false,
                        }
                    }
                    else {
                        return prevCol
                    }
                })
                    // const newRow = []
                    // prevRow.forEach((prevCol, prevColIndex) => {
                    //     if(prevRowIndex === rectangleInfo["row"] && prevColIndex === rectangleInfo["col"]) {
                    //         newRow.push({
                    //             ...prevCol,
                    //             "cell_expand_width": rectangleInfo["width"],
                    //             "cell_expand_height": rectangleInfo["height"],
                    //         })
                    //     }
                    //     else {
                    //         newRow.push(prevCol)
                    //     }
                    // });
                    
                )
                :
                spreadSheet
                ))
            }
            setCellMenu(prevCellMenu => ({...prevCellMenu, "visible": false}))
        }}
        >
            Merge Cells
        </button>
    )
    return (
        <div className={`flex flex-col w-80 bg-white border border-gray-700 fixed z-10 rounded-md ${cellMenu.visible?"":"hidden"}`}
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
                <MergeCells/>
            </div>
        </div>
    )
}

export default Spreadsheet