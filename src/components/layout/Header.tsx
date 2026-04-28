import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { Badge } from "@/components/ui/badge";



export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const { totalItems } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-primary shadow-lg transition-all duration-300">
      {/* Top bar: Logo + Name left, Cart right - hides on scroll */}
      <div
        className={`container flex items-center justify-between gap-2 transition-all duration-300 overflow-hidden ${
          scrolled ? "max-h-0 py-0 opacity-0" : "max-h-20 py-2.5 opacity-100"
        }`}
      >
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center font-heading font-bold text-sm text-accent-foreground">VG</div>
          <span className="font-heading text-lg font-bold text-primary-foreground">Vipin Gupta</span>
        </Link>

        <div className="flex items-center">
          <Link to="/cart" className="relative p-2 text-primary-foreground hover:opacity-80 transition-opacity">
            <ShoppingCart className="w-6 h-6" />
            {totalItems > 0 && (
              <Badge className="absolute -top-0.5 -right-0.5 bg-accent text-accent-foreground text-[10px] h-5 w-5 flex items-center justify-center p-0 rounded-full border-0">{totalItems}</Badge>
            )}
          </Link>
        </div>
      </div>

      {/* Search bar - clicking navigates to search page */}
      <div className="container pb-2.5 pt-1">
        <button
          onClick={() => navigate("/search")}
          className="flex items-center w-full bg-card rounded-lg overflow-hidden text-left"
        >
          <Search className="w-4 h-4 ml-3 text-muted-foreground shrink-0" />
          <span className="flex-1 px-3 py-2.5 text-sm text-muted-foreground">
            Search for products, brands...
          </span>
        </button>
      </div>


    </header>
  );
}
