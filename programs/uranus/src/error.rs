use anchor_lang::prelude::*;

#[error_code]
pub enum UranusError {
    #[msg("Invalid owner")]
    InvalidOwner,

    #[msg("Invalid price")]
    InvalidPrice,

    #[msg("Invalid fee wallet")]
    InvalidFeeWallet,
}
