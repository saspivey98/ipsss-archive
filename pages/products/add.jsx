"use client"
import React, { useState } from 'react'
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
import { useSession } from 'next-auth/react';
import { useRouter } from "next/navigation";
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

export default function Home() {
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
                            Take a few moments to register for your company&apos;s product
                        </p>
                        <Divider>Product Title Information</Divider>
                        <FormBody />
                    </div>
                </Card>
            </Col>
            <Col />
        </Grid>
    )
}
function FormBody() {
    const [value, setValue] = useState("No");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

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

    //find domain in email
    var company = (((data.user.email).split('@').pop()).split('.')[0]).toLowerCase();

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
            sharepointLink: event.target.sharepointLink.value,
        }

        //backend pages router
        try {
            const response = await fetch('/api/products/saveData', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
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

    //if editing, overwrite product object with values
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
                    className="mt-2"
                    maxLength="40"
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
                    maxLength="120"
                    placeholder="a short description of the product..."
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
                    onValueChange={setValue}
                    defaultValue="No"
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
                    autoComplete="valueAdded"
                    placeholder="Product Value Added"
                    className="mt-2"
                    required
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
                    autoComplete="expectedOutcome"
                    placeholder="Product Expected Outcome"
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
                    placeholder="Select Option(s)..."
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
                    placeholder="Select Option..."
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
                    // value={emailToCompany[company]}
                    // disabled
                    className="mt-2"
                    required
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
                    // value={data.user.email}
                    // disabled
                    className="mt-2"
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
                    name="productLink"
                    placeholder="Website link"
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
                    placeholder="SharePoint link"
                    className="mt-2"
                />
            </div>
        </div>
        <Divider />
        {error && <div style={{ color: 'red' }}>{error}</div>}
        <div className="flex items-center justify-end space-x-4">
            <button
            type="button"
            className="whitespace-nowrap rounded-tremor-small px-4 py-2.5 text-tremor-default font-medium text-tremor-content-strong dark:text-dark-tremor-content-strong"
            onClick={setError}
            >
            Cancel
            </button>
            <button
            type="submit"
            className="whitespace-nowrap rounded-tremor-default bg-tremor-brand px-4 py-2.5 text-tremor-default font-medium text-tremor-brand-inverted shadow-tremor-input hover:bg-tremor-brand-emphasis dark:bg-dark-tremor-brand dark:text-dark-tremor-brand-inverted dark:shadow-dark-tremor-input dark:hover:bg-dark-tremor-brand-emphasis"
            disabled={isLoading}
            >
            {isLoading ? 'Loading...' : 'Submit'}
            </button>
        </div>
        </form>
    );
}