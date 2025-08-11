"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function HomePage() {
  const router = useRouter();

  return (
    <main className="relative overflow-hidden min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-100 text-gray-800">
      {/* Animated background accents */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute w-[800px] h-[800px] rounded-full bg-gradient-to-r from-sky-200 via-blue-200 to-indigo-200 opacity-40 blur-3xl"
          animate={{
            x: [0, 100, -100, 0],
            y: [0, 50, -50, 0],
            rotate: [0, 45, -45, 0],
          }}
          transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-r from-cyan-200 via-sky-300 to-blue-300 opacity-30 blur-3xl"
          animate={{
            x: [0, -80, 80, 0],
            y: [0, -60, 60, 0],
            rotate: [0, -30, 30, 0],
          }}
          transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
        />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 max-w-4xl px-6 text-center">
        <motion.h1
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-5xl md:text-7xl font-extrabold leading-tight text-transparent bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 bg-clip-text"
        >
          Welcome to Econcruise
          <span className="block">Admin Panel</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="mt-6 text-lg md:text-2xl text-gray-600"
        >
          Your all‑in‑one{" "}
          <span className="font-semibold text-blue-500">
            Loan Management System
          </span>
          . Manage investments, track repayments, and streamline your workflow
          effortlessly.
        </motion.p>

        {/* Feature Highlights */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-10 grid md:grid-cols-3 gap-6 text-center"
        >
          <div className="p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 border border-sky-100">
            <h3 className="text-xl font-bold mb-2 text-sky-600">🔒 Secure</h3>
            <p className="text-sm text-gray-700">
              Enterprise‑grade security for your data.
            </p>
          </div>
          <div className="p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 border border-blue-100">
            <h3 className="text-xl font-bold mb-2 text-blue-600">⚡ Fast</h3>
            <p className="text-sm text-gray-700">
              Lightning‑fast processing and real‑time tracking.
            </p>
          </div>
          <div className="p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 border border-cyan-100">
            <h3 className="text-xl font-bold mb-2 text-cyan-600">📊 Intuitive</h3>
            <p className="text-sm text-gray-700">
              Simple dashboards with powerful analytics.
            </p>
          </div>
        </motion.div>

        {/* Call to action */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="mt-12"
        >
          <Button
            size="lg"
            className="px-10 py-6 text-lg font-semibold rounded-full shadow-lg bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white hover:scale-105 hover:shadow-xl hover:shadow-blue-200 transition-all duration-300 cursor-pointer"
            onClick={() => router.push("/auth/login")}
          >
            🚀 Go to Login
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="mt-16 mb-6 relative z-10 text-sm text-gray-500">
        © {new Date().getFullYear()} Econcruise — Built for efficiency and
        growth.
      </footer>
    </main>
  );
}
