"use client"
import { useState } from 'react'
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from "next/navigation";
import useSWR from 'swr';
import { targetCompanyList } from '@/components/companyList'
import { 
    Card,
    Icon,
    Select,
    SelectItem,
    MultiSelect,
    MultiSelectItem,
    Divider,
    Textarea,
    TextInput
} from '@tremor/react';
import { Link } from "@nextui-org/react";
import { QuestionMarkCircleIcon } from "@heroicons/react/outline"

export default function Home() {
    //parse querystring parameters
    const searchParams = useSearchParams();
    const id = searchParams.get("id");

    const router = useRouter();
    const {data, status} = useSession({
        required: true,
        onUnauthenticated() {
            //alert('You are not logged in!')
            router.push('/login')
        }
    })

    if (status === 'loading') return (<h1> loading... please wait</h1>);

    return(
        <div className="grid grid-cols-5 gap-4 mt-6">
            <div className="col-span-1" />
            <div className="text-white col-span-3">
                <Card decoration="top" decorationColor="red" className="gap-4">
                    <div className="sm:mx-auto sm:max-w-2xl">
                        <h3 className="text-tremor-title font-semibold text-tremor-content-strong dark:text-dark-tremor-content-strong">
                            Register a Case Study
                        </h3>
                        <p className="mt-1 text-tremor-default leading-6 text-tremor-content dark:text-dark-tremor-content">
                            Take a few moments to edit your company&apos;s case study
                        </p>
                        <Divider>Case Study Title Information</Divider>
                        <FormBody id={id} email={data.user.email} router={router}/>
                    </div>
                </Card>
            </div>
            <div className="col-span-1" />
        </div>
    );
}

//Hit API with logged-in user's email; Used by FetchProducts and FetchData
const fetcherProducts = ({url, contact}) => fetch(url, {headers: {"contact": contact}}).then(res => res.json())
const fetcherCaseStudy = ({url, id}) => fetch(url, {headers: {"id": id}}).then(res => res.json())

//Fetch list of products per logged-in user's email
function FetchProducts({company, placeholder}) {
    const {data, error, isLoading } = useSWR({url: '/api/products/getData', contact: company.email}, fetcherProducts)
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
        <div className="col-span-full sm:col-span-3">
            <label
                htmlFor="solution"
                className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
            >
                Solution
                <span className="text-red-500">*</span>
            </label>
            <Select
                className="mt-2"
                id="solution"
                defaultValue={placeholder}
                name="solution"
                required
            >
                {(data).map((entry) => (<SelectItem key={entry.name} value={entry.name + "|" + entry.id}>{entry.name}</SelectItem>))}
            </Select>
        </div>);
    }
}

//Fetch current record being edited
function FetchData(id) {
    const { data, error, isLoading } = useSWR({url: '/api/casestudies/getData', id: id}, fetcherCaseStudy)
    return {
        data: data,
        loading: isLoading,
        isError: error
    };
}

function FormBody({id, email, router}) {
    const [value, setValue] = useState("No");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    //fetch record
    let {data, loading, isError} = FetchData(id);
    if (loading) {
        return(<div className="flex content-center justify-center text-center">
            Loading...
            </div>);
    }
    if (isError || data.error) {
        return(<div className="flex content-center justify-center text-center" style={{ color: 'red' }}>
            Failed to load. {data.error}
            </div>);
    }

    //delete record
    async function deleteData() {
        if (confirm("Are you sure you want to delete this?")) {
            setIsLoading(true)
            setError(null)

            try {
                const response = await fetch('/api/casestudies/deleteData', {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        'id': id
                    },
                })

                if (!response.ok) {
                    throw new Error('Failed to submit Form. Please try again.')
                }
                const result = await response.json();
                if (confirm(result)) {
                    router.replace("/mysolutions");
                } 
            } catch (error) {
                setError(error.message)
                console.error(error)
            } finally {
                setIsLoading(false)
            }
        }
        console.log("Delete action canceled.")
    }

    //submit form
    async function onSubmit(event) {
        event.preventDefault()
        setIsLoading(true)
        setError(null)

        //break apart Solution
        var [sol, solID] = (event.target.solution.value).split('|')

        //parse form data into object
        const data = {
            name: event.target.name.value,
            targetCompany: event.target.targetCompany.value,
            description: event.target.description.value,
            solution: sol,
            solutionID: Number(solID),
            publicPrivate: event.target.publicPrivate.value,
            executiveSummary: event.target.executiveSummary.value,
            problem: event.target.problem.value,
            problemSolution: event.target.problemSolution.value,
            impact: event.target.impact.value,
            contact: event.target.contact.value,
        }

        let headers = {'Content-Type': 'application/json'}
        if (id) {
            headers['id'] = id
        }

        //backend pages router
        try {
            const response = await fetch('/api/casestudies/saveData', {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(data)
            })

            if (!response.ok) {
                throw new Error('Failed to submit Form. Please try again.')
            }
            const result = await response.json();
            alert(result); //! alert should be cleaned up...
            router.replace('/mysolutions')
            //redirect here!
        } catch (error) {
            setError(error.message)
            console.error(error)
        } finally {
            setIsLoading(false)
            
        }
    }

    console.log(data);

    //formdata
    return(
    <form action='#' method="post" className="mt-8" onSubmit={onSubmit}>
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-6">
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="name"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Case Study Name
                    <span className="text-red-500">*</span>
                </label>
                <TextInput
                    type="text"
                    id="name"
                    name="name"
                    autoComplete="name"
                    placeholder="Case Study Name"
                    key={data.name}
                    defaultValue={data.name}
                    className="mt-2"
                    maxLength="40"
                    required
                />
            </div>

            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="targetCompany"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Target Company
                    <span className="text-red-500">*</span>
                </label>
                <Select 
                    id="targetCompany"
                    name="targetCompany"
                    defaultValue={data.targetCompany}
                    className="mt-2"
                    required
                >
                    {(Object.entries(targetCompanyList)).map((entry) => (<SelectItem key={entry[0]} value={entry[0]}>{entry[0]}</SelectItem>))}
                </Select>
            </div>

            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="description"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Product Short Description
                    <span className="text-red-500">*</span>
                </label>
                <TextInput
                    type="text"
                    id="description"
                    name="description"
                    autoComplete="description"
                    key={data.description}
                    defaultValue={data.description}
                    maxLength="120"
                    placeholder="a short description of the product..."
                    className="mt-2"
                    required
                />
            </div>

            <FetchProducts company={email} placeholder={data.solution + "|" + data.solutionID}/>

            <div className="col-span-full"><Divider>Story</Divider></div>

            <div className="col-span-full">
                <label
                    htmlFor="executiveSummary"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Executive Summary
                <span className="text-red-500">*</span>
                </label>
                <Textarea
                    type="text"
                    id="executiveSummary"
                    name="executiveSummary"
                    key={data.executiveSummary}
                    defaultValue={data.executiveSummary}
                    autoComplete="executiveSummary"
                    placeholder="Product Expected Outcome"
                    className="mt-2"
                    required
                />
            </div>

            <div className="col-span-full">
                <label
                    htmlFor="problem"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Problem Statement
                    <span className="text-red-500">*</span>
                </label>
                <Textarea
                    type="text"
                    id="problem"
                    name="problem"
                    key={data.problem}
                    defaultValue={data.problem}
                    autoComplete="problem"
                    placeholder="Product Expected Outcome"
                    className="mt-2"
                    required
                />
            </div>

            <div className="col-span-full">
                <label
                    htmlFor="problemSolution"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Problem Solution
                    <span className="text-red-500">*</span>
                </label>
                <Textarea
                    type="text"
                    id="problemSolution"
                    name="problemSolution"
                    key={data.problemSolution}
                    defaultValue={data.problemSolution}
                    autoComplete="problemSolution"
                    placeholder="Product Expected Outcome"
                    className="mt-2"
                    required
                />
            </div>

            <div className="col-span-full">
                <label
                    htmlFor="impact"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Solution Impact
                    <span className="text-red-500">*</span>
                </label>
                <Textarea
                    type="text"
                    id="impact"
                    name="impact"
                    key={data.impact}
                    defaultValue={data.impact}
                    autoComplete="impact"
                    placeholder="Product Expected Outcome"
                    className="mt-2"
                    required
                />
            </div>

            <div className="col-span-full"><Divider>Contact Information</Divider></div>

            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="publicPrivate"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Private / Public
                    <span className="text-red-500">*</span>
                    <Icon icon={QuestionMarkCircleIcon} size="xs" tooltip="Company Name may or may not be mentioned." />
                </label>
                <Select
                    id="publicPrivate"
                    name="publicPrivate"
                    defaultValue={data.publicPrivate}
                    className="mt-2"
                    required
                >
                    <SelectItem value="Private">Private</SelectItem>
                    <SelectItem value="Public">Public</SelectItem>
                </Select>
            </div>
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="contact"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Contact Email
                    <span className="text-red-500">*</span>
                </label>
                <TextInput
                    type="email"
                    id="contact"
                    name="contact"
                    value={email}
                    disabled
                    className="mt-2"
                    required
                />
            </div>
        </div>

        <Divider />

        {error && <div style={{ color: 'red' }}>{error}</div>}
        <div className="flex items-center justify-end space-x-4">
            <button
            type="button"
            className="hover:underline whitespace-nowrap rounded-tremor-small px-4 py-2.5 text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
            >
            <Link href="/mysolutions">Cancel</Link>
            </button>
            <button
            type="submit"
            className="whitespace-nowrap rounded-tremor-default bg-tremor-brand px-4 py-2.5 text-tremor-default font-medium text-tremor-brand-inverted shadow-tremor-input hover:bg-tremor-brand-emphasis dark:bg-dark-tremor-brand dark:text-dark-tremor-brand-inverted dark:shadow-dark-tremor-input dark:hover:bg-dark-tremor-brand-emphasis"
            disabled={isLoading}
            >
            {isLoading ? 'Loading...' : 'Edit'}
            </button>
            <button
            type="button"
            className="whitespace-nowrap rounded-tremor-default bg-tremor-brand px-4 py-2.5 text-tremor-default font-medium text-tremor-brand-inverted shadow-tremor-input hover:bg-red-600 dark:bg-red-600 dark:text-dark-tremor-brand-inverted dark:shadow-dark-tremor-input dark:hover:bg-red-400"
            disabled={isLoading}
            onClick={deleteData}
            >
            Delete
            </button>
        </div>
    </form>
    );
}