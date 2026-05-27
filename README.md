# Portal × Tesla — OAuth Callback

Vercel-hosted callback for Portal Dashboard's Tesla Fleet API integration. Read-only.

## What this does

1. Hosts the Tesla domain-verification public key at `/.well-known/appspecific/com.tesla.3p.public-key.pem` (so Tesla will accept this domain as a partner).
2. `/` — landing with "Connect Tesla" → Tesla OAuth authorize.
3. `/callback` — server-side exchanges code → access_token + refresh_token, displays for copy/paste into Portal app.
4. `/api/refresh` — refresh endpoint Portal app calls when access_token expires.

## Deploy

```bash
cd ~/portal_tesla
npm install
npx vercel link
npx vercel env add TESLA_CLIENT_ID
npx vercel env add TESLA_CLIENT_SECRET
npx vercel env add TESLA_REDIRECT_URI    # https://christianbai-tesla.vercel.app/callback
npx vercel env add TESLA_AUDIENCE        # https://fleet-api.prd.na.vn.cloud.tesla.com
npx vercel env add NEXT_PUBLIC_TESLA_CLIENT_ID    # same client id (needed for client-side authorize URL)
npx vercel env add NEXT_PUBLIC_TESLA_REDIRECT_URI # same redirect uri
npx vercel deploy --prod
```

After deploy, confirm:
```bash
curl https://christianbai-tesla.vercel.app/.well-known/appspecific/com.tesla.3p.public-key.pem
```

Should return the public key PEM.

## Partner registration (one-time)

After deploy, run from Mac/OD:

```bash
# 1) Get partner token (client_credentials grant)
PARTNER_TOKEN=$(curl -s -X POST https://fleet-auth.prd.vn.cloud.tesla.com/oauth2/v3/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials" \
  -d "client_id=$TESLA_CLIENT_ID" \
  -d "client_secret=$TESLA_CLIENT_SECRET" \
  -d "scope=openid vehicle_device_data offline_access" \
  -d "audience=https://fleet-api.prd.na.vn.cloud.tesla.com" \
  | jq -r .access_token)

# 2) Register your Vercel domain as partner
curl -X POST https://fleet-api.prd.na.vn.cloud.tesla.com/api/1/partner_accounts \
  -H "Authorization: Bearer $PARTNER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"domain":"christianbai-tesla.vercel.app"}'
```

Should return success. After this, the user OAuth flow works.

## Keys

- `keys/tesla_private.pem` — private key, KEEP SECRET (gitignored). Not used for read-only API but needed if we ever add command signing later.
- `public/.well-known/appspecific/com.tesla.3p.public-key.pem` — public key, served via HTTPS for Tesla domain verification.
