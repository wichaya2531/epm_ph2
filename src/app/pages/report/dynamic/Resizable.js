// partially create by AI

import React, { useEffect, useRef, useState } from 'react';

const Resizable = ({
    children,
    state,
    dispatch,
    rowIndex,
    colIndex,
    expandWidth,
    expandHeight,
    height,
    width,
    isSelected,
    textAlignVertical,
}) => {
    const [isDragging, setIsDragging] = useState(false);

    const { spreadsheets, current_sheet_index } = state

    const resize = (e, width, height) => {
        dispatch({
            type: "RESIZE_CELL",
            payload: {
                e,
                width,
                height,
                row_index: rowIndex,
                col_index: colIndex,
            }
        })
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

    const handleDoubleClick = (e) => {
        e.preventDefault()
    }

    return (
        <>
            <div
            className={`
                flex
                ${textAlignVertical}
            `}
            id={`(row${rowIndex}, col${colIndex})`}
            style={{
                "width": expandWidth > 1
                ?
                Array.from({length: expandWidth}).map((_, i) => i+colIndex).reduce((acc, vColIndex)=>{
                    return acc += spreadsheets[current_sheet_index][rowIndex][vColIndex].width+2
                }, 0)
                :
                width
                ,
                "height": expandHeight > 1
                ?
                Array.from({length: expandHeight}).map((_, i) => i+rowIndex).reduce((acc, vRowIndex)=>{
                    return acc += spreadsheets[current_sheet_index][vRowIndex][colIndex].height+2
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
            onDoubleClick={handleDoubleClick}
            >
                {children}
                {expandHeight > 1 || expandHeight > 1 &&
                    <div
                        style={{
                            position: 'absolute',
                            right: 0,
                            bottom: 0,
                            width: '10px',
                            height: '10px',
                            backgroundColor: 'gray',
                            borderTopLeftRadius: '10px',
                        }}
                    />
                }
                <div
                className={`absolute top-0 left-0 w-full h-full pointer-events-none bg-transparent transition-all
                ${isSelected && "border-4 border-green-300"}
                `}
                />
            </div>
        </>
    );
};

export default Resizable;