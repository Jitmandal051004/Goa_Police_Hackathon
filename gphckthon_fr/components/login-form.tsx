"use client"
import { useState } from "react";
import { GalleryVerticalEnd } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useGoogleLogin, TokenResponse } from "@react-oauth/google";
import { useRouter } from "next/navigation";

export function LoginForm({
    className,
    ...props
    }: React.ComponentProps<"div">) {

    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const login = useGoogleLogin({
        flow: "implicit", // explicitly request token-based flow
        scope: "openid email profile",
        onSuccess: async (tokenResponse: TokenResponse) => {
            try {
                setLoading(true);
                console.log("Google login success:", tokenResponse);
                // Example: fetch basic profile to verify token works
                const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                if (!res.ok) throw new Error(`Profile fetch failed: ${res.status}`);
                const profile = await res.json();
                console.log("Google profile:", profile);
                
                const DID = localStorage.getItem("DID");
                console.log("DID from localStorage:", DID);

                const resBackend = await fetch("/api/external/login", {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json",
                        "header-key": tokenResponse.access_token,
                        "email": profile.email,
                        "DID": DID ? DID : "-1",
                    },
                    body: JSON.stringify({ email: profile.email, name: profile.name, googleId: profile.sub }),
                });
                if (!resBackend.ok) alert("Backend login failed");
                const data = await resBackend.json();
                console.log("Backend login response:", data);

                localStorage.setItem("Email", profile.email);
                localStorage.setItem("DID", data.DID);
                if (data.role == "on_duty_staff"){
                    console.log("Redirecting to /onduty/jobs");
                    router.push("/onduty/jobs");
                }
                else if (data.role == "sho"){
                    router.push("/shop/");
                }
                else if (data.role == "admin"){
                    router.push("/admin/");
                }
                else {
                    alert("You are not registered in the system.");
                    return;
                }

            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        },
        onError: (err) => {
            console.log("Google login failed", err);
        },
    });


    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <form>
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-2">
                        <a
                            href="#"
                            className="flex flex-col items-center gap-2 font-medium"
                        >
                            <div className="flex size-8 items-center justify-center rounded-md">
                                <GalleryVerticalEnd className="size-6" />
                            </div>
                            <span className="sr-only">Sentinel Team</span>
                        </a>
                        <h1 className="text-xl font-bold">Welcome to Sentinel Team</h1>
                        {/* <div className="text-center text-sm">
                            Don&apos;t have an account?{" "}
                        <a href="#" className="underline underline-offset-4">
                            Sign up
                        </a>
                        </div> */}
                    </div>
                    {/* <div className="flex flex-col gap-6">
                        <div className="grid gap-3">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="m@example.com"
                            required
                        />
                        </div>
                        <Button type="submit" className="w-full p-5 hover:cursor-pointer">
                        Login
                        </Button>
                    </div>
                    <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                        <span className="bg-background text-muted-foreground relative z-10 px-2">
                        Or
                        </span>
                    </div> */}
                    <div className="flex gap-4 justify-center">
                        <Button
                            variant="outline"
                            type="button"
                            className="w-full p-6 hover:cursor-pointer"
                            onClick={() => !loading && login()}
                            disabled={loading}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                <path
                                d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                                fill="currentColor"
                                />
                            </svg>
                            Continue with Google
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    )
}
