import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { VotingBackend } from "../target/types/voting_backend";
import { expect } from "chai";

describe("voting_backend (skip-local-validator)", () => {
  // Connect to the cluster defined in your Anchor.toml (localnet or devnet)
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.VotingBackend as Program<VotingBackend>;

  let pollPda: anchor.web3.PublicKey;
  let candidatePda: anchor.web3.PublicKey;
    let candidatePda2: anchor.web3.PublicKey;

  const pollId = new anchor.BN(1);
  const candidateName = "Golang";
   const candidateName2 = "Rust";
  const pollDescription = "Vote for your favorite programming language?";
  const pollStart = new anchor.BN(Date.now());
  const pollEnd = new anchor.BN(Date.now() + 1000 * 60 * 60);

  before(async () => {
    // Derive poll PDA using the same seeds as your contract
    [pollPda] = await anchor.web3.PublicKey.findProgramAddress(
      [pollId.toArrayLike(Buffer, "le", 8)],
      program.programId
    );

 
  });

  it("Initializes a poll", async () => {
    try {
      await program.methods
        .initializePoll(pollId, pollDescription, pollStart, pollEnd)
        .rpc();

      const pollAccount = await program.account.poll.fetch(pollPda);
      expect(pollAccount.pollId.toString()).to.equal(pollId.toString());
      expect(pollAccount.description).to.equal(pollDescription);
      expect(pollAccount.candidateAmount.toNumber()).to.equal(0);
    } catch (err: any) {
      console.log("Error logs:", err.logs);
      throw err;
    }
  });

  it("Initializes a candidate", async () => {
    try {
      await program.methods
        .initializeCandidate(candidateName, pollId)
        .accounts({
          signer: provider.wallet.publicKey,
        })
        .rpc();
        await program.methods
        .initializeCandidate(candidateName2, pollId)
        .accounts({
          signer: provider.wallet.publicKey,
        })
        .rpc();   
        //  Derive candidate PDA using the same seeds as your contract
    [candidatePda] = await anchor.web3.PublicKey.findProgramAddress(
      [pollId.toArrayLike(Buffer, "le", 8), Buffer.from(candidateName)],
      program.programId
    );  
     [candidatePda2] = await anchor.web3.PublicKey.findProgramAddress(
      [pollId.toArrayLike(Buffer, "le", 8), Buffer.from(candidateName2)],
      program.programId
    );  

      const candidateAccount = await program.account.candidate.fetch(candidatePda);

      const candidateAccount2 = await program.account.candidate.fetch(candidatePda2);
      const pollAccount = await program.account.poll.fetch(pollPda);
      console.log(candidateAccount)

      expect(candidateAccount.candidateName).to.equal(candidateName);
      expect(candidateAccount.voteAmount.toNumber()).to.equal(0);
      expect(pollAccount.candidateAmount.toNumber()).to.equal(2);
       expect(candidateAccount2.candidateName).to.equal(candidateName2);
      expect(candidateAccount2.voteAmount.toNumber()).to.equal(0);
     
    } catch (err: any) {
      console.log("Error logs:", err.logs);
      throw err;
    }
  });

  it("Casts a vote", async () => {
    try {
      await program.methods
        .vote(candidateName, pollId)
        .accounts({
          signer: provider.wallet.publicKey,
        })
        .rpc();

      const candidateAccount = await program.account.candidate.fetch(candidatePda);
      console.log(candidateAccount)
      expect(candidateAccount.voteAmount.toNumber()).to.equal(1);
    } catch (err: any) {
      console.log("Error logs:", err.logs);
      throw err;
    }
  });
});
