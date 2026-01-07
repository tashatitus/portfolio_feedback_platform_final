import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  portfolios: defineTable({
    title: v.string(),
    description: v.string(),
    authorId: v.id("users"),
    fileId: v.optional(v.id("_storage")),
    category: v.string(),
    tags: v.array(v.string()),
    status: v.union(v.literal("draft"), v.literal("published")),
    averageRating: v.optional(v.number()),
    totalVotes: v.optional(v.number()),
  })
    .index("by_author", ["authorId"])
    .index("by_category", ["category"])
    .index("by_status", ["status"])
    .searchIndex("search_portfolios", {
      searchField: "title",
      filterFields: ["category", "status"],
    }),

  feedback: defineTable({
    portfolioId: v.id("portfolios"),
    authorId: v.id("users"),
    comment: v.string(),
    rating: v.number(), // 1-5 stars
    category: v.string(), // "design", "usability", "content", "technical"
  })
    .index("by_portfolio", ["portfolioId"])
    .index("by_author", ["authorId"]),

  votes: defineTable({
    portfolioId: v.id("portfolios"),
    userId: v.id("users"),
    voteType: v.union(v.literal("up"), v.literal("down")),
  })
    .index("by_portfolio", ["portfolioId"])
    .index("by_user_portfolio", ["userId", "portfolioId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
