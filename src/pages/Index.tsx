import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock3,
  Heart,
  Instagram,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";

type Category = "All" | "Signatures" | "Cakes" | "Pastries" | "Cookies";
type ProductCategory = Exclude<Category, "All">;

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  image: string;
  label: string;
  accent: string;
  featured?: boolean;
};

type CartLine = Product & { quantity: number };

const products: Product[] = [
  {
    id: "pistachio-cloud",
    name: "Pistachio Cloud",
    description: "Pistachio sponge, vanilla silk, toasted kataifi",
    price: 9.5,
    category: "Signatures",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=88",
    label: "Zara classic",
    accent: "sage",
    featured: true,
  },
  {
    id: "raspberry-rose",
    name: "Raspberry Rose",
    description: "Rose chiffon, raspberry compote, pink velvet cream",
    price: 8.75,
    category: "Signatures",
    image:
      "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=1000&q=88",
    label: "Best seller",
    accent: "rose",
    featured: true,
  },
  {
    id: "salted-caramel",
    name: "Salted Caramel Tart",
    description: "Brown butter crust, soft caramel, smoked sea salt",
    price: 8.25,
    category: "Cakes",
    image:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1000&q=88",
    label: "Baked today",
    accent: "amber",
  },
  {
    id: "morning-croissant",
    name: "Morning Croissant",
    description: "72-hour laminated dough, cultured butter, flaky layers",
    price: 5.5,
    category: "Pastries",
    image:
      "https://images.unsplash.com/photo-1725545901708-27d59e5c4226?auto=format&fit=crop&w=1000&q=88",
    label: "Warm at 8am",
    accent: "butter",
  },
  {
    id: "chocolate-cookie",
    name: "The Soft Chocolate",
    description: "70% dark chocolate, brown sugar, a little sea salt",
    price: 4.25,
    category: "Cookies",
    image:
      "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=1000&q=88",
    label: "Box of 6 available",
    accent: "cocoa",
  },
  {
    id: "lemon-olive-oil",
    name: "Lemon Olive Oil Cake",
    description: "Bright lemon, fruity olive oil, whipped mascarpone",
    price: 7.95,
    category: "Cakes",
    image:
      "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=1000&q=88",
    label: "New this week",
    accent: "lemon",
  },
];

const categories: Category[] = ["All", "Signatures", "Cakes", "Pastries", "Cookies"];

const formatPrice = (price: number): string =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);

const totalCartItems = (cart: Record<string, number>): number =>
  Object.values(cart).reduce((sum: number, quantity: number) => sum + quantity, 0);

function Index() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isOrderPlaced, setIsOrderPlaced] = useState<boolean>(false);

  const filteredProducts = useMemo<Product[]>(() => {
    const categoryProducts: Product[] =
      activeCategory === "All"
        ? products
        : products.filter((product: Product) => product.category === activeCategory);
    const normalizedQuery: string = searchQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return categoryProducts;
    }

    return categoryProducts.filter((product: Product) =>
      `${product.name} ${product.description}`.toLowerCase().includes(normalizedQuery),
    );
  }, [activeCategory, searchQuery]);

  const cartLines = useMemo<CartLine[]>(() => {
    return products
      .filter((product: Product) => (cart[product.id] ?? 0) > 0)
      .map((product: Product) => ({ ...product, quantity: cart[product.id] ?? 0 }));
  }, [cart]);

  const cartTotal = useMemo<number>(
    () => cartLines.reduce((sum: number, line: CartLine) => sum + line.price * line.quantity, 0),
    [cartLines],
  );

  const cartCount: number = totalCartItems(cart);

  useEffect(() => {
    const isModalOpen: boolean = isCartOpen || selectedProduct !== null;
    document.body.style.overflow = isModalOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartOpen, selectedProduct]);

  const addToCart = (productId: string): void => {
    setCart((currentCart: Record<string, number>) => ({
      ...currentCart,
      [productId]: (currentCart[productId] ?? 0) + 1,
    }));
  };

  const updateQuantity = (productId: string, change: number): void => {
    setCart((currentCart: Record<string, number>) => {
      const nextQuantity: number = (currentCart[productId] ?? 0) + change;
      if (nextQuantity <= 0) {
        const { [productId]: _removed, ...remainingCart } = currentCart;
        return remainingCart;
      }
      return { ...currentCart, [productId]: nextQuantity };
    });
  };

  const openCheckout = (): void => {
    if (cartLines.length > 0) {
      setIsCheckoutOpen(true);
    }
  };

  const handleOrderSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setIsOrderPlaced(true);
    setCart({});
  };

  const closeCart = (): void => {
    setIsCartOpen(false);
    setIsCheckoutOpen(false);
  };

  return (
    <div className="zara-app">
      <div className="announcement-bar">
        <span>Free local delivery on orders over $45</span>
        <span className="announcement-dot" />
        <span>Pickup from 8am · Wednesday to Sunday</span>
      </div>

      <header className="site-header">
        <a className="brand-mark" href="#top" aria-label="Zara Desserts home">
          <span className="brand-mark-icon">z</span>
          <span>
            <strong>zara</strong>
            <small>desserts</small>
          </span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a href="#menu">Menu</a>
          <a href="#story">Our story</a>
          <a href="#visit">Visit us</a>
        </nav>

        <div className="header-actions">
          <button
            className="icon-button search-toggle"
            type="button"
            aria-label={searchOpen ? "Close search" : "Search desserts"}
            onClick={() => setSearchOpen((open: boolean) => !open)}
          >
            {searchOpen ? <X size={18} strokeWidth={1.8} /> : <Search size={18} strokeWidth={1.8} />}
          </button>
          <button className="bag-button" type="button" onClick={() => setIsCartOpen(true)}>
            <ShoppingBag size={17} strokeWidth={1.8} />
            <span>Bag</span>
            <b>{cartCount}</b>
          </button>
        </div>
      </header>

      {searchOpen && (
        <div className="search-drawer">
          <div className="search-inner">
            <Search size={20} strokeWidth={1.6} />
            <input
              autoFocus
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search cakes, cookies, croissants..."
              aria-label="Search desserts"
            />
            {searchQuery && (
              <button type="button" aria-label="Clear search" onClick={() => setSearchQuery("")}>
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      )}

      <main id="top">
        <section className="hero-section page-width">
          <div className="hero-copy">
            <p className="eyebrow"><Sparkles size={14} /> Small batch, big feeling</p>
            <h1>Good things<br /><em>take time.</em></h1>
            <p className="hero-description">
              Thoughtful little desserts made by hand in our neighborhood kitchen. Seasonal flavors, soft centers, and no shortcuts.
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="#menu">Explore the menu <ArrowDownRight size={16} /></a>
              <a className="text-link" href="#story">Meet Zara <ArrowUpRight size={15} /></a>
            </div>
            <div className="hero-note">
              <div className="mini-avatars" aria-hidden="true">
                <span>J</span><span>M</span><span>A</span>
              </div>
              <p><strong>Loved locally</strong><br /><span>4.9 from 240+ sweet tooths</span></p>
            </div>
          </div>

          <div className="hero-visual" aria-label="A pistachio cake with cream and berries">
            <div className="hero-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1500&q=90"
                alt="Layered cake with cream and berries"
              />
            </div>
            <div className="hero-stamp">
              <span>made</span>
              <strong>slowly</strong>
              <span>with love</span>
            </div>
            <div className="hero-floating-card">
              <span className="floating-card-kicker">Today’s little joy</span>
              <strong>Pistachio<br />Cloud</strong>
              <span className="floating-card-price">$9.50 <span>·</span> slice</span>
            </div>
          </div>
        </section>

        <section className="promise-strip page-width" aria-label="Zara Desserts promises">
          <div><span className="promise-number">01</span><span>Seasonal ingredients</span></div>
          <div><span className="promise-number">02</span><span>Baked fresh daily</span></div>
          <div><span className="promise-number">03</span><span>Always worth sharing</span></div>
          <div><Heart size={17} fill="currentColor" strokeWidth={1.5} /></div>
        </section>

        <section className="menu-section page-width" id="menu">
          <div className="section-heading">
            <div>
              <p className="eyebrow">The good stuff</p>
              <h2>Find your <em>sweet spot.</em></h2>
            </div>
            <p className="section-intro">A rotating menu of familiar favorites and curious new things. Everything is made in small batches, so when it’s gone, it’s gone.</p>
          </div>

          <div className="menu-toolbar">
            <div className="category-tabs" role="tablist" aria-label="Dessert categories">
              {categories.map((category: Category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category}
                  className={activeCategory === category ? "category-tab is-active" : "category-tab"}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <span className="menu-count">{filteredProducts.length} treats</span>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product: Product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={() => addToCart(product.id)}
                  onView={() => setSelectedProduct(product)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-search">
              <Search size={22} />
              <h3>No crumbs found.</h3>
              <p>Try a different flavor or browse everything sweet.</p>
              <button type="button" className="text-link" onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}>Show all treats <ArrowUpRight size={15} /></button>
            </div>
          )}
        </section>

        <section className="story-section page-width" id="story">
          <div className="story-image-grid">
            <div className="story-image story-image-large">
              <img src="https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=88" alt="Freshly baked pastries on a tray" loading="lazy" />
              <span className="image-caption">From our oven, with feeling</span>
            </div>
            <div className="story-image story-image-small">
              <img src="https://images.unsplash.com/photo-1559620192-032c4bc4674e?auto=format&fit=crop&w=700&q=88" alt="A dessert topped with berries" loading="lazy" />
            </div>
          </div>
          <div className="story-copy">
            <p className="eyebrow">A little about us</p>
            <h2>Made for the<br /><em>in-between moments.</em></h2>
            <p>We started Zara because the best parts of a day are often the smallest: the warm pastry on the walk to work, the last bite shared across a table, the “I saw this and thought of you” treat.</p>
            <p>Our kitchen is tiny, our batches are intentional, and our recipes are always chasing that feeling.</p>
            <a className="text-link" href="#visit">Come say hi <ArrowUpRight size={15} /></a>
            <div className="story-signature"><span>z</span><p>Zara & the<br />sweet team</p></div>
          </div>
        </section>

        <section className="visit-section page-width" id="visit">
          <div className="visit-card">
            <div className="visit-topline"><span>Find us in the real world</span><MapPin size={17} strokeWidth={1.7} /></div>
            <div className="visit-content">
              <div>
                <p className="eyebrow">The Zara counter</p>
                <h2>Come for one.<br /><em>Stay for another.</em></h2>
              </div>
              <div className="visit-details">
                <p><strong>118 Willow Street</strong><br />Brooklyn, NY 11249</p>
                <p><Clock3 size={15} /> Wed–Sun · 8am–4pm</p>
                <a className="light-button" href="https://maps.google.com" target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={15} /></a>
              </div>
            </div>
            <div className="visit-doodle" aria-hidden="true">z</div>
          </div>
        </section>
      </main>

      <footer className="site-footer page-width">
        <div className="footer-brand"><span className="brand-mark-icon">z</span><span><strong>zara</strong><small>desserts</small></span></div>
        <p>Small batch happiness, baked in Brooklyn.</p>
        <div className="footer-links"><a href="#menu">Menu</a><a href="#story">Story</a><a href="mailto:hello@zaradesserts.com">Contact</a><a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a></div>
      </footer>

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={() => { addToCart(selectedProduct.id); setSelectedProduct(null); setIsCartOpen(true); }} />
      )}

      {isCartOpen && (
        <CartDrawer
          cartLines={cartLines}
          cartTotal={cartTotal}
          isCheckoutOpen={isCheckoutOpen}
          isOrderPlaced={isOrderPlaced}
          onClose={closeCart}
          onAdd={addToCart}
          onUpdate={updateQuantity}
          onCheckout={openCheckout}
          onSubmit={handleOrderSubmit}
          onBackToBag={() => setIsCheckoutOpen(false)}
          onResetOrder={() => { setIsOrderPlaced(false); setIsCheckoutOpen(false); }}
        />
      )}
    </div>
  );
}

type ProductCardProps = {
  product: Product;
  onAdd: () => void;
  onView: () => void;
};

function ProductCard({ product, onAdd, onView }: ProductCardProps) {
  return (
    <article className={`product-card product-card-${product.accent}`}>
      <button className="product-image-button" type="button" onClick={onView} aria-label={`View ${product.name}`}>
        <div className="product-image-wrap">
          <img src={product.image} alt={product.name} loading="lazy" />
          <span className="product-label">{product.label}</span>
          <span className="view-product"><ArrowUpRight size={16} /></span>
        </div>
      </button>
      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p>{product.description}</p>
        </div>
        <div className="product-bottom-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          <button className="add-button" type="button" onClick={onAdd} aria-label={`Add ${product.name} to bag`}><Plus size={17} strokeWidth={1.8} /></button>
        </div>
      </div>
    </article>
  );
}

type ProductModalProps = {
  product: Product;
  onClose: () => void;
  onAdd: () => void;
};

function ProductModal({ product, onClose, onAdd }: ProductModalProps) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close product details"><X size={19} /></button>
        <div className="modal-image"><img src={product.image} alt={product.name} /></div>
        <div className="modal-copy">
          <p className="eyebrow">{product.category} · {product.label}</p>
          <h2 id="product-modal-title">{product.name}</h2>
          <p className="modal-description">{product.description}. A little treat for the walk home, the dinner table, or the five-minute pause you almost skipped.</p>
          <div className="modal-details"><span>Made fresh daily</span><span>Contains dairy & gluten</span></div>
          <div className="modal-action-row"><strong>{formatPrice(product.price)}</strong><button type="button" className="primary-button" onClick={onAdd}>Add to bag <Plus size={16} /></button></div>
        </div>
      </div>
    </div>
  );
}

type CartDrawerProps = {
  cartLines: CartLine[];
  cartTotal: number;
  isCheckoutOpen: boolean;
  isOrderPlaced: boolean;
  onClose: () => void;
  onAdd: (productId: string) => void;
  onUpdate: (productId: string, change: number) => void;
  onCheckout: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBackToBag: () => void;
  onResetOrder: () => void;
};

function CartDrawer({ cartLines, cartTotal, isCheckoutOpen, isOrderPlaced, onClose, onAdd, onUpdate, onCheckout, onSubmit, onBackToBag, onResetOrder }: CartDrawerProps) {
  const deliveryFee: number = cartTotal >= 45 || cartTotal === 0 ? 0 : 5;
  const finalTotal: number = cartTotal + deliveryFee;

  return (
    <div className="drawer-backdrop" role="presentation" onMouseDown={onClose}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <span className="drawer-kicker">Zara Desserts</span>
            <h2 id="cart-title">{isCheckoutOpen ? "Make it yours" : "Your little bag"}</h2>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Close bag"><X size={19} /></button>
        </div>

        {isOrderPlaced ? (
          <div className="order-success">
            <div className="success-icon"><Check size={26} /></div>
            <p className="eyebrow">It’s on its way</p>
            <h2>Sweet, it’s yours.</h2>
            <p>We’ve got your order and will have it ready for your chosen pickup time. See you soon, sweet friend.</p>
            <button type="button" className="primary-button" onClick={onResetOrder}>Back to menu <ChevronRight size={16} /></button>
          </div>
        ) : isCheckoutOpen ? (
          <form className="checkout-form" onSubmit={onSubmit}>
            <button className="back-link" type="button" onClick={onBackToBag}><ArrowDownRight size={15} className="rotate-90" /> Back to bag</button>
            <div className="form-section-label">Your details</div>
            <label><span>Name</span><input required name="name" type="text" placeholder="Your name" /></label>
            <label><span>Email</span><input required name="email" type="email" placeholder="you@example.com" /></label>
            <div className="form-section-label">How you’ll get it</div>
            <div className="fulfilment-options">
              <label className="fulfilment-option is-selected"><input type="radio" name="fulfilment" value="pickup" defaultChecked /><span><strong>Pickup</strong><small>118 Willow Street · Ready in 30 min</small></span><Check size={16} /></label>
              <label className="fulfilment-option"><input type="radio" name="fulfilment" value="delivery" /><span><strong>Local delivery</strong><small>Usually within 2 hours · +$5</small></span></label>
            </div>
            <label><span>Pickup note <small>optional</small></span><textarea name="note" placeholder="Anything we should know?" rows={3} /></label>
            <div className="checkout-total"><span>Total</span><strong>{formatPrice(finalTotal)}</strong></div>
            <button className="primary-button checkout-submit" type="submit">Place order <ArrowUpRight size={16} /></button>
            <p className="secure-note">No payment required for this demo checkout.</p>
          </form>
        ) : cartLines.length === 0 ? (
          <div className="empty-cart"><ShoppingBag size={28} strokeWidth={1.3} /><h3>Your bag is<br /><em>still dreaming.</em></h3><p>Add something lovely and we’ll keep it safe here.</p><a className="primary-button" href="#menu" onClick={onClose}>Browse treats <ArrowDownRight size={16} /></a></div>
        ) : (
          <>
            <div className="cart-lines">
              {cartLines.map((line: CartLine) => (
                <div className="cart-line" key={line.id}>
                  <img src={line.image} alt="" />
                  <div className="cart-line-info"><h3>{line.name}</h3><span>{formatPrice(line.price)}</span><div className="quantity-control"><button type="button" onClick={() => onUpdate(line.id, -1)} aria-label={`Remove one ${line.name}`}><Minus size={13} /></button><b>{line.quantity}</b><button type="button" onClick={() => onAdd(line.id)} aria-label={`Add one ${line.name}`}><Plus size={13} /></button></div></div>
                  <strong className="line-total">{formatPrice(line.price * line.quantity)}</strong>
                </div>
              ))}
            </div>
            <div className="cart-summary">
              <div><span>Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
              <div><span>Local delivery</span><span>{deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}</span></div>
              <div className="cart-total-row"><strong>Total</strong><strong>{formatPrice(finalTotal)}</strong></div>
              <button className="primary-button checkout-submit" type="button" onClick={onCheckout}>Continue to checkout <ArrowUpRight size={16} /></button>
              <p className="delivery-note"><Sparkles size={14} /> You’re {cartTotal >= 45 ? "getting free delivery" : `${formatPrice(Math.max(0, 45 - cartTotal))} away from free delivery`}</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default Index;
