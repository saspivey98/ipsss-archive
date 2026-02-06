"use client";
//Packages
import { InstantSearch, CurrentRefinements, Hits, Highlight, SearchBox, Stats, RefinementList, InstantSearchSSRProvider, Pagination } from 'react-instantsearch';
import TypesenseInstantSearchAdapter from "typesense-instantsearch-adapter";
//UI
import Image from "next/image";
import { MailIcon, LinkIcon, BookOpenIcon, FolderIcon, BriefcaseIcon } from "@heroicons/react/solid";
import { CogIcon, StatusOnlineIcon } from "@heroicons/react/outline";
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
    Accordion, 
    AccordionHeader, 
    AccordionBody, 
} from "@tremor/react";
import { useSession } from 'next-auth/react';
import { useRouter } from "next/navigation";

//search connection
const typesenseInstantsearchAdapter = new TypesenseInstantSearchAdapter({
    server: {
      apiKey: process.env.NEXT_PUBLIC_TYPESENSE_API_KEY,
      nodes: [
        {
          host: process.env.NEXT_PUBLIC_TYPESENSE_HOST,
          port: 8108,
          path: "", // localhost:8108/typesense, path should be equal to '/typesense'
          protocol: "http",
        },
      ],
      cacheSearchResultsForSeconds: 5 * 60, // Cache search results from server for 5 minutes
    },
    additionalSearchParameters: {
      query_by: "name,description,valueAdded,expectedOutcome",
    },
  });
  const searchClient = typesenseInstantsearchAdapter.searchClient;

//TODO
/*
    - explore tier-ed user permissions (local vs profile)
    - company list;
*/

//renders left side search panel
export default function Home() {
    const router = useRouter();
    const {data, status} = useSession({
        required: true,
        onUnauthenticated() {
            //alert('You are not logged in!')
            router.push('/login')
        }
    })
    if (status === "authenticated") {
    return(<div className="h-64 grid grid-cols-4 p-2 gap-2">
        <InstantSearchSSRProvider>
            <InstantSearch
                indexName="products" 
                searchClient={searchClient}
                future={{preserveSharedStateOnUnmount: true}}
                routing={true}
            >
            <div className="col-span-1">
                <Card decoration="top" decorationColor="red">
                    <div className="flex p-4 justify-center text-center">
                        <Metric>Solutions Filter</Metric>  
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
                        <Subtitle>Prototype</Subtitle>
                    </div>
                    <RefinementList attribute="prototype" />
                    <Divider />
                    <div className="flex p-4 justify-center">
                        <Subtitle>Relevant Domains</Subtitle>
                    </div>
                    <RefinementList attribute="relevantDomain"/>
                    <Divider />
                    <div className="flex p-4 justify-center">
                        <Subtitle>Industries</Subtitle>
                    </div>
                    <RefinementList attribute="industries"/>
                    <Divider />
                    <div className="flex p-4 justify-center">
                        <Subtitle>Relevant Products</Subtitle>
                    </div>
                    <RefinementList attribute="relevantProducts"/>
                    <Divider />
                    <div className="flex p-4 justify-center">
                        <Subtitle>Target Users</Subtitle>
                    </div>
                    <RefinementList attribute="targetUsers"/>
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
    </div>)};
}


//===============Helper Functions=========================
//if product is less than a week old, add 'new' badge
function newBadge(timestamp) {
    if (timestamp > Date.now()- (604800*1000)) {
        return (<Badge color="emerald">New!</Badge>);
    }
}

//turn into a lambda?
function prototypeBadge(bool) {
    if (bool) {
        return(<Badge color="neutral">Prototype</Badge>);
    }
}

//determines if a prototype progress card is needed
function prototypeProgress(percent) {
    if (percent < 100) {
        return (<span>
            <Card className="justify-center text-center">
            <Subtitle>Prototype Completion</Subtitle>
            <br />
            <ProgressBar value={percent} color="neutral"/>{percent}%
            </Card>
        </span>);
    } else {
        return (<span><br /></span>);
    }
}

//turn into a lambda?
function createLink(link) {
    if (link) {
        return (<a href={link}><Icon tooltip="Product Webpage"icon={LinkIcon} variant="solid" /></a>);
    }
}

//turn into a lambda?
function createSharePointLink(link) {
    if (link) {
        return(<a href={link}><Icon tooltip="SharePoint"icon={BriefcaseIcon} variant="solid" /></a>)
    }
}

//fetch company svg files.
function fetchCompany(company) {
    if (company == "Novaspect") {
        return (<a href="https://www.novaspect.com/"><Image src="/novaspect.svg" width={500} height={100} alt="Novaspect Logo"/></a>);
    } else {
        return (<a href="https://www.emerson.com/en-us/automation/sales-service-channels/impact-partners-network">
            <Image src="/SGP.svg" width={100} height={100} alt="Strategic Growth Partners"/></a>);
    }
    
}
//============================================================

//render card per hit
function Cards({hit}) {
    return(<Card decoration="top" decorationColor="white" key={hit.name}>
                <Accordion className="mt-2">
                <AccordionHeader>
                    <Flex justifyContent="start" alignItems="center" flexDirection="col">
                        <div>
                            <Metric>
                                <Highlight attribute="name" hit={hit} />
                                {prototypeBadge(hit.prototype)}
                                {newBadge(hit.dateAdded)}
                            </Metric>
                        </div>
                        <div>
                            <Subtitle><Highlight attribute="description" hit={hit} /></Subtitle>
                        </div>
                    </Flex>
                    <Flex justifyContent="end">
                        <Badge icon={StatusOnlineIcon} color="rose">{hit.relevantDomain}</Badge>
                        {(hit.relevantProducts).map((badge) => (
                            <Badge size="sm" key={badge}>{badge}</Badge>
                        ))}
                    </Flex>
                </AccordionHeader>

                <AccordionBody>
                    
                    <Divider>Description</Divider>
                    
                    <span>
                    <Text color="white">Value Added</Text>
                    <Callout color="emerald"><Highlight attribute="valueAdded" hit={hit} /></Callout>
                    <br />
                    <Text color="white">Expected Outcome</Text>
                    <Callout><Highlight attribute="expectedOutcome" hit={hit} /></Callout>
                    </span>

                    <Divider>Categorization</Divider>

                    <div className="grid grid-cols-3 gap-2">
                        <div className="text-white col-span-2">
                            <Text>Cloud / On-Premise</Text>
                            <Metric>{hit.cloudOnPremise}</Metric>
                        </div>
                        <div className="col-span-1 flex justify-end text-right">
                            <span>
                                <Text>Enterprise / Site-specific</Text>
                                <Metric>{hit.enterpriseSite}</Metric><br />
                            </span>
                        </div>
                    </div>

                    <Card>
                    <div className="grid grid-cols-3 gap-2">
                        <div className="text-white col-span-1">
                            <Subtitle>Industries</Subtitle>
                            {(hit.industries).map((industry) => (
                                <Badge size="sm" key={industry}>{industry}</Badge>
                            ))}
                        </div>

                        <div className="text-white col-span-1 justify-center text-center">
                                <Subtitle>Target Buyers</Subtitle>
                                {(hit.targetBuyers).map((industry) => (
                                    <Badge size="sm" key={industry}>{industry}</Badge>
                                ))}
                        </div>

                        <div className="col-span-1 justify-end text-right">
                            <Subtitle>Target Users</Subtitle>
                            {(hit.targetUsers).map((target) => (
                                    <Badge size="sm" key={target}>{target}</Badge>
                            ))}
                        </div>
                    </div>
                    </Card>

                    <p><br /></p>

                    <div className="grid grid-cols-3 gap-2 content-center">
                        <div className="col-span-1 flex items-center">                                
                            {fetchCompany(hit.company)}
                        </div>
                        <div className="col-span-1 flex content-center justify-center text-center">
                            {prototypeProgress(hit.prototypeCompletion)}
                        </div>
                        <div className="col-span-1 flex items-center justify-end text-right">
                            {createSharePointLink(hit.sharepointLink)}
                            <a href={"/casestudies?casestudies[refinementList][solution][0]=" + hit.name}><Icon tooltip={"Case Studies"} icon={BookOpenIcon} variant="solid">Case Studies</Icon></a>
                            {createLink(hit.productLink)}
                            <a href={"mailto:"+ hit.contact}><Icon tooltip={"Contact"} icon={MailIcon} variant="solid">Contact</Icon></a>
                        </div>
                    </div>
                </AccordionBody>
                </Accordion>
        </Card>
    );
}