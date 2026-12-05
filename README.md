# SecureKenduri

Website and clickable app prototype for our ENT600 project: book verified kenduri caterers and pay in stages, with the money held by Curlec until each part of the job is done.

## Run it on your computer

1. **Install Node.js 20.9 or newer** (the LTS version) from [nodejs.org](https://nodejs.org). Check it worked: `node -v`
2. **Get the code**, either:
   - `git clone https://github.com/Etticx/KenduriSafe.git`, or
   - on GitHub, click **Code → Download ZIP** and unzip it.
3. **Open a terminal in the `KenduriSafe` folder** and run:
   ```
   npm install
   npm run dev
   ```
   The first `npm install` takes a minute or two.
4. **Open http://localhost:5173** in your browser. Stop the server with `Ctrl + C`.

| Page | Address |
| --- | --- |
| Landing | http://localhost:5173 |
| About | http://localhost:5173/about |
| For caterers | http://localhost:5173/for-caterers |
| App prototype | http://localhost:5173/prototype |

To get the latest changes later: `git pull`, then `npm install` again.

## Using the prototype

It's a demo: any phone number and any 6-digit code work, and no real payment is made. Use the panel beside the phone to switch between **Host**, **Caterer** and **Admin**, move the clock (14 days before → event day → 48 hours after), switch **EN / BM**, or **Reset demo**. Your progress is saved in your own browser only.

## If something goes wrong

| You see | Do this |
| --- | --- |
| `Could not read package.json` | You're in the wrong folder. `cd` into `KenduriSafe` first. |
| `'node' is not recognized` / `npm: command not found` | Install Node.js (step 1), then open a new terminal. |
| `EBADENGINE` or "Unsupported engine" | Your Node is too old. Install the current LTS. |
| Port 5173 in use or blocked | Run `npm run dev -- -p 4000` and open http://localhost:4000 |

## What's in the repo

| Folder | What |
| --- | --- |
| `web/` | The site and prototype (Next.js). Details in [web/README.md](web/README.md). |
| `*.html`, `assets/` | The original static version. Open `kendurisafe.html` directly in a browser. |
| `legacy/` | Earlier design backups. |

Before pushing changes to the prototype's money rules or text, run `npm test`.
