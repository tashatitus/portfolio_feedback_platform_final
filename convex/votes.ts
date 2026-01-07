import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getVotesByPortfolio = query({
  args: { portfolioId: v.id("portfolios") },
  handler: async (ctx, args) => {
    const votes = await ctx.db
      .query("votes")
      .withIndex("by_portfolio", (q) => q.eq("portfolioId", args.portfolioId))
      .collect();

    const upvotes = votes.filter((vote) => vote.voteType === "up").length;
    const downvotes = votes.filter((vote) => vote.voteType === "down").length;

    return { upvotes, downvotes, total: upvotes - downvotes };
  },
});

export const getUserVote = query({
  args: { portfolioId: v.id("portfolios") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const vote = await ctx.db
      .query("votes")
      .withIndex("by_user_portfolio", (q) =>
        q.eq("userId", userId).eq("portfolioId", args.portfolioId)
      )
      .unique();

    return vote?.voteType || null;
  },
});

export const vote = mutation({
  args: {
    portfolioId: v.id("portfolios"),
    voteType: v.union(v.literal("up"), v.literal("down")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Check if user already voted
    const existingVote = await ctx.db
      .query("votes")
      .withIndex("by_user_portfolio", (q) =>
        q.eq("userId", userId).eq("portfolioId", args.portfolioId)
      )
      .unique();

    if (existingVote) {
      if (existingVote.voteType === args.voteType) {
        // Remove vote if clicking same vote type
        await ctx.db.delete(existingVote._id);
      } else {
        // Update vote type
        await ctx.db.patch(existingVote._id, { voteType: args.voteType });
      }
    } else {
      // Create new vote
      await ctx.db.insert("votes", {
        portfolioId: args.portfolioId,
        userId,
        voteType: args.voteType,
      });
    }

    // Update portfolio total votes
    await updatePortfolioVotes(ctx, args.portfolioId);
  },
});

async function updatePortfolioVotes(ctx: any, portfolioId: any) {
  const votes = await ctx.db
    .query("votes")
    .withIndex("by_portfolio", (q: any) => q.eq("portfolioId", portfolioId))
    .collect();

  const upvotes = votes.filter((vote: any) => vote.voteType === "up").length;
  const downvotes = votes.filter((vote: any) => vote.voteType === "down").length;

  await ctx.db.patch(portfolioId, {
    totalVotes: upvotes - downvotes,
  });
}
