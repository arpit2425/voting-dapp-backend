use anchor_lang::prelude::*;

declare_id!("5GYLYsp6uCh7jK139GgTVJVSJ2gzeKzEUAR8UjaSy4ad");

#[program]
pub mod voting_backend {
    use super::*;
    pub fn initialize_poll(ctx: Context<InitializePoll>, poll_id: u64, description: String, poll_start: u64, poll_end: u64)->Result<()>{
        let poll=&mut ctx.accounts.poll;
        poll.poll_id=poll_id;
        poll.description=description.clone();
        poll.poll_start=poll_start;
        poll.poll_end=poll_end;
        poll.candidate_amount=0;
        msg!("Poll initialized with poll_id: {}, description: {}, poll_start: {}, poll_end: {}", poll_id, description, poll_start, poll_end);
        Ok(())
    }
    pub fn initialize_candidate(ctx: Context<InitializeCandidate>,candidate_name:String,poll_id:u64)->Result<()>{
        let candidate=&mut ctx.accounts.candidate;
        candidate.candidate_name=candidate_name.clone();
        let poll=&mut ctx.accounts.poll;
        poll.candidate_amount+=1;
        candidate.vote_amount=0;
        msg!("Candidate initialized with candidate_name: {}, poll_id: {}", candidate_name, poll_id);
        Ok(())
    }
    pub fn vote(ctx: Context<Vote>,_candidate_name:String,_poll_id:u64)->Result<()>{
        let candidate=&mut ctx.accounts.candidate;
        candidate.vote_amount+=1;
        msg!("Vote counted for candidate: {}, poll_id: {}", _candidate_name, _poll_id);
        Ok(())
    }

  
}

#[derive(Accounts)]
#[instruction(_poll_id:u64)]
pub struct InitializePoll<'info>{
    #[account(mut)]
    pub signer: Signer<'info>,
    #[account(
        init,
        space=8+Poll::INIT_SPACE,
        payer=signer,
        // seeds=[b"poll",signer.key().as_ref(),_poll_id.to_le_bytes().as_ref()],
        seeds=[_poll_id.to_le_bytes().as_ref()],
        bump
    )]
    pub poll: Account<'info, Poll>,
    pub system_program: Program<'info, System>,

}
#[derive(Accounts)]
#[instruction(candidate_name:String,poll_id:u64)]
pub struct InitializeCandidate<'info>{
    #[account(mut)]
    pub signer: Signer<'info>,
    #[account(
        init,
        space=8+Candidate::INIT_SPACE,
        payer=signer,
        // seeds=[b"candidate",signer.key().as_ref(),_poll_id.to_le_bytes().as_ref()],
        seeds=[poll_id.to_le_bytes().as_ref(),candidate_name.as_bytes()],
        bump
    )]  
    pub candidate: Account<'info, Candidate>,
    #[account(
        mut,
        seeds=[poll_id.to_le_bytes().as_ref()],
        bump,
     )]
    pub poll: Account<'info, Poll>,
    pub system_program: Program<'info, System>,

}
#[derive(Accounts)]
#[instruction(candidate_name:String,poll_id:u64)]
pub struct Vote<'info>{
    #[account(mut)]
    pub signer: Signer<'info>,
    #[account(
        mut,
        seeds=[poll_id.to_le_bytes().as_ref(),candidate_name.as_bytes()],
        bump,
     )]
    pub candidate: Account<'info, Candidate>,
        #[account(
        seeds=[poll_id.to_le_bytes().as_ref()],
        bump,
     )]
    pub poll: Account<'info, Poll>,
    pub system_program: Program<'info, System>,

}


#[account]
#[derive(InitSpace)]
pub struct Poll{
    pub poll_id:u64,
    #[max_len(280)]
    pub description:String,
    pub poll_start:u64,
    pub poll_end:u64,
    pub candidate_amount:u64

}

#[account]
#[derive(InitSpace)]
pub struct Candidate{
    #[max_len(30)]
    pub candidate_name:String,
    pub vote_amount:u64


}

