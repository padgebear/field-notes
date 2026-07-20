# Field Notes — travel journal

A shared travel journal: a world map you pin as you go, with photos and notes, viewable by anyone with the link and editable by anyone who knows the PIN.

## What's in here

- `index.html` — the app itself (map, journal, photo upload, PIN unlock)
- `api/stops.js` — reads, saves and deletes journal entries
- `api/pin.js` — sets and checks the shared edit PIN (only a hash of it is ever stored)
- `api/upload.js` — uploads photos to Vercel Blob storage

There's no build step. Vercel serves `index.html` as a static page and the `api/` folder as serverless functions automatically.

## Deploying it

1. **Push this folder to a new GitHub repository.** (Create a repo on github.com, then follow its instructions to push these files — GitHub's free plan covers this easily.)

2. **Import it into Vercel.**
   - Go to vercel.com and sign in with your GitHub account (also free).
   - Click **Add New… → Project**, and pick this repository.
   - Leave all the build settings as default and click **Deploy**.
   - The first deploy will succeed, but the app won't work fully yet — it needs a database and a place to put photos. That's the next step.

3. **Add a KV database** (this is what stores your journal entries).
   - In your new Vercel project, go to the **Storage** tab.
   - Click **Create Database**, choose **KV**, and create it.
   - When asked, **connect** it to this project — this automatically adds the environment variables the code needs.

4. **Add Blob storage** (this is what stores your photos).
   - Still in the **Storage** tab, click **Create Database** again, choose **Blob**, and create it.
   - Connect it to this project the same way.

5. **Redeploy.**
   - Go to the **Deployments** tab, open the latest deployment's menu (`⋯`), and choose **Redeploy**. This makes sure the app picks up the new environment variables.

6. **Open the deployment URL.** The first person to tap "Unlock editing" will be asked to set a PIN — that becomes the shared password for editing from then on. Share the PIN with whoever in the family should be able to add stops; the link itself can go to everyone.

## A couple of things worth knowing

- The PIN is stored as a one-way hash, not in plain text, so nobody looking at the database can read it back. There's also no "forgot PIN" flow built in — if it's lost, you'd need to delete the `journal-pin-hash` key from the KV database's data browser in Vercel, and the next person to tap "Unlock editing" can set a new one.
- Photos are compressed in the browser before upload to keep things fast and cheap, but they're still real files living in Blob storage, which has its own free-tier limits — fine for a personal trip's worth of photos, worth knowing if this ever needs to scale up.
- Everything here runs on Vercel's and the KV/Blob free tiers for a project this size. If usage ever grows past those limits, Vercel will show it in the dashboard before anything breaks.
