# Townhall Docker Compose stack (Linux)

Local Townhall for development: the Next.js app from the sibling
`townhall` clone, file-backed LegitBlock + forum stores on a named
volume, embedded mock LDAP by default, optional OpenLDAP profile.

Full documentation: https://dev.webhosting.coop/townhall

Expected layout:

```
<parent>/dev/        this repo
<parent>/townhall/   WebHostingCoopTeam/townhall clone
```

```sh
cd dev/townhall
cp .env.example .env
docker compose up --build        # http://localhost:3000
docker compose down              # stop (data volume kept)
docker compose down -v           # stop and reset all seeded data
```

Optional real LDAP (unverified seed/profile):

```sh
# uncomment the LDAP_* lines in .env first
docker compose --profile ldap up --build
```
