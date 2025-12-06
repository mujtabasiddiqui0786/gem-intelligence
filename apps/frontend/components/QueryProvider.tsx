"use client";

import { ReactNode, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient as sharedClient } from "../lib/query-client";

export const QueryProvider = ({ children }: { children: ReactNode }) => {
  const [client] = useState(() => sharedClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

