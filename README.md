# IPSSS - Archive

This is an archive of a PoC to have a hub that connects all the Emerson impact partners together. Right now, it is difficult to coordinate what SMEs exist, what custom extensions are being developed or deployed, and what the use-cases for those custom extension products are.

## Dependencies

| Feature | Package |
| --- | --- |
| Login/SSO | [NextAuth.JS](https://github.com/nextauthjs/next-auth) |
| Dashboard/UI | [Tremor.so](https://github.com/tremorlabs/tremor) |
| Database | [TypeSense](https://github.com/typesense/typesense) |
| InstantSearch | [react-instantsearch](https://github.com/algolia/react-instantsearch) |
| Search Linker | [typesense-adapter](https://github.com/typesense/typesense-instantsearch-adapter?tab=readme-ov-file#quick-start) |
| Middleware fetch handling | [SWR](https://github.com/vercel/swr) |
| Data Validation | [Zod](https://github.com/colinhacks/zod) |

## Development

1. Clone repo

2. install dependencies `npm i`

3. Setup Github/Google OAuth workflow and put `secret` and `ID` in `.env` file

4. run webserver ```npm run dev```

5. Open [http://localhost:3000](http://localhost:3000) with browser.

---

5. `npm run build-typesense`

6. Run the `typesense/schema.py` script to deploy the collections (change env variables)

## Qualification

1. `docker build . -t "ipsss:vX.X"` **Step 'RUN npm install' can take a few minutes!
2. `docker run --name ipsss -p 3000:3000 ipsss:vX.X`
3. `cd .\docker`
4. `docker compose pull`
5. `docker compose up -d`

## Typesense

Take a snapshot:

- `curl "http://localhost:8108/operations/snapshot?snapshot_path=/tmp/typesense-data-snapshot" -X POST -H "Content-Type: application/json" -H "X-TYPESENSE-API-KEY: ${TYPESENSE_API_KEY}"`
- `tar -czvf backup.tar.gz -C /tmp/typesense-data-snapshot .`

### Restore

- `rm -rf ~/typesense/data`
- `cd ~/typesense ; tar -xf backup.tar.gz .`

### Docker

- `docker save -o ipsss.tar ipsss:vX.X`

then...

- `docker load --input ./ipsss.tar`
