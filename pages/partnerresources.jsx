"use client"
import React, { useState } from 'react'
import { DonutChart, BarChart, Card, Tracker, Select, SelectItem } from '@tremor/react';
import { useSession } from 'next-auth/react';
import { useRouter } from "next/navigation";

const company1People = [
    {name: 'Control Systems', value: 40,},
    {name: 'Digital Transformation', value: 10,},
    {name: 'Valves', value: 80,},
    {name: 'Reliability', value: 20,},
    {name: 'Infrastructure', value: 20,},
    {name: 'Cybersecurity', value: 10,},
];

const company2People = [
    {name: 'Control Systems', value: 80,},
    {name: 'Digital Transformation', value: 2,},
    {name: 'Valves', value: 30,},
    {name: 'Reliability', value: 20,},
    {name: 'Infrastructure', value: 10,},
    {name: 'Cybersecurity', value: 5,},
];

const company3People = [
    {name: 'Control Systems', value: 40,},
    {name: 'Digital Transformation', value: 10,},
    {name: 'Valves', value: 90,},
    {name: 'Reliability', value: 50,},
    {name: 'Infrastructure', value: 30,},
    {name: 'Cybersecurity', value: 20,},
];

const trackerData = [
    { color: 'emerald', tooltip: '8 Hits' },
    { color: 'emerald', tooltip: '3 Hits' },
    { color: 'yellow', tooltip: '1 hit' },
    { color: 'emerald', tooltip: '5 Hits' },
    { color: 'red', tooltip: 'No hits' },
    { color: 'emerald', tooltip: '7 Hits' },
    { color: 'yellow', tooltip: '1 hit' },
    { color: 'emerald', tooltip: '11 Hits' },
    { color: 'emerald', tooltip: '8 Hits' },
    { color: 'red', tooltip: 'No hits' },
    { color: 'emerald', tooltip: '5 Hits' },
    { color: 'emerald', tooltip: '10 Hits' },
];

const comparePeople = [
    {
        name: 'Control Systems',
        'company1': 45,
        'company2': 50,
        'company3': 30,
    },
    {
        name: 'Digital Transformation',
        'company1': 10,
        'company2': 2,
        'company3': 5,
    },
    {
        name: 'Valves',
        'company1': 70,
        'company2': 30,
        'company3': 45,
    },
    {
        name: 'Reliability',
        'company1': 20,
        'company2': 15,
        'company3': 45,
    }
]

function dataPicker(name) {
    if (name === "company1") {
        return company1People
    }
    else if (name === "company2") {
        return company2People
    }
    else if (name === "company3") {
        return company3People
    }
}

const dataFormatter = (number) =>  Intl.NumberFormat('us').format(number).toString();

export default function Home() {
    const router = useRouter();
    const {status} = useSession({
        required: true,
        onUnauthenticated() {
            //alert('You are not logged in!')
            router.push('/login')
        }
    })

    const [value, setValue] = useState("company1");
    if (status === "authenticated") {
        return(
            <div className="flex h-64 grid grid-cols-3 p-8 gap-2">
                <div className="flex items-center col-span-1 gap-2">
                    <Card>
                        <Select
                            className="mt-2"
                            id="resources"
                            name="resources"
                            onValueChange={setValue}
                            defaultValue="company1"
                        >
                            <SelectItem value="company1">company1</SelectItem>
                            <SelectItem value="company2">company2</SelectItem>
                            <SelectItem value="company3">company3</SelectItem>
                        </Select>
                        <p><br /></p>
                        <DonutChart
                            data={dataPicker(value)}
                            variant="donut"
                        />
                        <span className="text-center block font-mono text-tremor-default text-tremor-content dark:text-dark-tremor-content">
                            {value}&apos;s Resource Count
                        </span>
                    </Card>
                </div>
                <div className="col-span-2">
                    <Card>
                    <h3 className="text-lg font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong">Personnel Comparisons</h3>
                        <BarChart
                            className="mt-6"
                            data={comparePeople}
                            categories={['company1', 'company2', 'company3',]}
                            index="name"
                            valueFormatter={dataFormatter}
                            colors={['blue', 'rose', 'emerald']}
                        />
                    </Card>
                </div>
                <div className="col-span-3">
                    <Card>
                        <div className="flex p-4 justify-center">
                            REDACTED
                        </div>
                    </Card>
                </div>
            </div>
        )
    }
}