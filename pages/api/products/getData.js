import { getServerSession } from "next-auth/next";
import { AuthOptions } from "next-auth";
import { emailToCompany } from "@/components/companyList"
import { Typesense_Client } from "@/components/typesense_client"

let client = Typesense_Client

//default point
export default async function handler(req, res) {
    //validate user is authenticated
    const session = await getServerSession(req, res, AuthOptions);
    if (!session) {
        res.send({error: "You are not authenticated."})
    }

    console.log(session);

    const id = req.headers.id
    //find domain in email
    var company = emailToCompany[(((session.user.email).split('@').pop()).split('.')[0]).toLowerCase()];

    if (req.method === 'GET') {
        if (!id) {
            try {
                var result;
                if (session.user.isGlobalAdmin) {
                    result = await client.collections('products').documents().search({'q': company, 'query_by': 'company'})
                } else {
                    result = await client.collections('products').documents().search({'q': session.user.email, 'query_by': 'contact'})
                }

                let ret = [];
                (result.hits).forEach(function (hit) {
                    ret.push(hit['document']);
                });

                res.status(200).json(ret);
            } catch (e) {
                console.error(e);
                res.status(500).json({ error: 'Unable to connect to database.' });
            }
        } else { //need id
            try {
                var result = await client.collections('products').documents(id).retrieve();
                res.status(200).json(result);
            } catch (e) {
                console.error(e);
                res.status(500).json({ error: 'Could not access ID "' + id + '" from database.' });
            }
        }
    } else {
        res.status(405).json({ error: 'Unsupported HTTP method' });
    }
}