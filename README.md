# Time Waster

A trading bot that simulates automated token swaps on a forked network using Hardhat.

## NOTE

This repo will be deleted in a couple days as it was a waste of time and only meant to prove that this script is not complicated.

## Prerequisites

Before you begin, you need to install the following tools on your system.

### 1. Install WSL (Windows Subsystem for Linux)

If you're on Windows, you need WSL to run Linux commands:

1. Open PowerShell as Administrator
2. Run: `wsl --install`
3. Restart your computer when prompted
4. After restart, Ubuntu will launch automatically
5. Create a username and password when prompted

### 2. Install Node.js

Node.js is required to run JavaScript/TypeScript code:

1. Visit [https://nodejs.org/](https://nodejs.org/)
2. Download the LTS (Long Term Support) version
3. Run the installer and follow the prompts
4. Verify installation by opening a terminal and running:
    ```bash
    node --version
    ```
    You should see a version number like `v20.x.x` or higher.

### 3. Install Bun

This repo was built with Bun
Bun is a fast JavaScript runtime used by this project:

1. Open a terminal (or WSL terminal if on Windows)
2. Run:
    ```bash
    curl -fsSL https://bun.sh/install | bash
    ```
3. Restart your terminal or run:
    ```bash
    source ~/.bashrc
    ```
4. Verify installation:
    ```bash
    bun --version
    ```
    You should see a version number.

### 4. Install npm (usually comes with Node.js)

npm is the package manager for Node.js:

1. Verify it's installed:
    ```bash
    npm --version
    ```
2. If it's not installed, it usually comes with Node.js. If you need to install it separately:
    ```bash
    npm install -g npm
    ```

## Getting Started

### Step 1: Clone the Repository

1. Open a terminal (or WSL terminal)
2. Navigate to where you want to store the project:
    ```bash
    cd ~
    ```
    or
    ```bash
    cd ~/Documents
    ```
3. Clone the repository:

    ```bash
    git clone <repository-url>
    ```

    Replace `<repository-url>` with the actual Git repository URL.

4. Navigate into the project directory:
    ```bash
    cd time-waster
    ```

### Step 2: Install Dependencies

Install all project dependencies using Bun:

```bash
bun install
```

This will install all required packages for the project and its workspace packages.

### Step 3: Set Up Environment Variables

1. Copy the example environment file:

    ```bash
    cp .env.example .env
    ```

2. Open the `.env` file in a text editor:

    ```bash
    nano .env
    ```

    or use any text editor you prefer.

3. The file should contain:

    ```
    MNEMONIC='test test test test test test test test test test test junk'
    ```

4. Save and close the file (in nano: press `Ctrl+X`, then `Y`, then `Enter`).

## Running the Application

**Use `npm run` instead of `bun run` to prevent log output from being truncated (elided).**

The scripts must be run in a specific order:

### Step 1: Build the Project

First, compile the TypeScript code:

```bash
npm run build
```

Wait for this to complete. You should see output indicating the build was successful.

### Step 2: Start the Hardhat Node

Start a local Hardhat node that forks Pulsechain. **Keep this terminal window open:**

```bash
npm run node
```

You should see output showing:

-   Account addresses with private keys
-   The node is listening on `http://localhost:8545`

**Leave this terminal running** Do not close it.

### Step 3: Run the Steal Script (New Terminal)

Open a **NEW terminal window** (keep the node terminal running):

1. Navigate to the project directory:

    ```bash
    cd ~/time-waster
    ```

    (or wherever you cloned the repository)

2. Run the steal script to simulate transfer of tokens from a whale to test accounts:
    ```bash
    npm run steal
    ```

This script will:

-   Connect to the Hardhat node
-   Impersonate a whale account
-   Transfer tokens to the 20 test accounts

Wait for it to complete. You should see output showing transfers and balances.

### Step 4: Run the Trade Script

In the same terminal where you ran the steal script (or open another new terminal):

```bash
npm run trade
```

This will:

-   Start the trading bot
-   Begin automated token swaps for all 20 accounts
-   Display balance updates every 15 seconds

**The bot will run continuously until you stop it** (press `Ctrl+C` to stop).

## Script Summary

| Script | Command         | Description                  | Terminal     |
| ------ | --------------- | ---------------------------- | ------------ |
| Build  | `npm run build` | Compiles TypeScript code     | Any          |
| Node   | `npm run node`  | Starts Hardhat node (fork)   | Keep open    |
| Steal  | `npm run steal` | Transfers tokens to accounts | New terminal |
| Trade  | `npm run trade` | Starts trading bot           | New terminal |

## Troubleshooting

### "Command not found" errors

-   Make sure you've installed Node.js, npm, and Bun
-   Verify installations with `node --version`, `npm --version`, and `bun --version`
-   Restart your terminal after installing

### "Cannot find module" errors

-   Run `bun install` again to ensure all dependencies are installed
-   Make sure you're in the project root directory

### Port 8545 already in use

-   The Hardhat node is already running
-   Either stop the existing node or use a different port

### Transaction errors

-   Make sure the Hardhat node is running (`npm run node`)
-   Make sure you ran the steal script first (`npm run steal`)
-   Check that accounts have token balances

## Stopping the Application

1. To stop the trading bot: Press `Ctrl+C` in the terminal running `npm run trade`
2. To stop the Hardhat node: Press `Ctrl+C` in the terminal running `npm run node`

## Project Structure

```
time-waster/
├── pkgs/
│   ├── node-env/          # Hardhat configuration and scripts
│   │   └── scripts/
│   │       └── steal.ts    # Token transfer script
│   └── trade/              # Trading bot
│       └── src/
│           ├── main.ts      # Entry point
│           └── master.ts    # Trading logic
├── .env                    # Environment variables (create from .env.example)
└── package.json            # Root package configuration
```

## Notes

-   The Hardhat node forks the Pulsechain mainnet, so you're working with real contract addresses but on a local network
-   All accounts start with 10,000 PLS (on the forked network)
-   The trading bot makes random swaps between WPLS and PLSX tokens
-   Transactions are scheduled with random delays (0-30 seconds)
