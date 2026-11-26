"use client";

import { useEffect } from "react";
import Link from "next/link";

import {
  fetchWishlist,
  removeFromWishlist,
} from "@/lib/features/wishlist/wishlistSlice";

import {
  useAppDispatch,
  useAppSelector,
} from "@/lib/hooks";