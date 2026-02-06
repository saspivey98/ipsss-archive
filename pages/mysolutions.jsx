"use client";

import { PlusIcon } from "@heroicons/react/solid";
import { Card,
    Button,
    Metric,
    Divider,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeaderCell,
    TableRow,
} from '@tremor/react';
import { Link } from "@nextui-org/react";
import useSWR from 'swr';
import { useSession } from 'next-auth/react';
import { useRouter } from "next/navigation";

const fetcher = ({url, contact}) => fetch(url, {headers: {"contact": contact}}).then(res => res.json())

//returns table with data
function FetchProducts(company) {
    const {data, error, isLoading } = useSWR({url: '/api/products/getData', contact: company.email}, fetcher)
    if (isLoading) {
        return(<div>
            Loading...
            </div>);
    }
    if (error || data.error) {
        return(<div style={{ color: 'red' }}>
            Failed to load.
            </div>);
    }
    if (!data.error) {
        return(
        <Table>
            <TableHead>
                <TableRow>
                    <TableHeaderCell className="text-left">Name</TableHeaderCell>
                    <TableHeaderCell className="text-left">Short Description</TableHeaderCell>
                    <TableHeaderCell className="text-left">Actions</TableHeaderCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {data.map((item) => (    
                    <TableRow key={item.id}>
                        <TableCell className="text-white">{item.name}</TableCell>
                        <TableCell className="text-sky-700">{item.description}</TableCell>
                        <TableCell>
                            <a href={"/products/edit?id="+item.id}><Button>Edit</Button></a>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
        );
    }
}

//returns table with data
function FetchCaseStudies(company) {
    const {data, error, isLoading } = useSWR({url: '/api/casestudies/getData', contact: company.email}, fetcher)
    if (isLoading) {
        return(<div>
            Loading...
            </div>);
    }
    if (error || data.error) {
        return(<div style={{ color: 'red' }}>
            Failed to load.
            </div>);
    }
    if (!data.error) {
        return(
        <Table>
            <TableHead>
                <TableRow>
                    <TableHeaderCell className="text-left">Name</TableHeaderCell>
                    <TableHeaderCell className="text-left">Short Description</TableHeaderCell>
                    <TableHeaderCell className="text-left">Actions</TableHeaderCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {data.map((item) => (    
                    <TableRow key={item.id}>
                        <TableCell className="text-white">{item.name}</TableCell>
                        <TableCell className="text-sky-700">{item.description}</TableCell>
                        <TableCell>
                            <a href={"/casestudies/edit?id="+item.id}><Button>Edit</Button></a>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
        );
    }
}

export default function Home() {
    const router = useRouter();
    const {data, status} = useSession({
        required: true,
        onUnauthenticated() {
            //alert('You are not logged in!')
            router.push('/login')
        }
    })
    if (status === "loading") {
        return (<div className="justify-center text-center">Loading...</div>);
    }

    //?try data.user.role === "admin"

    return(
        <div className="mx-auto grid grid-cols-2 gap-12 p-8">
            <div className="grid col-span-1">
                <Card decoration="top" decorationColor="white">
                    <div>
                        <div className="flex justify-center text-center underline">
                            <Metric>Products</Metric>
                        </div>
                        <Divider />
                        <div className="flex justify-center text-center gap-12 p-8">
                            <FetchProducts email={data.user.email}/>
                        </div>
                    </div>
                    <Divider />
                    <div className="space-y-3">
                        <p className="text-center font-mono text-sm text-slate-500">
                            Add a Product
                        </p>
                    </div>
                    <div className="flex justify-center">
                        <Link href="/products/add" aria-current="page" className="no-underline hover:underline"><Button variant="primary" icon={PlusIcon}>Add</Button></Link>
                    </div>
                </Card>
            </div>

            <div className="grid col-span-1">
                <Card decoration="top" decorationColor="red">
                    <div>
                        <div className="flex justify-center text-center underline">
                            <Metric>Case Studies</Metric>
                        </div>
                        <Divider />
                        <div className="flex justify-center text-center gap-12 p-8">
                            <FetchCaseStudies email={data.user.email}/>
                        </div>
                    </div>
                    <Divider />
                    <div className="space-y-3">
                        <p className="text-center font-mono text-sm text-slate-500">
                            Add a Case Study
                        </p>
                    </div>
                    <div className="flex justify-center">
                        <Link href="/casestudies/add" aria-current="page" className="no-underline hover:underline"><Button variant="primary" icon={PlusIcon}>Add</Button></Link>
                    </div>
                </Card>
            </div>
        </div>
    );
}