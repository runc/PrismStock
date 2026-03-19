import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export * from "./components/ui/button";
export * from "./components/ui/card";
export * from "./components/ui/input";
export * from "./components/ui/select";
export * from "./components/ui/slider";
export * from "./components/ui/switch";
export * from "./components/ui/tabs";
export * from "./components/ui/badge";
export * from "./components/ui/skeleton";
export * from "./components/ui/scroll-area";
export * from "./components/ui/tooltip";
