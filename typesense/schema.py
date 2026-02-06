import typesense

client = typesense.Client({
  'nodes': [{
    'host': 'localhost',  # For Typesense Cloud use xxx.a1.typesense.net
    'port': '8108',       # For Typesense Cloud use 443
    'protocol': 'http'    # For Typesense Cloud use https
  }],
  'api_key': 'Hu52dwsas2AdxdE',
  'connection_timeout_seconds': 2
})

#find collections
collection = client.collections.retrieve()

# Define the schema for the collection
CaseStudiesschema = {
    "name": "casestudies",  # Replace with your desired collection name
    "fields": [
        {"name": "name", "type": "string", "facet": False, "index": True},
        {"name": "targetCompany", "type": "string", "facet": True, "index": True},
        {"name": "description", "type": "string", "facet": False, "index": True},
        {"name": "solution", "type": "string", "facet": True, "index": True},
        {"name": "solutionID", "type": "int32", "facet": False, "index": False},  # Used for sorting, not searching
        {"name": "publicPrivate", "type": "string", "facet": True, "index": True},
        {"name": "executiveSummary", "type": "string", "facet": False, "index": True},
        {"name": "problem", "type": "string", "facet": False, "index": True},
        {"name": "problemSolution", "type": "string", "facet": False, "index": True},
        {"name": "impact", "type": "string", "facet": False, "index": True},
        {"name": "contact", "type": "string", "facet": False, "index": True},  # No need to search emails
        {"name": "lastUpdated", "type": "int64", "facet": False, "index": True, "sort": True},  # Timestamp field
        {"name": "dateAdded", "type": "int64", "facet": False, "index": True, "sort": True},    # Timestamp field
    ],
    "default_sorting_field": "lastUpdated"  # Replace if you have a different default sorting field
}

client.collections['casestudies'].delete()
client.collections.create(CaseStudiesschema)

Productsschema = {
    "name": "products",  # Collection name
    "fields": [
        {"name": "company", "type": "string", "facet": False, "index": True},
        {"name": "name", "type": "string", "facet": False, "index": True},
        {"name": "relevantDomain", "type": "string", "facet": True, "index": True},
        {"name": "contact", "type": "string", "facet": False, "index": True},
        {"name": "targetUsers", "type": "string[]", "facet": True, "index": True},
        {"name": "targetBuyers", "type": "string[]", "facet": True, "index": True},
        {"name": "cloudOnPremise", "type": "string", "facet": False, "index": True},
        {"name": "description", "type": "string", "facet": False, "index": True},
        {"name": "enterpriseSite", "type": "string", "facet": False, "index": True},
        {"name": "industries", "type": "string[]", "facet": True, "index": True},
        {"name": "relevantProducts", "type": "string[]", "facet": True, "index": True},
        {"name": "valueAdded", "type": "string", "facet": False, "index": True},
        {"name": "expectedOutcome", "type": "string", "facet": False, "index": True},
        {"name": "productLink", "type": "string", "facet": False, "index": True},
        {"name": "prototype", "type": "bool", "facet": True, "index": True, "sort": True},
        {"name": "prototypeCompletion", "type": "int64", "facet": False, "index": True, "sort": True},
        {"name": "dateAdded", "type": "int64", "facet": False, "index": True, "sort": True},
        {"name": "lastUpdated", "type": "int64", "facet": False, "index": True, "sort": True},
    ],
    "default_sorting_field": "lastUpdated",  # Default sorting field
    "enable_nested_fields": False,          # Nested fields disabled
}