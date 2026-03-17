"use client";

import React, { useState } from "react";
import clsx from "clsx";

/* ─── Tab (individual panel content) ─── */

interface TabProps {
  label: string;
  children: React.ReactNode;
}

export function Tab({ children }: TabProps) {
  return <div>{children}</div>;
}

/* ─── Tabs (container) ─── */

interface TabsProps {
  children: React.ReactElement<TabProps>[];
  defaultIndex?: number;
  className?: string;
}

export function Tabs({ children, defaultIndex = 0, className }: TabsProps) {
  const [activeIndex, setActiveIndex] = useState(defaultIndex);

  const tabs = React.Children.toArray(children) as React.ReactElement<TabProps>[];

  return (
    <div className={clsx("w-full", className)}>
      {/* Tab bar */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 gap-1">
        {tabs.map((tab, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setActiveIndex(index)}
            className={clsx(
              "relative px-4 py-2.5 text-sm font-medium transition-colors duration-200 focus:outline-none",
              activeIndex === index
                ? "text-blue-600 dark:text-blue-400"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            )}
          >
            {tab.props.label}
            {/* Active underline indicator */}
            <span
              className={clsx(
                "absolute bottom-0 left-0 right-0 h-0.5 rounded-full transition-all duration-300",
                activeIndex === index
                  ? "bg-blue-600 dark:bg-blue-400 scale-x-100"
                  : "bg-transparent scale-x-0"
              )}
            />
          </button>
        ))}
      </div>

      {/* Active panel */}
      <div className="pt-4">
        {tabs[activeIndex]}
      </div>
    </div>
  );
}
