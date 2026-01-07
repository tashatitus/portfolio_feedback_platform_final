import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { PortfolioCard } from "./PortfolioCard";
import { useState } from "react";

interface PortfolioListProps {
  showMyPortfolios?: boolean;
}

export function PortfolioList({ showMyPortfolios = false }: PortfolioListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  const portfolios = useQuery(
    showMyPortfolios ? api.portfolios.myPortfolios : api.portfolios.list,
    showMyPortfolios ? {} : { category: selectedCategory || undefined, search: searchQuery || undefined }
  );

  const categories = ["Web Design", "Mobile App", "Branding", "UI/UX", "Photography", "Illustration"];

  if (portfolios === undefined) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!showMyPortfolios && (
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search portfolios..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      )}

      {portfolios.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📁</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {showMyPortfolios ? "No portfolios yet" : "No portfolios found"}
          </h3>
          <p className="text-gray-600">
            {showMyPortfolios
              ? "Upload your first portfolio to get started!"
              : "Try adjusting your search or category filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolios.map((portfolio) => (
            <PortfolioCard key={portfolio._id} portfolio={portfolio} />
          ))}
        </div>
      )}
    </div>
  );
}
