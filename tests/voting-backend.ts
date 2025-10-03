import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
const IDL=require("../target/idl/voting_backend.json");
import { BankrunProvider, startAnchor } from "anchor-bankrun";
import { VotingBackend as Voting} from "../target/types/voting_backend";
import { PublicKey, Keypair} from "@solana/web3.js";
import { expect } from "chai";

  const votingAddress=new PublicKey("5GYLYsp6uCh7jK139GgTVJVSJ2gzeKzEUAR8UjaSy4ad")

describe("voting-backend", () => {
  // Configure the client to use the local cluster.


  it("Initialized poll!", async () => {
    // Add your test here.
  const context = await startAnchor("", [{name:"voting_backend",programId:votingAddress}], []);
  	const provider = new BankrunProvider(context);

	const votingProgram = new Program<Voting>(
		IDL,
		provider,
	);
await votingProgram.methods.initializePoll(
  new anchor.BN(1),
  "what is your favorite colour",
  new anchor.BN(0),
  new anchor.BN(1859480119)
).rpc();
const signer = Keypair.generate();

    const [pollPda, bump] = PublicKey.findProgramAddressSync(
      [
        // Buffer.from("poll"),
        // signer.publicKey.toBuffer(),
        new anchor.BN(1).toArrayLike(Buffer, "le", 8), // same as _poll_id.to_le_bytes()
      ],
       votingAddress
    );
    console.log("address",pollPda.toString())
    const poll=await votingProgram.account.poll.fetch(pollPda);
    console.log(poll);
    expect(poll.pollId.toNumber()).to.equal(1);
    expect(poll.description).to.equal("what is your favorite colour");




  });
});
