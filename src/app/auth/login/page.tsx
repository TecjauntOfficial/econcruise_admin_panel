"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toastWithSound } from "@/utils/toastWithSound";
import { useAuth } from "@/contexts/AuthContext";
import Cookies from "js-cookie";
import { motion } from "framer-motion";

export default function LoginPage() {
  const router = useRouter();
  const { login, loading } = useAuth();
  const user = Cookies.get("auth_user");
  const parsedUser = user ? JSON.parse(user) : {};

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await login(email, password);
      // const user = response?.user;

      if (!response) {
        toastWithSound.error("User data not found in response!");
        return;
      }

      toastWithSound.success("Login successful!");
      // if (user.role_id === 1) {
      //   router.push("/superAdmin/companies");
      // } else if (user.role_id === 2) {
      //   router.push("/companyAdmin");
      // } else {
      //   router.push("/");
      // }
      router.push("/siteAdmin/userManagment")
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong!";
      toastWithSound.error(errorMessage);
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden flex flex-col lg:flex-row bg-gradient-to-br from-sky-50 via-blue-50 to-white">
      {/* Animated flowing blue shapes */}
      <motion.div
        className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] rounded-full bg-gradient-to-r from-sky-300 via-blue-300 to-cyan-200 opacity-50 blur-3xl"
        animate={{ x: [0, 50, -50, 0], y: [0, 40, -40, 0] }}
        transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-150px] right-[-150px] w-[600px] h-[600px] rounded-full bg-gradient-to-r from-blue-200 via-sky-300 to-indigo-200 opacity-40 blur-3xl"
        animate={{ x: [0, -60, 60, 0], y: [0, -30, 30, 0] }}
        transition={{ repeat: Infinity, duration: 20, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/2 left-1/3 w-[300px] h-[300px] rounded-full bg-gradient-to-r from-cyan-200 via-sky-200 to-blue-300 opacity-30 blur-2xl"
        animate={{ x: [0, 30, -30, 0], y: [0, -20, 20, 0] }}
        transition={{ repeat: Infinity, duration: 25, ease: "easeInOut" }}
      />

      {/* Left content */}
      <div className="hidden lg:flex flex-col justify-center items-start px-16 w-1/2 z-10">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-5xl font-extrabold leading-tight mb-6 text-blue-800"
        >
          Welcome to{" "}
          <span className="bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
            Econcruise
          </span>{" "}
          Admin
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="text-lg max-w-md mb-8 text-blue-700/80"
        >
          Manage your loan system with clarity and confidence.
          View analytics, approve loans, and oversee repayments — all in one dashboard.
        </motion.p>
        <ul className="space-y-3 text-sm text-blue-600">
          <li>🌊 AI-powered dashboards</li>
          <li>🔒 Secure admin access</li>
          <li>⚡ Fast and responsive UI</li>
        </ul>
      </div>

      {/* Right login card */}
      <div className="flex flex-1 justify-center items-center relative z-10 p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full max-w-md"
        >
          <Card className="rounded-3xl bg-white/70 backdrop-blur-xl border border-blue-100 shadow-2xl">
            <CardContent className="p-8">
              <motion.h2
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-3xl font-bold text-center mb-6 bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 bg-clip-text text-transparent"
              >
                Admin Login
              </motion.h2>

              <form onSubmit={handleLogin} className="space-y-5">
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="text-gray-900 placeholder-gray-500"
                />
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="text-gray-900 placeholder-gray-500"
                />
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full text-lg font-semibold rounded-full bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 text-white hover:scale-105 transition-transform duration-300"
                >
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm text-blue-600">
                Forgot your password?{" "}
                <a
                  href="/auth/forgot-password"
                  className="underline text-blue-500 hover:text-blue-600"
                >
                  Reset it
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
