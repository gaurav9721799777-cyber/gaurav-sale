import React, { useEffect, useRef, useState } from "react";
import {
  IconArrowRight,
  IconBatteryCharging,
  IconBolt,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconMapPin,
  IconPlug,
  IconShieldCheck,
  IconShoppingBag,
  IconTruck,
} from "../components/FontAwesomeIcons";
import ProductCard from "../components/ProductCard";
import ServerIssueState from "../components/ServerIssueState";
import {
  products as fallbackProducts,
  type Product as CatalogProduct,
} from "../data/products";
import type { RoutePath } from "../Route/NextAppRoutes";
import type { CartLine } from "../services/CartService";
import {
  getCategories,
  type Category,
} from "../services/CategoryServiceService";
import {
  productsApi,
  resolveProductImageUrl,
  type Product as ServiceProduct,
} from "../services/ProductService";
import {
  apiErrorMessage,
  isServerUnavailableError,
} from "../services/apiError";
import storefrontBanner from "../assets/home-carousel-storefront.webp";
import showroomBanner from "../assets/home-carousel-showroom.webp";
import customerConsultationBanner from "../assets/home-carousel-consultation.webp";
import powerSolutionsBanner from "../assets/home-carousel-power-solutions.webp";
import powerSpaceBanner from "../assets/home-power-space-banner.png";
import storeVisitImage from "../assets/home-store-visit.png";
import { assetSource } from "../utils/assetSource";

const slides = [
  {
    label: "Storefront",
    image: storefrontBanner,
    alt: "Gaurav Sales storefront featuring SF Batteries",
  },
  {
    label: "Showroom",
    image: showroomBanner,
    alt: "Gaurav Sales showroom featuring SF, Microtek, and V-Guard products",
  },
  {
    label: "Customer consultation",
    image: customerConsultationBanner,
    alt: "Gaurav Sales team helping a customer choose a battery",
  },
  {
    label: "Power solutions",
    image: powerSolutionsBanner,
    alt: "Gaurav Sales power solutions banner featuring the owner and battery, inverter, and UPS products",
  },
];

const productCreatedAt = (product: ServiceProduct): number => {
  const createdAt = product.createdAt;
  const timestamp =
    createdAt instanceof Date
      ? createdAt.getTime()
      : typeof createdAt === "string"
        ? Date.parse(createdAt)
        : 0;
  return Number.isFinite(timestamp) ? timestamp : 0;
};

type HomePageProps = {
  navigate: (path: RoutePath) => void;
  onAdd: (productId: string, quantity?: number) => Promise<void>;
  cart: CartLine[];
};

export default function HomePage({ navigate, onAdd, cart }: HomePageProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [categoriesServerIssue, setCategoriesServerIssue] = useState(false);
  const [products, setProducts] = useState<ServiceProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [productsServerIssue, setProductsServerIssue] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const moveSlide = (direction: number) => {
    setActiveSlide(
      (current) => (current + direction + slides.length) % slides.length,
    );
  };

  useEffect(() => {
    let active = true;
    getCategories()
      .then((items) => {
        if (active) setCategories(items);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCategoriesError(
          apiErrorMessage(error, "Categories could not be loaded right now."),
        );
        setCategoriesServerIssue(isServerUnavailableError(error));
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    productsApi
      .list()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setProductsError(
          apiErrorMessage(error, "Featured products could not be loaded."),
        );
        setProductsServerIssue(isServerUnavailableError(error));
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(
      () => setActiveSlide((current) => (current + 1) % slides.length),
      6000,
    );
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const nextSlide = slides[(activeSlide + 1) % slides.length];
    const image = new Image();
    image.decoding = "async";
    image.fetchPriority = "low";
    image.src = assetSource(nextSlide.image);
  }, [activeSlide]);

  const toCatalogProduct = (product: ServiceProduct): CatalogProduct => {
    const fallbackImage = fallbackProducts.find(
      (item) => item.brand === product.brand && item.category === product.category,
    )?.image;
    const price =
      product.discountPrice > 0 && product.discountPrice < product.price
        ? `₹${product.discountPrice.toLocaleString("en-IN")} (was ₹${product.price.toLocaleString("en-IN")})`
        : `₹${product.price.toLocaleString("en-IN")}`;

    return {
      id: product.id,
      name: product.name,
      brand: product.brand,
      category: product.categoryName || product.category,
      price,
      description: product.description,
      image:
        resolveProductImageUrl(
          product.mainImageUrl || product.image || product.imageUrl,
        ) ||
        fallbackImage ||
        "",
      badge: product.brandName || product.brand,
      capacity: "",
    };
  };

  const featuredProducts = [...products]
    .sort((first, second) => productCreatedAt(second) - productCreatedAt(first))
    .slice(0, 8);

  return (
    <>
      <section
        className="gs-brand-hero"
        aria-label="Gaurav Sales promotional carousel"
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchStartX.current === null) return;
          const distance =
            event.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(distance) > 45) moveSlide(distance < 0 ? 1 : -1);
          touchStartX.current = null;
        }}
      >
        <button
          className="gs-brand-banner"
          type="button"
          onClick={() => navigate("/products")}
          aria-label={`Explore ${slides[activeSlide].label} products`}
        >
          <img
            key={slides[activeSlide].label}
            src={assetSource(slides[activeSlide].image)}
            alt={slides[activeSlide].alt}
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
        </button>
        <button
          className="gs-brand-arrow is-previous"
          type="button"
          aria-label="Previous banner"
          onClick={() => moveSlide(-1)}
        >
          <IconChevronLeft size={24} />
        </button>
        <button
          className="gs-brand-arrow is-next"
          type="button"
          aria-label="Next banner"
          onClick={() => moveSlide(1)}
        >
          <IconChevronRight size={24} />
        </button>
        <div
          className="gs-brand-banner-controls"
          role="group"
          aria-label="Choose a banner"
        >
          {slides.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className={activeSlide === index ? "is-active" : ""}
              aria-label={`Show banner ${index + 1}: ${item.label}`}
              aria-pressed={activeSlide === index}
              onClick={() => setActiveSlide(index)}
            >
              <span className="gs-visually-hidden">Banner {index + 1}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="gs-benefits" aria-label="Store benefits">
        <div className="gs-container gs-benefits-content">
          <div className="gs-benefit-grid">
            <article className="gs-benefit-card is-delivery">
              <span className="gs-benefit-icon">
                <IconTruck />
              </span>
              <div className="gs-benefit-copy">
                <strong>Careful delivery</strong>
                <small>Shipping updates at every step</small>
              </div>
            </article>
            <article className="gs-benefit-card is-warranty">
              <span className="gs-benefit-icon">
                <IconShieldCheck />
              </span>
              <div className="gs-benefit-copy">
                <strong>Warranty support</strong>
                <small>Help after you purchase</small>
              </div>
            </article>
            <article className="gs-benefit-card is-guidance">
              <span className="gs-benefit-icon">
                <IconBolt />
              </span>
              <div className="gs-benefit-copy">
                <strong>Power made simpler</strong>
                <small>Clear product guidance</small>
              </div>
            </article>
            <article className="gs-benefit-card is-cod">
              <span className="gs-benefit-icon">
                <IconCheck />
              </span>
              <div className="gs-benefit-copy">
                <strong>Cash on delivery</strong>
                <small>Pay when your order arrives</small>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section
        className="gs-home-category-section"
        aria-labelledby="gs-home-category-heading"
      >
        <div className="gs-container">
          <div className="gs-home-category-heading">
            <div>
              <span className="gs-eyebrow">FIND THE RIGHT BACKUP</span>
              <h2 id="gs-home-category-heading">Shop by category</h2>
            </div>
            <button
              className="gs-category-view-all"
              type="button"
              onClick={() => navigate("/products")}
            >
              View all products <IconArrowRight size={16} />
            </button>
          </div>

          {categoriesLoading ? (
            <div className="gs-home-category-status" role="status">
              Finding available categories…
            </div>
          ) : categoriesError ? (
            categoriesServerIssue ? (
              <ServerIssueState
                message={categoriesError}
                onRetry={() => window.location.reload()}
                compact
              />
            ) : (
              <div className="gs-home-category-status" role="alert">
                {categoriesError}
              </div>
            )
          ) : categories.length > 0 ? (
            <div
              className={`gs-home-category-grid${categories.length === 2 ? " has-two" : ""}${categories.length === 1 ? " has-single" : ""}`}
            >
              {categories.map((category) => {
                const CategoryIcon =
                  category.icon === "battery"
                    ? IconBatteryCharging
                    : category.icon === "charger"
                      ? IconPlug
                      : category.icon === "other"
                        ? IconShoppingBag
                        : IconBolt;
                return (
                  <button
                    key={category.id}
                    className={`gs-home-category-card is-color-${category.color}`}
                    type="button"
                    onClick={() =>
                      navigate(
                        `/products/category/${encodeURIComponent(category.slug)}`,
                      )
                    }
                  >
                    <span className="gs-home-category-visual" aria-hidden="true">
                      <span className="gs-home-category-icon">
                        <CategoryIcon size={31} />
                      </span>
                    </span>
                    <span className="gs-home-category-copy">
                      <strong>{category.name}</strong>
                      <small>
                        {category.description ||
                          (category.icon === "battery"
                            ? "Reliable batteries for the backup you need."
                            : category.icon === "charger"
                              ? "Charging accessories for your backup setup."
                              : category.icon === "solar"
                                ? "Explore solar solutions for dependable power."
                                : category.icon === "inverter"
                                  ? "Explore dependable backup power for your home."
                                  : "Browse available products in this category.")}
                      </small>
                      <span className="gs-home-category-link">
                        Explore category <IconArrowRight size={15} />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="gs-home-empty-state" role="status">
              <span className="gs-home-empty-icon" aria-hidden="true">
                <IconBolt size={24} />
              </span>
              <strong>No categories available yet</strong>
              <p>
                We’re preparing our power categories. Please check back soon.
              </p>
            </div>
          )}

        </div>
        <section
          className="gs-home-promo-showcase"
          aria-labelledby="gs-home-promo-heading"
        >
          <img
            className="gs-home-promo-image"
            src={assetSource(powerSpaceBanner)}
            alt="Inverter batteries and home backup power solutions from Gaurav Sales"
            width={2172}
            height={724}
            loading="lazy"
            decoding="async"
          />
          <div className="gs-home-promo-copy">
            <span className="gs-home-promo-icon" aria-hidden="true">
              <IconBatteryCharging size={21} />
            </span>
            <span className="gs-home-promo-eyebrow">
              POWER SOLUTIONS FOR EVERYDAY LIFE
            </span>
            <h3 id="gs-home-promo-heading">Power for every space</h3>
            <p>
              Dependable inverter and battery solutions, backed by expert
              advice and trusted local support.
            </p>
            <button
              type="button"
              className="gs-home-promo-cta"
              onClick={() => navigate("/contact")}
            >
              Talk to our team <IconArrowRight size={15} />
            </button>
          </div>
        </section>
      </section>

      <section
        className="gs-home-products gs-home-featured-products"
        aria-labelledby="gs-home-products-heading"
      >
        <div className="gs-container">
          <div className="gs-section-heading">
            <div>
              <span className="gs-eyebrow">RECENT ARRIVALS</span>
              <h2 id="gs-home-products-heading">Featured Products</h2>
            </div>
            <button
              className="gs-category-view-all"
              type="button"
              onClick={() => navigate("/products")}
            >
              View all products <IconArrowRight size={16} />
            </button>
          </div>

          {productsLoading ? (
            <div className="gs-home-products-message" role="status">
              Loading featured products…
            </div>
          ) : productsError ? (
            productsServerIssue ? (
              <ServerIssueState
                message={productsError}
                onRetry={() => window.location.reload()}
                compact
              />
            ) : (
              <div className="gs-home-products-message" role="alert">
                {productsError}
              </div>
            )
          ) : featuredProducts.length === 0 ? (
            <div className="gs-home-empty-state" role="status">
              <span className="gs-home-empty-icon" aria-hidden="true">
                <IconShoppingBag size={24} />
              </span>
              <strong>No products available right now</strong>
              <p>
                Our team is updating the product range. Please check back soon
                for the latest inverters and batteries.
              </p>
            </div>
          ) : (
            <div
              className="gs-product-grid gs-home-featured-grid"
              role="group"
              aria-label="Featured products"
            >
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={toCatalogProduct(product)}
                  onAdd={onAdd}
                  onOpen={(slug) =>
                    navigate(`/products/${encodeURIComponent(slug)}`)
                  }
                  slug={product.slug}
                  originalPrice={product.price}
                  discountPrice={product.discountPrice}
                  stock={product.stock}
                  inCartQuantity={
                    cart.find((line) => line.productId === product.id)
                      ?.quantity || 0
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section
        className="gs-home-store-showcase"
        aria-labelledby="gs-home-store-heading"
      >
        <div className="gs-container">
          <div className="gs-home-store-visit">
            <figure className="gs-home-store-photo">
              <img
                src={assetSource(storeVisitImage)}
                alt="Customers discussing inverter and battery solutions at Gaurav Sales"
                loading="lazy"
                decoding="async"
              />
              <figcaption>Inside Gaurav Sales</figcaption>
            </figure>
            <div className="gs-home-store-content">
              <span className="gs-eyebrow">VISIT US IN SIDHARI</span>
              <h2 id="gs-home-store-heading">Find the right power, in person.</h2>
              <p>
                Explore inverters, batteries and solar solutions at our store.
                Our team can help you compare options and choose what works for
                your home.
              </p>
              <div className="gs-home-store-location">
                <IconMapPin size={16} aria-hidden="true" />
                <span>Sidhari, Azamgarh, Uttar Pradesh</span>
              </div>
              <div className="gs-home-store-actions">
                <button
                  type="button"
                  className="gs-home-store-primary"
                  onClick={() => navigate("/about")}
                >
                  About Gaurav Sales <IconArrowRight size={15} />
                </button>
                <button
                  type="button"
                  className="gs-home-store-secondary"
                  onClick={() => navigate("/contact")}
                >
                  Contact our team
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
