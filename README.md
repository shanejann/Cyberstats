# Cyberstats
A simple TODO and Health dashboard, inspired by Cyberpunk 2077 and The Alters

<img width="1345" height="951" alt="image" src="https://github.com/user-attachments/assets/89c3b1f6-1f40-455f-9238-ff00405aa8c4" />

<img width="1348" height="957" alt="image" src="https://github.com/user-attachments/assets/439120ef-9e1f-456b-bac2-52fc42b5c58f" />

<img width="1355" height="944" alt="image" src="https://github.com/user-attachments/assets/581f4bb1-ec89-44fa-b181-1848c8db6e36" />

## Installation

There are two ways to get Cyberstats running on Windows. Pick whichever suits you.

### Option 1: Download a release (quickest)

1. Go to the [Releases page](https://github.com/shanejann/Cyberstats/releases) and download the latest installer (or the portable `.exe` if you'd rather not install anything).
2. Run it.

> **A note on the Windows warning:** The release isn't code-signed yet. Code-signing certificates cost money, and this is a small hobby project. Because of that, Windows SmartScreen will show a "Windows protected your PC" prompt. This is normal for unsigned apps. To continue, click **More info**, then **Run anyway**.
>
> If you'd rather not bypass the prompt, Option 2 lets you build the app from source yourself.

### Option 2: Run it from source (the cautious option)

If you'd like to see exactly what you're running, you can clone the repo, read the code, and run it yourself. Nothing is downloaded as a prebuilt binary, so there's no SmartScreen prompt.

**Prerequisites:** [Git](https://git-scm.com/) and [Node.js](https://nodejs.org/) (current LTS recommended).

```bash
git clone https://github.com/shanejann/Cyberstats.git
cd Cyberstats
npm install
npm run dev
```

This launches the app in development mode.

**Want your own installer?** You can build one locally:

```bash
npm run release
```

The installer and portable build will be written to the `dist` folder. Because you built it yourself, Windows treats it as a local file you made.
