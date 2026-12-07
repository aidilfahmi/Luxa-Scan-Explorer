import { GasPrice, SigningStargateClient } from '@cosmjs/stargate';
import { C, withEndpointFallback } from './lib.js';

export const WALLET_PROVIDER_KEY = 'explorer:wallet-provider';

export function getPreferredWalletProvider() {
  if (typeof window === 'undefined') return null;
  let saved = '';
  try {
    saved = localStorage.getItem(WALLET_PROVIDER_KEY) || '';
  } catch { /* ignore */ }

  if (saved === 'luxa' && window.luxa) return { id: 'luxa', name: 'Spider Vault', api: window.luxa };
  if (saved === 'keplr' && window.keplr) return { id: 'keplr', name: 'Keplr', api: window.keplr };
  if (window.luxa && !window.keplr) return { id: 'luxa', name: 'Spider Vault', api: window.luxa };
  if (window.keplr) return { id: 'keplr', name: 'Keplr', api: window.keplr };
  if (window.luxa) return { id: 'luxa', name: 'Spider Vault', api: window.luxa };
  return null;
}

export async function getSigningClientAndAddress(expectedAddress, injectiveMessage) {
  if (C.id === 'injective') {
    throw new Error(injectiveMessage || 'Injective signing is not supported by this transaction flow.');
  }

  const active = getPreferredWalletProvider();
  if (!active) {
    throw new Error('No compatible wallet found. Install Spider Vault or Keplr.');
  }

  const { id, name, api } = active;
  try {
    if (id === 'luxa' && typeof api.connect === 'function') {
      await api.connect();
    } else if (typeof api.enable === 'function') {
      await api.enable(C.chainId);
    }
  } catch (error) {
    if (error instanceof Error && /no chain info/i.test(error.message)) {
      throw new Error(`Connect ${name} from the header first to add this network.`);
    }
    throw error;
  }

  let signer = null;
  if (typeof api.getOfflineSignerAuto === 'function') {
    signer = await api.getOfflineSignerAuto(C.chainId);
  } else if (typeof api.getOfflineSigner === 'function') {
    signer = await api.getOfflineSigner(C.chainId);
  } else if (typeof api.getOfflineSignerOnlyAmino === 'function') {
    signer = await api.getOfflineSignerOnlyAmino(C.chainId);
  }
  if (!signer) {
    throw new Error(`${name} does not expose an offline Cosmos signer in this browser.`);
  }

  const accounts = await signer.getAccounts();
  if (!accounts.length) throw new Error(`No ${name} account connected`);
  const address = accounts[0].address;
  if (expectedAddress && address !== expectedAddress) {
    throw new Error(`The active ${name} account changed. Reconnect and try again.`);
  }

  const averageGasPrice = C.gasPriceStep?.average ?? 0.025;
  const gasPrice = GasPrice.fromString(`${averageGasPrice}${C.denom}`);
  const client = await withEndpointFallback(
    C,
    'rpc',
    endpoint => SigningStargateClient.connectWithSigner(endpoint, signer, { gasPrice }),
  );
  return { client, address, provider: id, providerName: name };
}
