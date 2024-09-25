use anchor_lang::prelude::*;
use crate::{constants::*, state::*, error::*};
use std::mem::size_of;

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(
        init,
        seeds = [GLOBAL_STATE_SEED],
        bump,
        space = 8 + size_of::<GlobalState>(),
        payer = owner,
    )]
    pub global_state: Box<Account<'info, GlobalState>>,

    #[account(
        mut,
        seeds = [VAULT_SEED],
        bump
    )]
    /// CHECK: this should be set by admin
    pub vault: AccountInfo<'info>,  // to receive SOL

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ManageState<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(
        mut,
        seeds = [GLOBAL_STATE_SEED],
        bump
    )]
    pub global_state: Box<Account<'info, GlobalState>>
}

pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
    let accts = ctx.accounts;

    accts.global_state.vault = accts.vault.key();
    accts.global_state.owner = accts.owner.key();

    Ok(())
}


pub fn set_price(ctx: Context<ManageState>, price: u64) -> Result<()> {
    let accts = ctx.accounts;

    require!(accts.owner.key() == accts.global_state.owner, UranusError::InvalidOwner);
    require!(price > 0, UranusError::InvalidPrice);

    accts.global_state.price = price;

    Ok(())
}

pub fn set_fee_wallet(ctx: Context<ManageState>, fee_wallet: Pubkey) -> Result<()> {
    let accts = ctx.accounts;

    require!(accts.owner.key() == accts.global_state.owner, UranusError::InvalidOwner);

    accts.global_state.fee_wallet = fee_wallet;

    Ok(())
}