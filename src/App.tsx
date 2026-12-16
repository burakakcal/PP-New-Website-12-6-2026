import React, { Suspense, lazy, useRef } from 'react';
import { AppProvider, useApp } from './lib/store';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ChatWidget } from './components/ChatWidget';
import { CartAndCompareDrawers } from './components/CartAndCompareDrawers';
import { HomePage } from './pages/HomePage';

/* Route-level code splitting: only the homepage loads eagerly; all other routes
 * load on demand so heavy data (blog archive, configurator matrix, 3D viewer,
 * and subpages) never slow down initial page paint. */
const CollectionPage = lazy(() =>
  import('./pages/CollectionPage').then((m) => ({ default: m.CollectionPage }))
);
const CuratedCollectionPage = lazy(() =>
  import('./pages/CollectionPage').then((m) => ({ default: m.CuratedCollectionPage }))
);
const ProductsLandingPage = lazy(() =>
  import('./pages/CollectionPage').then((m) => ({ default: m.ProductsLandingPage }))
);
const IndustriesLandingPage = lazy(() =>
  import('./pages/IndustriesPages').then((m) => ({ default: m.IndustriesLandingPage }))
);
const IndustryDetailPage = lazy(() =>
  import('./pages/IndustriesPages').then((m) => ({ default: m.IndustryDetailPage }))
);
const SignagePage = lazy(() =>
  import('./pages/SignagePage').then((m) => ({ default: m.SignagePage }))
);
const ProductFinderPage = lazy(() =>
  import('./pages/ProductFinderPage').then((m) => ({ default: m.ProductFinderPage }))
);
const SearchPage = lazy(() =>
  import('./pages/SearchPage').then((m) => ({ default: m.SearchPage }))
);
const ConfiguratorPage = lazy(() =>
  import('./pages/ConfiguratorPage').then((m) => ({ default: m.ConfiguratorPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const ResourcesLandingPage = lazy(() =>
  import('./pages/ResourcesPages').then((m) => ({ default: m.ResourcesLandingPage }))
);
const BuyingGuidesPage = lazy(() =>
  import('./pages/ResourcesPages').then((m) => ({ default: m.BuyingGuidesPage }))
);
const PhotoGalleryPage = lazy(() =>
  import('./pages/ResourcesPages').then((m) => ({ default: m.PhotoGalleryPage }))
);
const VideoLibraryPage = lazy(() =>
  import('./pages/ResourcesPages').then((m) => ({ default: m.VideoLibraryPage }))
);
const CaseStudiesPage = lazy(() =>
  import('./pages/ResourcesPages').then((m) => ({ default: m.CaseStudiesPage }))
);
const CaseStudyDetailPage = lazy(() =>
  import('./pages/ResourcesPages').then((m) => ({ default: m.CaseStudyDetailPage }))
);
const BlogPage = lazy(() =>
  import('./pages/ResourcesPages').then((m) => ({ default: m.BlogPage }))
);
const BlogDetailPage = lazy(() =>
  import('./pages/ResourcesPages').then((m) => ({ default: m.BlogDetailPage }))
);
const AccountPage = lazy(() =>
  import('./pages/SupportAndInfoPages').then((m) => ({ default: m.AccountPage }))
);
const CartPage = lazy(() =>
  import('./pages/SupportAndInfoPages').then((m) => ({ default: m.CartPage }))
);
const ContactPage = lazy(() =>
  import('./pages/SupportAndInfoPages').then((m) => ({ default: m.ContactPage }))
);
const InfoContentPage = lazy(() =>
  import('./pages/SupportAndInfoPages').then((m) => ({ default: m.InfoContentPage }))
);
const CareInstructionsPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.CareInstructionsPage }))
);
const InstallationGuidesPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.InstallationGuidesPage }))
);
const ReturnsPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.ReturnsPage }))
);
const ShippingPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.ShippingPage }))
);
const WarrantyPage = lazy(() =>
  import('./pages/SupportPages').then((m) => ({ default: m.WarrantyPage }))
);
const AboutUsPage = lazy(() =>
  import('./pages/AboutPages').then((m) => ({ default: m.AboutUsPage }))
);
const MadeInCanadaPage = lazy(() =>
  import('./pages/AboutPages').then((m) => ({ default: m.MadeInCanadaPage }))
);
const InnovationPage = lazy(() =>
  import('./pages/AboutPages').then((m) => ({ default: m.InnovationPage }))
);
const GivingBackPage = lazy(() =>
  import('./pages/AboutPages').then((m) => ({ default: m.GivingBackPage }))
);

const RouteFallback: React.FC = () => (
  <div
    className="min-h-[65vh] bg-[#F8F9FA]"
    style={{ paddingTop: 'var(--pp-header-h)' }}
    aria-busy="true"
  />
);

const AppShell: React.FC = () => {
  const { path } = useApp();
  const footerBottomRef = useRef<HTMLDivElement>(null);

  const isHome = path === '/' || path === '/home/';

  const renderRoute = () => {
    if (isHome) return <HomePage />;

    // Search & Product Finder
    if (path === '/search/') return <SearchPage />;
    if (path === '/find-your-podium/') return <ProductFinderPage />;

    // Interactive 5-Step Configurator
    if (path === '/configure/' || path === '/configurator/') return <ConfiguratorPage />;

    // Products landing & shop all
    if (path === '/products/' || path === '/shop-all/') return <ProductsLandingPage />;

    // 6 Core Collections + /signage/ & /add-ons/
    if (path === '/aluminum/') return <CollectionPage collectionKey="aluminum" />;
    if (path === '/wood/') return <CollectionPage collectionKey="wood" />;
    if (path === '/acrylic/') return <CollectionPage collectionKey="acrylic" />;
    if (path === '/digital/') return <CollectionPage collectionKey="digital" />;
    if (path === '/accessible/') return <CollectionPage collectionKey="accessible" />;
    if (path === '/accessories/' || path === '/add-ons/') {
      return <CollectionPage collectionKey="accessories" />;
    }
    if (path === '/signage/' || path === '/signage-branding/') {
      return <SignagePage />;
    }

    // Aluminum Sub-Lines
    if (path.startsWith('/aluminum/')) {
      const sub = path.replace('/aluminum/', '').replace(/\/$/, '');
      const titles: Record<string, string> = {
        'cs-line': 'CS Line Aluminum Lecterns',
        'h2-line': 'H2 Line Aluminum Lecterns',
        'vh-line': 'VH Line Aluminum Lecterns',
        'height-adjustable': 'Height Adjustable Aluminum Lecterns',
      };
      return (
        <CuratedCollectionPage
          filterKey={sub}
          title={titles[sub] || 'Aluminum Podium Series'}
          subtitle="Precision anodized aluminum extrusions with integrated cable management, customizable front panels, and stage-ready durability."
          heroImage="/images/collections/aluminum/hero.webp"
        />
      );
    }

    // Curated Commerce Views (Best Sellers, New Arrivals, On Sale)
    if (path === '/best-sellers/') {
      return (
        <CuratedCollectionPage
          filterKey="best-sellers"
          title="Best Sellers"
          subtitle="Our most-requested Canadian-made podiums across hotels, convention centres, universities, and AV production teams."
          heroImage="/images/nav/products/best-sellers.webp"
          heroImagePosition="object-[50%_8%] scale-[1.04]"
        />
      );
    }
    if (path === '/new-arrivals/') {
      return (
        <CuratedCollectionPage
          filterKey="new-arrivals"
          title="New Arrivals"
          subtitle="The latest additions to our catalog, featuring next-generation digital displays and motorized height-adjustable engineering."
          heroImage="/images/nav/products/new-arrivals.webp"
          heroImagePosition="object-[50%_22%] scale-[1.04]"
        />
      );
    }
    if (path === '/on-sale/') {
      return (
        <CuratedCollectionPage
          filterKey="on-sale"
          title="On Sale"
          subtitle="Featured stage-ready lecterns available at special promotional pricing in CAD and USD."
          heroImage="/images/nav/products/on-sale.webp"
          heroImagePosition="object-[50%_10%] scale-[1.04]"
        />
      );
    }

    // Industries Landing + All 8 Industry Pages
    if (path === '/industries/') return <IndustriesLandingPage />;
    if (path.startsWith('/industries/')) {
      const slug = path.replace('/industries/', '').replace(/\/$/, '');
      return <IndustryDetailPage slug={slug} />;
    }

    // Product Detail Pages & Accessory Detail Pages
    if (path.startsWith('/products/')) {
      const slug = path.replace('/products/', '').replace(/\/$/, '');
      return <ProductDetailPage slug={slug} />;
    }
    if (path.startsWith('/accessory/') || path.startsWith('/shop/accessories/')) {
      const slug = path
        .replace(/^\/(accessory|shop\/accessories)\//, '')
        .replace(/\/$/, '')
        .replace(/\//g, '-');
      return <ProductDetailPage slug={slug} isAccessory />;
    }

    // Resources Section (Main, Buying Guides, Photo Gallery, Video Library, Case Studies, Blog)
    if (path === '/resources/') return <ResourcesLandingPage />;
    if (path === '/buying-guides/') return <BuyingGuidesPage />;
    if (path === '/photo-gallery/') return <PhotoGalleryPage />;
    if (path === '/video-library/' || path === '/video-gallery/') return <VideoLibraryPage />;
    if (path === '/case-studies/') return <CaseStudiesPage />;
    if (path.startsWith('/case-studies/')) {
      const slug = path.replace('/case-studies/', '').replace(/\/$/, '');
      return <CaseStudyDetailPage slug={slug} />;
    }
    if (path === '/blog/') return <BlogPage />;
    if (path.startsWith('/blog/')) {
      const slug = path.replace('/blog/', '').replace(/\/$/, '');
      return <BlogDetailPage slug={slug} />;
    }

    // Commerce & Support Pages
    if (path === '/contact-us/') return <ContactPage />;
    if (path === '/shipping/') return <ShippingPage />;
    if (path === '/returns/') return <ReturnsPage />;
    if (path === '/warranty/') return <WarrantyPage />;
    if (path === '/installation-guides/') return <InstallationGuidesPage />;
    if (path === '/care-instructions/') return <CareInstructionsPage />;
    if (path === '/cart/') return <CartPage />;
    if (path === '/login/' || path === '/account/') return <AccountPage />;

    // Why Podium Pros / About Us Section
    if (path === '/about-us/') return <AboutUsPage />;
    if (path === '/made-in-canada/') return <MadeInCanadaPage />;
    if (path === '/innovation/') return <InnovationPage />;
    if (path === '/giving-back/') return <GivingBackPage />;

    // All Remaining Editorial, Why Podium Pros & Footer Routes
    return <InfoContentPage slug={path} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#10112A]">
      <Header hasFullBleedHero={isHome} />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<RouteFallback />}>{renderRoute()}</Suspense>
      </main>
      <Footer bottomBarRef={footerBottomRef} />
      <ChatWidget footerBottomRef={footerBottomRef} />
      <CartAndCompareDrawers />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
