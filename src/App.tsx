import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Button } from "@mantine/core";

import {
  IconArrowRight,
  IconBatteryCharging,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandWhatsapp,
  IconBrandYoutube,
  IconBolt,
  IconCash,
  IconChevronDown,
  IconCircleCheck,
  IconDeviceDesktop,
  IconMenu2,
  IconPhone,
  IconSearch,
  IconShieldCheck,
  IconShoppingBag,
  IconTruck,
  IconUsers,
  IconX,
} from "./components/FontAwesomeIcons";

import brandLogo from "./assets/gs-logo.png";
import { assetSource } from "./utils/assetSource";
import { STORE_WHATSAPP_HREF } from "./utils/storeContact";

import AppRoutes, { type RoutePath } from "./Route/NextAppRoutes";

import {
  addCartItem,
  clearCart as clearCartRequest,
  getCart,
  normalizeCartLines,
  removeCartItem,
  updateCartItem,
  type CartLine,
} from "./services/CartService";
import {
  getCategories,
  type Category,
} from "./services/CategoryServiceService";
import { apiErrorMessage } from "./services/apiError";

const navigation: {
  label: string;
  path: RoutePath;
}[] = [
  {
    label: "Home",
    path: "/",
  },
  {
    label: "Products",
    path: "/product",
  },
  {
    label: "About us",
    path: "/about",
  },
  {
    label: "Shipping",
    path: "/shipping",
  },
  {
    label: "Payment",
    path: "/payment",
  },
  {
    label: "Contact",
    path: "/contact",
  },
  {
    label: "FAQs",
    path: "/faq",
  },
];

function AppContent() {
  const router = useRouter();
  const pathWithQuery = router.asPath.split("#")[0];
  const path = pathWithQuery.split("?")[0] as RoutePath;
  const searchQuery = new URLSearchParams(
    pathWithQuery.split("?")[1] ?? "",
  ).get("search") ?? "";

  // ==========================================
  // CART
  // ==========================================

  const [cartId, setCartId] = useState("");

  useEffect(() => {
    const storageKey = "gaurav-sales-cart-id";
    const existing = window.localStorage.getItem(storageKey);
    if (existing) {
      setCartId(existing);
      return;
    }
    const nextId =
      typeof window.crypto?.randomUUID === "function"
        ? window.crypto.randomUUID()
        : `cart-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(storageKey, nextId);
    setCartId(nextId);
  }, []);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartBusy, setCartBusy] = useState(true);
  const [cartMessage, setCartMessage] = useState("");
  const [cartUpdateOpen, setCartUpdateOpen] = useState(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [adminAuthLoading, setAdminAuthLoading] = useState(true);
  const [socialLinksOpen, setSocialLinksOpen] = useState(false);
  const [productCategories, setProductCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (!cartId) return;
    let active = true;
    getCart(cartId)
      .then((record) => {
        if (active) setCart(normalizeCartLines(record));
      })
      .catch((error: unknown) => {
        if (active)
          setCartMessage(apiErrorMessage(error, "Could not load your bag."));
      })
      .finally(() => {
        if (active) setCartBusy(false);
      });
    return () => {
      active = false;
    };
  }, [cartId]);

  useEffect(() => {
    let active = true;
    getCategories()
      .then((categories) => {
        if (active) setProductCategories(categories);
      })
      .catch((error: unknown) => {
        console.error(
          "Could not load product categories for navigation.",
          error,
        );
        if (active) setProductCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/admin")
      .then((response) => response.json())
      .then((result: { authenticated?: boolean }) => {
        if (active) setAdminAuthenticated(result.authenticated === true);
      })
      .catch(() => {
        if (active) setAdminAuthenticated(false);
      })
      .finally(() => {
        if (active) setAdminAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // MENU
  // ==========================================

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [productSearch, setProductSearch] = useState(searchQuery);

  useEffect(() => {
    setProductSearch(searchQuery);
  }, [searchQuery]);

  // ==========================================
  // ADD TO CART
  // ==========================================

  const runCartAction = async (
    action: () => Promise<void>,
    successMessage: string,
  ): Promise<void> => {
    if (!cartId) {
      throw new Error("Your bag is still loading. Please try again.");
    }
    setCartBusy(true);
    setCartMessage("");
    try {
      await action();
      const latestCart = await getCart(cartId);
      setCart(normalizeCartLines(latestCart));
      setCartMessage(successMessage);
    } catch (error) {
      const message = apiErrorMessage(
        error,
        "Could not update your bag. Please try again.",
      );
      setCartMessage(message);
      throw error;
    } finally {
      setCartBusy(false);
    }
  };

  const addToCart = async (
    productId: string,
    quantity = 1,
  ): Promise<void> => {
    setCartUpdateOpen(false);
    await runCartAction(
      () => addCartItem(cartId, productId, quantity),
      "Added to your bag.",
    );
    setCartUpdateOpen(true);
  };

  useEffect(() => {
    if (!cartUpdateOpen) return;
    const timeout = window.setTimeout(() => setCartUpdateOpen(false), 5000);
    return () => window.clearTimeout(timeout);
  }, [cartUpdateOpen]);

  const removeFromCart = (productId: string): Promise<void> =>
    runCartAction(
      () => removeCartItem(cartId, productId),
      "Item removed from your bag.",
    );

  const changeCartQuantity = (
    productId: string,
    quantity: number,
  ): Promise<void> =>
    runCartAction(
      () => updateCartItem(cartId, productId, quantity),
      "Bag updated.",
    );

  const emptyCart = (): Promise<void> =>
    runCartAction(() => clearCartRequest(cartId), "Bag cleared.");

  const handleOrderPlaced = async (): Promise<void> => {
    setCart([]);
    setCartMessage("");
  };

  // ==========================================
  // NAVIGATION
  // ==========================================

  const go = useCallback(
    (next: RoutePath) => {
      void router.push(next);

      setMobileMenuOpen(false);

      setProductsMenuOpen(false);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    },
    [router],
  );

  // ==========================================
  // CART COUNT
  // ==========================================

  const cartCount = cart.reduce((total, line) => total + line.quantity, 0);

  return (
    <div
      className={`gs-site${path.startsWith("/admin") ? " is-admin-route" : ""}`}
    >
      {/* ========================================
          HEADER
      ========================================= */}

      <header
        className="gs-header"
        onMouseLeave={() => setProductsMenuOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setProductsMenuOpen(false);
          }
        }}
      >
        <div className="gs-header-utility">
          <div className="gs-container gs-header-utility-inner">
            <div className="gs-utility-marquee" aria-label="Gaurav Sales highlights">
              <div className="gs-utility-track">
                <div className="gs-utility-items">
                  <span>Reliable inverter, battery &amp; solar solutions</span>
                  <i className="gs-utility-separator" aria-hidden="true" />
                  <span>Explore trusted power brands for your home</span>
                  <i className="gs-utility-separator" aria-hidden="true" />
                  <span>Need help choosing? Our team is here for you</span>
                  <i className="gs-utility-separator" aria-hidden="true" />
                </div>
                <div className="gs-utility-items" aria-hidden="true">
                  <span>Reliable inverter, battery &amp; solar solutions</span>
                  <i className="gs-utility-separator" />
                  <span>Explore trusted power brands for your home</span>
                  <i className="gs-utility-separator" />
                  <span>Need help choosing? Our team is here for you</span>
                  <i className="gs-utility-separator" />
                </div>
              </div>
            </div>
            <div className="gs-utility-links">
              <button
                className="gs-utility-help"
                onClick={() => go("/contact")}
              >
                Need help choosing? Talk to our team
              </button>
              <span className="gs-utility-divider" aria-hidden="true" />
              <button
                className="gs-utility-login"
                onClick={() => go("/admin/login")}
                aria-label="Log in to the admin dashboard"
              >
                Sign in
              </button>
            </div>
          </div>
        </div>

        <div className="gs-header-primary">
          <div className="gs-container gs-header-primary-inner">
            <button
              className="gs-brand"
              onClick={() => go("/")}
              aria-label="Home"
            >
              <img src={assetSource(brandLogo)} alt="Store logo" />
            </button>
            <form
              className="gs-header-search"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                const query = productSearch.trim();
                if (query) go(`/products?search=${encodeURIComponent(query)}`);
              }}
            >
              <IconSearch size={19} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search products"
                placeholder="Search inverters, batteries, brands..."
                value={productSearch}
                onChange={(event) => setProductSearch(event.currentTarget.value)}
              />
              <button type="submit" disabled={!productSearch.trim()}>
                Search
              </button>
            </form>
            <div className="gs-header-actions">
              <div className="gs-cart-menu">
                <button
                  className={`gs-cart-button${cartUpdateOpen ? " is-updated" : ""}`}
                  onClick={() => go("/order")}
                  aria-label={`View cart, ${cartCount} items in bag`}
                >
                  <IconShoppingBag size={19} />
                  <span>Cart</span>
                  <b>{cartCount}</b>
                </button>
                {cartUpdateOpen && (
                  <div
                    className="gs-cart-dropdown"
                    role="status"
                    aria-label="Cart updated"
                  >
                    <div className="gs-cart-dropdown-message">
                      <IconCircleCheck size={23} aria-hidden="true" />
                      <span>
                        <strong>Added to cart</strong>
                        <small>
                          {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
                        </small>
                      </span>
                    </div>
                    <button
                      className="gs-cart-dropdown-view"
                      onClick={() => {
                        setCartUpdateOpen(false);
                        go("/order");
                      }}
                    >
                      View cart <IconArrowRight size={15} aria-hidden="true" />
                    </button>
                    <button
                      className="gs-cart-dropdown-dismiss"
                      aria-label="Dismiss cart update"
                      onClick={() => setCartUpdateOpen(false)}
                    >
                      <IconX size={16} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
              <button
                className="gs-quote-button"
                onClick={() => go("/contact")}
              >
                Get a Quote
                <IconArrowRight size={15} aria-hidden="true" />
              </button>
              <button
                className="gs-mobile-toggle"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label={
                  mobileMenuOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
                }
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <IconX /> : <IconMenu2 />}
              </button>
            </div>
          </div>
        </div>

        <div className="gs-header-navigation">
          <div className="gs-container gs-header-navigation-inner">
          {/* ====================================
              DESKTOP NAVIGATION
          ===================================== */}

          <nav className="gs-desktop-nav" aria-label="Main navigation">
            {/* HOME */}

            <button
              className={path === "/" ? "is-active" : ""}
              onClick={() => go("/")}
              aria-current={path === "/" ? "page" : undefined}
            >
              Home
            </button>

            {/* ABOUT */}

            <button
              className={path === "/about" ? "is-active" : ""}
              onClick={() => go("/about")}
              aria-current={path === "/about" ? "page" : undefined}
            >
              About us
            </button>

            {/* PRODUCTS */}

            <span
              className={`gs-products-nav-group${
                path === "/product" || path.startsWith("/products")
                  ? " is-active"
                  : ""
              }`}
            >
              <button
                className="gs-products-trigger"
                aria-current={
                  path === "/product" || path.startsWith("/products")
                    ? "page"
                    : undefined
                }
                onClick={() => go("/product")}
              >
                Products
              </button>
              {productCategories.length > 0 && (
                <button
                  className="gs-products-dropdown-toggle"
                  type="button"
                  onClick={() => setProductsMenuOpen((open) => !open)}
                  aria-label={
                    productsMenuOpen
                      ? "Hide product categories"
                      : "Show product categories"
                  }
                  aria-expanded={productsMenuOpen}
                  aria-controls="gs-products-menu"
                >
                  <IconChevronDown size={11} />
                </button>
              )}
            </span>

            {/* SHIPPING */}

            <button
              className={path === "/shipping" ? "is-active" : ""}
              onClick={() => go("/shipping")}
            >
              Shipping
            </button>

            {/* PAYMENT */}

            <button
              className={path === "/payment" ? "is-active" : ""}
              onClick={() => go("/payment")}
            >
              Payment
            </button>

            {/* CONTACT */}

            <button
              className={path === "/contact" ? "is-active" : ""}
              onClick={() => go("/contact")}
            >
              Contact
            </button>

            {/* FAQ */}

            <button
              className={path === "/faq" ? "is-active" : ""}
              onClick={() => go("/faq")}
            >
              FAQs
            </button>
          </nav>

          </div>
        </div>

        {/* ========================================
            MEGA MENU
        ========================================= */}

        {productsMenuOpen && productCategories.length > 0 && (
          <div className="gs-mega-menu" id="gs-products-menu">
            <div className="gs-mega-inner">
              <div className="gs-mega-categories">
                <span>SHOP BY CATEGORY</span>
                {productCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() =>
                      go(
                        `/products/category/${encodeURIComponent(category.slug)}`,
                      )
                    }
                  >
                    {category.name}
                    <IconArrowRight size={14} />
                  </button>
                ))}
              </div>

              <div className="gs-mega-products">
                <div className="gs-mega-title">
                  <strong>Explore categories</strong>
                  <button onClick={() => go("/product")}>
                    View all products
                    <IconArrowRight size={14} />
                  </button>
                </div>

                <div className="gs-mega-grid">
                  {productCategories.map((category) => {
                    const isBattery = /battery|batter/i.test(category.name);
                    const CategoryIcon = isBattery
                      ? IconBatteryCharging
                      : IconDeviceDesktop;
                    return (
                      <button
                        key={category.id}
                        onClick={() =>
                          go(
                            `/products/category/${encodeURIComponent(category.slug)}`,
                          )
                        }
                      >
                        <span>
                          <CategoryIcon />
                        </span>
                        <strong>{category.name}</strong>
                        <small>
                          {category.description || "Explore available products"}
                        </small>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* HELP */}

              <aside className="gs-mega-help">
                <IconShieldCheck size={25} />

                <strong>Need help choosing?</strong>

                <p>Get friendly advice on the right inverter for your home.</p>

                <button onClick={() => go("/contact")}>
                  Talk to us
                  <IconArrowRight size={14} />
                </button>
              </aside>
            </div>
          </div>
        )}

        {/* ========================================
            MOBILE NAV
        ========================================= */}

        {mobileMenuOpen && (
          <nav className="gs-mobile-nav" aria-label="Mobile navigation">
            {navigation.map((item) => {
              const isActive =
                path === item.path ||
                (item.path === "/product" && path.startsWith("/products"));
              return (
                <button
                  key={item.path}
                  className={isActive ? "is-active" : ""}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => go(item.path)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* ========================================
          ROUTES
      ========================================= */}

      <main>
        <AppRoutes
          path={path}
            searchQuery={searchQuery}
          navigate={go}
          cart={cart}
          cartId={cartId}
          onAdd={addToCart}
          onRemove={removeFromCart}
          onQuantityChange={changeCartQuantity}
          onClearCart={emptyCart}
          onOrderPlaced={handleOrderPlaced}
          cartBusy={cartBusy}
          cartMessage={cartMessage}
          adminAuthenticated={adminAuthenticated}
          adminAuthLoading={adminAuthLoading}
          onAdminLogin={() => {
            setAdminAuthenticated(true);
            go("/admin/dashboard");
          }}
          onAdminLogout={() => {
            void fetch("/api/auth/admin", { method: "DELETE" });
            setAdminAuthenticated(false);
            go("/");
          }}
        />
      </main>

      {!path.startsWith("/admin") && (
        <a
          className="gs-whatsapp-float"
          href={STORE_WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Gaurav Sales on WhatsApp"
          title="Chat with Gaurav Sales on WhatsApp"
        >
          <IconBrandWhatsapp size={31} aria-hidden="true" />
        </a>
      )}

      <section className="gs-feature-band" aria-labelledby="gs-feature-heading">
        <div className="gs-container gs-feature-content">
          <div className="gs-feature-icon" aria-hidden="true">
            <IconBatteryCharging size={32} />
          </div>
          <div>
            <span className="gs-eyebrow">THE RIGHT POWER SETUP</span>
            <h2 id="gs-feature-heading">
              Need a hand choosing an inverter?
            </h2>
            <p>
              Tell us about your home and the appliances you want to keep
              running. We’ll help you find a sensible place to start.
            </p>
          </div>
          <Button className="gs-button" onClick={() => go("/contact")}>
            Talk to our team
            <span className="gs-feature-cta-arrow" aria-hidden="true">
              <IconArrowRight size={14} />
            </span>
          </Button>
        </div>
      </section>

      {/* ========================================
          FOOTER
      ========================================= */}

      <footer className="gs-footer">
        <div className="gs-container">
          <div className="gs-footer-main">
            {/* FOOTER BRAND */}

            <div className="gs-footer-brand">
              <button className="gs-brand" onClick={() => go("/")}>
                <img src={assetSource(brandLogo)} alt="Store logo" />
              </button>

              <p>
                Dependable inverter solutions and helpful service for your home.
              </p>
              <div
                className="gs-footer-social"
                aria-label="Follow Gaurav Sales"
              >
                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Visit Facebook"
                  title="Facebook"
                  className="social-facebook"
                >
                  <IconBrandFacebook />
                </a>
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Visit Instagram"
                  title="Instagram"
                  className="social-instagram"
                >
                  <IconBrandInstagram />
                </a>
                <a
                  href="https://www.youtube.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Visit YouTube"
                  title="YouTube"
                  className="social-youtube"
                >
                  <IconBrandYoutube />
                </a>
              </div>
            </div>

            {/* EXPLORE */}

            <div>
              <strong>Explore</strong>

              <button onClick={() => go("/products")}>
                <IconShoppingBag aria-hidden="true" />
                Shop inverters
              </button>

              <button onClick={() => go("/about")}>
                <IconUsers aria-hidden="true" />
                About us
              </button>

              <button onClick={() => go("/faq")}>
                <IconCircleCheck aria-hidden="true" />
                FAQs
              </button>
            </div>

            {/* ORDER HELP */}

            <div>
              <strong>Order help</strong>

              <button onClick={() => go("/shipping")}>
                <IconTruck aria-hidden="true" />
                Shipping information
              </button>

              <button onClick={() => go("/payment")}>
                <IconCash aria-hidden="true" />
                Cash on delivery
              </button>

              <button onClick={() => go("/contact")}>
                <IconPhone aria-hidden="true" />
                Contact our team
              </button>
            </div>

            {/* PROMISE */}

            <div className="gs-footer-promise">
              <IconBolt size={25} />

              <strong>
                Power made
                <br />
                straightforward.
              </strong>

              <span>Here when you need us.</span>
            </div>
          </div>

          {/* FOOTER BOTTOM */}

          <div className="gs-footer-bottom">
            <span>© {new Date().getFullYear()} Gaurav Sales</span>

            <span>Payment method: Cash on delivery</span>

            <button onClick={() => go("/faq")}>Help &amp; FAQs</button>
          </div>
        </div>
      </footer>

      <aside
        className={`gs-social-dock${socialLinksOpen ? " is-open" : ""}`}
        aria-label="Social media"
      >
        <div className="gs-social-links" id="gs-social-links">
          <a
            className="social-facebook"
            href="https://www.facebook.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="Visit Facebook"
            title="Facebook"
          >
            <IconBrandFacebook />
          </a>
          <a
            className="social-instagram"
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="Visit Instagram"
            title="Instagram"
          >
            <IconBrandInstagram />
          </a>
          <a
            className="social-youtube"
            href="https://www.youtube.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="Visit YouTube"
            title="YouTube"
          >
            <IconBrandYoutube />
          </a>
        </div>
        <button
          type="button"
          className="gs-social-toggle"
          aria-label={
            socialLinksOpen
              ? "Hide social media links"
              : "Show social media links"
          }
          aria-expanded={socialLinksOpen}
          aria-controls="gs-social-links"
          onClick={() => setSocialLinksOpen((open) => !open)}
        >
          <span>SOCIAL MEDIA</span>
        </button>
      </aside>
    </div>
  );
}

// ============================================
// ROOT APP
// ============================================

function App() {
  return <AppContent />;
}

export default App;
