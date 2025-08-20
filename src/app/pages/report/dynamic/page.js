'use client'

import Layout from "@/components/Layout"
import Link from "next/link";
import Image from "next/image";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import AddIcon from '@mui/icons-material/Add';
import MinusIcon from '@mui/icons-material/Remove';
import { useEffect, useReducer, useState } from "react";
import Spreadsheet, { CellMenu } from "./Spreadsheet";
import SheetSelection, { SheetMenu } from "./SheetSelection";
import { reducer } from "./manage";

const DynamicReportPage = () => {

    const [state, dispatch] = useReducer(reducer, {
        sheet_menu: {
            visible: false,
            x: 0,
            y: 0,
            sheet_index: 0,
        },
        cell_menu: {
            visible: false,
            x: 0,
            y: 0,
            row_index: 0,
            col_index: 0,
        },
        current_sheet_index: null,
        spreadsheets: [],
        latest_selected_cell: {
            row_index: 0,
            col_index: 0,
        },
        dragging_cell: null,
    })
    
    useEffect(()=>{
        // console.log(state)
    }, [state.spreadsheets])



    const handleClick = () => {
        dispatch({ type: "HIDE_CELL_MENU" })
        dispatch({ type: "HIDE_SHEET_MENU" })
    }

    return (
        <>
            <SheetMenu
            state={state}
            dispatch={dispatch}
            />
            <CellMenu
            state={state}
            dispatch={dispatch}
            />
            <Layout className="container flex flex-col left-0 right-0 mx-auto justify-start font-sans mt-2 px-6"
                onClick={handleClick}
            >
                <div className="flex flex-col items-start gap-4 mb-4 p-4 bg-white rounded-xl">
                <div className="flex items-center gap-4">
                    <Link href="/pages/report">
                    <ArrowBackIosNewIcon />
                    </Link>
                    <Image
                    src="/assets/card-logo/report.png"
                    alt="wd logo"
                    width={50}
                    height={50}
                    />
                    <h1 className="text-3xl font-bold text-slate-900">
                        Dynamic ChecklistPM-Report
                    </h1>
                </div>
                <h1 className="text-sm font-bold text-secondary flex items-center">
                    Summarize the data.
                </h1>
                </div>
                <div className="flex flex-col mb-4 p-4 bg-white rounded-xl">
                    <SheetSelection
                    state={state}
                    dispatch={dispatch}
                    />
                    <Spreadsheet
                    state={state}
                    dispatch={dispatch}
                    />
                </div>
            </Layout>
        </>
    )
}

export default DynamicReportPage