![ClueCrew banner with green and blue word tiles](docs/images/readme-banner.png)

# ClueCrew

A team word-association game inspired by Codenames, built with React, Tailwind CSS, and Firebase. A laptop or TV shows the board, and each team's codemaster can use a phone to see the answer key.

[Play ClueCrew](https://cluecrew-c74bd.web.app/).

## How to play

1. Split into Green and Blue and pick one codemaster for each team.
2. On the big screen, choose **Connect codemaster phones**. Each codemaster scans the QR code or enters the room code and picks their team. The game starts when both join.
3. The active team's codemaster gives a clue. Teammates guess out loud, then the codemaster taps the chosen word and confirms the reveal.
4. Keep guessing after a correct reveal, or choose **End turn** to pass. The first team to reveal all its words wins.

For a single-screen game, choose **Start New Game**. Use **Switch to Codemaster View** to check the answer key while guessers look away. With phones connected, **Start New Game** or **New code** opens a fresh room with a new QR code.

### Rules

- Green goes first. The board has 25 words with nine green, eight blue, seven neutral, and one assassin.
- Revealing a neutral word passes the turn. Revealing the other team's word also counts toward their total.
- Revealing the assassin immediately gives the win to the other team.
- The optional turn timer shows **Time's up** when it expires. Play continues until the team makes a wrong guess or chooses **End turn**. Click the clock to pause it.

## Run it locally

Use Node.js 24.12 or later and npm.

```bash
git clone https://github.com/zapulam/ClueCrew.git
cd ClueCrew
npm ci
npm run dev
```

Open `http://localhost:5173/`. Run `npm run lint` to check the code, `npm run build` to build it, and `npm run preview` to preview the build.

To test phones with a local Firebase Realtime Database, start the emulator with Java 21 installed.

```bash
npx --yes firebase-tools@15.37.0 emulators:start --only database --project demo-cluecrew
```

Put `VITE_FIREBASE_EMULATOR=9000` in `.env.development.local`, then run `npm run dev -- --host` in another terminal. Open Vite's **Network** address on the big screen and scan the QR code with phones on the same Wi-Fi.

## How it works

Firebase Hosting serves the static app. The big screen runs the game using `src/lib/game.js` and syncs the board through [Firebase Realtime Database](https://firebase.google.com/docs/database).

- The big screen publishes the board to `rooms/{code}/game`. Phones send reveal and end-turn requests to `rooms/{code}/requests`, and the big screen validates each request before applying it.
- The [database rules](database.rules.json) prevent room listing and validate room data. Anyone with the room code can see that game's answer key, so keep the QR code away from guessers.

## Deployment

GitHub Actions lints and builds pull requests, and `main` requires the `ci` check. A merge to `main` starts a Firebase Hosting deployment that waits for approval in the `production` environment. After approval, GitHub signs in to Google Cloud using Workload Identity Federation. See the [deployment guide](docs/deployment.md) for setup.

## Contributing

Fork the repository, create a branch, and open a pull request. For problems or questions, [open an issue](https://github.com/zapulam/ClueCrew/issues).
