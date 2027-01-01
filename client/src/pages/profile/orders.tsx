
import { useGetOrders } from '@/api/orders/get_';
import Empty from '@/components/common/empty';
import { cn } from '@/lib/utils';
import {
    Box,
    CheckCircle2,
    ChevronRight,
    Clock3,
    Package,
    ShoppingBag,
    Truck,
    XCircle,
} from 'lucide-react';
import type { TGetOrders, TOrder, User } from '@/types';
import { Link } from 'react-router-dom';

const statusConfig: Record<
    string,
    { label: string; icon: typeof Package; className: string }
> = {
    pending: {
        label: 'მოლოდინში',
        icon: Clock3,
        className: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    },
    paid: {
        label: 'გადახდილია',
        icon: CheckCircle2,
        className: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    },
    processing: {
        label: 'მუშავდება',
        icon: Clock3,
        className: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    },
    shipped: {
        label: 'გზაშია',
        icon: Truck,
        className: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400',
    },
    delivered: {
        label: 'მიღებულია',
        icon: CheckCircle2,
        className: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    },
    cancelled: {
        label: 'გაუქმებულია',
        icon: XCircle,
        className: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
    },
};

const formatDate = (date?: string) => {
    if (!date) return 'თარიღი უცნობია';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return new Intl.DateTimeFormat('ka-GE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(parsed);
};

const formatPrice = (price: string | number) =>
    `${(Number(price) / 100).toLocaleString('ka-GE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} ₾`;

const OrdersTab = ({ user }: { user: User }) => {
    const { data, isLoading } = useGetOrders(user.uid!);

    const orders = (data ?? []) as TGetOrders;

    if (isLoading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className="h-32 rounded-2xl border border-slate-100 dark:border-slate-800 animate-pulse bg-slate-50 dark:bg-slate-900"
                    />
                ))}
            </div>
        );
    }

    if (!orders.length) {
        return (
            <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-12">
                <Empty title="შეკვეთები ჯერ არ გაქვს!" icon={Box} />
            </div>
        );
    }

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        ჩემი შეკვეთები
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        ყველა შენი შეკვეთა ერთ სივრცეში
                    </p>
                </div>

                <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-50 text-[#006FEA] dark:bg-blue-500/10 dark:text-blue-400">
                    {orders.length} შეკვეთა
                </span>
            </div>

            {/* Orders */}
            <div className="space-y-3">
                {orders.map((order: TOrder) => {
                    const status =
                        statusConfig[order.order_status?.toLowerCase()] ??
                        statusConfig.pending;

                    const StatusIcon = status.icon;

                    return (
                        <div
                            key={order.order_uid}
                            className="group rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 transition-all duration-200 hover:border-blue-200 dark:hover:border-blue-500/30 hover:shadow-md hover:shadow-slate-200/40 dark:hover:shadow-none"
                        >
                            {/* Top section */}
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                                        <ShoppingBag className="w-5 h-5 text-[#006FEA]" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                                            შეკვეთა #{order.order_uid}
                                        </p>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            {formatDate(
                                                (order as any).created_at
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold',
                                        status.className
                                    )}
                                >
                                    <StatusIcon className="w-3.5 h-3.5" />
                                    {status.label}
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="border-t border-slate-100 dark:border-slate-800 my-4" />

                            {/* Products */}
                            <div className="space-y-3">
                                {order.items?.slice(0, 2).map((item) => (
                                    <div
                                        key={item.uid}
                                        className="flex items-center gap-3"
                                    >
                                        <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                                            {item.image ? (
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-full h-full object-contain"
                                                />
                                            ) : (
                                                <Package className="w-5 h-5 text-slate-300" />
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                                                {item.name}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1">
                                                რაოდენობა: {item.quantity}
                                            </p>
                                        </div>

                                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                                            {formatPrice(
                                                item.price * item.quantity
                                            )}
                                        </p>
                                    </div>
                                ))}

                                {order.items?.length > 2 && (
                                    <p className="text-xs font-medium text-[#006FEA] pl-1">
                                        + კიდევ {order.items.length - 2} პროდუქტი
                                    </p>
                                )}
                            </div>

                            {/* Bottom section */}
                            <div className="border-t border-slate-100 dark:border-slate-800 mt-4 pt-4 flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs text-slate-400">
                                        ჯამური ღირებულება
                                    </p>
                                    <p className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                                        {formatPrice(order.order_total)}
                                    </p>
                                </div>

                                <Link
                                to={`/order/details/${order.order_uid}`}
                                    type="button"
                                    className="flex items-center gap-1.5 text-sm font-semibold text-[#006FEA] hover:text-blue-700 transition-colors"
                                >
                                    დეტალები
                                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                </Link>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default OrdersTab;
