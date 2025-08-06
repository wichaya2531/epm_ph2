'use client'

import Layout from "@/components/Layout"
import useFetchUsers from "@/lib/hooks/useFetchUser";

import { useEffect, useState } from "react";

const DynamicReportPage = () => {
    const [values, setValues] = useState([
        {
            name: "testname",
            value1: "test",
            value2: "test",
            value3: "test"
        },
        {
            name: "testname2",
            value1: "test",
            value2: "test",
            value3: "test",
            value8: 'test8'
        }
    ]);

    const [title, setTitle] = useState([]);

    const topTable = () => {
        const contents = values.map((item, index) => {
            return (
                <tr>
                    <td>
                        {index + 1}
                    </td>
                    {title.map((key) => {
                        return (
                            <td className="">
                                <input value={item[key] ? item[key] : ""} onChange={(e) => {
                                    const newValues = [...values];
                                    newValues[index][key] = e.target.value;
                                    setValues(newValues)
                                }}>
                                </input>
                            </td>
                        )
                    })}
                </tr>
            )
        })
        return (
            <table className="min-w-full border-collapse table-auto rounded-lg">
                <thead>
                    <tr>
                        <th className="sticky left-[0px] z-20 border px-4 py-3 text-left font-bold bg-gradient-to-r from-blue-600 to-blue-500 text-white tracking-wider uppercase">No.</th>
                        {title.map((item, index) => (
                            <th className="sticky left-[0px] z-20 border px-4 py-3 text-left font-bold bg-gradient-to-r from-blue-600 to-blue-500 text-white tracking-wider uppercase">
                                <input className="all-unset" value={item} onChange={(e) => {
                                    if (title.includes(e.target.value)) {
                                        alert("Duplicate title name");
                                        return;
                                    }
                                    const newValues = [...values];
                                    newValues.forEach((value) => {
                                        value[e.target.value] = value[item];
                                        delete value[item];
                                    });
                                    setValues(newValues);
                                    setTitle((prevTitle) => {
                                        const newTitle = [...prevTitle];
                                        newTitle[index] = e.target.value;
                                        return newTitle;
                                    });
                                }}/>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {contents}
                </tbody>
            </table>
        )
    }

    useEffect(() => {
        values.forEach((item, index) => {
            Object.keys(item).map((key, value)=>{
                setTitle((prevTitle) => {
                    return [...new Set([...prevTitle, key])]
                });
            })
        })
        console.log(values)
    }, [values]);

    return (
        <>
            <h1 className="text-3xl font-bold text-slate-900">Dynamic Report Page</h1>
            {topTable()}
        </>
    )
}

export default DynamicReportPage