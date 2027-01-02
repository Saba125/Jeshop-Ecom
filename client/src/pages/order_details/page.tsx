import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Box,
    Check,
    Mail,
    MapPin,
    Phone,
    SearchX,
    Store,
    User as UserIcon,
    XCircle,
} from 'lucide-react';
import { useGetSingleOrder } from '@/api/orders/get_single';
import { API_URL } from '@/constants';
import { cn } from '@/lib/utils';
import { parseShippingAddress, formatShippingAddress } from '@/lib/order-address';
import { Button } from '@/components/ui/button';
import type { TOrder } from '@/types';

const STEPS = [
    { key: 'pending', label: 'მიღებულია' },
    { key: 'paid', label: 'გადახდილია' },
    { key: 'processing', label: 'მზადდება' },
    { key: 'shipped', label: 'გზაშია' },
    { key: 'delivered', label: 'ჩაბარებულია' },
];

const STATUS_LABELS: Record<string, string> = {
    ...Object.fromEntries(STEPS.map((s) => [s.key, s.label])),
    cancelled: 'გაუქმებულია',
};

const STORE_ADDRESS = 'ა.კაზბეგის 115';

const money = (tetri: string | number) => `${(Number(tetri) / 100).toFixed(2)}₾`;

const Card = ({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) => (
    <section className={cn('rounded-xl border bg-card', className)}>
        {title && <h2 className="border-b px-5 py-4 text-sm font-semibold">{title}</h2>}
        {children}
    </section>
);

const OrderDetailsPage = () => {
    const params = useParams();
    const navigate = useNavigate();
    const { data, isLoading } = useGetSingleOrder(Number(params.uid));

    const raw: any = data;
    const order: TOrder | undefined = Array.isArray(raw) ? raw[0] : (raw?.data ?? raw);

    if (isLoading) {
        return (
            <div className="mx-auto w-full max-w-5xl animate-pulse space-y-6 px-6 py-8">
                <div className="h-8 w-56 rounded bg-muted" />
                <div className="h-28 rounded-xl bg-muted" />
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="h-72 rounded-xl bg-muted lg:col-span-2" />
                    <div className="h-72 rounded-xl bg-muted" />
                </div>
            </div>
        );
    }

    if (!order || !order.order_uid) {
        return (
            <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
                <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                    <SearchX className="h-9 w-9 text-muted-foreground" />
                </span>
                <h1 className="text-xl font-bold">შეკვეთა ვერ მოიძებნა</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    შესაძლოა ის წაშლილია ან ამ ანგარიშს არ ეკუთვნის.
                </p>
                <Button className="mt-6" onClick={() => navigate(-1)}>
                    უკან დაბრუნება
                </Button>
            </div>
        );
    }

    const status = order.order_status?.toLowerCase();
    const cancelled = status === 'cancelled';
    const currentStep = STEPS.findIndex((s) => s.key === status);
    const shipping = Number(order.order_shipping_cost);
    const addressText = formatShippingAddress(order.order_shipping_address);
    const addressComment = parseShippingAddress(order.order_shipping_address)?.comment;
    const itemCount = order.items?.reduce((s, i) => s + i.quantity, 0) ?? 0;

    return (
        <div className="mx-auto w-full max-w-5xl px-6 py-8">
            <button
                type="button"
                onClick={() => navigate(-1)}
                className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                შეკვეთები
            </button>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                        შეკვეთა #{order.order_uid}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">{itemCount} ცალი პროდუქტი</p>
                </div>
                <span
                    className={cn(
                        'rounded-full px-3.5 py-1.5 text-sm font-semibold',
                        cancelled ? 'bg-red-500/10 text-red-600' : 'bg-primary/10 text-primary'
                    )}
                >
                    {STATUS_LABELS[status] ?? order.order_status}
                </span>
            </div>

            <Card className="mb-6 p-5 md:p-6">
                {cancelled ? (
                    <div className="flex items-center gap-3 text-red-600">
                        <XCircle className="h-6 w-6 shrink-0" />
                        <p className="text-sm font-medium">ეს შეკვეთა გაუქმებულია.</p>
                    </div>
                ) : (
                    <ol className="grid grid-cols-5 gap-2">
                        {STEPS.map((step, i) => {
                            const done = currentStep >= 0 && i <= currentStep;
                            return (
                                <li key={step.key} className="text-center">
                                    <div className="relative mb-2 flex items-center justify-center">
                                        <div
                                            className={cn(
                                                'absolute left-0 right-0 top-1/2 h-0.5 -translate-y-1/2',
                                                i > 0 && (done ? 'bg-primary' : 'bg-border'),
                                                i === 0 && 'left-1/2'
                                            )}
                                        />
                                        <span
                                            className={cn(
                                                'relative flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold',
                                                done
                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                    : 'border-border bg-background text-muted-foreground',
                                                i === currentStep && 'ring-4 ring-primary/20'
                                            )}
                                        >
                                            {done ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : i + 1}
                                        </span>
                                    </div>
                                    <p
                                        className={cn(
                                            'text-[11px] leading-tight sm:text-xs',
                                            done ? 'font-semibold' : 'text-muted-foreground'
                                        )}
                                    >
                                        {step.label}
                                    </p>
                                </li>
                            );
                        })}
                    </ol>
                )}
            </Card>

            <div className="grid items-start gap-6 lg:grid-cols-3">
                <Card title="პროდუქტები" className="lg:col-span-2">
                    <ul className="divide-y px-5">
                        {order.items?.map((item) => {
                            const slug = item.name.toLowerCase().trim().replace(/\s+/g, '-');
                            return (
                                <li key={item.uid} className="flex items-center gap-4 py-4">
                                    <Link
                                        to={`/product/${slug}/${item.uid}`}
                                        className="h-16 w-16 shrink-0 rounded-lg bg-slate-50 dark:bg-slate-900"
                                    >
                                        {item.image ? (
                                            <img
                                                src={`${API_URL}${item.image}`}
                                                alt={item.name}
                                                className="h-full w-full object-contain p-1.5"
                                            />
                                        ) : (
                                            <span className="flex h-full items-center justify-center">
                                                <Box className="h-5 w-5 text-muted-foreground/50" />
                                            </span>
                                        )}
                                    </Link>
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            to={`/product/${slug}/${item.uid}`}
                                            className="line-clamp-2 text-sm font-medium hover:text-primary"
                                        >
                                            {item.name}
                                        </Link>
                                        <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                                            {item.quantity} × {money(item.price)}
                                        </p>
                                    </div>
                                    <p className="text-sm font-semibold tabular-nums">
                                        {money(item.quantity * item.price)}
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                </Card>

                <div className="space-y-6">
                    <Card title="ჯამი">
                        <dl className="space-y-2.5 p-5 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">პროდუქტები</dt>
                                <dd className="tabular-nums">{money(order.order_subtotal)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-muted-foreground">მიწოდება</dt>
                                <dd className="tabular-nums">{shipping === 0 ? 'უფასო' : money(shipping)}</dd>
                            </div>
                            <div className="flex items-baseline justify-between border-t pt-4">
                                <dt className="font-semibold">სულ</dt>
                                <dd className="text-2xl font-bold tabular-nums">{money(order.order_total)}</dd>
                            </div>
                        </dl>
                    </Card>

                    <Card title="მიწოდება">
                        <div className="flex items-start gap-3 p-5 text-sm">
                            {addressText ? (
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            ) : (
                                <Store className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            )}
                            <div>
                                <p className="font-medium">
                                    {addressText ? 'კურიერით მიწოდება' : 'მაღაზიიდან გატანა'}
                                </p>
                                <p className="mt-0.5 text-muted-foreground">
                                    {addressText || STORE_ADDRESS}
                                </p>
                                {addressComment && (
                                    <p className="mt-2 rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                                        კომენტარი: {addressComment}
                                    </p>
                                )}
                            </div>
                        </div>
                    </Card>

                    <Card title="მომხმარებელი">
                        <ul className="space-y-3 p-5 text-sm">
                            <li className="flex items-center gap-3">
                                <UserIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
                                {order.order_customer_name}
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                                <a href={`tel:${order.order_customer_phone}`} className="hover:text-primary">
                                    {order.order_customer_phone}
                                </a>
                            </li>
                            {order.order_customer_email && (
                                <li className="flex items-center gap-3">
                                    <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                                    <span className="break-all">{order.order_customer_email}</span>
                                </li>
                            )}
                        </ul>
                    </Card>

                    <p className="px-1 text-center text-xs text-muted-foreground">
                        გაქვთ შეკითხვა? დაგვირეკეთ:{' '}
                        <a href="tel:571134844" className="font-semibold text-primary hover:underline">
                            571 13 48 44
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailsPage;