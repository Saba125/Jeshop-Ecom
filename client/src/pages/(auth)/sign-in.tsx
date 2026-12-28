import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { toast } from 'sonner';
import { useGoogleLogin as useGoogleOAuth } from '@react-oauth/google';

import AuthForm from '@/components/forms/auth';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { CButton } from '@/components/common/custom-button';
import formSchema from '@/schemas/login';
import { useLogin } from '@/api/users/login';
import { useCurrentIp } from '@/api/ip_address/get_ip';
import { useGoogleLogin } from '@/api/google';
import { AUTH_TOKEN, REFRESH_TOKEN } from '@/constants';
import { setUser } from '@/store/userSlice';

const REGISTER_ROUTE = '/register'; // adjust to your sign-up route

const SignIn = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [showPassword, setShowPassword] = useState(false);

    const { data: currentIp } = useCurrentIp();
    const { mutate: loginUser, isPending } = useLogin();
    const { mutate: googleLogin, isPending: googleLoading } = useGoogleLogin();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: { email: '', password: '' },
    });

    const onSubmit = (values: z.infer<typeof formSchema>) => {
        // optional chaining: the IP request may still be loading
        values.ip_address = currentIp?.ip;
        loginUser(values);
    };

    const googleAuth = useGoogleOAuth({
        flow: 'auth-code',
        onSuccess: (codeResponse) => {
            googleLogin(codeResponse.code, {
                onSuccess: (data) => {
                    dispatch(setUser(data.user));
                    localStorage.setItem(AUTH_TOKEN, data.accessToken);
                    localStorage.setItem(REFRESH_TOKEN, data.refreshToken);
                    navigate(data.user.user_type === 1 ? '/admin' : '/');
                },
                onError: () => toast.error('Google-ით შესვლა ვერ მოხერხდა'),
            });
        },
        onError: () => toast.error('Google-ით შესვლა ვერ მოხერხდა'),
    });

    const busy = isPending || googleLoading;

    return (
        <AuthForm
            title="მოგესალმებით!"
            subtitle="შეიყვანეთ თქვენი მონაცემები სისტემაში შესასვლელად"
            footer={
                <>
                    არ გაქვთ ანგარიში?{' '}
                    <Link to={REGISTER_ROUTE} className="font-semibold text-primary hover:underline">
                        რეგისტრაცია
                    </Link>
                </>
            }
            body={
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>ელ.ფოსტა</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="email"
                                            autoComplete="email"
                                            placeholder="name@example.com"
                                            className="h-11"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>პაროლი</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Input
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="current-password"
                                                placeholder="••••••••"
                                                className="h-11 pr-11"
                                                {...field}
                                            />
                                            <button
                                                type="button"
                                                aria-label={showPassword ? 'პაროლის დამალვა' : 'პაროლის ჩვენება'}
                                                onClick={() => setShowPassword((v) => !v)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <CButton
                            type="submit"
                            loading={isPending}
                            disabled={busy}
                            className="block h-11 w-full"
                            text="შესვლა"
                        />

                        {/* divider */}
                        <div className="flex items-center gap-4 text-xs uppercase tracking-wider text-muted-foreground">
                            <span className="h-px flex-1 bg-border" />
                            ან
                            <span className="h-px flex-1 bg-border" />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <CButton
                                type="button"
                                variant="outline"
                                disabled={busy}
                                className="h-11 w-full"
                                text="Google"
                                icon={FcGoogle}
                                onClick={() => googleAuth()}
                            />
                            <CButton
                                type="button"
                                variant="outline"
                                disabled={busy}
                                className="h-11 w-full"
                                text="GitHub"
                                icon={FaGithub}
                            />
                        </div>
                    </form>
                </Form>
            }
        />
    );
};

export default SignIn;