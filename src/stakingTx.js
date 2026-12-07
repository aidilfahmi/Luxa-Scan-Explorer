import { C } from './lib.js';
import { getSigningClientAndAddress } from './signingClient.js';

export function toBaseUnits(amountStr) {
  const decimals = C.decimals ?? 6;
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 36) {
    throw new Error('Invalid chain decimal configuration');
  }

  const clean = String(amountStr).trim();
  const match = /^(\d+)(?:\.(\d+))?$/.exec(clean);
  if (!match) throw new Error('Enter a valid positive amount');

  const fraction = match[2] || '';
  if (fraction.length > decimals) throw new Error(`Max ${decimals} decimals allowed`);

  const base = 10n ** BigInt(decimals);
  const fractionalUnits = fraction ? BigInt(fraction.padEnd(decimals, '0')) : 0n;
  const amount = BigInt(match[1]) * base + fractionalUnits;
  if (amount <= 0n) throw new Error('Amount must be greater than 0');
  return amount.toString();
}

export async function sendStakeTx({
  type,
  validatorAddress,
  amount,
  allValidators = [],
  expectedDelegator,
}) {
  const { client, address: delegator } = await getSigningClientAndAddress(
    expectedDelegator,
    'Injective uses ethsecp256k1 signing; use Keplr native staking for INJ.',
  );
  try {
    if (type === 'claim') {
      const validators = [...new Set(allValidators.filter(Boolean))];
      if (!validators.length) throw new Error('No rewards to claim');
      const messages = validators.map(address => ({
        typeUrl: '/cosmos.distribution.v1beta1.MsgWithdrawDelegatorReward',
        value: { delegatorAddress: delegator, validatorAddress: address },
      }));
      const result = await client.signAndBroadcast(
        delegator,
        messages,
        'auto',
        'Claimed via Scan Explorer',
      );
      if (result.code !== 0) throw new Error(result.rawLog || 'Claim failed');
      return result.transactionHash;
    }

    if (type !== 'delegate' && type !== 'undelegate') {
      throw new Error('Unsupported staking action');
    }
    if (!validatorAddress) throw new Error('Validator address is required');

    const typeUrl = type === 'undelegate'
      ? '/cosmos.staking.v1beta1.MsgUndelegate'
      : '/cosmos.staking.v1beta1.MsgDelegate';
    const message = {
      typeUrl,
      value: {
        delegatorAddress: delegator,
        validatorAddress,
        amount: { denom: C.denom, amount: toBaseUnits(amount) },
      },
    };
    const result = await client.signAndBroadcast(
      delegator,
      [message],
      'auto',
      type === 'undelegate' ? 'Undelegated via Scan Explorer' : 'Staked via Scan Explorer',
    );
    if (result.code !== 0) throw new Error(result.rawLog || 'Staking transaction failed');
    return result.transactionHash;
  } finally {
    client.disconnect();
  }
}
