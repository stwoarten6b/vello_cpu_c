import { PublicKey, SystemProgram } from "@solana/web3.js";
import * as anchor from '@coral-xyz/anchor';
import { GLOBAL_STATE_SEED, VAULT_SEED } from "./constants";
import { GlobalState } from "./types";

export const createInitializeIx = async (
    owner: PublicKey,
    program: anchor.Program
) => {
    const globalState = findGlobalStatePda(program.programId);
    console.log("🚀 ~ globalState:", globalState.toBase58())
    const vault = findVaultPda(program.programId);
    console.log("🚀 ~ vault:", vault.toBase58())

    const ix = await program.methods
        .initialize()
        .accounts({
            owner,
            globalState,
            vault,
            systemProgram: SystemProgram.programId
        })
        .instruction();

    return ix;
}

export const setPriceIx = async (
    owner: PublicKey,
    price: anchor.BN,
    program: anchor.Program
) => {
    const globalState = findGlobalStatePda(program.programId);
    
    const ix = await program.methods
        .setPrice(price)
        .accounts({
            owner,
            globalState
        })
        .instruction();

    return ix;
}

export const setFeeWalletIx = async (
    owner: PublicKey,
    feeWallet: PublicKey,
    program: anchor.Program
) => {
    const globalState = findGlobalStatePda(program.programId);

    const ix = await program.methods
        .setFeeWallet(feeWallet)
        .accounts({
            owner,
            globalState
        })
        .instruction();

    return ix;
}

export const findGlobalStatePda = (programId: PublicKey) => {
    const [globalState] = PublicKey.findProgramAddressSync(
        [Buffer.from(GLOBAL_STATE_SEED)],
        programId
    );
    return globalState;
}

export const getGlobalState = async (program: anchor.Program) => {
    const globalState = findGlobalStatePda(program.programId);
    const globalPoolData = await program.account.globalState.fetch(globalState);

    return {
        key: globalState,
        data: globalPoolData as unknown as GlobalState,
    };
};

export const findVaultPda = (programId: PublicKey) => {
    const [vault] = PublicKey.findProgramAddressSync(
        [Buffer.from(VAULT_SEED)],
        programId
    )
    return vault;
}