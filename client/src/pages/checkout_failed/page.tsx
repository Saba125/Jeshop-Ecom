import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Copy, Phone, X } from 'lucide-react';
import { Navigate } from 'react-router-dom';
interface CheckoutFailPageProps {
    orderNumber?: string;
}

const reasons = [
    'ბარათზე არასაკმარისი თანხაა',
    'ბარათის მონაცემები არასწორად შეიყვანეთ',
    'ბანკმა ტრანზაქცია უარყო ან დრო ამოიწურა',
];

const CheckoutFailPage = ({ orderNumber }: CheckoutFailPageProps) => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token')   
if (!token) return <Navigate to="/" replace />
 
    // e.g. /checkout/fail?order=000123 (if your payment provider redirects with it)
    const order = orderNumber ?? searchParams.get('order') ?? undefined;
    const [copied, setCopied] = useState(false);

    const copyOrderNumber = async () => {
        if (!order) return;
        try {
            await navigator.clipboard.writeText(order);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <main className="flex min-h-[80vh] items-center justify-center px-5 py-10">
            <div className="w-full max-w-lg text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive">
                    <X className="h-7 w-7 stroke-[3] text-white" />
                </div>

                <h1 className="mt-5 text-2xl font-bold sm:text-3xl">გადახდა ვერ განხორციელდა</h1>
                <p className="mt-2 text-muted-foreground">
                    თქვენი შეკვეთა არ დადასტურებულა. სცადეთ თავიდან ან აირჩიეთ გადახდის სხვა მეთოდი.
                </p>

                <div className="mt-8 border-y py-5 text-left">
                    {order && (
                        <div className="mb-5 flex items-center justify-between gap-3">
                            <span className="text-sm text-muted-foreground">შეკვეთის ნომერი</span>
                            <button
                                type="button"
                                onClick={copyOrderNumber}
                                aria-label="შეკვეთის ნომრის კოპირება"
                                className="flex items-center gap-2 break-all font-semibold tabular-nums hover:text-muted-foreground"
                            >
                                #{order.replace('#', '')}
                                {copied ? (
                                    <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                                ) : (
                                    <Copy className="h-4 w-4 shrink-0 text-muted-foreground" />
                                )}
                            </button>
                        </div>
                    )}

                    <p className="text-sm font-medium">შესაძლო მიზეზები</p>
                    <ul className="mt-3 space-y-2">
                        {reasons.map((reason) => (
                            <li key={reason} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                                {reason}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <Link
                        to="/checkout"
                        className="block rounded-md bg-primary py-3.5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                        თავიდან ცდა
                    </Link>
                    <Link
                        to="/"
                        className="block rounded-md border border-primary py-3.5 text-base font-semibold text-primary transition-colors hover:bg-primary/5"
                    >
                        შოპინგის გაგრძელება
                    </Link>
                </div>

                <p className="mt-6 text-sm text-muted-foreground">
                    თუ თანხა ჩამოგეჭრათ ან პრობლემა გრძელდება, დაგვირეკეთ:
                </p>
                <a
                    href="tel:571134844"
                    className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                    <Phone className="h-4 w-4" />
                    571 13 48 44
                </a>
            </div>
        </main>
    );
};

export default CheckoutFailPage;