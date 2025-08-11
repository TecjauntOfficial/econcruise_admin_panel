"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { toastWithSound } from "@/utils/toastWithSound"; // your toast util

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            toastWithSound.error("Please enter your email.");
            return;
        }

        try {
            setLoading(true);
            // 👉 call your API here
            // await axios.post("/api/forgot-password", { email });
            await new Promise((resolve) => setTimeout(resolve, 1000)); // demo
            toastWithSound.success("Password reset link sent to your email.");
            router.push("/auth/login");
        } catch (err: any) {
            toastWithSound.error(
                err?.response?.data?.message || "Failed to send reset link."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="relative overflow-hidden min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-100">
            {/* Animated background */}
            <div className="absolute inset-0 overflow-hidden">
                <motion.div
                    className="absolute w-[700px] h-[700px] rounded-full bg-gradient-to-r from-sky-200 via-blue-200 to-indigo-200 opacity-40 blur-3xl"
                    animate={{
                        x: [0, 80, -80, 0],
                        y: [0, 40, -40, 0],
                        rotate: [0, 30, -30, 0],
                    }}
                    transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
                />
                <motion.div
                    className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-gradient-to-r from-cyan-200 via-sky-300 to-blue-300 opacity-30 blur-3xl"
                    animate={{
                        x: [0, -60, 60, 0],
                        y: [0, -50, 50, 0],
                        rotate: [0, -25, 25, 0],
                    }}
                    transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
                />
            </div>

            {/* Card */}
            <Card className="w-full max-w-md relative z-10 bg-white/80 backdrop-blur-md border border-sky-100 shadow-xl rounded-2xl">
                <CardContent className="p-8">
                    <motion.h2
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-3xl font-extrabold text-center bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent"
                    >
                        Forgot Password
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="mt-2 text-center text-gray-600"
                    >
                        Enter your registered email address and we’ll send you a reset link.
                    </motion.p>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <Input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={loading}
                            className="text-gray-800"
                        />
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 text-lg font-semibold rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white hover:scale-105 hover:shadow-xl hover:shadow-blue-200 transition-all duration-300"
                        >
                            {loading ? "Sending..." : "Send Reset Link"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            type="button"
                            onClick={() => router.push("/auth/login")}
                            className="text-sm text-blue-600 hover:underline"
                        >
                            ← Back to Login
                        </button>
                    </div>
                </CardContent>
            </Card>
        </main>
    );
}
