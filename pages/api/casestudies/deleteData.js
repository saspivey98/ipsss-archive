import { getServerSession } from "next-auth/next";
import { AuthOptions } from "next-auth";
import { Typesense_Client } from "@/components/typesense_client"

let client = Typesense_Client

export default async function handler(req, res) {
    //validate user is authenticated
    const session = await getServerSession(req, res, AuthOptions);
    if (!session) {
        res.send({error: "You are not authenticated."})
    }

    const id = req.headers['id']

    if (id) {
        //check to make sure product exists
        try {
            const check = await client.collections('casestudies').documents(id).retrieve()

            //verify that user session email matches product contact
            if (session.user.email != check.contact) {
                res.status(401).json({error: "user is not authorized."})
            }
            console.log(check);
        } catch (e) {
            res.status(400).json({error: "product id '" + id + "' was not found in database."})
        }

        if (req.method == "DELETE") {
            try {
                const result = await client.collections('casestudies').documents(id).delete()
                res.status(200).json("Solution successfully deleted.");
            } catch (e) {
                console.log(e);
                res.status(500).json({error: "An error occured on this action: " + e})
            }
        } else {
            res.status(405).json({error: "Unsupported HTTP method: " + req.method})
        }
    } else {
        res.status(400).json({error: "header 'id' was not provided."})
    }
} 