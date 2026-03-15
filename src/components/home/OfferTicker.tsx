export function OfferTicker() {
  const offers = "FREE Delivery All Over Pakistan ✨ Easy 12-Month Plans on all items ✨ Special Discount on Advance Payments ✨";
  const repeatedOffers = Array(3).fill(offers).join(" ");
  return (
    <div className="bg-primary text-primary-foreground py-2 overflow-hidden whitespace-nowrap">
      <div className="flex animate-scroll-left">
        <p className="text-sm font-bold">{repeatedOffers}</p>
      </div>
    </div>
  )
}
