import React from 'react';
import { useDispatch } from 'react-redux';
import clsx from 'clsx';
import { ArrowLeftRight, Heart, Percent, Search, ShoppingCart } from 'lucide-react';
import type { TGetProducts } from '@/types';
import { API_URL } from '@/constants';
import { addItemToCart } from '@/store/cartSlice';

interface CCardProps {
    product: TGetProducts;
    hoveredId?: number | null;
    setHoveredId?: React.Dispatch<React.SetStateAction<number | null>>;
    favorites?: number[];
    toggleFavorite?: (product: TGetProducts) => void;
    onClick?: () => void;
    onCompare?: (product: TGetProducts) => void;
    isSpecialSale?: boolean;
}

const roundBtn =
    'flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 transition-colors hover:text-primary dark:bg-slate-800 dark:text-slate-100';

const CCard = ({
    product,
    favorites = [],
    toggleFavorite,
    onClick,
    onCompare,
    isSpecialSale = false,
}: CCardProps) => {
    const dispatch = useDispatch();

    if (!product) return null;

    const activeSale = product.sales_items?.find((s) => s.is_active === 1);
    const originalPrice = parseFloat(product.price);

    let discountedPrice: number | null = null;
    if (activeSale?.type === 1) discountedPrice = originalPrice - (originalPrice * activeSale.amount) / 100;
    else if (activeSale?.type === 2) discountedPrice = originalPrice - activeSale.amount;

    const discountPercent = discountedPrice
        ? Math.round(((originalPrice - discountedPrice) / originalPrice) * 100)
        : 0;

    const finalPrice = discountedPrice ?? originalPrice;
    const isFavorite = favorites.includes(product.uid);
    const inStock = product.stock > 0;

    const addToCart = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!inStock) return;
        dispatch(
            addItemToCart({
                product_uid: product.uid,
                product_image: product.image || '',
                has_sale: !!activeSale,
                new_price: finalPrice,
                old_price: discountedPrice ? originalPrice : null,
                product_name: product.name,
                quantity: 1,
                stock: product.stock,
            })
        );
    };

    return (
        <article
            data-card
            onClick={onClick}
            style={{ flex: '0 0 calc(25% - 12px)', minWidth: 0, scrollSnapAlign: 'start' }}
            className="group flex cursor-pointer flex-col rounded-[26px] border border-slate-200/80 bg-card p-2 transition-shadow duration-300 hover:shadow-md dark:border-slate-800"
        >
            <div className="relative aspect-[5/4] overflow-hidden rounded-[20px] bg-[#F6F7FA] dark:bg-slate-900">
                {product.image ? (
                    <img
                        src={`${API_URL}${product.image}`}
                        alt={product.name}
                        loading="lazy"
                        draggable={false}
                        className={clsx(
                            'absolute inset-0 h-full w-full object-contain p-6 transition-transform duration-300 group-hover:scale-105',
                            !inStock && 'opacity-40 grayscale'
                        )}
                    />
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <ShoppingCart className="h-12 w-12 text-slate-300 dark:text-slate-700" />
                    </div>
                )}

                {discountPercent > 0 && inStock && (
                    <span
                        title={`-${discountPercent}%`}
                        className={clsx(
                            'absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-white',
                            isSpecialSale ? 'bg-red-600' : 'bg-[#C83255]'
                        )}
                    >
                        <Percent className="h-[18px] w-[18px]" strokeWidth={2.6} />
                        <span className="sr-only">-{discountPercent}%</span>
                    </span>
                )}

                {!inStock && (
                    <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 shadow-sm dark:bg-slate-800">
                        ამოიწურა
                    </span>
                )}

                <div className="absolute right-3 top-3 flex flex-col gap-2">
                    <button
                        type="button"
                        aria-label={isFavorite ? 'ფავორიტებიდან ამოღება' : 'ფავორიტებში დამატება'}
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite?.(product);
                        }}
                        className={clsx(roundBtn, isFavorite && 'text-rose-500 hover:text-rose-500')}
                    >
                        <Heart className={clsx('h-[18px] w-[18px]', isFavorite && 'fill-current')} />
                    </button>

                    {onCompare && (
                        <button
                            type="button"
                            aria-label="შედარება"
                            onClick={(e) => {
                                e.stopPropagation();
                                onCompare(product);
                            }}
                            className={roundBtn}
                        >
                            <ArrowLeftRight className="h-[18px] w-[18px]" />
                        </button>
                    )}

                    <button
                        type="button"
                        aria-label="პროდუქტის ნახვა"
                        onClick={(e) => {
                            e.stopPropagation();
                            onClick?.();
                        }}
                        className={roundBtn}
                    >
                        <Search className="h-[18px] w-[18px]" />
                    </button>
                </div>
            </div>

            <div className="flex flex-1 flex-col px-2 pb-3 pt-5">
                <h3 className="line-clamp-2 min-h-[2.6rem] text-center text-[14px] font-semibold uppercase leading-[1.35]">
                    {product.name}
                </h3>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-3 pt-5">
                    <div className="leading-tight">
                        <p
                            className={clsx(
                                'whitespace-nowrap text-lg font-bold tabular-nums',
                                isSpecialSale && 'text-red-600'
                            )}
                        >
                            {finalPrice.toFixed(2)} ₾
                        </p>
                        <p
                            className={clsx(
                                'whitespace-nowrap text-base tabular-nums text-foreground/80 line-through',
                                !discountedPrice && 'invisible'
                            )}
                        >
                            {originalPrice.toFixed(2)} ₾
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={!inStock}
                        onClick={addToCart}
                        className={clsx(
                            'flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors active:scale-[0.98]',
                            inStock
                                ? isSpecialSale
                                    ? 'bg-red-600 text-white hover:bg-red-700'
                                    : 'bg-primary text-primary-foreground hover:bg-primary/90'
                                : 'cursor-not-allowed bg-muted text-muted-foreground'
                        )}
                    >
                        <ShoppingCart className="h-[18px] w-[18px]" />
                        {inStock ? 'დამატება' : 'ამოიწურა'}
                    </button>
                </div>
            </div>
        </article>
    );
};

export default CCard;