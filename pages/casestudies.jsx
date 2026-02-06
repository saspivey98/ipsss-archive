"use client";
//Packages
import { InstantSearch, CurrentRefinements, Hits, Highlight, SearchBox, Stats, RefinementList, InstantSearchSSRProvider, Pagination, ToggleRefinement, UseNumericMenu } from 'react-instantsearch';
import TypesenseInstantSearchAdapter from "typesense-instantsearch-adapter";
import { simple } from 'instantsearch.js/es/lib/stateMappings';
//UI
import Link from "next/link";
import Image from "next/image";
import { MailIcon, LinkIcon, BookOpenIcon, FolderIcon, BriefcaseIcon } from "@heroicons/react/solid";
import {
    ClockIcon,
    CogIcon,
    MinusCircleIcon,
    ShoppingCartIcon,
    StatusOnlineIcon,
    OfficeBuildingIcon
} from "@heroicons/react/outline";
import {
    Callout,
    Card,
    Title,
    Text,
    Subtitle,
    ProgressBar,
    Metric,
    Flex,
    Icon,
    Divider,
    Badge, 
    BadgeDelta,
    Accordion, 
    AccordionHeader, 
    AccordionBody, 
    AccordionList,
    TextInput,
    Button,
    Switch,
    Select,
    SelectItem
} from "@tremor/react";
import { useRouter } from "next/navigation";
import { useSession } from 'next-auth/react';
import { targetCompanyList } from '@/components/companyList'

//search connection
const typesenseInstantsearchAdapter = new TypesenseInstantSearchAdapter({
    server: {
      apiKey: process.env.NEXT_PUBLIC_TYPESENSE_API_KEY,
      nodes: [
        {
          host: process.env.NEXT_PUBLIC_TYPESENSE_HOST,
          port: "8108",
          path: "", // localhost:8108/typesense, path should be equal to '/typesense'
          protocol: "http",
        },
      ],
      cacheSearchResultsForSeconds: 5 * 60, // Cache search results from server for 5 minutes
    },
    additionalSearchParameters: {
      query_by: "name,description,executiveSummary,problem,problemSolution,impact",
    },
  });
const searchClient = typesenseInstantsearchAdapter.searchClient;

//routing
const routing = simple();

export default function Home() {
    const router = useRouter();
    const { status } = useSession({
        required: true,
        onUnauthenticated() {
            //alert('You are not logged in!')
            router.push('/login')
        }
    })

    if (status === "loading") {
        return ("Loading...");
    }

    return(
        <div className="h-64 grid grid-cols-4 p-8 gap-2">
            <InstantSearchSSRProvider>
                <InstantSearch
                    indexName="casestudies" 
                    searchClient={searchClient}
                    routing={true}
                >
                <div className="col-span-1">
                    <Card decoration="top" decorationColor="blue" key="InstantSearch">
                        <div className="flex p-4 justify-center text-center">
                            <Metric>Use-Cases Filter:</Metric>
                                
                        </div>
                        
                        <CurrentRefinements />
                        <Stats className="mx-auto max-w-xs"/>
                        <SearchBox         
                            className="text-center font-mono text-sm text-slate-500"
                            classNames={{
                                root: 'p-3 shadow-sm',
                                form: 'relative',
                                input: 'block w-full pl-9 pr-3 py-2 bg-white border border-slate-300 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-sky-500 rounded-md focus:ring-1',
                                submitIcon: 'absolute top-3 left-1 bottom-0 w-6',
                            }}
                            placeholder="Search for products..."
                        />
                        <Divider />
                        <div className="flex p-4 justify-center">
                            <Subtitle>Company</Subtitle>
                        </div>
                        <RefinementList attribute="targetCompany" />

                        <Divider />
                        <div className="flex p-4 justify-center">
                            <Subtitle>Solution</Subtitle>
                        </div>
                        <RefinementList attribute="solution" />
                        
                        <Divider />
                        <div className="flex p-4 justify-center">
                            <Subtitle>Public / Private</Subtitle>
                        </div>
                        <RefinementList attribute="publicPrivate" />
                        <Divider />
                    </Card>
                </div>
                <div className="col-span-3">
                    <Hits hitComponent={Cards} />
                    <div className="flex justify-center text-center">
                        <Pagination />
                    </div>
                </div>
                </InstantSearch>
            </InstantSearchSSRProvider>
        </div>
    );
}

//============================================================
function isConfidential(state) {
    if (state == "Public") {
        return("*The customer can be identified with this case-study for public use.");
    } 
    return("*SGP Confidential - do not mention the customer name outside of the Emerson Impact Partner Network");
}

//render card per hit
function Cards({hit}) {
    return(<Card decoration="top" decorationColor={hit.solution_id % 2 ? "red" : "white"} key={hit.name}>
        <Accordion className="mt-2">
            <AccordionHeader>
                <Flex justifyContent="start" alignItems="center" flexDirection="col">
                    <div>
                        <Metric>
                        <Highlight attribute="name" hit={hit} />
                        </Metric>
                    </div>
                    <div>
                        <Subtitle><Highlight attribute="description" hit={hit} /></Subtitle>
                    </div>
                </Flex>
                <Flex justifyContent="end">
                    <Badge icon={OfficeBuildingIcon} color="white">{hit.targetCompany}</Badge>
                    <Badge size="sm">{hit.solution}</Badge>
                    <Badge size="sm" color="red">{hit.publicPrivate}</Badge>
                </Flex>
            </AccordionHeader>

            <AccordionBody>
                <Divider />
                <div className="flex justify-center text-center items-center">
                    <a href="https://www.novaspect.com/"><Image src="/novaspect.svg" width={300} height={100} alt="Novaspect Logo"/></a>
                    X
                    {targetCompanyList[hit.targetCompany].companyLogo}
                </div>
                
                <Divider>Executive Summary</Divider>
                <Callout color="blue"><Highlight attribute="executiveSummary" hit={hit} /></Callout>

                <Divider>Problem</Divider>
                <Callout color="red"><Highlight attribute="problem" hit={hit} /></Callout>

                <Divider>Solution</Divider>
                <Callout color="emerald"><Highlight attribute="problemSolution" hit={hit} /></Callout>

                <Divider>Impact</Divider>
                <Callout color="white"><Highlight attribute="impact" hit={hit} /></Callout>

                <Divider />
                <div className="grid grid-cols-2 gap-2 content-center">
                    <div className="col-span-1 flex justify-start items-center text-left">
                        {isConfidential(hit.publicPrivate)}
                    </div>
                    <div className="col-span-1 flex items-center justify-end text-right">
                        <a href={"/?products[query]=" + hit.solution}><Icon tooltip={"Solution"} icon={BookOpenIcon} variant="solid">Solution</Icon></a>
                        <a href={"mailto:" + hit.contact}><Icon tooltip={"Contact"} icon={MailIcon} variant="solid">Contact</Icon></a>
                    </div>
                </div>
            </AccordionBody>
        </Accordion>
    </Card>
    );
}
