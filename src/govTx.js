import { getSigningClientAndAddress } from './signingClient.js';

const VOTE_TYPE_URLS = {
  v1: '/cosmos.gov.v1.MsgVote',
  v1beta1: '/cosmos.gov.v1beta1.MsgVote',
};

// Cosmos SDK VoteOption: 1 = yes, 2 = abstain, 3 = no, 4 = no with veto.
export async function sendVoteTx({ proposalId, option, govVersion = 'v1' }) {
  const id = String(proposalId);
  if (!/^[1-9]\d*$/.test(id)) throw new Error('Invalid proposal ID');
  if (![1, 2, 3, 4].includes(option)) throw new Error('Invalid vote option');
  const typeUrl = VOTE_TYPE_URLS[govVersion];
  if (!typeUrl) throw new Error('Unsupported governance API version');

  const { client, address: voter } = await getSigningClientAndAddress(
    undefined,
    'Injective uses ethsecp256k1 signing; vote via Keplr Governance.',
  );
  try {
    const message = {
      typeUrl,
      value: {
        proposalId: BigInt(id),
        voter,
        option,
      },
    };
    const result = await client.signAndBroadcast(
      voter,
      [message],
      'auto',
      'Voted via Scan Explorer',
    );
    if (result.code !== 0) throw new Error(result.rawLog || 'Vote transaction failed');
    return result.transactionHash;
  } finally {
    client.disconnect();
  }
}
