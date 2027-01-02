import { ArrowUpRight } from 'lucide-react';
import { useGetCategories } from '@/api/category/get';
import type { Category } from '@/types';
import { API_URL } from '@/constants';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from '@/components/ui/carousel';
import { Link } from 'react-router-dom';
import CSkeleton from './custom-skeleton';

const CategoriesSection = () => {
    const { data: categories, isLoading } = useGetCategories();

    if (isLoading) {
        return (
            <section className="container mx-auto px-4 py-10">
                <CSkeleton
                    amount={3}
                    height="h-52"
                    lgGrid="3"
                />
            </section>
        );
    }

    if (!categories?.length) return null;

    return (
        <section className="container mx-auto px-4 py-10 md:py-14">
            <Carousel
                opts={{
                    align: 'start',
                    loop: false,
                    dragFree: false,
                }}
                className="w-full"
            >
                {/* Section Header */}
                <div className="mb-6 flex items-center justify-between gap-4 md:mb-8">
                    <div className="flex items-center gap-3">
                        {/* Brand accent */}
                        <div className="h-7 w-1.5 rounded-full bg-[#6725DF]" />

                        <h2 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
                            კატეგორიები
                        </h2>
                    </div>

                    {/* Carousel Navigation */}
                    <div
                        className={`flex items-center gap-2 ${
                            categories.length <= 1
                                ? 'hidden'
                                : categories.length === 2
                                  ? 'md:hidden'
                                  : categories.length === 3
                                    ? 'lg:hidden'
                                    : ''
                        }`}
                    >
                        <CarouselPrevious
                            className="
                                static
                                size-10
                                translate-y-0
                                rounded-full
                                border
                                border-border
                                bg-background
                                text-foreground
                                shadow-none
                                transition-colors
                                duration-300
                                hover:border-[#6725DF]
                                hover:bg-[#6725DF]
                                hover:text-white
                                disabled:opacity-30
                            "
                        />

                        <CarouselNext
                            className="
                                static
                                size-10
                                translate-y-0
                                rounded-full
                                border
                                border-border
                                bg-background
                                text-foreground
                                shadow-none
                                transition-colors
                                duration-300
                                hover:border-[#6725DF]
                                hover:bg-[#6725DF]
                                hover:text-white
                                disabled:opacity-30
                            "
                        />
                    </div>
                </div>

                {/* Categories */}
                <CarouselContent className="-ml-4 md:-ml-5">
                    {categories.map((category: Category) => (
                        <CarouselItem
                            key={category.uid ?? category.name}
                            className="
                                basis-full
                                pl-4
                                md:basis-1/2
                                md:pl-5
                                lg:basis-1/3
                            "
                        >
                            <Link
                                to={category.url}
                                className="
                                    group
                                    relative
                                    block
                                    aspect-[2/1]
                                    w-full
                                    overflow-hidden
                                    rounded-2xl
                                    bg-zinc-100
                                    outline-none
                                    transition-all
                                    duration-300
                                    focus-visible:ring-2
                                    focus-visible:ring-inset
                                    focus-visible:ring-[#6725DF]
                                "
                            >
                                {/* Category Image */}
                                <img
                                    src={`${API_URL}${category.image}`}
                                    alt=""
                                    loading="lazy"
                                    draggable={false}
                                    className="
                                        absolute
                                        inset-0
                                        h-full
                                        w-full
                                        object-cover
                                        object-center
                                        transition-transform
                                        duration-500
                                        ease-out
                                        motion-safe:group-hover:scale-[1.04]
                                    "
                                />

                                {/* Subtle Hover Overlay */}
                                <div
                                    className="
                                        pointer-events-none
                                        absolute
                                        inset-0
                                        bg-white/0
                                        transition-colors
                                        duration-300
                                        group-hover:bg-white/5
                                    "
                                />

                                {/* Category Name */}
                                <div
                                    className="
                                        absolute
                                        bottom-4
                                        left-4
                                        z-10
                                        flex
                                        max-w-[65%]
                                        flex-col
                                        items-start
                                        gap-2
                                        md:bottom-5
                                        md:left-5
                                    "
                                >
                                    <h3
                                        className="
                                            font-heading
                                            text-lg
                                            font-bold
                                            leading-tight
                                            text-zinc-900
                                            transition-colors
                                            duration-300
                                            group-hover:text-[#5720BF]
                                            xl:text-xl
                                        "
                                    >
                                        {category.name}
                                    </h3>

                                    {/* Explore Action */}
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="
                                                flex
                                                size-8
                                                items-center
                                                justify-center
                                                rounded-full
                                                bg-white/80
                                                text-zinc-900
                                                backdrop-blur-sm
                                                transition-all
                                                duration-300
                                                group-hover:bg-[#6725DF]
                                                group-hover:text-white
                                            "
                                        >
                                            <ArrowUpRight
                                                className="
                                                    size-4
                                                    transition-transform
                                                    duration-300
                                                    motion-safe:group-hover:rotate-12
                                                "
                                            />
                                        </span>

                                        <span
                                            className="
                                                font-georgian
                                                text-xs
                                                font-normal
                                                text-zinc-700
                                                opacity-0
                                                transition-opacity
                                                duration-300
                                                group-hover:opacity-100
                                                group-focus-visible:opacity-100
                                            "
                                        >
                                            ნახვა
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </section>
    );
};

export default CategoriesSection;