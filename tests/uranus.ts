// import * as anchor from "@coral-xyz/anchor";
// import { Program } from "@coral-xyz/anchor";
// import { Uranus } from "../target/types/uranus";


// import { TOKEN_PROGRAM_ID, createAccount, createInitializeMintInstruction, MINT_SIZE, getMinimumBalanceForRentExemptMint, createMint, createAssociatedTokenAccount, getAssociatedTokenAddress, ASSOCIATED_TOKEN_PROGRAM_ID, mintTo, mintToChecked, getAccount, getMint, getAssociatedTokenAddressSync, createAssociatedTokenAccountInstruction, createMintToCheckedInstruction } from "@solana/spl-token";
// import {
//   findMasterEditionPda,
//   findMetadataPda,
//   mplTokenMetadata,
//   MPL_TOKEN_METADATA_PROGRAM_ID,
// } from "@metaplex-foundation/mpl-token-metadata";
// import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
// import { publicKey } from "@metaplex-foundation/umi";
// import { walletAdapterIdentity } from "@metaplex-foundation/umi-signer-wallet-adapters";

// import * as bs58 from "bs58";
// import { SystemProgram, Keypair, PublicKey, Transaction, SYSVAR_RENT_PUBKEY, SYSVAR_CLOCK_PUBKEY, Connection, clusterApiUrl, sendAndConfirmTransaction } from "@solana/web3.js";


// describe("uranus", () => {
//   // Configure the client to use the local cluster.
//   anchor.setProvider(anchor.AnchorProvider.env());

//   const program = anchor.workspace.Uranus as Program<Uranus>;

//   let globalStateAccount, vaultAccount: PublicKey;
//   let globalStateBump, vaultBump: number;

//   let owner = Keypair.fromSecretKey(
//     Uint8Array.from([])
//   );


  
//   it("GET PDA", async() => {
//     [globalStateAccount, globalStateBump] = await anchor.web3.PublicKey.findProgramAddress(
//       [Buffer.from("GLOBAL-STATE-SEED")],
//       program.programId
//     );

//     [vaultAccount, vaultBump] = await anchor.web3.PublicKey.findProgramAddress(
//       [Buffer.from("VAULT-SEED")],
//       program.programId
//     );
//   });
//   it("Is initialized!", async () => {
//     const tx = await program.rpc.initialize(
//       {
//         accounts: {
//           owner: owner.publicKey,
//           globalState: globalStateAccount,
//           vault: vaultAccount,
//           systemProgram: SystemProgram.programId
//         },
//         signers: [owner]
//       }
//     );
//     console.log("tx->", tx);
//   });

//   it("set price", async() => {
//     const price = 100000000;
//     const tx = await program.rpc.setPrice(
//       new anchor.BN(price),{
//         accounts: {
//           owner: owner.publicKey,
//           globalState: globalStateAccount
//         },
//         signers: [owner]
//       }
//     );
//     console.log("setting price tx->", tx);
//     const globalStateData = await program.account.globalState.fetch(globalStateAccount);
//     console.log("globalStateData->", globalStateData);
//   });

//   it("set fee wallet", async() => {
//     const feeWallet = new PublicKey("Bmed1qoe6u8VxmJ5p6SW77fb7LiSqWmQdTtKTz5dyh62");
//     const tx = await program.rpc.setFeeWallet(
//       feeWallet,{
//         accounts: {
//           owner: owner.publicKey,
//           globalState: globalStateAccount
//         },
//         signers: [owner]
//       }
//     );
//     console.log("setting feeWallet tx->", tx);
//     const globalStateData = await program.account.globalState.fetch(globalStateAccount);
//     console.log("globalStateData->", globalStateData);
//   });
//   it("Mint nft", async() => {
//     const feeWallet = new PublicKey("Bmed1qoe6u8VxmJ5p6SW77fb7LiSqWmQdTtKTz5dyh62");
//     // generate the mint account
//     const mint = anchor.web3.Keypair.generate();
//     const nftTokenAccount = await getAssociatedTokenAddress(
//       mint.publicKey,
//       owner.publicKey
//     );

//     // Derive the associated token address account for the mint
//     const associatedTokenAccount = await getAssociatedTokenAddress(
//       mint.publicKey,
//       owner.publicKey
//     );

//     const umi = createUmi("https://api.devnet.solana.com")
//       .use(walletAdapterIdentity(owner))
//       .use(mplTokenMetadata());

//     // derive the metadata account
//     let metadataAccount = findMetadataPda(umi, {
//       mint: publicKey(mint.publicKey),
//     })[0];

//     //derive the master edition pda
//     let masterEditionAccount = findMasterEditionPda(umi, {
//       mint: publicKey(mint.publicKey),
//     })[0];

//     const metadata = {
//       name: "Basic Uranus",
//       symbol: "Uranus",
//       uri: "https://raw.githubusercontent.com/687c/solana-nft-native-client/main/metadata.json",
//     };

//     const rentSysvar = anchor.web3.SYSVAR_RENT_PUBKEY;

//     const tx = await program.rpc.mintNft(
//       metadata.name,
//       metadata.symbol,
//       metadata.uri, {
//         accounts: {
//           user: owner.publicKey,
//           globalState: globalStateAccount,
//           vault: vaultAccount,
//           feeWallet: feeWallet,
//           nftMint: mint.publicKey,
//           userNftTokenAccount:associatedTokenAccount,
//           nftMetadataAccount:metadataAccount,
//           nftMasterEditionAccount:masterEditionAccount,
//           tokenProgram:TOKEN_PROGRAM_ID,
//           associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
//           tokenMetadataProgram: MPL_TOKEN_METADATA_PROGRAM_ID,
//           systemProgram: SystemProgram.programId,
//           rent: rentSysvar
//         },
//         signers: [owner, mint]
//       }
//     );
//     console.log("tx->", tx);
//   })
// });
