"use client";

import { createContext } from "react";

/** A side panel's head bar slot: a child puts its buttons there with createPortal (null outside one). */
export const PanelSlot = createContext<HTMLElement | null>(null);
