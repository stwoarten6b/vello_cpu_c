use anchor_lang::prelude::*;

#[account]
#[derive(Default)]
pub struct GlobalState {
    pub vault: Pubkey, 
    pub owner: Pubkey,
    pub fee_wallet: Pubkey,
    pub price: u64,
}