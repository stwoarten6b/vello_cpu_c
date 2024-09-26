import { Program, Wallet, web3 } from '@coral-xyz/anchor';
import NodeWallet from '@coral-xyz/anchor/dist/cjs/nodewallet';
import * as anchor from '@coral-xyz/anchor';
import { Connection, Keypair } from '@solana/web3.js';
import fs from 'fs';
import { PROGRAM_ID } from '../lib/constants';
import { IDL } from '../target/types/uranus';
import { getGlobalState } from '../lib/scripts';

interface ISetConnectionParams {
    cluster: web3.Cluster; // env from CLI global params
    wallet: NodeWallet | Wallet; // needs to be both for TS & CLI differences
    rpc?: string;
    fm?: number;
}
let solConnection: Connection = null;
let program: Program = null;
let provider: anchor.Provider = null;
let payer: NodeWallet | Wallet = null;
let feeMultiplier: number = 1;
let programId = new anchor.web3.PublicKey(PROGRAM_ID);

export const loadWalletFromKeypair = (keypair: string) => {
    console.log('Keypair Path:', keypair);
    const walletKeypair = Keypair.fromSecretKey(
        Uint8Array.from(JSON.parse(fs.readFileSync(keypair, 'utf-8'))),
        { skipValidation: true }
    );
    const wallet = new NodeWallet(walletKeypair);
    return wallet;
};

export const setConnection = async ({
    cluster,
    wallet,
    rpc,
    fm,
}: ISetConnectionParams) => {
    console.log('Solana Cluster:', cluster);
    console.log('RPC URL:', rpc);
    console.log('Fee Multiplier:', fm);

    if (!rpc) {
        solConnection = new web3.Connection(web3.clusterApiUrl(cluster));
    } else {
        solConnection = new web3.Connection(rpc);
    }

    // Configure the client to use the local cluster.
    anchor.setProvider(
        new anchor.AnchorProvider(solConnection, wallet, {
            skipPreflight: true,
            commitment: 'confirmed',
        })
    );
    payer = wallet;

    provider = anchor.getProvider();
    console.log('Wallet Address: ', wallet.publicKey.toBase58());

    // Generate the program client from IDL.
    program = new anchor.Program(IDL as anchor.Idl, programId);
    console.log('ProgramId: ', program.programId.toBase58());

    if (fm) {
        feeMultiplier = fm;
        console.log('Fee Multiplier: ', fm);
    }
};

export const getGlobalInfo = async () => {
    const globalState = await getGlobalState(program);
    console.log('global state: ', globalState);
};