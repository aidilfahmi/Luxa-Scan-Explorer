import { GasPrice, SigningStargateClient } from '@cosmjs/stargate';
import { C, withEndpointFallback } from './lib.js';

export async function getSigningClientAndAddress(expectedAddress, injectiveMessage) {
  if (C.id === 'injective') {
    throw new Error(injectiveMessage || 'Injective signing is not supported by this transaction flow.');
  }
  if (typeof window === 'undefined' || !window.keplr) {
    throw new Error('Keplr wallet not found');
  }
  if (typeof window.keplr.getOfflineSignerAuto !== 'function') {
    throw new Error('Update Keplr to use automatic signer selection, including Ledger support.');
  }

  try {
    await window.keplr.enable(C.chainId);
  } catch (error) {
    if (error instanceof Error && /no chain info/i.test(error.message)) {
      throw new Error('Connect Keplr from the header first to add this network.');
    }
    throw error;
  }

  const signer = await window.keplr.getOfflineSignerAuto(C.chainId);
  const accounts = await signer.getAccounts();
  if (!accounts.length) throw new Error('No Keplr account connected');
  const address = accounts[0].address;
  if (expectedAddress && address !== expectedAddress) {
    throw new Error('The active Keplr account changed. Reconnect and try again.');
  }

  const averageGasPrice = C.gasPriceStep?.average ?? 0.025;
  const gasPrice = GasPrice.fromString(`${averageGasPrice}${C.denom}`);
  const client = await withEndpointFallback(
    C,
    'rpc',
    endpoint => SigningStargateClient.connectWithSigner(endpoint, signer, { gasPrice }),
  );
  return { client, address };
}
