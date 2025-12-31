import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
    image?: string;
    url?: string;
    type?: 'website' | 'product' | 'article';
    price?: number;
    currency?: string;
    availability?: 'in stock' | 'out of stock';
    rating?: number;
    reviewCount?: number;
}

const defaultMeta = {
    title: 'أوشن - توصيل الأسماك الطازة',
    description: 'أفضل أسماك طازة من الإسكندرية لباب بيتك. صيد اليوم، تنظيف حسب الطلب، توصيل سريع.',
    image: '/images/og-image.png',
    url: 'https://ocean-fish.com',
};

export default function SEO({
    title,
    description = defaultMeta.description,
    image = defaultMeta.image,
    url = defaultMeta.url,
    type = 'website',
    price,
    currency = 'EGP',
    availability = 'in stock',
    rating,
    reviewCount,
}: SEOProps) {
    const fullTitle = title
        ? `${title} | أوشن`
        : defaultMeta.title;

    const fullImageUrl = image.startsWith('http')
        ? image
        : `${defaultMeta.url}${image}`;

    return (
        <Helmet>
            {/* Basic Meta Tags */}
            <title>{fullTitle}</title>
            <meta name="description" content={description} />

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={type} />
            <meta property="og:url" content={url} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={fullImageUrl} />
            <meta property="og:locale" content="ar_EG" />
            <meta property="og:site_name" content="أوشن" />

            {/* Twitter Card */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:url" content={url} />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={fullImageUrl} />

            {/* Product-specific meta (for product pages) */}
            {type === 'product' && price && (
                <>
                    <meta property="product:price:amount" content={String(price)} />
                    <meta property="product:price:currency" content={currency} />
                    <meta property="product:availability" content={availability} />
                </>
            )}

            {/* JSON-LD Structured Data for Products */}
            {type === 'product' && price && (
                <script type="application/ld+json">
                    {JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'Product',
                        name: title,
                        description: description,
                        image: fullImageUrl,
                        offers: {
                            '@type': 'Offer',
                            price: price,
                            priceCurrency: currency,
                            availability: availability === 'in stock'
                                ? 'https://schema.org/InStock'
                                : 'https://schema.org/OutOfStock',
                        },
                        ...(rating && reviewCount && {
                            aggregateRating: {
                                '@type': 'AggregateRating',
                                ratingValue: rating,
                                reviewCount: reviewCount,
                            },
                        }),
                    })}
                </script>
            )}

            {/* JSON-LD for Restaurant/Food Delivery */}
            {type === 'website' && (
                <script type="application/ld+json">
                    {JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'Restaurant',
                        name: 'أوشن - توصيل الأسماك الطازة',
                        description: defaultMeta.description,
                        url: defaultMeta.url,
                        servesCuisine: 'Seafood',
                        priceRange: '$$',
                        address: {
                            '@type': 'PostalAddress',
                            addressLocality: 'الإسكندرية',
                            addressCountry: 'EG',
                        },
                        geo: {
                            '@type': 'GeoCoordinates',
                            latitude: 31.2001,
                            longitude: 29.9187,
                        },
                    })}
                </script>
            )}
        </Helmet>
    );
}

// Helper component for product pages
export function ProductSEO({
    product
}: {
    product: {
        name: string;
        description: string;
        price: number;
        image: string;
        rating: number;
        reviews: number;
        inStock: boolean;
    }
}) {
    return (
        <SEO
            title={product.name}
            description={product.description}
            image={product.image}
            type="product"
            price={product.price}
            rating={product.rating}
            reviewCount={product.reviews}
            availability={product.inStock ? 'in stock' : 'out of stock'}
        />
    );
}
