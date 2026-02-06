"use client"
import React, { useState } from 'react'
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from "next/navigation";
import useSWR from 'swr';
import {
    Callout,
    Card,
    Grid,
    Col,
    Title,
    Text,
    Subtitle,
    Metric, 
    Flex,
    Icon,
    Divider,
    Badge, 
    BadgeDelta,
    Button,
    Textarea,
    TextInput,
    Select,
    SelectItem,
    NumberInput,
    SearchSelect,
    MultiSelect,
    MultiSelectItem
} from "@tremor/react";
import { Link } from "@nextui-org/react";
import { domainList, productList, industryList, buyerList, userList, companyList, emailToCompany } from "@/components/dropdownItems";

//find multiple values for one property and return as array
function multipleSelected(options) {
    let ret = [];
    for (const option of options) {
        ret.push(option['value']);
    };
    return ret;
}

//changes data slightly
function prototypeHandler(prototype, Completion) {
    if (prototype === "No") {
        return {
            prototype: false,
            prototypeCompletion: 100
        }
    } else {
        return {
            prototype: true,
            prototypeCompletion: Number(Completion)
        }
    }
}

// fetch data by ID for editing
const fetcher = ({url, id}) => fetch(url, {headers: {"id": id}}).then(res => res.json())
function FetchData(id) {
    const { data, error, isLoading } = useSWR({url: '/api/products/getData', id: id}, fetcher)
    return {
        data: data,
        loading: isLoading,
        isError: error
    };
}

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
        <Grid numItems={5} className="gap-4 mt-6">
            <Col />
            <Col numColSpan={3}>
                <Card decoration="top" decorationColor="white" className="gap-4">
                    <div className="sm:mx-auto sm:max-w-2xl">
                        <h3 className="text-tremor-title font-semibold text-tremor-content-strong dark:text-dark-tremor-content-strong">
                            Register a product
                        </h3>
                        <p className="mt-1 text-tremor-default leading-6 text-tremor-content dark:text-dark-tremor-content">
                            Take a few moments to edit your company&apos;s product
                        </p>
                        <Divider>Product Title Information</Divider>
                        <FormBody id={id} router={router}/>
                    </div>
                </Card>
            </Col>
            <Col />
        </Grid>
    )
}

function FormBody({id, router}) {
    const [value, setValue] = useState("No");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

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
                const response = await fetch('/api/products/deleteData', {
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

        //change prototype to a boolean, and number
        const {prototype, prototypeCompletion} = prototypeHandler(event.target.prototype.value, event.target.prototypeCompletion.value)

        //parse form data into object
        const data = {
            name: event.target.name.value,
            relevantDomain: event.target.relevantDomain.value,
            description: event.target.description.value,
            relevantProducts: multipleSelected(event.target.relevantProducts.selectedOptions),
            prototype: prototype,
            prototypeCompletion: prototypeCompletion,
            valueAdded: event.target.valueAdded.value,
            expectedOutcome: event.target.expectedOutcome.value,
            industries: multipleSelected(event.target.industries.selectedOptions),
            targetBuyers: multipleSelected(event.target.targetBuyers.selectedOptions),
            targetUsers: multipleSelected(event.target.targetUsers.selectedOptions),
            enterpriseSite: event.target.enterpriseSite.value,
            cloudOnPremise: event.target.cloudOnPremise.value,
            company: event.target.company.value,
            contact: event.target.contact.value,
            productLink: event.target.productLink.value,
        }

        let headers = {'Content-Type': 'application/json'}
        if (id) {
            headers['id'] = id
        }
        //send to backend pages router
        try {
            const response = await fetch('/api/products/saveData', {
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

    //formdata
    return(<form action='#' method="post" className="mt-8" onSubmit={onSubmit}>
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-6">
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="name"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Product Name
                    <span className="text-red-500">*</span>
                </label>
                <TextInput
                    type="text"
                    id="name"
                    name="name"
                    autoComplete="name"
                    placeholder="Product Name"
                    maxLength="40"
                    key={data.name}
                    defaultValue={data.name}
                    className="mt-2"
                    required
                />
            </div>
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="relevantDomain"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Domain
                    <span className="text-red-500">*</span>
                </label>
                <Select 
                    id="relevantDomain"
                    name="relevantDomain"
                    defaultValue={data.relevantDomain}
                    className="mt-2"
                    required
                >
                    {(domainList).map((entry) => (<SelectItem key={entry} value={entry}>{entry}</SelectItem>))}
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
                    placeholder="a short description of the product..."
                    defaultValue={data.description}
                    maxLength="120"
                    className="mt-2"
                    required
                />
            </div>
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="relevantProducts"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Relevant Products
                    <span className="text-red-500">*</span>
                </label>
                <MultiSelect
                    className="mt-2"
                    id="relevantProducts"
                    name="relevantProducts"
                    defaultValue={data.relevantProducts}
                    required
                >
                    {(productList).map((entry) => (<MultiSelectItem key={entry} value={entry}>{entry}</MultiSelectItem>))}
                </MultiSelect>
            </div>
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="prototype"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Prototype
                    <span className="text-red-500">*</span>
                </label>
                <Select 
                    className="mt-2"
                    id="prototype"
                    name="prototype"
                    required
                    defaultValue={data.prototype ? "Yes" : "No"} //change to setvalue
                    onValueChange={setValue}
                >
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                </Select>
            </div>
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="prototypeCompletion"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Prototype Completion %
                </label>
                <NumberInput
                    className="mt-2"
                    id="prototypeCompletion"
                    name="prototypeCompletion"
                    required
                    disabled={value === "No" ? true : false}
                    placeholder="Estimated % until completion..."
                    defaultValue={data.prototype ? data.prototypeCompletion : ""}
                    min={0}
                    max={99}
                />
            </div>

            <div className="col-span-full">
            <Divider>Descriptions</Divider>
            </div>

            <div className="col-span-full">
                <label
                    htmlFor="valueAdded"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Product Value Added
                    <span className="text-red-500">*</span>
                </label>
                <Textarea
                    type="text"
                    id="valueAdded"
                    name="valueAdded"
                    key={data.valueAdded}
                    defaultValue={data.valueAdded}
                    className="mt-2"
                    required
                    autoheight="true"
                />
            </div>
            <div className="col-span-full">
                <label
                    htmlFor="expectedOutcome"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Product Expected Outcome
                    <span className="text-red-500">*</span>
                </label>
                <Textarea
                    type="text"
                    id="expectedOutcome"
                    name="expectedOutcome"
                    defaultValue={data.expectedOutcome}
                    className="mt-2"
                    required
                />
            </div>

            <div className="col-span-full">
            <Divider>Search Categorization</Divider>
            </div>

            <div className="col-span-full sm:col-span-2">
                <label
                    htmlFor="industries"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Industries
                </label>
                <MultiSelect
                    id="industries"
                    name="industries"
                    defaultValue={data.industries}
                    className="mt-2"
                >
                    {(industryList).map((entry) => (<MultiSelectItem key={entry} value={entry}>{entry}</MultiSelectItem>))}
                </MultiSelect>
            </div>
            <div className="col-span-full sm:col-span-2">
                <label
                    htmlFor="targetBuyers"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Target Buyers
                </label>
                <MultiSelect
                    id="targetBuyers"
                    name="targetBuyers"
                    placeholder="Select Option(s)..."
                    className="mt-2"
                    defaultValue={data.targetBuyers}
                >
                    {(buyerList).map((entry) => (<MultiSelectItem key={entry} value={entry}>{entry}</MultiSelectItem>))}
                </MultiSelect>
            </div>
            <div className="col-span-full sm:col-span-2">
                <label
                    htmlFor="targetUsers"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Target Users
                </label>
                <MultiSelect
                    id="targetUsers"
                    name="targetUsers"
                    placeholder="Select Option(s)..."
                    className="mt-2"
                    defaultValue={data.targetUsers}
                >
                    {(userList).map((entry) => (<MultiSelectItem key={entry} value={entry}>{entry}</MultiSelectItem>))}
                </MultiSelect>
            </div>
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="enterpriseSite"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Enterprise or On-premise
                    <span className="text-red-500">*</span>
                </label>
                <Select
                    id="enterpriseSite"
                    name="enterpriseSite"
                    defaultValue={data.enterpriseSite}
                    className="mt-2"
                    required
                >
                    <SelectItem value="Enterpise">Enterpise</SelectItem>
                    <SelectItem value="On-Premise">On-Premise</SelectItem>
                    <SelectItem value="Both">Both</SelectItem>
                </Select>
            </div>
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="cloudOnPremise"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Cloud or On-premise
                    <span className="text-red-500">*</span>
                </label>
                <Select
                    id="cloudOnPremise"
                    name="cloudOnPremise"
                    placeholder="Select Option..."
                    className="mt-2"
                    required
                    defaultValue={data.cloudOnPremise}
                >
                    <SelectItem value="Cloud">Cloud</SelectItem>
                    <SelectItem value="On-Premise">On-Premise</SelectItem>
                    <SelectItem value="Both">Both</SelectItem>
                </Select>
            </div>

            <div className="col-span-full">
            <Divider>Contact Information</Divider>
            </div>

            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="company"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Company
                    <span className="text-red-500">*</span>
                </label>
                <Select
                    id="company"
                    name="company"
                    placeholder="Select your company"
                    className="mt-2"
                    required
                    disabled
                    defaultValue={data.company}
                >
                    {(companyList).map((entry) => (<SelectItem key={entry} value={entry}>{entry}</SelectItem>))}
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
                    defaultValue={data.contact}
                    className="mt-2"
                    disabled
                    required
                />
            </div>
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="productLink"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    Product Link
                </label>
                <TextInput
                    type="text"
                    id="productLink"
                    defaultValue={data.productLink}
                    name="productLink"
                    className="mt-2"
                />
            </div>
            <div className="col-span-full sm:col-span-3">
                <label
                    htmlFor="sharepointLink"
                    className="text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
                >
                    SharePoint Link
                </label>
                <TextInput
                    type="text"
                    id="sharepointLink"
                    name="sharepointLink"
                    defaultValue={data.sharepointLink}
                    className="mt-2"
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
    </form>);
}