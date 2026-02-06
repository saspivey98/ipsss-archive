import { z } from 'zod';
import { getServerSession } from "next-auth/next";
import { AuthOptions } from "next-auth";
import { Typesense_Client } from "@/components/typesense_client"

let client = Typesense_Client

const schema = z.object({
    company: z.string(),
    name: z.string(),
    relevantDomain: z.string(),
    contact: z.string().email(),
    targetUsers: z.string().array(), //listOfString
    targetBuyers: z.string().array(), //listOfString
    cloudOnPremise: z.string(),
    description: z.string(),
    enterpriseSite: z.string(),
    industries: z.string().array(), //listOfString
    relevantProducts: z.string().array(), //listOfString
    valueAdded: z.string(),
    expectedOutcome: z.string(),
    prototype: z.boolean(), //only "yes" or "no"
    prototypeCompletion: z.number(),
    productLink: z.string().optional(),
    sharepointLink: z.string().optional(),
    dateAdded: z.string().datetime().optional(),
})

//updates 'lastUpdated' or if new, adds dateAdded and lastUpdated
// @param product is product, @param new is bool for if in database or not 
function addTimestamp() {
    //objects in JS are PbR, so just add here
    return Date.now();
}

//default point
export default async function handler(req, res) {
    //validate user is authenticated
    const session = await getServerSession(req, res, AuthOptions);
    if (!session) {
        res.send({error: "You are not authenticated."})
    }

    //check for id header
    let exists = false;
    if (req.headers['id']) {
        exists = true;
    }

    //validate data sent
    let data = schema.parse(req.body);

    if (req.method === 'POST') {
        //try to place
        if (!exists) { //DNE in database, create new record
            try {
                data['lastUpdated'] = addTimestamp(); //update 'lastUpdated' & 'dateAdded' field
                data['dateAdded'] = addTimestamp();
                
                var result = await client.collections('products').documents().import(data)
                res.status(200).json(result);
            } catch (e) {
                console.error(e);
                res.status(500).json({ error: 'Unable to connect to database.' });
            }
        } else { //update existing document
            //check to make sure product exists
            try {
                const check = await client.collections('products').documents(req.headers['id']).retrieve()

                //verify current data contact matches update
                if (session.user.email != check.contact) {
                    res.status(401).json({error: "user is not authorized: existing record contact does not match current user."})
                }
                if (session.user.email != data.contact) {
                    res.status(401).json({error: "User is not authorized: payload does not match current user."})
                }
            } catch (e) {
                res.status(400).json({error: "product id '" + id + "' was not found in database."})
            }

            //add to collection
            try {
                data['lastUpdated'] = addTimestamp();
                var result = await client.collections('products').documents(req.headers['id']).update(data)
                res.status(200).json("Solution successfully edited.");
            } catch (e) {
                console.error(e);
                res.status(500).json({ error: 'Unable to connect to database.' });
            }
        }
    } else {
        res.status(405).json({ error: 'Unsupported HTTP method' });
    }
}