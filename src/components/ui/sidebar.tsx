"use client";

import { cn } from "@/lib/utils";
import Link, { LinkProps } from "next/link";
import React, { useState, createContext, useContext } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

export interface SidebarLinkItem {
  label: string;
  href: string;
  icon: React.JSX.Element | React.ReactNode;
  active?: boolean;
}

interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(
  undefined
);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  const [openState, setOpenState] = useState(false);

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({
  children,
  open,
  setOpen,
  animate,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

export const SidebarBody = (props: React.ComponentProps<typeof motion.div>) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...(props as React.ComponentProps<"div">)} />
    </>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div>) => {
  const { open, setOpen, animate } = useSidebar();
  return (
    <motion.div
      className={cn(
        "h-full px-3 py-5 hidden lg:flex lg:flex-col bg-light-nav dark:bg-dark-nav text-light-on-nav dark:text-dark-on-nav w-[240px] flex-shrink-0 fixed inset-y-0 left-0 z-30",
        className
      )}
      animate={{
        width: animate ? (open ? "240px" : "68px") : "240px",
      }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) => {
  const { open, setOpen } = useSidebar();
  return (
    <div
      className={cn(
        "px-lg pt-md flex flex-row lg:hidden items-center justify-between w-full"
      )}
      {...props}
    >
      <Link
        href="/"
        className="bg-light-surface rounded px-sm py-xs inline-flex items-center justify-center w-fit"
      >
        <img
          src="/images/istiqamah-logo.png"
          alt="Istiqamah"
          className="h-[36px] w-auto object-contain"
        />
      </Link>

      <button
        type="button"
        aria-label="Open navigation menu"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center justify-center w-[44px] h-[44px] rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
      >
        <Menu className="h-5 w-5" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{
              duration: 0.25,
              ease: "easeInOut",
            }}
            className={cn(
              "fixed h-full w-full inset-0 bg-light-nav dark:bg-dark-nav text-light-on-nav dark:text-dark-on-nav p-8 z-[100] flex flex-col justify-between",
              className
            )}
          >
            <button
              type="button"
              aria-label="Close navigation menu"
              className="absolute right-6 top-6 z-50 inline-flex items-center justify-center w-[44px] h-[44px] rounded-full text-light-on-nav hover:bg-light-nav-active transition-colors"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const SidebarLink = ({
  link,
  className,
  onClick,
  ...props
}: {
  link: SidebarLinkItem;
  className?: string;
  onClick?: () => void;
} & Omit<LinkProps, "href">) => {
  const { open, animate, setOpen } = useSidebar();
  return (
    <Link
      href={link.href}
      onClick={() => {
        setOpen(false);
        onClick?.();
      }}
      aria-current={link.active ? "page" : undefined}
      className={cn(
        "flex items-center justify-start gap-3 group/sidebar px-3 py-2.5 min-h-[44px] rounded transition-colors duration-state-change ease-state-change",
        link.active
          ? "bg-light-nav-active dark:bg-dark-nav-active text-light-on-nav opacity-100"
          : "text-light-on-nav opacity-80 hover:opacity-100 hover:bg-light-nav-active dark:hover:bg-dark-nav-active",
        className
      )}
      {...props}
    >
      <span className="shrink-0 flex items-center justify-center w-5 h-5">
        {link.icon}
      </span>
      <motion.span
        animate={{
          display: animate ? (open ? "inline-block" : "none") : "inline-block",
          opacity: animate ? (open ? 1 : 0) : 1,
        }}
        className="font-label text-label-lg whitespace-pre inline-block !p-0 !m-0 group-hover/sidebar:translate-x-0.5 transition duration-150"
      >
        {link.label}
      </motion.span>
    </Link>
  );
};
