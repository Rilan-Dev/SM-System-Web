"use client";

import React from "react";
import { Rocket, Zap, BookOpen, Users } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

interface ComingSoonProps {
  title?: string;
  description?: string;
}

const features = [
  {
    icon: BookOpen,
    name: "Student Management",
    desc: "Manage student records easily.",
  },
  {
    icon: Users,
    name: "Teacher Management",
    desc: "Track teachers and staff efficiently.",
  },
  {
    icon: Zap,
    name: "Attendance Tracking",
    desc: "Monitor attendance in real-time.",
  },
//   {
//     icon: Rocket,
//     name: "Exams & Results",
//     desc: "Schedule exams and view results.",
//   },
];

const ComingSoon: React.FC<ComingSoonProps> = ({
  title = "Coming Soon!",
  description = "We are working hard to bring you this feature. Stay tuned for updates!",
}) => {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-blue-100 to-indigo-200 overflow-hidden p-6 rounded-xl shadow-lg">
      {/* Floating background shapes */}
      <motion.div
        className="absolute top-10 left-10 w-48 h-48 bg-indigo-300 rounded-full opacity-30"
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-20 right-20 w-64 h-64 bg-blue-300 rounded-full opacity-25"
        animate={{ x: [0, -20, 0] }}
        transition={{ duration: 8, repeat: Infinity }}
      />

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="z-10 text-center"
      >
        <h1 className="text-5xl font-extrabold text-indigo-900 mb-4">
          {title}
        </h1>
        <p className="text-lg text-indigo-700 max-w-2xl mx-auto mb-8">
          {description}
        </p>
      </motion.div>

      {/* Features grid */}
<motion.div
  initial="hidden"
  animate="visible"
  variants={{
    hidden: {},
    visible: { transition: { staggerChildren: 0.2 } },
  }}
  className="flex flex-wrap justify-center gap-6 z-10"
>
  {features.map((feature, idx) => {
    const Icon = feature.icon;
    return (
      <motion.div
        key={idx}
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { opacity: 1, y: 0 },
        }}
        className="bg-white rounded-2xl p-6 shadow-lg hover:scale-105 transform transition-all duration-300 w-72"
      >
        <Icon className="w-10 h-10 text-indigo-500 mb-4" />
        <h3 className="font-bold text-lg mb-2 text-center">{feature.name}</h3>
        <p className="text-gray-600 text-sm text-center">{feature.desc}</p>
      </motion.div>
    );
  })}
</motion.div>


      {/* Call-to-action */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="mt-10 z-10"
      >
        <Link href="/dashboard">
          <button className="px-6 py-3 rounded-full bg-indigo-600 text-white font-semibold shadow-lg hover:bg-indigo-700 transition-all duration-300">
            Back to Dashboard
          </button>
        </Link>
      </motion.div>
    </div>
  );
};

export default ComingSoon;
