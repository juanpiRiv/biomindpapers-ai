"use client";

import React from "react";
import clsx from "clsx";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export function Card({ children, className, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        "rounded-xl border border-gray-200 dark:border-gray-700/60 bg-white dark:bg-gray-800/50 shadow-sm backdrop-blur-sm transition-all duration-200",
        onClick && "cursor-pointer hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 hover:-translate-y-0.5",
        className
      )}
    >
      {children}
    </div>
  );
}
