use anchor_lang::prelude::*;
use anchor_lang::solana_program::account_info::AccountInfo;
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{ mint_to, Mint, MintTo, Token, TokenAccount },
    metadata::{
        create_master_edition_v3,
        create_metadata_accounts_v3,
        CreateMasterEditionV3,
        CreateMetadataAccountsV3,
        Metadata,
        mpl_token_metadata::types::{ DataV2, Creator, Collection},
    },
};
use crate::{ constants::*, state::*, error::* };
use solana_program::{ program::{ invoke, invoke_signed }, system_instruction };
use std::str::FromStr;

pub fn mint_nft(ctx: Context<MintNft>, name: String, symbol: String, uri: String) -> Result<()> {
    let accts = ctx.accounts;

    require!(
        accts.fee_wallet.key() == accts.global_state.fee_wallet,
        UranusError::InvalidFeeWallet
    );

    // send sol for mint to vault , this will be withdrawheld by owner and swaped with tokens in juptier and burnt later
    invoke(
        &system_instruction::transfer(
            &accts.user.key(),
            &accts.vault.key(),
            accts.global_state.price / 2
        ),
        &[
            accts.user.to_account_info().clone(),
            accts.vault.clone(),
            accts.system_program.to_account_info().clone(),
        ]
    )?;
    // send sol to the fee wallet
    invoke(
        &system_instruction::transfer(
            &accts.user.key(),
            &accts.fee_wallet.key(),
            accts.global_state.price / 2
        ),
        &[
            accts.user.to_account_info().clone(),
            accts.fee_wallet.clone(),
            accts.system_program.to_account_info().clone(),
        ]
    )?;

    // create mint account
    let cpi_context = CpiContext::new(accts.token_program.to_account_info(), MintTo {
        mint: accts.nft_mint.to_account_info(),
        to: accts.user_nft_token_account.to_account_info(),
        authority: accts.user.to_account_info(),
    });
    mint_to(cpi_context, 1)?;

    // create metadata account
    let cpi_context = CpiContext::new(
        accts.token_metadata_program.to_account_info(),
        CreateMetadataAccountsV3 {
            metadata: accts.nft_metadata_account.to_account_info(),
            mint: accts.nft_mint.to_account_info(),
            mint_authority: accts.user.to_account_info(),
            update_authority: accts.user.to_account_info(),
            payer: accts.user.to_account_info(),
            system_program: accts.system_program.to_account_info(),
            rent: accts.rent.to_account_info(),
        }
    );
    let creator = vec![
        Creator {
            address: accts.user.key(),
            verified: false,
            share: 100,
        }
    ];
    msg!("Creator Assigned");

    let collection = Collection {
        verified: false,
        key: Pubkey::from_str(COLLECTION_ADDRESS).unwrap(), // Collection Token
    };
    msg!("Collection Assigned");

    let data_v2 = DataV2 {
        name: name,
        symbol: symbol,
        uri: uri,
        seller_fee_basis_points: 500,
        creators: Some(creator),
        collection: Some(collection),
        uses: None,
    };
    create_metadata_accounts_v3(cpi_context, data_v2, false, true, None)?;

    // create master edition account
    let cpi_context = CpiContext::new(
        accts.token_metadata_program.to_account_info(),
        CreateMasterEditionV3 {
            edition: accts.nft_master_edition_account.to_account_info(),
            mint: accts.nft_mint.to_account_info(),
            update_authority: accts.user.to_account_info(),
            mint_authority: accts.user.to_account_info(),
            payer: accts.user.to_account_info(),
            metadata: accts.nft_metadata_account.to_account_info(),
            token_program: accts.token_program.to_account_info(),
            system_program: accts.system_program.to_account_info(),
            rent: accts.rent.to_account_info(),
        }
    );
    create_master_edition_v3(cpi_context, None)?;

    Ok(())
}

pub fn withdraw_sol(ctx: Context<WithdrawSOL>, amount: u64) -> Result<()> {
    let accts = ctx.accounts;

    if accts.global_state.owner != accts.owner.key() {
        return Err(UranusError::InvalidOwner.into());
    }

    let (_, bump) = Pubkey::find_program_address(&[VAULT_SEED], &crate::ID);

    invoke_signed(
        &system_instruction::transfer(&accts.vault.key(), &accts.owner.key(), amount),
        &[
            accts.vault.to_account_info().clone(),
            accts.owner.to_account_info().clone(),
            accts.system_program.to_account_info().clone(),
        ],
        &[&[VAULT_SEED, &[bump]]]
    )?;

    Ok(())
}

#[derive(Accounts)]
pub struct MintNft<'info> {
    #[account(mut)]
    pub user: Signer<'info>,

    #[account(
        mut,
        seeds = [GLOBAL_STATE_SEED],
        bump,
    )]
    pub global_state: Box<Account<'info, GlobalState>>,

    #[account(
        mut,
        seeds = [VAULT_SEED],
        bump
    )]
    /// CHECK: this should be set by admin
    pub vault: AccountInfo<'info>, // to receive SOL
    /// CHECK:` doc comment explaining why no checks through types are necessary.
    #[account(mut)]
    pub fee_wallet: AccountInfo<'info>,

    #[account(
        init,
        payer = user,
        mint::decimals = 0,
        mint::authority = user.key(),
        mint::freeze_authority = user.key()
    )]
    pub nft_mint: Box<Account<'info, Mint>>,

    #[account(
        init_if_needed,
        payer = user,
        associated_token::mint = nft_mint,
        associated_token::authority = user
    )]
    pub user_nft_token_account: Box<Account<'info, TokenAccount>>,

    /// CHECK: this should be checked with address in global_state
    #[account(
        mut,
    )]
    pub nft_metadata_account: AccountInfo<'info>,

    pub token_program: Program<'info, Token>,
    #[account(
        mut,
    )]
    /// CHECK: this should be checked with address in global_state
    pub nft_master_edition_account: AccountInfo<'info>,

    pub associated_token_program: Program<'info, AssociatedToken>,
    pub token_metadata_program: Program<'info, Metadata>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct WithdrawSOL<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(
        mut,
        seeds = [GLOBAL_STATE_SEED],
        bump
    )]
    pub global_state: Account<'info, GlobalState>,

    #[account(
        mut,
        address = global_state.vault
    )]
    /// CHECK: this should be checked with address in global_state
    pub vault: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
}
