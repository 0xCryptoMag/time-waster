import { Master } from './master.js';

import dotenv from 'dotenv';

dotenv.config({ path: '../../.env' });

const mnemonic = process.env.MNEMONIC;

if (!mnemonic) {
	throw new Error('MNEMONIC is not set');
}

const master = await Master.create(mnemonic);

master.setGetBalanceIntervals();
master.start();
