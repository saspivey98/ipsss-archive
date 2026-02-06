const Typesense = require('typesense')

export const Typesense_Client = new Typesense.Client({
    'nodes': [{
    'host': process.env.NEXT_PUBLIC_TYPESENSE_HOST, // For Typesense Cloud use xxx.a1.typesense.net
    'port': 8108,      // For Typesense Cloud use 443
    'protocol': 'http'   // For Typesense Cloud use https
    }],
    'apiKey': process.env.NEXT_PUBLIC_TYPESENSE_API_KEY,
    'connectionTimeoutSeconds': 2
})
