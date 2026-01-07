import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { FeedbackModal } from "./FeedbackModal";

interface Portfolio {
  _id: Id<"portfolios">;
  title: string;
  description: string;
  author: string;
  category: string;
  tags: string[];
  averageRating?: number;
  totalVotes?: number;
  fileUrl?: string | null;
  _creationTime: number;
}

interface PortfolioCardProps {
  portfolio: Portfolio;
}

export function PortfolioCard({ portfolio }: PortfolioCardProps) {
  const [showFeedback, setShowFeedback] = useState(false);
  const votes = useQuery(api.votes.getVotesByPortfolio, { portfolioId: portfolio._id });
  const userVote = useQuery(api.votes.getUserVote, { portfolioId: portfolio._id });
  const vote = useMutation(api.votes.vote);

  const handleVote = async (voteType: "up" | "down") => {
    try {
      await vote({ portfolioId: portfolio._id, voteType });
    } catch (error) {
      console.error("Failed to vote:", error);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={`text-sm ${i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"}`}
      >
        ★
      </span>
    ));
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
        {portfolio.fileUrl && (
          <div className="aspect-video bg-gray-100 overflow-hidden">
            <img
              src={portfolio.fileUrl}
              alt={portfolio.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        
        <div className="p-6">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="font-semibold text-lg text-gray-900 mb-1">
                {portfolio.title}
              </h3>
              <p className="text-sm text-gray-600">by {portfolio.author}</p>
            </div>
            <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
              {portfolio.category}
            </span>
          </div>

          <p className="text-gray-700 text-sm mb-4 line-clamp-3">
            {portfolio.description}
          </p>

          <div className="flex flex-wrap gap-1 mb-4">
            {portfolio.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
              >
                {tag}
              </span>
            ))}
            {portfolio.tags.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                +{portfolio.tags.length - 3}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {portfolio.averageRating && (
                <div className="flex items-center gap-1">
                  {renderStars(portfolio.averageRating)}
                  <span className="text-sm text-gray-600 ml-1">
                    ({portfolio.averageRating})
                  </span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleVote("up")}
                  className={`p-1 rounded transition-colors ${
                    userVote === "up"
                      ? "text-green-600 bg-green-50"
                      : "text-gray-400 hover:text-green-600"
                  }`}
                >
                  ↑
                </button>
                <span className="text-sm font-medium text-gray-700">
                  {votes?.total || 0}
                </span>
                <button
                  onClick={() => handleVote("down")}
                  className={`p-1 rounded transition-colors ${
                    userVote === "down"
                      ? "text-red-600 bg-red-50"
                      : "text-gray-400 hover:text-red-600"
                  }`}
                >
                  ↓
                </button>
              </div>
            </div>

            <button
              onClick={() => setShowFeedback(true)}
              className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors"
            >
              Give Feedback
            </button>
          </div>
        </div>
      </div>

      {showFeedback && (
        <FeedbackModal
          portfolio={portfolio}
          onClose={() => setShowFeedback(false)}
        />
      )}
    </>
  );
}
