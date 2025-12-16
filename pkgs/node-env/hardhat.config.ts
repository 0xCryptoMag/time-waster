import hardhatToolboxViemPlugin from '@nomicfoundation/hardhat-toolbox-viem';
import { defineConfig } from 'hardhat/config';

export default defineConfig({
	plugins: [hardhatToolboxViemPlugin],
	networks: {
		default: {
			type: 'edr-simulated',
			chainId: 369,
			chainType: 'l1',
			forking: {
				url: 'https://rpc.pulsechain.com'
			}
		}
	},
	chainDescriptors: {
		369: {
			name: 'PulseChain',
			chainType: 'l1',
			hardforkHistory: {
				london: {
					blockNumber: 12_965_000
				}
			}
		}
	}
});
