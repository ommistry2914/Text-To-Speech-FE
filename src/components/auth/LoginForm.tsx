import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { login, resetError, selectAuth } from "@/slice/auth.slice";
import { useAppDispatch, useAppSelector } from "@/slice/hook";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, ArrowRight, Mail, Lock } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const dispatch = useAppDispatch();
  const { loading, error, isAuthenticated } = useAppSelector(selectAuth);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: LoginFormData) => {
    dispatch(login(data));
  };

  useEffect(() => {
    return () => {
      dispatch(resetError());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      // navigation handled by AppRoute
    }
  }, [isAuthenticated]);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-7">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
          Welcome back
        </h2>
        <p className="text-zinc-300 text-sm sm:text-base">
          Sign in to your JanshoAI workspace
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-zinc-200 text-sm font-medium">
                  Email address
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      className="bg-zinc-900 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 h-11 text-sm pl-10 focus:border-violet-500 focus:ring-violet-500/20 transition-colors rounded-lg"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-red-400 text-xs" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between mb-1.5">
                  <FormLabel className="text-zinc-200 text-sm font-medium">
                    Password
                  </FormLabel>
                  <Link
                    to="/contactUs"
                    className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    Need help?
                  </Link>
                </div>
                <FormControl>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      className="bg-zinc-900 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 h-11 text-sm pl-10 pr-11 focus:border-violet-500 focus:ring-violet-500/20 transition-colors rounded-lg"
                      {...field}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 text-zinc-400 hover:text-zinc-200 hover:bg-transparent"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage className="text-red-400 text-xs" />
              </FormItem>
            )}
          />

          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3">
              <p className="text-red-300 text-sm text-center">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full h-11 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-lg transition-colors text-sm sm:text-base gap-2"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </form>
      </Form>

      {/* Sign up link */}
      <p className="mt-6 text-center text-sm text-zinc-400">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
        >
          Create one free
        </Link>
      </p>
    </div>
  );
}
