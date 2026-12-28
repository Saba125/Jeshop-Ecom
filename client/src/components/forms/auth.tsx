import { ShieldCheck, Truck, Zap } from 'lucide-react';
import { Card } from '../ui/card';
import Logo from '../common/logo';

interface AuthFormProps {
    title: string;
    subtitle: string;
    body: React.ReactElement;
    footer?: React.ReactNode; // e.g. "No account? Sign up"
}

const perks = [
    { icon: Truck, text: 'სწრაფი და უფასო მიწოდება' },
    { icon: ShieldCheck, text: '1 წლიანი გარანტია' },
    { icon: Zap, text: 'მარტივი და სწრაფი გაფორმება' },
];

const AuthForm = ({ title, subtitle, body, footer }: AuthFormProps) => {
    return (
        <Card className="grid w-full max-w-4xl gap-0 overflow-hidden rounded-3xl border-0 p-0 shadow-xl md:grid-cols-2">
            {/* Brand panel (hidden on mobile) */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary to-primary/70 p-10 text-primary-foreground md:flex">
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-white/10" />

                <div className="relative w-fit rounded-xl bg-background px-4 py-2.5 shadow-md">
                    <Logo />
                </div>

                <div className="relative">
                    <h2 className="text-3xl font-bold leading-tight">
                        გეიმინგ აქსესუარები
                        <br />
                        შენი გამარჯვებისთვის
                    </h2>
                    <ul className="mt-8 space-y-4">
                        {perks.map(({ icon: Icon, text }) => (
                            <li key={text} className="flex items-center gap-3 text-sm">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/20">
                                    <Icon className="h-4 w-4" />
                                </span>
                                {text}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Form side */}
            <div className="flex flex-col justify-center px-6 py-10 sm:px-10">
                <div className="mb-7">
                    <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                    <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
                </div>

                {body}

                {footer && (
                    <div className="mt-7 text-center text-sm text-muted-foreground">{footer}</div>
                )}
            </div>
        </Card>
    );
};

export default AuthForm;