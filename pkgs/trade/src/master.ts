import type { Account, Address } from 'viem/accounts';
import { createPublicClient, createWalletClient, http, maxUint256 } from 'viem';
import { mnemonicToAccount } from 'viem/accounts';
import { pulsechain } from 'viem/chains';
import Big from 'big.js';
import { abis } from './abis/index.js';

type MasterAccount = {
	address: Address;
	account: Account;
	token0Balance: bigint;
	token1Balance: bigint;
	transactionInProgress?: boolean;
};

// plsx-v1
const routerAddress = '0x98bf93ebf5c380C0e6Ae8e192A7e2AE08edAcc02';
// wpls
const token0Address = '0xA1077a294dDE1B09bB078844df40758a5D0f9a27';
// plsx
const token1Address = '0x95B303987A60C71504D99Aa1b13B4DA07b0790ab';

const publicClient = createPublicClient({
	chain: pulsechain,
	transport: http('http://localhost:8545')
});

const walletClient = createWalletClient({
	chain: pulsechain,
	transport: http('http://localhost:8545')
});

export class Master {
	private accounts: MasterAccount[] = [];

	private constructor(mnemonic: string) {
		for (let i = 0; i < 20; i++) {
			const account = mnemonicToAccount(mnemonic, {
				addressIndex: i
			});
			this.accounts.push({
				address: account.address,
				account,
				token0Balance: 0n,
				token1Balance: 0n
			});
		}
	}

	private async updateAccountBalances(account: MasterAccount) {
		const token0Balance = await publicClient.readContract({
			address: token0Address,
			abi: abis.token,
			functionName: 'balanceOf',
			args: [account.address]
		});

		const token1Balance = await publicClient.readContract({
			address: token1Address,
			abi: abis.token,
			functionName: 'balanceOf',
			args: [account.address]
		});

		account.token0Balance = token0Balance;
		account.token1Balance = token1Balance;
	}

	private scheduleTxn(account: MasterAccount) {
		// Skip if transaction already in progress
		if (account.transactionInProgress) {
			return;
		}

		// 0-30 seconds
		const delay = Math.random() * 30_000;

		setTimeout(async () => {
			// Skip if transaction already in progress
			if (account.transactionInProgress) {
				return;
			}

			account.transactionInProgress = true;

			try {
				await this.updateAccountBalances(account);

				const getAmount = (balance: bigint) => {
					// 10-20% of balance
					// Random number between 10 and 20
					const randomPercent = 10 + Math.floor(Math.random() * 11);
					return (balance * BigInt(randomPercent)) / 100n;
				};

				let sell: Address;
				let buy: Address;
				let amount: bigint;

				if (
					account.token0Balance === 0n &&
					account.token1Balance === 0n
				) {
					console.warn(
						`${account.address} has no token balances, rescheduling...`
					);
					this.scheduleTxn(account);
					return;
				}

				if (account.token0Balance === 0n) {
					sell = token1Address;
					buy = token0Address;
					amount = getAmount(account.token1Balance);
				} else if (account.token1Balance === 0n) {
					sell = token0Address;
					buy = token1Address;
					amount = getAmount(account.token0Balance);
				} else {
					if (Math.random() < 0.5) {
						sell = token0Address;
						buy = token1Address;
						amount = getAmount(account.token0Balance);
					} else {
						sell = token1Address;
						buy = token0Address;
						amount = getAmount(account.token1Balance);
					}
				}

				// Ensure amount is greater than 0
				if (amount === 0n) {
					console.warn(
						`${account.address} calculated amount is 0, rescheduling...`
					);
					this.scheduleTxn(account);
					return;
				}

				const hash = await walletClient.writeContract({
					address: routerAddress,
					abi: abis.router,
					functionName: 'swapExactTokensForTokens',
					args: [
						amount,
						0n,
						[sell, buy],
						account.address,
						BigInt(Math.floor(Date.now() / 1000) + 1200)
					],
					account: account.account
				});

				await publicClient.waitForTransactionReceipt({
					hash
				});

				// Update balances after transaction
				await this.updateAccountBalances(account);

				account.transactionInProgress = false;
				this.scheduleTxn(account);
			} catch (error) {
				account.transactionInProgress = false;
				console.error(
					`Error executing transaction for ${account.address}: rescheduling...`
				);
				this.scheduleTxn(account);
			}
		}, delay);
	}

	start() {
		console.log('Starting trading for all accounts...');
		for (const account of this.accounts) {
			this.scheduleTxn(account);
		}
	}

	setGetBalanceIntervals() {
		// 15 seconds intervals
		const interval = 15_000;

		setInterval(() => {
			console.log(new Date().toLocaleTimeString());
			const data = [];

			for (const account of this.accounts) {
				data.push({
					address: account.address,
					token0Balance: Big(account.token0Balance.toString())
						.div(10 ** 18)
						.toNumber(),
					token1Balance: Big(account.token1Balance.toString())
						.div(10 ** 18)
						.toNumber()
				});
			}

			console.table(data);
		}, interval);
	}

	static async create(mnemonic: string) {
		const master = new Master(mnemonic);

		const token0Approvals = await Promise.all(
			master.accounts.map((account) => {
				return walletClient.writeContract({
					address: token0Address,
					abi: abis.token,
					functionName: 'approve',
					args: [routerAddress, maxUint256],
					account: account.account
				});
			})
		);

		const token1Approvals = await Promise.all(
			master.accounts.map((account) => {
				return walletClient.writeContract({
					address: token1Address,
					abi: abis.token,
					functionName: 'approve',
					args: [routerAddress, maxUint256],
					account: account.account
				});
			})
		);

		await Promise.all([
			...token1Approvals.map((hash) => {
				return publicClient.waitForTransactionReceipt({
					hash
				});
			}),
			...token0Approvals.map((hash) => {
				return publicClient.waitForTransactionReceipt({
					hash
				});
			})
		]);

		await Promise.all(
			master.accounts.map((account) => {
				return master.updateAccountBalances(account);
			})
		);

		return master;
	}
}
