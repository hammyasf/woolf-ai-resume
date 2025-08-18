"use client";

import * as React from "react";
import { Toaster as Sonner, toast as baseToast } from "sonner";

export type ToasterProps = React.ComponentProps<typeof Sonner>;

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      richColors
      position="top-right"
      closeButton
      expand
      theme="system"
      {...props}
    />
  );
}

export const toast = baseToast;
