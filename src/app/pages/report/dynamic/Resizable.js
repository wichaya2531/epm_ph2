// partially create by AI

import React, { useEffect, useRef, useState } from 'react';

const Resizable = ({
    children,
    rowIndex,
    colIndex,
    expandWidth,
    expandHeight,
    spreadSheets,
    setSpreadSheets,
    sheetNum,
    height,
    width,
}) => {
    const [isDragging, setIsDragging] = useState(false);

    const resize = (e) => {
        setSpreadSheets(prevSpreadSheets=>prevSpreadSheets.map((spreadSheet, spreadSheetIndex)=>spreadSheetIndex===sheetNum
        ?
        spreadSheet.map((newRow, newRowIndex)=>newRow.map((newCol, newColIndex)=>{
            if(newRowIndex === rowIndex && expandHeight===1) {
                return {
                    ...newCol,
                    "height": e.target.offsetHeight,
                }
            }
            if(newColIndex === colIndex && expandWidth===1) {
                return {
                    ...newCol,
                    "width": e.target.offsetWidth,
                }
            }
            return newCol
            
        }))
        :
        spreadSheet
        ))
    }

    const handleMouseDown = (e) => {
        setIsDragging(true)
        resize(e)
    }

    const handleMouseMove = (e) => {
        if(isDragging){
            resize(e)
        }
    }

    const handleClick = (e) => {
        setIsDragging(false)
        resize(e)
    }

    useEffect(()=>{
        console.log(Array.from({length: expandHeight}).map((_, i) => i+rowIndex).reduce((acc, vRowIndex)=>{
            return acc += spreadSheets[sheetNum][vRowIndex][colIndex].height
        }, 0))
    }, [spreadSheets])

    return (
        <div
        id={`(row${rowIndex}, col${colIndex})`}
        style={{
            "width": expandWidth > 1
            ?
            Array.from({length: expandWidth}).map((_, i) => i+colIndex).reduce((acc, vColIndex)=>{
                return acc += spreadSheets[sheetNum][rowIndex][vColIndex].width
            }, 0)
            :
            width
            ,
            "height": expandHeight > 1
            ?
            Array.from({length: expandHeight}).map((_, i) => i+rowIndex).reduce((acc, vRowIndex)=>{
                return acc += spreadSheets[sheetNum][vRowIndex][colIndex].height
            }, 0)
            :
            height
            ,
            minWidth: "100px",
            minHeight: "25px",
            overflow: "auto",
            position: "relative",
            resize: expandHeight===1 && expandWidth===1
            ?
            "both"
            :
            expandHeight > 1 && expandWidth > 1
            ?
            "none"
            :
            expandHeight > 1
            ?
            "horizontal"
            :
            "vertical"
            ,
            boxSizing: "border-box",
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onClick={handleClick}
        >
            {children}
            <div
                style={{
                    position: 'absolute',
                    right: 0,
                    bottom: 0,
                    width: '10px',
                    height: '10px',
                    backgroundColor: 'gray',
                    cursor: 'se-resize',
                    borderTopLeftRadius: '10px',
                }}
            />
        </div>
    );
};

export default Resizable;