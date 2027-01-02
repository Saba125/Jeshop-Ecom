import { useState } from 'react';
import {
    ArrowRight,
    Heart,
    ShoppingBag,
    Package,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from '@/components/ui/carousel';

import { addItemToWishlist } from '@/store/wishListSlice';
import { addItemToCart } from '@/store/cartSlice';
import { useDispatch } from 'react-redux';
import { useGetProducts } from '@/api/products/get';
import { useGetProductsPaginated } from '@/api/products/get_paginated';
import type { TGetProducts } from '@/types';
import { useNavigate } from 'react-router-dom';
import { redirectToPPage, cn } from '@/lib/utils';
import { API_URL } from '@/constants';
import CSkeleton from './custom-skeleton';
import CPagination from './custom-pagination';

interface FeaturedProductsSectionProps {
    isFullPage: boolean;
}

const FeaturedProductsSection = ({
    isFullPage,
}: FeaturedProductsSectionProps) => {
    const [page, setPage] = useState(1);

    const pageSize = 10;
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // =============================
    // FETCH PRODUCTS
    // =============================

    const {
        data: products,
        isPending: isProductsPending,
    } = useGetProducts(
        {},
        {
            enabled: !isFullPage,
        },
    );

    const {
        data: productsPaginated,
        isPending: isPaginatedPending,
    } = useGetProductsPaginated(
        { page, pageSize },
        {
            enabled: isFullPage,
        },
    );

    const isPending = isFullPage
        ? isPaginatedPending
        : isProductsPending;

    // =============================
    // WISHLIST
    // =============================

    const [favorites, setFavorites] = useState<number[]>(() => {
        try {
            const stored = JSON.parse(
                localStorage.getItem('wishlist') || '[]',
            );

            return Array.isArray(stored)
                ? stored.map(
                      (item: { product_uid: number }) =>
                          item.product_uid,
                  )
                : [];
        } catch {
            return [];
        }
    });

    // =============================
    // GET ACTIVE SALE
    // =============================

    const getActiveSale = (product: TGetProducts) => {
        return product.sales_items?.find(
            (sale) => sale.is_active === 1,
        );
    };

    // =============================
    // CALCULATE DISCOUNTED PRICE
    // =============================

    const calculateDiscountedPrice = (
        product: TGetProducts,
    ) => {
        const activeSale = getActiveSale(product);
        const price = Number(product.price);

        if (!activeSale) return price;

        if (activeSale.type === 1) {
            return Math.max(
                0,
                price - (price * activeSale.amount) / 100,
            );
        }

        if (activeSale.type === 2) {
            return Math.max(
                0,
                price - activeSale.amount,
            );
        }

        return price;
    };

    // =============================
    // PRODUCT PAYLOAD
    // =============================

    const getProductPayload = (product: TGetProducts) => {
        const originalPrice = Number(product.price);
        const finalPrice = calculateDiscountedPrice(product);
        const hasDiscount = finalPrice < originalPrice;

        return {
            product_uid: product.uid,
            product_image: product.image || '',
            product_name: product.name,
            has_sale: hasDiscount,
            new_price: finalPrice,
            old_price: hasDiscount ? originalPrice : null,
            quantity: 1,
            stock: product.stock,
        };
    };

    // =============================
    // TOGGLE FAVORITE
    // =============================

    const toggleFavorite = (product: TGetProducts) => {
        setFavorites((prev) =>
            prev.includes(product.uid)
                ? prev.filter((id) => id !== product.uid)
                : [...prev, product.uid],
        );

        dispatch(
            addItemToWishlist(getProductPayload(product)),
        );
    };

    // =============================
    // ADD TO CART
    // =============================

    const handleAddToCart = (product: TGetProducts) => {
        if (product.stock <= 0) return;

        dispatch(
            addItemToCart(getProductPayload(product)),
        );
    };

    // =============================
    // LOADING STATE
    // =============================

    if (isPending) {
        return (
            <section className="container mx-auto px-4 py-12">
                <CSkeleton amount={5} />
            </section>
        );
    }

    // =============================
    // PRODUCT CARD
    // =============================

    const renderProductCard = (product: TGetProducts) => {
        const originalPrice = Number(product.price);
        const finalPrice = calculateDiscountedPrice(product);

        const hasDiscount = finalPrice < originalPrice;
        const isFavorite = favorites.includes(product.uid);
        const isOutOfStock = product.stock <= 0;

        return (
            <article
                key={product.uid}
                className="
                    group
                    relative
                    flex
                    h-full
                    w-full
                    flex-col
                    overflow-hidden
                    rounded-[20px]
                    border
                    border-zinc-200/70
                    bg-white
                    transition-all
                    duration-300
                    hover:border-violet-300
                    hover:shadow-[0_8px_30px_rgba(103,37,223,0.07)]
                    dark:border-zinc-800
                    dark:bg-zinc-900
                    dark:hover:border-violet-700
                "
            >
                {/* PRODUCT IMAGE */}

                <div
                    className="
                        relative
                        aspect-[5/4]
                        w-full
                        overflow-hidden
                        bg-[#F6F7FA]
                    "
                >
                    <button
                        type="button"
                        onClick={() =>
                            redirectToPPage(product, navigate)
                        }
                        aria-label={product.name}
                        className="
                            absolute
                            inset-0
                            flex
                            h-full
                            w-full
                            cursor-pointer
                            items-center
                            justify-center
                        "
                    >
                        {product.image ? (
                            <img
                                src={`${API_URL}${product.image}`}
                                alt={product.name}
                                loading="lazy"
                                draggable={false}
                                className="
                                    h-full
                                    w-full
                                    object-contain
                                    object-center
                                    transition-transform
                                    duration-500
                                    ease-out
                                    motion-safe:group-hover:scale-[1.06]
                                "
                            />
                        ) : (
                            <Package
                                className="size-14 text-zinc-300"
                                strokeWidth={1.3}
                            />
                        )}
                    </button>

                    {/* WISHLIST BUTTON */}

                    <button
                        type="button"
                        onClick={() => toggleFavorite(product)}
                        aria-label={
                            isFavorite
                                ? 'სურვილების სიიდან წაშლა'
                                : 'სურვილების სიაში დამატება'
                        }
                        aria-pressed={isFavorite}
                        className="
                            absolute
                            top-3
                            right-3
                            z-10
                            flex
                            size-10
                            cursor-pointer
                            items-center
                            justify-center
                            rounded-full
                            transition-all
                            duration-200
                            hover:bg-white/80
                            active:scale-90
                        "
                    >
                        <Heart
                            strokeWidth={1.7}
                            className={cn(
                                'size-[22px] transition-all duration-200',
                                isFavorite
                                    ? 'fill-[#6725DF] text-[#6725DF]'
                                    : 'text-zinc-500 hover:text-[#6725DF]',
                            )}
                        />
                    </button>

                    {/* OUT OF STOCK */}

                    {isOutOfStock && (
                        <div
                            className="
                                pointer-events-none
                                absolute
                                inset-0
                                flex
                                items-center
                                justify-center
                                bg-white/50
                                backdrop-blur-[2px]
                            "
                        >
                            <span
                                className="
                                    rounded-full
                                    bg-zinc-900
                                    px-4
                                    py-2
                                    font-georgian
                                    text-xs
                                    font-medium
                                    text-white
                                "
                            >
                                მარაგში არ არის
                            </span>
                        </div>
                    )}
                </div>

                {/* PRODUCT INFORMATION */}

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                    {/* PRODUCT NAME */}

                    <button
                        type="button"
                        onClick={() =>
                            redirectToPPage(product, navigate)
                        }
                        className="
                            mb-5
                            flex
                            min-h-12
                            w-full
                            cursor-pointer
                            items-start
                            text-left
                        "
                    >
                        <span
                            title={product.name}
                            className="
                                line-clamp-2
                                text-[15px]
                                leading-6
                                font-semibold
                                tracking-[-0.02em]
                                text-zinc-900
                                transition-colors
                                duration-200
                                hover:text-[#6725DF]
                                sm:text-base
                                dark:text-zinc-100
                                dark:hover:text-violet-400
                            "
                        >
                            {product.name}
                        </span>
                    </button>

                    {/* PRICE AND CART */}

                  {/* PRICE AND CART */}

<div className="mt-auto flex flex-col gap-4">
    {/* PRICE */}

    <div className="flex flex-wrap items-center gap-2.5">
        <span
            className={cn(
                'text-[23px] font-bold leading-tight tracking-tight tabular-nums',
                hasDiscount
                    ? 'text-[#6725DF] dark:text-violet-400'
                    : 'text-zinc-950 dark:text-white',
            )}
        >
            {finalPrice.toFixed(2)} ₾
        </span>

        {hasDiscount && (
            <span
                className="
                    text-sm
                    font-medium
                    text-zinc-400
                    line-through
                    decoration-1
                    tabular-nums
                "
            >
                {originalPrice.toFixed(2)} ₾
            </span>
        )}
    </div>

    {/* ADD TO CART BUTTON */}

    <Button
        type="button"
        disabled={isOutOfStock}
        onClick={() => handleAddToCart(product)}
        className={cn(
            `
                group/cart
                relative
                flex
                h-12
                w-full
                cursor-pointer
                items-center
                justify-center
                gap-2.5
                overflow-hidden
                rounded-xl
                border
                border-transparent
                px-4
                shadow-none
                transition-all
                duration-300
                ease-out
                active:scale-[0.98]
            `,
            isOutOfStock
                ? `
                    bg-zinc-100
                    text-zinc-400
                    disabled:opacity-100
                    dark:bg-zinc-800
                    dark:text-zinc-500
                `
                : `
                    bg-[#F1EBFF]
                    text-[#6725DF]
                    hover:bg-[#6725DF]
                    hover:text-white
                    hover:shadow-[0_4px_16px_rgba(103,37,223,0.18)]
                    dark:bg-violet-500/15
                    dark:text-violet-400
                    dark:hover:bg-[#6725DF]
                    dark:hover:text-white
                `,
        )}
    >
        {!isOutOfStock && (
            <ShoppingBag
                strokeWidth={1.8}
                className="
                    size-5
                    transition-transform
                    duration-300
                    motion-safe:group-hover/cart:-translate-y-0.5
                    motion-safe:group-hover/cart:rotate-[-8deg]
                "
            />
        )}

        <span className="font-heading text-[15px] font-bold">
            {isOutOfStock
                ? 'მარაგში არ არის'
                : 'კალათაში დამატება'}
        </span>
    </Button>
</div>
                </div>
            </article>
        );
    };

    // =============================
    // SECTION HEADER
    // =============================

    const sectionHeader = (
        <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
            <div className="flex items-center gap-3">
                {/* JE SHOP ACCENT */}

                <div className="h-7 w-1.5 shrink-0 rounded-full bg-[#6725DF]" />

                <h2
                    className="
                        font-heading
                        text-xl
                        font-bold
                        text-foreground
                        sm:text-2xl
                        lg:text-3xl
                    "
                >
                    რჩეული პროდუქტები
                </h2>
            </div>

            {!isFullPage && (
                <button
                    type="button"
                    onClick={() => navigate('/featured')}
                    aria-label="ყველას ნახვა"
                    className="
                        group
                        flex
                        shrink-0
                        cursor-pointer
                        items-center
                        gap-2
                        font-georgian
                        text-sm
                        font-medium
                        text-[#6725DF]
                        transition-colors
                        duration-200
                        hover:text-[#561CC7]
                        dark:text-violet-400
                    "
                >
                    <span className="hidden sm:inline">
                        ყველას ნახვა
                    </span>

                    <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
            )}
        </div>
    );

    // =============================
    // MAIN SECTION
    // =============================

    return (
        <section className="container mx-auto px-4 py-10 md:py-14">
            {isFullPage ? (
                <>
                    {/* FULL PAGE HEADER */}

                    <div className="mb-8">
                        {sectionHeader}
                    </div>

                    {/* PRODUCTS GRID */}

                    <div
                        className="
                            mb-10
                            grid
                            grid-cols-1
                            gap-5
                            sm:grid-cols-2
                            lg:grid-cols-3
                            xl:grid-cols-4
                        "
                    >
                        {productsPaginated?.data?.map((product) =>
                            renderProductCard(product),
                        )}
                    </div>

                    {/* PAGINATION */}

                    <CPagination
                        page={page}
                        setPage={setPage}
                        totalPages={
                            productsPaginated?.pagination
                                ?.totalPages ?? 1
                        }
                        align="center"
                    />
                </>
            ) : (
                <Carousel
                    opts={{
                        align: 'start',
                        loop: false,
                        dragFree: false,
                    }}
                    className="w-full"
                >
                    {/* CAROUSEL HEADER */}

                    <div className="mb-5 flex items-center justify-between gap-3 sm:gap-5">
                        {sectionHeader}

                        {/* NAVIGATION */}

                        <div className="flex shrink-0 items-center gap-2">
                            <CarouselPrevious
                                className="
                                    static
                                    size-9
                                    translate-y-0
                                    cursor-pointer
                                    rounded-full
                                    border
                                    border-border
                                    bg-background
                                    text-foreground
                                    shadow-none
                                    transition-all
                                    duration-200
                                    hover:border-[#6725DF]
                                    hover:bg-[#6725DF]
                                    hover:text-white
                                    disabled:opacity-30
                                    sm:size-10
                                "
                            />

                            <CarouselNext
                                className="
                                    static
                                    size-9
                                    translate-y-0
                                    cursor-pointer
                                    rounded-full
                                    border
                                    border-border
                                    bg-background
                                    text-foreground
                                    shadow-none
                                    transition-all
                                    duration-200
                                    hover:border-[#6725DF]
                                    hover:bg-[#6725DF]
                                    hover:text-white
                                    disabled:opacity-30
                                    sm:size-10
                                "
                            />
                        </div>
                    </div>

                    {/* CAROUSEL PRODUCTS */}

                    <CarouselContent className="-ml-4 md:-ml-5">
                        {products?.map((product) => (
                            <CarouselItem
                                key={product.uid}
                                className="
                                    basis-[82%]
                                    py-3
                                    pl-4
                                    sm:basis-1/2
                                    md:pl-5
                                    lg:basis-1/3
                                    xl:basis-1/4
                                "
                            >
                                {renderProductCard(product)}
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>
            )}
        </section>
    );
};

export default FeaturedProductsSection;