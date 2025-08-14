'use client'

import Layout from "@/components/Layout"
import Link from "next/link";
import Image from "next/image";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import AddIcon from '@mui/icons-material/Add';
import MinusIcon from '@mui/icons-material/Remove';
import { useEffect, useState } from "react";
import Spreadsheet, { CellMenu } from "./Spreadsheet";
import SheetSelection, { SheetMenu } from "./SheetSelection";

const DynamicReportPage = () => {

    const [sheetMenu, setSheetMenu] = useState({
        visible: false,
        x: 0,
        y: 0,
        spreadSheetIndex: 0,
    })
    const [cellMenu, setCellMenu] = useState({
        visible: false,
        x: 0,
        y: 0,
        rowIndex: null,
        colIndex: null,
    })

    const [sheetNum, setSheetNum] = useState(0)
    const [columnLength, setColumnLength] = useState(2)
    const [spreadSheets, setSpreadSheets] = useState([])

    const emptyCell = ({
        // row_index,
        // col_index,
        width,
        height,
    }) => {
        return {
            "cell": "",
            "width": width ?? 150,
            "height": height ?? 50,
            "cell_expand_width": 1,
            "cell_expand_height": 1,
            "is_selected": false,
            "visible": true,
        }
    }

    useEffect(()=>{
        console.log(spreadSheets)
    }, [spreadSheets])



    const handleClick = () => {
        setCellMenu(prevMenu => ({...prevMenu, visible: false}))
        setSheetMenu(prevMenu => ({...prevMenu, visible: false}))
    }

    return (
        <>
            <SheetMenu
            sheetMenu={sheetMenu}
            sheetNum={sheetNum}
            emptyCell={emptyCell}
            setSheetMenu={setSheetMenu}
            setSpreadSheets={setSpreadSheets}
            setSheetNum={setSheetNum}
            />
            <CellMenu
            sheetNum={sheetNum}
            cellMenu={cellMenu}
            columnLength={columnLength}
            setCellMenu={setCellMenu}
            setColumnLength={setColumnLength}
            setSpreadSheets={setSpreadSheets}
            emptyCell={emptyCell}
            spreadSheets={spreadSheets} //Debug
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
                    spreadSheets={spreadSheets}
                    sheetNum={sheetNum}
                    setSheetMenu={setSheetMenu}
                    setSheetNum={setSheetNum}
                    />
                    <Spreadsheet
                    sheetNum={sheetNum}
                    spreadSheets={spreadSheets}
                    sheetMenu={sheetMenu}
                    emptyCell={emptyCell}
                    setSpreadSheets={setSpreadSheets}
                    setCellMenu={setCellMenu}
                    setSheetMenu={setSheetMenu}
                    />
                </div>
            </Layout>
        </>
    )
}

export default DynamicReportPage