pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
use instructions::*;
pub use state::*;

declare_id!("HRceqCTGW1vmA4aVq96x76C5PvYDVYTfaCTKLUZnivMT");

#[program]
pub mod uranus {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        instructions::initialize(ctx)
    }

    pub fn set_price(ctx: Context<ManageState>, price: u64) -> Result<()> {
        instructions::set_price(ctx, price)
    }

    pub fn set_fee_wallet(ctx: Context<ManageState>, fee_wallet: Pubkey) -> Result<()> {
        instructions::set_fee_wallet(ctx, fee_wallet)
    }

    pub fn mint_nft(
        ctx: Context<MintNft>,    
        name: String,
        symbol: String,
        uri: String
    ) -> Result<()> {
        instructions::mint_nft(ctx,name,symbol,uri)
    }

    pub fn withdraw_sol(ctx: Context<WithdrawSOL>, amount: u64) -> Result<()> {
        instructions::withdraw_sol(ctx, amount)
    }

}
