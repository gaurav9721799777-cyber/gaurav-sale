import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MantineProvider } from "@mantine/core";
import type { NextRouter, Url } from "next/dist/shared/lib/router/router";
import { RouterContext } from "next/dist/shared/lib/router-context.shared-runtime";
import { vi } from "vitest";
import App from "./App";
import AboutPage from "./pages/AboutPage";
import { productsApi } from "./services/ProductService";
import { getCategories } from "./services/CategoryServiceService";

vi.mock("./services/ProductService", () => {
  const products = [
    {
      id: "microtek-inverter",
      name: "Microtek inverter",
      slug: "microtek-inverter",
      description: "Reliable backup power for home.",
      price: 10000,
      discountPrice: 0,
      stock: 5,
      sku: "MI-1",
      imageUrl: "",
      brandId: "microtek",
      categoryId: "inverter",
      brand: "microtek",
      category: "Inverter",
      brandName: "Microtek",
      categoryName: "Inverter",
      active: true,
    },
    {
      id: "microtek-battery",
      name: "Microtek battery",
      slug: "microtek-battery",
      description: "A dependable home backup battery.",
      price: 12000,
      discountPrice: 0,
      stock: 5,
      sku: "MB-1",
      imageUrl: "",
      brandId: "microtek",
      categoryId: "battery",
      brand: "microtek",
      category: "Battery",
      brandName: "Microtek",
      categoryName: "Battery",
      active: true,
    },
  ];
  return {
    addCatalogNamesToProducts: vi.fn((items: unknown[]) => items),
    allProducts: vi.fn(async () => products),
    productsApi: { list: vi.fn(async () => products) },
    productIsInActiveCatalog: vi.fn(() => true),
    resolveProductImageUrl: vi.fn((url: string | undefined) => url),
  };
});

vi.mock("./services/CategoryServiceService", () => {
  const categories = [
    { id: "inverter", name: "Inverter", slug: "inverter", active: true },
    { id: "battery", name: "Battery", slug: "battery", active: true },
  ];
  return {
    getCategories: vi.fn(async () => categories),
    getCategoryBySlug: vi.fn(async (slug: string) => {
      const category = categories.find((item) => item.slug === slug);
      if (!category) throw new Error("Category not found.");
      return category;
    }),
  };
});

vi.mock("./services/BrandService", () => ({
  brandKey: (brand: { slug: string }) => brand.slug,
  getBrands: vi.fn(async () => [
    { id: "microtek", name: "Microtek", slug: "microtek", active: true },
  ]),
}));

vi.mock("./services/CartService", () => ({
  addCartItem: vi.fn(async () => undefined),
  clearCart: vi.fn(async () => undefined),
  getCart: vi.fn(async () => []),
  normalizeCartLines: vi.fn(() => []),
  removeCartItem: vi.fn(async () => undefined),
  updateCartItem: vi.fn(async () => undefined),
}));

function TestRouterProvider({ children }: { children: React.ReactNode }) {
  const [asPath, setAsPath] = React.useState("/");
  const router = React.useMemo<NextRouter>(() => {
    const navigate = async (url: Url) => {
      const nextPath =
        typeof url === "string"
          ? url
          : `${url.pathname ?? "/"}${url.search ?? ""}${url.hash ?? ""}`;
      window.history.replaceState({}, "", nextPath);
      setAsPath(nextPath);
      return true;
    };
    return {
      basePath: "",
      pathname: asPath.split("?")[0],
      route: asPath.split("?")[0],
      query: {},
      asPath,
      isLocaleDomain: false,
      isFallback: false,
      isReady: true,
      isPreview: false,
      push: navigate,
      replace: navigate,
      reload: () => {},
      back: () => {},
      forward: () => {},
      prefetch: async () => {},
      beforePopState: () => {},
      events: { on: () => {}, off: () => {}, emit: () => {} },
    };
  }, [asPath]);

  return (
    <RouterContext.Provider value={router}>
      {children}
    </RouterContext.Provider>
  );
}

const renderApp = () =>
  render(
    <TestRouterProvider>
      <MantineProvider>
        <App />
      </MantineProvider>
    </TestRouterProvider>,
  );

beforeEach(() => {
  window.history.replaceState({}, "", "/");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      json: async () => ({ authenticated: false }),
    })),
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("shows the floating WhatsApp contact link for Gaurav Sales", () => {
  renderApp();

  const whatsappLink = screen.getByRole("link", {
    name: "Chat with Gaurav Sales on WhatsApp",
  });
  expect(whatsappLink).toHaveAttribute(
    "href",
    "https://wa.me/919721799777",
  );
  expect(whatsappLink).toHaveAttribute("target", "_blank");
  expect(whatsappLink).toHaveAttribute("rel", "noopener noreferrer");
});

test("shows all four homepage carousel images in order", () => {
  renderApp();

  const carousel = screen.getByRole("region", {
    name: "Gaurav Sales promotional carousel",
  });
  const slides = [
    {
      label: "Storefront",
      alt: "Gaurav Sales storefront featuring SF Batteries",
    },
    {
      label: "Showroom",
      alt: "Gaurav Sales showroom featuring SF, Microtek, and V-Guard products",
    },
    {
      label: "Customer consultation",
      alt: "Gaurav Sales team helping a customer choose a battery",
    },
    {
      label: "Power solutions",
      alt: "Gaurav Sales power solutions banner featuring the owner and battery, inverter, and UPS products",
    },
  ];

  expect(screen.getAllByRole("button", { name: /show banner/i })).toHaveLength(
    slides.length,
  );
  slides.forEach((slide, index) => {
    fireEvent.click(
      screen.getByRole("button", {
        name: `Show banner ${index + 1}: ${slide.label}`,
      }),
    );
    expect(
      screen.getByRole("button", {
        name: `Explore ${slide.label} products`,
      }),
    ).toBeInTheDocument();
    expect(
      within(carousel).getByRole("img", { name: slide.alt }),
    ).toBeInTheDocument();
  });
});

test("uses the supplied artwork for the About page hero", () => {
  render(
    <MantineProvider>
      <AboutPage navigate={() => {}} />
    </MantineProvider>,
  );

  const heroImage = screen.getByRole("img", {
    name: "About Gaurav Sales banner featuring its inverter and battery store and power products",
  });
  expect(heroImage).toHaveAttribute(
    "src",
    expect.stringContaining("about-page-hero.webp"),
  );
});

test("renders the homepage banner, benefits, and contact section", async () => {
  const { container } = renderApp();
  const logoButton = container.querySelector<HTMLButtonElement>(".gs-brand")!;

  expect(logoButton).toBeInTheDocument();
  expect(logoButton.querySelector("img")).toHaveAttribute("alt", "Store logo");
  expect(logoButton).not.toHaveTextContent(/Gaurav Sales/i);
  expect(
    screen.getByRole("searchbox", { name: /search products/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /log in to the admin dashboard/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /get a quote/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByLabelText("Gaurav Sales highlights"),
  ).toHaveTextContent(/reliable inverter, battery & solar solutions/i);
  expect(
    screen.getByRole("button", { name: /view cart, 0 items in bag/i }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: /meet amrit rai/i }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: /start with what you need/i }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: /power you can count on/i }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: /trusted names\. reliable power/i }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("heading", { name: /shop by category/i }),
  ).toBeInTheDocument();
  const categorySection = screen.getByRole("region", {
    name: /shop by category/i,
  });
  expect(
    within(categorySection).getByRole("heading", {
      name: "Power for every space",
    }),
  ).toBeInTheDocument();
  const promotions = within(categorySection).getByRole("group", {
    name: "Featured power promotions",
  });
  expect(within(promotions).getAllByRole("img")).toHaveLength(2);
  expect(
    within(promotions).getByRole("img", {
      name: /gaurav sales inverter and battery solutions/i,
    }),
  ).toBeInTheDocument();
  expect(
    within(promotions).getByRole("img", {
      name: /explore power products and services/i,
    }),
  ).toBeInTheDocument();
  const featuredProducts = screen.getByRole("region", {
    name: "Featured Products",
  });
  await waitFor(() => {
    expect(
      featuredProducts.querySelectorAll(
        ".gs-home-featured-grid .gs-product-card",
      ),
    ).toHaveLength(2);
  });
  expect(
    within(featuredProducts).getAllByRole("button", {
      name: /add to bag/i,
    }),
  ).toHaveLength(2);
  expect(
    within(featuredProducts).queryByRole("button", {
      name: /browse products/i,
    }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("heading", {
      name: /need a hand choosing an inverter/i,
    }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("region", { name: "Store benefits" }),
  ).toHaveTextContent("Cash on delivery");
  expect(screen.queryByText("THE GAURAV SALES PROMISE")).not.toBeInTheDocument();
  expect(
    screen.queryByText(
      "Clear guidance and dependable service from checkout through delivery.",
    ),
  ).not.toBeInTheDocument();
}, 20000);

test("shows an empty state instead of sample products when the catalog is empty", async () => {
  vi.mocked(productsApi.list).mockResolvedValueOnce([]);
  vi.mocked(getCategories).mockImplementation(async () => []);
  renderApp();

  const featuredProducts = await screen.findByRole("region", {
    name: "Featured Products",
  });
  expect(
    within(featuredProducts).getByText("No products available right now"),
  ).toBeInTheDocument();
  expect(featuredProducts.querySelector(".gs-home-featured-grid")).toBeNull();
  expect(
    within(featuredProducts).queryByRole("button", { name: /add to bag/i }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByText("No categories available yet"),
  ).toBeInTheDocument();

  vi.mocked(getCategories).mockResolvedValue([
    {
      id: "inverter",
      name: "Inverter",
      slug: "inverter",
      icon: "inverter",
      color: "blue",
      active: true,
    },
    {
      id: "battery",
      name: "Battery",
      slug: "battery",
      icon: "battery",
      color: "gold",
      active: true,
    },
  ]);
});

test("includes Home in desktop and mobile navigation", () => {
  renderApp();

  const desktopNavigation = screen.getByRole("navigation", {
    name: "Main navigation",
  });
  expect(
    within(desktopNavigation).getByRole("button", { name: "Home" }),
  ).toHaveAttribute("aria-current", "page");

  fireEvent.click(screen.getByRole("button", { name: "Open navigation menu" }));
  const mobileNavigation = screen.getByRole("navigation", {
    name: "Mobile navigation",
  });
  expect(
    within(mobileNavigation).getByRole("button", { name: "Home" }),
  ).toBeInTheDocument();
});

test("searches the product catalog from the global header", async () => {
  renderApp();

  fireEvent.change(screen.getByRole("searchbox", { name: /search products/i }), {
    target: { value: "Microtek battery" },
  });
  fireEvent.click(screen.getByRole("button", { name: /^search$/i }));

  expect(
    await screen.findByRole("heading", {
      name: /search results for "microtek battery"/i,
    }),
  ).toBeInTheDocument();
  expect(
    await screen.findByRole("heading", { name: "Microtek battery" }),
  ).toBeInTheDocument();
  await waitFor(() => {
    expect(
      screen.queryByRole("heading", { name: "Microtek inverter" }),
    ).not.toBeInTheDocument();
  });
});

test("confirms a product was added and offers a direct link to the cart", async () => {
  renderApp();

  fireEvent.change(screen.getByRole("searchbox", { name: /search products/i }), {
    target: { value: "Microtek battery" },
  });
  fireEvent.click(screen.getByRole("button", { name: /^search$/i }));

  expect(
    await screen.findByRole("heading", {
      name: /search results for "microtek battery"/i,
    }),
  ).toBeInTheDocument();

  fireEvent.click(
    await screen.findByRole("button", { name: /add to bag/i }),
  );

  expect(
    await screen.findByRole("button", { name: /added to cart/i }),
  ).toBeInTheDocument();
  expect(
    screen.queryByText("Product added to your cart."),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("status", { name: /cart updated/i })).toHaveTextContent(
    /added to cart/i,
  );
  expect(
    screen.getByRole("button", { name: /view cart, 0 items in bag/i }),
  ).toHaveClass("is-updated");
  expect(
    screen.getByRole("button", { name: /^view cart$/i }),
  ).toBeInTheDocument();
}, 20000);
