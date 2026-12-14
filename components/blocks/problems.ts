"use client";
// Set by the admin view after a save attempt, so empty required texts and
// missing languages get highlighted only once they matter.
import { createContext } from "react";

export const ShowProblemsContext = createContext(false);
