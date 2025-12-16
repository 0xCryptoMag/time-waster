import hre from 'hardhat';
import { Address, mnemonicToAccount } from 'viem/accounts';
import { pulsechain } from 'viem/chains';
import ora from 'ora';
import { abis } from 'trade/abis';

const mnemonic = 'test test test test test test test test test test test junk';
const addresses = (() => {
	const addresses: Address[] = [];
	for (let i = 0; i < 20; i++) {
		const account = mnemonicToAccount(mnemonic, { addressIndex: i });
		addresses.push(account.address);
	}
	return addresses;
})();

const token = '0x95B303987A60C71504D99Aa1b13B4DA07b0790ab';
const whale = '0xaf10cc6c50defff901b535691550d7af208939c5';

const hreNetwork = await hre.network.connect('localhost');
await hreNetwork.provider.request({
	method: 'hardhat_impersonateAccount',
	params: [whale]
});

const publicHardhatClient = await hreNetwork.viem.getPublicClient({
	chain: pulsechain
});
const walletHardhatClient = await hreNetwork.viem.getWalletClient(whale, {
	chain: pulsechain
});

const whaleBalance = await publicHardhatClient.readContract({
	address: token,
	abi: abis.token,
	functionName: 'balanceOf',
	args: [whale]
});

console.log(`Whale balance: ${whaleBalance / 10n ** 18n} PLSX`);

const spinner = ora(
	'Transferring tokens from whale to master controlled accounts'
).start();

const txnHashes = await Promise.all(
	addresses.map(async (address) => {
		return walletHardhatClient.writeContract({
			address: token,
			abi: abis.token,
			functionName: 'transfer',
			args: [address, whaleBalance / 20n],
			account: walletHardhatClient.account
		});
	})
);

spinner.succeed('Transfers broadcasted');

await Promise.all(
	txnHashes.map(async (hash) => {
		return publicHardhatClient.waitForTransactionReceipt({
			hash
		});
	})
);

console.log('Transfers complete');

const balances = await Promise.all(
	addresses.map(async (address) => {
		return publicHardhatClient.readContract({
			address: token,
			abi: abis.token,
			functionName: 'balanceOf',
			args: [address]
		});
	})
);

console.table(
	balances.map((balance, ind) => {
		return { address: addresses[ind], balance: balance / 10n ** 18n };
	})
);
