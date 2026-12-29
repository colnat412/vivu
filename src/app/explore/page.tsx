import ExploreView from "@/features/explore/components/ExploreView";

export default async function ExplorePage({ searchParams }: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const initialTab = (await searchParams).tab === "places" ? "places" : "itineraries";
  return <ExploreView key={initialTab} initialTab={initialTab} />;
}
