// src/entry-server.tsx
import { renderToString } from "react-dom/server";

// src/App.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation as useLocation2 } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server.js";

// src/components/ui/sonner.tsx
import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";
import { jsx } from "react/jsx-runtime";
var Toaster = ({ ...props }) => {
  const { theme = "system" } = useTheme();
  return /* @__PURE__ */ jsx(
    Sonner,
    {
      theme,
      className: "toaster group",
      toastOptions: {
        classNames: {
          toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
        }
      },
      ...props
    }
  );
};

// src/hooks/use-toast.ts
import * as React from "react";
var TOAST_LIMIT = 1;
var TOAST_REMOVE_DELAY = 1e6;
var count = 0;
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}
var toastTimeouts = /* @__PURE__ */ new Map();
var addToRemoveQueue = (toastId) => {
  if (toastTimeouts.has(toastId)) {
    return;
  }
  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId);
    dispatch({
      type: "REMOVE_TOAST",
      toastId
    });
  }, TOAST_REMOVE_DELAY);
  toastTimeouts.set(toastId, timeout);
};
var reducer = (state, action) => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT)
      };
    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) => t.id === action.toast.id ? { ...t, ...action.toast } : t)
      };
    case "DISMISS_TOAST": {
      const { toastId } = action;
      if (toastId) {
        addToRemoveQueue(toastId);
      } else {
        state.toasts.forEach((toast3) => {
          addToRemoveQueue(toast3.id);
        });
      }
      return {
        ...state,
        toasts: state.toasts.map(
          (t) => t.id === toastId || toastId === void 0 ? {
            ...t,
            open: false
          } : t
        )
      };
    }
    case "REMOVE_TOAST":
      if (action.toastId === void 0) {
        return {
          ...state,
          toasts: []
        };
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId)
      };
  }
};
var listeners = [];
var memoryState = { toasts: [] };
function dispatch(action) {
  memoryState = reducer(memoryState, action);
  listeners.forEach((listener) => {
    listener(memoryState);
  });
}
function toast2({ ...props }) {
  const id = genId();
  const update = (props2) => dispatch({
    type: "UPDATE_TOAST",
    toast: { ...props2, id }
  });
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id });
  dispatch({
    type: "ADD_TOAST",
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss();
      }
    }
  });
  return {
    id,
    dismiss,
    update
  };
}
function useToast() {
  const [state, setState] = React.useState(memoryState);
  React.useEffect(() => {
    listeners.push(setState);
    return () => {
      const index = listeners.indexOf(setState);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }, [state]);
  return {
    ...state,
    toast: toast2,
    dismiss: (toastId) => dispatch({ type: "DISMISS_TOAST", toastId })
  };
}

// src/components/ui/toast.tsx
import * as React2 from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";

// src/lib/utils.ts
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// src/components/ui/toast.tsx
import { jsx as jsx2 } from "react/jsx-runtime";
var ToastProvider = ToastPrimitives.Provider;
var ToastViewport = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx2(
  ToastPrimitives.Viewport,
  {
    ref,
    className: cn(
      "fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]",
      className
    ),
    ...props
  }
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;
var toastVariants = cva(
  "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
  {
    variants: {
      variant: {
        default: "border bg-background text-foreground",
        destructive: "destructive group border-destructive bg-destructive text-destructive-foreground"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
var Toast = React2.forwardRef(({ className, variant, ...props }, ref) => {
  return /* @__PURE__ */ jsx2(ToastPrimitives.Root, { ref, className: cn(toastVariants({ variant }), className), ...props });
});
Toast.displayName = ToastPrimitives.Root.displayName;
var ToastAction = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx2(
  ToastPrimitives.Action,
  {
    ref,
    className: cn(
      "inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors group-[.destructive]:border-muted/40 hover:bg-secondary group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 group-[.destructive]:focus:ring-destructive disabled:pointer-events-none disabled:opacity-50",
      className
    ),
    ...props
  }
));
ToastAction.displayName = ToastPrimitives.Action.displayName;
var ToastClose = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx2(
  ToastPrimitives.Close,
  {
    ref,
    className: cn(
      "absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity group-hover:opacity-100 group-[.destructive]:text-red-300 hover:text-foreground group-[.destructive]:hover:text-red-50 focus:opacity-100 focus:outline-none focus:ring-2 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600",
      className
    ),
    "toast-close": "",
    ...props,
    children: /* @__PURE__ */ jsx2(X, { className: "h-4 w-4" })
  }
));
ToastClose.displayName = ToastPrimitives.Close.displayName;
var ToastTitle = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx2(ToastPrimitives.Title, { ref, className: cn("text-sm font-semibold", className), ...props }));
ToastTitle.displayName = ToastPrimitives.Title.displayName;
var ToastDescription = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx2(ToastPrimitives.Description, { ref, className: cn("text-sm opacity-90", className), ...props }));
ToastDescription.displayName = ToastPrimitives.Description.displayName;

// src/components/ui/toaster.tsx
import { jsx as jsx3, jsxs } from "react/jsx-runtime";
function Toaster2() {
  const { toasts } = useToast();
  return /* @__PURE__ */ jsxs(ToastProvider, { children: [
    toasts.map(function({ id, title, description, action, ...props }) {
      return /* @__PURE__ */ jsxs(Toast, { ...props, children: [
        /* @__PURE__ */ jsxs("div", { className: "grid gap-1", children: [
          title && /* @__PURE__ */ jsx3(ToastTitle, { children: title }),
          description && /* @__PURE__ */ jsx3(ToastDescription, { children: description })
        ] }),
        action,
        /* @__PURE__ */ jsx3(ToastClose, {})
      ] }, id);
    }),
    /* @__PURE__ */ jsx3(ToastViewport, {})
  ] });
}

// src/components/ui/tooltip.tsx
import * as React3 from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { jsx as jsx4 } from "react/jsx-runtime";
var TooltipProvider = TooltipPrimitive.Provider;
var TooltipContent = React3.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ jsx4(
  TooltipPrimitive.Content,
  {
    ref,
    sideOffset,
    className: cn(
      "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className
    ),
    ...props
  }
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

// src/pages/Index.tsx
import { useEffect as useEffect4, useMemo as useMemo2, useState as useState5 } from "react";
import { X as X3 } from "lucide-react";

// src/components/GSTCalculator.tsx
import { useEffect as useEffect3, useMemo, useRef, useState as useState4 } from "react";

// src/hooks/useSessionStats.ts
import { useCallback, useEffect as useEffect2, useState as useState2 } from "react";

// src/lib/session-stats.ts
var KEY = "gst-session-stats-v1";
var empty = () => ({
  visits: 0,
  calcCount: 0,
  totalCalcs: 0,
  lastVisitISO: "",
  firstVisitISO: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
  seen: {},
  dismissedUntil: {}
});
function loadStats() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    return { ...empty(), ...JSON.parse(raw) };
  } catch {
    return empty();
  }
}
function saveStats(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
  }
}
function bumpVisit() {
  const s = loadStats();
  s.visits += 1;
  s.calcCount = 0;
  s.lastVisitISO = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  saveStats(s);
  return s;
}
function markSeen(id) {
  const s = loadStats();
  s.seen[id] = true;
  saveStats(s);
}
function dismissFor(id, days) {
  const s = loadStats();
  s.dismissedUntil[id] = Date.now() + days * 864e5;
  saveStats(s);
}
function isDismissed(s, id) {
  const t = s.dismissedUntil[id];
  return typeof t === "number" && t > Date.now();
}

// src/hooks/useSessionStats.ts
var bumpedThisLoad = false;
var listeners2 = /* @__PURE__ */ new Set();
var broadcast = (s) => listeners2.forEach((l) => l(s));
function useSessionStats() {
  const [stats, setStats] = useState2(() => loadStats());
  useEffect2(() => {
    const onChange = (s) => setStats(s);
    listeners2.add(onChange);
    if (!bumpedThisLoad) {
      bumpedThisLoad = true;
      const next = bumpVisit();
      setStats(next);
      broadcast(next);
    } else {
      setStats(loadStats());
    }
    const onStorage = (e) => {
      if (e.key === "gst-session-stats-v1") setStats(loadStats());
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners2.delete(onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  const recordCalculation = useCallback(() => {
    const prev = loadStats();
    const next = { ...prev, calcCount: prev.calcCount + 1, totalCalcs: prev.totalCalcs + 1 };
    saveStats(next);
    broadcast(next);
  }, []);
  const dismiss = useCallback((id, days = 7) => {
    dismissFor(id, days);
    broadcast(loadStats());
  }, []);
  const see = useCallback((id) => {
    markSeen(id);
    broadcast(loadStats());
  }, []);
  return { stats, recordCalculation, dismiss, see };
}

// src/lib/tips-engine.ts
var TIPS = [
  // ── COMPLIANCE / TOP BANNER (date-aware) ────────────────────────────────
  {
    id: "gstr3b-due",
    slot: "topBanner",
    priority: 100,
    tone: "warning",
    icon: "\u{1F4C5}",
    dismissDays: 30,
    body: "<strong>Reminder:</strong> GSTR-3B for last month is due by the <strong>20th</strong>. Late filing attracts \u20B950/day (\u20B920/day for nil returns).",
    when: (c) => c.day >= 15 && c.day <= 20
  },
  {
    id: "gstr3b-late",
    slot: "topBanner",
    priority: 95,
    tone: "danger",
    icon: "\u{1F4B8}",
    dismissDays: 3,
    body: "<strong>Already late?</strong> GSTR-3B fee is \u20B950/day (\u20B920/day nil), capped at \u20B910,000. Interest on unpaid tax is 18% p.a. \u2014 file now.",
    when: (c) => c.day >= 21 && c.day <= 31
  },
  {
    id: "itc-deadline",
    slot: "topBanner",
    priority: 90,
    tone: "warning",
    icon: "\u23F0",
    dismissDays: 7,
    body: "<strong>ITC deadline:</strong> Input Tax Credit for the previous FY must be claimed by Nov 30 (or September return, whichever is earlier).",
    when: (c) => c.month >= 8 && c.month <= 10
    // Sep–Nov
  },
  // ── BELOW-RESULT TIPS ───────────────────────────────────────────────────
  {
    id: "register-threshold",
    slot: "belowResult",
    priority: 100,
    tone: "danger",
    icon: "\u{1F6A8}",
    dismissDays: 1,
    body: "<strong>Registration alert:</strong> Annual turnover above \u20B940L (goods) or \u20B920L (services) requires GST registration. Unregistered businesses cannot legally collect GST.",
    // single transaction > ₹3.3L roughly implies > ₹40L annualised
    when: (c) => c.amount > 33e4
  },
  {
    id: "eway-bill-inter",
    slot: "belowResult",
    priority: 85,
    tone: "warning",
    icon: "\u{1F6E3}\uFE0F",
    body: "<strong>E-way bill required:</strong> Inter-state movement of goods worth more than \u20B950,000 needs a valid e-way bill on the GST portal.",
    when: (c) => c.type === "inter" && c.amount > 5e4
  },
  {
    id: "rcm-high-service",
    slot: "belowResult",
    priority: 70,
    tone: "info",
    icon: "\u{1F4B0}",
    dismissDays: 1,
    body: "<strong>Reverse Charge (RCM):</strong> On certain services (legal fees, GTA freight, imported services), the recipient pays GST directly to the government. Check if RCM applies here.",
    when: (c) => c.slab === 18 && c.amount > 5e5
  },
  {
    id: "slab-28-itc",
    slot: "belowResult",
    priority: 60,
    tone: "info",
    icon: "\u{1F4A1}",
    body: "<strong>Did you know?</strong> Registered businesses can claim Input Tax Credit (ITC) on this 28% GST \u2014 offset it against GST you've paid on purchases.",
    when: (c) => c.slab === 28
  },
  {
    id: "slab-0-zero-rated",
    slot: "belowResult",
    priority: 55,
    tone: "warning",
    icon: "\u26A0\uFE0F",
    body: '<strong>Heads up:</strong> 0% (nil rate) is different from "exempt" supplies and "zero-rated" exports. All three mean no GST, but only zero-rated exports let you claim ITC refunds.',
    when: (c) => c.slab === 0
  },
  {
    id: "slab-12-realestate",
    slot: "belowResult",
    priority: 50,
    tone: "info",
    icon: "\u{1F3E0}",
    body: "<strong>Real estate tip:</strong> 12% GST applies to under-construction property. Ready-to-move homes with an Occupancy Certificate are fully exempt.",
    when: (c) => c.slab === 12
  },
  {
    id: "small-amount-explore",
    slot: "belowResult",
    priority: 20,
    tone: "muted",
    icon: "\u{1F9EE}",
    body: "Just exploring? If you're not a GST-registered business, you don't need to add GST \u2014 only registered businesses must charge GST on sales.",
    when: (c) => c.amount > 0 && c.amount < 500 && c.stats.calcCount <= 2
  },
  // ── INLINE TOGGLE TIPS ──────────────────────────────────────────────────
  {
    id: "exports-zero-rated",
    slot: "inlineToggle",
    priority: 60,
    tone: "success",
    icon: "\u2708\uFE0F",
    body: "<strong>Exporters:</strong> Exports are zero-rated. You pay 0% AND can claim a full refund of ITC on inputs. File LUT to export without paying IGST.",
    when: (c) => c.type === "inter"
  },
  {
    id: "healthcare-exempt",
    slot: "inlineToggle",
    priority: 40,
    tone: "muted",
    icon: "\u{1F3E5}",
    body: "Healthcare by hospitals/doctors and education by recognised institutions are fully exempt from GST.",
    when: (c) => c.slab === 5 && c.amount > 0 && c.amount < 5e3
  },
  {
    id: "packaged-food-5",
    slot: "inlineToggle",
    priority: 35,
    tone: "info",
    icon: "\u{1F966}",
    body: "5% applies to <strong>packaged / branded</strong> food. Unpackaged staples (rice, wheat, vegetables, milk) are at 0%.",
    when: (c) => c.slab === 5 && c.amount >= 5e3
  },
  // ── BREAKDOWN-ROW (spec: amount-based, inserted into breakdown table) ───
  {
    id: "eway-row",
    slot: "breakdownRow",
    priority: 50,
    tone: "warning",
    icon: "\u{1F4E6}",
    body: "<strong>E-way bill required</strong> \u2014 generate at ewaybillgst.gov.in before dispatch.",
    when: (c) => c.type === "inter" && c.amount > 5e4
  },
  // ── SIDEBAR (returning users / seasonal) ────────────────────────────────
  {
    id: "annual-return",
    slot: "sidebar",
    priority: 80,
    tone: "info",
    icon: "\u{1F504}",
    dismissDays: 14,
    body: "<strong>Annual return GSTR-9</strong> is due Dec 31 for the previous FY. Mandatory for businesses with turnover above \u20B92 Cr.",
    when: (c) => c.month >= 9 && c.month <= 11
    // Oct–Dec
  },
  {
    id: "composition-power",
    slot: "sidebar",
    priority: 70,
    tone: "info",
    icon: "\u{1F4CB}",
    body: "<strong>Composition Scheme:</strong> Businesses up to \u20B91.5 Cr (\u20B975L for services) can pay GST at 1\u20136% flat with quarterly filing. Simpler \u2014 but no ITC.",
    when: (c) => c.stats.visits >= 3
  },
  {
    id: "gstr1-vs-3b-newbie",
    slot: "sidebar",
    priority: 60,
    tone: "info",
    icon: "\u{1F4CA}",
    body: "<strong>Two key returns:</strong> GSTR-1 (sales, due 11th) reports invoices. GSTR-3B (due 20th) is the summary where you pay tax. Both are mandatory.",
    when: (c) => c.stats.visits <= 1
  }
];
function pickTip(slot, ctx) {
  let best = null;
  for (const t of TIPS) {
    if (t.slot !== slot) continue;
    if (isDismissed(ctx.stats, t.id)) continue;
    if (t.oncePerUser && ctx.stats.seen[t.id]) continue;
    if (!t.when(ctx)) continue;
    if (!best || t.priority > best.priority) best = t;
  }
  return best;
}
function buildContext(args) {
  const now = /* @__PURE__ */ new Date();
  return {
    slab: args.slab,
    amount: args.amount,
    type: args.type,
    stats: args.stats,
    day: now.getDate(),
    month: now.getMonth()
  };
}

// src/components/ContextualTip.tsx
import { X as X2 } from "lucide-react";
import { jsx as jsx5, jsxs as jsxs2 } from "react/jsx-runtime";
var TONE = {
  info: "bg-br-igst border-l-4 border-primary text-foreground",
  warning: "bg-warning-light border-l-4 border-warning-border text-warning-text",
  danger: "bg-destructive/10 border-l-4 border-destructive text-foreground",
  success: "bg-br-sgst border-l-4 border-success text-foreground",
  muted: "bg-muted border-l-4 border-border text-muted-foreground"
};
function ContextualTip({ tip, onDismiss, compact, className }) {
  return /* @__PURE__ */ jsxs2(
    "div",
    {
      role: "status",
      className: cn(
        "rounded-lg flex items-start gap-2.5 animate-fade-in",
        compact ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-[13px] leading-relaxed",
        TONE[tip.tone],
        className
      ),
      children: [
        /* @__PURE__ */ jsx5("span", { className: "text-base leading-none mt-0.5", "aria-hidden": true, children: tip.icon }),
        /* @__PURE__ */ jsx5("span", { className: "flex-1", dangerouslySetInnerHTML: { __html: tip.body } }),
        tip.dismissDays && onDismiss && /* @__PURE__ */ jsx5(
          "button",
          {
            onClick: () => onDismiss(tip),
            className: "opacity-60 hover:opacity-100 transition-opacity -mr-1 mt-0.5",
            "aria-label": "Dismiss tip",
            children: /* @__PURE__ */ jsx5(X2, { className: "h-3.5 w-3.5" })
          }
        )
      ]
    }
  );
}

// src/components/ShareResult.tsx
import { useState as useState3 } from "react";
import { Check, Copy, Mail, Share2 } from "lucide-react";
import { jsx as jsx6, jsxs as jsxs3 } from "react/jsx-runtime";
var SITE = "gstcalculator.me";
var fmt = (n) => "\u20B9" + Math.round(n).toLocaleString("en-IN");
function buildMessage({ base, gstAmt, total, slab, type }) {
  const taxLabel = type === "inter" ? `IGST ${slab}%` : `GST ${slab}%`;
  return [
    `*GST Calculation*`,
    `Base: ${fmt(base)}`,
    `${taxLabel}: ${fmt(gstAmt)}`,
    `Total: ${fmt(total)}`,
    ``,
    `Calculated at ${SITE}`
  ].join("\n");
}
function ShareResult(props) {
  const [copied, setCopied] = useState3(false);
  const msg = buildMessage(props);
  const isLarge = props.base > 1e5;
  const wa = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  const mailto = `mailto:?subject=${encodeURIComponent(
    "GST Calculation"
  )}&body=${encodeURIComponent(msg)}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(msg);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
    }
  };
  return /* @__PURE__ */ jsxs3("div", { className: "rounded-xl border border-border bg-card p-3.5 space-y-2.5", children: [
    /* @__PURE__ */ jsxs3("div", { className: "flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsx6("div", { className: "text-[0.7rem] font-bold text-muted-foreground uppercase tracking-wider", children: "\u{1F4F2} Share this calculation" }),
      /* @__PURE__ */ jsxs3(
        "button",
        {
          onClick: copy,
          className: cn(
            "text-[11px] inline-flex items-center gap-1 px-2 py-1 rounded-md border transition-colors",
            copied ? "border-success text-success bg-success/10" : "border-border text-muted-foreground hover:text-foreground hover:border-primary"
          ),
          children: [
            copied ? /* @__PURE__ */ jsx6(Check, { className: "h-3 w-3" }) : /* @__PURE__ */ jsx6(Copy, { className: "h-3 w-3" }),
            copied ? "Copied" : "Copy"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsx6("pre", { className: "bg-muted rounded-md p-2.5 text-[11.5px] leading-relaxed text-foreground whitespace-pre-wrap font-sans", children: msg }),
    /* @__PURE__ */ jsxs3("div", { className: "flex flex-wrap gap-2", children: [
      /* @__PURE__ */ jsxs3(
        "a",
        {
          href: wa,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-success text-success-foreground text-xs font-semibold hover:opacity-90 transition-opacity",
          children: [
            /* @__PURE__ */ jsx6(Share2, { className: "h-3.5 w-3.5" }),
            "Share on WhatsApp"
          ]
        }
      ),
      isLarge && /* @__PURE__ */ jsxs3(
        "a",
        {
          href: mailto,
          className: "inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors",
          children: [
            /* @__PURE__ */ jsx6(Mail, { className: "h-3.5 w-3.5" }),
            "Email to my CA"
          ]
        }
      )
    ] })
  ] });
}

// src/components/GSTCalculator.tsx
import { Fragment, jsx as jsx7, jsxs as jsxs4 } from "react/jsx-runtime";
var SLABS = [0, 5, 18, 40];
var STORAGE_KEY = "gst-calc-state-v1";
var TOOLTIP_18_KEY = "gst-tip-18-seen";
var DEFAULT_STATE = {
  amount: "10000",
  slab: 18,
  mode: "excl",
  type: "intra"
};
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      amount: typeof parsed.amount === "string" ? parsed.amount : DEFAULT_STATE.amount,
      slab: SLABS.includes(parsed.slab) ? parsed.slab : DEFAULT_STATE.slab,
      mode: parsed.mode === "incl" ? "incl" : "excl",
      type: parsed.type === "inter" ? "inter" : "intra"
    };
  } catch {
    return DEFAULT_STATE;
  }
}
var fmt2 = (n) => "\u20B9" + Math.round(n).toLocaleString("en-IN");
function GSTCalculator() {
  const [state, setState] = useState4(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState4(false);
  const { stats, recordCalculation, dismiss } = useSessionStats();
  const [show18Tooltip, setShow18Tooltip] = useState4(false);
  const lastSlabRef = useRef(null);
  const [tipsReady, setTipsReady] = useState4(false);
  const tipDelayRef = useRef(null);
  useEffect3(() => {
    setState(loadState());
    setHydrated(true);
  }, []);
  useEffect3(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);
  useEffect3(() => {
    if (!hydrated) return;
    if (!parseFloat(state.amount)) return;
    recordCalculation();
    setTipsReady(false);
    if (tipDelayRef.current) window.clearTimeout(tipDelayRef.current);
    tipDelayRef.current = window.setTimeout(() => setTipsReady(true), 600);
    return () => {
      if (tipDelayRef.current) window.clearTimeout(tipDelayRef.current);
    };
  }, [state.amount, state.slab, state.mode, state.type, hydrated]);
  const { base, gstAmt, total } = useMemo(() => {
    const raw = parseFloat(state.amount) || 0;
    const rate = state.slab / 100;
    let base2, gstAmt2;
    if (state.mode === "excl") {
      base2 = raw;
      gstAmt2 = base2 * rate;
    } else {
      gstAmt2 = raw * rate / (1 + rate);
      base2 = raw - gstAmt2;
    }
    return { base: base2, gstAmt: gstAmt2, total: base2 + gstAmt2 };
  }, [state]);
  const half = state.slab / 2;
  const ctx = useMemo(
    () => buildContext({ slab: state.slab, amount: base, type: state.type, stats }),
    [state.slab, state.type, base, stats]
  );
  const belowResultTip = tipsReady ? pickTip("belowResult", ctx) : null;
  const inlineToggleTip = pickTip("inlineToggle", ctx);
  const breakdownRowTip = pickTip("breakdownRow", ctx);
  const handleSlab = (s) => {
    setState((st) => ({ ...st, slab: s }));
    if (s === 18 && lastSlabRef.current !== 18) {
      try {
        if (!localStorage.getItem(TOOLTIP_18_KEY)) {
          setShow18Tooltip(true);
          localStorage.setItem(TOOLTIP_18_KEY, "1");
          window.setTimeout(() => setShow18Tooltip(false), 6e3);
        }
      } catch {
      }
    }
    lastSlabRef.current = s;
  };
  return /* @__PURE__ */ jsxs4("div", { className: "bg-card rounded-2xl border border-border overflow-hidden shadow-sm", children: [
    /* @__PURE__ */ jsx7("div", { className: "px-5 py-4 bg-primary text-primary-foreground text-sm font-semibold", children: "Enter Amount & GST Details" }),
    /* @__PURE__ */ jsxs4("div", { className: "p-5 space-y-5", children: [
      /* @__PURE__ */ jsxs4("div", { children: [
        /* @__PURE__ */ jsx7("label", { className: "text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2", children: "Amount (\u20B9)" }),
        /* @__PURE__ */ jsxs4("div", { className: "relative", children: [
          /* @__PURE__ */ jsx7("span", { className: "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold", children: "\u20B9" }),
          /* @__PURE__ */ jsx7(
            "input",
            {
              type: "number",
              inputMode: "decimal",
              min: "0",
              value: state.amount,
              onChange: (e) => setState((s) => ({ ...s, amount: e.target.value })),
              className: "w-full pl-8 pr-3 py-3 border-[1.5px] border-border rounded-lg text-base font-medium outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 bg-card text-foreground"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs4("div", { children: [
        /* @__PURE__ */ jsx7("label", { className: "text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2", children: "Select GST Slab" }),
        /* @__PURE__ */ jsx7("div", { className: "grid grid-cols-4 gap-2", children: SLABS.map((s) => /* @__PURE__ */ jsxs4("div", { className: "relative", children: [
          /* @__PURE__ */ jsxs4(
            "button",
            {
              onClick: () => handleSlab(s),
              className: cn(
                "w-full py-2.5 rounded-lg border-[1.5px] text-sm font-semibold transition-all",
                state.slab === s ? "bg-primary border-primary text-primary-foreground shadow-md shadow-primary/30" : "bg-card border-border text-muted-foreground hover:border-primary hover:text-primary"
              ),
              children: [
                s,
                "%"
              ]
            }
          ),
          s === 18 && show18Tooltip && /* @__PURE__ */ jsxs4(
            "div",
            {
              role: "tooltip",
              onClick: () => setShow18Tooltip(false),
              className: "absolute z-20 left-1/2 -translate-x-1/2 bottom-full mb-2 w-[240px] sm:w-[280px] px-3 py-2 rounded-lg bg-primary-dark text-primary-foreground text-[11px] leading-relaxed shadow-lg animate-fade-in cursor-pointer",
              children: [
                "\u{1F4A1} 18% covers most IT services, telecom, financial services, AC restaurants & most electronics. The default for services.",
                /* @__PURE__ */ jsx7("span", { className: "absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-l-transparent border-r-transparent border-t-primary-dark" })
              ]
            }
          )
        ] }, s)) })
      ] }),
      /* @__PURE__ */ jsx7(
        SegmentedToggle,
        {
          label: "Calculation Mode",
          value: state.mode,
          onChange: (m) => setState((s) => ({ ...s, mode: m })),
          options: [
            { value: "excl", label: "Add GST (Exclusive)" },
            { value: "incl", label: "Remove GST (Inclusive)" }
          ]
        }
      ),
      /* @__PURE__ */ jsx7(
        SegmentedToggle,
        {
          label: "Transaction Type",
          value: state.type,
          onChange: (t) => setState((s) => ({ ...s, type: t })),
          options: [
            { value: "intra", label: "Intra-state (CGST+SGST)" },
            { value: "inter", label: "Inter-state (IGST)" }
          ]
        }
      ),
      inlineToggleTip && /* @__PURE__ */ jsx7(ContextualTip, { tip: inlineToggleTip, compact: true }),
      /* @__PURE__ */ jsxs4("div", { className: "rounded-xl bg-primary-light p-5 text-center", children: [
        /* @__PURE__ */ jsx7("div", { className: "text-[0.7rem] font-semibold text-primary-dark uppercase tracking-wider", children: "Total Amount Payable" }),
        /* @__PURE__ */ jsx7("div", { className: "text-4xl font-bold text-primary-dark mt-1 tabular-nums", children: fmt2(total) }),
        /* @__PURE__ */ jsxs4("div", { className: "text-xs text-primary-dark/80 mt-1", children: [
          "Includes ",
          state.slab,
          "% GST on ",
          fmt2(base)
        ] })
      ] }),
      /* @__PURE__ */ jsxs4("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsx7(BreakdownRow, { className: "bg-br-base", label: "Base Amount", value: fmt2(base) }),
        state.type === "intra" ? /* @__PURE__ */ jsxs4(Fragment, { children: [
          /* @__PURE__ */ jsx7(BreakdownRow, { className: "bg-br-cgst", label: "CGST", pct: `${half}%`, value: fmt2(gstAmt / 2) }),
          /* @__PURE__ */ jsx7(BreakdownRow, { className: "bg-br-sgst", label: "SGST", pct: `${half}%`, value: fmt2(gstAmt / 2) })
        ] }) : /* @__PURE__ */ jsx7(BreakdownRow, { className: "bg-br-igst", label: "IGST", pct: `${state.slab}%`, value: fmt2(gstAmt) }),
        breakdownRowTip && /* @__PURE__ */ jsxs4("div", { className: "flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-warning-light text-warning-text text-xs animate-fade-in", children: [
          /* @__PURE__ */ jsx7("span", { "aria-hidden": true, children: breakdownRowTip.icon }),
          /* @__PURE__ */ jsx7(
            "span",
            {
              className: "flex-1",
              dangerouslySetInnerHTML: { __html: breakdownRowTip.body }
            }
          )
        ] }),
        /* @__PURE__ */ jsxs4("div", { className: "flex justify-between items-center px-3.5 py-2.5 rounded-lg bg-primary-dark text-primary-foreground font-bold text-sm", children: [
          /* @__PURE__ */ jsx7("span", { children: "Total Payable" }),
          /* @__PURE__ */ jsx7("span", { className: "tabular-nums", children: fmt2(total) })
        ] })
      ] }),
      belowResultTip && /* @__PURE__ */ jsx7(ContextualTip, { tip: belowResultTip, onDismiss: (t) => dismiss(t.id, t.dismissDays) }),
      base > 0 && /* @__PURE__ */ jsx7(ShareResult, { base, gstAmt, total, slab: state.slab, type: state.type })
    ] })
  ] });
}
function BreakdownRow({
  label,
  pct,
  value,
  className
}) {
  return /* @__PURE__ */ jsxs4("div", { className: cn("flex justify-between items-center px-3.5 py-2.5 rounded-lg text-sm", className), children: [
    /* @__PURE__ */ jsxs4("span", { className: "font-medium text-foreground", children: [
      label,
      pct && /* @__PURE__ */ jsxs4("span", { className: "text-[0.7rem] opacity-70 ml-1", children: [
        "(",
        pct,
        ")"
      ] })
    ] }),
    /* @__PURE__ */ jsx7("span", { className: "font-bold text-foreground tabular-nums", children: value })
  ] });
}
function SegmentedToggle({
  label,
  value,
  onChange,
  options
}) {
  return /* @__PURE__ */ jsxs4("div", { children: [
    /* @__PURE__ */ jsx7("label", { className: "text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2", children: label }),
    /* @__PURE__ */ jsx7("div", { className: "flex bg-muted rounded-lg p-1 gap-1", children: options.map((o) => /* @__PURE__ */ jsx7(
      "button",
      {
        onClick: () => onChange(o.value),
        className: cn(
          "flex-1 py-2 rounded-md text-xs sm:text-sm font-semibold transition-all",
          value === o.value ? "bg-card text-primary shadow-sm" : "bg-transparent text-muted-foreground hover:text-foreground"
        ),
        children: o.label
      },
      o.value
    )) })
  ] });
}

// src/lib/gst-tips.ts
var QUICK_TIPS = [
  "CGST + SGST = IGST. Use IGST for inter-state B2B transactions and exports (zero-rated).",
  "Composition Scheme lets small businesses (up to \u20B91.5 Cr) file quarterly at flat lower rates.",
  "E-invoicing is mandatory for businesses with turnover above \u20B95 Cr from FY 2023-24.",
  "Input Tax Credit (ITC) lets you offset GST paid on purchases against GST collected on sales.",
  "GST returns (GSTR-1, GSTR-3B) must be filed monthly \u2014 late fees apply per day of delay.",
  "Reverse Charge: in some cases, the buyer pays GST directly to govt instead of the seller.",
  "HSN codes are mandatory on invoices \u2014 4 digits for turnover up to \u20B95 Cr, 6 digits above.",
  "Exports are zero-rated under GST \u2014 you can claim refund of input taxes paid.",
  "GST registration is mandatory above \u20B940L turnover for goods, \u20B920L for services.",
  "B2B invoices above \u20B950,000 require an e-way bill for movement of goods."
];
function getRandomTip() {
  return QUICK_TIPS[Math.floor(Math.random() * QUICK_TIPS.length)];
}

// src/lib/home-faq.ts
var HOME_FAQ = [
  {
    question: "Is this GST calculator free?",
    answer: "Yes \u2014 completely free with no login, no account, and no usage limits. It runs entirely in your browser; amounts you enter are never sent to a server."
  },
  {
    question: "How do I calculate 18% GST on an amount?",
    answer: "Multiply the amount by 0.18. On \u20B91,00,000 that is \u20B918,000 GST, making the total \u20B91,18,000 \u2014 shown instantly above with the CGST/SGST or IGST split."
  },
  {
    question: "How do I remove GST from a price (reverse GST)?",
    answer: "Switch the calculator to inclusive mode. It applies the formula Base = Total \xD7 100 \xF7 (100 + rate) \u2014 e.g. \u20B91,18,000 inclusive of 18% GST has a base of \u20B91,00,000 and \u20B918,000 tax."
  },
  {
    question: "Which GST rate should I use?",
    answer: "After GST 2.0 (September 22, 2025, per the 56th GST Council): essentials are 0\u20135%; most services and electronics fall under 18%; luxury and sin goods (tobacco, aerated drinks, high-end SUVs) are 40%. The 12% and 28% slabs are abolished. See the GST rate slabs guide.",
    html: 'After GST 2.0 (September 22, 2025, per the 56th GST Council): essentials are 0\u20135%; most services and electronics fall under 18%; luxury and sin goods (tobacco, aerated drinks, high-end SUVs) are 40%. The 12% and 28% slabs are abolished. See the <a href="/blog/gst-rate-slabs-india/" class="text-primary-dark underline">GST rate slabs guide</a>.'
  },
  {
    question: "When do CGST/SGST apply instead of IGST?",
    answer: "If the supplier and place of supply are in the same state, GST splits into equal CGST and SGST halves. If they are in different states, the full rate applies as IGST."
  }
];

// src/lib/seo.ts
var SITE_URL = "https://gstcalculator.me";
var upsertNamedMeta = (name, content) => {
  let meta = document.querySelector(`meta[name="${name}"]`);
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", name);
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", content);
};
var upsertPropertyMeta = (property, content) => {
  let meta = document.querySelector(`meta[property="${property}"]`);
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("property", property);
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", content);
};
var upsertCanonical = (href) => {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
};
var injectJsonLd = (schema) => {
  const script = document.createElement("script");
  script.setAttribute("type", "application/ld+json");
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
};
var setNoIndex = () => {
  upsertNamedMeta("robots", "noindex, follow");
};
var clearJsonLdScripts = () => {
  document.querySelectorAll('script[type="application/ld+json"]').forEach((el) => {
    if (el.parentNode) el.parentNode.removeChild(el);
  });
};
var setPageSeo = ({ title, description, path, keywords, type = "website" }) => {
  const normalizedPath = path === "/" ? "/" : `${path.replace(/\/$/, "")}/`;
  const url = `${SITE_URL}${normalizedPath}`;
  document.title = title;
  upsertNamedMeta("description", description);
  if (keywords) {
    upsertNamedMeta("keywords", keywords);
  }
  upsertCanonical(url);
  upsertPropertyMeta("og:title", title);
  upsertPropertyMeta("og:description", description);
  upsertPropertyMeta("og:url", url);
  upsertPropertyMeta("og:type", type);
  upsertNamedMeta("twitter:title", title);
  upsertNamedMeta("twitter:description", description);
};
var setWebApplicationSchema = ({ name, description }) => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    url: SITE_URL + "/",
    description,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    inLanguage: "en-IN",
    offers: {
      "@type": "Offer",
      price: "0",
      "priceCurrency": "INR"
    }
  };
  injectJsonLd(schema);
};
var setFAQPageSchema = (items) => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };
  injectJsonLd(schema);
};
var setBreadcrumbListSchema = (items) => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item) => ({
      "@type": "ListItem",
      position: item.position,
      name: item.name,
      item: item.item
    }))
  };
  injectJsonLd(schema);
};
var setArticleSchema = ({
  headline,
  description,
  datePublished,
  dateModified,
  author
}) => {
  const pathname = window.location.pathname;
  let normalizedPathname = pathname === "/" ? "/" : pathname.replace(/\/$/, "");
  if (normalizedPathname.startsWith("/blog")) {
    normalizedPathname = `${normalizedPathname}/`;
  }
  const url = `${SITE_URL}${normalizedPathname}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    url,
    datePublished,
    dateModified,
    inLanguage: "en-IN",
    author: {
      "@type": "Organization",
      name: author ?? "GST Calculator Team",
      url: SITE_URL
    },
    publisher: {
      "@type": "Organization",
      name: "GST Calculator",
      url: SITE_URL
    }
  };
  injectJsonLd(schema);
};

// src/components/SiteHeader.tsx
import { Link } from "react-router-dom";
import { jsx as jsx8, jsxs as jsxs5 } from "react/jsx-runtime";
var SiteHeader = ({ active = "home", showUpdatedLabel = false, hideWordmark = false }) => {
  const navLinkClass = (section) => section === active ? "text-primary-foreground" : "text-primary-mid hover:text-primary-foreground transition-colors";
  return /* @__PURE__ */ jsxs5("nav", { className: `bg-primary-dark px-6 sm:px-8 py-3.5 flex items-center relative z-20 ${hideWordmark ? "justify-end" : "justify-between"}`, children: [
    !hideWordmark && /* @__PURE__ */ jsxs5(Link, { to: "/", className: "text-primary-foreground font-bold tracking-tight hover:opacity-90", children: [
      "GST",
      /* @__PURE__ */ jsx8("span", { className: "text-primary-mid", children: " Calculator" })
    ] }),
    /* @__PURE__ */ jsxs5("div", { className: "flex items-center gap-5 text-xs", children: [
      /* @__PURE__ */ jsx8(Link, { to: "/blog/", className: navLinkClass("blog"), children: "Blog" }),
      /* @__PURE__ */ jsx8(Link, { to: "/privacy/", className: navLinkClass("privacy"), children: "Privacy" }),
      showUpdatedLabel && /* @__PURE__ */ jsx8("span", { className: "text-primary-mid hidden sm:inline", children: "Updated for 2025" })
    ] })
  ] });
};
var SiteHeader_default = SiteHeader;

// src/components/SiteFooter.tsx
import { Link as Link2 } from "react-router-dom";
import { jsx as jsx9, jsxs as jsxs6 } from "react/jsx-runtime";
var SiteFooter = () => /* @__PURE__ */ jsx9("footer", { className: "border-t border-border mt-4", children: /* @__PURE__ */ jsxs6("div", { className: "max-w-6xl mx-auto px-6 sm:px-8 py-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground", children: [
  /* @__PURE__ */ jsx9(Link2, { to: "/", className: "hover:text-foreground transition-colors", children: "Calculator" }),
  /* @__PURE__ */ jsx9(Link2, { to: "/blog/", className: "hover:text-foreground transition-colors", children: "Blog" }),
  /* @__PURE__ */ jsx9(Link2, { to: "/privacy/", className: "hover:text-foreground transition-colors", children: "Privacy Policy" })
] }) });
var SiteFooter_default = SiteFooter;

// src/pages/Index.tsx
import { jsx as jsx10, jsxs as jsxs7 } from "react/jsx-runtime";
var SLAB_REF = [
  { pct: "0%", title: "Nil Rate", desc: "Essential food grains, fresh milk, vegetables, fruits, eggs, salt, books, health & life insurance (GST 2.0)" },
  { pct: "5%", title: "Essential Rate", desc: "Packaged foods, medicines, bicycles, textiles \u2264\u20B92,500, footwear \u2264\u20B91,000, transport services, small restaurants" },
  { pct: "18%", title: "Standard Rate (Most common)", desc: "Electronics, AC restaurants, most services (IT, telecom, financial), vehicles \u2264350cc, small/mid cars, cement" },
  { pct: "40%", title: "Luxury / Sin Rate (GST 2.0)", desc: "Tobacco, pan masala, caffeinated aerated drinks, high-end SUVs >2500cc, yachts, private aircraft" }
];
var Index = () => {
  const [tip, setTip] = useState5("");
  const { stats, dismiss } = useSessionStats();
  useEffect4(() => {
    setTip(getRandomTip());
  }, []);
  useEffect4(() => {
    clearJsonLdScripts();
    setPageSeo({
      title: "GST Calculator India \u2014 Free Online CGST, SGST & IGST Calculator (No Login)",
      description: "Free online GST calculator for India. Instantly add or remove GST for all slabs (5%, 18%, 40% under GST 2.0) with CGST, SGST & IGST breakdown. No login, no ads in your way.",
      path: "/",
      keywords: "GST calculator India, CGST SGST calculator, IGST calculator, reverse GST calculator, GST inclusive exclusive calculator"
    });
    setWebApplicationSchema({
      name: "GST Calculator India",
      description: "Free GST calculator for India 2026-27. Instantly compute GST for all slabs (5%, 18%, 40% under GST 2.0) with CGST, SGST & IGST breakdown."
    });
    setFAQPageSchema(HOME_FAQ.map(({ question, answer }) => ({ question, answer })));
  }, []);
  const pageCtx = useMemo2(
    () => buildContext({ slab: 0, amount: 0, type: "intra", stats }),
    [stats]
  );
  const topTip = pickTip("topBanner", pageCtx);
  const sidebarTip = pickTip("sidebar", pageCtx);
  return /* @__PURE__ */ jsxs7("div", { className: "min-h-screen bg-background", children: [
    topTip && /* @__PURE__ */ jsxs7("div", { className: "bg-warning-light text-warning-text border-b border-warning-border/40 px-6 sm:px-8 py-2 flex items-center gap-2.5 text-xs animate-slide-down", children: [
      /* @__PURE__ */ jsx10("span", { "aria-hidden": true, children: topTip.icon }),
      /* @__PURE__ */ jsx10("span", { className: "flex-1", dangerouslySetInnerHTML: { __html: topTip.body } }),
      topTip.dismissDays && /* @__PURE__ */ jsx10(
        "button",
        {
          onClick: () => dismiss(topTip.id, topTip.dismissDays),
          className: "opacity-70 hover:opacity-100",
          "aria-label": "Dismiss",
          children: /* @__PURE__ */ jsx10(X3, { className: "h-3.5 w-3.5" })
        }
      )
    ] }),
    /* @__PURE__ */ jsx10(SiteHeader_default, { showUpdatedLabel: true, hideWordmark: true }),
    /* @__PURE__ */ jsxs7("header", { className: "bg-primary-dark px-6 sm:px-8 pb-8 text-primary-foreground", children: [
      /* @__PURE__ */ jsx10("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight", children: "GST Calculator India \u2014 Free Online CGST, SGST & IGST Calculator" }),
      /* @__PURE__ */ jsx10("p", { className: "text-primary-mid text-sm mt-1", children: "Instant GST computation for all slabs (5%, 18%, 40% under GST 2.0) \u2014 add or remove GST, no login needed" })
    ] }),
    /* @__PURE__ */ jsxs7("main", { className: "max-w-3xl mx-auto px-6 sm:px-8 py-6 flex flex-col gap-5", children: [
      /* @__PURE__ */ jsx10(GSTCalculator, {}),
      sidebarTip ? /* @__PURE__ */ jsx10(ContextualTip, { tip: sidebarTip, onDismiss: (t) => dismiss(t.id, t.dismissDays) }) : /* @__PURE__ */ jsxs7("div", { className: "bg-card border border-border rounded-xl p-4 text-sm text-muted-foreground leading-relaxed", children: [
        /* @__PURE__ */ jsx10("strong", { className: "text-foreground block mb-1", children: "\u{1F4A1} Quick Tip" }),
        tip
      ] })
    ] }),
    /* @__PURE__ */ jsxs7("section", { className: "max-w-3xl mx-auto px-6 sm:px-8 pb-10 flex flex-col gap-5", children: [
      /* @__PURE__ */ jsxs7("div", { className: "bg-card rounded-2xl border border-border overflow-hidden", children: [
        /* @__PURE__ */ jsx10("div", { className: "px-5 py-3.5 bg-warning text-warning-foreground text-sm font-semibold", children: "\u{1F4CB} GST Slab Reference Guide" }),
        /* @__PURE__ */ jsx10("div", { className: "px-4 py-2", children: SLAB_REF.map((s, i) => /* @__PURE__ */ jsxs7(
          "div",
          {
            className: `flex gap-3 py-2.5 ${i < SLAB_REF.length - 1 ? "border-b border-border" : ""}`,
            children: [
              /* @__PURE__ */ jsx10("div", { className: "min-w-[42px] text-base font-bold text-primary-dark", children: s.pct }),
              /* @__PURE__ */ jsxs7("div", { className: "text-xs text-muted-foreground leading-relaxed", children: [
                /* @__PURE__ */ jsx10("strong", { className: "text-foreground block text-[0.78rem] mb-0.5", children: s.title }),
                s.desc
              ] })
            ]
          },
          s.pct
        )) })
      ] }),
      /* @__PURE__ */ jsxs7("div", { className: "bg-card rounded-2xl border border-border overflow-hidden", children: [
        /* @__PURE__ */ jsx10("div", { className: "px-5 py-3.5 bg-primary-dark text-primary-foreground text-sm font-semibold", children: "\u26A0\uFE0F GST Registration Thresholds" }),
        /* @__PURE__ */ jsxs7("div", { className: "p-5", children: [
          /* @__PURE__ */ jsxs7("div", { className: "grid grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxs7("div", { className: "bg-primary-light rounded-lg p-3 text-center", children: [
              /* @__PURE__ */ jsx10("div", { className: "text-[0.65rem] font-semibold text-primary-dark uppercase mb-1", children: "Goods" }),
              /* @__PURE__ */ jsx10("div", { className: "text-2xl font-bold text-primary-dark", children: "\u20B940L" }),
              /* @__PURE__ */ jsx10("div", { className: "text-xs text-primary-dark/70", children: "Annual turnover" })
            ] }),
            /* @__PURE__ */ jsxs7("div", { className: "bg-accent rounded-lg p-3 text-center", children: [
              /* @__PURE__ */ jsx10("div", { className: "text-[0.65rem] font-semibold text-success uppercase mb-1", children: "Services" }),
              /* @__PURE__ */ jsx10("div", { className: "text-2xl font-bold text-success", children: "\u20B920L" }),
              /* @__PURE__ */ jsx10("div", { className: "text-xs text-success/80", children: "Annual turnover" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs7("div", { className: "mt-3 text-sm text-muted-foreground leading-relaxed space-y-2", children: [
            /* @__PURE__ */ jsxs7("p", { children: [
              /* @__PURE__ */ jsx10("strong", { className: "text-foreground", children: "Composition Scheme:" }),
              " Businesses up to \u20B91.5 Cr (goods) / \u20B975L (services) can opt for simplified quarterly filing at lower flat rates."
            ] }),
            /* @__PURE__ */ jsxs7("p", { children: [
              /* @__PURE__ */ jsx10("strong", { className: "text-foreground", children: "E-invoicing mandatory" }),
              " for turnover above \u20B95 Cr from FY 2023-24."
            ] })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs7("section", { className: "max-w-3xl mx-auto px-6 sm:px-8 pb-12 flex flex-col gap-8 text-sm text-muted-foreground leading-relaxed", children: [
      /* @__PURE__ */ jsxs7("div", { children: [
        /* @__PURE__ */ jsx10("h2", { className: "text-xl font-bold text-foreground mb-3", children: "What Is This GST Calculator?" }),
        /* @__PURE__ */ jsxs7("p", { className: "mb-3", children: [
          "This is a free online GST calculator for India that instantly computes Goods and Services Tax for any amount at any slab \u2014 0%, 5%, 18%, or 40% (GST 2.0 rates, effective September 22, 2025). It works both ways: ",
          /* @__PURE__ */ jsx10("strong", { className: "text-foreground", children: "add GST" }),
          " to a base price (GST-exclusive) or ",
          /* @__PURE__ */ jsx10("strong", { className: "text-foreground", children: "remove GST" }),
          " from a total (GST-inclusive, also called reverse GST calculation). Every result shows the CGST and SGST split for intra-state transactions or the single IGST amount for inter-state transactions \u2014 exactly as they must appear on a GST invoice."
        ] }),
        /* @__PURE__ */ jsx10("p", { children: "Unlike calculators from Zoho, ClearTax, or TaxAdda, this tool requires no login, no signup, and has no paid upsell. It is built for CAs, accountants, freelancers, and e-commerce sellers who need quick, accurate GST arithmetic dozens of times a day." })
      ] }),
      /* @__PURE__ */ jsxs7("div", { children: [
        /* @__PURE__ */ jsx10("h2", { className: "text-xl font-bold text-foreground mb-3", children: "How to Calculate GST \u2014 The Formulas" }),
        /* @__PURE__ */ jsxs7("p", { className: "mb-3", children: [
          /* @__PURE__ */ jsx10("strong", { className: "text-foreground", children: "Adding GST (exclusive):" }),
          " GST Amount = (Original Cost \xD7 GST Rate) \xF7 100. Example: 18% GST on \u20B91,000 = \u20B9180, so the total payable is \u20B91,180."
        ] }),
        /* @__PURE__ */ jsxs7("p", { className: "mb-3", children: [
          /* @__PURE__ */ jsx10("strong", { className: "text-foreground", children: "Removing GST (inclusive / reverse):" }),
          " GST Amount = Total Price \u2212 [Total Price \xD7 100 \xF7 (100 + GST Rate)]. Example: from a GST-inclusive price of \u20B91,180 at 18%, the GST portion is \u20B9180 and the base price is \u20B91,000."
        ] }),
        /* @__PURE__ */ jsxs7("p", { children: [
          "For intra-state sales the GST splits equally: 18% becomes 9% CGST + 9% SGST (\u20B990 + \u20B990 in the example above). For inter-state sales the full 18% applies as IGST (\u20B9180). Read the full guide on",
          " ",
          /* @__PURE__ */ jsx10("a", { href: "/blog/how-to-calculate-gst/", className: "text-primary-dark underline", children: "how to calculate GST in India" }),
          " ",
          "or the explainer on",
          " ",
          /* @__PURE__ */ jsx10("a", { href: "/blog/cgst-sgst-igst-difference/", className: "text-primary-dark underline", children: "CGST vs SGST vs IGST" }),
          ".",
          " ",
          "Filing a return late? The",
          " ",
          /* @__PURE__ */ jsx10("a", { href: "/gst-late-fee-calculator/", className: "text-primary-dark underline", children: "late fee calculator for GSTR-3B and GSTR-1" }),
          " works out the daily fee, and the",
          " ",
          /* @__PURE__ */ jsx10("a", { href: "/gst-interest-calculator/", className: "text-primary-dark underline", children: "GST interest calculator" }),
          " works out interest on tax paid late."
        ] })
      ] }),
      /* @__PURE__ */ jsxs7("div", { children: [
        /* @__PURE__ */ jsx10("h2", { className: "text-xl font-bold text-foreground mb-3", children: "GST Calculator \u2014 Frequently Asked Questions" }),
        /* @__PURE__ */ jsx10("div", { className: "flex flex-col gap-4", children: HOME_FAQ.map((f) => /* @__PURE__ */ jsxs7("div", { children: [
          /* @__PURE__ */ jsx10("h3", { className: "font-semibold text-foreground mb-1", children: f.question }),
          f.html ? /* @__PURE__ */ jsx10("p", { dangerouslySetInnerHTML: { __html: f.html } }) : /* @__PURE__ */ jsx10("p", { children: f.answer })
        ] }, f.question)) })
      ] }),
      /* @__PURE__ */ jsxs7("div", { children: [
        /* @__PURE__ */ jsx10("h2", { className: "text-xl font-bold text-foreground mb-3", children: "Popular GST Guides" }),
        /* @__PURE__ */ jsxs7("ul", { className: "list-disc pl-5 space-y-1.5", children: [
          /* @__PURE__ */ jsx10("li", { children: /* @__PURE__ */ jsx10("a", { href: "/blog/input-tax-credit-gst/", className: "text-primary-dark underline", children: "Input Tax Credit (ITC) in GST \u2014 meaning, formula and example" }) }),
          /* @__PURE__ */ jsx10("li", { children: /* @__PURE__ */ jsx10("a", { href: "/blog/how-to-file-gstr-1/", className: "text-primary-dark underline", children: "How to file GSTR-1 online, step by step" }) }),
          /* @__PURE__ */ jsx10("li", { children: /* @__PURE__ */ jsx10("a", { href: "/blog/new-gst-rate-slab-list-2025-26/", className: "text-primary-dark underline", children: "New GST rate slab list 2025\u201326 after GST 2.0" }) }),
          /* @__PURE__ */ jsx10("li", { children: /* @__PURE__ */ jsx10("a", { href: "/blog/gst-on-restaurants-food-india-2025/", className: "text-primary-dark underline", children: "GST on restaurants and food \u2014 dine-in, Zomato & Swiggy" }) }),
          /* @__PURE__ */ jsx10("li", { children: /* @__PURE__ */ jsx10("a", { href: "/blog/gst-composition-scheme/", className: "text-primary-dark underline", children: "GST Composition Scheme \u2014 who qualifies and how it works" }) }),
          /* @__PURE__ */ jsx10("li", { children: /* @__PURE__ */ jsx10("a", { href: "/blog/zoho-gst-calculator-alternative/", className: "text-primary-dark underline", children: "Zoho GST calculator vs GSTCalculator.me" }) })
        ] })
      ] }),
      /* @__PURE__ */ jsx10("div", { className: "text-xs text-muted-foreground/60 border-t border-border pt-4", children: /* @__PURE__ */ jsxs7("p", { children: [
        "Data source: ",
        /* @__PURE__ */ jsx10("a", { href: "https://www.cbic.gov.in", className: "underline", rel: "noopener noreferrer", target: "_blank", children: "Central Board of Indirect Taxes and Customs (CBIC)" }),
        ", 56th GST Council notification. GST 2.0 rates effective September 22, 2025. Registration thresholds: \u20B940 lakh (goods), \u20B920 lakh (services) per CBIC 2025-26. Last updated: July 2026."
      ] }) })
    ] }),
    /* @__PURE__ */ jsx10(SiteFooter_default, {})
  ] });
};
var Index_default = Index;

// src/pages/NotFound.tsx
import { useEffect as useEffect5 } from "react";
import { Link as Link3, useLocation } from "react-router-dom";
import { Calculator, BookOpen } from "lucide-react";

// src/components/ui/button.tsx
import * as React4 from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva as cva2 } from "class-variance-authority";
import { jsx as jsx11 } from "react/jsx-runtime";
var buttonVariants = cva2(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
var Button = React4.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return /* @__PURE__ */ jsx11(Comp, { className: cn(buttonVariants({ variant, size, className })), ref, ...props });
  }
);
Button.displayName = "Button";

// src/pages/NotFound.tsx
import { jsx as jsx12, jsxs as jsxs8 } from "react/jsx-runtime";
var NotFound = () => {
  const location = useLocation();
  useEffect5(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    clearJsonLdScripts();
    setPageSeo({
      title: "Page Not Found (404) | GST Calculator",
      description: "This page doesn't exist. Use the free GST calculator or browse the blog for GST guides, rates, and compliance tips.",
      path: location.pathname
    });
    setNoIndex();
  }, [location.pathname]);
  return /* @__PURE__ */ jsxs8("div", { className: "min-h-screen bg-background flex flex-col", children: [
    /* @__PURE__ */ jsx12(SiteHeader_default, {}),
    /* @__PURE__ */ jsx12("main", { className: "flex-1 flex items-center justify-center px-6 py-16 sm:py-24", children: /* @__PURE__ */ jsxs8("div", { className: "w-full max-w-sm text-center", children: [
      /* @__PURE__ */ jsxs8("div", { className: "flex items-center justify-center gap-2 text-[0.7rem] font-semibold tracking-widest text-muted-foreground uppercase mb-6", children: [
        /* @__PURE__ */ jsx12("span", { children: "Error 404" }),
        /* @__PURE__ */ jsx12("span", { className: "text-border", children: "\xB7" }),
        /* @__PURE__ */ jsx12("span", { children: "Page Not Found" })
      ] }),
      /* @__PURE__ */ jsxs8("div", { className: "bg-primary-dark text-primary-foreground rounded-2xl p-8 shadow-lg", children: [
        /* @__PURE__ */ jsx12("div", { className: "text-6xl sm:text-7xl font-bold text-destructive tracking-tight", children: "\u2212100%" }),
        /* @__PURE__ */ jsx12("p", { className: "mt-3 text-sm text-primary-mid leading-relaxed", children: "Pages that don't exist get 100% fewer visits than the rest of the site." }),
        /* @__PURE__ */ jsxs8("div", { className: "mt-6 pt-4 border-t border-primary-mid/20 flex items-center justify-between text-[0.7rem] text-primary-mid", children: [
          /* @__PURE__ */ jsx12("span", { children: "Confirmed 404" }),
          /* @__PURE__ */ jsx12("span", { children: "this URL vs. every real one" })
        ] })
      ] }),
      /* @__PURE__ */ jsx12("p", { className: "mt-8 text-sm text-muted-foreground leading-relaxed", children: "This page doesn't exist, or it's moved. Everything else on the site is exactly where you left it." }),
      /* @__PURE__ */ jsxs8("div", { className: "mt-6 flex flex-col sm:flex-row gap-3 justify-center", children: [
        /* @__PURE__ */ jsx12(Button, { asChild: true, size: "lg", children: /* @__PURE__ */ jsxs8(Link3, { to: "/", children: [
          /* @__PURE__ */ jsx12(Calculator, { className: "h-4 w-4" }),
          "Open the GST Calculator"
        ] }) }),
        /* @__PURE__ */ jsx12(Button, { asChild: true, variant: "outline", size: "lg", children: /* @__PURE__ */ jsxs8(Link3, { to: "/blog/", children: [
          /* @__PURE__ */ jsx12(BookOpen, { className: "h-4 w-4" }),
          "Browse the blog"
        ] }) })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx12(SiteFooter_default, {})
  ] });
};
var NotFound_default = NotFound;

// src/pages/Blog.tsx
import { useEffect as useEffect6 } from "react";
import { Link as Link4 } from "react-router-dom";
import { ArrowLeft, Calendar, Clock } from "lucide-react";

// src/lib/blog-posts.ts
var POSTS = [
  {
    slug: "how-to-calculate-gst",
    title: "How to Calculate GST in India \u2014 Formula, Examples and Shortcuts",
    description: "Learn how to calculate GST in India using simple formulas \u2014 GST-exclusive, GST-inclusive, and reverse GST \u2014 with worked examples for every tax slab.",
    category: "How-to",
    readTime: "6 min",
    date: "2026-04-20",
    updated: "2026-08-18",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "GST calculation looks complicated at first. However, it follows two simple formulas that never change. Furthermore, once you understand the difference between GST-exclusive and GST-inclusive amounts, every calculation becomes straightforward." },
      { type: "tldr", items: [
        "GST calculation uses just <strong>two formulas</strong>: adding GST to a base price, and reverse-calculating GST out of a total price.",
        "Adding GST: <strong>GST Amount = (Original Cost \xD7 GST Rate) \xF7 100</strong>, then add it to the base to get the invoice total.",
        "Removing GST: <strong>GST Amount = Total Price \u2212 [Total Price \xD7 100 \xF7 (100 + GST Rate)]</strong> \u2014 never simply subtract the percentage.",
        "For intra-state sales, GST splits equally into <strong>CGST + SGST</strong>; for inter-state sales, the full rate applies as <strong>IGST</strong>.",
        "Under GST 2.0 (effective September 22, 2025), India has four active slabs \u2014 <strong>0%, 5%, 18%, and 40%</strong> \u2014 and the calculation method is identical across all of them. The old 12% and 28% slabs have been abolished.",
        "A \u20B91,000 product at 18% GST results in a <strong>\u20B91,180</strong> total invoice value \u2014 the most common calculation businesses perform."
      ] },
      { type: "h2", text: "What Is GST and How Is It Calculated?" },
      { type: "p", text: "GST (Goods and Services Tax) is a single indirect tax levied on the supply of goods and services in India, replacing the earlier patchwork of VAT, excise, and service tax. It is calculated as a percentage of the taxable value of a transaction, and depending on whether the transaction is within a state or across states, it is collected as CGST+SGST or IGST." },
      { type: "p", text: "Whether you are a small business owner preparing an invoice, a freelancer charging a client, or a consumer checking a bill \u2014 understanding how to calculate GST accurately is essential. Moreover, even a small error in GST calculation can lead to compliance issues and penalties." },
      { type: "p", text: 'The tax itself is only part of the bill if a return goes in late. Our <a href="/gst-late-fee-calculator/">late fee and interest tool</a> works out that extra amount.' },
      { type: "stat", num: "\u20B91,180", label: "Total invoice value on a \u20B91,000 product at 18% GST \u2014 the most common calculation in India" },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 official rates and rules" },
      { type: "h2", text: "What Are the Two GST Calculation Formulas You Need to Know?" },
      { type: "p", text: "Every GST calculation in India falls into one of two categories. Specifically, you either need to <strong>add GST to a base price</strong> (GST-exclusive calculation) or <strong>remove GST from a total price</strong> (reverse GST calculation)." },
      { type: "h3", text: "Formula 1: Adding GST to a base amount (GST-exclusive)" },
      { type: "p", text: "Use this when you know the price <em>before</em> tax and want to find the final invoice amount. This is the most common scenario for businesses creating invoices." },
      { type: "formula", title: "GST-Exclusive Calculation", code: "GST Amount = (Original Cost \xD7 GST Rate) \xF7 100\nNet Price (incl. GST) = Original Cost + GST Amount\n\nExample \u2014 \u20B91,000 product at 18% GST:\nGST Amount = (1,000 \xD7 18) \xF7 100 = \u20B9180\nNet Price = \u20B91,000 + \u20B9180 = \u20B91,180\n\nCGST = \u20B990 (9%) | SGST = \u20B990 (9%) | IGST = \u20B9180 (interstate only)" },
      { type: "h3", text: "Formula 2: Removing GST from a total amount (reverse GST)" },
      { type: "p", text: "Use this when you have a GST-inclusive price and need to find the original base amount. Essential when reading an MRP tag or a vendor's invoice where GST is already embedded." },
      { type: "formula", title: "Reverse GST (GST-Inclusive) Calculation", code: "GST Amount = Total Price \u2212 [Total Price \xD7 100 \xF7 (100 + GST Rate)]\nOriginal Price = Total Price \u2212 GST Amount\n\nExample \u2014 \u20B91,180 total at 18% GST:\nGST Amount = 1,180 \u2212 [1,180 \xD7 100 \xF7 118] = \u20B9180\nOriginal Price = 1,180 \u2212 180 = \u20B91,000" },
      { type: "h2", text: "How Do You Calculate CGST, SGST and IGST Separately?" },
      { type: "steps", items: [
        "Determine whether the transaction is intra-state (buyer and seller in the same state) or inter-state (different states).",
        "For intra-state sales, split the total GST rate equally \u2014 half as CGST, half as SGST. An 18% GST becomes 9% CGST plus 9% SGST.",
        "For inter-state sales, apply the full GST rate as IGST \u2014 there is no CGST/SGST split.",
        "Calculate the rupee amount: GST Amount = (Taxable Value \xD7 Rate) \xF7 100, then divide as applicable.",
        "Show the correct CGST/SGST or IGST split on the invoice \u2014 this is mandatory under GST invoicing rules."
      ] },
      { type: "p", text: "When the transaction is <strong>intra-state</strong> \u2014 buyer and seller in the same state \u2014 the GST splits equally between CGST and SGST. An 18% GST becomes 9% CGST plus 9% SGST." },
      { type: "p", text: "Conversely, when the transaction is <strong>inter-state</strong> \u2014 buyer and seller in different states \u2014 only IGST applies at the full rate." },
      { type: "statGrid", items: [
        { n: "CGST 9%", l: "Intra-state \u2014 central share" },
        { n: "SGST 9%", l: "Intra-state \u2014 state share" },
        { n: "IGST 18%", l: "Inter-state \u2014 full rate" },
        { n: "= 18%", l: "Total GST \u2014 both routes" }
      ] },
      { type: "h2", text: "Worked Examples at Every GST Rate Slab" },
      { type: "p", text: "Under GST 2.0 (effective September 22, 2025), India has four active GST rate slabs: 0%, 5%, 18%, and 40%. The old 12% and 28% slabs are abolished. The calculation method is identical for all slabs \u2014 only the rate number changes." },
      { type: "example", title: "Example 1 \u2014 5% GST (packaged food, medicines)", lines: [
        "Base amount: \u20B9500 | GST at 5% = \u20B925 | Invoice total = <strong>\u20B9525</strong>",
        "CGST = \u20B912.50 | SGST = \u20B912.50 (intra-state)"
      ] },
      { type: "example", title: "Example 2 \u2014 0% GST (nil rate \u2014 fresh vegetables, grains, books)", lines: [
        "Base amount: \u20B9500 | GST at 0% = \u20B90 | Invoice total = <strong>\u20B9500</strong>",
        "No CGST or SGST applicable \u2014 exempt supply under GST 2.0"
      ] },
      { type: "example", title: "Example 3 \u2014 18% GST (electronics, restaurants, services)", lines: [
        "Base amount: \u20B910,000 | GST at 18% = \u20B91,800 | Invoice total = <strong>\u20B911,800</strong>",
        "CGST = \u20B9900 | SGST = \u20B9900 (intra-state)"
      ] },
      { type: "example", title: "Example 4 \u2014 40% GST (luxury/sin goods \u2014 tobacco, high-end SUVs, aerated drinks)", lines: [
        "Base amount: \u20B950,000 | GST at 40% = \u20B920,000 | Invoice total = <strong>\u20B970,000</strong>",
        "CGST = \u20B910,000 | SGST = \u20B910,000 (intra-state)"
      ] },
      { type: "h2", text: "How Do You Calculate GST on a Service Invoice?" },
      { type: "p", text: "Service providers \u2014 including freelancers, consultants, and agencies \u2014 charge GST at 18% on most services. The calculation works identically to goods. Apply 18% to the fee amount before tax, then add to arrive at the billable total." },
      { type: "p", text: "For instance, a web designer charging \u20B950,000 for a project would add \u20B99,000 GST (18%), resulting in a total invoice of \u20B959,000. This invoice must show the GSTIN, place of supply, and the CGST/SGST breakdown if the client is in the same state." },
      { type: "h2", text: "Why Is Manual GST Calculation Error-Prone?" },
      { type: "p", text: "Even experienced accountants make mistakes when calculating GST manually. The reverse GST formula \u2014 in particular \u2014 is frequently applied incorrectly, with many people simply subtracting the percentage rather than using the correct divisor." },
      { type: "p", text: "For example, removing 18% GST from \u20B91,180 by calculating 18% of 1,180 (= \u20B9212.40) produces the wrong answer. The correct reverse calculation gives \u20B9180." },
      { type: "p", text: 'For a full explanation of the different GST rate categories, see our guide on <a href="/blog/gst-rate-slabs-india">GST rate slabs in India</a>. Additionally, if you need to understand how CGST and IGST differ in practice, read our detailed article on <a href="/blog/cgst-sgst-igst-difference">CGST vs SGST vs IGST</a>. If you want the background on why these rates changed, our <a href="/blog/gst-2-0-reforms-india-2025">GST 2.0 reforms guide</a> covers the September 2025 restructuring in full.' },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 GST rate notifications" },
      { type: "h2", text: "How to Calculate GST \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is the formula to add GST to a price?", a: "GST Amount = (Original Cost \xD7 GST Rate) \xF7 100, then Net Price = Original Cost + GST Amount. For example, \u20B91,000 at 18% GST gives \u20B9180 GST and a \u20B91,180 total." },
        { q: "How do you remove GST from a total price?", a: "Use GST Amount = Total Price \u2212 [Total Price \xD7 100 \xF7 (100 + GST Rate)]. Simply subtracting the percentage from the total gives the wrong answer." },
        { q: "When does CGST + SGST apply instead of IGST?", a: "CGST + SGST applies to intra-state transactions (buyer and seller in the same state), splitting the rate equally. IGST applies at the full rate for inter-state transactions." },
        { q: "What are the current GST rate slabs in India?", a: "Under GST 2.0 (effective September 22, 2025), the current slabs are 0%, 5%, 18%, and 40%. The old 12% and 28% slabs were abolished \u2014 most 12% items moved to 5%, and most 28% items moved to 18%." },
        { q: "Does the GST calculation method change for services?", a: "No. Services are calculated the same way as goods \u2014 apply the applicable rate (commonly 18%) to the fee amount and add it to get the billable total." }
      ] },
      { type: "cta", title: "Calculate GST instantly \u2014 free", text: "Enter any amount and select your GST rate. Get instant CGST, SGST, and IGST breakdowns \u2014 no sign-up required." }
    ]
  },
  {
    slug: "what-is-gst-india",
    title: "What Is GST? A Plain-English Guide for Indian Businesses",
    description: "What is GST? A clear, jargon-free explanation of India's Goods and Services Tax \u2014 how it works, why it replaced VAT, and what it means for businesses.",
    category: "Basics",
    readTime: "5 min",
    date: "2026-04-20",
    updated: "2026-11-13",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "GST \u2014 Goods and Services Tax \u2014 is India's unified indirect tax on almost every product and service bought or sold in the country. It replaced a confusing web of 17 different central and state taxes when it launched on 1 July 2017." },
      { type: "tldr", items: [
        "GST is a <strong>single, destination-based indirect tax</strong> that replaced 17 central and state taxes from <strong>1 July 2017</strong>.",
        "It is collected at every stage of the supply chain, but businesses claim <strong>Input Tax Credit (ITC)</strong> so tax is paid only on value added.",
        "India uses <strong>four types of GST</strong> \u2014 CGST, SGST, IGST, and UTGST \u2014 depending on whether a sale is intra-state or inter-state.",
        "GST registration is mandatory above <strong>\u20B940 lakh turnover for goods</strong> or <strong>\u20B920 lakh for services</strong> (\u20B920 lakh / \u20B910 lakh in special category states).",
        "Every registered business gets a <strong>15-digit GSTIN</strong> that must appear on all tax invoices.",
        "Goods and services fall into <strong>four rate slabs under GST 2.0</strong>: 0%, 5%, 18%, and 40% \u2014 the old 12% and 28% slabs were abolished in September 2025."
      ] },
      { type: "p", text: `India's tax system before GST was, frankly, a mess. Businesses had to navigate VAT, service tax, excise duty, octroi, and several other levies \u2014 each with its own filing system, rate structure, and compliance requirement. GST's "One Nation, One Tax" framework was one of the most significant economic reforms in independent India's history.` },
      { type: "stat", num: "1 July 2017", label: "Date GST replaced VAT, service tax, excise duty, and 14 other indirect taxes across India" },
      { type: "p", text: 'How big is it today? GSTN reports <a href="https://tutorial.gst.gov.in/offlineutilities/gst_statistics/9YearsReport.pdf" target="_blank" rel="noopener">1,67,14,646 active GST taxpayers as on 30 June 2026</a>, and gross GST revenue of Rs 2,03,521 crore in September 2026, 14.7% more than September 2025 (<a href="https://tutorial.gst.gov.in/downloads/news/final_gst_revenue_report_for_publishing_monthly_sep_2026.pdf" target="_blank" rel="noopener">GSTN monthly report</a>, provisional figures).' },
      { type: "h2", text: "What Does GST Stand For \u2014 and What Does It Tax?" },
      { type: "p", text: "GST stands for <strong>Goods and Services Tax</strong>. It is a <strong>destination-based, multi-stage indirect tax</strong> \u2014 collected at every stage of the supply chain where value is added, and ultimately borne by the final consumer." },
      { type: "p", text: "GST applies to virtually all goods and services in India. However, certain items are exempt or zero-rated. Specifically, fresh fruits and vegetables, milk, eggs, and educational services attract zero GST. Electricity, petrol, diesel, alcohol, and real estate operate under separate state-level tax regimes." },
      { type: "h3", text: "What did GST replace?" },
      { type: "highlight", html: "<strong>Central taxes absorbed:</strong> Central Excise Duty, Service Tax, Central Sales Tax, Customs Additional Duties, Special Additional Duty of Customs.<br/><br/><strong>State taxes absorbed:</strong> VAT/Sales Tax, Entry Tax, Luxury Tax, Octroi, State Excise (on manufactured goods), Entertainment Tax, Advertisement Tax." },
      { type: "h2", text: "How GST Works \u2014 The Multi-Stage Tax Explained" },
      { type: "p", text: "GST is collected at every stage of the supply chain, from manufacturer to retailer to consumer. Businesses at each stage can claim a credit for the GST they already paid on their inputs \u2014 this is called <strong>Input Tax Credit (ITC)</strong>. The tax is effectively paid only on the <em>value added</em> at each stage." },
      { type: "example", title: "How multi-stage GST works \u2014 a simple chain", lines: [
        "<strong>Manufacturer</strong> sells goods worth \u20B91,000 + 18% GST (\u20B9180) to wholesaler. Pays \u20B9180 to government.",
        "<strong>Wholesaler</strong> adds \u20B9200 value, sells for \u20B91,200 + 18% GST (\u20B9216). Claims \u20B9180 ITC. Pays only \u20B936 net.",
        "<strong>Retailer</strong> adds \u20B9300 value, sells for \u20B91,500 + 18% GST (\u20B9270). Claims \u20B9216 ITC. Pays only \u20B954 net.",
        "<strong>Consumer</strong> pays \u20B91,770 total. Total GST collected = \u20B9270 \u2014 only on final value."
      ] },
      { type: "h2", text: "The Four Types of GST in India" },
      { type: "statGrid", items: [
        { n: "CGST", l: "Central GST \u2014 intra-state \u2014 collected by central govt" },
        { n: "SGST", l: "State GST \u2014 intra-state \u2014 collected by state govt" },
        { n: "IGST", l: "Integrated GST \u2014 inter-state \u2014 collected by centre" },
        { n: "UTGST", l: "Union Territory GST \u2014 for UTs without legislature" }
      ] },
      { type: "p", text: "For intra-state transactions, GST splits equally between CGST and SGST. An 18% GST becomes 9% CGST plus 9% SGST. For inter-state transactions, only IGST at the full rate applies." },
      { type: "h2", text: "Who Needs to Register for GST?" },
      { type: "p", text: "GST registration is mandatory once a business crosses the annual turnover threshold. Businesses with turnover above <strong>\u20B940 lakhs</strong> (for goods) or <strong>\u20B920 lakhs</strong> (for services) must register. Businesses in special category states have a lower threshold of \u20B920 lakhs for goods and \u20B910 lakhs for services." },
      { type: "p", text: "Certain businesses must register regardless of turnover: inter-state suppliers, e-commerce operators and their sellers, businesses under reverse charge mechanism, and anyone supplying through an e-commerce aggregator." },
      { type: "h3", text: "What is a GSTIN?" },
      { type: "p", text: "Upon registration, every business receives a <strong>GSTIN</strong> \u2014 Goods and Services Tax Identification Number. It is a 15-digit alphanumeric code: 2-digit state code + 10-digit PAN + 1-digit entity number + 1-digit check digit. The GSTIN must appear on every tax invoice." },
      { type: "h2", text: "GST Rate Slabs \u2014 The Quick Reference (GST 2.0)" },
      { type: "slabGrid", items: [
        { r: "0%", l: "Essentials \u2014 fresh food, milk, eggs, books" },
        { r: "5%", l: "Necessities \u2014 packaged food, medicines, transport, mobile phones, textiles" },
        { r: "18%", l: "Most goods and services \u2014 electronics, restaurants, cement" },
        { r: "40%", l: "Luxury and sin goods \u2014 high-end cars, tobacco" }
      ] },
      { type: "p", text: 'For a complete breakdown of which products fall under each slab, read our detailed guide on <a href="/blog/gst-rate-slabs-india">GST 2.0 rate slabs in India</a>. To understand how CGST and IGST differ in actual transactions, see our article on <a href="/blog/cgst-sgst-igst-difference">CGST vs SGST vs IGST</a>. For the full story of the September 2025 rate reform itself, see our <a href="/blog/gst-2-0-reforms-india-2025">GST 2.0 reforms guide</a>.' },
      { type: "quote", text: "GST is not merely a tax reform. It is an economic union of states. \u2014 Arun Jaitley, Finance Minister, at the GST launch ceremony, 30 June 2017" },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal \u2014 Government of India" },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 Central Board of Indirect Taxes and Customs" },
      { type: "h2", text: "GST Basics \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "When did GST come into effect in India?", a: "GST was launched on 1 July 2017, replacing 17 different central and state indirect taxes including VAT, service tax, excise duty, and octroi." },
        { q: "What is the difference between CGST, SGST, and IGST?", a: "CGST and SGST apply equally on intra-state transactions (collected by the central and state governments respectively), while IGST applies as a single tax on inter-state transactions and is collected by the central government." },
        { q: "Who must register for GST?", a: "Businesses with annual turnover above \u20B940 lakhs (goods) or \u20B920 lakhs (services) must register, along with all inter-state suppliers, e-commerce sellers, and businesses under reverse charge, regardless of turnover." },
        { q: "What is a GSTIN?", a: "A GSTIN is a 15-digit alphanumeric Goods and Services Tax Identification Number issued on registration, made up of a 2-digit state code, 10-digit PAN, an entity number, and a check digit." }
      ] },
      { type: "cta", title: "Calculate your GST instantly", text: "Enter any amount \u2014 instant CGST, SGST, and IGST breakdown for all rate slabs. Free, no registration required." }
    ]
  },
  {
    slug: "gst-rate-slabs-india",
    title: "GST Rate Slabs in India 2026 \u2014 GST 2.0: 0%, 5%, 18%, 40% Explained",
    description: "Complete guide to GST 2.0 rate slabs in India \u2014 0%, 5%, 18%, 40% \u2014 with product examples, HSN codes, and how to find the right rate after the September 2025 reform.",
    category: "Tax Rates",
    readTime: "6 min",
    date: "2026-04-20",
    updated: "2026-11-13",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Since GST 2.0 took effect on September 22, 2025, India's GST framework places every product and service into one of four rate categories instead of the old six. Knowing which slab applies to your transaction is the single most important step in any GST calculation." },
      { type: "tldr", items: [
        "India now has <strong>four GST rate slabs under GST 2.0</strong>: 0%, 5%, 18%, and 40% \u2014 plus special rates of 0.25% and 1.5% for diamonds.",
        "The <strong>12% and 28% slabs were abolished</strong> effective September 22, 2025 \u2014 most goods that sat there moved to 5% or 18%.",
        "The <strong>18% slab</strong> is the default rate and covers most goods and services where no special rate is prescribed.",
        "<strong>0% GST</strong> applies to essentials like fresh produce, milk, eggs, books, and education and healthcare services.",
        "The new <strong>40% slab</strong> covers luxury and sin goods such as tobacco, pan masala, and high-end cars \u2014 replacing the old 28% + cess structure.",
        "Every product's rate is determined by its <strong>HSN code</strong>, and every service by its <strong>SAC code</strong> \u2014 not by the product's common name."
      ] },
      { type: "p", text: "This guide breaks down every GST 2.0 rate slab with real-world product examples, so you can identify the correct rate quickly. It also explains how HSN and SAC codes connect products and services to their applicable rates." },
      { type: "h2", text: "What Are the GST Rate Slabs in India Under GST 2.0?" },
      { type: "p", text: "The GST Council's 56th meeting replaced India's old 5%/12%/18%/28% structure with a simplified system effective September 22, 2025: 0%, 5%, 18%, and a new 40% slab for luxury and sin goods. A small number of goods still attract special rates of 0.25% (rough diamonds) and 1.5% (cut and polished diamonds). The majority of everyday goods and most services now fall under the 5% or 18% slabs." },
      { type: "p", text: `In the GST Council's own words, the new system is &ldquo;a 2 rate structure with a Standard Rate of 18% and a Merit Rate of 5%; a special de-merit rate of 40% for a select few goods and services&rdquo;, effective 22 September 2025 (<a href="https://gstcouncil.gov.in/sites/default/files/2025-09/press_release_press_information_bureau_0.pdf" target="_blank" rel="noopener">GST Council press release</a>).` },
      { type: "slabGrid", items: [
        { r: "0%", l: "Essential goods \u2014 nil rated" },
        { r: "5%", l: "Merit goods \u2014 necessities (absorbed most of old 12%)" },
        { r: "18%", l: "Most goods and services (absorbed most of old 28%)" },
        { r: "40%", l: "Luxury and sin goods (new slab, replaces 28%+cess)" }
      ] },
      { type: "h2", text: "0% GST \u2014 Zero-Rated and Exempt Goods" },
      { type: "p", text: "The 0% slab covers essential items that the government wants to keep affordable. There is an important distinction between <strong>zero-rated</strong> and <strong>exempt</strong> goods \u2014 one that matters significantly for input tax credit claims." },
      { type: "p", text: "Zero-rated supplies (like exports and supplies to SEZs) allow businesses to claim ITC on inputs even though output tax is zero. Exempt supplies do not attract GST and also do not qualify for ITC on inputs." },
      { type: "example", title: "Common 0% GST items", lines: [
        "Fresh fruits and vegetables, milk and dairy (unprocessed), eggs, meat and fish (unprocessed), cereals and pulses (unbranded), salt, water (non-bottled), fresh bread, books and newspapers, educational services, healthcare services."
      ] },
      { type: "h2", text: "5% GST Slab \u2014 Merit Goods and Basic Necessities" },
      { type: "p", text: "The 5% slab covers goods and services that are widely used but not considered bare essentials. Since GST 2.0, it also absorbed most items that previously sat in the abolished 12% slab \u2014 so a wider range of processed and packaged goods now qualify for 5% instead of 12%." },
      { type: "example", title: "Common 5% GST items (including former 12% items now at 5%)", lines: [
        "<strong>Food:</strong> Packaged and branded food items, edible oils, sugar, tea, coffee, frozen vegetables, fish (processed), ghee, butter, cheese, frozen meat products, fruit juices, namkeen and snacks.",
        "<strong>Medicines:</strong> Life-saving drugs, basic medicines, vaccines.",
        "<strong>Services:</strong> Railways (AC class), economy class air travel, small restaurants (without AC).",
        "<strong>Other:</strong> Coal, fertilisers, agro machinery, renewable energy devices."
      ] },
      { type: "h2", text: "18% GST Slab \u2014 The Most Common Rate" },
      { type: "p", text: "The 18% slab is the most widely applicable rate in India. The majority of manufactured goods, most professional services, and most consumer products fall here. It is the default rate for services where no specific rate is prescribed \u2014 and since GST 2.0, it also absorbed most items that previously sat in the abolished 28% slab." },
      { type: "example", title: "Common 18% GST items (including former 28% items now at 18%)", lines: [
        "<strong>Electronics:</strong> Computers, laptops, televisions, refrigerators, washing machines, air conditioners.",
        "<strong>Services:</strong> IT services, financial services, telecom, insurance, consulting, marketing, restaurants (with AC).",
        "<strong>Building materials:</strong> Cement, steel, paint, tiles, plywood.",
        "<strong>Textiles:</strong> Apparel above \u20B91,000, readymade garments, mobile phones.",
        "<strong>Other:</strong> FMCG products (shampoo, toothpaste, soap), packaged drinking water above 20 litres, cameras."
      ] },
      { type: "h2", text: "40% GST Slab \u2014 Luxury and Sin Goods (New Under GST 2.0)" },
      { type: "p", text: "The 40% slab is new as of GST 2.0, replacing the old 28% + Cess structure with a single flat rate for luxury items and goods the government specifically wishes to discourage. There is no separate Cess layered on top \u2014 40% is the full effective rate." },
      { type: "example", title: "Common 40% GST items", lines: [
        "<strong>Vehicles:</strong> High-end passenger cars and SUVs above the luxury threshold.",
        "<strong>Tobacco:</strong> Cigarettes, cigars, pan masala, gutka.",
        "<strong>Luxury goods:</strong> Premium cosmetics (above a certain price), aircrafts for personal use.",
        "<strong>Aerated drinks:</strong> Carbonated beverages and other sin-good categories."
      ] },
      { type: "h2", text: "How to Find the GST Rate for Any Product \u2014 HSN and SAC Codes" },
      { type: "p", text: "Every product in India has an <strong>HSN (Harmonised System of Nomenclature) code</strong> \u2014 an internationally recognised classification number. The GST rate for any product is determined by its HSN code, not its common name." },
      { type: "p", text: "Similarly, every service has a <strong>SAC (Services Accounting Code)</strong>. Businesses with turnover above \u20B95 crore must include the full 8-digit HSN code on all invoices. Businesses below this threshold may use 4-digit codes." },
      { type: "h3", text: "How do you quickly look up an HSN code?" },
      { type: "p", text: "The official GST portal at gst.gov.in provides a comprehensive HSN code search tool. The CBIC website maintains the master GST rate schedule. Most GST accounting software packages include built-in HSN lookup functionality." },
      { type: "p", text: 'For the calculation method at each of these slabs, see our step-by-step guide on <a href="/blog/how-to-calculate-gst">how to calculate GST in India</a>. If you are unsure whether to use CGST/SGST or IGST, read our article on <a href="/blog/cgst-sgst-igst-difference">CGST vs SGST vs IGST differences</a>. For the full history of how the GST Council restructured these slabs \u2014 including which products moved and why \u2014 see our <a href="/blog/gst-2-0-reforms-india-2025">GST 2.0 reforms explainer</a>.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 HSN/SAC code and rate search" },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 GST rate schedule notifications" },
      { type: "h2", text: "GST Rate Slabs \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "How many GST rate slabs are there in India?", a: "Since GST 2.0 (effective September 22, 2025), India has four standard GST rate slabs \u2014 0%, 5%, 18%, and 40% \u2014 plus two special rates of 0.25% and 1.5% that apply only to diamonds. The old 12% and 28% slabs were abolished." },
        { q: "Which GST slab applies to most goods and services?", a: "The 18% slab is the most widely applicable rate and is the default for services and goods where no specific rate has been prescribed. It also absorbed most items that used to sit in the abolished 28% slab." },
        { q: "How do I find the GST rate for a specific product?", a: "Look up the product's HSN code (for goods) or SAC code (for services) on the GST portal or CBIC rate schedule \u2014 the rate is tied to this code, not the product's common name." },
        { q: "Is the 40% GST slab the highest tax a product can attract?", a: "Yes \u2014 40% is now the highest GST slab under GST 2.0, replacing the old 28% + Cess structure. It applies as a single flat rate to luxury and sin goods like premium cars, cigarettes, and pan masala, with no separate Cess layered on top." }
      ] },
      { type: "cta", title: "Know your rate? Calculate GST instantly", text: "Enter your amount and select the applicable slab \u2014 instant CGST, SGST, and IGST breakdown for any rate." }
    ]
  },
  {
    slug: "cgst-sgst-igst-difference",
    title: "CGST vs SGST vs IGST: The Clearest Explanation in India (With Calculator)",
    description: "Master CGST vs SGST vs IGST with the clearest explanation and a free GST calculator. When each applies, how to split correctly, and avoid filing errors.",
    category: "Tax Types",
    readTime: "5 min",
    date: "2026-04-20",
    updated: "2026-07-11",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "When you raise a GST invoice in India, one critical question determines how the tax splits: are the buyer and seller in the same state, or different states? This single answer determines whether you charge CGST plus SGST or a single IGST." },
      { type: "tldr", items: [
        "<strong>CGST + SGST</strong> apply on intra-state transactions; <strong>IGST</strong> applies on inter-state transactions, imports, and exports.",
        "CGST and SGST are always <strong>equal halves</strong> of the total GST rate \u2014 an 18% sale splits into 9% CGST + 9% SGST.",
        "IGST is charged at the <strong>full GST rate</strong> with no splitting, and is collected entirely by the central government.",
        "The <strong>place of supply</strong> \u2014 not the billing address \u2014 determines whether a transaction is intra-state or inter-state.",
        "<strong>UTGST</strong> replaces SGST only in union territories without their own legislature, such as Chandigarh and Ladakh.",
        "IGST credit can offset IGST, CGST, or SGST liability, giving businesses with inter-state purchases more ITC flexibility."
      ] },
      { type: "p", text: "This distinction confuses new GST registrants more than any other aspect of the tax. This guide explains each component clearly, with examples, so you never misclassify a transaction again." },
      { type: "h2", text: "CGST vs SGST vs IGST: Which Tax Applies to Your Transaction?" },
      { type: "p", text: "<strong>CGST</strong> is the Central Goods and Services Tax \u2014 the portion of GST collected by the central government on transactions that happen within a single state. When a seller in Mumbai sells to a buyer also in Mumbai, CGST applies. The CGST rate is always exactly half of the total GST rate on the transaction." },
      { type: "formula", title: "CGST Calculation", code: "CGST Rate = Total GST Rate \xF7 2\nCGST Amount = Taxable Value \xD7 (CGST Rate \xF7 100)\n\nExample: \u20B910,000 sale at 18% GST (intra-state)\nCGST = 10,000 \xD7 9% = \u20B9900" },
      { type: "h2", text: "What Is SGST \u2014 State Goods and Services Tax?" },
      { type: "p", text: "<strong>SGST</strong> is the State Goods and Services Tax \u2014 collected by the state government on the same intra-state transactions. SGST always equals CGST exactly \u2014 both are half of the total GST rate. A single 18% GST transaction within one state generates \u20B9900 CGST and \u20B9900 SGST." },
      { type: "p", text: "SGST revenue stays entirely with the state where the transaction occurs. The SGST framework ensures that states benefit from consumption tax revenue generated within their borders." },
      { type: "h2", text: "What Is IGST \u2014 Integrated Goods and Services Tax?" },
      { type: "p", text: "<strong>IGST</strong> is the Integrated Goods and Services Tax \u2014 applied when goods or services move across state lines. IGST applies to inter-state supplies, imports, and exports. IGST is collected entirely by the central government, which subsequently distributes the state's share to the destination state." },
      { type: "formula", title: "IGST Calculation", code: "IGST Rate = Full GST Rate (no splitting)\nIGST Amount = Taxable Value \xD7 (IGST Rate \xF7 100)\n\nExample: \u20B910,000 sale from Delhi to Chennai at 18% GST\nIGST = 10,000 \xD7 18% = \u20B91,800 (no CGST/SGST split)" },
      { type: "h2", text: "CGST + SGST vs IGST \u2014 Side-by-Side Comparison" },
      { type: "statGrid", items: [
        { n: "CGST + SGST", l: "Intra-state \u2014 buyer and seller same state" },
        { n: "IGST", l: "Inter-state \u2014 buyer and seller different states" },
        { n: "Equal split", l: "CGST = SGST = half of total GST rate" },
        { n: "Full rate", l: "IGST = total GST rate, no splitting" }
      ] },
      { type: "p", text: "Both approaches collect the same total GST amount from the buyer. From the buyer's perspective, the total invoice amount is identical whether CGST+SGST or IGST applies. However, the distinction matters for the seller's filing and ITC reconciliation." },
      { type: "h2", text: "What Is Place of Supply \u2014 and Why It Determines CGST vs IGST" },
      { type: "p", text: "The <strong>place of supply</strong> is the GST concept that determines which type of tax applies. If the place of supply is the same state as the supplier's registered state, CGST and SGST apply. If the place of supply is a different state, IGST applies." },
      { type: "p", text: "For goods, the place of supply is generally straightforward \u2014 it is where the goods are delivered. For services, the rules are more nuanced. The GST Act contains over 14 specific rules for determining the place of supply of services." },
      { type: "h3", text: "Common place-of-supply scenarios for services" },
      { type: "example", title: "Service \u2014 determining intra-state vs inter-state", lines: [
        "<strong>A Mumbai agency bills a Mumbai company:</strong> Place of supply = Maharashtra = same as supplier's state \u2192 CGST + SGST",
        "<strong>A Mumbai agency bills a Bengaluru company:</strong> Place of supply = Karnataka \u2260 Maharashtra \u2192 IGST",
        "<strong>A Delhi consultant delivers an online course nationally:</strong> Place of supply = each student's location \u2192 mostly IGST for out-of-Delhi students"
      ] },
      { type: "h2", text: "What Is UTGST \u2014 and When Does It Apply?" },
      { type: "p", text: "<strong>UTGST</strong> is the Union Territory Goods and Services Tax. It applies instead of SGST in union territories that do not have their own legislature \u2014 namely Chandigarh, Dadra and Nagar Haveli, Daman and Diu, Lakshadweep, and Ladakh. Delhi and Puducherry have legislatures, so they levy SGST rather than UTGST." },
      { type: "h2", text: "ITC Implications \u2014 Why the CGST/IGST Split Matters for Businesses" },
      { type: "p", text: "Input Tax Credit (ITC) rules have specific provisions about how CGST, SGST, and IGST credits are used. IGST credit can be used to offset IGST, CGST, or SGST liability \u2014 in that order. CGST credit can only offset CGST and IGST, while SGST credit can only offset SGST and IGST." },
      { type: "p", text: "A business with significant IGST credit has more flexibility in offsetting various tax liabilities than one with only CGST credit. This means inter-state purchasing can sometimes provide ITC flexibility advantages." },
      { type: "p", text: 'For a complete guide to calculating CGST and IGST amounts at each rate, see our article on <a href="/blog/how-to-calculate-gst">how to calculate GST in India</a>. For a full breakdown of which rate applies to your product, read our guide on <a href="/blog/gst-rate-slabs-india">GST rate slabs in India</a>.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 place of supply and tax type rules" },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 CGST and IGST Acts" },
      { type: "h2", text: "CGST, SGST, and IGST \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is the main difference between CGST, SGST, and IGST?", a: "CGST and SGST together apply on intra-state sales and are collected by the central and state governments respectively, while IGST applies as a single tax on inter-state sales and is collected by the central government." },
        { q: "Are CGST and SGST always equal?", a: "Yes. CGST and SGST are always exactly half of the total GST rate each \u2014 an 18% transaction splits into 9% CGST and 9% SGST." },
        { q: "What determines whether CGST/SGST or IGST applies?", a: "The place of supply determines this. If the place of supply is in the same state as the supplier, CGST and SGST apply; if it is in a different state, IGST applies instead." },
        { q: "When does UTGST apply instead of SGST?", a: "UTGST applies in union territories without their own legislature \u2014 Chandigarh, Dadra and Nagar Haveli, Daman and Diu, Lakshadweep, and Ladakh. Delhi and Puducherry have legislatures, so SGST applies there instead." },
        { q: "How do I calculate CGST and SGST on an amount?", a: "Halve the GST rate and apply each half to the taxable value. On \u20B910,000 at 18% GST: CGST = 10,000 \xD7 9% = \u20B9900 and SGST = 10,000 \xD7 9% = \u20B9900, for \u20B91,800 total tax. A GST calculator does this split automatically for any slab." },
        { q: "What is the difference between CGST and IGST?", a: "CGST applies only on intra-state sales (always paired with SGST, each at half the rate) and goes to the central government. IGST applies on inter-state sales as one single tax at the full rate, collected by the centre and later shared with the destination state." }
      ] },
      { type: "cta", title: "Calculate CGST, SGST, and IGST instantly", text: "Enter your amount \u2014 automatic CGST/SGST and IGST breakdown for any GST rate slab. Free and instant." }
    ]
  },
  {
    slug: "gst-for-freelancers-india",
    title: "GST for Freelancers in India \u2014 What You Need to Know",
    description: "Everything Indian freelancers need to know about GST \u2014 registration threshold, how to charge 18% GST on invoices, file returns, and claim ITC on expenses.",
    category: "Freelancers",
    readTime: "6 min",
    date: "2026-04-20",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "If you are a freelancer in India earning from clients \u2014 whether domestic or international \u2014 GST likely applies to your work. Even freelancers who earn below the registration threshold need to understand the rules." },
      { type: "tldr", items: [
        "Freelancers must register for GST once turnover exceeds <strong>\u20B920 lakhs per year</strong> (\u20B910 lakhs in special category states).",
        "Almost all freelance services attract <strong>18% GST</strong> \u2014 web development, design, writing, consulting, and more.",
        "Services billed to <strong>international clients</strong> qualify as zero-rated exports and can be billed GST-free under a <strong>Letter of Undertaking (LUT)</strong>.",
        "Using any e-commerce platform to sell services makes GST registration <strong>mandatory from the first rupee</strong> earned.",
        "Freelancers mainly file <strong>GSTR-1 and GSTR-3B</strong>, with a quarterly QRMP option below \u20B91.5 crore turnover.",
        "Registered freelancers can claim <strong>Input Tax Credit</strong> on laptops, software subscriptions, internet, and coworking expenses."
      ] },
      { type: "p", text: "This guide answers every practical question a freelancer has about GST in plain language. It covers the specific rules that apply to freelancers differently from regular businesses \u2014 particularly around international clients and export of services." },
      { type: "stat", num: "\u20B920 lakhs", label: "Annual turnover threshold above which most service-based freelancers must register for GST in India (\u20B910 lakhs in special category states)" },
      { type: "h2", text: "Do Freelancers Need to Register for GST?" },
      { type: "p", text: "The answer depends on two factors: your annual turnover and the nature of your clients. If your total billing from freelance work exceeds <strong>\u20B920 lakhs per year</strong>, GST registration is mandatory \u2014 regardless of whether your clients are in India or abroad. Freelancers in special category states have a lower threshold of \u20B910 lakhs." },
      { type: "p", text: "There is an important exception. If <em>all</em> of your clients are outside India (i.e., you only do export of services), you may qualify for voluntary registration with a <strong>Letter of Undertaking (LUT)</strong> \u2014 which allows you to bill without collecting GST, even at lower turnovers." },
      { type: "h3", text: "When must you register regardless of turnover?" },
      { type: "p", text: "Certain situations trigger mandatory registration regardless of how much you earn: supplying services in more than one state, receiving payment from abroad even below the threshold in some interpretations, and providing services to clients who require a GSTIN for their own ITC claims. If you use any e-commerce platform to offer services, registration is mandatory from the first rupee earned." },
      { type: "h2", text: "What GST Rate Do Freelancers Charge?" },
      { type: "p", text: "Almost all freelance services in India attract <strong>18% GST</strong>. This includes web development, graphic design, content writing, photography, videography, consulting, marketing, social media management, and virtually every other professional or creative service." },
      { type: "formula", title: "Freelancer invoice \u2014 GST calculation", code: "Service fee: \u20B950,000\nGST at 18%: \u20B99,000 (CGST \u20B94,500 + SGST \u20B94,500 if same state)\nTotal invoice: \u20B959,000\n\nIf client is in a different state:\nIGST at 18%: \u20B99,000\nTotal invoice: \u20B959,000 (same total, different tax line)" },
      { type: "h2", text: "GST on International Clients \u2014 Export of Services" },
      { type: "p", text: "If your client is outside India, your service qualifies as an <strong>export of services</strong> under GST law \u2014 provided the payment is received in foreign currency. Export of services is classified as <strong>zero-rated</strong> under GST. You do not charge GST to international clients, and you can additionally claim input tax credit on your business expenses." },
      { type: "p", text: "This zero-rating requires one of two formalities. You must either file a <strong>Letter of Undertaking (LUT)</strong> before raising the invoice \u2014 which allows you to export without paying IGST \u2014 or pay IGST and subsequently claim a refund. The LUT route is far simpler and is used by the vast majority of freelancers with international clients." },
      { type: "h3", text: "How to file an LUT for export services" },
      { type: "steps", items: [
        "Log in to the GST portal at gstin.gov.in with your GSTIN credentials.",
        "Navigate to Services \u2192 User Services \u2192 Furnish Letter of Undertaking.",
        "Select the financial year and fill in the LUT form. Provide bank and applicant details as required.",
        "Submit with DSC or EVC authentication. Keep the ARN (Acknowledgement Reference Number) for records.",
        "You can now raise zero-GST invoices to international clients for the full financial year."
      ] },
      { type: "h2", text: "How to Create a GST-Compliant Invoice as a Freelancer" },
      { type: "p", text: "A valid GST invoice must include specific mandatory fields. Missing even one can invalidate the invoice for your client's ITC claim \u2014 damaging the relationship. If you are GST-registered, every invoice must include your GSTIN." },
      { type: "example", title: "Mandatory fields on a freelancer's GST invoice", lines: [
        "<strong>Your details:</strong> Full legal name, address, GSTIN, state code.",
        "<strong>Client details:</strong> Name, address, GSTIN (if GST-registered), place of supply.",
        "<strong>Invoice details:</strong> Unique invoice number, date, SAC code (for the service type).",
        "<strong>Amounts:</strong> Taxable value, GST rate, CGST + SGST or IGST amounts separately, total invoice value.",
        "<strong>Payment terms:</strong> Due date, bank details or payment link."
      ] },
      { type: "h2", text: "Which GST Returns Must Freelancers File?" },
      { type: "p", text: "Once registered, freelancers must file GST returns regularly. The primary returns applicable to most freelancers are GSTR-1 and GSTR-3B. Missing filing deadlines triggers late fees and can result in the cancellation of GST registration." },
      { type: "p", text: "<strong>GSTR-1</strong> reports all outward supplies (your invoices) and must be filed monthly or quarterly depending on your turnover. <strong>GSTR-3B</strong> is a summary return filed monthly, reporting GST liability and ITC claims. Freelancers with turnover below \u20B91.5 crore may opt for the quarterly filing scheme (QRMP)." },
      { type: "h2", text: "Input Tax Credit \u2014 What Freelancers Can Claim" },
      { type: "p", text: "One of the significant advantages of GST registration is the ability to claim Input Tax Credit on business expenses. Freelancers can claim ITC on: laptops and computers, software subscriptions (Adobe, Microsoft 365, etc.), internet connections, professional courses, coworking space memberships, and any other GST-paid business expenditure." },
      { type: "p", text: "Claiming ITC reduces your effective GST outgo. For instance, a freelancer paying \u20B918,000 GST on a laptop purchase can offset this against future GST liability." },
      { type: "p", text: 'For the exact formula to calculate 18% GST on your service invoices, use our <a href="/">free GST calculator</a>. To understand whether your transactions qualify as intra-state or inter-state, read our guide on <a href="/blog/cgst-sgst-igst-difference">CGST vs SGST vs IGST</a>. For a complete overview, see <a href="/blog/what-is-gst-india">what is GST in India</a>.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 registration and LUT filing" },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 export of services and zero-rating rules" },
      { type: "h2", text: "GST for Freelancers \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Do all freelancers need to register for GST?", a: "Only once your annual turnover exceeds \u20B920 lakhs (\u20B910 lakhs in special category states), unless you use an e-commerce platform to sell services, in which case registration is mandatory regardless of turnover." },
        { q: "Do I have to charge GST to international clients?", a: "No. Services billed to clients outside India qualify as zero-rated exports \u2014 you can bill without charging GST by filing a Letter of Undertaking (LUT) on the GST portal." },
        { q: "What GST rate applies to freelance work?", a: "Almost all freelance services \u2014 web development, design, writing, consulting, and similar professional or creative work \u2014 attract 18% GST." },
        { q: "Which GST returns do freelancers need to file?", a: "Most freelancers file GSTR-1 (outward supplies) and GSTR-3B (summary return with liability and ITC) monthly, or quarterly under the QRMP scheme if turnover is below \u20B91.5 crore." },
        { q: "Can freelancers claim Input Tax Credit?", a: "Yes. Registered freelancers can claim ITC on GST paid for business expenses such as laptops, software subscriptions, internet connections, and coworking memberships." }
      ] },
      { type: "cta", title: "Calculate your freelance GST invoice amount", text: "Enter your fee amount \u2014 instant 18% GST breakdown with CGST/SGST and IGST splits. Free, no registration required." }
    ]
  },
  {
    slug: "input-tax-credit-gst",
    title: "Input Tax Credit (ITC) in GST: Meaning, Formula, Example & How to Calculate",
    description: "What is Input Tax Credit in GST? Plain-English meaning with a worked example, the ITC formula, how to calculate and claim it, the utilisation order, blocked credits, and the 180-day rule.",
    category: "Tax Credit",
    readTime: "6 min",
    date: "2026-04-20",
    updated: "2026-12-18",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Input Tax Credit is one of the most powerful \u2014 and most misunderstood \u2014 features of India's GST system. Moreover, it is the mechanism that prevents the dreaded cascading effect of taxes. Furthermore, businesses that claim ITC correctly reduce their effective tax burden significantly. However, those who claim it incorrectly face 100% penalties plus interest." },
      { type: "tldr", items: [
        "ITC lets a GST-registered business deduct GST paid on purchases from GST collected on sales \u2014 so tax is paid only on <strong>value added</strong>.",
        "Section 16 of the CGST Act lays down <strong>five conditions</strong> that must all be met simultaneously to claim ITC.",
        "The <strong>180-day rule</strong> requires paying your supplier in full within 180 days, or the claimed ITC must be reversed with interest.",
        "ITC claims must match invoices in your <strong>GSTR-2B</strong> \u2014 provisional ITC without a matching GSTR-2B entry is not allowed since October 2022.",
        "Certain categories are <strong>blocked credits</strong> under Section 17(5) \u2014 including most motor vehicles, employee perks, and club memberships.",
        "ITC must be claimed by <strong>30 November</strong> of the following financial year or the GSTR-9 filing date, whichever is earlier."
      ] },
      { type: "p", text: "The stakes are high on both sides. Specifically, a business that misses eligible ITC loses money it is legally entitled to. Conversely, a business that claims ineligible ITC invites a penalty equal to the full tax amount. Consequently, understanding ITC rules is not optional \u2014 it is fundamental to running a GST-compliant business in India." },
      { type: "stat", num: "Net GST = Output Tax \u2212 ITC", label: "The core ITC formula \u2014 you pay GST only on the value you add, not on the full sale price" },
      { type: "h2", text: "What Is Input Tax Credit and How Does It Work?" },
      { type: "p", text: "<strong>Input Tax Credit (ITC)</strong> allows a GST-registered business to deduct the GST it paid on purchases from the GST it collects on sales. Consequently, you pay tax only on the value you added \u2014 not on the full sale price. Furthermore, this mechanism eliminates the cascading effect where tax is paid on top of already-taxed amounts." },
      { type: "example", title: "ITC in action \u2014 a manufacturer example", lines: [
        "<strong>Purchase:</strong> Raw materials worth \u20B91,00,000. GST paid at 18% = \u20B918,000. This is your input tax.",
        "<strong>Sale:</strong> Finished goods worth \u20B91,50,000. GST collected at 18% = \u20B927,000. This is your output tax.",
        "<strong>Net GST payable:</strong> \u20B927,000 \u2212 \u20B918,000 = <strong>\u20B99,000</strong> \u2014 only on the \u20B950,000 value added.",
        "Without ITC, you would pay \u20B927,000 in full \u2014 nearly three times more. Furthermore, your \u20B918,000 in input tax would simply be a sunk cost."
      ] },
      { type: "h2", text: "Input Tax Credit Formula \u2014 How to Calculate ITC in GST" },
      { type: "p", text: "There is no complicated maths behind ITC. The formula is a simple subtraction, applied every tax period when you file GSTR-3B:" },
      { type: "formula", title: "ITC / Net GST Payable Formula", code: "Net GST Payable = Output Tax (GST collected on sales) \u2212 Input Tax Credit (GST paid on purchases)\n\nExample \u2014 a trader in one month:\nOutput tax on sales of \u20B95,00,000 @ 18% = \u20B990,000\nGST paid on purchases of \u20B93,00,000 @ 18% = \u20B954,000 (this is your ITC)\nNet GST payable in cash = 90,000 \u2212 54,000 = \u20B936,000" },
      { type: "steps", items: [
        `<strong>Total your output tax</strong> \u2014 add up the CGST, SGST, and IGST charged on all sales invoices for the period (use our <a href="/">free GST calculator</a> to verify each invoice's tax amount).`,
        "<strong>Total your eligible input tax</strong> \u2014 GST paid on business purchases that appear in your GSTR-2B and are not blocked under Section 17(5).",
        "<strong>Subtract ITC from output tax</strong> \u2014 the balance is what you pay in cash through GSTR-3B. If ITC exceeds output tax, the surplus carries forward to the next period."
      ] },
      { type: "h2", text: "ITC Utilisation Order \u2014 Which Credit Sets Off Which Tax" },
      { type: "p", text: "ITC is not one pooled amount \u2014 IGST, CGST, and SGST credits follow a mandatory set-off order under Section 49 read with Rules 88A. Using the wrong order is one of the most common GSTR-3B errors." },
      { type: "table", headers: ["Credit type", "Set off first against", "Then against", "Never against"], rows: [
        ["IGST credit", "IGST liability", "CGST and/or SGST liability (any proportion, but IGST credit must be exhausted first)", "\u2014"],
        ["CGST credit", "CGST liability", "IGST liability", "SGST liability"],
        ["SGST credit", "SGST liability", "IGST liability (only after CGST credit is fully used)", "CGST liability"]
      ] },
      { type: "warn", html: "<strong>Key rule:</strong> IGST credit must be fully exhausted before CGST or SGST credit can be used. And CGST credit can never pay SGST liability (or vice versa) \u2014 cross-utilisation between CGST and SGST is prohibited." },
      { type: "h2", text: "Five Conditions You Must Meet to Claim ITC" },
      { type: "p", text: "Section 16 of the CGST Act lays down strict eligibility conditions. Moreover, all five must be satisfied simultaneously \u2014 failing even one disqualifies the claim. Consequently, businesses must track each condition actively rather than assuming ITC is automatic." },
      { type: "checklist", items: [
        { mark: "1", html: "<strong>GST registration:</strong> You must be registered under GST. Additionally, the purchase must be for business purposes \u2014 not personal use." },
        { mark: "2", html: "<strong>Valid tax invoice:</strong> You must hold a proper tax invoice or debit note from a GST-registered supplier. Furthermore, the invoice must show their GSTIN, your GSTIN, HSN/SAC codes, and correct tax breakdowns." },
        { mark: "3", html: "<strong>Goods or services received:</strong> ITC can only be claimed after you have actually received the goods or services. Moreover, for goods delivered in instalments, ITC is available only when the final instalment arrives." },
        { mark: "4", html: "<strong>Supplier has paid GST:</strong> Your supplier must have filed their GSTR-1 and the invoice must appear in your <strong>GSTR-2B</strong>. Consequently, if your supplier is non-compliant, you lose the ITC \u2014 even if you have a valid invoice." },
        { mark: "5", html: "<strong>GST returns filed:</strong> You must file your own GSTR-3B returns. Furthermore, ITC must be claimed by 30 November of the following financial year, or by the date of filing GSTR-9, whichever is earlier." }
      ] },
      { type: "h2", text: "The 180-Day Payment Rule \u2014 A Commonly Missed Condition" },
      { type: "p", text: "One of the most frequently overlooked ITC conditions is the <strong>180-day supplier payment rule</strong>. Specifically, Section 16(2) requires that you pay your supplier \u2014 including the GST amount \u2014 within 180 days of the invoice date. Moreover, if you fail to do so, the ITC already claimed must be reversed and added back to your output tax liability, along with interest." },
      { type: "warn", html: "<strong>Important:</strong> The 180-day clock starts from the invoice date \u2014 not from when you received the goods. Furthermore, part payments do not proportionally preserve ITC. Additionally, once you make the full payment, you can reclaim the reversed ITC in the return period when payment is made." },
      { type: "h3", text: "GSTR-2B reconciliation \u2014 why it matters" },
      { type: "p", text: "Since October 2022, ITC claims in GSTR-3B must match exactly with invoices appearing in your <strong>GSTR-2B</strong>. Specifically, GSTR-2B is an auto-generated statement showing all purchases declared by your suppliers in GSTR-1. Consequently, you cannot claim provisional ITC on purchases that your supplier has not yet uploaded. Moreover, regular reconciliation of your purchase register against GSTR-2B is now essential \u2014 not optional \u2014 for every GST filer." },
      { type: "h2", text: "What ITC Cannot Be Claimed \u2014 Blocked Credits Under Section 17(5)" },
      { type: "p", text: 'The GST Act explicitly blocks ITC on certain categories regardless of how the purchase is used. Moreover, claiming blocked credit \u2014 even accidentally \u2014 triggers 100% penalty plus 18% interest. Furthermore, the blocked credit list covers some surprisingly common business expenses. For late-filing costs specifically, see the <a href="/gst-late-fee-calculator/">GSTR-3B late fee and interest calculator</a>.' },
      { type: "example", title: "Common blocked credits \u2014 ITC not available on these", lines: [
        "<strong>Motor vehicles</strong> (unless used for transportation of goods/passengers or driver training)",
        "<strong>Food and beverages, outdoor catering, beauty treatments, health services</strong> (unless providing these as outward supply)",
        "<strong>Membership fees</strong> \u2014 club memberships, gym memberships, health centre memberships",
        "<strong>Travel benefits to employees</strong> for personal purposes (holidays, leave travel)",
        "<strong>Works contract services</strong> for construction of immovable property (except plant and machinery)",
        "<strong>Goods or services for personal consumption</strong> by the registered person or their employees"
      ] },
      { type: "h2", text: "ITC on Capital Goods \u2014 Special Rules" },
      { type: "p", text: "Capital goods \u2014 machinery, equipment, computers, vehicles used for business \u2014 attract specific ITC rules. Specifically, you can claim ITC on capital goods used exclusively for taxable supplies. However, if capital goods are used for both taxable and exempt supplies, the ITC must be apportioned. Furthermore, you cannot claim ITC on a capital good if depreciation has been claimed on the GST component in your income tax accounts \u2014 claiming both constitutes double benefit." },
      { type: "h2", text: "ITC for E-Commerce Sellers and Importers" },
      { type: "p", text: "E-commerce sellers claiming ITC on inventory purchases follow the standard ITC conditions. However, TCS (Tax Collected at Source) deducted by platforms like Amazon and Flipkart appears as credit in your GST electronic cash ledger \u2014 not as ITC. Consequently, these are different mechanisms and should not be confused. Additionally, importers can claim ITC on IGST paid at customs, provided the goods are used for taxable outward supplies." },
      { type: "p", text: 'For the formulas to calculate exactly how much GST you will collect on sales \u2014 which determines your ITC offset \u2014 use our <a href="/">free GST calculator</a>. Additionally, for understanding which supplies attract which rate and therefore what ITC flows to which account, read our guide on <a href="/blog/cgst-sgst-igst-difference">CGST vs SGST vs IGST</a>. Furthermore, if you are a freelancer wondering about ITC on laptops and software subscriptions, see our <a href="/blog/gst-for-freelancers-india">GST guide for freelancers</a>.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 GSTR-2B and ITC reconciliation" },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 Section 16 and Section 17(5), CGST Act" },
      { type: "h2", text: "Input Tax Credit \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is Input Tax Credit in GST with an example?", a: "Input Tax Credit means deducting the GST you paid on purchases from the GST you collect on sales. Example: you buy goods for \u20B91,00,000 and pay \u20B918,000 GST, then sell them for \u20B91,50,000 and collect \u20B927,000 GST. You claim the \u20B918,000 as ITC and pay only \u20B99,000 in cash." },
        { q: "What is the formula for calculating ITC?", a: "Net GST Payable = Output Tax \u2212 Input Tax Credit. Output tax is the GST charged on your sales for the period; ITC is the eligible GST paid on business purchases appearing in your GSTR-2B. If ITC exceeds output tax, the excess carries forward." },
        { q: "How much input tax credit can I claim?", a: "You can claim 100% of the GST paid on eligible business purchases, provided all Section 16 conditions are met \u2014 a valid invoice, goods/services received, the invoice appears in your GSTR-2B, and your returns are filed. Blocked categories under Section 17(5) get 0% regardless." },
        { q: "Is there an input tax credit calculator?", a: "ITC itself is a simple subtraction (output tax minus input tax), but each invoice's GST amount must be right first. Use the free GST calculator on gstcalculator.me to compute the exact CGST, SGST, or IGST on any purchase or sale amount, then net them off." },
        { q: "What is the 180-day rule for ITC?", a: "Section 16(2) requires you to pay your supplier, including the GST amount, within 180 days of the invoice date. If you don't, the ITC already claimed must be reversed and added back to your output tax liability, with interest." },
        { q: "Can I claim ITC if my supplier hasn't filed their GSTR-1?", a: "No. Your ITC claim must match an invoice appearing in your GSTR-2B, which is generated from your supplier's GSTR-1. If your supplier hasn't filed, the credit isn't available even with a valid invoice." },
        { q: "Is ITC available on motor vehicles?", a: "Generally no \u2014 motor vehicles are a blocked credit under Section 17(5), unless they are used for transporting goods or passengers, or for driver training." },
        { q: "By when must ITC be claimed?", a: "ITC must be claimed by 30 November of the following financial year, or by the date of filing the annual return (GSTR-9), whichever comes earlier." }
      ] },
      { type: "cta", title: "Calculate your GST output tax instantly", text: "Know your output tax before applying ITC \u2014 enter any amount for instant CGST, SGST, and IGST breakdown." }
    ]
  },
  {
    slug: "gst-invoice-format-india",
    title: "GST Invoice Format \u2014 All Mandatory Fields and Rules",
    description: "All 16 mandatory fields under GST Rule 46, invoice types, e-invoicing rules, and the most common mistakes that invalidate ITC claims \u2014 with a field checklist.",
    category: "Invoicing",
    readTime: "5 min",
    date: "2026-04-20",
    updated: "2026-12-24",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "A GST invoice is not just a payment request \u2014 it is a legal document. Moreover, it is the only instrument through which your buyer can claim Input Tax Credit. Furthermore, an invoice missing even one mandatory field can be considered invalid under the GST Act \u2014 resulting in rejected ITC claims, penalties, and supplier disputes." },
      { type: "tldr", items: [
        "Every GST tax invoice must contain <strong>16 mandatory fields</strong> under Rule 46 of the CGST Rules, 2017.",
        "There are 4 invoice types: <strong>Tax Invoice, Bill of Supply, Credit Note, and Debit Note</strong> \u2014 issued depending on registration status and transaction.",
        "<strong>E-invoicing is mandatory above \u20B95 crore turnover</strong>, with a 30-day IRP upload window for businesses above \u20B910 crore.",
        "Missing the IRN/QR code on an eligible e-invoice makes it <strong>legally invalid</strong>, regardless of other fields being correct.",
        "The most common invoice mistakes \u2014 wrong GSTIN, wrong place of supply, non-sequential numbering \u2014 directly block the buyer's ITC claim."
      ] },
      { type: "h2", text: "What Is a GST Invoice?" },
      { type: "p", text: "A GST invoice is a legal document issued by a registered supplier for the sale of taxable goods or services, recording the value, applicable GST rate, and tax amount. Unlike a simple bill, it is the only document through which a GST-registered buyer can claim Input Tax Credit (ITC) \u2014 so its format is governed by strict statutory rules, not business preference." },
      { type: "p", text: "Getting the invoice format right is therefore not merely an administrative detail. Specifically, it is the foundation of your entire GST compliance. Additionally, with e-invoicing now mandatory for businesses above \u20B95 crore, the stakes of non-compliance have increased significantly." },
      { type: "stat", num: "16", label: "Mandatory fields required on every GST tax invoice under Rule 46 of the CGST Rules, 2017" },
      { type: "h2", text: "What Are the 16 Mandatory Fields on a GST Invoice?" },
      { type: "p", text: "Rule 46 of the CGST Rules prescribes the exact fields every tax invoice must contain. Moreover, these apply to all GST-registered businesses issuing invoices for taxable supplies. Consequently, whether you use a manual template, Excel, or invoicing software, every invoice must include all 16 elements." },
      { type: "invoiceFields", items: [
        { title: "Supplier's name, address, and GSTIN", text: "Your complete legal name as registered, registered address, and 15-digit GSTIN. Furthermore, the state code embedded in your GSTIN determines whether CGST/SGST or IGST applies." },
        { title: "Invoice number", text: "A unique consecutive serial number within a financial year. Specifically, it can contain up to 16 characters including letters, numbers, and / or - symbols. Moreover, gaps in numbering are not permitted." },
        { title: "Invoice date", text: "The date of issue. Furthermore, for goods, the invoice must be issued before or at the time of delivery. For services, it must be issued within 30 days of supply." },
        { title: "Recipient's name, address, and GSTIN", text: "If the buyer is GST-registered, their GSTIN is mandatory. Consequently, an incorrect GSTIN \u2014 even one digit wrong \u2014 prevents the buyer from claiming ITC." },
        { title: "Place of supply", text: "The state where the supply is deemed to occur. Specifically, this field determines whether CGST+SGST or IGST applies \u2014 it is not simply the delivery address." },
        { title: "HSN code (goods) or SAC code (services)", text: "The classification code for goods (Harmonised System of Nomenclature) or services (Service Accounting Code). Moreover, businesses above \u20B95 crore must show the full 8-digit code." },
        { title: "Description of goods or services", text: 'A clear description of what was supplied. Furthermore, vague descriptions like "services rendered" are insufficient and may trigger audit queries.' },
        { title: "Quantity and unit (for goods)", text: "Quantity in the relevant unit of measurement (kg, metres, pieces, etc.). Additionally, this field enables buyers and auditors to verify transaction values against market rates." },
        { title: "Taxable value", text: "The value of goods or services before GST \u2014 also called the GST-exclusive amount. Consequently, this is the base on which the tax percentage is applied." },
        { title: "GST rate", text: "The applicable rate \u2014 5%, 18% or 40% for most items. Furthermore, if multiple items attract different rates, each must be listed separately with its own tax line." },
        { title: "CGST + SGST or IGST amounts", text: "The actual tax amounts in rupees \u2014 either split as CGST/SGST for intra-state or shown as IGST for inter-state. Moreover, these amounts must be mathematically consistent with the rate and taxable value." },
        { title: "Total invoice value", text: "Taxable value plus all applicable GST. Additionally, if the invoice is in foreign currency, the INR equivalent must also be stated." },
        { title: "Whether tax is payable on reverse charge", text: "A mandatory Yes/No statement. Furthermore, if RCM applies, the recipient pays GST \u2014 not the supplier. Consequently, this field alerts the buyer to their liability." },
        { title: "Signature of authorised signatory", text: "Physical or digital signature of the supplier or their authorised representative. Moreover, e-invoices authenticated through the IRP system are deemed digitally signed." },
        { title: "Delivery address (if different from billing)", text: "Required when goods are shipped to a location different from the billing address. Specifically, this determines the correct state for IGST/SGST classification." },
        { title: "For unregistered buyers above \u20B950,000", text: "Additional recipient details \u2014 name, address, and state of delivery \u2014 are mandatory when selling to an unregistered person and the invoice value exceeds \u20B950,000." }
      ] },
      { type: "h2", text: "What Types of GST Invoices Are There?" },
      { type: "p", text: "Not every transaction requires a tax invoice. Specifically, the type of invoice depends on your GST registration status, the nature of the supply, and whether the recipient can claim ITC." },
      { type: "statGrid", items: [
        { n: "Tax Invoice", l: "Standard \u2014 taxable goods/services \u2014 buyer can claim ITC" },
        { n: "Bill of Supply", l: "Exempt goods or composition dealers \u2014 no GST charged" },
        { n: "Credit Note", l: "Reduce taxable value \u2014 returns, discounts, rate corrections" },
        { n: "Debit Note", l: "Increase taxable value \u2014 underbilling corrections" }
      ] },
      { type: "h2", text: "Is E-Invoicing Mandatory for Your Business?" },
      { type: "p", text: "E-invoicing under GST requires eligible businesses to register invoices on the <strong>Invoice Registration Portal (IRP)</strong> before sending them to buyers. Moreover, the IRP generates a unique <strong>Invoice Reference Number (IRN)</strong> and a QR code that must appear on the invoice." },
      { type: "p", text: "Currently, e-invoicing is mandatory for businesses with <strong>annual aggregate turnover above \u20B95 crore</strong>. Furthermore, from 1 April 2025, businesses above \u20B910 crore must upload invoices to the IRP within <strong>30 days</strong> of the invoice date \u2014 invoices uploaded later are rejected. Additionally, e-invoices are automatically populated in GSTR-1, significantly reducing manual filing effort. Consequently, businesses close to the \u20B95 crore threshold should prepare their systems proactively rather than scrambling at the last moment." },
      { type: "sourceLink", href: "https://einvoice1.gst.gov.in/", label: "Official e-invoice portal (NIC IRP)" },
      { type: "h3", text: "What happens if you don't generate an e-invoice when required?" },
      { type: "p", text: "The consequences are significant. Specifically, a non-e-invoiced invoice from an eligible business is treated as invalid under GST law. Moreover, your buyer cannot claim ITC against it \u2014 creating a serious commercial dispute. Furthermore, you face a penalty of \u20B910,000 per invoice or 100% of the tax involved, whichever is higher. As a result, e-invoicing compliance is not a back-office detail \u2014 it directly affects your business relationships." },
      { type: "steps", items: [
        "Issue the invoice in your normal billing or accounting software as usual.",
        "Upload the invoice details (JSON) to the Invoice Registration Portal (IRP) within 30 days of the invoice date.",
        "The IRP validates the data and returns a unique Invoice Reference Number (IRN) and a signed QR code.",
        "Print the IRN and QR code on the invoice copy you send to the buyer \u2014 without these, the e-invoice is not valid.",
        "The validated data auto-flows into your GSTR-1, reducing manual return-filing effort."
      ] },
      { type: "h2", text: "What Are the Most Common GST Invoice Mistakes to Avoid?" },
      { type: "checklist", items: [
        { mark: "\u2717", html: "<strong>Wrong GSTIN:</strong> A single digit error in the buyer's GSTIN invalidates their ITC claim. Furthermore, always verify GSTINs on the official GST portal before issuing an invoice." },
        { mark: "\u2717", html: "<strong>Incorrect HSN/SAC code:</strong> Using a wrong code misclassifies the supply and may trigger audit questions. Additionally, it may indicate an incorrect GST rate was applied." },
        { mark: "\u2717", html: "<strong>Wrong place of supply:</strong> Charging CGST/SGST on an inter-state transaction \u2014 or IGST on an intra-state one \u2014 creates a liability mismatch that is extremely difficult to correct after filing." },
        { mark: "\u2717", html: "<strong>Non-sequential invoice numbers:</strong> Gaps in invoice numbering are a red flag in GST audits. Consequently, every invoice number in a financial year must follow without interruption." },
        { mark: "\u2717", html: "<strong>Omitting RCM declaration:</strong> Failing to state whether reverse charge applies leaves the buyer uncertain about their tax liability. Moreover, it may result in double tax payment." },
        { mark: "\u2717", html: "<strong>Missing IRN/QR code for eligible businesses:</strong> If you are above the e-invoicing threshold and omit the IRN, your invoice is legally invalid \u2014 regardless of how correct all other fields are." }
      ] },
      { type: "p", text: 'To calculate the exact CGST, SGST, and IGST amounts that must appear on your invoice, use our <a href="/">free GST calculator</a>. Additionally, for understanding which type of GST applies to your transaction, read our guide on <a href="/blog/cgst-sgst-igst-difference">CGST vs SGST vs IGST</a>. Furthermore, to understand how your buyer uses this invoice to claim credit, see our article on <a href="/blog/input-tax-credit-gst">Input Tax Credit under GST</a>.' },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 CGST Rules, 2017 (Rule 46)" },
      { type: "h2", text: "GST Invoice \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Is a digital signature mandatory on a GST invoice?", a: "Yes, unless the invoice is an e-invoice authenticated through the IRP \u2014 those are deemed digitally signed automatically. Manually issued invoices still need a physical or digital signature of the authorised signatory." },
        { q: "Can an invoice number be reused across financial years?", a: "Yes. Invoice numbering must be unique and sequential within a single financial year, but the series can reset at the start of a new financial year." },
        { q: "What is the penalty for not issuing an e-invoice when required?", a: "\u20B910,000 per invoice or 100% of the tax involved, whichever is higher \u2014 and the buyer cannot claim ITC against a non-compliant invoice." },
        { q: "Is a Bill of Supply the same as a Tax Invoice?", a: "No. A Bill of Supply is issued for exempt goods/services or by composition scheme dealers, and unlike a Tax Invoice, it does not show any GST amount because no tax is charged." }
      ] },
      { type: "cta", title: "Calculate the tax amounts for your invoice", text: "Enter your taxable value \u2014 get instant CGST, SGST, and IGST figures ready to fill into your invoice." }
    ]
  },
  {
    // unique: three-question "who pays" checker covering every landlord, tenant and property mix, with rupee amounts (rules checked 2026-12-24)
    slug: "gst-on-rent-who-pays",
    title: "GST on Rent: Who Pays It, the Landlord or the Tenant?",
    description: "Answer three questions to see whether GST applies to your rent, how much it is and who pays it. Covers shops, offices, flats, staff housing, hostels and PGs.",
    category: "Compliance",
    readTime: "6 min",
    date: "2026-12-24",
    updated: "2026-12-24",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Three things decide it: what the place is used for, whether the landlord is registered for GST, and whether the tenant is. Where GST applies, the rate is 18% of the rent." },
      { type: "rentCheck" },
      { type: "h2", text: "GST on Rent Chart for 2026" },
      { type: "table", headers: ["Property", "Landlord", "Tenant", "GST"], rows: [
        ["Shop, office, warehouse", "Registered", "Anyone", "18%, charged by the landlord"],
        ["Shop, office, warehouse", "Not registered", "Registered, regular scheme", "18%, paid by the tenant"],
        ["Shop, office, warehouse", "Not registered", "Composition scheme, or not registered", "None"],
        ["Home to live in", "Anyone", "Not registered", "None"],
        ["Home to live in", "Anyone", "Registered, including composition", "18%, paid by the tenant"],
        ["Home to live in", "Anyone", "Registered sole owner, renting personally for their own home", "None"],
        ["Home used for business", "Anyone", "Registered", "18%, paid by the tenant"],
        ["Home used for business", "Registered", "Not registered", "18%, charged by the landlord"],
        ["Home used for business", "Not registered", "Not registered", "None"]
      ] },
      { type: "p", text: '"Paid by the tenant" means <a href="/blog/reverse-charge-mechanism-gst">reverse charge</a>. The landlord gets the plain rent, and the tenant pays the 18% to the government.' },
      { type: "h2", text: "GST on Commercial Rent" },
      { type: "p", text: "A registered landlord adds 18% to the rent of a shop, office or warehouse. On \u20B980,000 a month the invoice is \u20B994,400: \u20B980,000 rent, \u20B97,200 CGST and \u20B97,200 SGST. The service code (SAC) is 997212." },
      { type: "p", text: "With an unregistered landlord, a registered tenant on the regular scheme has had to pay the tax since 10 October 2024. On the same \u20B980,000, the landlord receives \u20B980,000 and the tenant pays \u20B914,400 to the government. There is no minimum, so it applies to a \u20B95,000 storeroom too." },
      { type: "p", text: "Composition businesses were taken out of this rule from 16 January 2025." },
      { type: "h2", text: "GST on House Rent" },
      { type: "p", text: "If you rent a house or flat to live in and you are not registered for GST, there is no GST. The rent can be \u20B910,000 or \u20B93 lakh a month." },
      { type: "p", text: "That changes when the tenant is registered. Since 18 July 2022 a registered tenant pays 18% on a home, even if the landlord is a retired person with one flat. Composition businesses catch people out here, because the exclusion they have for shops does not cover homes. A shop on the composition scheme that rents a flat for \u20B925,000 pays \u20B94,500 a month and cannot claim it back." },
      { type: "h3", text: "You own a registered business and rent your own home" },
      { type: "p", text: "A sole proprietor pays no GST on the home they live in, as long as they rent it in their own name and the rent is not a business expense. This has been written into the rules since 1 January 2023. It does not cover a flat rented for staff or stock." },
      { type: "h2", text: "Flats Rented for Staff" },
      { type: "p", text: "When a registered company rents a flat for an employee, the company pays 18%. A \u20B930,000 flat costs it \u20B95,400 a month more." },
      { type: "p", text: "Claiming that back is less certain. A place used for work, such as a site office or a transit flat for staff on a job, is business use. A home given to an employee as a personal benefit may be blocked under Section 17(5). Ask your CA before the first claim and keep the reason on file." },
      { type: "h2", text: "Hostels and PGs" },
      { type: "p", text: "Hostels and paying guest rooms have had their own rule since 15 July 2024. A stay is exempt if it costs up to \u20B920,000 per person a month and lasts at least 90 days in a row. Both conditions must be met." },
      { type: "h2", text: "When a Landlord Has to Register for GST" },
      { type: "p", text: "The limit is \u20B920 lakh of turnover in a financial year, or \u20B910 lakh in Manipur, Mizoram, Nagaland and Tripura. \u20B920 lakh works out at about \u20B91.67 lakh a month." },
      { type: "p", text: "Turnover means everything you earn across India under one PAN, and exempt home rent counts. A landlord with \u20B915 lakh from shops and \u20B98 lakh from flats has \u20B923 lakh, which is over the limit. The GST is then due only on the shop rent. Someone whose only income is exempt home rent does not have to register, whatever the amount." },
      { type: "h2", text: "Deposits" },
      { type: "p", text: "A refundable security deposit carries no GST. If the landlord later sets it against unpaid rent, that amount is treated as rent and taxed the same way." },
      { type: "h2", text: "If You Are the Tenant Who Pays" },
      { type: "steps", items: [
        'Ask the landlord for a GSTIN. If they have one, <a href="/blog/gstin-format-verification-guide">check it on the GST portal</a> and keep a copy of the result.',
        "If they are not registered, write a self-invoice for the rent within 30 days, and a payment voucher when you pay.",
        "Report it in Table 3.1(d) of GSTR-3B. Composition businesses use Form CMP-08.",
        "Pay in cash. Your input tax credit balance cannot be used.",
        "If the place is used for your business and you are on the regular scheme, claim the credit in Table 4(A)(3)."
      ] },
      { type: "p", text: 'Missed a few months? The tax is still due with interest, and the <a href="/gst-interest-calculator/">interest calculator</a> gives the figure for each month.' },
      { type: "sourceLink", href: "https://www.taxmann.com/post/blog/gst-on-rent", label: "Taxmann \u2014 GST on rent, with the notification entries" },
      { type: "sourceLink", href: "https://gst.taxbykk.com/gst-library/centre-gst-law/cgst-notifications-rate/05-2022/", label: "Notification 05/2022-Central Tax (Rate) \u2014 homes rented to registered tenants" },
      { type: "sourceLink", href: "https://gst.taxbykk.com/gst-library/centre-gst-law/cgst-notifications-rate/09-2024/", label: "Notification 09/2024-Central Tax (Rate) \u2014 shops and offices with unregistered landlords" },
      { type: "sourceLink", href: "https://gst.taxbykk.com/gst-library/centre-gst-law/cgst-notifications-rate/07-2025/", label: "Notification 07/2025-Central Tax (Rate) \u2014 composition tenants excluded" },
      { type: "sourceLink", href: "https://gst.taxbykk.com/gst-library/centre-gst-law/cgst-notifications-rate/04-2024/", label: "Notification 04/2024-Central Tax (Rate) \u2014 hostels and long stays" },
      { type: "h2", text: "Questions About GST on Rent" },
      { type: "faq", items: [
        { q: "Is there GST on house rent for a salaried person?", a: "No. A home rented to live in is exempt when the tenant is not registered for GST, whatever the rent." },
        { q: "My landlord is not registered. Do I still pay GST on shop rent?", a: "Yes, if you are registered under the regular scheme. You pay 18% to the government yourself. Tenants on the composition scheme, or with no registration, do not." },
        { q: "Can I claim back the GST on my office rent?", a: "Usually yes, if you are on the regular scheme and use the office for business that is taxable. If you paid it yourself, pay in cash first and then claim it." },
        { q: "Did the GST on rent change in November 2026?", a: "No. The changes from 1 November 2026 left renting of property alone. The last change was in January 2025, for composition tenants." }
      ] },
      { type: "cta", title: "Need the CGST and SGST split?", text: "Enter the rent and choose 18%." }
    ]
  },
  {
    // unique: two-question reverse charge check + dated change table (checked 2026-12-24 against notifications 07/2019, 06/2024, 09/2024, 07/2025 and 04/2026-CT(Rate))
    slug: "reverse-charge-mechanism-gst",
    title: "Reverse Charge Mechanism Under GST \u2014 Complete Guide",
    description: "When the buyer pays GST instead of the seller: the goods and services on the reverse charge list, the scrap rule from 1 November 2026, and how to pay and claim it back.",
    category: "Compliance",
    readTime: "6 min",
    date: "2026-04-20",
    updated: "2026-12-24",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Under reverse charge, the buyer pays GST to the government and the seller charges none. It applies only to purchases the law names, and that list grew on 1 November 2026. Buying from an unregistered supplier does not trigger it by itself." },
      { type: "tldr", items: [
        "Reverse charge covers <strong>notified goods and services</strong>, <strong>services bought from abroad</strong>, and some purchases by <strong>real estate promoters</strong>.",
        "<strong>New from 1 November 2026:</strong> used cooking oil, plastic scrap, tyre scrap and e-waste bought from an unregistered seller.",
        "An ordinary purchase from an unregistered shop, designer or repair person has <strong>no reverse charge</strong>.",
        "You pay it <strong>in cash</strong>, not from your credit balance. You can usually claim it back as input tax credit afterwards."
      ] },
      { type: "h2", text: "Do You Have to Pay It? Two Questions" },
      { type: "steps", items: [
        "<strong>Is the item on the list below, or a service from a supplier outside India?</strong> If no, stop. There is no reverse charge, unless you are a real estate promoter.",
        "<strong>Do the supplier and the buyer match that row?</strong> Most rows depend on who is selling. Scrap counts only when the seller is unregistered. Security services count only when the supplier is not a company."
      ] },
      { type: "highlight", html: "Example: a registered shop pays \u20B950,000 to an unregistered interior designer. Interior design is not on the list, so the shop owes no GST under reverse charge. If the same shop rents its premises from an unregistered landlord for \u20B950,000 a month, rent is on the list, and the shop pays 18%, which is \u20B99,000 a month." },
      { type: "h2", text: "What Changed From 1 November 2026" },
      { type: "p", text: "Notification 04/2026-Central Tax (Rate), dated 27 October 2026, added four kinds of waste to the list. The buyer pays when the seller is unregistered and the buyer is registered. It does not matter how small the seller is. Metal scrap has worked this way since 10 October 2024." },
      { type: "table", headers: ["Goods", "HSN", "Usual GST rate", "Reverse charge since"], rows: [
        ["Used cooking oil", "1518", "5%", "1 November 2026"],
        ["Plastic waste and scrap", "3915", "18%", "1 November 2026"],
        ["Tyre waste and scrap", "4004", "5%", "1 November 2026"],
        ["Electrical and electronic waste", "8549", "18%", "1 November 2026"],
        ["Metal scrap", "72 to 81", "18%", "10 October 2024"]
      ] },
      { type: "p", text: "The notification changes who pays, not the rate, so check the rate for your exact product. Say a registered recycler buys plastic scrap for \u20B940,000 from an unregistered collector in the same state. The recycler pays 18%, or \u20B97,200: \u20B93,600 CGST and \u20B93,600 SGST." },
      { type: "p", text: "If the scrap seller is registered, reverse charge does not apply. The seller charges GST as usual, and a registered buyer must deduct 2% GST TDS when the contract is worth more than \u20B92.5 lakh." },
      { type: "h2", text: "Services on the Reverse Charge List" },
      { type: "p", text: "These are the ones most businesses meet. The full list also has entries for banks, insurers, publishers and property developers." },
      { type: "table", headers: ["Service", "Supplier", "Who pays the GST"], rows: [
        ["Legal services", "Advocate or firm of advocates", "The business that hires them"],
        ["Goods transport agency (GTA)", "GTA that has not chosen to charge GST itself", "The registered business, company or firm paying the freight"],
        ["Rent of shops, offices and other non-residential property", "Unregistered landlord", "Registered tenant, except one under the composition scheme"],
        ["Rent of a residential dwelling", "Any landlord", "Registered tenant"],
        ["Security guards", "Anyone other than a company", "Registered client, except one under the composition scheme"],
        ["Director's services to the company", "Director", "The company"],
        ["Sponsorship", "Anyone other than a company (since 16 January 2025)", "The company or partnership firm that sponsors"]
      ] },
      { type: "p", text: "A few farm goods are on the goods list too, such as raw cotton, tobacco leaves and unshelled cashew nuts bought from a farmer." },
      { type: "h2", text: "Buying From an Unregistered Supplier" },
      { type: "p", text: "Many guides still say every purchase from an unregistered supplier attracts reverse charge. That was the rule for a few months in 2017, and it was then suspended. Section 9(4) of the CGST Act now applies only to notified buyers. Those are real estate promoters who fall short of the minimum share they must buy from registered suppliers (Notification 07/2019)." },
      { type: "p", text: 'Scrap and commercial rent also depend on the seller being unregistered, but they are there because they are named on the list. For rent, the <a href="/blog/gst-on-rent-who-pays">rent checker</a> shows who pays in each case.' },
      { type: "h2", text: "Software and Services From Abroad" },
      { type: "p", text: "If your business buys a service from a supplier outside India, you pay IGST on it under reverse charge. Check the invoice before you pay anything extra. If it comes from the supplier's Indian company, with a GSTIN and GST on it, the tax has already been charged and reverse charge does not apply." },
      { type: "h2", text: "How to Pay It" },
      { type: "steps", items: [
        "If the supplier is unregistered, write a self-invoice within 30 days of receiving the goods or service. Registered suppliers send their own invoice.",
        "Work out the GST at the normal rate for that item.",
        "Report it in Table 3.1(d) of GSTR-3B.",
        "Pay it in cash. You cannot use your input tax credit balance for this.",
        "Claim the same amount as input tax credit if the purchase is for your business and not blocked under Section 17(5). Composition scheme businesses cannot claim it."
      ] },
      { type: "p", text: `For goods, the tax falls due from the earliest of three dates: the day you receive them, the day you pay, or the 31st day after the supplier's bill. If you pay late, <a href="/gst-interest-calculator/">work out the interest for the days you missed</a>.` },
      { type: "p", text: "Large businesses have one more step coming. From 1 January 2027, those with turnover above \u20B95 crore must also report these self-invoices on the e-invoice portal." },
      { type: "p", text: 'Use our <a href="/">GST calculator</a> for the amount, see <a href="/blog/cgst-sgst-igst-difference">whether it is CGST and SGST or IGST</a>, and read <a href="/blog/input-tax-credit-gst">how input tax credit works</a> before you claim it back.' },
      { type: "sourceLink", href: "https://gst.taxbykk.com/gst-library/centre-gst-law/cgst-notifications-rate/04-2026/", label: "Notification 04/2026-Central Tax (Rate) \u2014 four kinds of scrap added" },
      { type: "sourceLink", href: "https://gst.taxbykk.com/gst-library/centre-gst-law/cgst-notifications-rate/07-2019/", label: "Notification 07/2019-Central Tax (Rate) \u2014 promoters under Section 9(4)" },
      { type: "sourceLink", href: "https://knapadvisory.com/blog/gst-reverse-charge-rcm-list", label: "Full list of goods and services from 1 November 2026 (KNAP Advisory, chartered accountants)" },
      { type: "h2", text: "Reverse Charge Mechanism \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Is there reverse charge on every purchase from an unregistered dealer?", a: "No. That general rule was suspended in 2017. Reverse charge now applies only if the item is on the notified list, such as scrap or commercial rent, or if the buyer is a notified real estate promoter." },
        { q: "Can I pay reverse charge GST from my input tax credit balance?", a: "No. It has to be paid in cash. You can then claim the amount as input tax credit if the purchase is for your business and the credit is not blocked." },
        { q: "Do I pay GST if I rent a shop from an unregistered landlord?", a: "Yes, if you are registered under the regular scheme. Since 10 October 2024 the registered tenant pays 18% GST under reverse charge. Tenants under the composition scheme are excluded." },
        { q: "Does reverse charge apply to foreign software subscriptions?", a: "Yes, when the supplier is outside India. You pay IGST yourself. If the invoice comes from the supplier's Indian company and already shows GST, there is nothing more to pay." }
      ] },
      { type: "cta", title: "Work out the GST on a reverse charge purchase", text: "Enter the amount and rate to see CGST, SGST and IGST." }
    ]
  },
  {
    slug: "gst-composition-scheme",
    title: "GST Composition Scheme \u2014 Who Qualifies and How It Works",
    description: "The GST Composition Scheme lets small businesses pay a flat low rate instead of regular GST \u2014 eligibility, rates, restrictions, and whether it suits your business.",
    category: "Small Business",
    readTime: "5 min",
    date: "2026-04-20",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "India's GST system includes a simplified option specifically designed for small businesses \u2014 the Composition Scheme. Moreover, it offers a dramatically lower tax rate, reduced compliance, and quarterly instead of monthly filing. Furthermore, for small traders, manufacturers, and restaurants with mostly local customers, it can significantly reduce the administrative burden of GST." },
      { type: "tldr", items: [
        "The Composition Scheme lets eligible small businesses pay a <strong>flat 1%, 5%, or 6% of turnover</strong> instead of regular GST rates.",
        "Eligibility requires turnover below <strong>\u20B91.5 crore</strong> (\u20B975 lakh in special category states), or \u20B950 lakh for the service-provider variant.",
        "Composition dealers <strong>cannot collect GST from customers, issue tax invoices, or claim Input Tax Credit</strong>.",
        "The scheme is restricted to <strong>intra-state supplies only</strong> \u2014 and is completely barred for e-commerce sellers.",
        "Compliance drops from roughly <strong>25 annual filings to just 5</strong> \u2014 GSTR-4 annually plus quarterly CMP-08.",
        "It works best when most customers are <strong>B2C and don't need ITC</strong> \u2014 businesses with B2B buyers often do better on regular GST."
      ] },
      { type: "p", text: "However, the scheme comes with important restrictions that make it unsuitable for many businesses. Specifically, composition dealers cannot collect GST from customers, cannot issue tax invoices, and cannot claim input tax credit. Consequently, choosing between the Composition Scheme and regular GST requires careful analysis of your business model." },
      { type: "stat", num: "\u20B91.5 crore", label: "Annual turnover limit for traders and manufacturers to opt into the Composition Scheme (\u20B975 lakhs for special category states)" },
      { type: "h2", text: "What Is the GST Composition Scheme?" },
      { type: "p", text: "The Composition Scheme is an alternative to regular GST registration. Specifically, instead of calculating GST on every transaction and filing detailed returns monthly, a composition dealer pays a fixed percentage of their annual turnover as GST. Moreover, this rate is substantially lower than regular GST rates. Furthermore, the scheme is administered under Section 10 of the CGST Act." },
      { type: "h3", text: "Composition scheme GST rates by business type" },
      { type: "statGrid", items: [
        { n: "1%", l: "Manufacturers and traders (0.5% CGST + 0.5% SGST)" },
        { n: "5%", l: "Restaurants not serving alcohol" },
        { n: "6%", l: "Service providers under CGST Rule 7 (3% CGST + 3% SGST)" },
        { n: "Quarterly", l: "Filing frequency \u2014 vs monthly for regular GST dealers" }
      ] },
      { type: "h2", text: "Who Can Opt for the Composition Scheme?" },
      { type: "p", text: "Eligibility depends on both turnover thresholds and the nature of your business. Moreover, all conditions must be met simultaneously. Specifically, the key eligibility criteria are:" },
      { type: "checklist", items: [
        { mark: "\u2713", html: "<strong>Turnover below \u20B91.5 crore:</strong> Annual aggregate turnover must not exceed \u20B91.5 crore. Furthermore, for businesses in special category states (including northeastern states, Himachal Pradesh, and Uttarakhand), the limit is \u20B975 lakhs." },
        { mark: "\u2713", html: "<strong>Goods-based or restaurant business:</strong> Primarily available for traders, manufacturers, and restaurants. Moreover, a separate scheme under CGST Rule 7 extends a similar option to service providers with turnover below \u20B950 lakhs." },
        { mark: "\u2713", html: "<strong>Intra-state supplies only:</strong> Composition dealers can only supply within their home state. Consequently, businesses with regular interstate customers are ineligible." },
        { mark: "\u2713", html: "<strong>No e-commerce sales:</strong> If you sell through Amazon, Flipkart, Meesho, or any other e-commerce operator, you cannot opt for the Composition Scheme. Specifically, e-commerce platforms are required to collect TCS, which is incompatible with the composition mechanism." }
      ] },
      { type: "h2", text: "Who Is Excluded From the Composition Scheme?" },
      { type: "p", text: "Certain businesses are explicitly barred from the scheme regardless of turnover. Specifically, these include ice cream and pan masala manufacturers, producers of tobacco products, suppliers of goods not leviable to GST, suppliers who provide services other than restaurant services (in the standard scheme), and any business making inter-state supplies. Moreover, if any one business in a PAN has opted out of the scheme, all businesses under that PAN must also opt out. Consequently, composition dealers with multiple business verticals must plan carefully." },
      { type: "h2", text: "What Can Composition Dealers Not Do?" },
      { type: "p", text: "The simplicity of the Composition Scheme comes with significant trade-offs. Furthermore, these restrictions are deal-breakers for many business models. Consequently, understanding them before opting in is essential." },
      { type: "example", title: "What composition dealers cannot do", lines: [
        "<strong>Cannot collect GST from customers:</strong> The tax you pay is entirely from your own pocket \u2014 at 1% or 5% of turnover. Specifically, you cannot add GST to your invoice and collect it from buyers.",
        '<strong>Cannot issue a tax invoice:</strong> Instead, composition dealers issue a <strong>bill of supply</strong> which bears the words "Composition taxable person, not eligible to collect tax on supplies." As a result, your B2B customers cannot claim ITC on purchases from you.',
        "<strong>Cannot claim input tax credit:</strong> Composition dealers are ineligible for ITC on their purchases. Therefore, GST paid on inputs is simply a cost \u2014 it cannot be offset against any liability.",
        "<strong>Cannot make inter-state supplies:</strong> All sales must be within the state of registration. Moreover, even occasional inter-state orders disqualify you from the scheme retroactively."
      ] },
      { type: "h2", text: "How to Register for the Composition Scheme" },
      { type: "p", text: "Existing GST registrants can opt into the Composition Scheme at the beginning of a financial year by filing <strong>Form CMP-02</strong> on the GST portal. Specifically, the option must be exercised before the start of the financial year for which it is to apply. Furthermore, new registrants can choose the scheme at the time of initial GST registration." },
      { type: "p", text: "Importantly, opting into the scheme means filing <strong>GSTR-4</strong> \u2014 an annual return \u2014 instead of monthly GSTR-1 and GSTR-3B. Moreover, a quarterly challan (CMP-08) is filed to pay the tax. Consequently, total annual compliance filings reduce from approximately 25 returns to just 5 \u2014 a significant administrative simplification." },
      { type: "h2", text: "Composition Scheme vs Regular GST \u2014 Which Is Better for You?" },
      { type: "p", text: "The Composition Scheme is advantageous if your customers are primarily end consumers (B2C) who do not need ITC. Moreover, it suits businesses with high turnover but low input costs \u2014 since ITC is unavailable, the scheme works best when your input GST is minimal. Conversely, businesses with significant B2B customers who claim ITC will find that composition registration makes them unattractive as suppliers \u2014 losing customers who need tax invoices." },
      { type: "quote", text: "Rule of thumb: If more than 50% of your revenue comes from B2B customers who claim ITC, regular GST registration almost always serves you better than the Composition Scheme." },
      { type: "p", text: 'For calculating how much tax you would pay under regular GST versus the composition rate, use our <a href="/">GST calculator</a>. Additionally, if you are a service provider wondering about the \u20B950 lakh service composition scheme, see our guide on <a href="/blog/gst-for-freelancers-india">GST for freelancers and service providers</a>. Furthermore, for understanding what ITC you give up by opting in, read our full article on <a href="/blog/input-tax-credit-gst">Input Tax Credit under GST</a>.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 Composition Scheme (Form CMP-02)" },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 Section 10, CGST Act (Composition Levy)" },
      { type: "h2", text: "GST Composition Scheme \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is the turnover limit for the GST Composition Scheme?", a: "\u20B91.5 crore annual turnover for traders and manufacturers (\u20B975 lakhs in special category states), or \u20B950 lakhs for the service-provider variant under CGST Rule 7." },
        { q: "Can a composition dealer claim Input Tax Credit?", a: "No. Composition dealers cannot claim ITC on their purchases \u2014 GST paid on inputs is simply a cost that cannot be offset against any liability." },
        { q: "Can e-commerce sellers opt for the Composition Scheme?", a: "No. Any business selling through an e-commerce operator like Amazon, Flipkart, or Meesho is barred from the Composition Scheme regardless of turnover." },
        { q: "What returns does a composition dealer file?", a: "Composition dealers file an annual GSTR-4 return and a quarterly CMP-08 challan to pay tax \u2014 far fewer filings than the roughly 25 a regular GST dealer files annually." }
      ] },
      { type: "cta", title: "Compare your regular vs composition GST liability", text: "Enter your sale amount to see the regular GST figure \u2014 then compare it to 1% or 5% of your turnover under composition." }
    ]
  },
  {
    slug: "gst-on-ecommerce-india",
    title: "GST for Amazon & Flipkart Sellers 2025: Rates, Registration & Free Calculator",
    description: "Complete GST guide for Amazon & Flipkart sellers \u2014 mandatory registration, TCS deduction, GSTR-8 reconciliation, and a free GST calculator for instant calculations.",
    category: "E-Commerce",
    readTime: "6 min",
    date: "2026-04-20",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "If you sell products online through Amazon, Flipkart, Meesho, Myntra, or any other marketplace in India, GST has specific rules that apply only to e-commerce transactions. Moreover, these rules differ significantly from regular offline selling. Furthermore, non-compliance \u2014 even unintentionally \u2014 can result in blocked seller accounts, tax demands, and penalties that disrupt your business." },
      { type: "tldr", items: [
        "GST registration is <strong>mandatory for all e-commerce sellers</strong> in India \u2014 there is no turnover-based exemption, unlike offline businesses.",
        "Marketplaces deduct <strong>1% TCS</strong> (Tax Collected at Source) from every payout, which appears as a credit in your GST electronic cash ledger.",
        "Marketplaces like Amazon and Flipkart must file <strong>GSTR-8 monthly</strong>, and your TCS credit shows up in your GSTR-2B by the 10th of the next month.",
        "E-commerce sellers are <strong>explicitly barred</strong> from the GST Composition Scheme under Section 10(2) of the CGST Act.",
        "Reconciliation requires matching marketplace sales reports against <strong>GSTR-2B and GSTR-1</strong> across multiple states and rate slabs.",
        "Returns are handled through <strong>credit notes</strong>, which reverse the original output tax liability in the period they are issued."
      ] },
      { type: "p", text: "Additionally, the e-commerce GST framework involves a mechanism called Tax Collected at Source (TCS) that most new online sellers discover only when they notice money being deducted from their marketplace payouts. Consequently, understanding TCS \u2014 and how to reconcile it \u2014 is essential for every e-commerce seller on any Indian platform." },
      { type: "stat", num: "Mandatory", label: "GST registration for ALL e-commerce sellers in India \u2014 no turnover threshold exemption applies, unlike offline businesses" },
      { type: "h2", text: "Is GST Registration Mandatory for Amazon and Flipkart Sellers?" },
      { type: "p", text: "This is the single most important difference between online and offline selling under GST. Specifically, offline businesses below \u20B940 lakhs (goods) or \u20B920 lakhs (services) turnover are exempt from mandatory GST registration. However, e-commerce sellers are explicitly excluded from this exemption under Section 24 of the CGST Act. Consequently, even a seller with \u20B91 lakh annual turnover on Amazon must obtain GST registration before making their first sale." },
      { type: "p", text: "Furthermore, this rule applies across all platforms \u2014 Amazon India, Flipkart, Meesho, Nykaa, Myntra, Snapdeal, and any other marketplace. Moreover, it applies whether you are an individual selling handmade crafts or a business selling manufactured goods. As a result, the very first step before listing products on any marketplace is obtaining a GSTIN." },
      { type: "h2", text: "What Is TCS Under GST \u2014 and Why Are Marketplaces Deducting from Your Payout?" },
      { type: "p", text: "<strong>Tax Collected at Source (TCS)</strong> under GST is governed by Section 52 of the CGST Act. Specifically, every e-commerce operator \u2014 Amazon, Flipkart, Meesho \u2014 must deduct 1% TCS (0.5% CGST + 0.5% SGST for intra-state, or 1% IGST for inter-state) from every payment made to you. Moreover, this deduction happens automatically before the marketplace transfers your settlement amount." },
      { type: "example", title: "How TCS works on a \u20B910,000 sale", lines: [
        "<strong>Customer pays:</strong> \u20B910,000 (inclusive of GST) to Amazon at checkout.",
        "<strong>TCS deducted:</strong> 1% of net value = \u20B985 (approximately, after removing the GST component).",
        "<strong>Payout to seller:</strong> \u20B910,000 minus Amazon commission minus TCS minus other charges.",
        "<strong>Your benefit:</strong> The \u20B985 TCS appears as a <strong>credit in your GST electronic cash ledger</strong> \u2014 available to offset your GST liability. Consequently, TCS is not a loss \u2014 it is an advance tax credit."
      ] },
      { type: "h2", text: "Marketplace GST Obligations \u2014 What Amazon, Flipkart, and Meesho Must Do" },
      { type: "p", text: "E-commerce operators have their own GST compliance obligations. Specifically, every marketplace must register for GST across all states where it operates \u2014 regardless of turnover. Furthermore, they must file <strong>GSTR-8</strong> monthly, declaring all TCS collected from sellers and remitting it to the government. Additionally, they must provide sellers with a statement of TCS deductions, which feeds into the seller's GSTR-2B for reconciliation purposes." },
      { type: "p", text: "As a result, TCS deducted by your marketplace appears in your <strong>GSTR-2B</strong> by the 10th of the following month. Consequently, you can claim this credit in your GSTR-3B to reduce your net GST payable. Furthermore, if TCS credits exceed your GST liability for a period, you can claim a cash refund from the government \u2014 though this process requires filing a specific refund application." },
      { type: "h2", text: "How to Reconcile Your E-Commerce Sales for GST Filing" },
      { type: "p", text: "Most e-commerce sellers struggle with reconciliation because their sales involve multiple states, different GST rates across products, and marketplace deductions. Moreover, the volume of transactions makes manual reconciliation impractical. Consequently, a systematic approach is essential." },
      { type: "steps", items: [
        "Download your sales report from the marketplace. Specifically, Amazon's Seller Central and Flipkart's Seller Hub provide downloadable transaction reports with order-level GST details.",
        "Classify by state of buyer. Furthermore, each sale must be classified as intra-state (CGST+SGST) or inter-state (IGST) based on the delivery state versus your registered state.",
        "Reconcile with GSTR-2B. Specifically, check that TCS credits appearing in GSTR-2B match the TCS deductions shown in your marketplace settlement statements.",
        "Report in GSTR-1. Moreover, all sales must be declared invoice-by-invoice (or in aggregate for B2C sales below \u20B92.5 lakh per state) in GSTR-1 by the 11th of the following month.",
        "File GSTR-3B. Consequently, pay the net GST liability after offsetting ITC on purchases and TCS credits. Additionally, declare TCS credits claimed in the relevant table of GSTR-3B."
      ] },
      { type: "h2", text: "Can E-Commerce Sellers Use the Composition Scheme?" },
      { type: "p", text: "No. Explicitly, e-commerce sellers are barred from opting for the GST Composition Scheme under Section 10(2) of the CGST Act. Specifically, any business making supplies through an e-commerce operator \u2014 regardless of turnover \u2014 must be a regular GST registrant. Consequently, if you started as a composition dealer and want to start selling online, you must convert to regular GST registration first." },
      { type: "h2", text: "GST on Returns, Cancellations, and Refunds in E-Commerce" },
      { type: "p", text: "Returns are a significant volume event for e-commerce sellers. Specifically, when a customer returns an order, the original GST liability must be reversed. Moreover, this is handled through a <strong>credit note</strong> \u2014 issued by you (the seller) against the original tax invoice. Furthermore, the credit note reduces your output tax liability in the period it is issued. Consequently, returned goods should not lead to permanent GST costs if credit notes are raised correctly and within the same financial year." },
      { type: "p", text: 'For calculating GST on individual product listings at different rate slabs, use our <a href="/">free GST calculator</a>. Additionally, to understand why e-commerce sellers cannot use composition scheme, see our guide on the <a href="/blog/gst-composition-scheme">GST Composition Scheme</a>. Furthermore, for how to handle inter-state sales and the CGST/IGST classification, read our article on <a href="/blog/cgst-sgst-igst-difference">CGST vs SGST vs IGST</a>.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 e-commerce seller registration" },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 Section 52, CGST Act (TCS provisions)" },
      { type: "h2", text: "GST for E-Commerce Sellers \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Is GST registration mandatory for Amazon and Flipkart sellers?", a: "Yes, for every seller regardless of turnover. Unlike offline businesses, e-commerce sellers are excluded from the standard \u20B940 lakh / \u20B920 lakh registration exemption under Section 24 of the CGST Act." },
        { q: "What is TCS and why is it deducted from my payout?", a: "TCS (Tax Collected at Source) is 1% deducted by the marketplace from every payment to you under Section 52 of the CGST Act. It is not a loss \u2014 it appears as a credit in your GST electronic cash ledger to offset your GST liability." },
        { q: "Can e-commerce sellers use the GST Composition Scheme?", a: "No. Section 10(2) of the CGST Act explicitly bars any business selling through an e-commerce operator from opting for the Composition Scheme." },
        { q: "How do I reconcile TCS for GST filing?", a: "Check that TCS credits in your GSTR-2B match the deductions in your marketplace settlement statements, then claim the credit in GSTR-3B after reporting all sales in GSTR-1." }
      ] },
      { type: "cta", title: "Calculate GST on your product listings instantly", text: "Enter any product price \u2014 instant CGST, SGST, and IGST breakdown for all rate slabs. Free, no registration needed." }
    ]
  },
  {
    slug: "gst-vs-vat-global-comparison-statistics",
    title: "GST vs VAT Rates by Country: India vs the World (2026)",
    description: "GST and VAT rates by country in 2026, each linked to its tax authority: India 5/18/40%, UK 20%, Australia 10%, Singapore 9%, and the highest rate.",
    category: "GST Rates",
    readTime: "5 min",
    date: "2026-05-03",
    updated: "2026-10-12",
    author: "GST Calculator Team",
    body: [{ "type": "lead", "text": "GST and VAT are the same kind of tax: a tax on consumption, collected at each stage of the supply chain, with businesses claiming credit for the tax they paid on inputs. Most of the world calls it VAT; India, Australia, New Zealand, Singapore and Canada call it GST. What differs is the rate, and how many rates a country uses." }, { "type": "tldr", "items": ["<strong>GST and VAT work the same way.</strong> The name is mostly a local choice.", "India's GST since 22 September 2025 has <strong>two main rates, 5% and 18%</strong>, plus 40% on sin and luxury goods. The old 12% and 28% slabs are gone.", "Standard VAT rates in the OECD average about <strong>19%</strong>; Hungary's 27% is the highest in the world.", "The United States has no national VAT or GST; states charge their own sales taxes."] }, { "type": "h2", "text": "Is GST the same as VAT?" }, { "type": "p", "text": `Yes, in how it works. Both tax the value added at each step, and both let a registered business deduct the tax it paid on purchases (in India, that's <a href="/blog/input-tax-credit-gst/">input tax credit</a>). India's version has one twist: tax on a sale within a state is split into CGST and SGST, and a sale between states attracts IGST. See <a href="/blog/cgst-sgst-igst-difference/">CGST vs SGST vs IGST</a> for how that split works.` }, { "type": "h2", "text": "GST and VAT rates by country (2026)" }, { "type": "p", "text": "Standard rates, with the main reduced rates where they matter. Each row links to the tax authority or official source." }, { "type": "table", "headers": ["Country", "Tax", "Standard rate", "Source"], "rows": [["India", "GST", "5% / 18% (40% on sin and luxury goods)", '<a href="https://gstcouncil.gov.in/" target="_blank" rel="noopener noreferrer">GST Council (56th meeting, Sept 2025)</a>'], ["United Kingdom", "VAT", "20% (5% and 0% reduced rates)", '<a href="https://www.gov.uk/vat-rates" target="_blank" rel="noopener noreferrer">GOV.UK</a>'], ["Germany", "VAT", "19% (7% reduced)", '<a href="https://taxation-customs.ec.europa.eu/taxation/vat_en" target="_blank" rel="noopener noreferrer">European Commission</a>'], ["France", "VAT", "20% (10%, 5.5%, 2.1% reduced)", '<a href="https://taxation-customs.ec.europa.eu/taxation/vat_en" target="_blank" rel="noopener noreferrer">European Commission</a>'], ["Hungary", "VAT", "27%, the highest standard rate in the world", '<a href="https://taxation-customs.ec.europa.eu/taxation/vat_en" target="_blank" rel="noopener noreferrer">European Commission</a>'], ["Australia", "GST", "10%", '<a href="https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst" target="_blank" rel="noopener noreferrer">Australian Taxation Office</a>'], ["New Zealand", "GST", "15%", '<a href="https://www.ird.govt.nz/gst" target="_blank" rel="noopener noreferrer">Inland Revenue NZ</a>'], ["Singapore", "GST", "9% (since 1 Jan 2024)", '<a href="https://www.iras.gov.sg/taxes/goods-services-tax-(gst)" target="_blank" rel="noopener noreferrer">IRAS</a>'], ["Canada", "GST / HST", "5% GST; 13\u201315% HST in some provinces", '<a href="https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html" target="_blank" rel="noopener noreferrer">Canada Revenue Agency</a>'], ["Japan", "Consumption tax", "10% (8% on food)", '<a href="https://www.nta.go.jp/english/taxes/consumption_tax/index.htm" target="_blank" rel="noopener noreferrer">National Tax Agency Japan</a>'], ["UAE", "VAT", "5%", '<a href="https://tax.gov.ae/en/taxes/Vat.aspx" target="_blank" rel="noopener noreferrer">UAE Federal Tax Authority</a>'], ["United States", "None nationally", "State sales taxes instead", "\u2014"]] }, { "type": "p", "text": "Rates checked October 2026. Countries change rates, so confirm with the linked source before relying on a figure for a filing." }, { "type": "h2", "text": "How India's GST changed in September 2025" }, { "type": "p", "text": `The GST Council's 56th meeting (3 September 2025) replaced India's four main slabs of 5%, 12%, 18% and 28% with two: 5% for essentials and 18% as the standard rate. A separate 40% rate applies to a short list of sin and luxury goods such as tobacco and high-end cars. The new rates took effect on 22 September 2025. Our <a href="/blog/new-gst-rate-slab-list-2025-26/">GST rate slab list</a> covers which goods moved where.` }, { "type": "p", "text": "That brings India closer to the global pattern. Most VAT countries run one standard rate and one or two reduced rates; India now does the same, with one extra rate for demerit goods." }, { "type": "h2", "text": "Which country has the highest GST or VAT?" }, { "type": "p", "text": "Hungary, with a 27% standard VAT rate. Several Nordic countries follow at 25%. At the other end, the UAE charges 5% and Canada's federal GST is 5%, though provinces that use HST bring the combined rate to 13\u201315%." }, { "type": "sourceLink", "href": "https://www.oecd.org/en/publications/consumption-tax-trends-2024_dcd4dd36-en", "label": "OECD Consumption Tax Trends 2024" }, { "type": "h2", "text": "Which countries don't have GST or VAT?" }, { "type": "p", "text": "The United States is the largest economy without one; it relies on state and local sales taxes, which are charged only at the final sale. Malaysia is a notable switch in the other direction: it introduced GST in 2015 and replaced it with a sales and services tax in 2018." }, { "type": "faq", "items": [{ "q": "Is GST the same as VAT?", "a": "In how it works, yes. Both tax value added at each stage and allow credit for tax paid on inputs. India, Australia, New Zealand, Singapore and Canada call it GST; most other countries call it VAT." }, { "q": "What are India's GST rates now?", "a": "Since 22 September 2025, 5% and 18%, plus 40% on sin and luxury goods. The 12% and 28% slabs were removed by the GST Council's 56th meeting." }, { "q": "Which country has the highest VAT rate?", "a": "Hungary, at 27%." }, { "q": "How does India's GST compare with the UK's VAT?", "a": "The UK has a single 20% standard rate with 5% and 0% reduced rates. India's standard rate is lower at 18%, with 5% for essentials and 40% for a short list of demerit goods." }] }]
  },
  {
    slug: "zoho-vs-tally-gst-calculator",
    title: "Zoho vs Tally GST Calculator: Side-by-Side Comparison 2026 (Pricing, Features)",
    description: "Zoho Books (\u20B9899/mo) vs Tally Prime (\u20B918,000+) for GST: features, accuracy, and compliance filing compared. Plus a free browser-based calculator with no login needed.",
    category: "Comparison",
    readTime: "5 min",
    date: "2026-05-03",
    updated: "2026-07-11",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Choosing between Zoho and Tally for GST calculation can be confusing. Both tools are widely used in India. However, their approach to GST calculations differs significantly." },
      { type: "tldr", items: [
        "<strong>Zoho</strong> is cloud-based, requires minimal setup, and is best suited for freelancers and small businesses.",
        "<strong>Tally</strong> is a complete accounting system with offline support, detailed reporting, and inventory integration.",
        "Zoho automatically updates GST rates; Tally requires manual updates in some cases.",
        "Tally excels at financial reporting; Zoho is faster for quick invoicing.",
        "A standalone calculator like gstcalculator.me gives instant GST figures without setup or login."
      ] },
      { type: "image", src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f", alt: "GST accounting tools" },
      { type: "p", text: "The debate around <strong>Zoho GST Calculator vs Tally GST Calculator</strong> is common among Indian business owners. Many SMEs rely on accurate GST calculations daily. Therefore, choosing the right tool directly impacts compliance and efficiency." },
      { type: "h2", text: "Why Compare Zoho and Tally for GST?" },
      { type: "p", text: "Zoho and Tally are two of the most widely used platforms for GST calculation and accounting in India, but they take very different approaches \u2014 Zoho offers cloud-based simplicity for quick GST tasks, while Tally provides deep, offline-capable accounting integration suited to larger compliance workflows." },
      { type: "h2", text: "Zoho vs Tally for GST 2025: Full Feature & Cost Comparison" },
      { type: "p", text: "The comparison focuses on usability, accuracy, and integration. Zoho offers cloud-based simplicity. Meanwhile, Tally provides deep accounting integration." },
      { type: "h3", text: "Zoho GST Calculator overview" },
      { type: "p", text: "Zoho GST tools are part of Zoho Books. They are web-based and easy to access. Additionally, they are ideal for freelancers and small businesses." },
      { type: "p", text: 'Zoho allows quick GST calculations without complex setup. For example, you can calculate GST instantly via <a href="https://gstcalculator.me">our GST calculator tool at gstcalculator.me</a>.' },
      { type: "h3", text: "Tally GST Calculator overview" },
      { type: "p", text: "Tally is a full accounting software. It includes GST features within its system. However, it requires installation and training." },
      { type: "p", text: `You can explore Tally's official features here: <a href="https://tallysolutions.com/gst/" target="_blank" rel="noopener">Tally GST</a>. Additionally, Zoho's GST capabilities are explained here: <a href="https://www.zoho.com/in/books/gst/" target="_blank" rel="noopener">Zoho Books GST</a>.` },
      { type: "h2", text: "Zoho GST Calculator vs Tally GST Calculator: Which is easier?" },
      { type: "image", src: "https://images.unsplash.com/photo-1454165205744-3b78555e5572", alt: "Ease of use business tools" },
      { type: "p", text: "Ease of use is critical for small business owners. Zoho wins in simplicity. However, Tally offers depth for experienced accountants." },
      { type: "p", text: "Zoho requires minimal setup. Therefore, beginners can start quickly. Tally, on the other hand, has a learning curve." },
      { type: "highlight", html: "Zoho is best for simplicity. Tally is better for advanced accounting workflows." },
      { type: "p", text: 'Additionally, if you only need quick GST numbers, tools like <a href="https://gstcalculator.me">gstcalculator.me GST calculator</a> are faster.' },
      { type: "h2", text: "Zoho GST Calculator vs Tally GST Calculator: Features comparison" },
      { type: "image", src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71", alt: "Data comparison chart" },
      { type: "p", text: "Both tools offer GST calculation, but their features differ. Therefore, understanding these differences is essential." },
      { type: "table", headers: ["Feature", "Zoho", "Tally"], rows: [
        ["Deployment", "Cloud-based", "Desktop/offline (with cloud add-on)"],
        ["Setup time", "Minutes", "Requires installation & training"],
        ["GST rate updates", "Automatic", "Manual in some cases"],
        ["Inventory integration", "Limited", "Deep integration"],
        ["Financial reporting", "Basic", "Advanced"],
        ["Best for", "Freelancers, small businesses", "SMEs with accounting teams"]
      ] },
      { type: "p", text: "For example, Zoho automatically updates GST rates. Meanwhile, Tally requires manual updates in some cases." },
      { type: "p", text: "Furthermore, Tally excels in financial reporting. Zoho, however, is better for quick invoicing." },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 official GST reference" },
      { type: "h2", text: "Zoho GST Calculator vs Tally GST Calculator for small businesses" },
      { type: "image", src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f", alt: "Small business team" },
      { type: "p", text: "Small businesses need speed and accuracy. Therefore, the right tool depends on business size." },
      { type: "p", text: "Freelancers prefer Zoho. It is simple and accessible anywhere. However, SMEs with accounting teams often prefer Tally." },
      { type: "p", text: 'You can also explore <a href="/blog/how-to-calculate-gst">GST calculation guide</a> and <a href="/blog/input-tax-credit-gst">input tax credit explained</a> for deeper understanding.' },
      { type: "h2", text: "Zoho GST Calculator vs Tally GST Calculator: Which is more accurate?" },
      { type: "p", text: "Both tools are accurate when configured correctly. However, user input matters." },
      { type: "p", text: "Zoho reduces manual errors. Therefore, it is safer for beginners. Tally depends more on user expertise." },
      { type: "p", text: 'Additionally, using a dedicated calculator like <a href="https://gstcalculator.me">gstcalculator.me</a> ensures instant and accurate results without setup.' },
      { type: "cta", title: "Need instant GST calculation?", text: "Try GST Calculator Now" },
      { type: "h2", text: "Final verdict: Zoho GST Calculator vs Tally GST Calculator" },
      { type: "p", text: "The choice depends on your business needs. Zoho is ideal for simplicity. Tally is best for full accounting control." },
      { type: "p", text: "However, if your goal is quick GST calculation, standalone tools are better. They eliminate complexity and save time." },
      { type: "p", text: "Therefore, many businesses combine both approaches. They use accounting software and quick calculators together." },
      { type: "p", text: `Before settling on Zoho or Tally, it helps to understand exactly where Zoho's login walls kick in \u2014 our guide on <a href="/blog/zoho-books-gst-calculator-login-required">when Zoho GST calculator requires login</a> maps this precisely. If you're still evaluating whether Zoho's free tier is genuinely free, see <a href="/blog/is-zoho-gst-calculator-free">is Zoho GST calculator free</a> for the full tier breakdown. And if TaxAdda is also on your shortlist, the <a href="/blog/cleartax-vs-taxadda-gst-calculator/">ClearTax vs TaxAdda comparison</a> covers the free-alternative angle.` },
      { type: "h2", text: "Zoho vs Tally for GST \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Which is easier to set up, Zoho or Tally for GST?", a: "Zoho is easier to set up \u2014 it's cloud-based and requires minimal configuration, while Tally requires installation and a learning curve." },
        { q: "Does Zoho or Tally update GST rates automatically?", a: "Zoho automatically updates GST rates, while Tally may require manual updates in some cases." },
        { q: "Which tool is better for small businesses and freelancers?", a: "Freelancers generally prefer Zoho for its simplicity and accessibility anywhere, while SMEs with dedicated accounting teams often prefer Tally for its reporting depth." },
        { q: "Is there a faster alternative for just calculating GST?", a: "Yes. A standalone tool like gstcalculator.me provides instant GST calculations without any setup, login, or software installation." }
      ] }
    ]
  },
  {
    slug: "cleartax-vs-zoho-gst-calculator",
    title: "ClearTax vs Zoho GST Calculator 2026: Which Is Free? (Honest Comparison)",
    description: "ClearTax vs Zoho for GST in 2026. Both have limits. gstcalculator.me is 100% free, no account needed. Full comparison with current features.",
    category: "Comparison",
    readTime: "5 min",
    date: "2026-05-03",
    updated: "2026-07-17",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Indian businesses often compare ClearTax and Zoho for GST calculations. Both tools are popular. However, their use cases differ more than most people realise." },
      { type: "tldr", items: [
        "<strong>ClearTax</strong> offers a fast, no-login GST calculator ideal for quick, one-off calculations.",
        "<strong>Zoho</strong> integrates GST within Zoho Books for full invoicing and accounting workflows.",
        "ClearTax minimizes setup; Zoho requires account creation but automates GST rate updates.",
        "Freelancers tend to prefer ClearTax; SMEs with accounting needs tend to prefer Zoho.",
        "A standalone tool like gstcalculator.me gives instant CGST/SGST splits with zero setup."
      ] },
      { type: "image", src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f", alt: "GST tools India" },
      { type: "p", text: "The comparison of <strong>ClearTax GST Calculator vs Zoho GST Calculator</strong> is highly relevant today. Businesses need fast and accurate GST computation. Therefore, choosing the right tool affects compliance and efficiency." },
      { type: "h2", text: "Why Compare ClearTax and Zoho for GST?" },
      { type: "p", text: "ClearTax and Zoho both calculate GST accurately, but ClearTax is a lightweight standalone calculator for instant results, while Zoho's GST tools live inside a broader accounting and invoicing platform \u2014 making the right choice dependent on whether you need a quick number or a full bookkeeping workflow." },
      { type: "h2", text: "ClearTax vs Zoho 2025: Which Tool Saves You More Time?" },
      { type: "p", text: "This comparison focuses on usability, features, and accessibility. ClearTax provides a simple standalone calculator. Meanwhile, Zoho integrates GST within a broader accounting system." },
      { type: "h3", text: "ClearTax GST Calculator overview" },
      { type: "p", text: "ClearTax offers a quick web-based GST calculator. It is designed for instant results. Additionally, it works well for freelancers and small businesses." },
      { type: "p", text: 'You can explore it here: <a href="https://cleartax.in/s/gst-calculator" target="_blank" rel="noopener">ClearTax GST Calculator</a>. Furthermore, it requires no login or setup.' },
      { type: "h3", text: "Zoho GST Calculator overview" },
      { type: "p", text: "Zoho's GST functionality is part of Zoho Books. It integrates with invoicing and accounting. However, it requires account setup." },
      { type: "p", text: 'Learn more here: <a href="https://www.zoho.com/in/books/gst/" target="_blank" rel="noopener">Zoho Books GST</a>. Additionally, it is ideal for businesses needing full accounting support.' },
      { type: "h2", text: "ClearTax GST Calculator vs Zoho GST Calculator: Which is easier?" },
      { type: "image", src: "https://images.unsplash.com/photo-1454165205744-3b78555e5572", alt: "Ease of software use" },
      { type: "p", text: "Ease of use matters for daily operations. ClearTax is extremely simple. However, Zoho offers deeper features." },
      { type: "p", text: "ClearTax allows instant calculations. Therefore, users get results within seconds. Zoho, on the other hand, requires navigation within its system." },
      { type: "highlight", html: "ClearTax is best for quick calculations. Zoho is better for integrated workflows." },
      { type: "p", text: 'Additionally, for instant GST values, you can enter your amount using <a href="https://gstcalculator.me">gstcalculator.me calculator</a> without setup.' },
      { type: "h2", text: "ClearTax GST Calculator vs Zoho GST Calculator: Feature comparison" },
      { type: "image", src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71", alt: "Data comparison" },
      { type: "p", text: "Both tools calculate GST correctly. However, their features differ significantly." },
      { type: "table", headers: ["Feature", "ClearTax", "Zoho"], rows: [
        ["Login required", "No", "Yes"],
        ["Interface", "Simple, single-purpose", "Full accounting suite"],
        ["GST rate updates", "Manual", "Automatic"],
        ["Invoicing & reports", "Not included", "Included"],
        ["Best for", "Quick one-off calculations", "Ongoing accounting workflows"]
      ] },
      { type: "p", text: "For example, ClearTax focuses on calculation only. Meanwhile, Zoho handles invoices and reports." },
      { type: "p", text: "Furthermore, Zoho updates GST changes automatically. ClearTax keeps things lightweight and fast." },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 official GST reference" },
      { type: "h2", text: "ClearTax GST Calculator vs Zoho GST Calculator for SMEs" },
      { type: "image", src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f", alt: "Small business India" },
      { type: "p", text: "Small businesses need efficiency and accuracy. Therefore, tool choice depends on workflow complexity." },
      { type: "p", text: "Freelancers often prefer ClearTax. It is quick and easy. However, SMEs with accounting teams prefer Zoho." },
      { type: "p", text: 'Additionally, understanding GST fundamentals helps. For example, read <a href="/blog/how-to-calculate-gst">GST calculation guide</a> and <a href="/blog/input-tax-credit-gst">input tax credit explained</a>.' },
      { type: "h2", text: "ClearTax GST Calculator vs Zoho GST Calculator: Accuracy and reliability" },
      { type: "p", text: "Both tools are reliable when used correctly. However, input accuracy is critical." },
      { type: "p", text: "ClearTax minimizes complexity. Therefore, it reduces errors. Zoho depends on proper configuration." },
      { type: "p", text: 'Additionally, standalone tools like <a href="https://gstcalculator.me">gstcalculator.me GST calculator</a> provide instant and accurate results without setup.' },
      { type: "cta", title: "Want faster GST calculations without complexity?", text: "Try GST Calculator Now" },
      { type: "h2", text: "Final verdict: ClearTax GST Calculator vs Zoho GST Calculator" },
      { type: "p", text: "The best tool depends on your needs. ClearTax is perfect for quick calculations. Zoho is better for full accounting workflows." },
      { type: "p", text: "However, many businesses use both approaches. They combine accounting software with quick calculators." },
      { type: "p", text: "Therefore, choosing flexibility often works best. Use the right tool for the right task." },
      { type: "p", text: `If you're evaluating Zoho specifically, our deep-dive on <a href="/blog/zoho-books-gst-calculator-login-required">when Zoho GST calculator requires login</a> maps out exactly where the free experience ends and the account walls start. And if TaxAdda is also in your shortlist, the <a href="/blog/cleartax-vs-taxadda-gst-calculator/">ClearTax vs TaxAdda comparison</a> covers the free-tier differences in detail.` },
      { type: "h2", text: "ClearTax vs Zoho for GST \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Do I need to log in to use ClearTax's GST calculator?", a: "No. ClearTax's GST calculator works without login or setup, making it ideal for quick, one-off calculations." },
        { q: "Does Zoho update GST rates automatically?", a: "Yes. Zoho automatically updates GST rates within Zoho Books, reducing manual maintenance." },
        { q: "Which tool is better for freelancers?", a: "Freelancers often prefer ClearTax for its speed and simplicity, since it requires no setup and delivers instant results." },
        { q: "Is there a faster alternative for instant GST values?", a: "Yes. Standalone tools like gstcalculator.me provide instant and accurate GST results without any account setup." },
        { q: "Is ClearTax GST calculator really free in 2026?", a: "Yes \u2014 ClearTax's standalone calculator requires no login and no payment. Both ClearTax and gstcalculator.me are fully free for calculation. Zoho's free tier caps out at \u20B925 lakh revenue and requires account setup." },
        { q: "Does Zoho GST calculator work without creating an account?", a: `The basic three-field calculator on Zoho's website works without login. However, saving results, generating invoices, or validating GSTINs requires a Zoho Books account. See our <a href="/blog/zoho-books-gst-calculator-login-required">full guide on Zoho login requirements</a> for the complete breakdown.` }
      ] }
    ]
  },
  {
    slug: "tally-vs-cleartax-gst-calculator",
    title: "Tally GST Calculator vs ClearTax GST Calculator",
    description: "Tally GST Calculator vs ClearTax GST Calculator explained clearly. Compare features, ease, and accuracy to choose the best GST tool for your business.",
    category: "Comparison",
    readTime: "5 min",
    date: "2026-05-03",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Choosing between Tally and ClearTax for GST calculations is a common dilemma. Both tools serve different needs. However, selecting the right one can simplify your entire workflow." },
      { type: "tldr", items: [
        "<strong>Tally</strong> is a complete accounting system handling invoicing, inventory, and reporting.",
        "<strong>ClearTax</strong> is a fast, no-login standalone GST calculator for instant results.",
        "Tally is widely used by chartered accountants for detailed financial workflows.",
        "ClearTax minimizes complexity and reduces input errors for quick calculations.",
        "Many businesses use both \u2014 Tally for accounting, ClearTax-style tools for fast checks."
      ] },
      { type: "image", src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f", alt: "GST software comparison" },
      { type: "p", text: "The comparison of <strong>Tally GST Calculator vs ClearTax GST Calculator</strong> matters for Indian businesses today. GST compliance requires accuracy and speed. Therefore, using the right tool can reduce errors and save time." },
      { type: "h2", text: "Tally GST Calculator vs ClearTax GST Calculator: What's the difference?" },
      { type: "p", text: "The core difference lies in functionality and usage. Tally is a complete accounting software. Meanwhile, ClearTax offers a quick standalone GST calculator." },
      { type: "h3", text: "Tally GST Calculator overview" },
      { type: "p", text: "Tally integrates GST within its accounting ecosystem. It handles invoicing, inventory, and reporting. Additionally, it is widely used by chartered accountants." },
      { type: "p", text: 'Learn more about Tally here: <a href="https://tallysolutions.com/gst/" target="_blank" rel="noopener">Tally GST features</a>. Furthermore, it supports detailed financial workflows.' },
      { type: "h3", text: "ClearTax GST Calculator overview" },
      { type: "p", text: "ClearTax provides a simple GST calculator online. It requires no setup or installation. Therefore, it is ideal for quick calculations." },
      { type: "p", text: 'Explore it here: <a href="https://cleartax.in/s/gst-calculator" target="_blank" rel="noopener">ClearTax GST Calculator</a>. Additionally, it works instantly in the browser.' },
      { type: "h2", text: "Tally GST Calculator vs ClearTax GST Calculator: Which is easier to use?" },
      { type: "image", src: "https://images.unsplash.com/photo-1454165205744-3b78555e5572", alt: "Ease of use software" },
      { type: "p", text: "Ease of use depends on your needs. ClearTax is simple and fast. However, Tally is more complex." },
      { type: "p", text: "ClearTax allows instant GST calculations. Therefore, beginners can use it easily. Tally, on the other hand, requires training." },
      { type: "highlight", html: "ClearTax suits quick calculations. Tally is better for accounting-heavy workflows." },
      { type: "p", text: 'Additionally, you can calculate GST instantly by entering your values at <a href="https://gstcalculator.me">gstcalculator.me</a>.' },
      { type: "h2", text: "Tally GST Calculator vs ClearTax GST Calculator: Feature comparison" },
      { type: "image", src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71", alt: "Feature comparison chart" },
      { type: "p", text: "Both tools calculate GST accurately. However, their features differ significantly." },
      { type: "table", headers: ["Feature", "Tally", "ClearTax"], rows: [
        ["Deployment", "Desktop accounting software", "Web-based calculator"],
        ["Login required", "Yes (license/setup)", "No"],
        ["Inventory & reports", "Full integration", "Not included"],
        ["Learning curve", "Moderate to high", "Minimal"],
        ["Best for", "Compliance-heavy accounting", "Fast, one-off calculations"]
      ] },
      { type: "p", text: "For example, Tally generates financial statements. Meanwhile, ClearTax focuses on quick GST computation." },
      { type: "p", text: "Furthermore, Tally is better for compliance management. ClearTax is ideal for fast decision-making." },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 official GST reference" },
      { type: "h2", text: "Tally GST Calculator vs ClearTax GST Calculator for freelancers and SMEs" },
      { type: "image", src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f", alt: "Freelancers working" },
      { type: "p", text: "Freelancers prefer simplicity. Therefore, ClearTax works well for them. SMEs often need accounting features, so Tally becomes useful." },
      { type: "p", text: 'Additionally, understanding GST basics is important. For example, read <a href="/blog/how-to-calculate-gst">GST calculation guide</a> and <a href="/blog/input-tax-credit-gst">input tax credit explained</a>.' },
      { type: "h2", text: "Tally GST Calculator vs ClearTax GST Calculator: Accuracy and reliability" },
      { type: "p", text: "Both tools provide accurate GST values. However, correct input is essential." },
      { type: "p", text: "ClearTax reduces complexity. Therefore, it minimizes errors. Tally depends on correct configuration." },
      { type: "p", text: 'Additionally, standalone tools like <a href="https://gstcalculator.me">gstcalculator.me GST calculator</a> offer quick and reliable results.' },
      { type: "cta", title: "Need quick and accurate GST calculations?", text: "Use GST Calculator Now" },
      { type: "h2", text: "Tally GST Calculator vs ClearTax GST Calculator: Final verdict" },
      { type: "p", text: "The choice depends on your workflow. ClearTax is perfect for quick calculations. Tally is better for full accounting." },
      { type: "p", text: "However, many businesses use both tools together. They combine accounting systems with quick calculators." },
      { type: "p", text: "Therefore, flexibility often provides the best results for Indian businesses." },
      { type: "h2", text: "Tally vs ClearTax for GST \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is the core difference between Tally and ClearTax for GST?", a: "Tally is a complete accounting software handling invoicing, inventory, and reporting, while ClearTax is a standalone GST calculator focused purely on quick calculations." },
        { q: "Do I need to install anything to use ClearTax?", a: "No. ClearTax's GST calculator works instantly in the browser with no installation or login required." },
        { q: "Is Tally better for chartered accountants?", a: "Yes. Tally is widely used by chartered accountants because it supports detailed financial workflows and reporting that standalone calculators don't offer." },
        { q: "Which tool should freelancers use?", a: "Freelancers generally prefer ClearTax for its simplicity, while SMEs needing accounting features tend to use Tally." }
      ] }
    ]
  },
  {
    slug: "gstcalculator-net-vs-gstcalculator-app",
    title: "gstcalculator.net vs gstcalculator.app",
    description: "gstcalculator.net vs gstcalculator.app compared in detail. Discover accuracy, usability, and speed to choose the best GST calculator for your business.",
    category: "Comparison",
    readTime: "5 min",
    date: "2026-05-03",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Free GST calculators are widely used by Indian businesses today. However, not all tools perform equally well. Choosing the right one can improve both speed and accuracy." },
      { type: "tldr", items: [
        "<strong>gstcalculator.net</strong> focuses on simplicity and fast, distraction-free GST results.",
        "<strong>gstcalculator.app</strong> offers a more modern interface with additional calculation features.",
        "Both tools use standard GST formulas, so accuracy depends mainly on correct input.",
        "Freelancers tend to prefer the faster, simpler option; SMEs may want more features.",
        "A clean-interface calculator like gstcalculator.me reduces input mistakes."
      ] },
      { type: "image", src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f", alt: "GST calculator tools" },
      { type: "p", text: "The debate around <strong>gstcalculator.net vs gstcalculator.app</strong> is growing among freelancers and SMEs. Both tools offer quick GST calculations. Therefore, understanding their differences is essential before relying on them." },
      { type: "h2", text: "gstcalculator.net vs gstcalculator.app: What do these tools offer?" },
      { type: "p", text: "Both tools provide GST calculations for inclusive and exclusive values. However, their design and functionality differ." },
      { type: "h3", text: "gstcalculator.net overview" },
      { type: "p", text: "This platform focuses on simplicity. It provides instant GST results without distractions. Additionally, it is widely used for quick checks." },
      { type: "p", text: 'Explore it here: <a href="https://gstcalculator.net" target="_blank" rel="noopener">gstcalculator.net</a>. Furthermore, it works across devices easily.' },
      { type: "h3", text: "gstcalculator.app overview" },
      { type: "p", text: "This tool offers a modern interface. It includes additional calculation features. However, it may feel slightly heavier." },
      { type: "p", text: 'Visit here: <a href="https://gstcalculator.app" target="_blank" rel="noopener">gstcalculator.app</a>. Additionally, it supports multiple GST scenarios.' },
      { type: "h2", text: "gstcalculator.net vs gstcalculator.app: Which is more accurate?" },
      { type: "image", src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71", alt: "Accuracy comparison" },
      { type: "p", text: "Accuracy is critical in GST calculation. Both tools use standard GST formulas. Therefore, results should match when inputs are correct." },
      { type: "p", text: "However, interface design can affect errors. For instance, confusing layouts may lead to wrong inputs." },
      { type: "table", headers: ["Feature", "gstcalculator.net", "gstcalculator.app"], rows: [
        ["Interface", "Minimal, distraction-free", "Modern, feature-rich"],
        ["Load speed", "Very fast", "Slightly heavier"],
        ["Scenarios supported", "Basic inclusive/exclusive", "Multiple GST scenarios"],
        ["Best for", "Quick checks", "Users wanting more options"]
      ] },
      { type: "highlight", html: "Accuracy depends more on input correctness than the tool itself." },
      { type: "p", text: 'Additionally, using a clean interface like <a href="https://gstcalculator.me">gstcalculator.me calculator</a> reduces mistakes.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 official GST reference" },
      { type: "h2", text: "gstcalculator.net vs gstcalculator.app: Ease of use and speed" },
      { type: "image", src: "https://images.unsplash.com/photo-1454165205744-3b78555e5572", alt: "Ease of use" },
      { type: "p", text: "Ease of use matters for daily operations. gstcalculator.net is extremely fast. However, gstcalculator.app provides more features." },
      { type: "p", text: "For example, gstcalculator.net loads quickly. Meanwhile, gstcalculator.app offers more options but slightly slower navigation." },
      { type: "p", text: "Additionally, if speed matters most, lightweight tools are better. Therefore, many users prefer simpler calculators." },
      { type: "h2", text: "gstcalculator.net vs gstcalculator.app for freelancers and SMEs" },
      { type: "image", src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f", alt: "Freelancers working" },
      { type: "p", text: "Freelancers need quick results. Therefore, gstcalculator.net is often preferred. SMEs, however, may want more features." },
      { type: "p", text: 'Additionally, understanding GST basics is important. For example, check <a href="/blog/how-to-calculate-gst">GST calculation guide</a> and <a href="/blog/input-tax-credit-gst">input tax credit explained</a>.' },
      { type: "h2", text: "gstcalculator.net vs gstcalculator.app: Which tool should you choose?" },
      { type: "p", text: "The choice depends on your workflow. If you want speed, choose gstcalculator.net. However, if you need features, gstcalculator.app is useful." },
      { type: "p", text: "Additionally, many users combine tools. They use one for speed and another for flexibility." },
      { type: "p", text: 'For instance, you can enter your values directly into <a href="https://gstcalculator.me">gstcalculator.me</a> for instant and accurate results.' },
      { type: "cta", title: "Need faster and simpler GST calculations?", text: "Try GST Calculator Now" },
      { type: "h2", text: "Final verdict: gstcalculator.net vs gstcalculator.app" },
      { type: "p", text: "Both tools serve their purpose well. gstcalculator.net is simple and fast. gstcalculator.app offers more flexibility." },
      { type: "p", text: "However, the best tool depends on your needs. Therefore, choosing based on usage is key." },
      { type: "p", text: "Ultimately, combining tools often delivers the best efficiency for Indian businesses." },
      { type: "h2", text: "gstcalculator.net vs gstcalculator.app \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Which GST calculator is faster, .net or .app?", a: "gstcalculator.net is generally faster to load and use due to its minimal, distraction-free design." },
        { q: "Which GST calculator offers more features?", a: "gstcalculator.app offers a more modern interface with support for multiple GST calculation scenarios, though it can feel slightly heavier." },
        { q: "Are both calculators equally accurate?", a: "Yes. Both use standard GST formulas, so results should match when inputs are entered correctly \u2014 accuracy depends more on input correctness than the tool itself." },
        { q: "Which tool should freelancers use?", a: "Freelancers needing quick results often prefer gstcalculator.net, while those wanting more flexibility may prefer gstcalculator.app." }
      ] }
    ]
  },
  {
    slug: "cleartax-vs-taxadda-gst-calculator",
    title: "TaxAdda GST Calculator \u2014 Free, Instant, No Login (vs ClearTax 2026)",
    description: "Free GST calculator like TaxAdda \u2014 instant CGST/SGST/IGST, all slabs, no account. Plus: full TaxAdda vs ClearTax head-to-head so you know which tool fits your needs.",
    category: "Comparison",
    readTime: "5 min",
    date: "2026-05-03",
    updated: "2026-08-05",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Understanding CGST and SGST breakdown is essential for GST compliance. Many tools promise accuracy. However, not all calculators present results equally clearly." },
      { type: "tldr", items: [
        "<strong>ClearTax</strong> displays CGST/SGST breakdowns clearly with a polished, structured layout.",
        "<strong>TaxAdda</strong> is lightweight and loads quickly, with a simpler output format.",
        "Both tools use standard GST formulas, so accuracy is consistent across platforms.",
        "Accountants tend to prefer ClearTax's presentation; freelancers may prefer TaxAdda's speed.",
        "gstcalculator.me provides instant CGST/SGST splits with clean output and no setup."
      ] },
      { type: "image", src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f", alt: "GST breakdown tools" },
      { type: "p", text: "The comparison of <strong>ClearTax GST Calculator vs TaxAdda GST Calculator</strong> is important for Indian businesses. Both tools provide GST calculations. Therefore, choosing the one with better CGST/SGST clarity can reduce accounting errors." },
      { type: "h2", text: "ClearTax vs TaxAdda for Small Business: Speed & Simplicity Tested" },
      { type: "p", text: "Both tools calculate GST instantly. However, their focus and presentation differ significantly." },
      { type: "h3", text: "ClearTax GST Calculator overview" },
      { type: "p", text: "ClearTax offers a fast and simple GST calculator. It focuses on user-friendly design. Additionally, it is widely trusted by professionals." },
      { type: "p", text: 'Explore it here: <a href="https://cleartax.in/s/gst-calculator" target="_blank" rel="noopener">ClearTax GST Calculator</a>. Furthermore, it requires no setup.' },
      { type: "h3", text: "TaxAdda GST Calculator overview" },
      { type: "p", text: "TaxAdda provides a straightforward GST calculator. It focuses on clarity and simplicity. However, it may feel slightly basic." },
      { type: "p", text: 'Visit here: <a href="https://taxadda.com/gst-calculator/" target="_blank" rel="noopener">TaxAdda GST Calculator</a>. Additionally, it offers clear CGST and SGST splits.' },
      { type: "h2", text: "ClearTax GST Calculator vs TaxAdda GST Calculator: Which gives better CGST/SGST breakdown?" },
      { type: "image", src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71", alt: "GST breakdown chart" },
      { type: "p", text: "CGST and SGST breakdown is critical for compliance. Both tools calculate it correctly. However, presentation matters." },
      { type: "p", text: "ClearTax displays breakdown clearly with structured output. Therefore, it is easy to understand. TaxAdda, meanwhile, shows values in a simpler format." },
      { type: "table", headers: ["Feature", "ClearTax", "TaxAdda"], rows: [
        ["CGST/SGST breakdown display", "Clear, structured", "Simple, minimal"],
        ["UI polish", "More polished", "Basic"],
        ["Load speed", "Good", "Very fast"],
        ["Best for", "Accountants, professionals", "Freelancers wanting lightweight tools"]
      ] },
      { type: "highlight", html: "ClearTax offers better visual clarity, while TaxAdda keeps things minimal." },
      { type: "p", text: 'Additionally, tools like <a href="https://gstcalculator.me">gstcalculator.me calculator</a> provide instant CGST and SGST splits with clean output.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 official GST reference" },
      { type: "h2", text: "ClearTax GST Calculator vs TaxAdda GST Calculator: Ease of use and speed" },
      { type: "image", src: "https://images.unsplash.com/photo-1454165205744-3b78555e5572", alt: "Ease of use" },
      { type: "p", text: "Ease of use matters for daily work. TaxAdda is extremely lightweight. However, ClearTax provides a more polished experience." },
      { type: "p", text: "For instance, TaxAdda loads quickly. Meanwhile, ClearTax includes better formatting and UI." },
      { type: "p", text: "Additionally, if speed matters most, simple tools perform better. Therefore, many freelancers prefer lightweight options." },
      { type: "h2", text: "ClearTax GST Calculator vs TaxAdda GST Calculator for SMEs and professionals" },
      { type: "image", src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f", alt: "Indian professionals" },
      { type: "p", text: "Professionals need both accuracy and clarity. Therefore, ClearTax is often preferred by accountants. SMEs, however, may prefer simpler tools." },
      { type: "p", text: 'Additionally, understanding GST concepts is important. For example, read <a href="/blog/how-to-calculate-gst">GST calculation guide</a> and <a href="/blog/input-tax-credit-gst">input tax credit explained</a>.' },
      { type: "p", text: `Need a deeper look at TaxAdda alone? Our <a href="/blog/gst-taxadda-calculator-alternative">TaxAdda GST calculator alternative guide</a> covers the full feature breakdown. And if you're comparing Zoho as well, see <a href="/blog/zoho-gst-calculator-alternative">the Zoho GST calculator comparison</a>.` },
      { type: "h2", text: "ClearTax GST Calculator vs TaxAdda GST Calculator: Accuracy and reliability" },
      { type: "p", text: "Both tools use standard GST formulas. Therefore, accuracy is consistent across both platforms." },
      { type: "p", text: "However, user experience impacts usability. ClearTax reduces confusion with better layout. TaxAdda keeps things straightforward." },
      { type: "p", text: 'Additionally, you can enter your amount at <a href="https://gstcalculator.me">gstcalculator.me</a> to calculate GST instantly with clarity.' },
      { type: "cta", title: "Want clearer GST breakdown instantly?", text: "Try GST Calculator Now" },
      { type: "h2", text: "Final verdict: ClearTax GST Calculator vs TaxAdda GST Calculator" },
      { type: "p", text: "Both tools are reliable for GST calculations. ClearTax offers better presentation. TaxAdda focuses on simplicity." },
      { type: "p", text: "However, your choice depends on your needs. Therefore, professionals may prefer ClearTax, while freelancers may prefer TaxAdda." },
      { type: "p", text: "Ultimately, combining tools often gives the best results for Indian businesses." },
      { type: "p", text: `If you're curious how India's multi-slab GST system compares to the single-rate VAT used in most other countries, our <a href="/blog/gst-vs-vat-global-comparison-statistics">GST vs VAT global statistics comparison</a> has 55+ data points from OECD, IMF, and RBI sources.` },
      { type: "h2", text: "ClearTax vs TaxAdda for GST \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Is TaxAdda GST calculator free?", a: "TaxAdda's basic GST calculator is free with no login required. Advanced features like GSTR filing and bulk exports require a paid plan. For pure calculation with no account at all, gstcalculator.me is a faster alternative." },
        { q: "Which is better for calculating TaxAdda GST \u2014 TaxAdda itself or ClearTax?", a: "Both calculate CGST, SGST, and IGST correctly. ClearTax has a more polished layout; TaxAdda loads faster for basic use. gstcalculator.me is the fastest option with no login required." },
        { q: "What is a good free alternative to TaxAdda GST calculator?", a: "gstcalculator.me \u2014 no account, no plan, works for all current GST slabs including the GST 2.0 rates (5%, 18%, 40%) effective September 2025. Instant CGST/SGST/IGST split." },
        { q: "Does TaxAdda support the new GST 2.0 slabs (5%, 18%, 40%)?", a: "TaxAdda has updated its calculator for GST 2.0. For the latest official rates, verify at cbic.gov.in before filing." },
        { q: "Which tool shows a clearer CGST/SGST breakdown, ClearTax or TaxAdda?", a: "ClearTax displays the CGST/SGST breakdown with a more structured, polished layout, while TaxAdda presents it in a simpler, more minimal format." }
      ] }
    ]
  },
  {
    slug: "gst-2-0-reforms-india-2025",
    title: "GST 2.0 India: New Tax Slabs (5%, 18%, 40%) Explained",
    description: "GST 2.0 changed India's tax slabs from September 2025. New rates: 5%, 18%, 40%. Check what moved, what stayed, and calculate your GST instantly.",
    category: "GST News & Updates",
    readTime: "14 min",
    date: "2025-10-01",
    updated: "2026-12-23",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "On September 22, 2025, India's indirect tax system entered its most significant overhaul since GST was first introduced in July 2017. The GST Council's 56th meeting approved sweeping reforms that replaced the 4-slab structure of 5%, 12%, 18%, and 28% with a cleaner 2-slab system of 5% and 18%, plus a new 40% slab for luxury and sin goods." },
      { type: "tldr", items: [
        "The <strong>12% and 28% GST slabs are effectively abolished</strong>, replaced by a 2-slab system of <strong>5% and 18%</strong>.",
        "A new <strong>40% slab</strong> applies to luxury and sin goods like tobacco, pan masala, and high-end SUVs.",
        "Over <strong>100 product categories</strong> changed rates, effective from <strong>September 22, 2025</strong>.",
        "Health and life insurance premiums for individuals are now <strong>0% GST (Nil)</strong>, down from 18%.",
        "Businesses must update billing software, price lists, and HSN codes, and may need to file ITC-03 for transitional stock."
      ] },
      { type: "image", src: "https://images.unsplash.com/photo-1604594849809-dfedbc827105?w=1200&q=75&auto=format&fit=crop", alt: "India tax reform announcement concept with Indian flag and financial documents" },
      { type: "p", text: "Finance Minister Nirmala Sitharaman chaired the 56th GST Council meeting, implementing reforms Prime Minister Modi had announced on Independence Day as a pre-Diwali gift to the common man. The headline: the <strong>12% and 28% slabs are effectively abolished</strong>, with items reclassified into 5% or 18% respectively \u2014 and a new 40% slab introduced for genuine luxury and sin goods." },
      { type: "p", text: "This is not a minor tweak. Over 100 product categories have changed rates. Businesses need to update pricing, invoices, billing software, and ITC accounting. Consumers will see direct savings on essentials, electronics, and vehicles. And some luxury goods just got more expensive." },
      { type: "h2", text: "What Are the GST 2.0 Reforms?" },
      { type: "p", text: "GST 2.0 refers to the sweeping rate restructuring approved by the GST Council's 56th meeting, effective September 22, 2025, which replaced India's 4-slab GST system (5%, 12%, 18%, 28%) with a simplified 2-slab system of 5% and 18%, plus a new 40% slab for luxury and sin goods." },
      { type: "statGrid", items: [
        { n: "100+", l: "Product categories that changed GST rates" },
        { n: "Sep 22, 2025", l: "Effective date of all GST 2.0 rate changes" },
        { n: "2 + 40%", l: "New simplified slab structure: 5%, 18%, plus luxury slab" },
        { n: "56th", l: "GST Council meeting that approved the reforms" }
      ] },
      { type: "warn", html: '<strong>\u{1F4C5} Effective Date:</strong> All GST 2.0 rate changes are effective from <strong>September 22, 2025</strong>, except tobacco and related products (effective at a later date post-cess obligations discharge, expected before December 2025). Source: <a href="https://www.cbic.gov.in" target="_blank" rel="noopener noreferrer">CBIC Official Notification</a>.' },
      { type: "h2", text: "The New GST Slab Structure at a Glance" },
      { type: "table", headers: ["Old Slab", "New Slab", "What Moved Here"], rows: [
        ["0% / Nil", "<strong>0% / Nil (expanded)</strong>", "Food staples (roti, paratha, paneer, UHT milk), life & health insurance, notebooks, certain medicines"],
        ["5%", "<strong>5% (expanded)</strong>", "Most daily-use goods, packaged food, medicines, bicycles, textiles, footwear (\u2264\u20B91,000), FMCG items, small sachets \u2264\u20B910"],
        ["12%", "<strong>Abolished</strong>", "Items moved to either 5% or 18% depending on category"],
        ["18%", "<strong>18% (expanded, now the standard rate)</strong>", "Most goods & services, electronics, consumer durables, vehicles, clothing &gt;\u20B92,500"],
        ["28%", "<strong>Abolished</strong>", "White goods (ACs, TVs, fridges) moved to 18%; cement moved to 18%; true luxury items moved to 40%"],
        ["New: 40%", "<strong>40% (new sin/luxury slab)</strong>", "Tobacco, pan masala, aerated drinks, high-end SUVs (&gt;2500cc), yachts, private aircraft, luxury sports goods"]
      ] },
      { type: "highlight", html: "<strong>Retained niche rates:</strong> 3% on gold/silver jewellery, 0.25% on cut/polished diamonds \u2014 these are unchanged." },
      { type: "h2", text: "What Got Cheaper: The Big Winners" },
      { type: "h3", text: "Food & Daily Essentials" },
      { type: "p", text: "The biggest consumer relief is on food and household staples. These items moved to <strong>Nil (0%) GST</strong>:" },
      { type: "ul", items: [
        "Roti, paratha, khakhra, plain chapati",
        "Paneer (fresh)",
        "UHT (long-life) milk",
        "Packaged drinking water (up to 20 litres)",
        "Certain notebooks and exercise books"
      ] },
      { type: "p", text: "These items moved to <strong>5% GST</strong> (down from 12%):" },
      { type: "ul", items: [
        "Packaged snack foods (namkeen, bhujia, mixtures)",
        "Fruit juices and nectars",
        "Aerated fruit drinks (non-caffeinated)",
        "Soaps and detergents",
        "Toothpaste and oral care products",
        "Shampoos and hair care",
        "Indian bread variants (branded)"
      ] },
      { type: "highlight", html: "<strong>What this means for families:</strong> A typical Indian household spending \u20B915,000/month on groceries and personal care could save <strong>\u20B9800\u2013\u20B91,200/month</strong> in GST costs under the new regime." },
      { type: "h3", text: "White Goods & Electronics" },
      { type: "p", text: 'All major consumer durables moved from <strong>28% \u2192 18%</strong>. Use the <a href="/">GST Calculator</a> to compute your exact savings on any white goods purchase \u2014 enter the product value and select the 18% rate.' },
      { type: "table", headers: ["Product", "Old Rate", "New Rate", "Saving on \u20B950,000 item"], rows: [
        ["Air conditioners", "28%", "18%", "\u20B93,571"],
        ["Refrigerators", "28%", "18%", "\u20B93,571"],
        ["Washing machines", "28%", "18%", "\u20B93,571"],
        ["LCD/LED TVs (&gt;32 inch)", "28%", "18%", "\u20B93,571"],
        ["Dishwashers", "28%", "18%", "\u20B93,571"],
        ["Cement (all grades)", "28%", "18%", "Per bag savings"]
      ] },
      { type: "h3", text: "Vehicles & Mobility" },
      { type: "table", headers: ["Vehicle Type", "Old Rate", "New Rate"], rows: [
        ["Small petrol cars (&lt;1200cc, &lt;4m)", "28% + cess", "18%"],
        ["Small diesel cars (&lt;1500cc, &lt;4m)", "28% + cess", "18%"],
        ["Motorcycles & scooters (&lt;350cc)", "28%", "18%"],
        ["Three-wheelers (all)", "28%", "18%"],
        ["Commercial vehicles", "28%", "18%"],
        ["Ambulances", "28%", "18%"],
        ["Bicycles", "12%", "5%"]
      ] },
      { type: "highlight", html: "<strong>Note:</strong> Compensation cess on vehicles is being phased out by March 2026. Until it is fully discharged, cess may still apply on some vehicles." },
      { type: "h3", text: "Health & Insurance" },
      { type: "p", text: "One of the most impactful changes for ordinary Indians:" },
      { type: "ul", items: [
        "<strong>Individual health insurance premiums \u2192 Nil (0% GST)</strong> (was 18%)",
        "<strong>Individual life insurance premiums \u2192 Nil (0% GST)</strong> (was 18%)",
        "Group health insurance (employer-provided) \u2192 may retain 18%, verify with insurer",
        "All medicines and drugs \u2192 5% GST (uniformly 5% except nil-rated critical drugs)",
        "Medical devices (diagnostic) \u2192 12% \u2192 5%",
        "Spectacles and corrective goggles \u2192 28% \u2192 5%",
        "Homoeopathy medicines \u2192 12% \u2192 5%"
      ] },
      { type: "stat", num: "\u20B93,600/year", label: "GST saving on a \u20B920,000/year health insurance premium \u2014 from 18% to 0% under GST 2.0" },
      { type: "h3", text: "Handicrafts, Culture & Art" },
      { type: "ul", items: [
        "Handicraft idols and statues: 12% \u2192 5%",
        "Paintings and sculptures: 12% \u2192 5%",
        "Wooden, metal, and textile dolls and toys: 12% \u2192 5%",
        "Musical instruments (Indian classical): 12% \u2192 5%"
      ] },
      { type: "cta", title: "Calculate your GST savings under the new rates", text: "Enter any amount and select 5% or 18% to instantly see your tax breakdown under GST 2.0 \u2014 with CGST, SGST, and IGST split." },
      { type: "h2", text: "What Got More Expensive: The Losers" },
      { type: "image", src: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&q=75&auto=format&fit=crop", alt: "Business owner reviewing updated price list and GST invoices" },
      { type: "h3", text: "Luxury & Sin Goods \u2014 New 40% Slab" },
      { type: "p", text: "These items moved into the new <strong>40% GST bracket</strong>:" },
      { type: "ul", items: [
        "Cigarettes and all tobacco products (when cess obligations discharged)",
        "Pan masala and gutkha",
        "Aerated drinks with caffeine (cola, energy drinks)",
        "High-end SUVs (engine &gt;2500cc or &gt;4m length, non-hybrid)",
        "Luxury cars (imports, high-end sedans)",
        "Yachts and private boats",
        "Private aircraft",
        "Cricket match tickets (premium/hospitality)"
      ] },
      { type: "h3", text: "Clothing Above \u20B92,500" },
      { type: "p", text: "One change that catches many textile businesses off-guard:" },
      { type: "table", headers: ["Clothing Value", "Old Rate", "New Rate"], rows: [
        ["Up to \u20B91,000 per piece", "5%", "5% (unchanged)"],
        ["\u20B91,001 \u2013 \u20B92,500 per piece", "12%", "<strong>5% (cheaper)</strong>"],
        ["Above \u20B92,500 per piece", "12%", "<strong>18% (more expensive)</strong>"]
      ] },
      { type: "highlight", html: "Mid-range apparel buyers benefit; buyers of premium branded clothing pay more. If your business sells clothing above \u20B92,500, update your invoicing immediately \u2014 <strong>failing to apply 18% on post-September 22 invoices is non-compliant</strong>." },
      { type: "h2", text: "Impact on Businesses: What You Must Do Immediately" },
      { type: "steps", items: [
        "<strong>Update All Billing and Invoicing Software</strong> \u2014 Every invoice issued on or after September 22, 2025 must reflect the new GST rate. Invoices with old rates (12%, 28%) are non-compliant from this date. Contact your billing software provider (Tally, Zoho Books, ClearTax, QuickBooks India) for the GST 2.0 rate update patch.",
        "<strong>Revise Your Price Lists</strong> \u2014 Lower GST must be passed on to consumers. The anti-profiteering provisions (Section 171, enforced by the Competition Commission of India) require that any benefit from rate reduction be passed to buyers. Update all price lists, e-commerce pages, catalogues, and POS systems.",
        "<strong>Handle Transitional Stock Carefully</strong> \u2014 Goods manufactured or purchased at old GST rates but supplied after September 22 create a transitional issue. If goods remain taxable at a lower rate, no ITC reversal is required. If goods moved to Nil/Exempt, reverse ITC on closing stock under Rule 44 (Section 18(4) of CGST Act) and file ITC-03.",
        "<strong>Update GSTR-1 HSN Codes</strong> \u2014 Some products have changed HSN classification along with the rate change. Verify each product's current HSN and applicable rate in the CBIC HSN lookup tool before filing your first GSTR-1 after September 22, 2025.",
        "<strong>Notify Your B2B Customers</strong> \u2014 Your B2B buyers need to know the new GST rates on your supplies. Their GSTR-2B will reflect the new rates and they need to update their ITC calculations accordingly."
      ] },
      { type: "highlight", html: "<strong>Pro Tip:</strong> Do a stock audit as of September 22, 2025. Document your closing inventory at old rates. This protects you from adverse assessments and ensures you claim or reverse ITC correctly. Consult a CA if you have significant stock of items that moved to Nil." },
      { type: "h2", text: "Impact on GSTR-1 and GSTR-3B Filing" },
      { type: "h3", text: "For Returns Covering the Transition Period (September 2025)" },
      { type: "p", text: "If you have a monthly GSTR-1 for September 2025, you will have invoices at both old rates (1st\u201321st September) and new rates (22nd\u201330th September). File both sets in the same GSTR-1 \u2014 the portal accepts mixed rates in the same return period. In Table 12 (HSN summary), ensure the rate is correctly split." },
      { type: "p", text: 'For a step-by-step guide on filing GSTR-1 correctly, see our article on <a href="/blog/gst-invoice-format-india">GST invoice format in India</a>. For an in-depth understanding of Input Tax Credit rules, refer to our guide on <a href="/blog/input-tax-credit-gst">Input Tax Credit under GST</a>.' },
      { type: "h3", text: "ITC Impact in GSTR-3B" },
      { type: "ul", items: [
        "For items that moved from 28% to 18%: your ITC on purchases continues normally \u2014 no reversal required",
        "For items now Nil-rated: reverse ITC on purchases used for those supplies in GSTR-3B Table 4B",
        "Interest at 18% p.a. applies if you use excess ITC and do not reverse it"
      ] },
      { type: "warn", html: "<strong>\u26A0\uFE0F ITC Reversal Deadline:</strong> ITC-03 filing for Nil-rated stock reversal must be completed within 30 days of the rate change \u2014 <strong>by October 22, 2025</strong>. Missing this deadline attracts interest at 18% p.a. on excess ITC you go on to use." },
      { type: "h2", text: "Sector-by-Sector Impact Summary" },
      { type: "table", headers: ["Sector", "Net Impact", "Key Change"], rows: [
        ["FMCG (food, personal care)", "\u2705 Positive", "Most products 12% \u2192 5% or 18% \u2192 5%"],
        ["Consumer electronics", "\u2705 Positive", "White goods 28% \u2192 18%"],
        ["Automobiles (small/mid)", "\u2705 Positive", "Small cars/bikes 28% \u2192 18%"],
        ["Real estate & construction", "\u2705 Positive", "Cement 28% \u2192 18%"],
        ["Healthcare & pharma", "\u2705 Strongly Positive", "Medicines 12% \u2192 5%, insurance exempt"],
        ["Insurance", "\u2705 Strongly Positive", "Health/life insurance Nil"],
        ["Handicrafts & artisans", "\u2705 Positive", "Most items 12% \u2192 5%"],
        ["Textiles (premium)", "\u274C Negative", "Apparel &gt;\u20B92,500 from 12% \u2192 18%"],
        ["Tobacco & aerated drinks", "\u274C Strongly Negative", "New 40% slab"],
        ["Luxury vehicles", "\u274C Negative", "40% slab for high-end SUVs"],
        ["Restaurants", "\u2796 Neutral", "5% (no ITC) unchanged"]
      ] },
      { type: "h2", text: "Key Compliance Dates for GST 2.0" },
      { type: "table", headers: ["Action", "Deadline"], rows: [
        ["Update billing software to new rates", "By September 22, 2025"],
        ["First GSTR-1 with new rates", "By October 11, 2025 (September monthly filers)"],
        ["First GSTR-3B with new rates", "By October 20, 2025"],
        ["ITC-03 filing (for Nil-rated stock reversal)", "Within 30 days \u2014 by October 22, 2025"],
        ["Compensation cess phase-out", "By March 2026 (expected)"]
      ] },
      { type: "h2", text: "What GST 2.0 Means Long-Term" },
      { type: "p", text: "India's GST 2.0 is more than a rate change \u2014 it is a structural shift that addresses the system's core criticism: too many slabs creating classification disputes, compliance complexity, and litigation." },
      { type: "ul", items: [
        '<strong>Fewer classification disputes</strong> \u2014 With only 2 main slabs, the notorious "popcorn debates" (different rates for plain vs caramel vs branded popcorn) largely disappear',
        "<strong>Lower compliance cost</strong> \u2014 MSMEs spend less time determining which of 5 rates applies; simpler invoicing, simpler reconciliations",
        "<strong>Consumption boost</strong> \u2014 Lower rates on essentials and consumer durables increase disposable income, driving demand",
        "<strong>Anti-inflationary effect</strong> \u2014 Rate cuts on cement, white goods, and medicines directly reduce input costs for housing and healthcare"
      ] },
      { type: "h2", text: "Conclusion: Your GST 2.0 Action Checklist" },
      { type: "checklist", items: [
        { mark: "\u2705", html: "Update billing software to new GST 2.0 rates immediately" },
        { mark: "\u2705", html: "Revise all price lists and pass on rate reductions to buyers (anti-profiteering compliance)" },
        { mark: "\u2705", html: "Conduct closing stock audit as of September 22, 2025 for transitional ITC treatment" },
        { mark: "\u2705", html: "File ITC-03 by October 22, 2025 if any supplies moved to Nil" },
        { mark: "\u2705", html: "Check first GSTR-1 and GSTR-3B for September 2025 carefully for mixed-rate invoices" },
        { mark: "\u2705", html: "Notify all B2B customers of the new applicable rates on your supplies" }
      ] },
      { type: "p", text: 'Use <a href="/">gstcalculator.me</a> to instantly verify the new GST amounts on any product or service \u2014 essential for updating your invoices and price lists correctly under GST 2.0. For the calculation method at each slab, see our guide on <a href="/blog/how-to-calculate-gst">how to calculate GST in India</a>. To understand CGST, SGST, and IGST under the new structure, read our article on <a href="/blog/cgst-sgst-igst-difference">CGST vs SGST vs IGST</a>.' },
      { type: "p", text: "For further reading: the CBIC official press note provides the complete rate schedule, and the PIB release has the full 56th GST Council meeting notification." },
      { type: "divider" },
      { type: "sourceLink", href: "https://www.cbic.gov.in", label: "CBIC \u2014 Official GST 2.0 Notification & Rate Schedule" },
      { type: "sourceLink", href: "https://pib.gov.in", label: "PIB \u2014 56th GST Council Meeting Press Release" },
      { type: "h2", text: "GST 2.0 Reforms \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What are the new GST 2.0 slabs in India?", a: "GST 2.0 introduced three primary slabs: 5%, 18%, and 40%. The old 12% slab was abolished \u2014 items moved to 5% or 18%. The 28% slab was replaced by 40% for luxury and sin goods. The 0% (Nil) category was also expanded. Effective September 22, 2025." },
        { q: "When did the GST 2.0 reforms take effect?", a: "GST 2.0 rate changes are effective from September 22, 2025, except for tobacco and related products, which take effect later pending cess obligations." },
        { q: "Is the 12% GST slab completely gone?", a: "Yes. The 12% slab is effectively abolished, with items previously taxed at 12% moved to either 5% or 18%." },
        { q: "What is the new 40% GST slab for?", a: "The new 40% slab applies to luxury and sin goods such as tobacco, pan masala, caffeinated aerated drinks, high-end SUVs, yachts, and private aircraft." },
        { q: "Do businesses need to update their invoicing immediately?", a: "Yes. Every invoice issued on or after September 22, 2025 must reflect the new GST rates \u2014 invoices still showing old rates like 12% or 28% are non-compliant." },
        { q: "What happened to health and life insurance GST?", a: "Individual health and life insurance premiums moved to 0% GST (Nil), down from 18%, under GST 2.0." }
      ] },
      { type: "cta", title: "Verify your GST under new 2025 rates", text: "Enter any amount and select 5%, 18%, or the new 40% equivalent to instantly see your CGST, SGST, and IGST breakdown." }
    ]
  },
  {
    slug: "new-gst-rate-slab-list-2025-26",
    title: "New GST Rate Slab List 2025\u201326: Complete Item-Wise Guide After GST 2.0",
    description: "Updated GST rate slab list for FY 2025\u201326 after the September 2025 GST 2.0 overhaul \u2014 item-wise rates across food, electronics, vehicles, services, insurance, medicines, and more. With calculator.",
    category: "GST Rates",
    readTime: "12 min",
    date: "2025-10-02",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=75&auto=format&fit=crop", alt: "Tax rate list and calculator on a modern desk" },
      { type: "lead", text: "India's GST rate structure changed fundamentally on September 22, 2025. The old 5-slab system (0%, 5%, 12%, 18%, 28%) is now effectively a 3-slab system: 0%/Nil, 5%, 18%, and a new 40% for sin/luxury goods. The 12% and 28% slabs are abolished." },
      { type: "tldr", items: [
        "GST is now effectively a <strong>3-slab system</strong>: 0%/Nil, 5%, and 18%, plus a new <strong>40% slab</strong> for sin/luxury goods.",
        "The <strong>12% and 28% slabs are abolished</strong> as of September 22, 2025.",
        "Gold/silver jewellery (3%) and cut/polished diamonds (0.25%) remain unchanged.",
        "White goods like ACs, TVs, and refrigerators moved from <strong>28% to 18%</strong>.",
        "Individual health and life insurance premiums are now <strong>0% GST</strong>, down from 18%.",
        "Clothing priced above \u20B92,500/piece moved from 12% to <strong>18%</strong> \u2014 more expensive than before."
      ] },
      { type: "p", text: "This is the most complete, item-wise reference for the updated rates \u2014 covering food, electronics, vehicles, services, insurance, healthcare, real estate, textiles, and more. Bookmark this page. Every business owner, accountant, and procurement manager in India needs these numbers." },
      { type: "highlight", html: 'Use <a href="https://gstcalculator.me">gstcalculator.me</a> to instantly compute CGST + SGST or IGST on any transaction at the new rates. Enter the value, select the rate, get the breakdown in seconds.' },
      { type: "h2", text: "What Is the New GST Rate Slab Structure?" },
      { type: "p", text: "The new GST rate slab structure, effective from September 22, 2025, simplifies India's GST into three primary rates \u2014 0%/Nil, 5%, and 18% \u2014 plus a new 40% slab for sin and luxury goods, replacing the previous 5-slab system that included 12% and 28%." },
      { type: "h2", text: "The New Slab Structure: Quick Reference" },
      { type: "table", headers: ["GST Rate", "What It Covers"], rows: [
        ["<strong>0% / Nil</strong>", "Essential food, education, health services, life/health insurance, unprocessed agriculture"],
        ["<strong>5%</strong>", "Packaged food, daily-use goods, medicines, bicycles, textiles (\u2264\u20B92,500), footwear (\u2264\u20B91,000), most transport services"],
        ["<strong>18%</strong>", "Standard rate for most goods &amp; services \u2014 electronics, vehicles (&lt;350cc/small cars), construction materials, professional services, software, restaurants (AC)"],
        ["<strong>40%</strong>", "Luxury &amp; sin goods \u2014 tobacco, pan masala, aerated drinks with caffeine, luxury SUVs (&gt;2500cc), yachts, private jets"],
        ["<strong>3%</strong>", "Gold, silver jewellery, precious metals (unchanged)"],
        ["<strong>0.25%</strong>", "Cut and polished diamonds (unchanged)"]
      ] },
      { type: "h2", text: "Food & Beverages \u2014 Updated GST Rates" },
      { type: "h3", text: "Nil / 0% GST (Post September 2025)" },
      { type: "table", headers: ["Item", "HSN", "GST Rate"], rows: [
        ["Fresh fruits and vegetables", "07\u201308", "0%"],
        ["Fresh meat, fish, eggs (unprocessed)", "02\u201304", "0%"],
        ["Fresh milk (loose)", "0401", "0%"],
        ["UHT / long-life packaged milk (new)", "0401", "0% <em>(was 5%)</em>"],
        ["Paneer (fresh, unbranded)", "0406", "0%"],
        ["Roti, paratha, khakhra (new)", "1905", "0% <em>(was 5%/12%)</em>"],
        ["Cereals (unbranded, unpacked)", "10", "0%"],
        ["Unbranded pulses and lentils", "07", "0%"],
        ["Salt", "2501", "0%"],
        ["Jaggery (gur)", "1701", "0%"]
      ] },
      { type: "h3", text: "5% GST" },
      { type: "table", headers: ["Item", "HSN", "GST Rate"], rows: [
        ["Packaged / branded rice, wheat", "1006 / 1001", "5%"],
        ["Sugar", "1701", "5%"],
        ["Edible oils (refined)", "1511\u20131516", "5%"],
        ["Tea (packaged, branded)", "0902", "5%"],
        ["Coffee (ground / instant)", "0901", "5%"],
        ["Packaged snacks, namkeen, bhujia", "2106", "5% <em>(was 12%)</em>"],
        ["Fruit juices", "2009", "5% <em>(was 12%)</em>"],
        ["Soups and broths (packaged)", "2104", "5%"],
        ["Ice cream", "2105", "5%"],
        ["Biscuits and cookies", "1905", "5%"],
        ["Bread (branded, packaged)", "1905", "5%"],
        ["Cakes and pastries", "1905", "5%"]
      ] },
      { type: "h3", text: "18% GST" },
      { type: "table", headers: ["Item", "HSN", "GST Rate"], rows: [
        ["Aerated drinks (non-caffeinated)", "2202", "18%"],
        ["Chocolate (all types)", "1806", "18%"],
        ["Malt-based food drinks", "1901", "18%"],
        ["Instant noodles", "1902", "18%"]
      ] },
      { type: "h3", text: "40% GST (New)" },
      { type: "table", headers: ["Item", "HSN", "GST Rate"], rows: [
        ["Aerated drinks with caffeine (cola, energy drinks)", "2202", "40%"],
        ["Pan masala, gutkha", "2106", "40%"],
        ["Tobacco products (pending cess discharge)", "24", "40%"]
      ] },
      { type: "h2", text: "Personal Care & Household \u2014 Updated GST Rates" },
      { type: "table", headers: ["Item", "Old Rate", "New Rate"], rows: [
        ["Soaps (all types)", "18%", "<strong>5%</strong>"],
        ["Shampoos and conditioners", "18%", "<strong>5%</strong>"],
        ["Toothpaste and toothbrushes", "18%", "<strong>5%</strong>"],
        ["Detergents and washing powders", "18%", "<strong>5%</strong>"],
        ["Skin care creams (mass market)", "18%", "<strong>5%</strong>"],
        ["Pressure cookers", "12%", "<strong>5%</strong>"],
        ["Small domestic appliances (mixers, grinders)", "12%", "<strong>5%</strong>"],
        ["Small washing machines", "12%", "<strong>5%</strong>"],
        ["Sewing machines", "12%", "<strong>5%</strong>"],
        ["Umbrellas", "12%", "<strong>5%</strong>"],
        ["Wristwatches (&lt;\u20B92,000)", "12%", "<strong>5%</strong>"],
        ["Air conditioners", "28%", "<strong>18%</strong>"],
        ["Refrigerators", "28%", "<strong>18%</strong>"],
        ["Large washing machines", "28%", "<strong>18%</strong>"],
        ["Dishwashers", "28%", "<strong>18%</strong>"],
        ["Microwave ovens", "28%", "<strong>18%</strong>"],
        ["Vacuum cleaners", "28%", "<strong>18%</strong>"],
        ["Luxury wristwatches (&gt;\u20B910,000)", "28%", "<strong>18%</strong>"]
      ] },
      { type: "highlight", html: '<strong>Quick check:</strong> For any home appliance, use <a href="https://gstcalculator.me">gstcalculator.me</a> \u2014 select 18% for white goods, 5% for small appliances. The calculator instantly splits CGST and SGST for you.' },
      { type: "h2", text: "Electronics & Technology" },
      { type: "table", headers: ["Item", "HSN", "Old Rate", "New Rate"], rows: [
        ["Smartphones / mobile phones", "8517", "12%", "<strong>12%</strong> <em>(unchanged)</em>"],
        ["Laptops and computers", "8471", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["LED TVs (&gt;32 inch)", "8528", "28%", "<strong>18%</strong>"],
        ["LED TVs (\u226432 inch)", "8528", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Tablets", "8471", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Cameras", "9006", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Printers", "8443", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Solar panels (PV cells)", "8541", "12%", "<strong>5%</strong>"],
        ["LED lights and bulbs", "9405", "12%", "<strong>5%</strong>"],
        ["Drones", "8806", "18%", "<strong>5%</strong> <em>(targeted relief for startups)</em>"]
      ] },
      { type: "h2", text: "Construction Materials \u2014 Updated GST Rates" },
      { type: "table", headers: ["Material", "Old Rate", "New Rate"], rows: [
        ["Cement (all types: OPC, PPC)", "28%", "<strong>18%</strong>"],
        ["Steel bars / TMT rods", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Iron and steel flat products", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Paints and varnishes", "28%", "<strong>18%</strong>"],
        ["Tiles (ceramic, vitrified)", "28%", "<strong>18%</strong>"],
        ["Marble and granite slabs", "28%", "<strong>18%</strong>"],
        ["Plywood and wood panels", "12%", "<strong>5%</strong>"],
        ["PVC pipes", "18%", "<strong>5%</strong>"],
        ["Bricks and blocks", "5%", "<strong>5%</strong> <em>(unchanged)</em>"],
        ["Sand and gravel", "5%", "<strong>5%</strong> <em>(unchanged)</em>"]
      ] },
      { type: "p", text: 'This is particularly relevant to our <a href="/blog/gst-on-real-estate-india">GST on Real Estate guide</a> \u2014 reduced cement and construction material rates will lower project costs for both affordable and commercial housing.' },
      { type: "h2", text: "Vehicles \u2014 Updated GST Rates" },
      { type: "image", src: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=75&auto=format&fit=crop", alt: "Cars in a showroom representing vehicle GST rates" },
      { type: "table", headers: ["Vehicle Type", "HSN", "Old Rate", "New Rate"], rows: [
        ["Small petrol cars (&lt;1200cc, &lt;4m length)", "8703", "28% + cess", "<strong>18%</strong>"],
        ["Small diesel cars (&lt;1500cc, &lt;4m length)", "8703", "28% + cess", "<strong>18%</strong>"],
        ["Mid-size cars (1200\u20131800cc petrol)", "8703", "28% + cess", "<strong>18%</strong>"],
        ["Electric vehicles (all)", "8703", "5%", "<strong>5%</strong> <em>(unchanged)</em>"],
        ["Hybrid vehicles", "8703", "28%", "<strong>18%</strong>"],
        ["Motorcycles / scooters (&lt;350cc)", "8711", "28%", "<strong>18%</strong>"],
        ["Motorcycles (&gt;350cc)", "8711", "28%", "<strong>28%</strong> <em>(unchanged at 28% + moving to 40% for &gt;350cc)</em>"],
        ["Three-wheelers", "8703", "28%", "<strong>18%</strong>"],
        ["Commercial vehicles", "8704", "28%", "<strong>18%</strong>"],
        ["Ambulances", "8703", "28%", "<strong>18%</strong>"],
        ["Luxury SUVs (&gt;2500cc OR &gt;4m, non-hybrid)", "8703", "28% + cess", "<strong>40%</strong>"],
        ["Bicycles", "8712", "12%", "<strong>5%</strong>"],
        ["Cycle rickshaws", "8716", "5%", "<strong>5%</strong> <em>(unchanged)</em>"]
      ] },
      { type: "highlight", html: "<strong>Note on cess:</strong> Compensation cess on vehicles is being phased out. The government expects full discharge by March 2026. Until then, cess may still apply on some categories. Verify current cess applicability with your dealer." },
      { type: "h2", text: "Textiles & Apparel" },
      { type: "table", headers: ["Category", "Old Rate", "New Rate"], rows: [
        ["Cotton fabric", "5%", "<strong>5%</strong> <em>(unchanged)</em>"],
        ["Synthetic fabric", "12%", "<strong>5%</strong>"],
        ["Readymade garments (\u2264\u20B91,000)", "5%", "<strong>5%</strong> <em>(unchanged)</em>"],
        ["Readymade garments (\u20B91,001\u2013\u20B92,500)", "12%", "<strong>5% (cheaper)</strong>"],
        ["Readymade garments (&gt;\u20B92,500)", "12%", "<strong>18% (more expensive)</strong>"],
        ["Footwear (\u2264\u20B91,000/pair)", "5%", "<strong>5%</strong> <em>(unchanged)</em>"],
        ["Footwear (&gt;\u20B91,000/pair)", "12%", "<strong>5% (cheaper)</strong>"],
        ["Handloom products", "5%", "<strong>5%</strong> <em>(unchanged)</em>"],
        ["Woolen fabrics", "12%", "<strong>5%</strong>"],
        ["Leather goods (bags, wallets)", "18%", "<strong>5%</strong>"]
      ] },
      { type: "h2", text: "Healthcare & Insurance \u2014 Major Changes" },
      { type: "table", headers: ["Item / Service", "Old Rate", "New Rate"], rows: [
        ["Individual health insurance premium", "18%", "<strong>0% (Nil)</strong>"],
        ["Individual life insurance premium", "18%", "<strong>0% (Nil)</strong>"],
        ["Group health insurance (employer)", "18%", "<strong>18%</strong> <em>(verify with insurer)</em>"],
        ["All medicines / drugs", "5% or 12%", "<strong>5% uniformly</strong>"],
        ["Critical / lifesaving drugs (33 specific)", "5%", "<strong>0% (Nil)</strong>"],
        ["Medical devices (diagnostic equipment)", "12%", "<strong>5%</strong>"],
        ["Hospital services", "Exempt", "<strong>Exempt</strong> <em>(unchanged)</em>"],
        ["Ambulance services", "0%", "<strong>0%</strong> <em>(unchanged)</em>"],
        ["Spectacles and corrective goggles", "28%", "<strong>5%</strong>"],
        ["Homoeopathy medicines", "12%", "<strong>5%</strong>"],
        ["Ayurvedic medicines (licensed)", "5% or 12%", "<strong>5%</strong>"]
      ] },
      { type: "p", text: 'This change is detailed further in our <a href="/blog/gst-for-freelancers-india">GST for Freelancers guide</a> \u2014 freelancers and self-employed individuals buying health insurance now pay <strong>zero GST</strong> on their premiums.' },
      { type: "h2", text: "Services \u2014 Updated GST Rates" },
      { type: "table", headers: ["Service", "SAC", "Old Rate", "New Rate"], rows: [
        ["IT / software development", "998314", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Legal services (B2B)", "998211", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Accounting / bookkeeping", "998222", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Management consulting", "998311", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Advertising services", "998361", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Restaurant (non-AC, non-alcohol)", "996331", "5% (no ITC)", "<strong>5%</strong> <em>(unchanged)</em>"],
        ["Restaurant (AC or alcohol-serving)", "996331", "18%", "<strong>18%</strong> <em>(unchanged \u2014 verify)</em>"],
        ["Hotels (\u2264\u20B91,000/night)", "996311", "0%", "<strong>0%</strong> <em>(unchanged)</em>"],
        ["Hotels (\u20B91,001\u2013\u20B97,500/night)", "996311", "12%", "<strong>5% (cheaper)</strong>"],
        ["Hotels (&gt;\u20B97,500/night)", "996311", "18%", "<strong>18%</strong> <em>(unchanged)</em>"],
        ["Road freight (GTA)", "996511", "5% (no ITC)", "<strong>5%</strong> <em>(unchanged)</em>"],
        ["Air travel (economy class)", "996312", "5%", "<strong>5%</strong> <em>(unchanged)</em>"],
        ["Air travel (business class)", "996312", "12%", "<strong>5% (cheaper)</strong>"],
        ["Gyms, salons, yoga classes", "999721", "18%", "<strong>5%</strong>"],
        ["Construction services (residential)", "995412", "5%", "<strong>5%</strong> <em>(unchanged)</em>"]
      ] },
      { type: "h2", text: "Real Estate \u2014 Quick Summary" },
      { type: "table", headers: ["Property Type", "Old Rate", "New Rate"], rows: [
        ["Affordable housing (under-construction)", "1%", "<strong>1%</strong> <em>(unchanged)</em>"],
        ["Other residential (under-construction)", "5%", "<strong>5%</strong> <em>(unchanged)</em>"],
        ["Commercial (under-construction)", "12%", "<strong>12%</strong> <em>(unchanged)</em>"],
        ["Ready-to-move (with OC)", "0%", "<strong>0%</strong> <em>(unchanged)</em>"]
      ] },
      { type: "p", text: 'Real estate rates are unchanged \u2014 but the cost of construction materials like cement have dropped from 28% to 18%, which should lower builder costs and ideally translate to better pricing for buyers. See our full <a href="/blog/gst-on-real-estate-india">GST on Real Estate guide</a>.' },
      { type: "h2", text: "How to Calculate GST at New Rates" },
      { type: "p", text: "The formula is unchanged \u2014 only the rate inputs have changed:" },
      { type: "formula", title: "For intra-state supply (CGST + SGST)", code: "CGST = (Taxable Value \xD7 Rate/2) / 100\nSGST = (Taxable Value \xD7 Rate/2) / 100\nTotal GST = CGST + SGST" },
      { type: "formula", title: "For inter-state supply (IGST)", code: "IGST = (Taxable Value \xD7 Rate) / 100" },
      { type: "example", title: "Example at new 18% rate", lines: [
        "Product value: \u20B950,000",
        "CGST (9%): \u20B94,500",
        "SGST (9%): \u20B94,500",
        "Total invoice value: \u20B959,000"
      ] },
      { type: "example", title: "Example at new 5% rate", lines: [
        "Product value: \u20B910,000",
        "CGST (2.5%): \u20B9250",
        "SGST (2.5%): \u20B9250",
        "Total invoice value: \u20B910,500"
      ] },
      { type: "highlight", html: 'Skip the manual maths \u2014 <a href="https://gstcalculator.me">gstcalculator.me</a> handles the entire calculation instantly, with the correct CGST/SGST/IGST split for any amount and rate.' },
      { type: "p", text: 'This item-wise list reflects the rates set by the 56th GST Council meeting. For the full policy background \u2014 why the Council restructured the slabs, what problem it was solving, and the complete timeline \u2014 see our <a href="/blog/gst-2-0-reforms-india-2025">GST 2.0 reforms guide</a>.' },
      { type: "h2", text: "Frequently Asked Questions on New GST Rates" },
      { type: "faq", items: [
        { q: "Is the 12% GST slab completely abolished?", a: "Yes. From September 22, 2025, no goods or services should be invoiced at 12%. All items previously at 12% have moved to either 5% or 18%." },
        { q: "Is the 28% slab completely abolished?", a: "Mostly yes. The 28% slab is effectively removed for most goods. The new 40% slab replaces it only for sin and luxury goods. White goods and vehicles that were at 28% are now at 18%." },
        { q: "Do I need to re-register for GST after these rate changes?", a: "No. Your GSTIN remains valid. Only your billing rates need updating." },
        { q: "What if I already raised an invoice at 12% or 28% after September 22, 2025?", a: "Issue a credit note for the incorrect invoice and re-issue at the correct rate. The excess GST collected must be remitted or refunded to the buyer." },
        { q: "Has the GST registration threshold changed?", a: "No. Thresholds remain \u20B940 lakh for goods and \u20B920 lakh for services." }
      ] },
      { type: "h2", text: "External References" },
      { type: "divider" },
      { type: "sourceLink", href: "https://www.cbic.gov.in", label: "CBIC Official GST 2.0 Notification \u2014 official rate change notifications" },
      { type: "sourceLink", href: "https://pib.gov.in", label: "PIB Press Release: 56th GST Council Meeting \u2014 government announcement" },
      { type: "sourceLink", href: "https://gst.gov.in", label: "gst.gov.in HSN Rate Finder \u2014 verify any product's current rate" },
      { type: "p", text: 'Related: <a href="/blog/gst-2-0-reforms-india-2025">GST 2.0 Reforms Complete Guide</a> \xB7 <a href="/blog/hsn-code-list-india-2025">HSN Code List India 2025</a> \xB7 <a href="/blog/gst-rate-slabs-india">GST Rate Slabs India</a> \xB7 <a href="/blog/how-to-calculate-gst">How to Calculate GST</a>' },
      { type: "cta", title: "Calculate GST at the new 2025 rates", text: "Enter any amount, pick the new rate (0%, 5%, 18% or 40%) and get an instant CGST/SGST/IGST breakdown." }
    ]
  },
  {
    slug: "e-invoicing-gst-india-2025",
    title: "E-Invoicing Under GST India 2025: Complete Guide \u2014 Applicability, IRN, 30-Day Rule & Penalties",
    description: "Complete guide to GST e-invoicing in India 2025 \u2014 who must comply (\u20B95 Crore threshold), how IRN generation works, the new 30-day reporting rule for \u20B910 Crore+ businesses, exemptions, and penalties.",
    category: "GST Compliance",
    readTime: "11 min",
    date: "2025-10-03",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=75&auto=format&fit=crop", alt: "Digital invoice on laptop screen representing e-invoicing system" },
      { type: "lead", text: "If your business has crossed \u20B95 Crore in annual turnover at any point since 2017-18, you are legally required to generate e-invoices for every B2B transaction. No exceptions, no grace period \u2014 any B2B invoice without a valid IRN (Invoice Reference Number) is treated as legally non-existent under GST law. Your buyer cannot claim ITC on it." },
      { type: "tldr", items: [
        "E-invoicing is mandatory for businesses with <strong>Annual Aggregate Turnover (AATO) above \u20B95 Crore</strong> in any year since 2017-18.",
        "From <strong>April 1, 2025</strong>, businesses with \u20B910 Crore+ AATO must upload invoices to the IRP within <strong>30 days</strong> of the invoice date, or the upload is rejected.",
        "An invoice without a valid <strong>IRN (Invoice Reference Number)</strong> is legally non-existent \u2014 the buyer cannot claim ITC on it.",
        "Exempt categories include <strong>SEZ units, banks, NBFCs, insurers, GTAs, and passenger transport services</strong>.",
        "Penalty for missing an IRN is <strong>\u20B910,000 per invoice or 100% of the tax amount</strong>, whichever is higher.",
        "Once generated, an IRN can only be cancelled <strong>within 24 hours</strong> \u2014 after that, a credit note is required."
      ] },
      { type: "p", text: "And from April 1, 2025, a new time-bomb rule kicked in: businesses with \u20B910 Crore+ turnover must upload invoices to the <strong>Invoice Registration Portal (IRP) within 30 days</strong> of the invoice date \u2014 or the IRP permanently rejects it." },
      { type: "p", text: "This guide explains the entire e-invoicing system from scratch: what it is, who it applies to, how to generate an IRN, what the 30-day rule means for your workflow, who is exempt, and what happens if you get it wrong." },
      { type: "h2", text: "What Is E-Invoicing Under GST?" },
      { type: "p", text: "E-invoicing does <strong>not</strong> mean generating invoices on a government portal. You continue creating invoices using your own billing or ERP software. What changes is the <strong>reporting step</strong>:" },
      { type: "p", text: "Every eligible B2B invoice must be <strong>uploaded to the Invoice Registration Portal (IRP)</strong> \u2014 the government's centralised invoice authentication server. The IRP:" },
      { type: "ul", items: [
        "Validates the invoice data (checks GSTIN, HSN codes, invoice values)",
        "Checks for duplicates",
        "Generates a unique <strong>IRN (Invoice Reference Number)</strong> \u2014 a 64-character hash string",
        "Attaches a <strong>QR code</strong> containing key invoice details",
        "Digitally signs the invoice",
        "Returns the authenticated invoice to you"
      ] },
      { type: "p", text: "<strong>Only an invoice with a valid IRN is a legally valid tax invoice.</strong> Without IRN, the buyer cannot claim ITC, and you face penalties." },
      { type: "highlight", html: '<strong>Source:</strong> <a href="https://einvoice1.gst.gov.in" target="_blank" rel="noopener noreferrer">CBIC e-Invoice portal</a> \xB7 <a href="https://cleartax.in/s/e-invoicing-gst" target="_blank" rel="noopener noreferrer">Cleartax e-Invoicing Guide</a> \xB7 <a href="https://tallysolutions.com/gst/e-invoicing-limit-india/" target="_blank" rel="noopener noreferrer">TallySolutions e-Invoice Guide</a>' },
      { type: "h2", text: "Who Must Generate E-Invoices? (Applicability)" },
      { type: "h3", text: "Current Threshold: \u20B95 Crore AATO" },
      { type: "p", text: "As of FY 2025\u201326, e-invoicing is mandatory for all GST-registered businesses whose <strong>Annual Aggregate Turnover (AATO)</strong> exceeds <strong>\u20B95 Crore</strong> in any financial year from 2017-18 onwards." },
      { type: "table", headers: ["AATO (Any Year from 2017-18)", "E-Invoicing Required?"], rows: [
        ["Below \u20B95 Crore", "No (voluntary)"],
        ["\u20B95 Crore or above", "<strong>Yes \u2014 mandatory</strong>"]
      ] },
      { type: "p", text: "<strong>AATO is cumulative across all GSTINs under the same PAN.</strong> If you have branches in multiple states and your combined turnover across all GSTINs under one PAN crosses \u20B95 Crore, every GSTIN under that PAN is covered." },
      { type: "h3", text: "How the Threshold Has Evolved" },
      { type: "table", headers: ["Phase", "Effective Date", "Threshold"], rows: [
        ["Phase 1", "October 1, 2020", "\u20B9500 Crore+"],
        ["Phase 2", "January 1, 2021", "\u20B9100 Crore+"],
        ["Phase 3", "April 1, 2021", "\u20B950 Crore+"],
        ["Phase 4", "April 1, 2022", "\u20B920 Crore+"],
        ["Phase 5", "October 1, 2022", "\u20B910 Crore+"],
        ["Phase 6", "August 1, 2023", "<strong>\u20B95 Crore+</strong> (current)"],
        ["Proposed next phase", "To be notified", "\u20B92 Crore+"]
      ] },
      { type: "p", text: "The direction is clear \u2014 the government is steadily extending e-invoicing to smaller businesses. If your turnover is between \u20B92\u20135 Crore, adopt voluntarily now to avoid a compliance scramble when the \u20B92 Crore threshold is notified." },
      { type: "h3", text: "Which Transactions Require E-Invoices?" },
      { type: "table", headers: ["Transaction Type", "E-Invoice Required?"], rows: [
        ["B2B supply of goods", "\u2705 Yes"],
        ["B2B supply of services", "\u2705 Yes"],
        ["Exports (with or without payment of IGST)", "\u2705 Yes"],
        ["Supplies to government departments (B2G)", "\u2705 Yes"],
        ["Credit notes (B2B)", "\u2705 Yes"],
        ["Debit notes (B2B)", "\u2705 Yes"],
        ["B2C supplies (to unregistered buyers)", "\u274C No (but QR code mandatory if &gt;\u20B92 lakh)"],
        ["Exempt supplies", "\u274C No"],
        ["Import of services", "\u274C No"]
      ] },
      { type: "h2", text: "Who Is Exempt from E-Invoicing?" },
      { type: "p", text: "Even if your turnover exceeds \u20B95 Crore, these categories are <strong>excluded</strong>:" },
      { type: "ul", items: [
        "<strong>SEZ Units</strong> (supplies from Special Economic Zones)",
        "<strong>Banks and financial institutions</strong>",
        "<strong>NBFCs (Non-Banking Financial Companies)</strong>",
        "<strong>Insurance companies</strong> (on their own policy documents)",
        "<strong>Goods Transport Agencies (GTAs)</strong>",
        "<strong>Passenger transport services</strong> (buses, metros, railways)",
        "<strong>Multiplex cinemas</strong> (for ticket sales)"
      ] },
      { type: "highlight", html: '<strong>Pro Tip:</strong> If your business falls into an exempt category, use the <strong>"E-Invoice Exemption Declaration"</strong> on the GST portal (einvoice1.gst.gov.in) to avoid automated compliance notices being generated against your GSTIN.' },
      { type: "h2", text: "The 30-Day Rule: New from April 1, 2025" },
      { type: "p", text: "This is the change that caught thousands of businesses off-guard." },
      { type: "p", text: "<strong>The rule:</strong> Businesses with an AATO of <strong>\u20B910 Crore or more</strong> must upload invoices (and credit/debit notes) to the IRP <strong>within 30 days of the invoice date</strong>. If the invoice is older than 30 days, the IRP will <strong>reject</strong> the upload \u2014 the IRN cannot be generated, and the invoice is invalid." },
      { type: "highlight", html: '<strong>Source:</strong> <a href="https://www.gstn.org.in" target="_blank" rel="noopener noreferrer">GSTN Advisory dated November 5, 2024</a> \u2014 effective April 1, 2025' },
      { type: "h3", text: "What This Means in Practice" },
      { type: "table", headers: ["Scenario", "Outcome"], rows: [
        ["Invoice dated April 1 \u2014 uploaded April 28", "\u2705 Accepted (within 30 days)"],
        ["Invoice dated April 1 \u2014 uploaded May 2", "\u274C Rejected (31 days \u2014 too late)"],
        ["Credit note dated April 15 \u2014 uploaded May 20", "\u274C Rejected (35 days)"],
        ["Invoice dated March 30 \u2014 uploaded April 25", "\u274C Rejected (26 days from March 30 is April 25 \u2014 wait, yes 26 days \u2014 check calendar carefully)"]
      ] },
      { type: "p", text: "<strong>Why this matters:</strong> Many businesses, especially those running quarterly billing cycles or those with billing delays, used to upload invoices in bulk at month-end for the whole quarter. That workflow is now illegal for \u20B910 Crore+ businesses. Every invoice must be uploaded within 30 days of issue." },
      { type: "h3", text: "Businesses Affected by the 30-Day Rule" },
      { type: "p", text: "This change expanded the 30-day rule from its earlier scope of \u20B9100 Crore+ to now include all businesses with \u20B910 Crore+ AATO \u2014 a 10x expansion of scope that brings hundreds of thousands of mid-sized companies into the stricter timeline." },
      { type: "image", src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=75&auto=format&fit=crop", alt: "Business team reviewing digital compliance documents" },
      { type: "h2", text: "How to Generate an E-Invoice (IRN): Step by Step" },
      { type: "h3", text: "Step 1 \u2014 Prepare Your ERP / Billing Software" },
      { type: "p", text: "Your billing software must:" },
      { type: "ul", items: [
        "Support JSON format (GST INV-01 schema)",
        "Be configured with your GSTIN credentials",
        "Have IRP integration (via API or GST Suvidha Provider \u2014 GSP)"
      ] },
      { type: "p", text: "Most major software (Tally Prime, Zoho Books, ClearTax, QuickBooks, Busy) has native IRP integration. Update to the latest version and enable the e-invoice feature." },
      { type: "h3", text: "Step 2 \u2014 Create the Invoice in Your Software" },
      { type: "p", text: "Raise the invoice as usual, ensuring all mandatory fields are populated:" },
      { type: "ul", items: [
        "Supplier GSTIN, name, address",
        "Buyer GSTIN, name, address, place of supply",
        "Invoice number, date, and type (regular / credit note / debit note)",
        "Item details: description, HSN code, quantity, unit price",
        "Tax breakup: CGST, SGST, IGST amounts",
        "Total invoice value"
      ] },
      { type: "h3", text: "Step 3 \u2014 Upload to IRP" },
      { type: "p", text: "Your software automatically sends the invoice data to the IRP in JSON format (either via direct API or through a GSP intermediary). The IRP:" },
      { type: "ul", items: [
        "Validates GSTIN of buyer and seller against the GST database",
        "Checks HSN codes",
        "Verifies no duplicate IRN for same invoice number + GSTIN + FY"
      ] },
      { type: "h3", text: "Step 4 \u2014 Receive IRN and QR Code" },
      { type: "p", text: "If validated successfully, the IRP returns:" },
      { type: "ul", items: [
        "<strong>IRN</strong> \u2014 64-character unique hash (store this permanently)",
        "<strong>QR Code</strong> \u2014 contains supplier/buyer GSTIN, invoice number, date, value, HSN, and IRN",
        "<strong>Digitally signed JSON</strong> \u2014 the authenticated invoice payload"
      ] },
      { type: "p", text: "Print or embed the IRN and QR code on your invoice. This authenticated invoice is the only valid version." },
      { type: "h3", text: "Step 5 \u2014 GSTR-1 Auto-Population" },
      { type: "p", text: "The IRP automatically transmits the validated invoice data to:" },
      { type: "ul", items: [
        "<strong>Your GSTR-1</strong> \u2014 invoice appears in your outward supply dashboard",
        "<strong>E-Way Bill portal</strong> \u2014 if goods require e-way bill, Part A is auto-populated"
      ] },
      { type: "p", text: "This eliminates duplicate data entry for e-invoiced transactions." },
      { type: "h2", text: "How Do You Cancel an E-Invoice?" },
      { type: "p", text: "Once an IRN is generated, the invoice can only be <strong>cancelled within 24 hours</strong> on the IRP. After 24 hours, the IRN is permanent." },
      { type: "p", text: "If you need to cancel after 24 hours:" },
      { type: "ul", items: [
        "Issue a <strong>credit note</strong> linked to the original IRN",
        "The credit note also requires IRN generation",
        "Report the credit note in GSTR-1 Table 9B"
      ] },
      { type: "p", text: "<strong>You cannot generate a new IRN for a cancelled IRN's invoice number in the same financial year.</strong> Use a new invoice number." },
      { type: "h2", text: "What Are the Penalties for E-Invoicing Non-Compliance?" },
      { type: "table", headers: ["Offence", "Penalty"], rows: [
        ["Invoice issued without IRN (when required)", "\u20B910,000 per invoice OR 100% of tax amount \u2014 whichever is higher"],
        ["Incorrect invoice (QR code missing, invalid IRN)", "Up to \u20B925,000 per invoice"],
        ["Buyer loses ITC", "Full ITC on that invoice \u2014 non-recoverable"],
        ["Goods intercepted without valid e-invoice", "Detention + 100% tax penalty"]
      ] },
      { type: "p", text: "The buyer impact is the most immediate consequence in practice. If you raise a B2B invoice without an IRN and your buyer unknowingly claims ITC on it, the ITC will be disallowed during scrutiny and the buyer will receive a demand notice. This permanently damages your vendor relationship." },
      { type: "h2", text: "What Are the Most Common E-Invoicing Mistakes to Avoid?" },
      { type: "steps", items: [
        "<strong>Uploading after 30 days (for \u20B910 Cr+ businesses)</strong> \u2014 IRP rejects it silently with no grace period",
        "<strong>Using wrong HSN codes</strong> \u2014 IRP validates HSN codes from April 2025 onwards; mismatches cause rejection",
        "<strong>Not updating buyer GSTIN</strong> \u2014 If buyer's GSTIN is cancelled or inactive, the IRP may flag the invoice",
        "<strong>Re-using cancelled invoice numbers</strong> \u2014 Not allowed in the same FY",
        "<strong>Assuming services don't need e-invoicing</strong> \u2014 IT, consulting, legal services are all B2B and require IRN if turnover is above \u20B95 Crore",
        "<strong>Not linking credit notes to original IRN</strong> \u2014 Credit notes without the original IRN reference are harder to reconcile"
      ] },
      { type: "h2", text: "E-Invoicing and Its Impact on GSTR-1 Filing" },
      { type: "p", text: "This is a major compliance benefit that gets overlooked:" },
      { type: "ul", items: [
        "Every e-invoice is <strong>auto-populated into your GSTR-1</strong> outward supply tables",
        "For \u20B95 Crore+ businesses filing GSTR-1 monthly, nearly all B2B invoices should appear pre-filled",
        "You only need to manually add invoices that don't require e-invoicing (B2C, exempt, etc.)",
        "Reconciliation errors between GSTR-1 and actual invoices are dramatically reduced"
      ] },
      { type: "p", text: 'For more on filing GSTR-1 correctly, see our <a href="/blog/how-to-file-gstr-1">How to File GSTR-1 guide</a>.' },
      { type: "highlight", html: '<strong>GST calculation reminder:</strong> Before raising any B2B e-invoice, verify the exact CGST + SGST or IGST amounts using <a href="https://gstcalculator.me">gstcalculator.me</a>. Errors in the tax amount on an e-invoice can only be corrected by cancellation (within 24 hours) or credit note.' },
      { type: "h2", text: "Key Portals and Resources" },
      { type: "table", headers: ["Resource", "URL"], rows: [
        ["IRP \u2014 generate and manage e-invoices", '<a href="https://einvoice1.gst.gov.in" target="_blank" rel="noopener noreferrer">einvoice1.gst.gov.in</a>'],
        ["GSTN e-invoice helpdesk", '<a href="https://einvoice1.gst.gov.in/Others/HelpDesk" target="_blank" rel="noopener noreferrer">einvoice1.gst.gov.in/Others/HelpDesk</a>'],
        ["GST main portal", '<a href="https://www.gst.gov.in" target="_blank" rel="noopener noreferrer">gst.gov.in</a>'],
        ["CBIC GST notifications", '<a href="https://www.cbic.gov.in" target="_blank" rel="noopener noreferrer">cbic.gov.in</a>']
      ] },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "E-invoicing is no longer optional for mid-sized and large businesses. The compliance steps are:" },
      { type: "steps", items: [
        "Check if your AATO crosses \u20B95 Crore in any year since 2017-18",
        "Ensure your billing software has IRP integration",
        "If your AATO is \u20B910 Crore+, set a 30-day upload deadline for every invoice",
        "Train your accounts team on cancellation rules and credit note requirements",
        "Verify HSN codes are correct before uploading \u2014 IRP now validates them"
      ] },
      { type: "p", text: 'Use <a href="https://gstcalculator.me">gstcalculator.me</a> to compute correct GST amounts before raising invoices \u2014 eliminating tax errors before the IRP upload is far easier than issuing credit notes after.' },
      { type: "divider" },
      { type: "p", text: 'Related: <a href="/blog/how-to-file-gstr-1">How to File GSTR-1</a> \xB7 <a href="/blog/gst-invoice-format-india">GST Invoice Format India</a> \xB7 <a href="/blog/hsn-code-list-india-2025">HSN Code List India 2025</a> \xB7 <a href="/blog/gst-registration-process-india">GST Registration Process India</a>' },
      { type: "h2", text: "E-Invoicing \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is the current e-invoicing turnover threshold?", a: "E-invoicing is mandatory for all GST-registered businesses with Annual Aggregate Turnover (AATO) above \u20B95 Crore in any financial year from 2017-18 onwards." },
        { q: "What happens if an invoice is uploaded after 30 days?", a: "For businesses with \u20B910 Crore+ AATO, the IRP rejects uploads made more than 30 days after the invoice date \u2014 the IRN cannot be generated and the invoice is invalid." },
        { q: "Can a buyer claim ITC on an invoice without an IRN?", a: "No. An invoice without a valid IRN is treated as legally non-existent under GST law, so the buyer cannot claim Input Tax Credit on it." },
        { q: "How long do I have to cancel an e-invoice?", a: "An IRN can only be cancelled within 24 hours of generation. After that, you must issue a credit note linked to the original IRN instead." },
        { q: "Are banks and NBFCs required to generate e-invoices?", a: "No. Banks, NBFCs, insurance companies, SEZ units, GTAs, and passenger transport services are exempt from e-invoicing even if their turnover exceeds \u20B95 Crore." }
      ] },
      { type: "cta", title: "Compute exact GST before every IRN upload", text: "Verify CGST, SGST, and IGST on any invoice value in seconds \u2014 fewer errors mean fewer credit notes." }
    ]
  },
  {
    slug: "e-way-bill-gst-india-2025",
    title: "E-Way Bill Under GST India 2025: Complete Guide \u2014 Rules, Generation, Validity & Penalties",
    description: "Complete guide to GST e-way bills in India \u2014 when they're required, how to generate on the portal, validity periods, blocking rules, and the hefty penalties for transporting goods without one.",
    category: "GST Compliance",
    readTime: "11 min",
    date: "2025-10-04",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=1200&q=75&auto=format&fit=crop", alt: "Truck on highway representing goods transport and e-way bill compliance" },
      { type: "lead", text: "If goods worth more than \u20B950,000 are being moved anywhere in India \u2014 between states, within a state, or even from a warehouse to a customer \u2014 an E-Way Bill must accompany them. No E-Way Bill means the goods can be detained at any check post, and the penalty starts at 100% of the tax due." },
      { type: "tldr", items: [
        "An e-way bill is required for any consignment of goods worth more than <strong>\u20B950,000</strong> moving interstate or, in many states, intrastate.",
        "It must be <strong>generated before dispatch</strong> \u2014 there is no retroactive generation once goods are in transit.",
        "Validity is <strong>distance-based</strong>, ranging from 1 day (up to 100 km) to 20 days (above 2,000 km).",
        "Two consecutive missed <strong>GSTR-3B filings block e-way bill generation</strong> for that GSTIN.",
        "Penalty for goods moving without a valid EWB is <strong>200% of the applicable tax (minimum \u20B910,000)</strong>, plus possible vehicle seizure.",
        "For e-invoiced consignments, <strong>Part A of the e-way bill auto-populates</strong> from the IRN, removing duplicate data entry."
      ] },
      { type: "p", text: "Yet despite being a fundamental part of GST compliance since 2018, e-way bills remain a source of confusion for thousands of businesses. When is it needed? Who generates it \u2014 the supplier, buyer, or transporter? How long is it valid? What happens if it expires mid-transit?" },
      { type: "p", text: "This guide answers all of it." },
      { type: "h2", text: "What Is an E-Way Bill?" },
      { type: "p", text: "An E-Way Bill (EWB) is an <strong>electronic document generated on the GST portal</strong> that must accompany any consignment of goods exceeding \u20B950,000 in value. It is:" },
      { type: "ul", items: [
        "<strong>Not an invoice</strong> \u2014 it's a movement document",
        "<strong>Generated before dispatch</strong> \u2014 not after delivery",
        "Tied to a specific vehicle number (or updated during transit)",
        "Valid for a specific number of days based on distance"
      ] },
      { type: "p", text: "The e-way bill system serves three purposes: it enables real-time tracking of goods movement, reduces tax evasion (goods moving without invoice/bill), and provides a digital audit trail for every consignment." },
      { type: "highlight", html: '<strong>Official e-way bill portal:</strong> <a href="https://ewaybillgst.gov.in" target="_blank" rel="noopener noreferrer">ewaybillgst.gov.in</a>' },
      { type: "h2", text: "When Is an E-Way Bill Required?" },
      { type: "h3", text: "Threshold: Value > \u20B950,000" },
      { type: "p", text: "An e-way bill is required when the <strong>consignment value exceeds \u20B950,000</strong>. This applies to:" },
      { type: "ul", items: [
        "Interstate movement of goods (one state to another)",
        "Intrastate movement (within the same state) \u2014 once the state enables it",
        "Movement of goods for reasons other than supply (job work, exhibition, branch transfer, etc.)",
        "Import and export consignments within India"
      ] },
      { type: "h3", text: "Even Below \u20B950,000 \u2014 When E-Way Bill Is Still Required" },
      { type: "p", text: "Some states mandate e-way bills for smaller consignments. Additionally:" },
      { type: "ul", items: [
        "<strong>Interstate movement</strong> of certain specified goods (e.g., notified goods) may require e-way bills regardless of value",
        "<strong>Job work</strong> movement of goods (even if not a supply) requires EWB if value &gt; \u20B950,000",
        "<strong>Handicraft goods</strong> moved by a person exempt from registration requires EWB for interstate movement regardless of value"
      ] },
      { type: "h3", text: "When E-Way Bill Is NOT Required" },
      { type: "table", headers: ["Scenario", "EWB Required?"], rows: [
        ["Consignment value \u2264 \u20B950,000", "No (but some states may require)"],
        ["Non-motorised transport (cart, cycle)", "No"],
        ["Goods transported within 50 km (supplier to transporter)", "No"],
        ["Certain exempt goods (specified by government)", "No"],
        ["Movement by railways (consignee must generate before collection)", "Special rules apply"],
        ["Personal goods, household effects", "No"],
        ["Goods under customs seal (transit)", "No"]
      ] },
      { type: "p", text: '<strong>Commonly exempt goods include:</strong> Fresh milk, curd, lassi, buttermilk; unprocessed tea, coffee, pepper, raw jute; fresh vegetables and fruits (unprocessed); unworked coral, unset precious/semi-precious stones. Verify the full list at <a href="https://ewaybillgst.gov.in" target="_blank" rel="noopener noreferrer">ewaybillgst.gov.in</a>.' },
      { type: "h2", text: "Who Generates the E-Way Bill?" },
      { type: "p", text: "The responsibility depends on who is initiating the movement:" },
      { type: "table", headers: ["Scenario", "Who Generates EWB"], rows: [
        ["Supplier dispatching goods", "<strong>Supplier</strong>"],
        ["Buyer collecting goods (ex-works)", "<strong>Buyer</strong>"],
        ["Third-party transporter moving goods", "<strong>Transporter</strong> (using supplier's credentials if supplier hasn't generated)"],
        ["Goods owner cannot generate EWB", "Transporter is responsible"],
        ["Import consignment (goods entering India)", "Importer or their agent"]
      ] },
      { type: "p", text: "<strong>Key rule:</strong> If the registered supplier fails to generate the EWB before handover to the transporter, <strong>the transporter must generate it</strong> before movement begins. There's no excuse for goods moving without an EWB \u2014 the responsibility falls on whoever initiates movement." },
      { type: "h2", text: "What Information Goes Into an E-Way Bill?" },
      { type: "p", text: "The EWB has two parts:" },
      { type: "h3", text: "Part A \u2014 Invoice Details (Filled by Supplier/Buyer)" },
      { type: "ul", items: [
        "GSTIN of supplier",
        "GSTIN of recipient (or state code if unregistered)",
        "Place of dispatch and delivery",
        "Document type (invoice, delivery challan, etc.) and document number",
        "Value of consignment",
        "HSN code (first 2 digits minimum)",
        "Reason for transportation (supply, job work, exhibition, etc.)"
      ] },
      { type: "h3", text: "Part B \u2014 Vehicle Details (Filled by Transporter)" },
      { type: "ul", items: [
        "Vehicle number (for road transport)",
        "Transporter ID / LR number (for rail, air, ship)"
      ] },
      { type: "p", text: "<strong>Part A alone generates an EWB number. The bill is only complete (and the vehicle can move) when Part B is also filled.</strong>" },
      { type: "image", src: "https://images.unsplash.com/photo-1553413077-190dd305871c?w=1200&q=75&auto=format&fit=crop", alt: "Warehouse with goods ready for dispatch and transport documentation" },
      { type: "h2", text: "How to Generate an E-Way Bill: Step by Step" },
      { type: "h3", text: "Step 1 \u2014 Login to ewaybillgst.gov.in" },
      { type: "p", text: "Use your GSTIN credentials. First-time users must register on the e-way bill portal separately from the main GST portal (though it uses the same GSTIN)." },
      { type: "h3", text: "Step 2 \u2014 Go to E-Way Bill \u2192 Generate New" },
      { type: "p", text: "Select the document type (outward or inward supply), enter invoice details, consignee/consignor details, and HSN code." },
      { type: "h3", text: "Step 3 \u2014 Enter Transportation Details (Part B)" },
      { type: "p", text: "Enter the vehicle number, transporter ID, or LR/RR number as applicable." },
      { type: "h3", text: "Step 4 \u2014 Submit and Download" },
      { type: "p", text: "On submission, a unique <strong>EWB number</strong> is generated. Download the e-way bill document (printable) and share it with the driver/transporter. It must accompany the goods throughout transit." },
      { type: "h3", text: "Generating E-Way Bills in Bulk" },
      { type: "p", text: "For businesses dispatching multiple consignments daily, bulk generation via JSON file upload is available. Most accounting software (Tally, Zoho, Busy) supports bulk EWB generation directly from the invoice module." },
      { type: "h3", text: "Auto-Generation from E-Invoice" },
      { type: "p", text: "If you generate an <strong>e-invoice (IRN)</strong> for the consignment and the value is &gt; \u20B950,000, Part A of the e-way bill is <strong>automatically populated</strong> from the e-invoice data. You only need to add vehicle details (Part B) before dispatch. This eliminates duplicate data entry." },
      { type: "h2", text: "E-Way Bill Validity: How Long Does It Last?" },
      { type: "p", text: "Validity is based on distance \u2014 starting from the time of generation:" },
      { type: "table", headers: ["Distance", "Validity Period"], rows: [
        ["Up to 100 km", "<strong>1 day</strong>"],
        ["100 km \u2013 300 km", "<strong>3 days</strong>"],
        ["300 km \u2013 500 km", "<strong>5 days</strong>"],
        ["500 km \u2013 1,000 km", "<strong>10 days</strong>"],
        ["1,000 km \u2013 2,000 km", "<strong>15 days</strong>"],
        ["Above 2,000 km", "<strong>20 days</strong>"]
      ] },
      { type: "highlight", html: "<strong>For ODC (Over-Dimensional Cargo):</strong> All distance bands get double the above validity." },
      { type: "h3", text: "What If the EWB Expires Before Delivery?" },
      { type: "p", text: "If goods are in transit when the e-way bill expires (due to delays \u2014 floods, accidents, breakdowns, etc.), you can <strong>extend the validity</strong> on the e-way bill portal. Extension requests can be submitted from 8 hours before expiry to 8 hours after expiry. Beyond that window, the bill cannot be extended." },
      { type: "h2", text: "How Do You Update the Vehicle Number Mid-Transit?" },
      { type: "p", text: "If goods are transhipped to a different vehicle mid-way (e.g., goods moved from truck to container), the <strong>vehicle number must be updated</strong> on the e-way bill portal before the second vehicle begins moving. This is called Part B updating and is done by the transporter or the consignor." },
      { type: "h2", text: "When Does the GST Portal Block E-Way Bill Generation?" },
      { type: "p", text: "The GST portal automatically blocks e-way bill generation for taxpayers who:" },
      { type: "ul", items: [
        "Have <strong>not filed GSTR-3B</strong> for 2 or more consecutive tax periods",
        "Have GST registration suspended or cancelled"
      ] },
      { type: "p", text: "This is a powerful compliance lever \u2014 it ties e-way bill access directly to return filing compliance. Businesses with pending GSTR-3B filings cannot generate EWBs, effectively stopping their goods movement." },
      { type: "p", text: "<strong>Fix:</strong> File all pending GSTR-3B returns. The block is lifted automatically within 24 hours of the portal processing the filings." },
      { type: "p", text: 'For more on GSTR-3B filing, see our <a href="/blog/how-to-file-gstr-3b">How to File GSTR-3B guide</a>.' },
      { type: "h2", text: "What Are the Penalties for E-Way Bill Violations?" },
      { type: "p", text: "The consequences of moving goods without a valid e-way bill are severe:" },
      { type: "h3", text: "Penalty under Section 129" },
      { type: "p", text: "Goods transported without a valid EWB are liable for <strong>detention</strong>. Penalty:" },
      { type: "table", headers: ["Goods Type", "Penalty"], rows: [
        ["Taxable goods", "200% of tax applicable on goods (tax \xD7 2), minimum \u20B910,000"],
        ["Exempt goods", "2% of goods value or \u20B925,000 \u2014 whichever is less"]
      ] },
      { type: "p", text: "<strong>Additionally:</strong> The vehicle can be seized until penalty is paid." },
      { type: "h3", text: "Penalty under Section 122" },
      { type: "p", text: "Transporting goods without documents (including EWB) constitutes a tax offence under Section 122 \u2014 penalty up to \u20B910,000 or 100% of tax, whichever is higher." },
      { type: "h3", text: "Practical Consequences" },
      { type: "ul", items: [
        "Goods detained at check post = supply chain disruption",
        "Customer receives goods late or not at all",
        "ITC dispute if buyer questions why goods arrived without proper documentation",
        "Repeat violations can trigger GST audit"
      ] },
      { type: "h2", text: "E-Way Bill for Specific Scenarios" },
      { type: "h3", text: "Job Work" },
      { type: "p", text: "When goods are sent to a job worker (e.g., for processing, manufacturing), an e-way bill is required even though it's not a supply. Use <strong>Delivery Challan</strong> as the document type (not invoice). The challan value determines the \u20B950,000 threshold." },
      { type: "h3", text: "Branch Transfers" },
      { type: "p", text: "Moving goods from your warehouse to a branch in another state requires an EWB. Even though it's not a sale, it's a taxable supply (branch to branch transfer is treated as a supply between two different GSTINs). Verify GST on the transfer and generate EWB accordingly." },
      { type: "h3", text: "Exports" },
      { type: "p", text: "Export consignments require an EWB from the supplier's location to the port. The EWB is linked to the shipping bill at the port." },
      { type: "h3", text: "Return of Goods" },
      { type: "p", text: "If a customer returns goods, the buyer generates an EWB for the return movement \u2014 treating themselves as the supplier for that leg." },
      { type: "h2", text: "E-Way Bill and the 2025 IRP Integration" },
      { type: "p", text: "From April 2025, e-way bill portal is more tightly integrated with the IRP:" },
      { type: "ul", items: [
        "For businesses generating e-invoices (\u20B95 Crore+ AATO), the EWB Part A is <strong>auto-populated from the IRN</strong> \u2014 no separate data entry",
        "For certain goods categories, generating the e-way bill is only possible through the IRP (not the standalone EWB portal)",
        "This integration will expand to more categories progressively"
      ] },
      { type: "p", text: 'Read more about e-invoicing requirements in our <a href="/blog/e-invoicing-gst-india-2025">E-Invoicing Under GST guide</a>.' },
      { type: "h2", text: "What Are the Key Tips for Smooth E-Way Bill Compliance?" },
      { type: "steps", items: [
        "<strong>Generate EWB before the vehicle starts moving</strong> \u2014 not after the driver calls from the check post",
        "<strong>Always file GSTR-3B on time</strong> \u2014 two missed filings block your EWB access",
        "<strong>Update Part B before transhipment</strong> \u2014 each vehicle carrying your goods must be registered on the EWB",
        "<strong>Check EWB expiry date</strong> \u2014 especially for long-distance consignments, confirm delivery time vs validity period before dispatch",
        "<strong>For e-invoice users</strong> \u2014 let your billing software auto-generate EWB Part A from the IRN to avoid double-entry errors",
        "<strong>Keep EWBs accessible offline</strong> \u2014 drivers should have a printed copy, not just a screenshot, in case of network issues at check posts"
      ] },
      { type: "highlight", html: 'Verify the correct HSN code and GST rate for your goods before generating the EWB using <a href="https://gstcalculator.me">gstcalculator.me</a> \u2014 the HSN and tax value entered in the EWB must match your invoice exactly.' },
      { type: "h2", text: "External References" },
      { type: "divider" },
      { type: "sourceLink", href: "https://ewaybillgst.gov.in", label: "ewaybillgst.gov.in \u2014 official EWB generation portal" },
      { type: "sourceLink", href: "https://www.cbic.gov.in", label: "CBIC E-Way Bill rules \u2014 Rule 138 of CGST Rules" },
      { type: "sourceLink", href: "https://www.gstn.org.in", label: "GSTN Advisory on EWB Blocking \u2014 compliance integration notice" },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "The e-way bill system is a non-negotiable part of goods movement under GST. The key rules to internalise:" },
      { type: "ul", items: [
        "\u20B950,000+ consignment value = EWB required for interstate movement",
        "Generate before dispatch \u2014 there's no retroactive EWB",
        "Validity is distance-based, not time-based from delivery",
        "Two missed GSTR-3B filings = EWB generation blocked",
        "Penalty for missing EWB = 200% of applicable tax (minimum \u20B910,000)",
        "E-invoice users get Part A auto-populated \u2014 no excuse for missing EWBs"
      ] },
      { type: "p", text: 'Related: <a href="/blog/e-invoicing-gst-india-2025">E-Invoicing Under GST India 2025</a> \xB7 <a href="/blog/how-to-file-gstr-3b">How to File GSTR-3B</a> \xB7 <a href="/blog/gst-invoice-format-india">GST Invoice Format India</a> \xB7 <a href="/blog/gst-late-fee-penalty-guide">GST Late Fee &amp; Penalty Guide</a>' },
      { type: "h2", text: "E-Way Bill \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is the minimum consignment value that needs an e-way bill?", a: "An e-way bill is required when the consignment value exceeds \u20B950,000, for interstate movement and, in many states, intrastate movement as well." },
        { q: "Who is responsible for generating the e-way bill?", a: "Whoever initiates the movement \u2014 the supplier when dispatching, the buyer when collecting goods ex-works, or the transporter if neither the supplier nor buyer generates it." },
        { q: "How long is an e-way bill valid?", a: "Validity is distance-based: 1 day up to 100 km, rising to 20 days for distances above 2,000 km. Over-Dimensional Cargo gets double the standard validity." },
        { q: "What happens if GSTR-3B is not filed?", a: "If GSTR-3B is not filed for two or more consecutive tax periods, e-way bill generation is automatically blocked for that GSTIN until the pending returns are filed." },
        { q: "What is the penalty for transporting goods without a valid e-way bill?", a: "Taxable goods attract a penalty of 200% of the applicable tax (minimum \u20B910,000), and the vehicle can be seized until the penalty is paid." }
      ] },
      { type: "cta", title: "Confirm tax value before every EWB", text: "Use the calculator to lock the right CGST/SGST/IGST split before you fill Part A." }
    ]
  },
  {
    slug: "gstin-format-verification-guide",
    title: "GSTIN: Format, How to Verify Any GST Number Online & Decode What It Means (2025)",
    description: "Complete guide to GSTIN \u2014 what the 15-digit format means digit by digit, how to verify any GST number on the official portal, how to spot fake GSTINs, and why verification matters for ITC.",
    category: "GST Basics",
    readTime: "9 min",
    date: "2025-10-05",
    updated: "2026-12-23",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=75&auto=format&fit=crop", alt: "Magnifying glass examining business documents for verification" },
      { type: "lead", text: "Every GST-registered business in India has a GSTIN \u2014 a 15-digit alphanumeric code that serves as the unique identifier for all their GST transactions. It appears on every invoice, every GST return, and every ITC claim." },
      { type: "tldr", items: [
        "GSTIN is a unique <strong>15-digit alphanumeric code</strong> assigned to every GST-registered business, derived from their PAN.",
        "The first 2 digits are the <strong>state code</strong>, digits 3-12 are the <strong>PAN</strong>, digit 14 is always <strong>'Z'</strong>, and digit 15 is a check code.",
        "The <strong>GST portal (gst.gov.in)</strong> is the only 100% authoritative source to verify a GSTIN's status, name, and registration type.",
        "A <strong>Composition scheme dealer cannot legally charge GST</strong> \u2014 if they do, that ITC cannot be claimed.",
        "Claiming ITC on an invoice with a <strong>fake or cancelled GSTIN</strong> leads to ITC reversal plus 18% p.a. interest on credit you have used, even though the fraud was the supplier's.",
        "A structurally fake GSTIN can often be spotted instantly \u2014 wrong character count, invalid state code, or digit 14 not being 'Z'."
      ] },
      { type: "p", text: "But here's what surprises many businesses: <strong>you should never trust a GSTIN you haven't verified.</strong> Fake GSTINs are used to generate fraudulent invoices for bogus ITC claims. If you buy from a supplier with a fake or cancelled GSTIN and claim ITC on that invoice, the ITC will be disallowed and you'll face a demand notice \u2014 even though you were the victim." },
      { type: "p", text: "This guide explains what GSTIN is, how to read its 15-digit structure, and how to verify any GSTIN in 30 seconds using the official government portal." },
      { type: "h2", text: "What Is GSTIN?" },
      { type: "p", text: "<strong>GSTIN</strong> stands for <strong>Goods and Services Tax Identification Number</strong>. It is a unique 15-digit alphanumeric code assigned to every person or entity that registers under the GST Act." },
      { type: "p", text: "GSTIN is:" },
      { type: "ul", items: [
        "<strong>Mandatory on all tax invoices</strong> \u2014 your GSTIN and the buyer's GSTIN must appear on every B2B invoice",
        "<strong>Required for filing GST returns</strong> \u2014 GSTR-1, GSTR-3B, and all other returns are filed under your GSTIN",
        "<strong>Linked to your PAN</strong> \u2014 the structure of GSTIN is derived from your PAN",
        "<strong>State-specific</strong> \u2014 if you operate in multiple states, you get a separate GSTIN for each state",
        "<strong>Public information</strong> \u2014 any person can look up any GSTIN on the government portal"
      ] },
      { type: "highlight", html: '<strong>Quick verification:</strong> Use <a href="https://gstcalculator.me">gstcalculator.me</a> for GST calculations, and the <a href="https://www.gst.gov.in" target="_blank" rel="noopener noreferrer">official GST portal</a> to verify any GSTIN instantly.' },
      { type: "h2", text: "What Does Each Digit of a GSTIN Mean?" },
      { type: "p", text: "A GSTIN looks like this: <strong>27AABCU9603R1ZX</strong>" },
      { type: "p", text: "Let's decode it position by position:" },
      { type: "table", headers: ["Position", "Digits", "Meaning", "Example"], rows: [
        ["1\u20132", "Digits 1-2", "<strong>State Code</strong> (2-digit Indian state/UT code)", "<code>27</code> = Maharashtra"],
        ["3\u201312", "Digits 3-12", "<strong>PAN of the taxpayer</strong> (10 characters, alpha-numeric)", "<code>AABCU9603R</code>"],
        ["13", "Digit 13", "<strong>Entity number</strong> \u2014 serial number of GST registrations under the same PAN in the same state", "<code>1</code> (first registration)"],
        ["14", "Digit 14", "<strong>'Z' by default</strong> \u2014 always the letter Z", "<code>Z</code>"],
        ["15", "Digit 15", "<strong>Check code</strong> \u2014 alpha or numeric, used for error detection", "<code>X</code>"]
      ] },
      { type: "h3", text: "State Codes Reference" },
      { type: "table", headers: ["Code", "State", "Code", "State"], rows: [
        ["01", "Jammu &amp; Kashmir", "18", "Assam"],
        ["02", "Himachal Pradesh", "19", "West Bengal"],
        ["03", "Punjab", "20", "Jharkhand"],
        ["04", "Chandigarh", "21", "Odisha"],
        ["06", "Haryana", "22", "Chhattisgarh"],
        ["07", "Delhi", "23", "Madhya Pradesh"],
        ["08", "Rajasthan", "24", "Gujarat"],
        ["09", "Uttar Pradesh", "27", "Maharashtra"],
        ["10", "Bihar", "29", "Karnataka"],
        ["11", "Sikkim", "32", "Kerala"],
        ["12", "Arunachal Pradesh", "33", "Tamil Nadu"],
        ["13", "Nagaland", "36", "Telangana"],
        ["14", "Manipur", "37", "Andhra Pradesh"],
        ["15", "Mizoram", "96", "Foreign country (for OIDAR)"],
        ["16", "Tripura", "97", "Other Territory"],
        ["17", "Meghalaya", "", ""]
      ] },
      { type: "p", text: "<strong>What the state code tells you:</strong> The first 2 digits of any GSTIN reveal the state where the supplier is registered. If a Maharashtra-based supplier gives you a GSTIN starting with <code>29</code> (Karnataka), something is wrong. Cross-check the state code against the billing address." },
      { type: "h3", text: "Reading the PAN in GSTIN" },
      { type: "p", text: "Digits 3\u201312 of the GSTIN are exactly the taxpayer's PAN. This means:" },
      { type: "ul", items: [
        "You can cross-verify the PAN against the GSTIN",
        "If a supplier's PAN doesn't match digits 3-12 of their GSTIN, the GSTIN is fake",
        "The 4th character of PAN reveals the entity type: <code>P</code> = Individual, <code>C</code> = Company, <code>H</code> = HUF, <code>F</code> = Firm, <code>T</code> = Trust, <code>B</code> = Body of Individuals"
      ] },
      { type: "p", text: "<strong>Example:</strong> GSTIN <code>27AABCU9603R1ZX</code> \u2014 PAN is <code>AABCU9603R</code>, 4th character is <code>C</code> \u2192 this is a company registered in Maharashtra." },
      { type: "h2", text: "How to Verify a GSTIN Online: Official Methods" },
      { type: "h3", text: "Method 1 \u2014 GST Portal (gst.gov.in) \u2014 Most Reliable" },
      { type: "steps", items: [
        'Go to <a href="https://www.gst.gov.in" target="_blank" rel="noopener noreferrer">gst.gov.in</a>',
        "Click <strong>Search Taxpayer</strong> in the top menu",
        "Select <strong>Search by GSTIN/UIN</strong>",
        "Enter the 15-digit GSTIN and complete the CAPTCHA",
        "Click <strong>Search</strong>"
      ] },
      { type: "p", text: "The portal displays:" },
      { type: "ul", items: [
        "Legal name of the business",
        "Trade name (if different)",
        "Registration type (Regular / Composition / IGST / TDS / TCS)",
        "<strong>Registration status</strong> (Active / Cancelled / Suspended)",
        "Date of registration",
        "State and jurisdiction",
        "Principal place of business",
        "Business constitution (proprietor, company, LLP, etc.)"
      ] },
      { type: "p", text: "<strong>This is the only 100% authoritative source.</strong> All other tools (ClearTax, Razorpay, etc.) fetch data from the same GSTN database \u2014 but the portal is the original source." },
      { type: "h3", text: "Method 2 \u2014 Search by PAN" },
      { type: "p", text: "If you have the taxpayer's PAN but not their GSTIN:" },
      { type: "steps", items: [
        "Go to gst.gov.in \u2192 Search Taxpayer \u2192 <strong>Search by PAN</strong>",
        "Enter the PAN",
        "All GSTINs registered under that PAN (across all states) are listed"
      ] },
      { type: "p", text: "This is useful for verifying whether a supplier has active registrations in the states where they claim to operate." },
      { type: "h3", text: "Method 3 \u2014 Search by Name" },
      { type: "steps", items: [
        "Go to gst.gov.in \u2192 Search Taxpayer \u2192 <strong>Search by Legal Name / Trade Name</strong>",
        "Enter the business name",
        "The portal returns all matching registrations"
      ] },
      { type: "p", text: "Useful when you have the business name but not the GSTIN." },
      { type: "image", src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=75&auto=format&fit=crop", alt: "Person using laptop to verify business GSTIN on GST portal" },
      { type: "h2", text: "What Should You Check When You Verify a GSTIN?" },
      { type: "p", text: "Don't just check if the GSTIN exists \u2014 check all of this:" },
      { type: "table", headers: ["What to Check", "Why It Matters"], rows: [
        ["<strong>Status: Active?</strong>", "A cancelled or suspended GSTIN cannot issue valid tax invoices"],
        ["<strong>State matches billing address?</strong>", "State code (digits 1-2) must match where goods/services are supplied from"],
        ["<strong>Business name matches invoice?</strong>", "The legal name on the portal must match the invoice"],
        ["<strong>Registration type</strong>", 'If listed as "Composition Dealer", they cannot charge GST on invoices \u2014 any GST charged is illegal'],
        ["<strong>Date of registration</strong>", "Invoice date must be after the registration date"]
      ] },
      { type: "h3", text: "The Composition Dealer Trap" },
      { type: "p", text: "This is one of the most common fraudulent invoicing patterns:" },
      { type: "ul", items: [
        "A <strong>Composition scheme taxpayer</strong> cannot charge GST on their outward supplies",
        "If a composition dealer issues you a GST invoice charging 18% CGST + SGST, they are doing so illegally",
        "You cannot claim ITC on such an invoice \u2014 the GST Council has clarified this explicitly",
        "Always check the registration type on the portal before accepting invoices from small suppliers"
      ] },
      { type: "h2", text: "How Do You Spot a Fake GSTIN Before You Even Verify?" },
      { type: "p", text: "A quick structural check can flag obvious fakes:" },
      { type: "steps", items: [
        "<strong>Count the characters</strong> \u2014 Must be exactly 15. 14 or 16 characters = fake",
        "<strong>Check digit 1-2</strong> \u2014 Must be a valid state code (01\u201337, 96, 97, 99). If it's <code>00</code>, <code>50</code>, <code>60</code>, <code>70</code>, <code>80</code>, <code>90</code> = fake",
        "<strong>Check digit 14</strong> \u2014 Must always be the letter <code>Z</code>. Any other character = fake",
        "<strong>Check digits 3-12 match a valid PAN format</strong> \u2014 PAN format is: 5 letters, 4 digits, 1 letter (e.g., AABCU9603R). If digits 3-12 don't follow this pattern = fake"
      ] },
      { type: "p", text: "<strong>Example of an obviously fake GSTIN:</strong> <code>99ABCDE12341ZX</code> \u2014 state code 99 doesn't exist, and PAN format <code>ABCDE1234</code> is wrong (should be 5 letters, 4 digits, 1 letter)." },
      { type: "h2", text: "Why GSTIN Verification Matters for ITC Claims" },
      { type: "p", text: "This is the practical reason verification is non-negotiable:" },
      { type: "p", text: "If you accept an invoice from a supplier with a <strong>cancelled or fake GSTIN</strong> and claim ITC on it:" },
      { type: "steps", items: [
        "The GSTIN won't appear in your <strong>GSTR-2B</strong> (because the supplier can't file returns with an invalid GSTIN)",
        "The department will notice the mismatch between your ITC claim and your GSTR-2B",
        "You'll receive a <strong>GST notice</strong> demanding reversal of ITC plus 18% p.a. interest on credit you have used",
        "You may also face a Section 122 penalty"
      ] },
      { type: "p", text: "<strong>The loss is yours even though the fraud was the supplier's.</strong> This is why verification before transactions \u2014 not after \u2014 is the only safe approach." },
      { type: "highlight", html: "<strong>Pro Tip:</strong> For high-value B2B suppliers, add GSTIN verification as a mandatory step in your vendor onboarding checklist. Reverify quarterly \u2014 suppliers can have their GSTIN suspended or cancelled at any time." },
      { type: "h2", text: "Can a Business Have Multiple GSTINs Under One PAN?" },
      { type: "p", text: "A business operating in multiple states must register separately in each state \u2014 meaning multiple GSTINs under the same PAN." },
      { type: "p", text: "<strong>Example:</strong> A company with operations in Delhi, Maharashtra, and Karnataka will have 3 GSTINs:" },
      { type: "ul", items: [
        "<code>07</code> + PAN + entity code (Delhi)",
        "<code>27</code> + PAN + entity code (Maharashtra)",
        "<code>29</code> + PAN + entity code (Karnataka)"
      ] },
      { type: "p", text: 'When verifying such a supplier, use "Search by PAN" to see all active registrations. If they invoice you from a Maharashtra address but you can only find a Delhi GSTIN, they may not have Maharashtra registration \u2014 creating ITC risk for you.' },
      { type: "h2", text: "GSTIN for Special Cases" },
      { type: "h3", text: "Unregistered Persons (URD)" },
      { type: "p", text: 'If your supplier is unregistered (below GST threshold), no GSTIN exists. For a few notified items, such as scrap or commercial rent, you pay the GST yourself under <strong>reverse charge</strong>. See our <a href="/blog/reverse-charge-mechanism-gst">Reverse Charge Mechanism guide</a> for details.' },
      { type: "h3", text: "Government Departments (GD) and PSUs" },
      { type: "p", text: "Government bodies have <strong>UIN (Unique Identification Number)</strong> instead of GSTIN. Format is similar (15 characters) but starts with the state code and has <code>D</code> for government department." },
      { type: "h3", text: "Non-Resident Taxable Persons" },
      { type: "p", text: "NRTPs operating in India temporarily have GSTINs starting with <code>99</code> (special code for non-residents)." },
      { type: "h2", text: "Using GSTIN in GSTR-1 Filing" },
      { type: "p", text: "When filing GSTR-1, you must enter the buyer's GSTIN for every B2B invoice in Table 4. An incorrect GSTIN in GSTR-1 means:" },
      { type: "ul", items: [
        "The invoice doesn't appear in the buyer's GSTR-2B",
        "The buyer cannot claim ITC",
        "The buyer will chase you for a correction",
        "You'll need to amend in the next period's GSTR-1"
      ] },
      { type: "p", text: "<strong>Always verify the GSTIN before entering it in GSTR-1.</strong> A single digit error causes significant downstream compliance problems." },
      { type: "p", text: 'For the complete GSTR-1 filing walkthrough, see our <a href="/blog/how-to-file-gstr-1">How to File GSTR-1 guide</a>.' },
      { type: "highlight", html: `<strong>Calculate GST first, then verify GSTIN:</strong> Use <a href="https://gstcalculator.me">gstcalculator.me</a> to compute the correct tax amounts for your invoice, then verify your buyer's GSTIN on the official portal before issuing.` },
      { type: "h2", text: "External References" },
      { type: "divider" },
      { type: "sourceLink", href: "https://www.gst.gov.in", label: "gst.gov.in Search Taxpayer \u2014 official GSTIN verification" },
      { type: "sourceLink", href: "https://www.cbic.gov.in", label: "CBIC GSTIN format rules \u2014 official format specification" },
      { type: "sourceLink", href: "https://www.gstn.org.in", label: "GSTN database \u2014 the underlying data source for all GSTIN lookups" },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "GSTIN verification is a 30-second task that can save you from significant ITC losses and compliance notices. Your checklist for every new supplier:" },
      { type: "checklist", items: [
        { mark: "\u2705", html: "Verify GSTIN is Active on gst.gov.in" },
        { mark: "\u2705", html: "Check state code matches supplier's location" },
        { mark: "\u2705", html: "Confirm legal name matches the invoice" },
        { mark: "\u2705", html: "Check registration type \u2014 reject invoices from Composition dealers charging GST" },
        { mark: "\u2705", html: "Verify registration date is before the invoice date" },
        { mark: "\u2705", html: "For multi-state suppliers, search by PAN to see all active registrations" }
      ] },
      { type: "p", text: "Build this into your procurement and accounts payable workflow. A fake or cancelled GSTIN discovered after 6 months of invoices means 6 months of ITC to reverse \u2014 plus interest." },
      { type: "p", text: 'Related: <a href="/blog/input-tax-credit-gst">Input Tax Credit Under GST</a> \xB7 <a href="/blog/gst-invoice-format-india">GST Invoice Format India</a> \xB7 <a href="/blog/gst-registration-process-india">GST Registration Process India</a> \xB7 <a href="/blog/reverse-charge-mechanism-gst">Reverse Charge Mechanism GST</a>' },
      { type: "h2", text: "GSTIN Verification \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "How many digits does a valid GSTIN have?", a: "Exactly 15 alphanumeric characters. Any GSTIN with 14 or 16 characters is fake." },
        { q: "What does the 14th digit of a GSTIN represent?", a: "It is always the letter 'Z' by default \u2014 any other character at this position indicates a fake or malformed GSTIN." },
        { q: "Where can I verify a GSTIN for free?", a: "On the official GST portal at gst.gov.in, under Search Taxpayer \u2192 Search by GSTIN/UIN. It is the only 100% authoritative source." },
        { q: "Can I claim ITC on an invoice from a Composition dealer charging GST?", a: "No. Composition scheme taxpayers cannot legally charge GST on their supplies, so ITC cannot be claimed even if GST appears on the invoice." },
        { q: "What happens if I claim ITC on an invoice with a cancelled GSTIN?", a: "The ITC will be disallowed once the mismatch with your GSTR-2B is detected, and you will face a demand notice for reversal, plus 18% per annum interest on any of it you have used." }
      ] },
      { type: "cta", title: "Verify the GSTIN, then verify the GST", text: "After you confirm the supplier on gst.gov.in, use the calculator to double-check the tax on each invoice." }
    ]
  },
  {
    slug: "gst-on-gold-jewellery-india-2025",
    title: "GST on Gold & Jewellery India 2025: Rates, HSN Codes, Making Charges & ITC Rules",
    description: "Complete guide to GST on gold in India \u2014 3% on gold value, 5% on making charges, HSN codes for jewellery and bars, ITC rules for jewellers, import duty, digital gold, and the second-hand gold margin scheme.",
    category: "Sector-Specific GST",
    readTime: "11 min",
    date: "2025-11-01",
    updated: "2026-12-24",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200&q=75&auto=format&fit=crop", alt: "Gold jewellery displayed in a jewellery store in India" },
      { type: "lead", text: "India holds an estimated 25,000 tonnes of gold \u2014 roughly 11% of the world's total above-ground gold stock. For a country where gold is a cultural staple, a savings instrument, and a generational heirloom, understanding exactly how GST applies to gold purchases is essential." },
      { type: "tldr", items: [
        "Gold attracts a <strong>two-part GST structure</strong>: 3% on the gold metal value, plus 5% on making charges.",
        "The 3% rate applies <strong>regardless of carat purity</strong> (18K, 22K, 24K) or form (jewellery, coins, bars).",
        "GST 2.0 reforms (September 2025) <strong>kept gold's 3% rate unchanged</strong>, unlike most other goods which moved to a simplified two-slab structure.",
        "Buying old gold from an <strong>unregistered individual</strong> means no GST for the seller; reselling it under the margin scheme taxes only the profit margin at 3%.",
        "Total effective tax on imported gold is now about <strong>9%</strong> (5% BCD + 1% AIDC + 3% IGST), down from ~15% earlier.",
        "Jewellers can claim ITC on <strong>raw gold and job work</strong>, but not on GST paid on making charges for retail sales (except a special 2% benefit for exporters)."
      ] },
      { type: "p", text: "The good news: even after the sweeping GST 2.0 reforms of September 2025, <strong>gold's GST rate is unchanged</strong>. The GST Council deliberately kept gold's unique 3% slab intact, recognising its cultural and financial significance to millions of households and small jewellers." },
      { type: "p", text: "But while the headline rate is simple \u2014 3% on gold, 5% on making charges \u2014 the full picture for buyers, investors, and jewellers is more nuanced. This guide covers everything." },
      { type: "highlight", html: "<strong>\u26A1 Post GST 2.0 Confirmation:</strong> Gold jewellery is kept at 3% for gold and 5% for making charges, although overall GST was reduced from four slabs to just two. Gold and silver ornaments were exempted from all these changes and maintained the consumer tax rates intact." },
      { type: "h2", text: "What Is the GST Rate on Gold and Jewellery?" },
      { type: "p", text: "Every gold jewellery purchase in India has two separate GST components:" },
      { type: "table", headers: ["Component", "GST Rate", "Applied On"], rows: [
        ["Gold metal value", "<strong>3%</strong>", "Value of gold content only"],
        ["Making charges", "<strong>5%</strong>", "Labour/craftsmanship charges"]
      ] },
      { type: "p", text: "This two-part structure applies regardless of:" },
      { type: "ul", items: [
        "Carat purity (18K, 22K, 24K \u2014 same rate)",
        "Form (jewellery, coins, bars, ornaments)",
        "Buyer type (individual, business)"
      ] },
      { type: "highlight", html: "<strong>Important:</strong> Currently, gold attracts a 3% GST rate split equally as 1.5% CGST and 1.5% SGST. Making charges on gold jewellery are taxed separately at 5%." },
      { type: "h2", text: "GST Rates Across All Gold Product Types" },
      { type: "table", headers: ["Product", "HSN Code", "GST Rate"], rows: [
        ["Raw gold (unwrought \u2014 bars, ingots)", "7108 12 00", "3%"],
        ["Gold powder", "7108 11 00", "3%"],
        ["Semi-manufactured gold", "7108 13 00", "3%"],
        ["Gold jewellery (all types)", "7113", "3% + 5% on making charges"],
        ["Gold coins (investment grade)", "7108", "3%"],
        ["Gold medallions", "7113", "3%"],
        ["Gold-plated base metal", "7109 00 00", "3%"],
        ["Digital gold (purchase value + storage + trustee fee)", "\u2014", "3%"],
        ["Second-hand gold (margin scheme, see below)", "7113", "3% on margin only"],
        ["Cut and polished diamonds", "7102", "<strong>0.25%</strong> (separate, unchanged)"]
      ] },
      { type: "h2", text: "How to Calculate GST on a Gold Jewellery Purchase" },
      { type: "h3", text: "Method 1 \u2014 Separate Invoice (Recommended by CBIC)" },
      { type: "p", text: "Most transparent method: gold value and making charges are invoiced separately." },
      { type: "p", text: "<strong>Example:</strong>" },
      { type: "ul", items: [
        "Gold chain \u2014 gold value: \u20B91,00,000",
        "Making charges: \u20B910,000"
      ] },
      { type: "table", headers: ["Component", "Amount", "GST Rate", "GST Amount"], rows: [
        ["Gold value", "\u20B91,00,000", "3%", "\u20B93,000"],
        ["Making charges", "\u20B910,000", "5%", "\u20B9500"],
        ["<strong>Total</strong>", "\u20B91,10,000", "\u2014", "<strong>\u20B93,500</strong>"],
        ["<strong>Final price</strong>", "", "", "<strong>\u20B91,13,500</strong>"]
      ] },
      { type: "highlight", html: 'Use <a href="https://gstcalculator.me">gstcalculator.me</a> to instantly verify the GST on any gold purchase \u2014 enter the gold value at 3% and making charges at 5% separately for a precise breakdown.' },
      { type: "h3", text: "Method 2 \u2014 Composite Invoice (Single Amount)" },
      { type: "p", text: "Sometimes, jewellers issue a single invoice without separating gold and making charges. In that case, the entire transaction is treated as a composite supply, and 3% GST is applied on the total value." },
      { type: "p", text: "<strong>Example:</strong>" },
      { type: "ul", items: [
        "Total invoice: \u20B91,10,000 (gold + making combined)",
        "GST: 3% \xD7 \u20B91,10,000 = \u20B93,300",
        "Final price: \u20B91,13,300"
      ] },
      { type: "p", text: "Both methods are legal, but <strong>Method 1 is recommended</strong> \u2014 it shows you exactly what you're paying for each component." },
      { type: "h2", text: "GST on Different Forms of Gold Investment" },
      { type: "image", src: "https://images.unsplash.com/photo-1610375461246-83df859d849d?w=1200&q=75&auto=format&fit=crop", alt: "Gold bars and coins representing different forms of gold investment" },
      { type: "table", headers: ["Investment Type", "GST Applicable?", "Rate", "Notes"], rows: [
        ["Physical gold (bars, coins)", "Yes", "3%", "No making charges"],
        ["Physical jewellery", "Yes", "3% + 5% making", "Calculated as above"],
        ["Digital gold (fintech apps)", "Yes", "3%", "Digital gold attracts 3% GST, while Gold ETFs, Sovereign Gold Bonds, and gold mutual funds are not taxed on the gold itself, only on related service fees at 18%."],
        ["Gold ETFs", "No (on gold)", "18% on fund management fees", "No GST on the gold value itself"],
        ["Sovereign Gold Bonds (SGBs)", "No", "\u2014", "Completely exempt"],
        ["Gold Mutual Funds", "No (on gold)", "18% on management fees", ""],
        ["Hallmarking fee", "Yes", "18%", "The small hallmarking fee, usually between Rs. 200 and Rs. 500, is treated as a service and attracts 18% GST."]
      ] },
      { type: "h2", text: "GST on Gold Imports" },
      { type: "p", text: "Importing gold into India involves multiple layers of tax:" },
      { type: "table", headers: ["Duty/Tax", "Rate", "Notes"], rows: [
        ["Basic Customs Duty (BCD)", "5%", "Reduced from 12.5% in Budget 2024-25"],
        ["Agriculture Infrastructure Development Cess (AIDC)", "1%", "Applied on assessable value"],
        ["IGST (on gold import)", "3%", "Applied on value + BCD + AIDC"],
        ["<strong>Total effective tax on import</strong>", "<strong>~9%</strong>", "Down from ~15% previously"]
      ] },
      { type: "highlight", html: "The government lowered the total import duty on gold from around 15% to 6%, which includes 5% Basic Customs Duty and 1% Agriculture Infrastructure and Development Cess. When we include GST on top of this, the total effective tax burden on imported gold now stands at about 9%, compared to nearly 18% in previous years." },
      { type: "p", text: "<strong>GST on gold exports:</strong> Gold supplied for export purposes is <strong>zero-rated</strong> \u2014 no GST, and exporters can claim ITC on inputs used." },
      { type: "h2", text: "ITC Rules for Jewellers and Gold Businesses" },
      { type: "h3", text: "What Jewellers CAN Claim as ITC" },
      { type: "p", text: "Jewellers and gold merchants are eligible to claim Input Tax Credit (ITC) on the GST paid for raw materials used in their business, such as gold, as well as for job work charges incurred. An unregistered job worker charges no GST, and there is no reverse charge on that work, so there is no credit to claim on it." },
      { type: "p", text: "Specifically, ITC is available on:" },
      { type: "ul", items: [
        "Raw gold purchases from registered suppliers",
        "Job work charges (from registered artisans)",
        "Business inputs \u2014 packaging, machinery, store fixtures"
      ] },
      { type: "h3", text: "What Jewellers CANNOT Claim as ITC" },
      { type: "p", text: "ITC cannot be applied to the GST paid on the making charges associated with crafting gold jewellery." },
      { type: "p", text: "Additionally:" },
      { type: "ul", items: [
        "ITC is not allowed on gold coins given as promotional gifts or sales incentives.",
        "Buyers purchasing gold for <strong>personal use</strong> cannot claim ITC under any circumstances."
      ] },
      { type: "h3", text: "Special ITC for Exporters" },
      { type: "p", text: "Registered jewellers can claim a 2% ITC on the 5% GST charged on making charges for gold jewellery. However, this benefit applies only to exporters and not to domestic buyers." },
      { type: "h2", text: "GST on Second-Hand Gold: The Margin Scheme" },
      { type: "p", text: "This is the area most guides get wrong. When a jeweller buys old gold from an <strong>unregistered individual</strong> (e.g., a housewife selling her old necklace), special rules apply:" },
      { type: "h3", text: "The Margin Scheme (Rule 32(5) of CGST Rules)" },
      { type: "ul", items: [
        "GST is payable <strong>only on the profit margin</strong> \u2014 the difference between selling price and purchase price",
        "If selling price &lt; purchase price \u2192 <strong>no GST</strong>",
        "ITC <strong>cannot</strong> be claimed under the margin scheme"
      ] },
      { type: "example", title: "Example", lines: [
        "Jeweller buys old gold necklace from unregistered individual for \u20B950,000",
        "Jeweller sells it (as-is) to another customer for \u20B958,000",
        "Margin = \u20B958,000 \u2212 \u20B950,000 = \u20B98,000",
        "GST = 3% \xD7 \u20B98,000 = <strong>\u20B9240</strong> (not 3% of \u20B958,000 = \u20B91,740)"
      ] },
      { type: "h3", text: "Gold Exchange (Old for New)" },
      { type: "p", text: "No, GST is not applicable when you exchange old gold jewelry for new ones. Such transactions are considered as a supply of goods and are not subject to GST on the old gold value. The buyer pays GST only on the new jewellery's value (net of the exchange credit)." },
      { type: "h2", text: "E-Way Bill for Gold Transport" },
      { type: "p", text: "For gold movements worth Rs. 2 lakh or more within a state, an e-way bill is required. For interstate movement, the regular \u20B950,000 threshold applies \u2014 but since gold is high-value, most movements will trigger the requirement." },
      { type: "p", text: 'Previously, gold was exempt from e-way bill requirements. This exemption was removed in September 2022, and all gold transporters must now comply. See our <a href="/blog/e-way-bill-gst-india-2025">E-Way Bill Guide</a> for generation steps.' },
      { type: "h2", text: "GST Compliance for Jewellers: Checklist" },
      { type: "p", text: "Running a jewellery business? Your GST obligations:" },
      { type: "checklist", items: [
        { mark: "\u2705", html: "<strong>Register for GST</strong> if turnover &gt; \u20B940 lakh (goods threshold)" },
        { mark: "\u2705", html: "<strong>Issue detailed invoices</strong> showing gold value and making charges separately" },
        { mark: "\u2705", html: "<strong>Collect and remit 3% GST</strong> on gold value, 5% on making charges" },
        { mark: "\u2705", html: "<strong>File GSTR-1</strong> by 11th (monthly) or 13th (quarterly) \u2014 report all gold sales" },
        { mark: "\u2705", html: "<strong>File GSTR-3B</strong> and pay net GST after ITC offset" },
        { mark: "\u2705", html: "<strong>Generate e-way bill</strong> for gold shipments above \u20B92 lakh (intrastate) or \u20B950,000 (interstate)" },
        { mark: "\u2705", html: "<strong>Comply with BIS hallmarking</strong> norms (mandatory for 14K, 18K, 22K gold jewellery)" }
      ] },
      { type: "h2", text: "GST on Gold \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Does the GST rate differ for 18K, 22K, and 24K gold?", a: "No, the GST rate remains the same at 3% for all purities of gold, including 18K, 22K, and 24K." },
        { q: "Is GST applicable when I sell my old gold?", a: "If you're an unregistered individual, no GST is payable on your sale. GST applies only when a registered dealer sells." },
        { q: "Is there GST on gold during festivals like Dhanteras?", a: "Yes \u2014 GST applies uniformly regardless of when you buy. There are no festival exemptions." },
        { q: "Can I claim GST on gold purchased as a business asset?", a: "Yes, if you're a registered business purchasing gold for business purposes (e.g., as collateral, for awards), you can claim ITC on the 3% GST paid." },
        { q: "What is the customs duty on gold jewellery import from foreign countries?", a: "In the Union Budget 2025, the customs tariff on jewellery and parts thereof (HSN code 7113) was reduced from 25% to 20%, effective from February 2, 2025." }
      ] },
      { type: "h2", text: "External References" },
      { type: "divider" },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC GST Rate Notification on Gold \u2014 official rate classification" },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 HSN rate finder for gold and jewellery" },
      { type: "sourceLink", href: "https://bis.gov.in", label: "Bureau of Indian Standards \u2014 Gold Hallmarking \u2014 mandatory hallmarking rules" },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "For buyers, the GST math on gold is straightforward:" },
      { type: "ul", items: [
        "<strong>3% on the gold value</strong> (verify this is applied correctly on your invoice)",
        "<strong>5% on making charges</strong> (ask for a separate line item)",
        "<strong>No GST on old gold exchange</strong> \u2014 the exchange value is deducted before GST applies"
      ] },
      { type: "p", text: 'Always insist on a detailed invoice from your jeweller showing both components separately. Use <a href="https://gstcalculator.me">gstcalculator.me</a> to verify the GST breakdown before making any significant gold purchase.' },
      { type: "p", text: "For jewellers, the ITC chain \u2014 from raw gold purchases to job work to retail sale \u2014 is where tax efficiency lies. Maintain proper records of all RCM payments and ensure you're filing GSTR-1 and GSTR-3B accurately every period." },
      { type: "p", text: 'Related: <a href="/blog/new-gst-rate-slab-list-2025-26">New GST Rate Slab List 2025\u201326</a> \xB7 <a href="/blog/hsn-code-list-india-2025">HSN Code List India 2025</a> \xB7 <a href="/blog/e-way-bill-gst-india-2025">E-Way Bill GST India 2025</a> \xB7 <a href="/blog/input-tax-credit-gst">Input Tax Credit Under GST</a>' },
      { type: "cta", title: "Verify the GST split on your gold invoice", text: "Enter the gold value at 3% and making charges at 5% \u2014 get the exact CGST/SGST breakdown instantly." }
    ]
  },
  {
    slug: "gst-on-health-insurance-india-2025",
    title: "GST on Health Insurance India 2025: Zero Tax on Individual Policies \u2014 Complete Guide",
    description: "GST on individual health and life insurance premiums reduced to 0% from September 22, 2025. What's exempt, what isn't, how group insurance is affected, savings calculation, and what existing policyholders must do.",
    category: "Sector-Specific GST",
    readTime: "10 min",
    date: "2025-11-02",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=75&auto=format&fit=crop", alt: "Doctor and patient consultation representing health insurance concept" },
      { type: "lead", text: "In a landmark move that directly benefits hundreds of millions of Indians, the GST on individual health and life insurance premiums was reduced to zero \u2014 effective September 22, 2025." },
      { type: "tldr", items: [
        "GST on <strong>individual health and life insurance premiums dropped to 0%</strong> from September 22, 2025 (Notification No. 16/2025 Central Tax (Rate)).",
        "<strong>Group/employer-provided insurance is unaffected</strong> \u2014 it remains taxed at 18%.",
        "The exemption applies to whichever event (supply, invoice, or payment) \u2014 when <strong>2 of 3 fall on or after September 22, 2025</strong> \u2014 determines the rate.",
        "No refund is given for <strong>GST already paid</strong> on premiums before the cutoff date.",
        "A family floater premium of \u20B942,000 now saves <strong>\u20B97,560 per year</strong> in GST that used to apply at 18%.",
        "Section 80D income tax deduction limits are <strong>unchanged</strong> \u2014 only the GST component disappears."
      ] },
      { type: "p", text: "For years, an 18% GST on insurance premiums had been a point of public frustration. A family paying \u20B935,000 per year for health insurance was effectively paying over \u20B95,300 in GST alone \u2014 on top of an already high premium driven by rising medical costs. That burden is now gone." },
      { type: "p", text: "This is one of the most consequential consumer benefits to emerge from the 56th GST Council meeting, and it affects anyone who pays for health or life insurance in India." },
      { type: "highlight", html: '<strong>Official Notification:</strong> The GST exemption for individual life and health insurance is vide Notification No. 16/2025 Central Tax (Rate) dated 17.09.2025, effective from 22.09.2025. Source: <a href="https://financialservices.gov.in/beta/en/exemption-on-gst" target="_blank" rel="noopener noreferrer">Department of Financial Services, Ministry of Finance</a>' },
      { type: "h2", text: "What Changed in GST on Health Insurance: The Before and After" },
      { type: "table", headers: ["Policy Type", "GST Before Sep 22, 2025", "GST From Sep 22, 2025"], rows: [
        ["Individual health insurance (all plans)", "18%", "<strong>0% (Nil)</strong>"],
        ["Family floater health insurance", "18%", "<strong>0% (Nil)</strong>"],
        ["Senior citizen health insurance", "18% (some 5%)", "<strong>0% (Nil)</strong>"],
        ["Individual term life insurance", "18%", "<strong>0% (Nil)</strong>"],
        ["ULIPs (Unit Linked Insurance Plans)", "18%", "<strong>0% (Nil)</strong>"],
        ["Endowment policies", "18%", "<strong>0% (Nil)</strong>"],
        ["Annuity / pension plans (individual)", "18%", "<strong>0% (Nil)</strong>"],
        ["Reinsurance of individual policies", "18%", "<strong>0% (Nil)</strong>"],
        ["<strong>Group health insurance (employer)</strong>", "18%", "<strong>18% (unchanged)</strong>"],
        ["<strong>Group term life insurance</strong>", "18%", "<strong>18% (unchanged)</strong>"],
        ["<strong>Group credit life policies</strong>", "18%", "<strong>18% (unchanged)</strong>"]
      ] },
      { type: "p", text: "The exemption is explicitly for all <strong>individual</strong> life and health insurance policies, where the insured is not a group. All individual health insurance policies (including family floater plans) are covered." },
      { type: "h2", text: "How Much Will You Save?" },
      { type: "p", text: "The savings are immediate and significant. Consider these examples:" },
      { type: "h3", text: "Example 1 \u2014 Individual Health Insurance (Family Floater)" },
      { type: "table", headers: ["", "Before Sep 22, 2025", "After Sep 22, 2025"], rows: [
        ["Base premium (family of 4)", "\u20B942,000", "\u20B942,000"],
        ["GST (18% / 0%)", "\u20B97,560", "<strong>\u20B90</strong>"],
        ["<strong>Total annual premium</strong>", "<strong>\u20B949,560</strong>", "<strong>\u20B942,000</strong>"],
        ["<strong>Annual saving</strong>", "\u2014", "<strong>\u20B97,560</strong>"]
      ] },
      { type: "h3", text: "Example 2 \u2014 Term Life Insurance" },
      { type: "table", headers: ["", "Before Sep 22, 2025", "After Sep 22, 2025"], rows: [
        ["Annual premium (\u20B91 Crore cover, 35-year-old male)", "\u20B912,000", "\u20B912,000"],
        ["GST (18% / 0%)", "\u20B92,160", "<strong>\u20B90</strong>"],
        ["<strong>Total annual premium</strong>", "<strong>\u20B914,160</strong>", "<strong>\u20B912,000</strong>"],
        ["<strong>Annual saving</strong>", "\u2014", "<strong>\u20B92,160</strong>"]
      ] },
      { type: "h3", text: "Example 3 \u2014 ULIP" },
      { type: "table", headers: ["", "Before Sep 22, 2025", "After Sep 22, 2025"], rows: [
        ["Monthly premium", "\u20B910,000", "\u20B910,000"],
        ["GST (18% / 0%)", "\u20B91,800", "<strong>\u20B90</strong>"],
        ["<strong>Annual saving</strong>", "\u2014", "<strong>\u20B921,600</strong>"],
        ["<strong>20-year saving (compound effect)</strong>", "\u2014", "<strong>\u20B91,15,941+</strong>"]
      ] },
      { type: "highlight", html: `Calculate the GST on any insurance-related fee (e.g., group policy, corporate rider) using <a href="https://gstcalculator.me">gstcalculator.me</a> to understand exactly what you're paying.` },
      { type: "h2", text: "What Policies Are Covered: Detailed Breakdown" },
      { type: "h3", text: "Individual Health Insurance (All Exempt)" },
      { type: "p", text: "The exemption covers all individual health insurance policies including:" },
      { type: "ul", items: [
        "Basic individual health plans",
        "Family floater plans (where one policy covers the entire family)",
        "Senior citizen health insurance",
        "Critical illness riders and standalone plans",
        "Personal accident cover sold as part of a health policy",
        "Top-up and super top-up individual plans"
      ] },
      { type: "highlight", html: "In case of individual health insurance policy with additional features like travel cover and personal accident cover sold as a single product, the entire product sold for a single price, would be exempted from the GST ambit." },
      { type: "h3", text: "Individual Life Insurance (All Exempt)" },
      { type: "p", text: "All individual life insurance policies are exempt, including:" },
      { type: "ul", items: [
        "Term insurance plans",
        "Endowment plans (traditional savings + insurance)",
        "Money-back policies",
        "ULIPs (Unit Linked Insurance Plans)",
        "Whole life plans",
        "Annuity and pension plans (individual)"
      ] },
      { type: "h3", text: "What's NOT Exempt" },
      { type: "table", headers: ["Policy Type", "GST Rate"], rows: [
        ["Group health insurance (employer-provided)", "18%"],
        ["Group term life insurance (corporate)", "18%"],
        ["Group credit life (loan-linked group policies)", "18%"],
        ["Corporate wellness programs", "5% (reduced from 18%)"],
        ["Health insurance consumables (strips, syringes)", "Applicable goods rate"]
      ] },
      { type: "h2", text: "How the Effective Date Works \u2014 Important for Policyholders" },
      { type: "p", text: "GST exemption is determined by when <strong>two out of three events</strong> occur:" },
      { type: "p", text: "The three events are: (a) supply of service, (b) issue of invoice, and (c) payment being received." },
      { type: "p", text: "When two out of three events fall on or after September 22, 2025, the new rate (0%) applies. If two events out of the three fall before September 22, 2025, the old 18% rate applies." },
      { type: "h3", text: "Practical scenarios:" },
      { type: "table", headers: ["Scenario", "GST Applicable?"], rows: [
        ["Policy renewed after September 22, 2025", "<strong>0% \u2014 fully exempt</strong>"],
        ["New policy purchased after September 22, 2025", "<strong>0% \u2014 fully exempt</strong>"],
        ["Premium due September 21, received September 22, 2025", "<strong>0% \u2014 exempt</strong> (payment is on/after Sep 22)"],
        ["Premium due September 21, received September 21, 2025", "<strong>18% \u2014 old rate applies</strong>"],
        ["Multi-year policy, instalment paid after September 22, 2025", "<strong>0% \u2014 each instalment assessed separately</strong>"],
        ["3-year advance premium paid before September 22, 2025", "<strong>18% \u2014 no refund</strong>"]
      ] },
      { type: "highlight", html: "GST rate will be applicable as on date of instalment premium payment. If instalment premium is paid before September 22, 2025, 18% GST rate will be applicable, and if instalment premium is paid on or after September 22, 2025, such premium collected will be exempt from GST." },
      { type: "h2", text: "What Existing Policyholders Must Do" },
      { type: "image", src: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&q=75&auto=format&fit=crop", alt: "Person reviewing insurance policy documents on phone and laptop" },
      { type: "h3", text: "Step 1 \u2014 Check Your Next Renewal Date" },
      { type: "p", text: "Your premium will be GST-free from your next renewal after September 22, 2025. If your policy renews annually on October 1, your October 2025 premium will already be GST-free." },
      { type: "h3", text: "Step 2 \u2014 Demand Revised Quotes" },
      { type: "p", text: "Contact your insurer or broker and ask for a revised premium quote reflecting the GST exemption. Some insurers updated their systems immediately; others may take a few billing cycles." },
      { type: "h3", text: "Step 3 \u2014 Verify Your Invoice" },
      { type: "p", text: "When your renewal invoice arrives, it should show:" },
      { type: "ul", items: [
        "Base premium: \u20B9XX,XXX",
        "GST: <strong>\u20B90 (Nil)</strong>",
        "Total payable: \u20B9XX,XXX (same as base premium)"
      ] },
      { type: "p", text: "If your insurer still charges 18% GST on an individual policy with a premium payment date on or after September 22, 2025, they are incorrect \u2014 raise a dispute." },
      { type: "h3", text: "Step 4 \u2014 No Refund for Past GST Paid" },
      { type: "p", text: "GST paid on advance premiums before September 22, 2025, will not be refunded. The exemption applies only to premiums paid on or after that date." },
      { type: "h2", text: "How Does the Exemption Affect Group Health Insurance (Employers)?" },
      { type: "p", text: "The exemption announced by the 56th GST Council does not cover group insurance premiums paid by companies. The employer-sponsored group health insurance or a group life policy will continue to be taxed at 18% GST rate." },
      { type: "h3", text: "What This Means for HR Teams" },
      { type: "ul", items: [
        "<strong>Company-paid group health insurance:</strong> No change \u2014 18% GST continues",
        "<strong>Employee-paid voluntary top-ups under group plan:</strong> 18% GST (group policy)",
        "<strong>Employee buying individual policy directly:</strong> 0% GST (individual policy)"
      ] },
      { type: "p", text: "There's now a cost parity argument: if an employee's parents are insured under the company's group plan at 18% GST, they might find a retail individual policy cheaper for parental cover. HR teams should communicate this clearly." },
      { type: "highlight", html: "While the GST in taking individual Top-up will be exempted, effective discount in them will be near 5-8% only as insurers will lose on ITC from other operations. Buying top-up in a group policy ensures that you have coverage from 1st day rather than having a waiting period." },
      { type: "h2", text: "Will Base Premiums Increase Due to ITC Loss?" },
      { type: "p", text: "A valid concern: insurers previously claimed ITC on their business inputs (technology, office, legal services). With individual insurance now exempt (nil-rated), the ITC chain is broken \u2014 insurers cannot claim ITC on inputs used for exempt supplies." },
      { type: "p", text: "Some insurers may raise base premiums by 3\u20135% to offset input tax credit losses, but competitive market dynamics are likely to keep increases minimal." },
      { type: "p", text: "In practice, the 18% savings to policyholders far outweighs any marginal base premium increase that might occur. The net effect is strongly positive for consumers." },
      { type: "h2", text: "What Changes for Income Tax Deduction Under Section 80D?" },
      { type: "p", text: "Nothing changes for Section 80D deductions. You can still claim:" },
      { type: "ul", items: [
        "Up to \u20B925,000 deduction on health insurance premiums (self, spouse, children)",
        "Up to \u20B950,000 for senior citizen parents",
        "Up to \u20B975,000 total (if both you and parents are covered)"
      ] },
      { type: "p", text: "Since GST is now zero on individual policies, your total premium is lower \u2014 meaning you may need to buy a higher coverage amount to maximise your 80D deduction. Alternatively, redirect the GST savings into a higher sum insured." },
      { type: "h2", text: "GST on Health Insurance \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Is my ULIP exempt from GST?", a: "Yes. ULIP policies will no longer attract 18% GST, saving policyholders thousands of rupees annually." },
        { q: "I pay premium via EMI. Which months are exempt?", a: "GST rate will be applicable as on date of instalment premium payment. Any instalment paid on or after September 22, 2025 is exempt." },
        { q: "My policy was reinstated. Is GST applicable?", a: "The premiums paid for the re-instated policy issued to the policyholder on or after 22.09.2025 will be exempt from payment of GST." },
        { q: "What about overseas travel insurance for individuals?", a: "If it is an individual policy and fulfils conditions to qualify as export of services under GST law, it can be treated as export; else the services will be treated as exempt." },
        { q: "Does the exemption apply to reinsurance?", a: "Yes. Reinsurance of both individual life and health insurance services is also completely exempt from GST." }
      ] },
      { type: "h2", text: "External References" },
      { type: "divider" },
      { type: "sourceLink", href: "https://financialservices.gov.in/beta/en/exemption-on-gst", label: "Department of Financial Services Official FAQ on GST Exemption" },
      { type: "sourceLink", href: "https://www.cbic.gov.in", label: "CBIC Notification No. 16/2025 Central Tax (Rate) dated 17.09.2025" },
      { type: "sourceLink", href: "https://www.irdai.gov.in", label: "IRDAI Insurance for All by 2047 Vision" },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "The zero GST on individual health and life insurance is one of the most tangible financial benefits to come out of GST 2.0 for ordinary Indians. The savings are real, immediate, and recurring \u2014 every year, every renewal." },
      { type: "p", text: "<strong>Your action list:</strong>" },
      { type: "checklist", items: [
        { mark: "\u2705", html: "Confirm your insurer has applied 0% GST to your next renewal" },
        { mark: "\u2705", html: "Buy individual top-up plans directly for better pricing than group plan top-ups" },
        { mark: "\u2705", html: "If you've been delaying getting insured due to cost \u2014 now is the time" },
        { mark: "\u2705", html: "Employers: communicate to employees that individual policies now have a cost advantage for self-purchased coverage" }
      ] },
      { type: "p", text: 'Related: <a href="/blog/gst-2-0-reforms-india-2025">GST 2.0 Reforms India 2025</a> \xB7 <a href="/blog/new-gst-rate-slab-list-2025-26">New GST Rate Slab List 2025\u201326</a> \xB7 <a href="/blog/gst-for-freelancers-india">GST for Freelancers India</a> \xB7 <a href="/blog/what-is-gst-india">What Is GST India</a>' },
      { type: "cta", title: "Check GST on every other line item", text: "Premiums may be Nil now \u2014 but riders and group plans aren't. Verify exact GST in seconds." }
    ]
  },
  {
    slug: "gst-on-restaurants-food-india-2025",
    title: "GST on Restaurant Food in India 2026: Dine-In, Zomato & Swiggy Rates Explained",
    description: "5% GST on restaurant food in India for most dine-in and takeaway. 18% on delivery fees (Zomato/Swiggy), hotel restaurants above \u20B97,500/night. Full compliance guide for owners.",
    category: "Sector-Specific GST",
    readTime: "11 min",
    date: "2025-11-03",
    updated: "2026-12-18",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=75&auto=format&fit=crop", alt: "Restaurant interior with food being served to customers" },
      { type: "lead", text: "Whether you're a restaurant owner wondering which GST rate applies to your business, or a customer confused about why your Swiggy bill shows a GST line, this guide covers everything about food and restaurant taxation in India." },
      { type: "tldr", items: [
        "Most restaurants \u2014 dine-in, takeaway, cloud kitchens \u2014 charge <strong>5% GST without Input Tax Credit (ITC)</strong>.",
        "Hotel restaurants with room tariff above <strong>\u20B97,500/night</strong>, outdoor catering, and 5-star restaurants charge <strong>18% GST with ITC</strong>.",
        "On Zomato/Swiggy orders, the <strong>platform itself collects and remits 5% GST</strong> on the food value \u2014 restaurants don't separately charge it.",
        "Since September 22, 2025, <strong>delivery/platform fees attract 18% GST</strong>, separate from the 5% on food.",
        "Restaurants must <strong>not double-report</strong> aggregator sales in GSTR-3B \u2014 the platform reports those via GSTR-8.",
        "Restaurants on the 5% scheme can still claim ITC on <strong>platform commission GST (18%)</strong>, even though they can't claim ITC on food ingredients."
      ] },
      { type: "highlight", html: '<strong>Your next step:</strong> check the GST on your own bill. Open the <a href="/">GST calculator</a>, enter the food amount and choose 5% (for a Zomato or Swiggy order, run the delivery fee separately at 18%). Wondering why the bill shows two tax lines? See <a href="/blog/cgst-sgst-igst-difference/">CGST vs SGST vs IGST</a>.' },
      { type: "h2", text: "What GST Rate Applies to Restaurant Food in India?" },
      { type: "p", text: "GST on restaurant food in India depends primarily on the type of establishment and the room tariff (for hotel restaurants), not on whether the seating is air-conditioned. Most standalone restaurants, takeaway counters, and food delivery orders are taxed at a flat 5% without Input Tax Credit, while premium hotel restaurants and outdoor catering are taxed at 18% with ITC available." },
      { type: "p", text: "GST on food and restaurant services may seem straightforward \u2014 but the rules differ based on where you eat, whether the restaurant has air conditioning, whether you're ordering through a delivery platform, and whether you're at a hotel restaurant. Understanding these distinctions matters both for compliance and for consumer awareness." },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 restaurant services rate classification" },
      { type: "h2", text: "What Is the Master Rule: Why Do Most Restaurants Pay 5% GST Without ITC?" },
      { type: "p", text: "The default GST rate for restaurant services in India is <strong>5%, with no Input Tax Credit</strong>. This applies to:" },
      { type: "ul", items: [
        "All standalone restaurants (whether AC or non-AC \u2014 this distinction was removed in 2018)",
        "Takeaway orders directly from any restaurant",
        "Food courts in malls",
        "Cloud kitchens / delivery-only kitchens",
        "Cafes and quick service restaurants (QSRs)"
      ] },
      { type: "highlight", html: "<strong>Post GST 2.0 Update:</strong> Under the GST rate rationalisation effective after September 22, 2025, the 12% GST slab has largely been removed, with many items moving to 5% or 18%. Most restaurants continue to charge 5% GST without Input Tax Credit (ITC), while outdoor catering and certain hotel restaurants charge 18% GST with ITC." },
      { type: "p", text: 'The "no ITC" clause is critical for restaurant operators: <strong>if you charge 5% GST, you cannot claim ITC on any of your inputs</strong> \u2014 ingredients, packaging materials, rent, utilities, kitchen equipment. This significantly impacts profitability for restaurants with high input costs.' },
      { type: "h2", text: "Full GST Rate Structure for Food Services" },
      { type: "table", headers: ["Service Type", "GST Rate", "ITC Available?"], rows: [
        ["Regular restaurant (standalone, AC or non-AC)", "<strong>5%</strong>", "\u274C No"],
        ["Takeaway from any restaurant", "<strong>5%</strong>", "\u274C No"],
        ["Food delivery via Zomato/Swiggy", "<strong>5%</strong>", "\u274C No"],
        ["Restaurant in hotel (room tariff \u2264 \u20B97,500/night)", "<strong>5%</strong>", "\u274C No"],
        ["Restaurant in hotel (room tariff &gt; \u20B97,500/night)", "<strong>18%</strong>", "\u2705 Yes"],
        ["Outdoor catering (any type)", "<strong>18%</strong>", "\u2705 Yes"],
        ["5-star hotel restaurant", "<strong>18%</strong>", "\u2705 Yes"],
        ["Club restaurant (members only)", "<strong>18%</strong>", "\u2705 Yes"],
        ["Airline food (economy class)", "<strong>5%</strong>", "\u274C No"],
        ["Airline food (business class)", "<strong>18%</strong>", "\u2705 Yes"],
        ["Delivery fee charged by Zomato/Swiggy", "<strong>18%</strong>", "\u274C No"]
      ] },
      { type: "h2", text: "Zomato and Swiggy: How GST Works on Food Delivery" },
      { type: "image", src: "https://images.unsplash.com/photo-1526367790999-0150786686a2?w=1200&q=75&auto=format&fit=crop", alt: "Delivery person on bike representing food delivery services in India" },
      { type: "p", text: "This is where many consumers and even restaurant owners get confused. Since January 1, 2022, the GST framework for online food delivery platforms changed fundamentally." },
      { type: "h3", text: "The TCS Shift: Platforms Pay, Not Restaurants" },
      { type: "p", text: "Under Notification No. 17/2021, food delivery e-commerce operators (ECOs) like Swiggy and Zomato are now liable to collect and remit GST on behalf of the restaurants for orders placed through their platforms." },
      { type: "p", text: "<strong>What this means:</strong>" },
      { type: "ul", items: [
        "When you order food on Zomato or Swiggy, the platform <strong>collects 5% GST</strong> on the food value and remits it directly to the government",
        "The restaurant does <strong>not</strong> separately charge GST on delivery orders through platforms",
        "Your invoice from Zomato/Swiggy shows the 5% GST \u2014 paid on your behalf to the government"
      ] },
      { type: "highlight", html: "Food delivery through platforms like Zomato and Swiggy is taxed at 5% GST, which the platform collects and remits. Restaurants must still account for these transactions in their GST returns and ensure proper reconciliation." },
      { type: "h3", text: "Delivery Charges: Separately Taxed at 18%" },
      { type: "p", text: "Starting September 22, 2025, <strong>delivery charges</strong> \u2014 the platform fee collected by Zomato and Swiggy from customers \u2014 now attract <strong>18% GST</strong>." },
      { type: "p", text: "This closes a previous loophole where platforms classified delivery fees as pass-through costs exempt from GST. The ruling leads to estimated additional costs of about Rs 2 per order for Zomato and Rs 2.6 per Swiggy order." },
      { type: "p", text: "<strong>Your Zomato/Swiggy bill now looks like this:</strong>" },
      { type: "table", headers: ["Component", "GST Rate", "GST on \u20B9300 food order"], rows: [
        ["Food value", "5%", "\u20B915"],
        ["Platform/delivery fee (e.g., \u20B925)", "18%", "\u20B94.50"],
        ["<strong>Total GST on your order</strong>", "", "<strong>\u20B919.50</strong>"]
      ] },
      { type: "h2", text: "For Restaurant Owners: GST Compliance Obligations" },
      { type: "h3", text: "Registration Requirement" },
      { type: "p", text: "GST registration is mandatory if your restaurant's annual turnover exceeds Rs 20 lakh (Rs 10 lakh for special category states like those in the North-East). If you sell through Zomato or Swiggy, <strong>registration is mandatory regardless of turnover</strong> \u2014 online marketplace sellers have no turnover exemption." },
      { type: "h3", text: "What to Include in GSTR-1" },
      { type: "p", text: "Restaurant owners must report:" },
      { type: "ul", items: [
        "All direct (dine-in, takeaway) sales invoices",
        "<strong>Exclude</strong> Zomato/Swiggy orders \u2014 the platform reports these in their own GSTR-8"
      ] },
      { type: "highlight", html: "<strong>Critical mistake many restaurants make:</strong> Including Swiggy/Zomato orders in GSTR-3B even after the platform takes responsibility. Double Reporting leads to reconciliation mismatches and GST notices." },
      { type: "h3", text: "GSTR-3B Reporting for Restaurants" },
      { type: "ul", items: [
        "Report only <strong>direct sales</strong> in Table 3 (outward supplies)",
        "Do <strong>not</strong> include aggregator-collected sales (platform handles their own GSTR-8)",
        "ITC in Table 4: Cannot claim ITC if on 5% scheme",
        "Verify GSTR-2B: Available ITC from eligible vendor invoices only"
      ] },
      { type: "h3", text: "ITC on Platform Commission" },
      { type: "p", text: "Here's one area restaurants CAN claim ITC: <strong>the GST charged by Zomato/Swiggy on their commission</strong>. The commission invoice from the platform shows 18% GST. This GST is an eligible ITC input service claim for the restaurant \u2014 even if they're on the 5% no-ITC scheme for food supply." },
      { type: "highlight", html: "Smart accounting can help optimise your ITC while remaining within compliance boundaries." },
      { type: "h2", text: "The Composition Scheme for Restaurants" },
      { type: "p", text: "Small restaurants with annual turnover up to Rs 1.5 crore can opt for the <strong>Composition Scheme</strong>:" },
      { type: "table", headers: ["Feature", "Composition Scheme"], rows: [
        ["GST rate", "5% on turnover (2.5% CGST + 2.5% SGST)"],
        ["GST on invoice", "Cannot charge separately \u2014 included in price"],
        ["ITC", "Cannot claim"],
        ["Inter-state supply", "Not allowed"],
        ["Return filing", "CMP-08 quarterly (simpler)"],
        ["Annual return", "GSTR-4"],
        ["Online marketplace sales", "<strong>Not allowed</strong> \u2014 Composition dealers cannot sell on Zomato/Swiggy"]
      ] },
      { type: "p", text: "The Composition Scheme suits very small, purely local restaurants. If you want to list on Zomato or Flipkart, you must opt out and register as a regular taxpayer." },
      { type: "h2", text: "Cloud Kitchens: Special Compliance Considerations" },
      { type: "p", text: "Cloud kitchens (delivery-only kitchens) operate almost entirely through aggregators like Zomato and Swiggy. Their GST compliance is therefore simpler in some ways:" },
      { type: "p", text: "<strong>Since nearly 100% of their sales are through platforms:</strong>" },
      { type: "ul", items: [
        "They no longer need to pay GST on those orders (platform handles it)",
        "Their main GST responsibility lies in recording commission expenses and reconciling ITC",
        "Their GSTR-3B filings involve fewer outward supply entries but more focus on inward supply (commission bills from platforms)"
      ] },
      { type: "p", text: "<strong>Key obligations for cloud kitchens:</strong>" },
      { type: "ul", items: [
        "File GSTR-1 monthly/quarterly (even if most sales are platform-mediated)",
        "Report commission invoices from platforms in GSTR-2B",
        "Claim ITC on packaging, operational supplies",
        "Reconcile monthly settlement reports from Zomato/Swiggy against GSTR-2B"
      ] },
      { type: "h2", text: "GST on Different Food Scenarios: Quick Reference" },
      { type: "table", headers: ["Scenario", "GST Rate"], rows: [
        ["Eating at a dhaba (unregistered)", "No GST"],
        ["Eating at a standalone AC restaurant", "5%"],
        ["Eating at a 5-star hotel restaurant", "18%"],
        ["Ordering room service in a hotel (room rate &gt; \u20B97,500)", "18%"],
        ["Ordering room service in a budget hotel", "5%"],
        ["Outdoor catering for wedding/event", "18%"],
        ["Buying packed biscuits from restaurant counter", "5% (as food product, not restaurant service)"],
        ["Zomato/Swiggy food order", "5% (on food) + 18% (on delivery fee)"],
        ["Packaged chips (branded)", "5% (post GST 2.0)"],
        ["Aerated drinks with caffeine (cola, energy drink)", "<strong>40%</strong> (post GST 2.0)"]
      ] },
      { type: "highlight", html: 'Use <a href="https://gstcalculator.me">gstcalculator.me</a> to quickly compute the GST on any food service bill \u2014 enter the food value and select 5% or 18% depending on restaurant type.' },
      { type: "h2", text: "Service Charge vs GST: An Important Distinction" },
      { type: "p", text: "Service charge is <strong>NOT a tax</strong> \u2014 it is a discretionary fee charged by restaurants. GST is a government-mandated tax. Many consumers confuse the two." },
      { type: "ul", items: [
        "<strong>Service charge:</strong> Optional; goes to the restaurant (often distributed among staff). The Ministry of Consumer Affairs has clarified it is not mandatory \u2014 you can refuse to pay.",
        "<strong>GST:</strong> Mandatory; remitted to the government. You cannot refuse."
      ] },
      { type: "p", text: "From a GST perspective, service charge is included in the taxable value of the restaurant service \u2014 meaning 5% or 18% GST is computed on the food bill + service charge combined." },
      { type: "h2", text: "Common GST Mistakes by Restaurant Owners" },
      { type: "steps", items: [
        "<strong>Including aggregator sales in their own GSTR-3B</strong> \u2014 leads to double-counting; platform already reports via GSTR-8",
        "<strong>Not reconciling platform settlement reports monthly</strong> \u2014 mismatches accumulate and create audit problems",
        "<strong>Claiming ITC on food ingredients</strong> \u2014 not allowed on 5% scheme; common error in early restaurant registrations",
        "<strong>Not registering even when selling on Zomato/Swiggy</strong> \u2014 mandatory regardless of turnover",
        "<strong>Choosing Composition Scheme and then listing on aggregators</strong> \u2014 violates composition scheme rules",
        "<strong>Not accounting for service charge in GST calculation</strong> \u2014 service charge is taxable along with food bill"
      ] },
      { type: "h2", text: "External References" },
      { type: "divider" },
      { type: "sourceLink", href: "https://www.cbic.gov.in", label: "CBIC Notification 17/2021 \u2014 ECO TCS Rules \u2014 platform GST collection mandate" },
      { type: "sourceLink", href: "https://www.gst.gov.in", label: "gst.gov.in \u2014 Restaurant Services GST Classification \u2014 official rate circulars" },
      { type: "sourceLink", href: "https://www.fssai.gov.in", label: "FSSAI Food Business Operator Registration \u2014 mandatory alongside GST for food businesses" },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "GST on restaurant food is fundamentally simple \u2014 <strong>5% for most restaurants, 18% for premium/catering</strong> \u2014 but the aggregator framework, delivery fee taxation, and compliance reporting create significant complexity for restaurant operators." },
      { type: "p", text: "<strong>For restaurant owners:</strong>" },
      { type: "ul", items: [
        "Apply 5% GST on direct sales (dine-in, takeaway)",
        "Don't double-report aggregator sales in your returns",
        "Claim ITC on platform commissions even on 5% scheme",
        "Register regardless of turnover if you're on Zomato/Swiggy"
      ] },
      { type: "p", text: "<strong>For consumers:</strong>" },
      { type: "ul", items: [
        "Expect 5% GST on food, 18% on delivery charges when ordering online",
        "Service charge is separate and discretionary \u2014 GST is mandatory"
      ] },
      { type: "p", text: 'Related: <a href="/blog/gst-2-0-reforms-india-2025">GST 2.0 Reforms India 2025</a> \xB7 <a href="/blog/gst-for-amazon-flipkart-sellers">GST for Amazon &amp; Flipkart Sellers</a> \xB7 <a href="/blog/gst-on-ecommerce-india">GST on E-commerce India</a> \xB7 <a href="/blog/how-to-file-gstr-3b">How to File GSTR-3B</a>' },
      { type: "p", text: `For a broader look at how GST 2.0 restructured rates across all sectors \u2014 not just food \u2014 see the <a href="/blog/gst-2-0-reforms-india-2025">GST 2.0 reforms overview</a>. To calculate the exact CGST/SGST split on your restaurant bill (whether 5% or 18%), use the <a href="https://gstcalculator.me">free GST calculator</a> \u2014 no login required. And if you're wondering how India's GST compares to VAT systems in countries where your suppliers or customers are based, our <a href="/blog/gst-vs-vat-global-comparison-statistics">GST vs VAT global comparison</a> covers the key differences in rate structure and compliance burden.` },
      { type: "h2", text: "GST on Restaurants \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is the GST on restaurant food in India?", a: "GST on restaurant food in India is 5% for most standalone restaurants, takeaways, cloud kitchens, and food court orders \u2014 regardless of air conditioning. 18% applies to hotel restaurants (where room tariff exceeds \u20B97,500/night), outdoor catering, 5-star restaurants, and business-class airline food." },
        { q: "What GST rate do most restaurants charge?", a: "Most standalone restaurants, takeaways, and cloud kitchens charge 5% GST without Input Tax Credit, regardless of whether the seating is air-conditioned." },
        { q: "Does GST apply differently on Zomato or Swiggy orders?", a: "Yes. The platform itself collects and remits 5% GST on the food value on the restaurant's behalf, and since September 22, 2025, separately charges 18% GST on the delivery/platform fee." },
        { q: "Can restaurants claim ITC if they charge 5% GST?", a: "No, restaurants on the 5% scheme cannot claim ITC on food ingredients, packaging, rent, or utilities \u2014 except for ITC on the 18% GST charged by aggregator platforms on their commission." },
        { q: "When does a restaurant charge 18% GST instead of 5%?", a: "18% GST with ITC applies to hotel restaurants where room tariff exceeds \u20B97,500/night, outdoor catering, 5-star hotel restaurants, and members-only club restaurants." },
        { q: "Is service charge the same as GST?", a: "No. Service charge is a discretionary fee that goes to the restaurant and is not mandatory, while GST is a government-mandated tax that cannot be refused." }
      ] },
      { type: "cta", title: "Check GST on any restaurant bill", text: "Enter the food value and pick 5% or 18% to see CGST/SGST split \u2014 handy for both diners and owners." }
    ]
  },
  {
    slug: "gst-on-cars-bikes-india-2025",
    title: "GST on Cars & Bikes India 2025: New Rates After GST 2.0, HSN Codes & Savings Calculator",
    description: "Updated GST rates on cars and bikes after September 22, 2025 GST 2.0 reforms \u2014 18% on small cars and bikes under 350cc, 40% on luxury vehicles and premium bikes, 5% on EVs. With savings examples.",
    category: "Sector-Specific GST",
    readTime: "12 min",
    date: "2025-11-04",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=75&auto=format&fit=crop", alt: "Car showroom with various vehicles representing automobile GST rates in India" },
      { type: "lead", text: "The September 22, 2025 GST 2.0 reforms delivered one of the most significant automotive tax overhauls India has seen. For the first time, the complex system of GST plus compensation cess \u2014 which made calculating the true tax on a vehicle genuinely difficult \u2014 has been replaced with a clean, single-rate structure." },
      { type: "tldr", items: [
        "Vehicle GST now has <strong>three clean rates \u2014 5%, 18%, and 40%</strong> \u2014 replacing the old 28% + compensation cess system.",
        "Small cars (\u22644m, petrol \u22641200cc or diesel \u22641500cc) and bikes <strong>\u2264350cc dropped to 18%</strong> from an effective ~29-31%.",
        "Luxury cars and bikes <strong>above 350cc moved to a flat 40%</strong>, which is actually lower than the old ~45-50% effective rate on the priciest vehicles.",
        "<strong>Electric vehicles stay at 5%</strong>, unchanged, keeping them the cheapest tax category for any vehicle.",
        "Commercial vehicles, three-wheelers, tractors, and buses moved from <strong>28% down to 18%</strong>.",
        "ITC on motor vehicles remains <strong>blocked for personal use</strong> under Section 17(5), but is available for commercial passenger/goods transport vehicles."
      ] },
      { type: "p", text: "The result: small cars and bikes below 350cc are <strong>significantly cheaper</strong>. Luxury vehicles and premium bikes above 350cc are <strong>more expensive</strong>. And EVs stay at the industry-friendly <strong>5% rate</strong> to keep India's green mobility push alive." },
      { type: "p", text: "Here's the complete picture." },
      { type: "h2", text: "What Changed: The Old vs New Vehicle GST Structure" },
      { type: "h3", text: "The Old System (Before September 22, 2025)" },
      { type: "p", text: "The previous system was notoriously complex: GST rate (28%) <strong>plus</strong> a separate compensation cess (ranging from 1% to 22% depending on vehicle type). The combined effective tax rate on some vehicles exceeded 50%." },
      { type: "ul", items: [
        "Small petrol car: 28% GST + 1% cess = ~29% effective",
        "SUV (petrol, &gt;4m, &gt;1500cc): 28% GST + 22% cess = ~50% effective",
        "Bikes &lt;350cc: 28% GST + 0% cess = 28%",
        "Bikes &gt;350cc: 28% GST + 3% cess = ~31%"
      ] },
      { type: "h3", text: "The New System (From September 22, 2025)" },
      { type: "p", text: "Three clean rates \u2014 no separate cess:" },
      { type: "table", headers: ["Rate", "Vehicles Covered"], rows: [
        ["<strong>5%</strong>", "Electric vehicles (all), fuel-cell vehicles, vehicles for disabled persons"],
        ["<strong>18%</strong>", "Small cars (\u22644m, petrol \u22641200cc or diesel \u22641500cc), bikes \u2264350cc, commercial vehicles, three-wheelers, ambulances, tractors, buses"],
        ["<strong>40%</strong>", "Luxury cars (&gt;4m, petrol &gt;1200cc or diesel &gt;1500cc), bikes &gt;350cc, premium SUVs &gt;2500cc"]
      ] },
      { type: "highlight", html: "The September 22, 2025 GST 2.0 reforms mark a historic shift in automotive taxation, eliminating the complex cess system and moving to a clean, simplified structure. Small cars and two-wheelers become significantly more affordable, supporting mass mobility, while luxury vehicles face higher taxes to promote responsible consumption." },
      { type: "h2", text: "Cars: New GST Rates with Examples" },
      { type: "h3", text: "Small / Entry-Level Cars \u2192 18% (Was 28% + cess)" },
      { type: "table", headers: ["Model Type", "Engine", "Old Effective Rate", "New Rate", "Saving on \u20B97 Lakh Car"], rows: [
        ["Hatchback (petrol)", "\u22641200cc", "~29%", "18%", "~\u20B977,000"],
        ["Small diesel car", "\u22641500cc, \u22644m", "~30%", "18%", "~\u20B984,000"],
        ["Small CNG car", "\u22644m", "~29%", "18%", "~\u20B977,000"]
      ] },
      { type: "p", text: "<strong>Models that benefit:</strong> Maruti Alto K10, Swift Dzire, Fronx, Baleno, Hyundai Grand i10, Tata Punch, Tata Nexon (small diesel), Honda Amaze, and thousands of hatchbacks that form the backbone of India's passenger car market." },
      { type: "formula", title: "GST Calculation Example \u2014 Maruti Swift (\u20B98 Lakh ex-showroom)", code: "GST at 18%:  \u20B98,00,000 \xD7 18% = \u20B91,44,000\nOld GST+cess: \u20B98,00,000 \xD7 29% = \u20B92,32,000\nSaving:       \u20B988,000" },
      { type: "h3", text: "Mid-Size / Larger Cars \u2192 40% (Was 28% + cess)" },
      { type: "table", headers: ["Engine Type", "Old Effective Rate", "New Rate"], rows: [
        ["Petrol &gt;1200cc, &gt;4m length", "28% + 17% cess = ~45%", "40%"],
        ["Diesel &gt;1500cc, &gt;4m length", "28% + 20% cess = ~48%", "40%"],
        ["Hybrid vehicles", "28% + cess", "<strong>18%</strong> (reclassified)"]
      ] },
      { type: "p", text: "<strong>Models affected:</strong> Toyota Innova Crysta, Mahindra Thar, Toyota Fortuner, Mahindra XUV700, Hyundai Creta (larger variants), Kia Seltos (larger engine)." },
      { type: "p", text: "For luxury cars and SUVs with the largest engines, the new 40% single rate actually represents a <strong>reduction</strong> from the old 28%+22% cess = ~50% effective rate." },
      { type: "h3", text: "Luxury Cars \u2192 40%" },
      { type: "p", text: "Imported luxury cars, large SUVs, and high-end sedans that previously faced up to 50% effective rate now face a flat 40%. This is a simplification but still expensive:" },
      { type: "formula", title: "Luxury SUV at new 40% rate", code: "Luxury SUV ex-showroom: \u20B91 Crore\nGST at 40%: \u20B940,00,000\nTotal: \u20B91.4 Crore (just on GST)" },
      { type: "h3", text: "Electric Vehicles \u2192 5% (Unchanged)" },
      { type: "p", text: "EVs continue at the lowest GST rate in the automobile sector:" },
      { type: "table", headers: ["EV Type", "GST Rate"], rows: [
        ["Electric cars (all)", "5%"],
        ["Electric scooters", "5%"],
        ["Electric motorcycles", "5%"],
        ["Electric three-wheelers", "5%"],
        ["Electric buses", "5%"]
      ] },
      { type: "formula", title: "EV example \u2014 Tata Nexon EV (\u20B915 Lakh)", code: "GST at 5%: \u20B975,000\nTotal: \u20B915,75,000" },
      { type: "p", text: "Compared to a similar petrol car at 18% GST on \u20B912 lakh: \u20B92,16,000 in GST. The EV buyer pays \u20B975,000 vs \u20B92,16,000 \u2014 saving \u20B91,41,000 in GST alone." },
      { type: "h2", text: "Bikes and Two-Wheelers: New GST Rates" },
      { type: "image", src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=75&auto=format&fit=crop", alt: "Motorcycles lined up at a dealership representing new GST rates on bikes" },
      { type: "h3", text: "Bikes Under 350cc \u2192 18% (Was 28%)" },
      { type: "p", text: "This is the biggest win for Indian two-wheeler buyers. Nearly 98% of motorcycles sold in India have engines below 350cc, meaning the majority of the market is now at 18% \u2014 down from 28%." },
      { type: "table", headers: ["Engine", "Old Rate", "New Rate", "Saving on \u20B91 Lakh Bike"], rows: [
        ["100cc (commuter bike)", "28%", "18%", "\u20B910,000"],
        ["150cc (sport commuter)", "28%", "18%", "\u20B910,000"],
        ["250cc (mid-segment)", "28%", "18%", "\u20B910,000"],
        ["350cc exactly", "28%", "18%", "\u20B910,000"]
      ] },
      { type: "p", text: "<strong>HSN Code for bikes:</strong> 8711 (motorcycles, mopeds, scooters \u2014 all engine capacities)" },
      { type: "p", text: "<strong>Models that benefit:</strong> Hero Splendor, Bajaj Pulsar (all below 400cc), Honda Activa, TVS Jupiter, Yamaha FZS, Royal Enfield Meteor 350, and virtually every mass-market bike in India." },
      { type: "highlight", html: "Bikes are the primary mode of transport in rural and semi-urban India; cheaper bikes will directly benefit farmers, small traders, and daily wage earners." },
      { type: "formula", title: "GST Calculation Example \u2014 Honda Activa 6G (\u20B980,000)", code: "New GST at 18%: \u20B980,000 \xD7 18% = \u20B914,400\nOld GST at 28%: \u20B980,000 \xD7 28% = \u20B922,400\nSaving: \u20B98,000" },
      { type: "highlight", html: 'Use <a href="https://gstcalculator.me">gstcalculator.me</a> to compute the exact GST and on-road price impact for any bike at the new 18% rate.' },
      { type: "h3", text: "Bikes Above 350cc \u2192 40% (Was 28% + 3% cess = ~31%)" },
      { type: "p", text: "Premium motorcycles with engine capacity above 350cc moved into the new 40% luxury slab:" },
      { type: "table", headers: ["Engine", "Old Rate", "New Rate", "Impact on \u20B93 Lakh Bike"], rows: [
        ["400cc (Royal Enfield Classic 350 is just below)", "28% + 3% cess = 31%", "40%", "\u20B927,000 more expensive"],
        ["650cc", "~31%", "40%", "More expensive"],
        ["1000cc+ (superbikes)", "~31%", "40%", "More expensive"]
      ] },
      { type: "p", text: "<strong>Models affected:</strong> Royal Enfield Himalayan 450, KTM 390 Duke, Kawasaki Ninja 400, BMW G310, Triumph Speed 400 (barely above 350cc at 398.15cc), Harley-Davidson X440 (440cc)." },
      { type: "h3", text: "Electric Bikes \u2192 5% (Unchanged and Preferred)" },
      { type: "table", headers: ["Electric Vehicle", "HSN", "GST Rate"], rows: [
        ["Electric scooters (Ola, Ather, TVS iQube)", "8703", "5%"],
        ["Electric motorcycles", "8711", "5%"],
        ["Electric bicycles", "8712", "5%"]
      ] },
      { type: "h2", text: "Commercial Vehicles \u2192 18% (Was 28%)" },
      { type: "table", headers: ["Vehicle Type", "Old Rate", "New Rate"], rows: [
        ["Goods transport trucks", "28%", "18%"],
        ["Mini-trucks / pick-ups", "28%", "18%"],
        ["Three-wheelers (auto-rickshaws)", "28%", "18%"],
        ["Tractors (&lt;1800cc)", "28%", "18%"],
        ["Buses (&gt;10 seater)", "28%", "18%"],
        ["Ambulances", "28%", "18%"]
      ] },
      { type: "p", text: "This is significant for logistics and agriculture. A \u20B925 lakh commercial truck at 18% GST saves \u20B92.5 lakh compared to 28%." },
      { type: "h2", text: "Auto Parts \u2192 18%" },
      { type: "p", text: "The majority of the components used for the manufacture of motor cars and motor bikes have also been reduced to 18%. This simplifies supply chain management for the entire automotive ecosystem." },
      { type: "table", headers: ["Part Category", "HSN", "Old Rate", "New Rate"], rows: [
        ["Engines and parts", "8407/8408", "28%", "18%"],
        ["Gearboxes", "8708", "28%", "18%"],
        ["Brakes", "8708", "28%", "18%"],
        ["Tyres (new)", "4011", "28%", "18%"],
        ["Bike spare parts", "8714", "28%", "18%"],
        ["Batteries (non-EV)", "8507", "18%", "18%"],
        ["EV batteries", "8507", "5%", "5%"]
      ] },
      { type: "h2", text: "Who Can Claim ITC on Vehicle Purchases?" },
      { type: "p", text: "Under GST Section 17(5), ITC on motor vehicles is generally <strong>blocked</strong> for personal use. However:" },
      { type: "p", text: "<strong>ITC CAN be claimed if the vehicle is:</strong>" },
      { type: "ul", items: [
        "Used for <strong>transporting passengers commercially</strong> (taxi, auto-rickshaw, bus)",
        "Used for <strong>transporting goods</strong> (goods carrier vehicles)",
        "Used for <strong>driver training</strong>",
        "A <strong>goods transport vehicle</strong> purchased for commercial resale/leasing",
        "An <strong>EV</strong> purchased for delivery business"
      ] },
      { type: "p", text: "<strong>ITC CANNOT be claimed if:</strong>" },
      { type: "ul", items: [
        "The vehicle is for personal use",
        "The vehicle is given to an employee for personal and office use"
      ] },
      { type: "h2", text: "How Do You Calculate GST on a Vehicle?" },
      { type: "formula", title: "Formula for intra-state purchase", code: "CGST = Ex-showroom Price \xD7 (GST Rate/2) / 100\nSGST = Ex-showroom Price \xD7 (GST Rate/2) / 100\nTotal GST = CGST + SGST\nOn-road price = Ex-showroom + GST + Registration + Insurance + Others" },
      { type: "formula", title: "Example \u2014 Honda Amaze (\u20B99.5 Lakh, diesel, <4m, so 18% GST)", code: "CGST (9%):  \u20B99,50,000 \xD7 9% = \u20B985,500\nSGST (9%):  \u20B99,50,000 \xD7 9% = \u20B985,500\nTotal GST:  \u20B91,71,000\nOn-road price (approximate, before reg/insurance): \u20B911,21,000" },
      { type: "highlight", html: 'Instantly compute the exact GST on any car or bike purchase at the new 2025 rates using <a href="https://gstcalculator.me">gstcalculator.me</a>.' },
      { type: "h2", text: "GST on Cars and Bikes \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Will car prices actually drop after GST 2.0?", a: "Many manufacturers have already adjusted ex-showroom prices for select models after the September 2025 reforms; actual consumer benefit depends on company pricing decisions and dealer margins." },
        { q: "Is compensation cess fully abolished on vehicles?", a: "The compensation cess is being phased out by March 2026. The new GST rate structure absorbs the cess into the final rate for most vehicles, though some components may still appear during the transition." },
        { q: "Does 40% GST apply to the Royal Enfield Classic 350?", a: "No \u2014 the Royal Enfield Classic 350 has an engine capacity of exactly 346cc, which is below the 350cc threshold, so it falls in the 18% slab. The Meteor 350 (349cc) is also under 18%." },
        { q: "What GST applies to used car sales?", a: "Used cars sold by registered dealers attract GST only on the margin (selling price minus purchase price) under the margin scheme. Individual-to-individual sales attract no GST." },
        { q: "Can businesses claim ITC on a company car?", a: "Generally no \u2014 ITC on motor vehicles is blocked under Section 17(5) for personal use, but it can be claimed for vehicles used in commercial passenger transport, goods transport, or driver training." }
      ] },
      { type: "h2", text: "External References" },
      { type: "divider" },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC HSN Chapter 87 \u2014 Vehicle Classifications \u2014 official vehicle GST codes" },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 official rate notifications" },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "GST 2.0 has fundamentally reshaped vehicle taxation in India:" },
      { type: "table", headers: ["Winner", "Loser"], rows: [
        ["Small car buyers (28% \u2192 18%)", "Luxury car buyers (50% \u2192 40%, but still high)"],
        ["Commuter bike buyers &lt;350cc (28% \u2192 18%)", "Premium bike buyers &gt;350cc (31% \u2192 40%)"],
        ["EV buyers (5% unchanged \u2014 lowest rate)", "\u2014"],
        ["Commercial vehicle operators (28% \u2192 18%)", "\u2014"],
        ["Tractor/agriculture sector (28% \u2192 18%)", "\u2014"]
      ] },
      { type: "p", text: 'For most Indian vehicle buyers, this is unambiguously good news. Before finalising your purchase, use <a href="https://gstcalculator.me">gstcalculator.me</a> to compute your exact GST liability at the new rates.' },
      { type: "p", text: 'Related: <a href="/blog/gst-2-0-reforms-india-2025">GST 2.0 Reforms India 2025</a> \xB7 <a href="/blog/new-gst-rate-slab-list-2025-26">New GST Rate Slab List 2025\u201326</a> \xB7 <a href="/blog/hsn-code-list-india-2025">HSN Code List India 2025</a> \xB7 <a href="/blog/e-way-bill-gst-india-2025">E-Way Bill GST India 2025</a>' },
      { type: "cta", title: "Compute on-road GST in seconds", text: "Enter the ex-showroom price and pick 5%, 18% or 40% \u2014 instant CGST/SGST/IGST split for any car or bike." }
    ]
  },
  {
    slug: "invoice-management-system-ims-gst-guide",
    title: "Invoice Management System (IMS) Under GST: Complete Guide to Accept, Reject & Manage Invoices (2025)",
    description: "Complete guide to the GST Invoice Management System (IMS) \u2014 what it is, how to accept/reject/pend invoices, how it affects GSTR-2B and ITC, the deemed acceptance rule, and October 2025 updates.",
    category: "GST Tools & Technology",
    readTime: "12 min",
    date: "2025-11-05",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=75&auto=format&fit=crop", alt: "Digital invoice management system on laptop screen with financial data" },
      { type: "lead", text: "If you've logged into the GST portal recently and noticed a new dashboard under Services \u2192 Returns \u2192 Invoice Management System, you're looking at one of the most significant additions to India's GST infrastructure since the system launched in 2017." },
      { type: "tldr", items: [
        "IMS lets buyer-taxpayers <strong>accept, reject, or keep pending</strong> every invoice their suppliers file, before it feeds into GSTR-2B.",
        "Under the <strong>deemed acceptance rule</strong>, doing nothing before filing GSTR-3B means the invoice is automatically treated as accepted.",
        "GSTR-2B is auto-generated on the <strong>14th of each month</strong> \u2014 any IMS action taken after that requires a manual recompute.",
        "Invoices can be kept <strong>Pending for only one tax period</strong> (one month for monthly filers, one quarter for QRMP filers) before a decision is forced.",
        "From <strong>October 2025</strong>, Bills of Entry for imports of goods are also available for action inside IMS.",
        "IMS acceptance does <strong>not override Section 17(5)</strong> blocked credits \u2014 ineligible ITC must still be reversed in GSTR-3B Table 4B even if accepted in IMS."
      ] },
      { type: "p", text: "The <strong>Invoice Management System (IMS)</strong>, launched October 14, 2024 and substantially updated through 2025, allows buyer-taxpayers to individually accept, reject, or keep pending every invoice filed by their suppliers \u2014 before those invoices feed into GSTR-2B and affect ITC claims." },
      { type: "p", text: "This fundamentally changes how ITC reconciliation works. Before IMS, buyers had no say in what appeared in their GSTR-2B \u2014 every invoice a supplier filed just landed there. Now, buyers can actively manage what ITC they claim and flag discrepancies before they become compliance problems." },
      { type: "highlight", html: '<strong>Official source:</strong> <a href="https://tutorial.gst.gov.in/downloads/news/revised_advisory_on_ims.pdf" target="_blank" rel="noopener noreferrer">GSTN IMS Advisory Portal</a> \xB7 <a href="https://www.gstn.org.in" target="_blank" rel="noopener noreferrer">GSTN Official IMS Manual</a>' },
      { type: "h2", text: "What Is the Invoice Management System (IMS)?" },
      { type: "p", text: "The Invoice Management System is a new feature within the GST portal that allows recipient taxpayers to accept, reject, or keep pending invoices when saved or filed by their supplier taxpayers." },
      { type: "p", text: "Think of it as an inbox for your inbound GST invoices. Every time a supplier files or saves an invoice in their GSTR-1, IFF, or GSTR-1A, it appears in your IMS dashboard immediately. You then decide what to do with it before it becomes part of your GSTR-2B." },
      { type: "p", text: "<strong>The problem IMS solves:</strong> Before IMS, ITC mismatches between a buyer's books and their GSTR-2B were only discovered after the fact \u2014 often when a notice arrived. IMS lets you catch mismatches before they hit your returns." },
      { type: "h2", text: "How IMS Fits Into the GST Return Flow" },
      { type: "p", text: "Here's where IMS sits in the monthly filing cycle:" },
      { type: "formula", title: "GST return cycle with IMS", code: "Supplier files GSTR-1 / IFF / GSTR-1A\n            \u2193\nInvoice appears in Recipient's IMS Dashboard\n            \u2193\nRecipient takes action: Accept / Reject / Pending / No Action\n            \u2193\nGSTR-2B generated on 14th of month (includes accepted + no-action invoices)\n            \u2193\nAccepted ITC auto-populates into GSTR-3B Table 4\n            \u2193\nRecipient reviews, makes adjustments, pays tax, files GSTR-3B" },
      { type: "h2", text: "What Are the Four Actions You Can Take on Each Invoice?" },
      { type: "table", headers: ["Action", "What Happens", "When to Use"], rows: [
        ["<strong>Accept</strong>", "Invoice joins GSTR-2B as eligible ITC", "Invoice matches your records; you want to claim ITC"],
        ["<strong>Reject</strong>", "Invoice excluded from GSTR-2B; supplier's liability affected", "Invoice is wrong, duplicate, or fraudulent"],
        ["<strong>Pending</strong>", "Invoice held for one period; not in current GSTR-2B", "Invoice is for a future period or needs verification"],
        ["<strong>No Action</strong>", "Treated as <strong>Accepted</strong> \u2014 deemed acceptance applies", "Default when you don't act before GSTR-3B filing"]
      ] },
      { type: "h3", text: "The Deemed Acceptance Rule \u2014 Critical to Understand" },
      { type: "p", text: "This is the most important operational rule in IMS:" },
      { type: "highlight", html: `<strong>If a recipient doesn't take any action on an invoice in IMS before filing their GSTR-3B, the invoice is automatically considered "deemed accepted" and included in their GSTR-2B for claiming ITC.</strong>` },
      { type: "p", text: "This means: <strong>doing nothing = accepting everything.</strong> If you never log into IMS, all your supplier invoices are automatically accepted and your GSTR-2B populates as before. IMS participation is not compulsory \u2014 but active use maximises accuracy." },
      { type: "h2", text: "How to Use IMS: Step-by-Step Guide" },
      { type: "image", src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=75&auto=format&fit=crop", alt: "GST portal on laptop with person reviewing invoices" },
      { type: "h3", text: "Step 1 \u2014 Access IMS Dashboard" },
      { type: "p", text: "Login to gst.gov.in \u2192 navigate to <strong>Services \u2192 Returns \u2192 Invoice Management System (IMS)</strong>" },
      { type: "p", text: "You'll see the IMS dashboard with tabs:" },
      { type: "ul", items: [
        "<strong>Supplier Dashboard</strong> \u2014 your outward supply invoices (what your buyers see)",
        "<strong>Recipient Dashboard</strong> \u2014 inward supply invoices from your suppliers"
      ] },
      { type: "h3", text: "Step 2 \u2014 View Inbound Invoices" },
      { type: "p", text: "In the Recipient Dashboard, invoices appear categorised as:" },
      { type: "ul", items: [
        "<strong>No action taken</strong> (default state for all new invoices)",
        "<strong>Accepted</strong> (you've explicitly accepted)",
        "<strong>Rejected</strong> (you've rejected)",
        "<strong>Pending</strong> (you've deferred the decision)"
      ] },
      { type: "p", text: "You can filter by GSTIN, invoice date, invoice number, or action taken." },
      { type: "h3", text: "Step 3 \u2014 Take Action on Individual or Bulk Invoices" },
      { type: "p", text: "<strong>For individual invoices:</strong> Click on the invoice row and select Accept, Reject, or Pending." },
      { type: "p", text: "<strong>For bulk actions:</strong> Select up to 500 invoices using checkboxes and apply the action in one click. For more than 500 invoices, download as Excel, process offline using the GSTN Excel tool, and re-upload." },
      { type: "h3", text: "Step 4 \u2014 Save Your Actions" },
      { type: "p", text: "Click Save after selecting actions. Your choices are recorded on the portal. Suppliers can see what action you've taken on their invoices." },
      { type: "h3", text: "Step 5 \u2014 Recompute GSTR-2B (If Actions Taken After 14th)" },
      { type: "p", text: "GSTR-2B is auto-generated on the <strong>14th of each month</strong>. If you take any IMS action after the 14th:" },
      { type: "ul", items: [
        'Your GSTR-2B must be <strong>manually recomputed</strong> using the "Compute GSTR-2B" button',
        "The recomputed GSTR-2B reflects your updated IMS actions",
        "You cannot generate a new GSTR-2B until you've filed GSTR-3B for the previous period"
      ] },
      { type: "highlight", html: "<strong>You must recompute GSTR-2B after any IMS action taken after the 14th.</strong> Failing to do so means your GSTR-3B ITC claim won't reflect your IMS choices." },
      { type: "h3", text: "Step 6 \u2014 File GSTR-3B" },
      { type: "p", text: "After GSTR-2B reflects your accepted ITC, proceed to file GSTR-3B. Once GSTR-3B is filed, <strong>no further IMS action can be taken for that period</strong>." },
      { type: "h2", text: "What Happens When You Reject an Invoice" },
      { type: "p", text: "Rejection has cascading consequences for both parties:" },
      { type: "h3", text: "Impact on the Recipient (You)" },
      { type: "ul", items: [
        "The invoice is excluded from your GSTR-2B \u2014 no ITC claimed",
        "You can recover ITC later if the supplier re-reports the invoice and you re-accept it"
      ] },
      { type: "h3", text: "Impact on the Supplier" },
      { type: "ul", items: [
        "The supplier can see you've rejected their invoice in their IMS Supplier Dashboard",
        "Their GST liability in GSTR-3B is affected \u2014 rejecting an invoice changes their auto-populated liability",
        "They should investigate why you rejected and either amend via GSTR-1A or confirm the rejection is correct"
      ] },
      { type: "h3", text: "If You Accidentally Reject a Valid Invoice" },
      { type: "steps", items: [
        "Ask your supplier to re-report the same document (unchanged values) in GSTR-1A",
        "The document reappears in your IMS for the next tax period",
        "Accept it in the new period",
        "Full ITC becomes available in that period's GSTR-2B",
        "<strong>Good news:</strong> The supplier's liability won't increase if the same values are refurnished (only delta changes trigger additional liability)"
      ] },
      { type: "h2", text: "The Pending Option: When and How to Use It" },
      { type: "p", text: 'Marking an invoice "Pending" holds it for one period without affecting your current GSTR-2B.' },
      { type: "h3", text: "When to Use Pending" },
      { type: "ul", items: [
        "The invoice is for a future delivery (goods not yet received)",
        "You're waiting for the physical invoice to verify amounts",
        "There's a dispute under investigation but you don't want to reject permanently",
        "The invoice should be claimed in the next period"
      ] },
      { type: "h3", text: "Limits on Pending" },
      { type: "ul", items: [
        "Specified records can be kept pending for <strong>one tax period</strong> (one month for monthly filers, one quarter for QRMP filers)",
        "After this period, you must either Accept or Reject",
        "Section 16(4) of the CGST Act sets the outer time limit for ITC claims \u2014 don't keep invoices pending beyond that"
      ] },
      { type: "h3", text: "What Cannot Be Marked Pending" },
      { type: "p", text: "Some document types cannot be Pending \u2014 they must be Accepted or Rejected:" },
      { type: "ul", items: [
        "Original Credit Notes",
        "Upward amendments of Credit Notes",
        "Certain downward amendments of invoices/debit notes where original was accepted and GSTR-3B already filed"
      ] },
      { type: "h2", text: "October 2025 Updates: What's New in IMS" },
      { type: "p", text: "The GSTN has progressively enhanced IMS. Key updates effective October 2025:" },
      { type: "h3", text: "Import of Goods in IMS" },
      { type: "p", text: 'Effective October 2025 tax period, a new section for <strong>"Import of Goods"</strong> has been introduced in IMS. Bills of Entry (BoE) filed by the taxpayer for import of goods (including import from SEZ) are now available in IMS for action. This is particularly important for businesses with significant import activity.' },
      { type: "h3", text: "Partial ITC Reversal on Acceptance" },
      { type: "p", text: "A new facility lets taxpayers declare the <strong>exact ITC availed</strong> and reverse only that amount \u2014 partially or fully. If ITC was never claimed, no reversal is required. This prevents over-reversal in situations where only a portion of an invoice's ITC was utilised." },
      { type: "h3", text: "Remarks Feature" },
      { type: "p", text: "Taxpayers can save <strong>optional remarks when rejecting or keeping records pending</strong>. These remarks appear in GSTR-2B and the supplier's dashboard \u2014 improving communication and reconciliation between trading partners." },
      { type: "h3", text: "GSTR-3B Table 3 Hard-Locked" },
      { type: "p", text: "From July 2025, outward supply values in GSTR-3B Table 3 are auto-filled from GSTR-1 and locked \u2014 cannot be manually edited. This interacts with IMS because any corrections to supplier-side data now flow through GSTR-1A \u2192 IMS \u2192 GSTR-2B." },
      { type: "h2", text: "IMS for QRMP Filers (Quarterly Return, Monthly Payment)" },
      { type: "p", text: "QRMP filers have different IMS timelines:" },
      { type: "ul", items: [
        "Invoices from suppliers flow into IMS in real-time (monthly)",
        "<strong>GSTR-2B for QRMP filers is generated quarterly</strong> (not monthly)",
        "IFF-filed invoices (months 1 and 2 of the quarter) appear in IMS and feed quarterly GSTR-2B",
        "The pending period for QRMP filers = one quarter (not one month)"
      ] },
      { type: "h2", text: "What Are the Most Common IMS Mistakes to Avoid?" },
      { type: "steps", items: [
        "<strong>Rejecting invoices without informing the supplier</strong> \u2014 use the new Remarks feature to explain your rejection; the supplier needs to know to amend or accept the correction",
        "<strong>Not recomputing GSTR-2B after post-14th IMS actions</strong> \u2014 your GSTR-3B ITC will be wrong",
        "<strong>Accepting all invoices by default without verification</strong> \u2014 while deemed acceptance protects you operationally, reviewing invoices prevents ITC overclaiming",
        "<strong>Keeping invoices pending beyond allowed time limits</strong> \u2014 they'll lapse and you'll lose the ITC window",
        "<strong>Not acting on imported goods BoEs</strong> \u2014 October 2025 brought these into IMS; ignoring them creates import ITC mismatches",
        "<strong>Claiming ITC on ineligible invoices even after accepting in IMS</strong> \u2014 IMS acceptance doesn't override Section 17(5) blocked credits; ineligible invoices accepted in IMS must still be reversed in GSTR-3B Table 4B"
      ] },
      { type: "h2", text: "IMS and the ITC Reconciliation Workflow" },
      { type: "p", text: "IMS replaces much of the manual GSTR-2A reconciliation businesses previously did. The new workflow:" },
      { type: "table", headers: ["Old Workflow", "New IMS Workflow"], rows: [
        ["Download GSTR-2A manually", "IMS shows supplier invoices in real-time"],
        ["Manually reconcile with purchase ledger", "Accept/reject directly in IMS dashboard"],
        ["Errors discovered only after GSTR-2B generation", "Errors caught before GSTR-2B locks in"],
        ["No communication channel to supplier", "Rejection visible to supplier in real-time"],
        ["Full ITC or nothing per invoice", "Partial ITC reversal now possible"]
      ] },
      { type: "p", text: "For accountants and finance teams managing large invoice volumes, the Excel bulk download and offline tool significantly speeds up the reconciliation process." },
      { type: "h2", text: "Key IMS Dates Each Month (For Monthly Filers)" },
      { type: "table", headers: ["Date", "Action"], rows: [
        ["1st\u201311th", "Suppliers file GSTR-1; invoices appear in your IMS"],
        ["By 14th", "Review IMS; take accept/reject/pending actions"],
        ["14th", "GSTR-2B auto-generated based on IMS actions (or deemed acceptance)"],
        ["14th\u201320th", "Review GSTR-2B; if actions taken after 14th, recompute GSTR-2B"],
        ["By 20th", "File GSTR-3B; no more IMS actions possible for this period"]
      ] },
      { type: "h2", text: "External References" },
      { type: "divider" },
      { type: "sourceLink", href: "https://tutorial.gst.gov.in/downloads/news/revised_advisory_on_ims.pdf", label: "GSTN Official IMS Advisory" },
      { type: "sourceLink", href: "https://www.gstn.org.in", label: "GSTN IMS June 2025 Update \u2014 Wrongly Rejected Documents" },
      { type: "sourceLink", href: "https://cleartax.in/s/invoice-management-system-ims-under-gst", label: "ClearTax IMS Guide" },
      { type: "sourceLink", href: "https://www.gst.gov.in", label: "gst.gov.in IMS Portal Access" },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "IMS is the most significant change to the ITC ecosystem since GSTR-2B was introduced. It gives buyers genuine control over what ITC they claim \u2014 and creates a communication channel with suppliers that didn't previously exist." },
      { type: "p", text: "<strong>Your IMS action plan:</strong>" },
      { type: "checklist", items: [
        { mark: "\u2705", html: "Login to IMS every month between the 1st and 14th to review inbound invoices" },
        { mark: "\u2705", html: "Set up a reconciliation workflow to match IMS invoices against your purchase ledger" },
        { mark: "\u2705", html: "Use Pending for invoices that need verification; don't reject unnecessarily" },
        { mark: "\u2705", html: "After any action taken post-14th, recompute GSTR-2B before filing GSTR-3B" },
        { mark: "\u2705", html: "If you accidentally reject a valid invoice, work with your supplier to re-report via GSTR-1A" },
        { mark: "\u2705", html: "Check the Import of Goods section (October 2025 addition) if you're an importer" }
      ] },
      { type: "p", text: 'Use <a href="https://gstcalculator.me">gstcalculator.me</a> to verify the GST amounts on individual invoices \u2014 especially useful when reconciling IMS entries against your internal purchase records.' },
      { type: "p", text: 'Related: <a href="/blog/input-tax-credit-gst">Input Tax Credit Under GST</a> \xB7 <a href="/blog/how-to-file-gstr-3b">How to File GSTR-3B</a> \xB7 <a href="/blog/how-to-file-gstr-1">How to File GSTR-1</a> \xB7 <a href="/blog/gstin-format-verification-guide">GSTIN Format &amp; Verification Guide</a>' },
      { type: "h2", text: "Invoice Management System \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What happens if I take no action on an invoice in IMS?", a: "Under the deemed acceptance rule, the invoice is automatically treated as accepted and included in your GSTR-2B for claiming ITC." },
        { q: "How long can I keep an invoice marked Pending?", a: "Only for one tax period \u2014 one month for monthly filers, one quarter for QRMP filers. After that, you must Accept or Reject it." },
        { q: "What happens if I reject a valid invoice by mistake?", a: "Ask your supplier to re-report the same document in GSTR-1A; it will reappear in your IMS for the next tax period for you to accept." },
        { q: "Do I need to recompute GSTR-2B if I act on invoices after the 14th?", a: "Yes. GSTR-2B is auto-generated on the 14th, so any IMS action taken after that date requires a manual recompute before filing GSTR-3B." },
        { q: "Does accepting an invoice in IMS guarantee I can claim full ITC?", a: "No. IMS acceptance does not override Section 17(5) blocked credits \u2014 ineligible ITC must still be reversed in GSTR-3B Table 4B." }
      ] },
      { type: "cta", title: "Reconcile invoices with confidence", text: "Spot-check the GST on any IMS line item \u2014 quick CGST/SGST/IGST split for accept/reject decisions." }
    ]
  },
  {
    slug: "gst-on-imports-exports-india-2025",
    title: "GST on Imports & Exports India 2025: IGST, Customs Duty, ITC on Imports & Zero-Rating",
    description: "Complete guide to GST on imports and exports in India \u2014 how IGST applies on imports, customs duty calculation, ITC on imports, zero-rating for exports, LUT filing, and refund process for exporters.",
    category: "GST Compliance",
    readTime: "12 min",
    date: "2025-11-06",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=1200&q=75&auto=format&fit=crop", alt: "Cargo containers at a port representing India's import-export trade" },
      { type: "lead", text: "If your business buys from foreign suppliers or sells to international customers, the intersection of GST and customs law is where you operate daily. Yet this is an area where even experienced accountants sometimes get the IGST-on-import calculation wrong, or miss the LUT filing that would have saved them significant cash flow on export transactions." },
      { type: "tldr", items: [
        "Imports are treated as <strong>inter-state supplies</strong>, so <strong>IGST</strong> applies \u2014 collected by Customs at the time of clearance, not by the GST department.",
        "IGST paid on imports is available as <strong>ITC</strong>, provided the import is for business use and not blocked under Section 17(5).",
        "Exports are <strong>zero-rated</strong> \u2014 0% GST, but exporters can still claim <strong>full ITC</strong> on their inputs, unlike exempt supplies.",
        "Filing a <strong>Letter of Undertaking (LUT)</strong> at the start of the financial year lets exporters ship without paying IGST upfront.",
        "Importing services from abroad triggers <strong>IGST under Reverse Charge Mechanism (RCM)</strong>, which can usually be claimed back as ITC in the same period.",
        "From <strong>October 2025</strong>, Bills of Entry for imports appear in the Invoice Management System (IMS) and must be accepted for ITC to flow through."
      ] },
      { type: "p", text: "This guide covers the full framework \u2014 how IGST applies on imports, how it interacts with customs duty, how exporters can claim refunds or export without paying GST at all, and what's changed in 2025." },
      { type: "h2", text: "What Is the Core Principle of GST on Imports?" },
      { type: "p", text: "India treats imports as <strong>inter-state supplies</strong>. This means <strong>IGST</strong> (Integrated GST) applies on imports \u2014 not CGST/SGST. The IGST on imports is collected by the <strong>Customs department</strong> at the time of clearance, not the GST department." },
      { type: "p", text: "<strong>Key rule:</strong> IGST on imports = applicable GST rate of the imported goods (same rate as domestic supply of that product)" },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 customs duty and IGST on imports" },
      { type: "h2", text: "How the Total Tax on an Import Is Calculated" },
      { type: "p", text: "The full import tax stack:" },
      { type: "table", headers: ["Component", "Applied On", "Typical Rate"], rows: [
        ["Basic Customs Duty (BCD)", "Assessable value (CIF value + landing charges)", "Varies by product (0\u2013150%)"],
        ["Social Welfare Surcharge (SWS)", "10% of BCD", "10% of BCD"],
        ["Agriculture Infrastructure Development Cess (AIDC)", "On specific goods", "Varies"],
        ["IGST", "Assessable value + BCD + SWS + AIDC", "Same as domestic GST rate"],
        ["GST Compensation Cess", "On specified sin/luxury goods", "Varies (being phased out)"]
      ] },
      { type: "p", text: "<strong>Example: Importing a laptop (HSN 8471, 18% IGST)</strong>" },
      { type: "table", headers: ["Component", "Calculation", "Amount"], rows: [
        ["CIF value (USD 1,000)", "\u20B983,000 (assumed rate)", "\u20B983,000"],
        ["Landing charges (1%)", "1% \xD7 \u20B983,000", "\u20B9830"],
        ["Assessable value", "", "\u20B983,830"],
        ["BCD (20% on laptops)", "20% \xD7 \u20B983,830", "\u20B916,766"],
        ["SWS (10% of BCD)", "10% \xD7 \u20B916,766", "\u20B91,677"],
        ["Taxable value for IGST", "\u20B983,830 + \u20B916,766 + \u20B91,677", "\u20B91,02,273"],
        ["<strong>IGST (18%)</strong>", "18% \xD7 \u20B91,02,273", "<strong>\u20B918,409</strong>"],
        ["<strong>Total import duty paid</strong>", "BCD + SWS + IGST", "<strong>\u20B936,852</strong>"]
      ] },
      { type: "highlight", html: 'Use <a href="https://gstcalculator.me">gstcalculator.me</a> to calculate the IGST component on any import \u2014 enter the post-customs taxable value and select the applicable IGST rate.' },
      { type: "h2", text: "ITC on IGST Paid During Import" },
      { type: "p", text: "This is where India's import-GST framework becomes powerful for businesses:" },
      { type: "p", text: "<strong>The IGST paid on imports is available as ITC</strong> \u2014 provided:" },
      { type: "steps", items: [
        "The import is for business purposes (not personal)",
        "The goods/services are used for taxable supplies",
        "The goods are not specifically blocked under Section 17(5)",
        "The Bill of Entry (BoE) is filed correctly and appears in GSTR-2B"
      ] },
      { type: "h3", text: "How Import ITC Flows" },
      { type: "p", text: "From October 2025, Bills of Entry for imports appear directly in the <strong>Invoice Management System (IMS)</strong> dashboard. Recipients can accept or reject individual BoEs \u2014 just like domestic supplier invoices." },
      { type: "ul", items: [
        "Accept the BoE in IMS \u2192 IGST paid on import appears in GSTR-2B as available ITC",
        "ITC then offsets your domestic IGST, CGST, or SGST liability in GSTR-3B"
      ] },
      { type: "p", text: "<strong>IGST ITC utilisation order (from imports):</strong>" },
      { type: "steps", items: [
        "First against IGST liability",
        "Then against CGST liability",
        "Then against SGST liability"
      ] },
      { type: "p", text: "This is one of the most powerful aspects of India's GST framework \u2014 a \u20B918,000 IGST payment on an imported laptop becomes \u20B918,000 of ITC that directly reduces your output tax liability." },
      { type: "h2", text: "Import of Services: Reverse Charge Mechanism" },
      { type: "p", text: "When you <strong>import services</strong> from a foreign supplier (e.g., software subscription from a US company, consulting from a Singapore firm), special rules apply:" },
      { type: "ul", items: [
        "<strong>No GST is charged by the foreign supplier</strong> (they're outside India's tax net)",
        "<strong>You, the Indian recipient, must self-assess and pay IGST</strong> under Reverse Charge Mechanism (RCM)",
        "The IGST rate is the same as the domestic rate for that service category"
      ] },
      { type: "p", text: "<strong>Common examples:</strong>" },
      { type: "table", headers: ["Service", "IGST Rate Under RCM"], rows: [
        ["Software / SaaS subscription", "18%"],
        ["Legal/consulting services", "18%"],
        ["Advertising/marketing services", "18%"],
        ["Cloud computing services", "18%"],
        ["Royalties on IP", "18%"]
      ] },
      { type: "p", text: "<strong>RCM ITC on imported services:</strong> The IGST you self-assess and pay under RCM is available as ITC in the same tax period \u2014 effectively making it a cash-neutral transaction if you have taxable output. You pay the RCM and claim it back simultaneously in GSTR-3B." },
      { type: "h2", text: "GST on Exports: The Zero-Rating Framework" },
      { type: "image", src: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=75&auto=format&fit=crop", alt: "Ship loading cargo at a port for export" },
      { type: "p", text: "Exports are treated as <strong>zero-rated supplies</strong> under Section 16 of the IGST Act. This means:" },
      { type: "ul", items: [
        "GST rate on exports = <strong>0%</strong>",
        "But unlike exempt supplies, exporters can <strong>claim full ITC on inputs</strong> used for exported goods/services"
      ] },
      { type: "p", text: "This is a critical distinction: exempt supplies have no GST and no ITC; zero-rated supplies have no GST but <strong>full ITC is available and refundable</strong>." },
      { type: "h3", text: "Two Ways to Export Under GST" },
      { type: "p", text: "<strong>Option 1: Export Under Bond / Letter of Undertaking (LUT) \u2014 No IGST Payment</strong>" },
      { type: "p", text: "The most popular and cash-flow-friendly option. With a valid LUT:" },
      { type: "ul", items: [
        "Export goods/services without paying any IGST",
        "Claim refund of ITC accumulated on inputs used for exports"
      ] },
      { type: "p", text: "<strong>Option 2: Pay IGST and Claim Refund</strong>" },
      { type: "ul", items: [
        "Pay IGST on exports at the applicable rate",
        "Claim a refund of the IGST paid from the GST department",
        "Less preferred (ties up working capital), but sometimes simpler for occasional exporters"
      ] },
      { type: "h2", text: "How Do You File a Letter of Undertaking (LUT) for Exports?" },
      { type: "h3", text: "Who Must File LUT?" },
      { type: "p", text: "Any exporter who wants to export without paying IGST must file a <strong>LUT (Form RFD-11)</strong> at the start of each financial year." },
      { type: "p", text: "<strong>Who can file LUT:</strong>" },
      { type: "ul", items: [
        "Regular GST-registered taxpayers who export goods or services",
        "Not applicable to exporters who have been convicted of tax evasion of \u20B92.5 lakh or more in a given year"
      ] },
      { type: "h3", text: "How to File LUT (Annual Filing)" },
      { type: "steps", items: [
        "Login to gst.gov.in",
        "Navigate to <em>Services \u2192 Refunds \u2192 Furnish Letter of Undertaking (LUT)</em>",
        "Select the financial year",
        "Fill in undertaking details and authorised signatory",
        "Submit \u2014 LUT is valid for the entire financial year",
        "No documents need to be physically submitted; it's fully online"
      ] },
      { type: "p", text: "<strong>LUT must be filed before the first export of the year.</strong> Exporting without a valid LUT means you must pay IGST upfront and then claim a refund \u2014 a cash flow disadvantage." },
      { type: "h2", text: "What Are the Two Types of GST Refund for Exporters?" },
      { type: "h3", text: "Type 1 \u2014 Refund of IGST Paid on Exports" },
      { type: "p", text: "If you paid IGST on exports (no LUT):" },
      { type: "steps", items: [
        "The shipping bill filed at customs serves as the refund application",
        "The system automatically processes the refund based on GSTR-1 and shipping bill data",
        "Refund is credited to your bank account \u2014 typically within 60 days"
      ] },
      { type: "h3", text: "Type 2 \u2014 Refund of Accumulated ITC (Under LUT)" },
      { type: "p", text: "If you exported under LUT (zero IGST paid):" },
      { type: "steps", items: [
        "File <strong>Form RFD-01</strong> on the GST portal",
        "Claim refund of ITC accumulated on inputs used for zero-rated supplies",
        "The refund is calculated as: (Turnover of zero-rated supply \xF7 Total turnover) \xD7 Net ITC"
      ] },
      { type: "p", text: "<strong>Timeline:</strong> Refunds are to be processed within 60 days of complete application. If delayed, the government pays 6% p.a. interest." },
      { type: "h2", text: "Export of Services: Special Conditions" },
      { type: "p", text: "Exporting services qualifies for zero-rating only if <strong>all five conditions</strong> are met:" },
      { type: "steps", items: [
        "The supplier is located in India",
        "The recipient is located outside India",
        "The place of supply is outside India",
        "Payment is received in foreign currency (convertible foreign exchange or INR from a non-resident account)",
        "The supplier and recipient are not merely establishments of the same entity"
      ] },
      { type: "p", text: "<strong>Common pitfall:</strong> Software companies billing foreign group companies in INR often fail condition 4 \u2014 the export may not qualify for zero-rating unless foreign exchange is actually received." },
      { type: "h2", text: "How Are SEZ Supplies Treated Under GST?" },
      { type: "p", text: "Supplies to <strong>Special Economic Zones (SEZ)</strong> units and developers are also treated as zero-rated supplies:" },
      { type: "ul", items: [
        "No GST charged on SEZ supplies (or IGST charged and refunded)",
        "ITC on inputs fully available",
        "Same LUT mechanism applies \u2014 file LUT to supply to SEZ without paying IGST"
      ] },
      { type: "p", text: "SEZ buyers also have their own GST registration and cannot claim ITC on domestic purchases \u2014 they can only claim refund of IGST paid on imports or supplies received from DTA (Domestic Tariff Area)." },
      { type: "h2", text: "When Does GST Not Apply on High Sea Sales?" },
      { type: "p", text: "High Sea Sales \u2014 sales of imported goods while the vessel is still at sea, before customs clearance \u2014 are <strong>outside the scope of GST</strong>. Only the final importer who clears customs pays IGST. The intervening high-sea sale is not taxed under GST." },
      { type: "p", text: "However, high-sea sales must follow strict documentation: the sale agreement and endorsement of the Bill of Lading must occur before customs clearance." },
      { type: "h2", text: "What Are the Most Common Import-Export GST Mistakes?" },
      { type: "steps", items: [
        "<strong>Not filing LUT at the start of the financial year</strong> \u2014 forces you to pay IGST upfront and wait for refund",
        "<strong>Not claiming ITC on IGST paid at customs</strong> \u2014 many businesses miss this, paying out of cash unnecessarily",
        "<strong>Importing services without paying RCM</strong> \u2014 a common compliance gap; the department tracks outward remittances",
        "<strong>Not matching shipping bills with GSTR-1</strong> \u2014 export refunds require shipping bill data to match GSTR-1 Table 6 entries exactly",
        "<strong>Treating all export receipts in INR as non-qualifying</strong> \u2014 some INR receipts from specific accounts qualify; verify with your bank",
        "<strong>Not accepting import BoEs in IMS</strong> \u2014 since October 2025, BoEs appear in IMS; failure to accept delays ITC flow into GSTR-2B"
      ] },
      { type: "h2", text: "Key Portals and Resources" },
      { type: "table", headers: ["Resource", "URL"], rows: [
        ["ICEGATE (customs clearance)", '<a href="https://www.icegate.gov.in" target="_blank" rel="noopener noreferrer">icegate.gov.in</a>'],
        ["DGFT (export-import policy)", '<a href="https://www.dgft.gov.in" target="_blank" rel="noopener noreferrer">dgft.gov.in</a>'],
        ["GST portal (LUT filing, refunds)", '<a href="https://www.gst.gov.in" target="_blank" rel="noopener noreferrer">gst.gov.in</a>'],
        ["CBIC customs duty search", '<a href="https://www.cbic.gov.in" target="_blank" rel="noopener noreferrer">cbic.gov.in</a>'],
        ["Foreign Trade Policy 2023", '<a href="https://www.dgft.gov.in" target="_blank" rel="noopener noreferrer">dgft.gov.in</a>']
      ] },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "GST on imports and exports is built around a straightforward principle: collect IGST on imports (recoverable as ITC), and zero-rate exports (with full ITC refund). The complexity lies in the details \u2014 RCM on imported services, LUT filing, refund mechanics, and now the IMS integration for import BoEs." },
      { type: "p", text: "<strong>Your import-export GST checklist:</strong>" },
      { type: "checklist", items: [
        { mark: "\u2705", html: "File LUT at the start of every financial year before first export" },
        { mark: "\u2705", html: "Claim IGST paid on all imports as ITC in GSTR-3B" },
        { mark: "\u2705", html: "Self-assess and pay RCM on all imported services" },
        { mark: "\u2705", html: "Accept import BoEs in IMS (October 2025 requirement)" },
        { mark: "\u2705", html: "File shipping bills at customs matching your GSTR-1 Table 6 data" },
        { mark: "\u2705", html: "Track accumulated ITC and file RFD-01 refund applications regularly" }
      ] },
      { type: "p", text: 'Use <a href="https://gstcalculator.me">gstcalculator.me</a> to compute the IGST component on any import transaction \u2014 essential for accurate BoE assessment and ITC planning.' },
      { type: "p", text: 'Related: <a href="/blog/gstin-format-verification-guide">GSTIN Format &amp; Verification Guide</a> \xB7 <a href="/blog/e-invoicing-gst-india-2025">E-Invoicing Under GST India 2025</a> \xB7 <a href="/blog/input-tax-credit-gst">Input Tax Credit Under GST</a> \xB7 <a href="/blog/invoice-management-system-ims-gst-guide">Invoice Management System (IMS) Guide</a>' },
      { type: "h2", text: "GST on Imports and Exports \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Is CGST/SGST charged on imports into India?", a: "No. Imports are treated as inter-state supplies, so only IGST applies \u2014 collected by the Customs department at the time of clearance." },
        { q: "Can a business claim ITC on IGST paid on imports?", a: "Yes, provided the import is for business purposes, used for taxable supplies, not blocked under Section 17(5), and the Bill of Entry appears correctly in GSTR-2B." },
        { q: "Do exporters have to pay GST on exports?", a: "No. Exports are zero-rated supplies \u2014 0% GST applies, and exporters can still claim full ITC on inputs used, unlike exempt supplies." },
        { q: "What is a Letter of Undertaking (LUT) used for?", a: "An LUT (Form RFD-11) lets exporters ship goods or services without paying IGST upfront, avoiding the cash flow hit of paying tax and waiting for a refund." },
        { q: "Does GST apply to importing services like SaaS subscriptions?", a: "Yes. The Indian recipient must self-assess and pay IGST under Reverse Charge Mechanism, which can typically be claimed back as ITC in the same period." }
      ] },
      { type: "cta", title: "Compute IGST on any import", text: "Enter the post-customs taxable value and pick the IGST rate \u2014 instant tax & ITC numbers for your BoE." }
    ]
  },
  // New blog posts - added 2026-05-12
  {
    slug: "how-to-file-gstr-1",
    title: "How to File GSTR-1 Online: Complete Step-by-Step Guide (2025\u201326)",
    description: "Complete guide to filing GSTR-1 on the GST portal \u2014 due dates, who must file, step-by-step process, common mistakes, and 2025 rule changes. Updated for FY 2025-26.",
    category: "GST Returns Filing",
    readTime: "12 min",
    date: "2025-05-05",
    updated: "2026-12-18",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=75&auto=format&fit=crop", alt: "Tax filing documents and calculator on a desk" },
      { type: "lead", text: "If you're a GST-registered business in India, GSTR-1 is the return you'll deal with most frequently. Every sale you make, every invoice you raise, every credit note you issue \u2014 all of it gets reported here. Yet despite how central it is to GST compliance, a surprising number of businesses file it incorrectly, miss due dates, or don't fully understand how their GSTR-1 directly affects their buyers' ability to claim Input Tax Credit (ITC)." },
      { type: "tldr", items: [
        "GSTR-1 reports all <strong>outward supplies</strong> (sales) for the period \u2014 it directly feeds your buyers' GSTR-2B and their ITC claims.",
        "Monthly filers (turnover above \u20B95 Crore) file by the <strong>11th</strong>; QRMP quarterly filers (up to \u20B95 Crore) file by the <strong>13th</strong> after quarter end.",
        "From <strong>July 2025, GSTR-3B Table 3 is hard-locked</strong> from your GSTR-1 data \u2014 errors can no longer be fixed at the GSTR-3B stage.",
        "Table 12 (HSN summary) must now be filed as <strong>separate B2B and B2C tabs</strong> \u2014 merging them gets the return rejected.",
        "Table 13 (document summary) became <strong>mandatory from May 2025</strong> \u2014 leaving it blank blocks submission.",
        "A <strong>nil GSTR-1 is mandatory</strong> even with zero transactions \u2014 skipping it triggers late fees and blocks your next GSTR-3B."
      ] },
      { type: "p", text: "This guide covers everything: what GSTR-1 is, who files it, the exact due dates for FY 2025\u201326, a step-by-step portal walkthrough, and the critical 2025 rule changes you cannot afford to miss." },
      { type: "highlight", html: "<strong>\u26A1 Critical 2025 Update:</strong> From July 2025, <strong>Table 3 of GSTR-3B is hard-locked</strong> \u2014 it auto-fills directly from your GSTR-1 data and cannot be edited. Any error in GSTR-1 flows straight into your tax payment return. Getting GSTR-1 right has never been more important." },
      { type: "h2", text: "What Is GSTR-1 and Why Does It Matter?" },
      { type: "p", text: "GSTR-1 is a <strong>monthly or quarterly return</strong> that every GST-registered supplier must file to report all outward supplies \u2014 meaning all sales and services provided during that period. It includes:" },
      { type: "ul", items: ["Invoices issued to GST-registered buyers (B2B)", "Sales to unregistered buyers (B2C)", "Credit notes and debit notes", "Exports and supplies to SEZ units", "Advance receipts"] },
      { type: "p", text: "Why does accuracy matter so much? Because the moment you file your GSTR-1, it <strong>auto-populates your buyers' GSTR-2B</strong> \u2014 the document they use to claim Input Tax Credit. An error in your GSTR-1 doesn't just affect you. It blocks your customers from claiming what they're owed, damaging your business relationships and your reputation as a vendor." },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 GSTR-1 filing and return dashboard" },
      { type: "image", src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=75&auto=format&fit=crop", alt: "Accountant reviewing GST invoices and spreadsheets" },
      { type: "h2", text: "Who Must File GSTR-1?" },
      { type: "h3", text: "Who Is Required to File" },
      { type: "p", text: "All regular GST-registered taxpayers must file GSTR-1, including:" },
      { type: "ul", items: ["Regular taxpayers (monthly or quarterly depending on turnover)", "SEZ units and SEZ developers", "Casual taxable persons", "E-commerce operators collecting TCS under Section 52"] },
      { type: "h3", text: "Who Is Exempt from GSTR-1" },
      { type: "p", text: "The following categories do <strong>not</strong> file GSTR-1 and instead file their own specific returns:" },
      { type: "table", headers: ["Category", "Files Instead"], rows: [["Composition scheme taxpayers", "CMP-08 (quarterly)"], ["Input Service Distributors (ISD)", "GSTR-6"], ["Non-resident taxable persons (NRTP)", "GSTR-5"], ["TDS deductors (Govt. entities)", "GSTR-7"], ["TCS collectors (e-commerce operators)", "GSTR-8"], ["OIDAR service providers", "GSTR-5A"]] },
      { type: "highlight", html: "<strong>\u{1F4CB} Important:</strong> GSTR-1 must be filed even if there are <strong>zero transactions</strong> in the period. A nil return is mandatory \u2014 skipping it attracts late fees and blocks your next period's GSTR-3B." },
      { type: "h2", text: "GSTR-1 Due Dates for FY 2025\u201326" },
      { type: "p", text: "Your filing frequency depends on your annual aggregate turnover (AATO) in the previous financial year." },
      { type: "table", headers: ["Filer Type", "Turnover", "Due Date"], rows: [["Monthly filer", "Above \u20B95 Crore", "<strong>11th</strong> of following month"], ["QRMP quarterly filer", "Up to \u20B95 Crore", "<strong>13th</strong> of month after quarter end"], ["IFF (optional monthly upload)", "QRMP filers only", "<strong>13th</strong> of months 1 & 2"]] },
      { type: "h3", text: "QRMP Quarter End Dates" },
      { type: "p", text: "For quarterly filers, GSTR-1 is due by the 13th of: <strong>July</strong> (Q1), <strong>October</strong> (Q2), <strong>January</strong> (Q3), and <strong>April</strong> (Q4)." },
      { type: "h3", text: "What Is IFF?" },
      { type: "p", text: "The <strong>Invoice Furnishing Facility</strong> allows QRMP-scheme taxpayers to optionally upload B2B invoice details for months 1 and 2 of each quarter \u2014 so their buyers don't have to wait until the quarterly GSTR-1 to claim ITC. It's optional, but practically essential if you have large B2B clients who need monthly ITC." },
      { type: "highlight", html: '<strong>\u{1F4A1} Pro Tip:</strong> Use <a href="https://gstcalculator.me">gstcalculator.me</a> to verify the exact GST amounts on each invoice before filing \u2014 a mismatch between your invoice and portal data is the #1 source of GSTR-1 errors.' },
      { type: "h2", text: "What Do You Need Before Filing GSTR-1?" },
      { type: "ul", items: ["<strong>Active GSTIN</strong> and valid login credentials for gst.gov.in", "<strong>All sales invoices</strong> for the period \u2014 B2B (with buyer GSTIN) and B2C", "<strong>Credit notes and debit notes</strong> issued during the period", "<strong>HSN codes</strong> for all goods/services (6-digit for B2B if turnover > \u20B95 Cr)", "<strong>Export details</strong> \u2014 shipping bill numbers and port codes if applicable", "<strong>DSC or EVC</strong> for signing and filing"] },
      { type: "h2", text: "How Do You File GSTR-1 Online? Step-by-Step" },
      { type: "image", src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=75&auto=format&fit=crop", alt: "Person filing taxes online on a laptop" },
      { type: "p", text: "Follow these steps on the official GST portal at <strong>gst.gov.in</strong>:" },
      { type: "steps", items: [
        "Login to gst.gov.in with your GSTIN/username and password.",
        "Navigate to Services \u2192 Returns \u2192 Returns Dashboard, select the Financial Year and return period, then click Search.",
        "Open the GSTR-1 tile and choose Prepare Online (or Prepare Offline to upload a JSON file).",
        "Fill the invoice tables \u2014 Table 4 (B2B), Table 5 (large B2C), Table 6 (exports), Table 7 (B2C summary), and amendment tables 9/10/11.",
        "Fill Table 12 \u2014 HSN Summary, using separate B2B and B2C tabs (mandatory split from April 2025).",
        "Fill Table 13 \u2014 Document Summary, listing your invoice, credit note, and debit note serial ranges (mandatory from May 2025).",
        "Click Preview to download the draft GSTR-1 PDF and review every figure carefully \u2014 it cannot be revised after submission.",
        "File using your Digital Signature Certificate (DSC) or Electronic Verification Code (EVC), and save the ARN for your records."
      ] },
      { type: "h3", text: "Step 1 \u2014 Login to gst.gov.in" },
      { type: "p", text: "Enter your GSTIN/username and password. On the homepage, you can see the return filing status for your last five tax periods at a glance." },
      { type: "h3", text: "Step 2 \u2014 Navigate to Returns Dashboard" },
      { type: "p", text: "Go to <em>Services \u2192 Returns \u2192 Returns Dashboard</em>. Select the Financial Year and the return period (month or quarter) from the dropdown, then click Search." },
      { type: "h3", text: "Step 3 \u2014 Open GSTR-1 and Select Prepare Online" },
      { type: "p", text: "Click on the GSTR-1 tile. You'll see two options: <strong>Prepare Online</strong> (enter data directly on portal) or <strong>Prepare Offline</strong> (upload JSON). For most businesses, Prepare Online is easiest." },
      { type: "h3", text: "Step 4 \u2014 Fill the Invoice Tables" },
      { type: "p", text: "Enter data across the relevant tables:" },
      { type: "ul", items: ["<strong>Table 4</strong> \u2014 B2B invoices (with buyer GSTIN)", "<strong>Table 5</strong> \u2014 Large B2C invoices (>\u20B91 lakh, inter-state)", "<strong>Table 6</strong> \u2014 Exports", "<strong>Table 7</strong> \u2014 B2C summary (all remaining B2C)", "<strong>Table 9/10/11</strong> \u2014 Amendments from previous periods"] },
      { type: "h3", text: "Step 5 \u2014 Fill Table 12 \u2014 HSN Summary (B2B and B2C Separately)" },
      { type: "p", text: "This is the most changed table in 2025. Table 12 is now split into two tabs: one for B2B supplies and one for B2C. <strong>You cannot combine them</strong> \u2014 doing so will cause your return to be rejected. Select HSN codes from the dropdown (manual entry removed from February 2025)." },
      { type: "h3", text: "Step 6 \u2014 Fill Table 13 \u2014 Document Summary (Mandatory from May 2025)" },
      { type: "p", text: "Report your invoice series \u2014 including invoices issued, credit notes, debit notes, and their serial number ranges. This table is now mandatory; leaving it blank will block submission." },
      { type: "h3", text: "Step 7 \u2014 Preview and Generate Summary" },
      { type: "p", text: `Click "Preview" to download the draft GSTR-1 PDF. Review every figure \u2014 once submitted, GSTR-1 cannot be revised. Corrections can only be made in the next period's amendment tables.` },
      { type: "h3", text: "Step 8 \u2014 File with DSC or EVC" },
      { type: "p", text: "Check the declaration box, select the authorised signatory, and file using your <strong>Digital Signature Certificate (DSC)</strong> or <strong>Electronic Verification Code (EVC)</strong> \u2014 an OTP sent to your registered mobile. Save the ARN (Acknowledgement Reference Number) for your records." },
      { type: "h2", text: "What Are the 2025\u201326 Rule Changes You Must Know?" },
      { type: "table", headers: ["Change", "Effective From", "Impact"], rows: [["Table 12 bifurcated: B2B & B2C separate tabs", "April 2025", "Return rejected if merged"], ["Table 13 (document summary) mandatory", "May 2025", "Blocks filing if blank"], ["HSN codes via dropdown only \u2014 no manual entry", "February 2025", "Use portal HSN search"], ["GSTR-3B Table 3 hard-locked from GSTR-1 data", "July 2025", "Cannot fix in GSTR-3B"], ["3-year lock: old returns cannot be filed", "July 2025", "Missed periods lost forever"]] },
      { type: "warn", html: "<strong>\u{1F6A8} Critical:</strong> From <strong>July 2025</strong>, GSTR-3B's outward supply figures (Table 3) are automatically locked to whatever you filed in GSTR-1. If you make an error in GSTR-1, you <strong>cannot correct it in GSTR-3B</strong>. The only fix is to file a GSTR-1A amendment <em>before</em> submitting GSTR-3B." },
      { type: "image", src: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1200&q=75&auto=format&fit=crop", alt: "Businessman reviewing financial compliance documents carefully" },
      { type: "h2", text: "What Are the Common Mistakes to Avoid in GSTR-1?" },
      { type: "ul", items: ["<strong>Merging B2B and B2C in Table 12</strong> \u2014 The portal will reject the return from April 2025. Each type needs its own row.", "<strong>Wrong or missing HSN codes</strong> \u2014 Incorrect HSN codes attract penalties under Section 122 of the CGST Act and can block your buyers' ITC claims.", "<strong>Skipping nil GSTR-1</strong> \u2014 Even with zero sales, you must file a nil return or face late fees and blocked GSTR-3B filing.", "<strong>Filing GSTR-3B before GSTR-1</strong> \u2014 Since July 2025, GSTR-1 data locks into GSTR-3B automatically. Always file GSTR-1 first.", "<strong>Not using IFF under QRMP</strong> \u2014 If you have large B2B buyers, failing to upload invoices via IFF monthly delays their ITC, straining business relationships."] },
      { type: "h2", text: "What Are the Late Fees for Missing the GSTR-1 Deadline?" },
      { type: "p", text: "Missing the GSTR-1 due date triggers automatic late fees from Day 1:" },
      { type: "table", headers: ["Annual Turnover", "Max Late Fee (with liability)", "Max Late Fee (nil return)"], rows: [["Up to \u20B91.5 Crore", "\u20B92,000", "\u20B9500"], ["\u20B91.5 Crore \u2013 \u20B95 Crore", "\u20B95,000", "\u20B9500"], ["Above \u20B95 Crore", "\u20B910,000", "\u20B9500"]] },
      { type: "p", text: "The per-day rate is <strong>\u20B950/day</strong> (\u20B925 CGST + \u20B925 SGST) for returns with tax liability, and <strong>\u20B920/day</strong> for nil returns \u2014 capped at the amounts above." },
      { type: "p", text: 'To see what a specific delay costs, use the <a href="/gst-late-fee-calculator/">late fee calculator</a>.' },
      { type: "p", text: "Late GSTR-1 also has a domino effect: <strong>your buyers cannot claim ITC</strong> on your invoices until you file, and <strong>you cannot file your own GSTR-3B</strong> for subsequent periods if GSTR-1 is pending." },
      { type: "h2", text: "GSTR-1 vs GSTR-3B \u2014 What's the Difference?" },
      { type: "table", headers: ["Feature", "GSTR-1", "GSTR-3B"], rows: [["Purpose", "Report all outward supplies (sales)", "Summary return \u2014 pay net GST"], ["Detail level", "Invoice-by-invoice", "Consolidated totals only"], ["Due date (monthly)", "11th of next month", "20th of next month"], ["Can be revised?", "No \u2014 amend in next period", "No"], ["Feeds into", "Buyer's GSTR-2B (their ITC)", "Tax payment ledger"], ["File order", "<strong>File first</strong>", "File after GSTR-1"]] },
      { type: "p", text: "Think of it this way: <strong>GSTR-1 is the ledger of what you sold. GSTR-3B is the cheque you write to the government.</strong> Both are required, and the sequence matters \u2014 always GSTR-1 first." },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "GSTR-1 filing is the foundation of your GST compliance. The key actions for FY 2025\u201326:" },
      { type: "checklist", items: [{ mark: "\u2705", html: "Split Table 12 into B2B and B2C (non-negotiable from April 2025)" }, { mark: "\u2705", html: "Fill Table 13 document summary every period (mandatory from May 2025)" }, { mark: "\u2705", html: "File GSTR-1 <em>before</em> GSTR-3B \u2014 Table 3 is now hard-locked" }, { mark: "\u2705", html: "Never miss a period \u2014 the 3-year lock makes old returns permanently unfixable" }] },
      { type: "p", text: `Set a recurring calendar reminder for the <strong>11th</strong> (or <strong>13th</strong> if you're on QRMP) every month. Use our <a href="https://gstcalculator.me">GST Calculator</a> to verify amounts before filing. And if you have complex transactions \u2014 exports, SEZ supplies, RCM purchases \u2014 consider GST filing software or a chartered accountant to avoid costly errors.` },
      { type: "p", text: 'Related: <a href="/blog/input-tax-credit-gst">Input Tax Credit Under GST</a> \xB7 <a href="/blog/cgst-sgst-igst-difference">CGST vs SGST vs IGST</a> \xB7 <a href="/blog/gst-invoice-format-india">GST Invoice Format</a>' },
      { type: "h2", text: "How to File GSTR-1 \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Is GSTR-1 mandatory even with zero sales?", a: "Yes. A nil GSTR-1 must be filed even with zero transactions in the period \u2014 skipping it attracts late fees and blocks your next period's GSTR-3B." },
        { q: "What is the due date for monthly GSTR-1 filers?", a: "The 11th of the following month, for taxpayers with annual aggregate turnover above \u20B95 Crore. QRMP quarterly filers have until the 13th after quarter end." },
        { q: "Can I correct a mistake after filing GSTR-1?", a: "No, GSTR-1 cannot be revised once submitted. Corrections can only be made via amendment tables in the next period's GSTR-1, ideally before filing GSTR-3B since Table 3 is now hard-locked from GSTR-1 data." },
        { q: "What happens if I file GSTR-3B before GSTR-1?", a: "Since July 2025, GSTR-3B's Table 3 auto-fills and locks based on your GSTR-1 data, so GSTR-1 must always be filed first to ensure the figures are correct." },
        { q: "Can Table 12 combine B2B and B2C HSN summaries?", a: "No. From April 2025, Table 12 requires separate B2B and B2C tabs \u2014 merging them causes the return to be rejected." }
      ] },
      { type: "cta", title: "Verify invoice GST before you file", text: "Check the exact CGST, SGST, or IGST on any invoice before entering it into GSTR-1 \u2014 avoid mismatches that block your buyer's ITC." }
    ]
  },
  {
    slug: "how-to-file-gstr-3b",
    title: "How to File GSTR-3B: Step-by-Step Guide with Due Dates (2025\u201326)",
    description: "Learn how to file GSTR-3B on the GST portal \u2014 due dates for monthly & QRMP filers, step-by-step process, ITC rules, and critical 2025 changes to locked auto-population.",
    category: "GST Returns Filing",
    readTime: "11 min",
    date: "2025-05-05",
    updated: "2026-12-24",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=1200&q=75&auto=format&fit=crop", alt: "Person working on financial documents with a calculator" },
      { type: "lead", text: "GSTR-3B is the monthly or quarterly summary return where you declare your total sales, claim Input Tax Credit, and pay the net GST owed to the government. Unlike GSTR-1, it doesn't require invoice-level detail \u2014 but it does require you to get every consolidated number exactly right, because once filed, it <strong>cannot be revised</strong>." },
      { type: "tldr", items: [
        "GSTR-3B is a <strong>consolidated summary return</strong> \u2014 totals only, no invoice-level detail \u2014 used to declare liability, claim ITC, and pay net GST.",
        "Monthly filers (turnover > <strong>\u20B95 Crore</strong>) must file by the <strong>20th</strong> of the following month; QRMP quarterly filers by the <strong>22nd or 24th</strong>.",
        "From <strong>July 2025</strong>, Table 3 (outward supply liability) is auto-filled from GSTR-1 and <strong>locked</strong> \u2014 you can no longer manually edit your sales figures.",
        "Once filed, GSTR-3B <strong>cannot be revised</strong> \u2014 corrections to sales data must go through a GSTR-1A amendment before filing.",
        "Late filing costs \u20B950/day (\u20B920/day for nil returns) plus <strong>18% p.a. interest</strong> on unpaid tax."
      ] },
      { type: "p", text: "This guide walks you through what GSTR-3B is, who must file it, due dates for FY 2025\u201326, and a complete step-by-step filing walkthrough \u2014 including the landmark 2025 change that makes GSTR-1 accuracy more critical than ever." },
      { type: "highlight", html: "<strong>\u26A1 2025 Game Changer:</strong> From <strong>July 2025</strong>, Table 3 of GSTR-3B (outward supply liability) is <strong>auto-filled from GSTR-1 and locked</strong>. You can no longer manually edit your sales figures in GSTR-3B. Get GSTR-1 right first \u2014 always." },
      { type: "h2", text: "What Is GSTR-3B?" },
      { type: "p", text: "GSTR-3B is a <strong>consolidated summary return</strong> filed by all regular GST taxpayers. It reports:" },
      { type: "ul", items: ["Total value of outward supplies (sales) \u2014 now auto-populated from GSTR-1", "Eligible Input Tax Credit claimed", "Reverse Charge Mechanism (RCM) liability", "Net tax payable and payment details"] },
      { type: "p", text: "Unlike GSTR-1 which is a ledger of individual invoices, GSTR-3B deals only in totals. It is the return through which you actually <strong>pay your GST liability</strong> for the period." },
      { type: "h2", text: "Who Must File GSTR-3B?" },
      { type: "p", text: "<strong>Must file GSTR-3B:</strong>" },
      { type: "ul", items: ["All regular registered taxpayers", "SEZ units and SEZ developers", "Casual taxable persons"] },
      { type: "p", text: "<strong>Exempt from GSTR-3B:</strong>" },
      { type: "ul", items: ["Composition scheme taxpayers (file CMP-08 instead)", "Input Service Distributors", "Non-resident taxable persons", "TDS deductors and TCS collectors"] },
      { type: "h2", text: "GSTR-3B Due Dates for FY 2025\u201326" },
      { type: "image", src: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&q=75&auto=format&fit=crop", alt: "Calendar and deadline concept for tax filing" },
      { type: "h3", text: "Monthly Filers (Turnover > \u20B95 Crore)" },
      { type: "p", text: "Due on the <strong>20th of the following month</strong> for all states." },
      { type: "h3", text: "QRMP Quarterly Filers (Turnover \u2264 \u20B95 Crore)" },
      { type: "p", text: "Due dates vary by state group:" },
      { type: "table", headers: ["State Group", "Due Date"], rows: [["Group 1 (15 states/UTs incl. Maharashtra, Karnataka, Tamil Nadu, Gujarat)", "<strong>22nd</strong> of month after quarter"], ["Group 2 (remaining states/UTs incl. Delhi, UP, West Bengal, Rajasthan)", "<strong>24th</strong> of month after quarter"]] },
      { type: "h3", text: "PMT-06 \u2014 Monthly Tax Payment Under QRMP" },
      { type: "p", text: "Even though QRMP filers submit GSTR-3B quarterly, they must pay tax monthly via <strong>PMT-06 challan</strong> \u2014 due the <strong>25th of each month</strong> for months 1 and 2 of the quarter." },
      { type: "h2", text: "The 2025 Change That Changes Everything: GSTR-3B Is Now Partially Locked" },
      { type: "p", text: "This is the single most important update for FY 2025\u201326 \u2014 and most guides either miss it or bury it." },
      { type: "p", text: "<strong>What changed:</strong>" },
      { type: "ul", items: ["From <strong>July 2025</strong>: Table 3 (outward supply liability \u2014 your total GST on sales) is <strong>auto-populated from GSTR-1/1A/IFF and cannot be manually edited</strong> in GSTR-3B.", "From <strong>November 2025</strong>: Table 3.2 (inter-state supplies to unregistered persons, composition dealers, and UIN holders) is also locked."] },
      { type: "p", text: "<strong>What this means in practice:</strong>" },
      { type: "steps", items: ["If you made an error in GSTR-1, you <strong>cannot correct the sales figure in GSTR-3B</strong>.", "You must file a <strong>GSTR-1A amendment</strong> before submitting GSTR-3B for that period.", "The filing sequence is now non-negotiable: <strong>GSTR-1 first, verify the auto-populated figures, then file GSTR-3B.</strong>"] },
      { type: "warn", html: "<strong>\u{1F6A8} Do Not Skip This:</strong> If your GSTR-1 shows \u20B910 lakh in taxable sales but the actual figure was \u20B912 lakh, you will underpay tax in GSTR-3B automatically. The correction path is GSTR-1A, not GSTR-3B." },
      { type: "h2", text: "What Should You Prepare Before Filing GSTR-3B?" },
      { type: "ul", items: ["<strong>GSTR-1 filed and submitted</strong> for the same period (mandatory first step)", "<strong>GSTR-2B downloaded</strong> \u2014 your auto-drafted ITC statement from supplier filings", '<strong>RCM liability details</strong> \u2014 <a href="/blog/reverse-charge-mechanism-gst">notified goods and services</a>, such as scrap, commercial rent and legal fees', "<strong>Cash ledger balance</strong> \u2014 verify if you have enough credit to offset liability", "<strong>Interest calculation</strong> \u2014 if paying after due date, compute 18% p.a. interest"] },
      { type: "highlight", html: '<strong>\u{1F4A1} Pro Tip:</strong> Use <a href="https://gstcalculator.me">gstcalculator.me</a> to quickly verify your CGST, SGST, and IGST breakdown before entering consolidated figures.' },
      { type: "h2", text: "Step-by-Step: How to File GSTR-3B Online" },
      { type: "image", src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=75&auto=format&fit=crop", alt: "Step by step guide concept with laptop and documents" },
      { type: "h3", text: "Step 1 \u2014 Login and Go to Returns Dashboard" },
      { type: "p", text: "Login to gst.gov.in, navigate to <em>Services \u2192 Returns \u2192 Returns Dashboard</em>, select your Financial Year and return period, then click Search." },
      { type: "h3", text: "Step 2 \u2014 Click on GSTR-3B Tile \u2192 Prepare Online" },
      { type: "p", text: 'Select "Prepare Online" to fill the return directly on the portal.' },
      { type: "h3", text: "Step 3 \u2014 Answer the Questionnaire" },
      { type: "p", text: 'The portal first asks: "Do you have any supplies, inward supplies attracting reverse charge, or any taxes to pay?" If all figures are nil, you can select <strong>Yes to nil return</strong> here and skip directly to filing \u2014 a major time-saver.' },
      { type: "h3", text: "Step 4 \u2014 Review Auto-Populated Table 3 (Outward Supplies \u2014 Now Locked)" },
      { type: "p", text: "From July 2025, you'll see Table 3 is pre-filled and grayed out. <strong>Do not try to edit it.</strong> Verify the figures match your GSTR-1. If there's a discrepancy, stop \u2014 file GSTR-1A to amend GSTR-1 first, then return to GSTR-3B." },
      { type: "h3", text: "Step 5 \u2014 Fill Table 4 \u2014 Eligible ITC from GSTR-2B" },
      { type: "p", text: "Enter ITC available from GSTR-2B in four sub-sections:" },
      { type: "ul", items: ["<strong>4A(1)</strong> \u2014 Import of goods", "<strong>4A(2)</strong> \u2014 Import of services", "<strong>4A(3)</strong> \u2014 Inward supplies attracting reverse charge (other than 1 & 2)", "<strong>4A(5)</strong> \u2014 All other ITC (from your suppliers' GSTR-1)"] },
      { type: "p", text: "Also fill Table 4B \u2014 ITC that must be reversed (used for personal purposes, blocked credits under Section 17(5), etc.)" },
      { type: "h3", text: "Step 6 \u2014 Fill Table 5 \u2014 Exempt, Nil, Non-GST Inward Supplies" },
      { type: "p", text: "If you've received any purchases that are exempt from GST, nil-rated, or non-GST goods/services, report the consolidated value here." },
      { type: "h3", text: "Step 7 \u2014 Fill Interest and Late Fees (If Applicable)" },
      { type: "p", text: "If filing after the due date, compute and enter:" },
      { type: "ul", items: ["<strong>Interest:</strong> 18% p.a. on net tax liability from due date to payment date", "<strong>Late fee:</strong> As applicable per turnover slab"] },
      { type: "p", text: 'The <a href="/gst-late-fee-calculator/">GST late fee calculator</a> works out both numbers from your due date, filing date and turnover.' },
      { type: "h3", text: "Step 8 \u2014 Save and Preview Draft" },
      { type: "p", text: 'Click "Save GSTR-3B" \u2014 this saves but does not submit. Download the preview PDF and verify all numbers one final time.' },
      { type: "h3", text: "Step 9 \u2014 Offset Tax Liability and Pay" },
      { type: "p", text: 'Click "Proceed to Payment." The portal shows your total tax liability and available ITC credit. Offset ITC against liability in the correct order:' },
      { type: "steps", items: ["<strong>IGST credit</strong> used first against IGST liability, then CGST, then SGST", "<strong>CGST credit</strong> against CGST only", "<strong>SGST credit</strong> against SGST only", "Remaining liability paid via cash ledger"] },
      { type: "h3", text: "Step 10 \u2014 File with DSC or EVC, Save ARN" },
      { type: "p", text: "After payment, check the declaration, select the authorised signatory, and file using DSC or EVC. Save the <strong>ARN</strong> (Acknowledgement Reference Number) \u2014 this is your proof of filing." },
      { type: "h2", text: "How Do You File a Nil GSTR-3B?" },
      { type: "p", text: "If you had zero outward supplies, zero ITC claims, and zero tax to pay for the period:" },
      { type: "steps", items: ['Select "Yes" to nil return in the questionnaire (Step 3 above), OR', "File via <strong>SMS</strong> \u2014 send `NIL 3B [GSTIN] [Tax Period in MMYYYY]` to <strong>14409</strong> from your registered mobile. You'll receive an OTP; reply with `[GSTIN] [OTP]` to complete filing."] },
      { type: "p", text: "SMS nil filing is available for both monthly and quarterly filers." },
      { type: "h2", text: "ITC Rules in GSTR-3B \u2014 What You Can and Cannot Claim" },
      { type: "h3", text: "Eligible ITC (Table 4A)" },
      { type: "p", text: "You can claim ITC on:" },
      { type: "ul", items: ["Purchases used exclusively for taxable business purposes", "Capital goods used in the course of business", "Input services used for business"] },
      { type: "h3", text: "Ineligible ITC \u2014 Must Be Reversed (Table 4B)" },
      { type: "p", text: "You <strong>cannot</strong> claim ITC on:" },
      { type: "ul", items: ["Motor vehicles (with limited exceptions)", "Food, beverages, outdoor catering", "Health services and club memberships", "Personal use purchases", "Construction of immovable property"] },
      { type: "warn", html: "<strong>\u26A0\uFE0F Warning:</strong> Claiming ineligible ITC is a common GST audit trigger. The department can demand recovery of wrongly claimed ITC along with 18% interest and penalties up to 100% of the ITC amount." },
      { type: "h3", text: "ITC Utilisation Order" },
      { type: "table", headers: ["Use ITC of", "Against IGST", "Against CGST", "Against SGST/UTGST"], rows: [["IGST", "\u2705 First", "\u2705 After IGST exhausted", "\u2705 After IGST exhausted"], ["CGST", "\u274C", "\u2705", "\u274C"], ["SGST/UTGST", "\u274C", "\u274C", "\u2705"]] },
      { type: "h2", text: "Late Fee and Interest for GSTR-3B" },
      { type: "table", headers: ["", "Returns with Tax Liability", "Nil Returns"], rows: [["Per day late fee", "\u20B950 (\u20B925 CGST + \u20B925 SGST)", "\u20B920 (\u20B910 + \u20B910)"], ["Maximum (turnover \u2264 \u20B91.5 Cr)", "\u20B92,000", "\u20B9500"], ["Maximum (\u20B91.5 Cr \u2013 \u20B95 Cr)", "\u20B95,000", "\u20B9500"], ["Maximum (> \u20B95 Cr)", "\u20B910,000", "\u20B9500"]] },
      { type: "p", text: "<strong>Interest on unpaid tax:</strong> 18% per annum from the due date to the actual date of payment, computed on the net tax liability after ITC offset." },
      { type: "p", text: 'Already late? <a href="/gst-late-fee-calculator/">Enter your due date and filing date</a> to see the fee and interest for your own return.' },
      { type: "h2", text: "Common Errors to Avoid" },
      { type: "ul", items: ["<strong>Not reconciling GSTR-2B before claiming ITC</strong> \u2014 Claiming ITC not reflected in GSTR-2B leads to notices and demands.", "<strong>Trying to edit locked Table 3</strong> \u2014 From July 2025, this is not possible. Fix errors via GSTR-1A instead.", "<strong>Missing PMT-06 payment under QRMP</strong> \u2014 Tax must be paid monthly even though the return is quarterly. Missing the 25th deadline attracts interest.", "<strong>Filing in wrong period</strong> \u2014 GSTR-3B cannot be transferred between periods once filed.", "<strong>Ignoring IGST utilisation order</strong> \u2014 Using CGST credit against SGST (or vice versa) is not permitted."] },
      { type: "image", src: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&q=75&auto=format&fit=crop", alt: "Tax compliance checklist being reviewed" },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "GSTR-3B is where your GST compliance becomes real \u2014 it's the return that settles your tax account with the government. With the July 2025 locking of Table 3, the GSTR-1 \u2192 GSTR-3B sequence is now automated and enforced by the portal itself." },
      { type: "p", text: "Your FY 2025\u201326 checklist every period:" },
      { type: "steps", items: ["Reconcile invoices \u2192 File GSTR-1 by the 11th (or 13th for QRMP)", "Download GSTR-2B \u2192 Verify eligible ITC", "Review auto-populated Table 3 \u2192 File GSTR-1A if any correction needed", "File GSTR-3B by the 20th (or 22nd/24th for QRMP)", "Pay any remaining liability via cash ledger"] },
      { type: "p", text: 'Use our <a href="https://gstcalculator.me">GST Calculator</a> to verify your tax breakdowns before filing.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 official GSTR-3B filing" },
      { type: "h2", text: "GSTR-3B \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Can GSTR-3B be revised after filing?", a: "No. Once filed, GSTR-3B cannot be revised. Any error in the underlying sales figures must be corrected via a GSTR-1A amendment before the next GSTR-3B is filed." },
        { q: "What is the due date for GSTR-3B?", a: "Monthly filers (turnover above \u20B95 Crore) must file by the 20th of the following month. QRMP quarterly filers file by the 22nd or 24th, depending on their state group." },
        { q: "Can I edit Table 3 of GSTR-3B?", a: "No, not from July 2025. Table 3 (outward supply liability) is auto-populated from GSTR-1 and locked. Corrections must be made via GSTR-1A before filing GSTR-3B." },
        { q: "What happens if I claim ineligible ITC in GSTR-3B?", a: "The department can demand recovery of the wrongly claimed ITC along with 18% interest and penalties of up to 100% of the ITC amount." },
        { q: "How do I file a nil GSTR-3B?", a: 'Select "Yes" to nil return in the filing questionnaire, or send an SMS in the format `NIL 3B [GSTIN] [Tax Period in MMYYYY]` to 14409 from your registered mobile.' }
      ] },
      { type: "p", text: 'Related: <a href="/blog/how-to-file-gstr-1">How to File GSTR-1</a> \xB7 <a href="/blog/input-tax-credit-gst">Input Tax Credit Under GST</a> \xB7 <a href="/blog/reverse-charge-mechanism-gst">Reverse Charge Mechanism</a>' }
    ]
  },
  {
    slug: "gstr-1-vs-gstr-3b-difference",
    title: "GSTR-1 vs GSTR-3B: Key Differences Every Business Must Know (2025)",
    description: "What's the difference between GSTR-1 and GSTR-3B? Due dates, purpose, who files, and how they connect \u2014 explained simply for Indian business owners. Updated for 2025.",
    category: "GST Returns Filing",
    readTime: "7 min",
    date: "2025-05-05",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1200&q=75&auto=format&fit=crop", alt: "Two documents side by side representing tax return comparison" },
      { type: "lead", text: "If you've recently registered for GST, you've probably stared at your compliance calendar and wondered: what exactly is the difference between GSTR-1 and GSTR-3B, and why do I have to file both? You're not alone. This is one of the most searched GST questions in India \u2014 and the confusion is understandable, because both returns deal with your sales, both are filed regularly, and both carry penalties if missed." },
      { type: "tldr", items: [
        "<strong>GSTR-1</strong> reports what you sold, invoice by invoice; <strong>GSTR-3B</strong> reports what you owe, in consolidated totals only.",
        "GSTR-1 is due the <strong>11th</strong> of the next month (monthly) or <strong>13th</strong> after the quarter (QRMP); GSTR-3B is due the <strong>20th</strong> (monthly) or <strong>22nd/24th</strong> (QRMP).",
        "Neither return can be revised once filed \u2014 corrections flow through GSTR-1A or the next period's tables.",
        "Since January 2022, the two returns are <strong>mutually blocking</strong>: you cannot file GSTR-3B until GSTR-1 is filed for the same period.",
        "From <strong>July 2025</strong>, GSTR-3B's Table 3 is auto-populated from GSTR-1 and locked, making GSTR-1 accuracy more important than ever."
      ] },
      { type: "p", text: "Here's the clearest way to think about it before we dive into specifics:" },
      { type: "highlight", html: "<strong>GSTR-1 = What you sold</strong> (every invoice, every detail)<br><strong>GSTR-3B = What you owe</strong> (totals only, plus your tax payment)" },
      { type: "h2", text: "GSTR-1 vs GSTR-3B: Side-by-Side Comparison" },
      { type: "table", headers: ["Feature", "GSTR-1", "GSTR-3B"], rows: [
        ["Purpose", "Report outward supplies \u2014 invoice-wise", "Summary return \u2014 declare liability, claim ITC, pay tax"],
        ["Detail level", "Every invoice individually", "Consolidated totals only"],
        ["Due date (monthly filers)", "11th of following month", "20th of following month"],
        ["Due date (QRMP quarterly)", "13th after quarter end", "22nd or 24th after quarter end"],
        ["Can be revised?", "No (amend in next period via tables 9\u201311)", "No"],
        ["Who sees it?", "Your buyers \u2014 feeds their GSTR-2B", "Tax department \u2014 your payment record"],
        ["Feeds into", "Buyers' ITC claims via GSTR-2B", "Government tax ledger"],
        ["Filing order", "Always file first", "File after GSTR-1"],
        ["Impact if missed", "Buyers can't claim ITC; GSTR-3B gets blocked", "Tax payment delayed; interest applies"]
      ] },
      { type: "h2", text: "What Is GSTR-1 Actually For?" },
      { type: "p", text: "GSTR-1 is your <strong>outward supply ledger</strong> submitted to the GST portal. For every invoice you raise during the period, you report: the buyer's GSTIN (for B2B sales), invoice number, date, value, and place of supply, taxable value and GST amount broken down by rate, and HSN/SAC codes for goods and services." },
      { type: "p", text: "This information doesn't stay with the tax department alone. It flows directly to your buyers. When your buyer opens their <strong>GSTR-2B</strong> (auto-drafted ITC statement), every eligible invoice you've filed appears there automatically. This is how ITC works across the supply chain \u2014 your GSTR-1 is literally your buyers' ITC." },
      { type: "p", text: "Get an invoice wrong in GSTR-1 \u2014 wrong GSTIN, wrong tax amount, wrong HSN \u2014 and your buyer gets blocked from claiming that credit until you correct it." },
      { type: "h2", text: "What Is GSTR-3B Actually For?" },
      { type: "p", text: "GSTR-3B is your <strong>tax payment return</strong>. It's where you: declare total outward supply liability (now auto-populated from GSTR-1 from July 2025), declare total eligible ITC from GSTR-2B, offset ITC against liability, and pay the net amount in cash." },
      { type: "p", text: "There's no invoice listing in GSTR-3B \u2014 just totals. And critically, it's the return where money actually moves from your cash/credit ledger to the government's account." },
      { type: "image", src: "https://images.unsplash.com/photo-1565372195458-9de0b320ef04?w=1200&q=75&auto=format&fit=crop", alt: "Business owner calculating tax payments at desk" },
      { type: "h2", text: "How GSTR-1 and GSTR-3B Are Connected \u2014 The Chain That Matters" },
      { type: "p", text: "Most guides treat these two returns as separate things. They're not. They form a linked chain \u2014 and from FY 2025\u201326, that link is enforced by the portal itself." },
      { type: "p", text: "Here's the full chain:" },
      { type: "highlight", html: "You file GSTR-1 (all invoices)<br>\u2193<br>Buyers' GSTR-2B auto-updated (their ITC)<br>\u2193<br>You open GSTR-3B \u2192 Table 3 auto-fills from your GSTR-1 (from July 2025)<br>\u2193<br>You verify, claim ITC from GSTR-2B, pay net tax<br>\u2193<br>Filing complete" },
      { type: "p", text: "<strong>The critical implication:</strong> Because Table 3 of GSTR-3B is now locked to GSTR-1 data, any error in GSTR-1 automatically flows into GSTR-3B. You cannot manually override it. The correction path is to file a <strong>GSTR-1A amendment</strong> before submitting GSTR-3B." },
      { type: "h2", text: "What Happens If You File GSTR-3B Without Filing GSTR-1?" },
      { type: "p", text: "Since January 2022, the GST portal enforces a mutual dependency: GSTR-1 is blocked if your GSTR-3B for the previous period is pending, and GSTR-3B is blocked if your GSTR-1 for the same period is not filed." },
      { type: "p", text: "This means you can't game the system by filing one and skipping the other. Both must be filed every period, in the right order: <strong>GSTR-1 first, GSTR-3B second</strong>." },
      { type: "warn", html: "<strong>\u26A0\uFE0F Buyer Impact:</strong> Even if you file GSTR-3B, your buyers cannot claim ITC on your invoices until you file GSTR-1. This makes GSTR-1 delay a relationship problem, not just a compliance problem." },
      { type: "h2", text: "Which Should You File First \u2014 And Why?" },
      { type: "p", text: "<strong>Always GSTR-1 first.</strong> Here's why:" },
      { type: "ul", items: ["<strong>GSTR-3B Table 3 is locked to GSTR-1 data</strong> (from July 2025) \u2014 you can't compute accurate tax liability in GSTR-3B without GSTR-1 being filed", "<strong>Your buyers need your GSTR-1</strong> to claim ITC \u2014 they may be waiting on you before they can file their own GSTR-3B", "<strong>GSTR-3B is blocked</strong> if GSTR-1 is pending (portal enforcement)"] },
      { type: "p", text: "The correct sequence every single month or quarter:" },
      { type: "steps", items: ["Compile and verify all invoices", "File GSTR-1 by the 11th (monthly) or 13th (quarterly)", "Download GSTR-2B and reconcile ITC", "Open GSTR-3B \u2192 verify auto-populated Table 3", "Claim eligible ITC, pay net liability", "File GSTR-3B by the 20th (monthly) or 22nd/24th (quarterly)"] },
      { type: "h2", text: "Due Dates at a Glance" },
      { type: "table", headers: ["Return", "Monthly Filers", "Quarterly (QRMP)"], rows: [
        ["GSTR-1", "11th of next month", "13th after quarter"],
        ["GSTR-3B", "20th of next month", "22nd or 24th after quarter"],
        ["Gap between them", "9 days", "9\u201311 days"]
      ] },
      { type: "p", text: "The 9-day gap between GSTR-1 and GSTR-3B due dates is intentional \u2014 it gives you time to review the auto-populated GSTR-3B data and make any GSTR-1A corrections if needed." },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 return filing schedule" },
      { type: "h2", text: "What Is the Late Fee for Each Return?" },
      { type: "table", headers: ["Scenario", "GSTR-1 Late Fee", "GSTR-3B Late Fee"], rows: [
        ["Returns with tax liability", "\u20B950/day", "\u20B950/day"],
        ["Nil returns", "\u20B920/day", "\u20B920/day"],
        ["Maximum (turnover \u2264 \u20B91.5 Cr)", "\u20B92,000", "\u20B92,000"],
        ["Maximum (> \u20B95 Cr)", "\u20B910,000", "\u20B910,000"]
      ] },
      { type: "p", text: "<strong>Additionally for GSTR-3B:</strong> 18% p.a. interest on any unpaid tax from the due date." },
      { type: "h2", text: "Quick Summary" },
      { type: "p", text: "The difference between GSTR-1 and GSTR-3B is simple once you know the purpose of each:" },
      { type: "ul", items: ["<strong>GSTR-1</strong> = Tell the government (and your buyers) exactly what you sold. Invoice by invoice. Due the 11th.", "<strong>GSTR-3B</strong> = Pay the government the net GST you owe. Totals only. Due the 20th."] },
      { type: "p", text: "Both are mandatory. Both are non-revisable. Both carry identical late fee structures. And from July 2025, they're formally linked \u2014 GSTR-1 directly populates GSTR-3B's key table. Get GSTR-1 right, and GSTR-3B becomes largely a confirmation exercise." },
      { type: "p", text: 'Use our <a href="https://gstcalculator.me">GST Calculator</a> to verify your GST amounts before entering them into either return.' },
      { type: "h2", text: "GSTR-1 vs GSTR-3B \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Which should I file first, GSTR-1 or GSTR-3B?", a: "Always GSTR-1 first. The portal enforces this \u2014 GSTR-3B is blocked until GSTR-1 for the same period is filed, and from July 2025 GSTR-3B's Table 3 is auto-populated from GSTR-1." },
        { q: "Can I file GSTR-3B without filing GSTR-1?", a: "No. Since January 2022, the GST portal blocks GSTR-3B filing if GSTR-1 for the same period is pending." },
        { q: "Do GSTR-1 and GSTR-3B have the same due date?", a: "No. GSTR-1 is due the 11th (monthly) or 13th after the quarter (QRMP), while GSTR-3B is due the 20th (monthly) or 22nd/24th (QRMP) \u2014 a 9 to 11 day gap." },
        { q: "What happens if I don't file GSTR-1 on time?", a: "Your buyers cannot claim Input Tax Credit on your invoices until you file, and your own GSTR-3B filing for that period gets blocked." },
        { q: "Can GSTR-1 or GSTR-3B be revised after filing?", a: "No, neither can be revised. GSTR-1 errors are corrected via amendment tables in a later GSTR-1 or a GSTR-1A; GSTR-3B has no revision mechanism at all." }
      ] },
      { type: "p", text: 'Related: <a href="/blog/how-to-file-gstr-1">How to File GSTR-1</a> \xB7 <a href="/blog/how-to-file-gstr-3b">How to File GSTR-3B</a> \xB7 <a href="/blog/input-tax-credit-gst">Input Tax Credit Under GST</a>' }
    ]
  },
  {
    slug: "gst-return-due-dates-2025",
    title: "GST Return Due Dates 2025\u201326: Complete Calendar for All Returns & Filers",
    description: "Complete GST return due date calendar for FY 2025\u201326 \u2014 GSTR-1, GSTR-3B, GSTR-9, GSTR-4 for monthly, quarterly, and composition filers. Updated for latest CBIC notifications.",
    category: "GST Returns Filing",
    readTime: "8 min",
    date: "2025-05-05",
    updated: "2026-12-23",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&q=75&auto=format&fit=crop", alt: "Calendar with important tax dates marked" },
      { type: "lead", text: "Missing a GST return due date isn't just a \u20B950/day late fee problem. From July 2025, the stakes are even higher: GST returns older than <strong>3 years from the due date</strong> can no longer be filed at all \u2014 those periods are permanently lost, and penalties can apply for the underlying tax." },
      { type: "tldr", items: [
        "GSTR-1 is due the <strong>11th</strong> of the next month (monthly) or <strong>13th</strong> after the quarter (QRMP).",
        "GSTR-3B is due the <strong>20th</strong> of the next month (monthly) or <strong>22nd/24th</strong> after the quarter (QRMP, by state group).",
        "QRMP filers must pay tax monthly via <strong>PMT-06</strong> by the 25th, even though their return is quarterly.",
        "GSTR-9 (annual return, turnover > \u20B92 Crore) is due <strong>31 December</strong>; GSTR-4 (composition) is due <strong>30 April</strong>.",
        "From <strong>July 2025</strong>, any GST return more than <strong>3 years past its due date</strong> can never be filed \u2014 this is a permanent, irreversible lock."
      ] },
      { type: "p", text: "This guide is your complete GST return calendar for FY 2025\u201326 \u2014 every return, every filer type, every due date, in one place." },
      { type: "warn", html: "<strong>\u{1F512} New July 2025 Rule:</strong> You cannot file any GST return for a period that is more than 3 years old from its original due date. Missed periods from FY 2022\u201323 onwards must be filed immediately if outstanding." },
      { type: "h2", text: "Why Do Due Dates Matter More Than Ever in FY 2025\u201326?" },
      { type: "p", text: "Three compounding reasons:" },
      { type: "ul", items: ["<strong>3-year hard lock</strong> \u2014 From July 2025, the portal permanently blocks filing of returns older than 3 years. There is no amnesty, no exception.", "<strong>GSTR-3B locked to GSTR-1</strong> \u2014 Miss GSTR-1, and your GSTR-3B auto-population is also disrupted.", "<strong>Buyer ITC blocked</strong> \u2014 Your buyers cannot claim Input Tax Credit on your invoices until you file your GSTR-1 for that period."] },
      { type: "h2", text: "GSTR-1 Due Dates \u2014 Outward Supply Return" },
      { type: "h3", text: "Monthly Filers (Turnover > \u20B95 Crore)" },
      { type: "table", headers: ["Month", "Due Date"], rows: [
        ["April 2025", "11 May 2025"],
        ["May 2025", "11 June 2025"],
        ["June 2025", "11 July 2025"],
        ["July 2025", "11 August 2025"],
        ["August 2025", "11 September 2025"],
        ["September 2025", "11 October 2025"],
        ["October 2025", "11 November 2025"],
        ["November 2025", "11 December 2025"],
        ["December 2025", "11 January 2026"],
        ["January 2026", "11 February 2026"],
        ["February 2026", "11 March 2026"],
        ["March 2026", "11 April 2026"]
      ] },
      { type: "h3", text: "Quarterly Filers Under QRMP (Turnover \u2264 \u20B95 Crore)" },
      { type: "table", headers: ["Quarter", "Period", "GSTR-1 Due Date"], rows: [
        ["Q1 FY 2025\u201326", "April \u2013 June 2025", "13 July 2025"],
        ["Q2 FY 2025\u201326", "July \u2013 September 2025", "13 October 2025"],
        ["Q3 FY 2025\u201326", "October \u2013 December 2025", "13 January 2026"],
        ["Q4 FY 2025\u201326", "January \u2013 March 2026", "13 April 2026"]
      ] },
      { type: "h2", text: "GSTR-3B Due Dates \u2014 Summary Return & Tax Payment" },
      { type: "image", src: "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=1200&q=75&auto=format&fit=crop", alt: "Tax payment concept with rupee notes and calculator" },
      { type: "h3", text: "Monthly Filers (Turnover > \u20B95 Crore)" },
      { type: "p", text: "Due on the <strong>20th of the following month</strong> for all states and UTs." },
      { type: "h3", text: "Quarterly Filers Under QRMP" },
      { type: "table", headers: ["Quarter", "Group 1 States (22nd)", "Group 2 States (24th)"], rows: [
        ["Q1 (Apr\u2013Jun 2025)", "22 July 2025", "24 July 2025"],
        ["Q2 (Jul\u2013Sep 2025)", "22 October 2025", "24 October 2025"],
        ["Q3 (Oct\u2013Dec 2025)", "22 January 2026", "24 January 2026"],
        ["Q4 (Jan\u2013Mar 2026)", "22 April 2026", "24 April 2026"]
      ] },
      { type: "h2", text: "PMT-06 \u2014 Monthly Tax Payment for QRMP Filers" },
      { type: "p", text: "QRMP filers pay tax monthly even though their return is quarterly. Tax must be deposited via <strong>PMT-06 challan</strong> by the <strong>25th of each month</strong> for months 1 and 2 of the quarter. No PMT-06 is needed in the third month (GSTR-3B covers that payment)." },
      { type: "h2", text: "GSTR-9 \u2014 Annual Return Due Date" },
      { type: "table", headers: ["Detail", "Rule"], rows: [
        ["Who must file", "Taxpayers with turnover > \u20B92 Crore"],
        ["Who is exempt", "Turnover \u2264 \u20B92 Crore (optional but recommended)"],
        ["FY 2025\u201326 due date", "<strong>31 December 2026</strong>"],
        ["Late fee", "\u20B9200/day (\u20B9100 CGST + \u20B9100 SGST), max 0.25% of turnover"]
      ] },
      { type: "p", text: "<strong>GSTR-9C (Reconciliation Statement):</strong> Mandatory for taxpayers with turnover > \u20B95 Crore. Must be certified by a Chartered Accountant or Cost Accountant." },
      { type: "h2", text: "GSTR-4 \u2014 Composition Scheme Annual Return" },
      { type: "table", headers: ["Detail", "Rule"], rows: [
        ["Who files", "All composition scheme taxpayers"],
        ["FY 2025\u201326 due date", "<strong>30 April 2026</strong>"],
        ["Quarterly payment", "CMP-08 \u2014 due 18th of month after each quarter"],
        ["Late fee", "\u20B9200/day, max \u20B92,000"]
      ] },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 official return filing calendar" },
      { type: "h2", text: "What Happens If You Miss a GST Return Due Date?" },
      { type: "image", src: "https://images.unsplash.com/photo-1633158829585-23ba8f7c8caf?w=1200&q=75&auto=format&fit=crop", alt: "Warning concept showing financial penalties" },
      { type: "p", text: "Missing a due date triggers a cascade of consequences:" },
      { type: "ul", items: ["<strong>Late Fees:</strong> \u20B950/day (\u20B925 CGST + \u20B925 SGST) for returns with tax liability, \u20B920/day for nil returns, capped by turnover slab (\u20B92,000 to \u20B910,000 max)", "<strong>Interest on Late Tax Payment:</strong> 18% per annum on net tax liability (after ITC offset) from the due date to actual payment date, and the same 18% on excess ITC you claimed and used", "<strong>Blocked Next-Period Filing:</strong> GSTR-1 is blocked if previous GSTR-3B is pending, GSTR-3B is blocked if current period GSTR-1 is not filed", "<strong>E-Way Bill Generation Blocked:</strong> If returns are overdue for more than 2 consecutive tax periods, e-way bill generation can be restricted.", "<strong>GST Registration Suspension / Cancellation:</strong> Persistent non-filing can lead to show-cause notice, suspension, and eventual cancellation of GSTIN.", "<strong>The 3-Year Permanent Lock (From July 2025):</strong> <strong>This is new and irreversible.</strong> Returns for a period cannot be filed after 3 years from their original due date. No amnesty scheme can override this once the portal block is in effect."] },
      { type: "h2", text: "Never Miss a Due Date \u2014 Practical Tips" },
      { type: "steps", items: ["Set recurring calendar alerts for the 11th, 13th, 20th, 22nd/24th, and 25th of every month", "File nil returns \u2014 even with zero transactions, the filing obligation exists", "Reconcile weekly \u2014 don't wait until the last 2 days of the month to compile invoices", "Use accounting software (Tally, Zoho Books, ClearTax) for automated due date reminders", "Check gst.gov.in notices \u2014 CBIC occasionally extends due dates via notifications; keep your email updated on the portal"] },
      { type: "p", text: 'Use our <a href="https://gstcalculator.me">GST Calculator</a> to verify tax amounts before filing and avoid the most common source of GSTR-1 errors.' },
      { type: "h2", text: "All GST Return Due Dates \u2014 Quick Reference" },
      { type: "table", headers: ["Return", "Who Files", "Frequency", "Due Date"], rows: [
        ["GSTR-1 (monthly)", "Turnover > \u20B95 Cr", "Monthly", "11th"],
        ["GSTR-1 (quarterly)", "Turnover \u2264 \u20B95 Cr (QRMP)", "Quarterly", "13th after quarter"],
        ["IFF", "QRMP filers", "Monthly (months 1 & 2)", "13th"],
        ["GSTR-3B (monthly)", "Turnover > \u20B95 Cr", "Monthly", "20th"],
        ["GSTR-3B (quarterly)", "QRMP filers", "Quarterly", "22nd / 24th"],
        ["PMT-06", "QRMP filers", "Monthly", "25th"],
        ["CMP-08", "Composition dealers", "Quarterly", "18th after quarter"],
        ["GSTR-4", "Composition dealers", "Annual", "30 April"],
        ["GSTR-9", "Turnover > \u20B92 Cr", "Annual", "31 December"],
        ["GSTR-9C", "Turnover > \u20B95 Cr", "Annual", "31 December"]
      ] },
      { type: "h2", text: "GST Due Dates \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is the due date for GSTR-1 for monthly filers?", a: "The 11th of the following month. QRMP quarterly filers must file by the 13th of the month after the quarter ends." },
        { q: "What is the due date for GSTR-3B?", a: "The 20th of the following month for monthly filers. QRMP quarterly filers file by the 22nd or 24th, depending on their state group." },
        { q: "Can I file a GST return that is more than 3 years overdue?", a: "No. From July 2025, the GST portal permanently blocks filing of any return more than 3 years past its original due date \u2014 there is no amnesty or exception." },
        { q: "When is GSTR-9 due?", a: "31 December following the end of the financial year, for taxpayers with turnover above \u20B92 Crore." },
        { q: "Do QRMP filers need to pay tax monthly?", a: "Yes. Even though their GSTR-3B is quarterly, QRMP filers must deposit tax monthly via PMT-06 challan by the 25th of each month, for the first two months of the quarter." }
      ] },
      { type: "p", text: 'Related: <a href="/blog/how-to-file-gstr-1">How to File GSTR-1</a> \xB7 <a href="/blog/how-to-file-gstr-3b">How to File GSTR-3B</a> \xB7 <a href="/blog/gst-composition-scheme">GST Composition Scheme</a>' }
    ]
  },
  {
    slug: "gst-registration-process-india",
    title: "GST Registration in India: Step-by-Step Process Guide (2025)",
    description: "How to register for GST in India \u2014 eligibility, documents needed, step-by-step online process, and the new 3-day fast-track registration under Rule 14A (2025).",
    category: "GST Registration",
    readTime: "10 min",
    date: "2025-05-05",
    updated: "2026-12-24",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1200&q=75&auto=format&fit=crop", alt: "Business registration documents and pen on desk" },
      { type: "lead", text: "Whether you're starting a new business, crossing the turnover threshold, or selling on an e-commerce platform, GST registration is one of the first compliance milestones you'll encounter. The process is entirely online, takes 3\u20137 working days in most cases, and results in your <strong>GSTIN</strong> \u2014 the 15-digit GST identification number that goes on every invoice you issue." },
      { type: "tldr", items: [
        "Registration is mandatory once turnover crosses <strong>\u20B940 lakh</strong> (goods) or <strong>\u20B920 lakh</strong> (services) in general states \u2014 lower in special category states.",
        "E-commerce sellers, inter-state suppliers, and a few other categories must register <strong>regardless of turnover</strong>.",
        "From <strong>November 2025</strong>, Rule 14A allows eligible small taxpayers to get registered in just <strong>3 working days</strong> via Aadhaar authentication.",
        "Without Aadhaar authentication, registration can take up to <strong>30 days</strong> due to physical verification.",
        "Registration results in a 15-digit <strong>GSTIN</strong>, which must appear on every invoice from your first taxable supply."
      ] },
      { type: "p", text: "This guide walks through who needs to register, what documents you need, and the exact steps to complete registration on the GST portal \u2014 including the <strong>new 3-day fast-track registration</strong> introduced in late 2025." },
      { type: "h2", text: "What Is GST Registration?" },
      { type: "p", text: "GST registration is the process of obtaining a GSTIN (GST Identification Number) from the GST portal, which legally authorises a business to collect GST from customers and claim Input Tax Credit on its purchases. It is mandatory once your turnover crosses the prescribed threshold, or immediately for certain categories of business such as e-commerce sellers." },
      { type: "h2", text: "Who Needs to Register for GST?" },
      { type: "h3", text: "Mandatory Registration Based on Turnover" },
      { type: "p", text: "Registration is mandatory once your <strong>aggregate annual turnover</strong> crosses these thresholds:" },
      { type: "table", headers: ["Business Type", "General States", "Special Category States*"], rows: [
        ["Goods supplier", "\u20B940 lakh", "\u20B920 lakh"],
        ["Service provider", "\u20B920 lakh", "\u20B910 lakh"],
        ["Mixed (goods + services)", "\u20B920 lakh", "\u20B910 lakh"]
      ] },
      { type: "p", text: "*Special category states: Arunachal Pradesh, Manipur, Meghalaya, Mizoram, Nagaland, Puducherry, Sikkim, Telangana, Tripura, Uttarakhand, J&K, Himachal Pradesh." },
      { type: "highlight", html: "<strong>Note:</strong> Turnover thresholds apply to aggregate turnover across all business verticals and all states under the same PAN \u2014 not just turnover from a single location." },
      { type: "h3", text: "Mandatory Registration Regardless of Turnover" },
      { type: "p", text: "Some businesses must register for GST even if their turnover is below the threshold:" },
      { type: "ul", items: ["<strong>E-commerce sellers</strong> \u2014 anyone selling on Amazon, Flipkart, Meesho, or any marketplace", "<strong>Inter-state suppliers</strong> \u2014 if you sell goods or services to customers in another state", '<strong>Reverse charge payees</strong> \u2014 businesses that must pay GST on <a href="/blog/reverse-charge-mechanism-gst">notified purchases</a>, such as legal fees or freight', "<strong>OIDAR service providers</strong> \u2014 online information and database access services to India from abroad", "<strong>Non-resident taxable persons</strong> \u2014 foreign entities making taxable supplies in India", "<strong>E-commerce operators</strong> \u2014 the platforms themselves (Amazon, Flipkart, etc.)", "<strong>Input Service Distributors</strong>", "<strong>Casual taxable persons</strong> (those with temporary business presence in a state)"] },
      { type: "h2", text: "New in 2025: Get GST Registration in 3 Working Days (Rule 14A)" },
      { type: "p", text: "This is one of the most significant changes to GST registration and most businesses aren't aware of it yet." },
      { type: "p", text: "From <strong>November 2025</strong>, small taxpayers can opt for <strong>accelerated GST registration</strong> under the new Rule 14A:" },
      { type: "p", text: "<strong>Who qualifies:</strong>" },
      { type: "ul", items: ["Applicant's estimated monthly output tax liability is less than \u20B92.5 lakh", "Aadhaar authentication is successfully completed", "No adverse flag from the risk-profiling system"] },
      { type: "p", text: "<strong>How it works:</strong>" },
      { type: "steps", items: ["Apply for GST registration normally on gst.gov.in", "Complete Aadhaar-based OTP authentication during the application", "If the system approves, registration is granted within <strong>3 working days</strong> without any officer verification", "A tax officer may still review within 30 days post-registration and suspend if issues are found"] },
      { type: "p", text: "<strong>Why it matters:</strong> Previously, all GST registrations required officer scrutiny, sometimes taking 2\u20133 weeks. For small businesses, the 3-day path dramatically reduces the time-to-compliance." },
      { type: "image", src: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=1200&q=75&auto=format&fit=crop", alt: "Small business owner using laptop for online registration" },
      { type: "h2", text: "Documents Required for GST Registration" },
      { type: "h3", text: "For Proprietorship" },
      { type: "ul", items: ["PAN card of the proprietor", "Aadhaar card of the proprietor", "Photograph (JPEG, max 100KB)", "Proof of business address (utility bill, property tax receipt, rent agreement)", "Bank account statement or cancelled cheque", "Authorisation letter (if someone else is applying on your behalf)"] },
      { type: "h3", text: "For Partnership / LLP" },
      { type: "ul", items: ["PAN card of the firm", "PAN and Aadhaar of all partners/designated partners", "Partnership deed or LLP incorporation certificate", "Proof of business address", "Bank account details", "Authorisation letter naming the primary authorised signatory"] },
      { type: "h3", text: "For Private Limited / OPC / Public Limited Company" },
      { type: "ul", items: ["Company PAN card", "Certificate of Incorporation from MCA", "Memorandum & Articles of Association", "PAN and Aadhaar of all directors", "Board resolution authorising the GST registration", "Proof of registered office address", "Bank account details"] },
      { type: "h3", text: "For All Applicants \u2014 Business Address Proof" },
      { type: "p", text: "<strong>If you own the premises:</strong> Latest electricity, water, or municipal tax bill" },
      { type: "p", text: `<strong>If you rent/lease:</strong> Rent/lease agreement + landlord's latest utility bill. Once you are registered, you may have to pay <a href="/blog/gst-on-rent-who-pays">GST on that rent</a> yourself.` },
      { type: "p", text: "<strong>If working from home:</strong> Aadhaar/voter ID of owner + self-declaration" },
      { type: "highlight", html: "<strong>Important:</strong> Documents must be uploaded in JPG/PDF format. File sizes: photographs max 100KB, documents max 1MB each." },
      { type: "h2", text: "How Do You Register for GST Online, Step by Step?" },
      { type: "image", src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=75&auto=format&fit=crop", alt: "Step by step online registration on computer" },
      { type: "steps", items: [
        "Go to gst.gov.in \u2192 Services \u2192 Registration \u2192 New Registration and fill Part A \u2014 basic details.",
        "Verify the OTPs sent to your mobile and email, then receive your 15-digit TRN (Temporary Reference Number), valid for 15 days.",
        "Login with your TRN and fill Part B \u2014 the 10 detailed sections covering business, promoters, address, and bank details.",
        "Complete Aadhaar authentication for faster processing (strongly recommended).",
        "Upload all required documents and submit using DSC or EVC \u2014 you'll receive an ARN (Application Reference Number) to track status.",
        "Wait for processing \u2014 3 working days (Rule 14A fast-track), 7 working days (regular Aadhaar-authenticated), or up to 30 days (physical verification).",
        "Receive your GSTIN via email and SMS, and download your Registration Certificate (Form GST REG-06) from the portal."
      ] },
      { type: "h3", text: "Step 1 \u2014 Go to gst.gov.in \u2192 New Registration" },
      { type: "p", text: "Visit the official GST portal, click on <strong>Services \u2192 Registration \u2192 New Registration</strong>. Do not use any third-party websites \u2014 the official portal is the only authorised channel." },
      { type: "h3", text: "Step 2 \u2014 Fill Part A \u2014 Basic Details" },
      { type: "p", text: "Select:" },
      { type: "ul", items: ["<strong>I am a:</strong> Taxpayer (for regular businesses)", "<strong>State and District</strong>", "<strong>Legal Name of Business</strong> (as per PAN \u2014 must match exactly)", "<strong>PAN</strong> (auto-validated against CBDT database)", "<strong>Mobile Number</strong> and <strong>Email ID</strong> (will receive OTPs for verification)"] },
      { type: "p", text: "Submit and verify OTPs sent to your mobile and email." },
      { type: "h3", text: "Step 3 \u2014 Receive TRN (Temporary Reference Number)" },
      { type: "p", text: "After Part A verification, you'll receive a <strong>15-digit TRN</strong> on your mobile and email. This is valid for <strong>15 days</strong> \u2014 you must complete Part B within this window." },
      { type: "h3", text: "Step 4 \u2014 Login with TRN and Fill Part B" },
      { type: "p", text: "Part B has <strong>10 sections</strong> to complete:" },
      { type: "table", headers: ["Section", "What to Fill"], rows: [
        ["1. Business Details", "Trade name, constitution, commencement date"],
        ["2. Promoters/Partners", "Details and documents for all owners"],
        ["3. Authorised Signatory", "Person who will file returns"],
        ["4. Authorised Representative", "Optional \u2014 CA or tax practitioner"],
        ["5. Principal Place of Business", "Main business address + documents"],
        ["6. Additional Place of Business", "Any branch/warehouse locations"],
        ["7. Goods and Services", "Top 5 goods/services with HSN/SAC codes"],
        ["8. Bank Accounts", "At least one bank account (details required within 30 days of registration)"],
        ["9. State Specific Information", "Applicable professional tax info"],
        ["10. Aadhaar Authentication", "Choose Aadhaar OTP or skip (skipping means physical verification)"]
      ] },
      { type: "h3", text: "Step 5 \u2014 Aadhaar Authentication" },
      { type: "p", text: "<strong>Strongly recommended:</strong> Complete Aadhaar authentication for faster processing. You'll receive a link on your Aadhaar-registered mobile. Click it and enter the OTP." },
      { type: "p", text: "Skipping Aadhaar authentication means your application goes for <strong>physical verification</strong> by a GST officer \u2014 this takes significantly longer (up to 30 days)." },
      { type: "h3", text: "Step 6 \u2014 Upload Documents and Submit" },
      { type: "p", text: "Upload all required documents for your business type. Review all sections carefully. Once satisfied, click <strong>Submit with DSC or EVC</strong>. You'll receive an <strong>ARN (Application Reference Number)</strong> \u2014 save this. Use it to track your application status at gst.gov.in." },
      { type: "h3", text: "Step 7 \u2014 Application Processing" },
      { type: "table", headers: ["Authentication Type", "Typical Processing Time"], rows: [
        ["Aadhaar authenticated (Rule 14A eligible)", "3 working days"],
        ["Aadhaar authenticated (regular)", "7 working days"],
        ["Biometric verification at GST Seva Kendra", "Up to 30 days"]
      ] },
      { type: "h3", text: "Step 8 \u2014 Receive GSTIN" },
      { type: "p", text: "Once approved, your <strong>GSTIN</strong> is issued digitally. You'll receive it via email and SMS. The GST Registration Certificate (Form GST REG-06) can be downloaded from the GST portal." },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 official registration application" },
      { type: "h2", text: "After Registration \u2014 Your Immediate Compliance Obligations" },
      { type: "p", text: "Once you receive your GSTIN:" },
      { type: "steps", items: ["Display GSTIN prominently at your principal and additional places of business", "Issue GST-compliant invoices with all mandatory fields from your first taxable supply", "Add bank account details to the GST portal within 30 days if not done during registration (GSTIN can be suspended if this is missed)", "File your first GSTR-1 for the month/quarter in which you registered", "File GSTR-3B and pay applicable tax by the due date"] },
      { type: "h2", text: "Should You Register Voluntarily?" },
      { type: "p", text: "If your turnover is below the threshold, you may still choose to register voluntarily. Consider:" },
      { type: "p", text: "<strong>Reasons to register voluntarily:</strong>" },
      { type: "ul", items: ["Your B2B customers need to claim ITC \u2014 they'll prefer GST-registered vendors", "You need to claim ITC on your own business purchases", "You're planning to scale and want to start building a compliance track record", "You're applying for business loans or tenders where GSTIN is often required"] },
      { type: "p", text: "<strong>Reasons to wait:</strong>" },
      { type: "ul", items: ["Additional compliance burden \u2014 GSTR-1 and GSTR-3B every month/quarter", "Late fees if returns are missed", "All purchases get more complex as you must track taxable vs exempt"] },
      { type: "p", text: "For most businesses with serious B2B aspirations, <strong>voluntary registration is worth it</strong>." },
      { type: "h2", text: "Common Mistakes in GST Registration" },
      { type: "ul", items: ["<strong>Name mismatch</strong> \u2014 Legal name must match PAN records exactly (including spelling and spacing)", "<strong>Wrong business address proof</strong> \u2014 The document must be in the business owner's name or accompanied by a consent letter", "<strong>Wrong HSN codes</strong> \u2014 Choosing broad categories instead of the specific 4/6-digit HSN applicable to your goods", "<strong>Missing Aadhaar authentication</strong> \u2014 Skipping this adds weeks to processing", "<strong>Not adding bank account within 30 days</strong> \u2014 Can trigger GSTIN suspension"] },
      { type: "p", text: 'Use our <a href="https://gstcalculator.me">GST Calculator</a> to understand your likely GST liability before registering \u2014 it helps you plan cash flow from day one.' },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "GST registration is a straightforward online process when you have all documents ready. The typical timeline is:" },
      { type: "ul", items: ["<strong>3 working days</strong> with Aadhaar authentication (Rule 14A eligible businesses)", "<strong>7 working days</strong> with Aadhaar authentication (regular)", "<strong>Up to 30 days</strong> without Aadhaar authentication"] },
      { type: "p", text: "Get the name, PAN, and address details exactly right in Part A, complete Aadhaar authentication, and upload clear document scans. Most rejections are caused by avoidable document errors, not eligibility issues." },
      { type: "h2", text: "GST Registration \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "How long does GST registration take?", a: "3 working days under the new Rule 14A fast-track for eligible small taxpayers, 7 working days for regular Aadhaar-authenticated applications, or up to 30 days if physical verification is required." },
        { q: "Is GST registration mandatory for e-commerce sellers?", a: "Yes. Anyone selling on Amazon, Flipkart, Meesho, or any marketplace must register for GST regardless of turnover." },
        { q: "What is a TRN in GST registration?", a: "A Temporary Reference Number issued after Part A is verified. It is valid for 15 days, within which you must complete Part B of the application." },
        { q: "Can I register for GST voluntarily if I'm below the threshold?", a: "Yes. Voluntary registration is common for businesses that want to claim ITC or need a GSTIN to deal with B2B customers, even if their turnover is below the mandatory threshold." },
        { q: "What happens if I don't add my bank account within 30 days of registration?", a: "Your GSTIN can be suspended if bank account details are not added to the GST portal within 30 days of registration." }
      ] },
      { type: "p", text: 'Related: <a href="/blog/gst-invoice-format-india">GST Invoice Format India</a> \xB7 <a href="/blog/what-is-gst-india">What Is GST India</a> \xB7 <a href="/blog/gst-composition-scheme">GST Composition Scheme</a>' }
    ]
  },
  {
    slug: "hsn-code-list-india-2025",
    title: "HSN Code List India 2025: Complete Guide + How to Find the Right Code",
    description: "What are HSN codes, why they're mandatory, how to find the right code for your product, 2025 GSTR-1 rule changes, and a chapter-wise HSN reference list for Indian businesses.",
    category: "GST Compliance",
    readTime: "13 min",
    date: "2025-05-05",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=75&auto=format&fit=crop", alt: "Product barcode scanning and classification concept" },
      { type: "lead", text: `If you've ever stared at a GST invoice and wondered what that 4, 6, or 8-digit number under "HSN Code" means \u2014 or panicked during GSTR-1 filing when the portal demanded one \u2014 this guide is for you.` },
      { type: "tldr", items: [
        "<strong>HSN</strong> (Harmonised System of Nomenclature) classifies goods; the equivalent for services is <strong>SAC</strong> (Services Accounting Code).",
        "Required digits depend on turnover: <strong>4-digit</strong> HSN up to \u20B95 Crore turnover, <strong>6-digit</strong> mandatory above \u20B95 Crore.",
        "From <strong>February 2025</strong>, GSTR-1 only accepts HSN codes from a portal dropdown \u2014 manual entry is disabled.",
        "From <strong>April 2025</strong>, GSTR-1 Table 12 is split into separate B2B and B2C tabs that cannot be merged.",
        "Wrong HSN codes risk the wrong GST rate, blocked buyer ITC, and a <strong>Section 122 penalty of \u20B910,000 or the tax evaded</strong>, whichever is higher."
      ] },
      { type: "p", text: "HSN codes are not optional. They determine the GST rate on your product, appear on every invoice you issue, and from 2025 onwards, must be selected from a dropdown in GSTR-1 \u2014 manual entry is gone. Getting them wrong can mean the wrong tax rate on your invoices, penalty notices, and blocked ITC for your buyers." },
      { type: "h2", text: "What Is an HSN Code?" },
      { type: "p", text: "<strong>HSN</strong> stands for <strong>Harmonised System of Nomenclature</strong> \u2014 an internationally standardised system for classifying goods, developed by the World Customs Organisation (WCO) and used in over 200 countries." },
      { type: "p", text: "In India's GST system, HSN codes:" },
      { type: "ul", items: ["Classify goods into specific categories", "Determine which <strong>GST rate slab</strong> applies (0%, 5%, 12%, 18%, or 28%)", "Must appear on <strong>tax invoices</strong>", "Must be reported in <strong>GSTR-1 (Table 12)</strong>"] },
      { type: "highlight", html: "<strong>HSN is for goods only.</strong> For services, the equivalent is <strong>SAC (Services Accounting Code)</strong> \u2014 a 6-digit classification system maintained by the CBIC." },
      { type: "h2", text: "HSN vs SAC \u2014 What's the Difference?" },
      { type: "table", headers: ["Feature", "HSN Code", "SAC Code"], rows: [
        ["Full form", "Harmonised System of Nomenclature", "Services Accounting Code"],
        ["Applies to", "Goods", "Services"],
        ["Digits", "2, 4, 6, or 8 digits", "6 digits (always)"],
        ["Governed by", "WCO (global), CBIC (India adaptation)", "CBIC (India only)"],
        ["Example", "8517 (mobile phones)", "998314 (IT software services)"]
      ] },
      { type: "p", text: "If your business supplies both goods and services, your invoice will have HSN codes for goods and SAC codes for services \u2014 both in the same document." },
      { type: "h2", text: "How Many HSN Digits Does Your Business Need?" },
      { type: "p", text: "This is where most businesses get confused. The requirement depends on your annual turnover:" },
      { type: "table", headers: ["Annual Turnover", "Invoice Requirement", "GSTR-1 Requirement"], rows: [
        ["Up to \u20B95 Crore (B2C only / Composition)", "Optional on invoice", "4-digit HSN in GSTR-1"],
        ["Up to \u20B95 Crore (B2B)", "4-digit HSN mandatory", "4-digit HSN in GSTR-1"],
        ["Above \u20B95 Crore", "6-digit HSN mandatory", "6-digit HSN in GSTR-1"],
        ["Exporter / all supplies", "8-digit HSN recommended", "8-digit for customs"]
      ] },
      { type: "highlight", html: "<strong>Key point:</strong> The threshold is based on <strong>aggregate annual turnover in the previous financial year</strong>, not the current year. So if your FY 2024\u201325 turnover was \u20B94 Crore, you use 4-digit HSN throughout FY 2025\u201326, even if you cross \u20B95 Crore during the year." },
      { type: "h2", text: "What Changed in HSN Reporting for GSTR-1 in 2025?" },
      { type: "p", text: "FY 2025\u201326 has brought the most significant changes to how HSN codes are reported in GSTR-1:" },
      { type: "h3", text: "Change 1 \u2014 HSN Dropdown Only (From February 2025)" },
      { type: "p", text: "Manual entry of HSN codes in GSTR-1 is no longer allowed. You must select from the portal's built-in HSN dropdown. This was introduced to prevent typographical errors and wrong-code filing." },
      { type: "h3", text: "Change 2 \u2014 Table 12 Bifurcated Into B2B and B2C (From April 2025)" },
      { type: "p", text: "Previously, you could report all HSN data in one combined Table 12. Now, there are two separate tabs: <strong>Table 12A</strong> \u2014 HSN summary for B2B supplies, <strong>Table 12B</strong> \u2014 HSN summary for B2C supplies" },
      { type: "p", text: "<strong>You cannot merge rows across both types.</strong> Attempting to do so results in return rejection." },
      { type: "h3", text: "Change 3 \u2014 Phase 3 Enforcement of 6-Digit HSN" },
      { type: "p", text: "From May 2025, the portal enforces 6-digit HSN for all taxpayers with turnover > \u20B95 Crore in B2B transactions. The system rejects 4-digit codes in B2B Table 12 for these taxpayers." },
      { type: "warn", html: "<strong>\u26A0\uFE0F Wrong HSN = Wrong Tax Rate.</strong> If you classify a product incorrectly, you may charge your buyer the wrong GST rate. They pay more or less than required. This creates audit risk for both parties and triggers demand notices." },
      { type: "image", src: "https://images.unsplash.com/photo-1553413077-190dd305871c?w=1200&q=75&auto=format&fit=crop", alt: "Warehouse worker scanning product barcodes for classification" },
      { type: "h2", text: "How to Find the Right HSN Code for Your Product" },
      { type: "h3", text: "Method 1 \u2014 Use the CBIC GST Portal HSN Search" },
      { type: "p", text: "The most reliable source is the official CBIC portal:" },
      { type: "steps", items: ["Go to <strong>cbic-gst.gov.in \u2192 HSN/SAC</strong>", 'Search by product description (e.g., "mobile phone", "cotton shirt", "bicycle")', "The tool shows the chapter, heading, subheading, and applicable GST rate", "Always use the most specific (longest) code that accurately describes your product"] },
      { type: "h3", text: "Method 2 \u2014 Navigate the Chapter Structure" },
      { type: "p", text: "HSN codes follow a hierarchical structure:" },
      { type: "ul", items: ["<strong>First 2 digits</strong> = Chapter (broad category, e.g., Chapter 85 = Electrical Machinery)", "<strong>First 4 digits</strong> = Heading (narrower, e.g., 8517 = Telephone sets, smartphones)", "<strong>First 6 digits</strong> = Subheading (more specific)", "<strong>All 8 digits</strong> = Full item-level code (most specific)"] },
      { type: "h3", text: "Method 3 \u2014 Use the GST Portal's HSN Dropdown in GSTR-1" },
      { type: "p", text: "When filing GSTR-1, the portal's Table 12 dropdown is searchable. Type keywords from your product description and select the matching code." },
      { type: "h3", text: "Common Misclassification Traps" },
      { type: "ul", items: ["<strong>Printers</strong> \u2014 office inkjet printers are 8443, not 8477 (which is for plastic/rubber moulding machines)", "<strong>Smartphones</strong> \u2014 8517 (not 8525, which is transmission apparatus)", "<strong>LED lights</strong> \u2014 9405 (lamps and lighting fittings), not 8543", "<strong>Solar panels</strong> \u2014 8541 (photovoltaic cells), GST rate: 12%", "<strong>Ayurvedic medicines</strong> \u2014 3004 (medicaments), not 3006 or food category", "<strong>Furniture</strong> \u2014 Chapter 94, but specific code varies by material and type"] },
      { type: "p", text: "When in doubt, consult a CA or GST practitioner. Misclassification penalties under Section 122 of CGST Act can be up to \u20B910,000 or the tax evaded \u2014 whichever is higher." },
      { type: "h2", text: "Chapter-Wise HSN Reference for Common Categories" },
      { type: "table", headers: ["Chapter", "Category", "Common Items"], rows: [
        ["1\u20135", "Live animals & animal products", "Meat, fish, dairy, eggs, honey"],
        ["6\u201314", "Vegetable products", "Vegetables, fruits, grains, spices, tea"],
        ["15", "Animal/vegetable fats & oils", "Edible oils, butter, ghee"],
        ["16\u201324", "Food preparations, beverages", "Processed foods, fruit juices, soft drinks, alcohol"],
        ["25\u201327", "Mineral products & fuels", "Coal, petroleum, cement, salt, sand"],
        ["28\u201338", "Chemical products", "Fertilizers, soaps, plastics raw materials"],
        ["39\u201340", "Plastics & rubber", "Plastic articles, rubber products, tyres"],
        ["41\u201343", "Leather & travel goods", "Leather bags, footwear uppers, fur"],
        ["44\u201346", "Wood, cork, paper", "Furniture wood, paper, cardboard"],
        ["47\u201349", "Paper products & print", "Newspapers, books, printed materials"],
        ["50\u201363", "Textiles & apparel", "All fabrics, garments, home textiles"],
        ["64\u201367", "Footwear & headwear", "Shoes, sandals, hats, umbrellas"],
        ["68\u201370", "Stone, glass, ceramics", "Tiles, glassware, ceramics"],
        ["71", "Precious metals & jewellery", "Gold, silver, diamonds, gems"],
        ["72\u201383", "Base metals", "Iron, steel, copper, aluminium products"],
        ["84", "Industrial machinery", "Engines, pumps, machinery, computers"],
        ["85", "Electrical machinery", "Motors, generators, smartphones, TVs, LEDs"],
        ["86\u201389", "Transport equipment", "Railway, vehicles (Ch. 87), ships, aircraft"],
        ["90", "Instruments & apparatus", "Medical devices, optical, measuring"],
        ["91\u201397", "Miscellaneous", "Clocks, furniture, toys, artwork, sports goods"]
      ] },
      { type: "h2", text: "HSN Codes & GST Rates for the Most Common Items" },
      { type: "table", headers: ["Product", "HSN Code", "GST Rate"], rows: [
        ["Smartphones / mobile phones", "8517", "12%"],
        ["Laptops / computers", "8471", "18%"],
        ["LED TVs", "8528", "18%"],
        ["Air conditioners", "8415", "28%"],
        ["Refrigerators", "8418", "28%"],
        ["Solar panels (PV cells)", "8541", "12%"],
        ["Cement (OPC / PPC)", "2523", "28%"],
        ["Steel bars / rods (TMT)", "7213", "18%"],
        ["Edible oils (refined sunflower)", "1512", "5%"],
        ["Wheat / rice (branded)", "1001 / 1006", "5%"],
        ["Sugar", "1701", "5%"],
        ["Tea (black, packaged)", "0902", "5%"],
        ["Cotton fabrics", "5208", "5%"],
        ["Readymade garments (\u2264\u20B91,000)", "6109", "5%"],
        ["Readymade garments (>\u20B91,000)", "6109", "12%"],
        ["Footwear (\u2264\u20B91,000/pair)", "6401\u20136405", "5%"],
        ["Footwear (>\u20B91,000/pair)", "6401\u20136405", "12%"],
        ["Toys", "9503", "12%"],
        ["Books (printed)", "4901", "0% (exempt)"],
        ["Medicines / drugs", "3004", "5% or 12%"],
        ["Medical devices (diagnostic)", "9027", "12%"],
        ["Gold jewellery", "7113", "3%"],
        ["Diamonds (cut & polished)", "7102", "0.25%"],
        ["Petroleum products", "2710", "N/A (outside GST)"]
      ] },
      { type: "h2", text: "SAC Codes for Common Services" },
      { type: "table", headers: ["Service", "SAC Code", "GST Rate"], rows: [
        ["IT / software development", "998314", "18%"],
        ["Consulting / management services", "998311", "18%"],
        ["Legal services", "998211", "18%"],
        ["Accounting / bookkeeping", "998222", "18%"],
        ["Advertising services", "998361", "18%"],
        ["Freight / logistics (road)", "996511", "5% (no ITC) or 12%"],
        ["Restaurant services (non-AC)", "996331", "5% (no ITC)"],
        ["Restaurant services (AC)", "996331", "18%"],
        ["Hotel accommodation (<\u20B91,000/day)", "996311", "0%"],
        ["Hotel accommodation (\u20B91,000\u2013\u20B97,500)", "996311", "12%"],
        ["Hotel accommodation (>\u20B97,500)", "996311", "18%"],
        ["Medical services (hospital)", "999311", "Exempt"],
        ["Educational services", "999210", "Exempt"],
        ["Financial services (banking)", "997111", "18%"],
        ["Insurance services", "997131", "18%"],
        ["Construction (residential)", "995412", "5% or 1%"],
        ["Rent (commercial property)", "997212", "18%"]
      ] },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 HSN/SAC classification rules" },
      { type: "h2", text: "What Are the Penalties for Wrong HSN Codes?" },
      { type: "p", text: "Using an incorrect HSN code is not a minor administrative error \u2014 it has real financial consequences:" },
      { type: "ul", items: ["<strong>Wrong tax rate charged</strong> \u2014 If you use a 5% HSN code for a 12% product, you've underpaid GST. The department can demand the shortfall plus 18% interest.", "<strong>Buyer's ITC rejected</strong> \u2014 Your buyer claims ITC at the rate shown on your invoice. If it's wrong, the department can reverse their ITC and raise a demand on them.", "<strong>Section 122 penalty</strong> \u2014 \u20B910,000 or the amount of tax evaded (whichever is higher) for incorrect invoices.", "<strong>Audit trigger</strong> \u2014 Systemic HSN mismatches are flagged during GST audits and scrutiny assessments."] },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "HSN codes are the backbone of India's GST classification system. With the 2025 enforcement of dropdown-only selection in GSTR-1 and mandatory bifurcation of B2B and B2C HSN reporting, there's no room for guesswork." },
      { type: "p", text: "<strong>Your HSN compliance checklist:</strong>" },
      { type: "checklist", items: [
        { mark: "\u2610", html: "Find your product's exact 4-digit or 6-digit HSN using the CBIC portal" },
        { mark: "\u2610", html: "Ensure HSN is printed on every tax invoice you issue" },
        { mark: "\u2610", html: "Use only dropdown selection in GSTR-1 Table 12 (manual entry is disabled)" },
        { mark: "\u2610", html: "Report B2B and B2C HSN totals in separate tabs" },
        { mark: "\u2610", html: 'Verify the GST rate against the HSN code using <a href="https://gstcalculator.me">gstcalculator.me</a>' }
      ] },
      { type: "p", text: "When you're unsure about classification \u2014 particularly for products that span multiple categories \u2014 the investment in a CA consultation is far cheaper than the penalty risk." },
      { type: "h2", text: "HSN Codes \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is the difference between HSN and SAC codes?", a: "HSN classifies goods and can be 2, 4, 6, or 8 digits; SAC classifies services and is always 6 digits. Both determine the applicable GST rate." },
        { q: "How many HSN digits do I need on my invoice?", a: "It depends on your turnover in the previous financial year: 4-digit HSN if your turnover is up to \u20B95 Crore, and 6-digit HSN if it exceeds \u20B95 Crore." },
        { q: "Can I manually enter an HSN code in GSTR-1?", a: "No. From February 2025, GSTR-1's Table 12 only accepts HSN codes selected from the portal's built-in dropdown \u2014 manual entry is disabled." },
        { q: "What is the penalty for using the wrong HSN code?", a: "Under Section 122 of the CGST Act, the penalty is \u20B910,000 or the amount of tax evaded, whichever is higher, in addition to the underlying tax demand with interest." },
        { q: "Where can I look up the correct HSN code for my product?", a: "The most reliable source is the CBIC GST portal's HSN/SAC search tool, where you can search by product description to find the chapter, heading, and applicable GST rate." }
      ] },
      { type: "p", text: 'Related: <a href="/blog/gst-rate-slabs-india">GST Rate Slabs India</a> \xB7 <a href="/blog/gst-invoice-format-india">GST Invoice Format</a> \xB7 <a href="/blog/how-to-file-gstr-1">How to File GSTR-1</a>' }
    ]
  },
  {
    slug: "gst-late-fee-penalty-guide",
    title: "GST Late Fee & Penalty Guide India 2025: All Returns, All Scenarios",
    description: "Complete guide to GST late fees and penalties in India \u2014 GSTR-1, GSTR-3B, GSTR-9 late fees, interest rates, how to calculate what you owe, and the new 3-year hard lock from July 2025.",
    category: "GST Compliance",
    readTime: "10 min",
    date: "2025-05-05",
    updated: "2026-12-23",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=1200&q=75&auto=format&fit=crop", alt: "Urgent deadline concept with alarm clock and financial documents" },
      { type: "lead", text: "Missing a GST return due date used to feel like a manageable inconvenience \u2014 pay the late fee, file late, move on. From July 2025, that calculus has changed permanently." },
      { type: "tldr", items: [
        "Late fee is <strong>\u20B950/day</strong> (\u20B920/day for nil returns) for both GSTR-1 and GSTR-3B, capped by turnover slab from \u20B9500 to \u20B910,000.",
        "GSTR-3B also attracts <strong>18% p.a. interest</strong> on unpaid tax, and the same rate on excess ITC you claimed and used.",
        "GSTR-9 late fee is higher at <strong>\u20B9200/day</strong>, capped at 0.25% of turnover.",
        "From <strong>July 2025</strong>, any GST return more than <strong>3 years past its due date</strong> is permanently blocked from filing \u2014 the underlying tax liability still survives.",
        "Persistent non-filing escalates through blocked e-way bills, show-cause notice, suspension, and eventual <strong>GSTIN cancellation</strong>."
      ] },
      { type: "p", text: 'Want the number for your own return? Use the <a href="/gst-late-fee-calculator/">GST late fee calculator</a>: enter the due date, filing date and turnover, and it shows the late fee split into CGST and SGST, plus interest.' },
      { type: "p", text: 'Where the caps come from: for GSTR-3B, <a href="https://cbic-gst.gov.in/pdf/central-tax/notfctn-19-central-tax-english-2021.pdf" target="_blank" rel="noopener">CBIC Notification 19/2021-Central Tax</a> (1 June 2021) caps the CGST late fee at Rs 250 for a nil return and Rs 1,000 for turnover up to Rs 1.5 crore. The same amount applies again as SGST, so the totals are Rs 500 and Rs 2,000 per return.' },
      { type: "p", text: "The GST portal now enforces a <strong>3-year hard lock</strong>: any return older than 3 years from its original due date <strong>cannot be filed</strong>. No amnesty, no workaround, no officer discretion. The period is permanently lost \u2014 and the underlying tax liability still exists, along with interest and penalty exposure." },
      { type: "p", text: "This guide covers every late fee and penalty scenario in detail \u2014 so you know exactly what you're facing and how to calculate it." },
      { type: "warn", html: "<strong>\u{1F512} New July 2025 Rule:</strong> GST returns cannot be filed more than 3 years after the original due date. Returns for periods before July 2022 that are still unfiled must be filed <strong>immediately</strong> before they become permanently inaccessible." },
      { type: "h2", text: "What Is the Full Cost of Late GST Filing?" },
      { type: "p", text: "Late filing doesn't just mean a late fee. The total cost can include:" },
      { type: "ul", items: ["<strong>Late fee</strong> \u2014 fixed per-day charge", "<strong>Interest</strong> \u2014 18% p.a. on unpaid tax (GSTR-3B only)", "<strong>Blocked ITC for buyers</strong> \u2014 indirect business cost", "<strong>Blocked next-period filing</strong> \u2014 cannot file GSTR-3B until GSTR-1 is filed, and vice versa", "<strong>E-way bill restrictions</strong> \u2014 blocked after 2 consecutive missed periods", "<strong>Registration suspension/cancellation</strong> \u2014 for persistent non-filers", "<strong>Permanent loss of the filing window</strong> \u2014 after 3 years"] },
      { type: "h2", text: "Late Fee Structure \u2014 GSTR-1" },
      { type: "table", headers: ["Scenario", "Per Day Rate", "Maximum Cap by Turnover"], rows: [
        ["Returns with tax liability", "\u20B950/day (\u20B925 CGST + \u20B925 SGST)", "\u20B92,000 / \u20B95,000 / \u20B910,000"],
        ["Nil returns", "\u20B920/day (\u20B910 CGST + \u20B910 SGST)", "\u20B9500 for every turnover"]
      ] },
      { type: "h3", text: "Maximum Late Fee Caps by Annual Turnover" },
      { type: "table", headers: ["Annual Turnover", "Max for Returns with Liability", "Max for Nil Returns"], rows: [
        ["Up to \u20B91.5 Crore", "\u20B92,000", "\u20B9500"],
        ["\u20B91.5 Crore \u2013 \u20B95 Crore", "\u20B95,000", "\u20B9500"],
        ["Above \u20B95 Crore", "\u20B910,000", "\u20B9500"]
      ] },
      { type: "example", title: "Practical example", lines: [
        "You're a monthly GSTR-1 filer with turnover of \u20B980 lakh",
        "Due date: 11 May 2025",
        "You file on: 15 June 2025",
        "Days late: 35 days",
        "Late fee: 35 \xD7 \u20B950 = \u20B91,750 (within \u20B92,000 cap, so \u20B91,750 applies)"
      ] },
      { type: "h2", text: "Late Fee Structure \u2014 GSTR-3B" },
      { type: "p", text: "The per-day and cap structure is <strong>identical to GSTR-1</strong>:" },
      { type: "table", headers: ["Scenario", "Per Day", "Cap (\u2264\u20B91.5 Cr)", "Cap (\u20B91.5\u20135 Cr)", "Cap (>\u20B95 Cr)"], rows: [
        ["With tax liability", "\u20B950/day", "\u20B92,000", "\u20B95,000", "\u20B910,000"],
        ["Nil returns", "\u20B920/day", "\u20B9500", "\u20B9500", "\u20B9500"]
      ] },
      { type: "p", text: "<strong>In addition to late fee, GSTR-3B also attracts interest:</strong>" },
      { type: "h3", text: "Interest on Unpaid Tax" },
      { type: "table", headers: ["Scenario", "Interest Rate"], rows: [
        ["Tax paid late (after due date)", "<strong>18% per annum</strong> on net tax due"],
        ["Excess ITC wrongly claimed and used", "<strong>18% per annum</strong> on the credit used (it was 24% until the Finance Act 2022 lowered it, effective from July 2017)"]
      ] },
      { type: "p", text: "<strong>How interest is calculated:</strong>" },
      { type: "formula", title: "Interest Calculation", code: "Interest = (Net Tax Liability \xD7 18%) \xF7 365 \xD7 Number of Days Late" },
      { type: "example", title: "Interest calculation example", lines: [
        "Net GST payable: \u20B91,00,000",
        "GSTR-3B due: 20 May 2025",
        "You pay on: 10 June 2025",
        "Days late: 21 days",
        "Interest: \u20B91,00,000 \xD7 18% \xF7 365 \xD7 21 = <strong>\u20B91,035</strong>"
      ] },
      { type: "highlight", html: "<strong>Important:</strong> Interest is computed on <strong>net tax liability</strong> \u2014 i.e., after setting off available ITC. It is not computed on gross output tax." },
      { type: "h2", text: "Late Fee Structure \u2014 GSTR-9 (Annual Return)" },
      { type: "table", headers: ["Scenario", "Per Day Rate", "Maximum Cap"], rows: [
        ["All cases", "\u20B9200/day (\u20B9100 CGST + \u20B9100 SGST)", "<strong>0.25% of state-specific turnover</strong>"]
      ] },
      { type: "p", text: "GSTR-9 has a much higher per-day rate, but also a proportional maximum cap \u2014 so large businesses with high turnover face proportionally larger maximums." },
      { type: "example", title: "GSTR-9 late fee example", lines: [
        "Turnover in Maharashtra: \u20B95 Crore",
        "Maximum late fee: 0.25% \xD7 \u20B95 Crore = \u20B91,25,000",
        "This is reached after 625 days of delay (\u20B91,25,000 \xF7 \u20B9200)"
      ] },
      { type: "h2", text: "Late Fee Structure \u2014 GSTR-4 (Composition Annual Return)" },
      { type: "table", headers: ["Scenario", "Per Day Rate", "Maximum"], rows: [
        ["All cases", "\u20B9200/day (\u20B9100 CGST + \u20B9100 SGST)", "\u20B92,000"]
      ] },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "GST Portal \u2014 late fee and interest rules" },
      { type: "h2", text: "What Is the 3-Year Hard Lock Introduced in July 2025?" },
      { type: "image", src: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&q=75&auto=format&fit=crop", alt: "Calendar showing deadline with locked padlock concept" },
      { type: "p", text: "This is the most consequential change to GST compliance in years. From July 2025:" },
      { type: "p", text: "<strong>GST returns cannot be filed for any period where the due date was more than 3 years ago.</strong>" },
      { type: "p", text: "What this means in practice:" },
      { type: "table", headers: ["Return Period", "Original Due Date", "Last Date to File (3-Year Lock)"], rows: [
        ["April 2022 GSTR-1", "11 May 2022", "11 May 2025 \u2705 Still open (barely)"],
        ["March 2022 GSTR-1", "11 April 2022", "<strong>11 April 2025 \u{1F512} Already locked</strong>"],
        ["FY 2021\u201322 GSTR-3B (any month)", "Various dates in 2022", "<strong>Most now permanently locked</strong>"]
      ] },
      { type: "warn", html: "<strong>The underlying tax liability does not disappear.</strong> If you had unpaid GST for a locked period, the department can still assess and demand it \u2014 you just can't file the return to regularise it voluntarily. The practical advice: audit your open periods immediately and file any outstanding returns before they lock." },
      { type: "h2", text: "Beyond Late Fees \u2014 Other Penalties Under GST" },
      { type: "h3", text: "Section 122 \u2014 Penalty for Tax Evasion" },
      { type: "table", headers: ["Offence", "Penalty"], rows: [
        ["Issuing invoice without supply (fake invoice)", "\u20B910,000 or 100% of tax, whichever is higher"],
        ["Availing excess ITC fraudulently", "\u20B910,000 or 100% of ITC, whichever is higher"],
        ["Failure to register when mandatory", "\u20B910,000 or 100% of tax due, whichever is higher"],
        ["Incorrect HSN code leading to tax shortfall", "\u20B910,000 or tax evaded"]
      ] },
      { type: "h3", text: "Section 125 \u2014 General Penalty" },
      { type: "p", text: "For contraventions not specifically covered elsewhere: up to <strong>\u20B925,000</strong>." },
      { type: "h3", text: "Section 129 \u2014 Detention of Goods in Transit" },
      { type: "p", text: "If goods are transported without a valid e-way bill, they can be detained. Penalty is: <strong>100% of tax applicable</strong> on the goods (or \u20B910,000 minimum), for exempt goods: 2% of goods value or \u20B925,000 minimum" },
      { type: "h2", text: "Consequences of Persistent Non-Filing" },
      { type: "h3", text: "Stage 1 \u2014 Blocked Portal Operations" },
      { type: "p", text: "After 2 consecutive missed GSTR-3B filings: e-way bill generation is blocked." },
      { type: "h3", text: "Stage 2 \u2014 Show-Cause Notice" },
      { type: "p", text: "After continued non-compliance: GSTIN receives a show-cause notice for cancellation." },
      { type: "h3", text: "Stage 3 \u2014 Suspension" },
      { type: "p", text: "GSTIN is suspended. You cannot issue valid tax invoices during suspension \u2014 buyers lose ITC entitlement." },
      { type: "h3", text: "Stage 4 \u2014 Cancellation" },
      { type: "p", text: "GSTIN is cancelled. To resume GST compliance, you must apply for revocation (within 30 days of cancellation order) or fresh registration." },
      { type: "h2", text: "How to Pay GST Late Fees" },
      { type: "p", text: "Late fees are paid through the <strong>GST portal's challan system</strong>:" },
      { type: "steps", items: ["Login to gst.gov.in", "Go to <em>Services \u2192 Payments \u2192 Create Challan</em>", "Select the return type and period", "The portal auto-calculates the late fee \u2014 verify against your own calculation", "Pay via net banking, debit card, NEFT/RTGS, or OTC (bank challan)", "Late fee payment is confirmed via Form PMT-06 for QRMP filers or directly offset in GSTR-3B for monthly filers"] },
      { type: "highlight", html: '<strong>Note:</strong> Interest is <strong>not auto-calculated</strong> in GSTR-1. You must manually compute and pay interest separately via challan before filing GSTR-3B. GSTR-3B does have a "Re-Compute Interest" button that calculates payable interest based on the dates.' },
      { type: "h2", text: "How to Avoid Late Fees \u2014 Practical System" },
      { type: "steps", items: ["Set monthly calendar reminders for the 11th (GSTR-1), 20th (GSTR-3B), and 25th (PMT-06 under QRMP)", "File nil returns even in months with zero transactions \u2014 the compliance cost is \u20B90, the non-compliance cost is \u20B920/day minimum", "Reconcile invoices weekly \u2014 don't leave the entire month's data gathering for the last 3 days", "Use accounting software with GST return reminders (Zoho Books, Tally Prime, ClearTax)", "Nominate a compliance owner in your organisation \u2014 one person responsible for GST return deadlines", "Check your email and SMS from the GST portal \u2014 CBIC sends reminders 3 days before due dates"] },
      { type: "p", text: 'Use our <a href="https://gstcalculator.me">GST Calculator</a> to verify the exact tax amounts before filing, eliminating the most common source of GSTR-3B errors that require amendment.' },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "GST late fees are avoidable. The structure is predictable, the due dates don't change, and the tools to file are all online. What creates late fees is process failure \u2014 missing reminders, leaving invoice reconciliation too late, or assuming a nil return doesn't need to be filed." },
      { type: "p", text: 'With the July 2025 3-year lock now in effect, the stakes for habitual late filers have risen significantly. There is no longer a "catch up later" option once the 3-year window closes.' },
      { type: "p", text: "<strong>Your immediate action items:</strong>" },
      { type: "checklist", items: [
        { mark: "\u2610", html: "Check your GST portal for any pending returns, especially from FY 2022\u201323 onwards" },
        { mark: "\u2610", html: "File all outstanding returns before the 3-year lock hits them" },
        { mark: "\u2610", html: "Set up a recurring monthly reminder system for all due dates" },
        { mark: "\u2610", html: "If penalties or interest have accumulated, consider consulting a GST practitioner for a settlement strategy" }
      ] },
      { type: "h2", text: "GST Late Fees and Penalties \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What is the late fee for GSTR-3B?", a: "\u20B950 per day (\u20B925 CGST + \u20B925 SGST) for returns with tax liability, or \u20B920 per day for nil returns, capped between \u20B9500 and \u20B910,000 depending on turnover." },
        { q: "Does GSTR-3B attract interest as well as a late fee?", a: "Yes. In addition to the late fee, 18% per annum interest applies on unpaid tax from the due date to the payment date, and the same 18% applies to excess ITC you claimed and used." },
        { q: "Can I still file a GST return that is more than 3 years overdue?", a: "No. From July 2025, the GST portal permanently blocks filing of any return more than 3 years past its original due date." },
        { q: "What happens if I keep missing GST return deadlines?", a: "Persistent non-filing escalates from blocked e-way bill generation (after 2 consecutive missed periods) to a show-cause notice, GSTIN suspension, and eventual cancellation." },
        { q: "Is the late fee the same for GSTR-1 and GSTR-3B?", a: "Yes, the per-day rate and turnover-based caps are identical for both returns, but only GSTR-3B carries additional interest on unpaid tax." }
      ] },
      { type: "p", text: 'Related: <a href="/blog/how-to-file-gstr-1">How to File GSTR-1</a> \xB7 <a href="/blog/how-to-file-gstr-3b">How to File GSTR-3B</a> \xB7 <a href="/blog/gst-return-due-dates-2025">GST Return Due Dates 2025</a>' }
    ]
  },
  {
    slug: "gst-on-real-estate-india",
    title: "GST on Real Estate in India 2025: Rates, Rules & What Buyers Must Know",
    description: "Complete guide to GST on real estate \u2014 rates on under-construction vs ready properties, GST on rental income, ITC eligibility for builders, and the post-2019 rate structure explained.",
    category: "Sector-Specific GST",
    readTime: "11 min",
    date: "2025-05-05",
    updated: "2026-12-24",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=75&auto=format&fit=crop", alt: "Modern residential apartment buildings under construction" },
      { type: "lead", text: "Buying a property in India often comes with GST-related confusion: Is GST applicable? How much? Does it apply to ready-to-move flats? What about rental income? Can the builder claim Input Tax Credit?" },
      { type: "tldr", items: [
        "GST applies only to <strong>under-construction property</strong> \u2014 ready-to-move (with Occupancy Certificate) and resale flats attract <strong>no GST</strong>.",
        "Rates are <strong>1%</strong> for affordable housing, <strong>5%</strong> for other residential, and <strong>12%</strong> for commercial \u2014 all without builder ITC.",
        "Affordable housing requires both a carpet area limit (<strong>60/90 sq m</strong>) and a <strong>\u20B945 lakh</strong> value cap to qualify for the 1% rate.",
        "Residential rent to individuals is GST-exempt; commercial rent attracts <strong>18% GST</strong>; residential rent to a registered business triggers <strong>18% GST under reverse charge</strong>.",
        "Housing society maintenance above <strong>\u20B97,500/month per flat</strong> attracts 18% GST on the full amount, not just the excess."
      ] },
      { type: "p", text: "The rules around GST on real estate are more nuanced than in most sectors \u2014 and the April 2019 rate revision created a sharp distinction that still catches many buyers and investors off guard. This guide answers every common question clearly." },
      { type: "h2", text: "What Is the Single Most Important Rule About GST on Property?" },
      { type: "p", text: "Before anything else, understand this dividing line:" },
      { type: "table", headers: ["Property Type", "GST Applicable?"], rows: [
        ["<strong>Under-construction property</strong>", "\u2705 Yes \u2014 GST applies"],
        ["<strong>Ready-to-move / completed property</strong> (with OC)", "\u274C No \u2014 only stamp duty & registration"],
        ["<strong>Resale of any completed flat</strong>", "\u274C No \u2014 no GST"],
        ["<strong>Land purchase</strong>", "\u274C No \u2014 no GST on land itself"]
      ] },
      { type: "p", text: `<strong>The Occupancy Certificate (OC) is the dividing line.</strong> Once a project receives its OC from the local authority, it's considered "completed" and any subsequent sale is exempt from GST. If you buy before OC is granted, GST applies.` },
      { type: "p", text: "This surprises many buyers who sign agreements during construction but take possession after OC \u2014 the key is when the sale agreement is executed and the supply is deemed to have occurred." },
      { type: "h2", text: "GST Rates on Under-Construction Property (Post April 2019)" },
      { type: "p", text: "The GST Council revised real estate rates in April 2019. Current rates:" },
      { type: "table", headers: ["Property Type", "GST Rate", "ITC Available?"], rows: [
        ["Affordable housing", "<strong>1%</strong>", "No"],
        ["Other residential (non-affordable)", "<strong>5%</strong>", "No"],
        ["Commercial properties", "<strong>12%</strong>", "No"]
      ] },
      { type: "highlight", html: "<strong>Important:</strong> All three rates are effective rates. Builders cannot claim Input Tax Credit (ITC) under these slabs \u2014 they absorb the GST cost on their inputs into their project economics." },
      { type: "h2", text: 'What Qualifies as "Affordable Housing" for GST?' },
      { type: "p", text: "The 1% rate applies only if the property meets <strong>both</strong> criteria simultaneously:" },
      { type: "table", headers: ["Location", "Carpet Area Limit", "Value Limit"], rows: [
        ["Metropolitan cities*", "Up to 60 sq metres", "Up to \u20B945 lakh"],
        ["Non-metropolitan cities/towns", "Up to 90 sq metres", "Up to \u20B945 lakh"]
      ] },
      { type: "p", text: "*Metropolitan cities for this purpose: Delhi NCR (Delhi, Noida, Greater Noida, Ghaziabad, Gurgaon, Faridabad), Mumbai (Mumbai, Thane, Navi Mumbai, Kalyan, Dombivli), Chennai, Kolkata, Bengaluru, Hyderabad, Ahmedabad." },
      { type: "p", text: "<strong>If your flat exceeds either limit \u2014 even slightly \u2014 it falls into the 5% non-affordable slab.</strong>" },
      { type: "example", title: "Affordable housing classification examples", lines: [
        "A \u20B942 lakh flat with 65 sq m carpet area in Delhi NCR \u2192 <strong>fails the carpet area test</strong> \u2192 5% GST (not 1%)",
        "A \u20B943 lakh flat with 58 sq m carpet area in Delhi \u2192 meets both limits \u2192 <strong>1% GST</strong>"
      ] },
      { type: "h2", text: "GST Calculation on Under-Construction Property" },
      { type: "p", text: "Because these are effective rates (the government assumes 1/3rd of the value is land, which is not subject to GST), the formula is:" },
      { type: "formula", title: "GST on Property", code: `GST = Applicable Rate \xD7 Total Consideration

Note: Unlike the pre-2019 system, you don't separately deduct land value. The rate itself is the "effective" rate after factoring out the land component.` },
      { type: "example", title: "GST calculation examples", lines: [
        "<strong>Example 1 \u2014 Affordable housing:</strong> Flat value: \u20B942 lakh \u2192 GST: 1% \xD7 \u20B942 lakh = <strong>\u20B942,000</strong>",
        "<strong>Example 2 \u2014 Non-affordable residential:</strong> Flat value: \u20B985 lakh \u2192 GST: 5% \xD7 \u20B985 lakh = <strong>\u20B94,25,000</strong>",
        "<strong>Example 3 \u2014 Commercial office space:</strong> Office value: \u20B91.5 Crore \u2192 GST: 12% \xD7 \u20B91.5 Crore = <strong>\u20B918,00,000</strong>"
      ] },
      { type: "p", text: 'Use our <a href="https://gstcalculator.me">GST Calculator</a> to quickly compute the exact GST on any property transaction.' },
      { type: "image", src: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=75&auto=format&fit=crop", alt: "Real estate agent showing property documents to buyer" },
      { type: "h2", text: "GST on Rental Income" },
      { type: "h3", text: "Residential Property Rented to Individuals" },
      { type: "p", text: '<strong>Completely exempt from GST</strong> \u2014 no GST applies, regardless of the rent amount or whether the landlord is GST-registered, as long as the tenant is not registered. See <a href="/blog/gst-on-rent-who-pays">who pays GST on rent</a> for every other case.' },
      { type: "h3", text: "Commercial Property Rented to Businesses" },
      { type: "p", text: "If the landlord is GST-registered and rents out commercial premises (shops, offices, warehouses):" },
      { type: "ul", items: ["<strong>GST Rate:</strong> 18%", "<strong>Who charges GST:</strong> The landlord, on the rent invoice", "<strong>ITC:</strong> The business tenant can claim ITC on this GST paid as rent"] },
      { type: "h3", text: "Residential Property Rented to a Business (Reverse Charge Mechanism)" },
      { type: "p", text: "This is the scenario that surprises many: if a <strong>GST-registered business</strong> rents a residential property (e.g., a company renting an apartment for an employee's accommodation), <strong>GST applies under Reverse Charge Mechanism (RCM)</strong>:" },
      { type: "ul", items: ["<strong>Rate:</strong> 18%", "<strong>Who pays:</strong> The tenant company pays GST directly to the government", "<strong>ITC:</strong> Generally not available (residential property for employee accommodation is a blocked credit under Section 17(5))"] },
      { type: "highlight", html: "<strong>Practical tip:</strong> If your company is renting a flat for employee accommodation, budget for 18% RCM GST on top of the rent \u2014 and note that you typically cannot claim this back as ITC." },
      { type: "h2", text: "GST on Maintenance Charges (Housing Societies / RWAs)" },
      { type: "p", text: "Residential Welfare Associations (RWAs) and housing societies charging maintenance fees:" },
      { type: "table", headers: ["Monthly Maintenance per Flat", "GST Applicable?", "Rate"], rows: [
        ["Up to \u20B97,500", "No", "0%"],
        ["Above \u20B97,500", "Yes", "18%"]
      ] },
      { type: "p", text: "<strong>Important:</strong> The \u20B97,500 threshold is per flat per month. If a society charges \u20B98,000/month, GST applies on the full \u20B98,000, not just the excess \u20B9500." },
      { type: "p", text: "The society must also be GST-registered (mandatory if aggregate receipts exceed \u20B920 lakh per year and individual charges exceed \u20B97,500/month)." },
      { type: "h2", text: "Can Builders Claim ITC on Construction?" },
      { type: "p", text: "<strong>Post April 2019: Generally NO.</strong>" },
      { type: "p", text: "Under the new rate structure (1%, 5%, 12%), builders opted for lower effective rates but forfeited the right to claim ITC on inputs like: cement, steel, bricks (construction materials), electrical fittings, plumbing materials, construction services subcontracted" },
      { type: "p", text: "<strong>Exception:</strong> Builders can claim ITC for <strong>commercial projects</strong> where the entire building's output is taxable (not sold to end users pre-completion). For example, a commercial complex sold to one buyer entirely as a going concern." },
      { type: "p", text: "<strong>Builders who chose the old rates (12% residential / 8% affordable) before April 2019</strong> retain ITC rights for projects opted into the old scheme \u2014 but this is now rare and applies only to ongoing legacy projects." },
      { type: "h2", text: "GST on Joint Development Agreements (JDA)" },
      { type: "p", text: "In JDA projects, a landowner gives land to a developer in exchange for a share of constructed units:" },
      { type: "p", text: "<strong>For the Developer:</strong> Liable to pay GST on the construction services provided to the landowner (reverse charge in some cases), effective when the landowner transfers development rights" },
      { type: "p", text: "<strong>For the Landowner:</strong> Transfer of development rights to the developer attracts GST (the landowner is considered a supplier of rights), rate: 18% on the value of development rights (complex valuation rules apply)" },
      { type: "p", text: "JDA taxation is highly complex \u2014 always consult a GST specialist." },
      { type: "sourceLink", href: "https://www.cbic.gov.in/", label: "CBIC \u2014 GST rate notifications on real estate" },
      { type: "h2", text: "GST on Real Estate \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Is GST applicable on resale of a flat?", a: "No. Resale of a completed property by any seller (individual or company) does not attract GST. Only stamp duty and registration charges apply." },
        { q: "Is GST applicable on the land itself?", a: "No. Land as such is outside GST's purview. Stamp duty and registration charges apply to land transactions." },
        { q: "What if I booked a flat under-construction and it gets OC before registration?", a: "If the sale agreement (allotment letter/booking agreement) was executed during construction, GST applies on the agreed consideration \u2014 even if OC comes before the sale deed is registered. The trigger is when the supply is deemed to occur." },
        { q: "Can I get a refund of GST paid on a cancelled flat booking?", a: "Yes \u2014 if the builder issues a credit note and refunds the amount, you can claim a refund of the GST paid. The builder must reverse the GST liability in their GSTR-1." },
        { q: "Is GST applicable on home loans?", a: "GST applies to loan processing fees and other charges levied by the bank (18%), but not on the principal or interest component of the home loan itself." }
      ] },
      { type: "h2", text: "Your GST Real Estate Checklist" },
      { type: "p", text: "Before signing any under-construction property agreement:" },
      { type: "checklist", items: [
        { mark: "\u2610", html: "Verify builder's GSTIN on gst.gov.in (ensure they're registered)" },
        { mark: "\u2610", html: "Calculate the correct GST rate \u2014 1% (affordable) or 5% (non-affordable) or 12% (commercial)" },
        { mark: "\u2610", html: 'Check if the property qualifies as "affordable housing" \u2014 verify carpet area AND value both' },
        { mark: "\u2610", html: "Confirm payment schedule \u2014 GST is payable on each instalment, not just final payment" },
        { mark: "\u2610", html: "Get a GST invoice for every payment \u2014 without it, you have no proof of GST paid" },
        { mark: "\u2610", html: "Check OC status before registration \u2014 if OC is issued, confirm whether supply was made pre-OC" }
      ] },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "The key to navigating GST on real estate:" },
      { type: "ul", items: ["<strong>Under-construction = GST applies</strong> (1%, 5%, or 12% depending on type)", "<strong>Ready-to-move with OC = No GST</strong> (stamp duty only)", "<strong>Resale = No GST</strong>, ever", "<strong>Rental income from residential to individuals = No GST</strong>", "<strong>Rental income from commercial property = 18% GST</strong>", "<strong>RWA maintenance above \u20B97,500/month = 18% GST</strong>"] },
      { type: "p", text: 'Always ask your builder for a proper GST invoice and verify their GSTIN. Use our <a href="https://gstcalculator.me">GST Calculator</a> to compute the GST amount on your property transaction before signing.' },
      { type: "p", text: 'Related: <a href="/blog/what-is-gst-india">What Is GST India</a> \xB7 <a href="/blog/input-tax-credit-gst">Input Tax Credit Under GST</a> \xB7 <a href="/blog/reverse-charge-mechanism-gst">Reverse Charge Mechanism GST</a>' }
    ]
  },
  {
    slug: "gst-for-amazon-flipkart-sellers",
    title: "GST for Amazon & Flipkart Sellers India 2025: The Complete Compliance Guide",
    description: "Everything Indian online sellers need to know about GST \u2014 mandatory registration, TCS deduction, returns to file, ITC rules, and how to stay compliant selling on Amazon, Flipkart, and Meesho.",
    category: "Sector-Specific GST",
    readTime: "12 min",
    date: "2025-05-05",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "image", src: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=75&auto=format&fit=crop", alt: "E-commerce seller packaging products for shipment" },
      { type: "lead", text: "One of the most common mistakes new online sellers make in India: assuming that since their monthly sales are below \u20B940 lakh, they don't need to register for GST. <strong>This assumption is wrong \u2014 and expensive.</strong>" },
      { type: "tldr", items: [
        "GST registration is <strong>mandatory from the first rupee of sales</strong> for anyone selling through Amazon, Flipkart, Meesho, or any e-commerce operator \u2014 there is no turnover threshold.",
        "Marketplaces deduct <strong>1% TCS</strong> on the net taxable value of your sales and deposit it with the government \u2014 this credits to your Electronic Cash Ledger and offsets your GST liability.",
        "<strong>Composition scheme dealers cannot sell on e-commerce marketplaces</strong> \u2014 you must register as a regular taxpayer first.",
        "Sellers must file <strong>GSTR-1, GSTR-3B</strong>, and (above \u20B92 crore turnover) <strong>GSTR-9</strong> \u2014 with TCS credit reconciled every cycle.",
        "If Amazon stores your inventory (FBA) in a warehouse in another state, you likely need a <strong>separate GSTIN for that state</strong>.",
        "ITC is available on packaging, shipping, platform fees, and business equipment \u2014 but must match what appears in your GSTR-2B."
      ] },
      { type: "h2", text: "What Is GST for Amazon and Flipkart Sellers?" },
      { type: "p", text: "GST for online sellers refers to the specific set of registration, tax collection, and filing rules that apply to anyone selling goods or services through an e-commerce operator such as Amazon, Flipkart, or Meesho. Unlike regular businesses, e-commerce sellers face a mandatory registration requirement with no turnover exemption, plus a unique TCS (Tax Collected at Source) mechanism that marketplaces apply automatically on every sale." },
      { type: "p", text: "This guide covers everything online sellers need to know: why registration is mandatory, how TCS affects your cash flow, what returns to file, and how to stay compliant without drowning in paperwork." },
      { type: "h2", text: "Why Is GST Registration Mandatory for All Online Sellers?" },
      { type: "p", text: "Section 24 of the CGST Act, 2017 mandates GST registration for persons making <strong>taxable supplies through an e-commerce operator</strong> \u2014 there is no turnover threshold exemption." },
      { type: "p", text: "This applies to sellers on: Amazon India, Flipkart, Meesho, Myntra, Snapdeal, Nykaa, any other marketplace that collects payment on behalf of sellers" },
      { type: "p", text: "<strong>The only exception:</strong> sellers of services that are <strong>exempt from GST</strong> (e.g., certain educational or healthcare services). If you're selling physical goods or taxable services, you must register." },
      { type: "highlight", html: "<strong>What if you're registered under the Composition Scheme?</strong><br>Composition dealers <strong>cannot sell through e-commerce marketplaces</strong>. The law prohibits composition taxpayers from making inter-state supplies or supplies through operators. If you want to sell on Amazon or Flipkart, you must opt out of composition and register as a regular taxpayer." },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal \u2014 gst.gov.in" },
      { type: "h2", text: "What Is TCS and How Does It Work?" },
      { type: "p", text: "<strong>TCS (Tax Collected at Source)</strong> is the mechanism through which e-commerce marketplaces collect GST on your behalf." },
      { type: "p", text: "Under Section 52 of the CGST Act:" },
      { type: "ul", items: ["The marketplace (Amazon, Flipkart, etc.) is required to <strong>collect 1% TCS</strong> (0.5% CGST + 0.5% SGST, or 1% IGST for inter-state) on the <strong>net value of taxable supplies</strong> made through their platform", "They deposit this TCS directly with the government", "They issue you a <strong>TCS certificate</strong> (through Form GSTR-8) every month"] },
      { type: "h3", text: "How TCS Affects Your Cash Flow" },
      { type: "p", text: "Say you sold \u20B91,00,000 worth of goods on Amazon in a month:" },
      { type: "table", headers: ["Item", "Amount"], rows: [
        ["Gross sales on Amazon", "\u20B91,00,000"],
        ["Amazon's platform fee (assume 10%)", "\u2013\u20B910,000"],
        ["GST on platform fee (18%)", "\u2013\u20B91,800"],
        ["TCS deducted by Amazon (1%)", "\u2013\u20B91,000"],
        ["<strong>Net payment received from Amazon</strong>", "<strong>\u20B987,200</strong>"]
      ] },
      { type: "p", text: "Your \u20B91,000 TCS is not lost \u2014 it's credited to your <strong>Electronic Cash Ledger</strong> on the GST portal and can be used to offset your GST liability when you file GSTR-3B." },
      { type: "h3", text: "How to Claim Your TCS Credit" },
      { type: "steps", items: ["Log in to gst.gov.in", "Go to <em>Services \u2192 Ledgers \u2192 Electronic Cash Ledger</em>", "The TCS deposited by Amazon/Flipkart appears here automatically (after the marketplace files their GSTR-8)", "When filing your GSTR-3B, this balance offsets your outward tax liability"] },
      { type: "p", text: "<strong>Amazon and Flipkart file GSTR-8 by the 10th of the following month.</strong> Your TCS appears in your cash ledger after they file. Don't expect it before the 10th." },
      { type: "h2", text: "Which GST Returns Must Online Sellers File?" },
      { type: "image", src: "https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=1200&q=75&auto=format&fit=crop", alt: "Online seller managing accounts on laptop" },
      { type: "p", text: "As a regular GST-registered online seller, you must file:" },
      { type: "h3", text: "GSTR-1 \u2014 Report All Sales" },
      { type: "p", text: "File monthly (if turnover > \u20B95 Cr) or quarterly under QRMP (if \u2264 \u20B95 Cr)." },
      { type: "p", text: "For online sellers, GSTR-1 includes: B2B invoices (if you sell to registered businesses), B2C sales summary (marketplace sales to end consumers), credit notes for returns and cancellations" },
      { type: "p", text: "<strong>Amazon and Flipkart provide monthly sales reports</strong> \u2014 download these and reconcile them with your own invoice records before filing GSTR-1." },
      { type: "h3", text: "GSTR-3B \u2014 Summary Return & Tax Payment" },
      { type: "p", text: "Filed monthly or quarterly. This is where you: declare total sales (now auto-populated from GSTR-1 from July 2025), claim ITC on business purchases, offset TCS credit from cash ledger, pay net GST liability" },
      { type: "p", text: 'Miss the date and a daily late fee starts, even in a month with no sales. You can <a href="/gst-late-fee-calculator/">check what a late GSTR-3B costs</a> before you file.' },
      { type: "h3", text: "GSTR-9 \u2014 Annual Return (If Turnover > \u20B92 Crore)" },
      { type: "p", text: "Filed once a year by 31 December. Reconciles your entire year's GSTR-1 and GSTR-3B data." },
      { type: "h2", text: "How Does Multi-State Selling Affect IGST?" },
      { type: "p", text: "When you sell to a buyer in another state (which is almost always the case on a national marketplace), the supply is <strong>inter-state</strong>, and <strong>IGST applies</strong> instead of CGST + SGST." },
      { type: "p", text: "For most marketplace sellers shipping from a single warehouse:" },
      { type: "ul", items: ["<strong>Intra-state sales</strong> (buyer in same state as your GSTIN) \u2192 CGST + SGST", "<strong>Inter-state sales</strong> (buyer in any other state) \u2192 IGST"] },
      { type: "h3", text: "Do You Need a Separate GSTIN for Each State?" },
      { type: "p", text: "<strong>Generally no</strong> \u2014 if you're selling from a single location and the goods are shipped from your registered state to customers in other states, one GSTIN suffices." },
      { type: "p", text: "<strong>When you DO need multi-state registration:</strong>" },
      { type: "ul", items: ["You have a warehouse or fulfilment centre in another state (e.g., enrolled in Amazon FBA with stock in a Delhi and Mumbai warehouse)", "You have an office, agent, or branch in another state"] },
      { type: "p", text: "Amazon's Fulfilment by Amazon (FBA) is a common trigger \u2014 if Amazon stores your inventory in their warehouse in a different state, you're making an intra-state supply from that state and need a GSTIN there too." },
      { type: "highlight", html: "<strong>FBA Sellers \u2014 Check Your Fulfilment Centre Locations.</strong> Log into Seller Central \u2192 Inventory \u2192 FBA Inventory \u2192 check which Amazon fulfilment centres hold your stock. If any are in a different state, you likely need additional GST registration." },
      { type: "h2", text: "What ITC Can Online Sellers Claim?" },
      { type: "p", text: "You can claim Input Tax Credit on:" },
      { type: "table", headers: ["Purchase", "ITC Available?"], rows: [
        ["Packaging materials (boxes, bubble wrap, tape)", "\u2705 Yes"],
        ["Shipping/courier services (if GST-registered vendor)", "\u2705 Yes"],
        ["Photographs for product listings", "\u2705 Yes"],
        ["Laptop/computer for business use", "\u2705 Yes"],
        ["Storage/shelving for inventory", "\u2705 Yes"],
        ["Amazon/Flipkart platform fees (GST charged)", "\u2705 Yes"],
        ["Inventory/stock purchases (for resellers)", "\u2705 Yes \u2014 on goods purchased for sale"],
        ["Rent for warehouse (commercial)", "\u2705 Yes"],
        ["Mobile phone (partial if used for business)", "\u26A0\uFE0F Partial \u2014 personal use portion blocked"],
        ["Vehicle (4-wheeler)", "\u274C Generally blocked"],
        ["Restaurant/food bills", "\u274C Blocked"]
      ] },
      { type: "p", text: "<strong>Key point for resellers:</strong> You can claim ITC on goods you purchase for resale, but you must match your claims to GSTR-2B. Only claim ITC that appears in your GSTR-2B \u2014 claiming ITC on purchases not reflected there is a compliance risk." },
      { type: "h2", text: "How Do You Handle GST on Returned Orders?" },
      { type: "p", text: "Product returns are a reality of e-commerce. Here's how to handle them for GST:" },
      { type: "h3", text: "When a Customer Returns a Product" },
      { type: "steps", items: ["Issue a <strong>Credit Note</strong> to the customer (or the marketplace issues one on your behalf)", "The credit note reduces your outward supply in the next GSTR-1 period", "Report it in Table 9 (amendment to B2C) or Table 10 (credit notes to B2B buyers) of GSTR-1"] },
      { type: "h3", text: "Marketplace Handles Returns on Your Behalf" },
      { type: "p", text: "Amazon and Flipkart typically issue the refund to the customer themselves and adjust it against your seller account. You'll see the return reflected in your monthly settlement report. Include these as credit notes in your GSTR-1." },
      { type: "h2", text: "How Does GST Apply to Marketplace Platform Fees?" },
      { type: "p", text: "The GST you pay on Amazon/Flipkart commissions and fees is <strong>eligible for ITC</strong> \u2014 and it's significant, especially for high-volume sellers." },
      { type: "p", text: "Amazon India charges 18% GST on: referral fees (commissions), FBA fulfillment fees, monthly subscription fees, advertising charges" },
      { type: "p", text: "These GST amounts appear in Amazon's monthly tax invoice to you. Download it from Seller Central \u2192 Reports \u2192 Tax Document Library and ensure each invoice is in your GSTR-2B before claiming ITC." },
      { type: "h2", text: "Practical GST Compliance Calendar for Online Sellers" },
      { type: "table", headers: ["Date", "Action"], rows: [
        ["1st\u20137th of month", "Download marketplace settlement reports; reconcile sales, returns, TCS"],
        ["10th of month", "Marketplace files GSTR-8; your TCS appears in cash ledger"],
        ["11th of month", "<strong>File GSTR-1</strong> (if monthly filer)"],
        ["13th of month", "<strong>Upload invoices via IFF</strong> (if QRMP filer)"],
        ["20th of month", "<strong>File GSTR-3B</strong> and pay net GST liability"],
        ["Month end", "Verify GSTR-2B reflects supplier filings; check ITC eligibility"],
        ["31 Dec", "<strong>File GSTR-9</strong> (if annual turnover > \u20B92 Crore)"]
      ] },
      { type: "h2", text: "Common GST Mistakes Online Sellers Make" },
      { type: "image", src: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&q=75&auto=format&fit=crop", alt: "Business person reviewing tax compliance documents" },
      { type: "h3", text: "Mistake 1 \u2014 Not Registering Because Turnover Is Below \u20B940 Lakh" },
      { type: "p", text: "The \u20B940 lakh threshold does not apply to e-commerce sellers. Registration is mandatory from the first sale." },
      { type: "h3", text: "Mistake 2 \u2014 Not Claiming TCS Credit" },
      { type: "p", text: "Many new sellers don't know their TCS credit is sitting in their cash ledger. This is money already paid to the government on your behalf \u2014 claim it in every GSTR-3B." },
      { type: "h3", text: "Mistake 3 \u2014 Treating All Sales as Intra-State" },
      { type: "p", text: "If you're shipping to a buyer in another state, it's an inter-state supply and IGST applies. Filing CGST + SGST for inter-state supplies is wrong and creates audit issues." },
      { type: "h3", text: "Mistake 4 \u2014 Not Reconciling Marketplace Reports" },
      { type: "p", text: "Your GSTR-1 must match what the marketplace has reported in GSTR-8. Discrepancies between your returns and the marketplace's TCS filings trigger automated notices." },
      { type: "h3", text: "Mistake 5 \u2014 Ignoring FBA Multi-State Registration" },
      { type: "p", text: "If Amazon stores your goods in their warehouse in another state, you need a GSTIN in that state. Ignoring this means you're making unregistered inter-state supplies \u2014 a serious compliance violation." },
      { type: "h3", text: "Mistake 6 \u2014 Missing Annual GSTR-9" },
      { type: "p", text: "Sellers who cross \u20B92 Crore turnover (which is easy on major marketplaces) must file GSTR-9 by 31 December. Late fee is \u20B9200/day." },
      { type: "h2", text: "GST on Different Marketplaces \u2014 Key Differences" },
      { type: "table", headers: ["Platform", "TCS Rate", "GSTR-8 Filed By", "TCS Certificate"], rows: [
        ["Amazon India", "1% (0.5% CGST + 0.5% SGST / 1% IGST)", "10th of next month", "GSTR-8 copy in Seller Central"],
        ["Flipkart", "1%", "10th of next month", "Via Seller Hub"],
        ["Meesho", "1%", "10th of next month", "Via Supplier Portal"],
        ["Myntra", "1%", "10th of next month", "Via Partner Portal"]
      ] },
      { type: "p", text: "The TCS rate and mechanism is <strong>identical across all marketplaces</strong> \u2014 it's set by law, not by the platform." },
      { type: "h2", text: "Conclusion" },
      { type: "p", text: "Selling on Amazon and Flipkart is one of the fastest ways to scale a business in India \u2014 but it comes with non-negotiable GST compliance obligations that many sellers underestimate at the start." },
      { type: "p", text: "<strong>Your e-commerce GST checklist:</strong>" },
      { type: "checklist", items: [
        { mark: "\u2610", html: "Register for GST before your first listing goes live" },
        { mark: "\u2610", html: "Opt out of Composition Scheme if you were previously on it" },
        { mark: "\u2610", html: "Check FBA warehouse states \u2014 register in each state where Amazon stores your stock" },
        { mark: "\u2610", html: "Download marketplace settlement reports monthly and reconcile with your returns" },
        { mark: "\u2610", html: "Claim TCS credit every month in GSTR-3B" },
        { mark: "\u2610", html: "Claim ITC on packaging, shipping, and platform fees" },
        { mark: "\u2610", html: "File GSTR-9 if your annual turnover crosses \u20B92 Crore" }
      ] },
      { type: "p", text: 'Use our <a href="https://gstcalculator.me">GST Calculator</a> to calculate the correct CGST/SGST/IGST split for any sale \u2014 particularly useful when reconciling intra-state vs inter-state orders from your marketplace reports.' },
      { type: "p", text: 'Related: <a href="/blog/gst-on-ecommerce-india">GST on E-commerce India</a> \xB7 <a href="/blog/gst-for-freelancers-india">GST for Freelancers India</a> \xB7 <a href="/blog/input-tax-credit-gst">Input Tax Credit Under GST</a>' },
      { type: "h2", text: "GST for Amazon and Flipkart Sellers \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Do I need to register for GST if my online sales are below \u20B940 lakh?", a: "Yes. The \u20B940 lakh threshold does not apply to e-commerce sellers \u2014 registration is mandatory from the first sale on Amazon, Flipkart, or any other marketplace, regardless of turnover." },
        { q: "Can I sell on Amazon or Flipkart under the Composition Scheme?", a: "No. Composition taxpayers cannot make inter-state supplies or sell through e-commerce operators. You must opt out of the Composition Scheme and register as a regular taxpayer to sell on marketplaces." },
        { q: "What happens to the TCS that Amazon or Flipkart deducts from my payout?", a: "It is deposited with the government and credited to your Electronic Cash Ledger on the GST portal after the marketplace files its GSTR-8 (by the 10th of the following month). You can use this credit to offset your GST liability when filing GSTR-3B." },
        { q: "Do I need a separate GSTIN for each state I sell to?", a: "Generally no, if you ship from a single registered location. However, if Amazon stores your inventory under FBA in a warehouse in another state, you need a separate GSTIN for that state." },
        { q: "When must online sellers file the annual GSTR-9 return?", a: "GSTR-9 is mandatory if your annual turnover crosses \u20B92 crore, and must be filed by 31 December of the following financial year." }
      ] }
    ]
  },
  {
    slug: "cleartax-subscription-cancelled-gst",
    title: "ClearTax Plan Expired? How to Keep Filing GST for Free Right Now",
    description: "ClearTax subscription cancelled or expired? Here are 4 ways to keep filing GST returns for free right now \u2014 including the direct GSTN portal option.",
    category: "GST Returns Filing",
    readTime: "8 min",
    date: "2025-05-13",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Your ClearTax subscription just expired \u2014 or got cancelled \u2014 and a GSTR deadline is two weeks away. This is not the moment to evaluate GST software at leisure. Here are four proven ways to keep filing without paying ClearTax a rupee, starting today." },
      { type: "tldr", items: [
        "You can file GSTR-1 and GSTR-3B <strong>100% free, forever</strong> directly on the government GST portal (gst.gov.in) \u2014 no third-party subscription needed.",
        "<strong>Munim</strong> offers a free-trial alternative with Tally integration and GSTR-2B reconciliation for businesses migrating off ClearTax.",
        "<strong>Zoho Books' free plan</strong> works for businesses under \u20B925 lakh revenue, though it doesn't file returns directly.",
        "Engaging a local <strong>CA for assisted filing</strong> often costs \u20B9500\u2013\u20B91,500/month \u2014 cheaper than ClearTax's professional plans.",
        "From <strong>July 2025</strong>, the GSTN enforces a hard 3-year time bar \u2014 returns due before August 2022 can no longer be filed on any platform.",
        "Always export your filed GSTR-1/3B data, 2A/2B reconciliation, and invoice register from ClearTax before fully closing your account."
      ] },
      { type: "h2", text: "What Should You Do If Your ClearTax Subscription Is Cancelled?" },
      { type: "p", text: "If your ClearTax subscription has been cancelled or expired, the immediate priority is to keep filing your GST returns on time \u2014 missing a deadline triggers late fees and interest regardless of which software you use. The good news is that GST filing does not require ClearTax or any paid software at all; the government's own portal handles every return type for free." },
      { type: "warn", html: "<strong>\u23F0 Don't miss your filing deadline:</strong> Late GSTR-3B filing attracts \u20B950/day in late fees (\u20B920/day for nil returns), plus 18% p.a. interest on outstanding tax. From July 2025, returns older than 3 years cannot be filed at all. Act now \u2014 your options below are all free." },
      { type: "p", text: "<strong>ClearTax subscription cancelled</strong> situations create real compliance risk for Indian businesses. ClearTax has progressively moved away from offering free GST filing for small businesses, positioning itself as an enterprise and CA-firm platform. Consequently, thousands of SMEs, sole proprietors, and freelancers who relied on ClearTax's low-cost plans are now mid-cycle with a lapsed subscription and nowhere obvious to turn." },
      { type: "p", text: "The good news: you have solid free options. Some are free forever. Others work better for specific business sizes. Here's each one, ranked by ease of switching." },
      { type: "h2", text: "What Are Your 4 Free Options After a ClearTax Subscription Cancellation?" },
      { type: "h3", text: "Option 1: File Directly on the Government GST Portal \u2014 100% Free, Always" },
      { type: "p", text: `The <a href="https://www.gst.gov.in">GST portal (gst.gov.in)</a> is the government's own platform for filing all returns \u2014 GSTR-1, GSTR-3B, GSTR-9, and more. It's completely free, always will be, and requires no third-party subscription. Log in with your GSTIN credentials, navigate to "Returns Dashboard," select the period, and file. For businesses with straightforward invoice structures, this is the simplest immediate solution.` },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal \u2014 gst.gov.in" },
      { type: "h3", text: "Option 2: Switch to Munim GST Filing Software \u2014 Free Trial, Tally Integration" },
      { type: "p", text: "Munim has emerged as the most feature-complete free alternative specifically targeting businesses migrating away from ClearTax. It supports GSTR-1, GSTR-3B, GSTR-9, and GSTR-9C from a single platform. Notably, it offers a Tally Connector for direct data import, IMS (Invoice Management System) support, and GSTR-2B reconciliation. The interface is designed for CAs and accountants handling multiple GSTINs. Free trial available with all features enabled." },
      { type: "h3", text: "Option 3: Zoho Books Free Plan \u2014 For Businesses Under \u20B925 Lakh Revenue" },
      { type: "p", text: "If your annual revenue is under \u20B925 lakh, Zoho Books' free plan offers GST-compliant invoicing and basic return data compilation at no cost, indefinitely. It doesn't file GSTR-1/3B directly on the free tier \u2014 you'll still need to file on the GST portal \u2014 but it organises your invoice data cleanly and exports what you need. For businesses below the revenue threshold, this is a sustainable long-term move." },
      { type: "h3", text: "Option 4: Use a CA for Assisted Filing \u2014 Often Cheaper Than ClearTax Pro Plans" },
      { type: "p", text: "For small businesses filing one GSTIN monthly or quarterly, engaging a local CA for assisted GST filing often costs \u20B9500\u2013\u20B91,500 per month \u2014 frequently less than ClearTax's professional plans. Additionally, a CA handles reconciliation errors and notices. VakilSearch (now Zolvit) and platforms like IndiaFilings offer assisted GST filing packages. This is not DIY, but it's often the most cost-effective option post-ClearTax for low-volume filers." },
      { type: "h2", text: "What Happens If You Miss a GSTR Deadline After ClearTax Expires?" },
      { type: "p", text: "This is the question that creates the most anxiety \u2014 and rightly so. GST late filing penalties are not trivial. Furthermore, from July 2025, the GSTN introduced a hard 3-year time bar on filing returns. Missing too many periods doesn't just mean a fine. It can mean permanently losing the ability to file those returns at all." },
      { type: "table", headers: ["Return Type", "Due Date", "Late Fee", "Interest"], rows: [
        ["GSTR-1 (monthly)", "11th of next month", "\u20B9200/day (\u20B9100 CGST + \u20B9100 SGST)", "No interest (declaratory)"],
        ["GSTR-1 (quarterly QRMP)", "13th of month after quarter", "\u20B9200/day", "No interest"],
        ["GSTR-3B (monthly)", "20th of next month", "\u20B950/day (nil: \u20B920/day)", "18% p.a. on tax due"],
        ["GSTR-3B (quarterly QRMP)", "22nd or 24th of month after quarter", "\u20B950/day (nil: \u20B920/day)", "18% p.a. on tax due"],
        ["GSTR-9 (annual)", "31st December of next FY", "\u20B9200/day (max 0.5% of turnover)", "N/A"]
      ] },
      { type: "warn", html: "<strong>\u26A0\uFE0F July 2025 rule change:</strong> The GSTN now enforces a hard 3-year time limit on filing GST returns. Returns due before August 2022 cannot be filed after July 2025. If you have outstanding returns in this window, file them immediately \u2014 on any platform, including the free government portal." },
      { type: "h2", text: "How Do You Migrate Your Data Off ClearTax Before Switching?" },
      { type: "p", text: "Before you close your ClearTax account or let it fully lapse, export everything. Your historical GSTR-1 and GSTR-3B data, ITC reconciliation reports, and invoice registers are critical for audits and annual return filing. ClearTax allows data export while your account is active \u2014 even on an expired subscription in most cases." },
      { type: "h3", text: "Data Export Checklist: What to Download From ClearTax" },
      { type: "steps", items: [
        "Download all filed GSTR-1 JSON files \u2014 Go to Returns \u2192 GSTR-1 \u2192 Download filed JSON for each period. You'll need these if you switch to another platform or face a notice.",
        "Export GSTR-3B summary reports \u2014 Download PDF acknowledgements and summary reports for all GSTR-3B filings. Keep at least 3 years of records.",
        "Save GSTR-2A / GSTR-2B reconciliation data \u2014 Your ITC reconciliation history is important for annual returns. Export multi-month 2A/2B reports if available on your plan.",
        "Download invoice master data as CSV/Excel \u2014 Export your B2B and B2C invoice register. Most filing platforms accept Excel import \u2014 this speeds up onboarding to a new tool.",
        "Note your GSTIN, ARN numbers, and filing history \u2014 Screenshot or document your Acknowledgement Reference Numbers (ARN) for each filed return. These prove timely filing if questioned later."
      ] },
      { type: "h2", text: "ClearTax vs the Government Portal: Which Is Actually Better for Small Businesses?" },
      { type: "p", text: "This question comes up constantly after a <strong>ClearTax subscription cancellation</strong>. Many small business owners discover for the first time that the government's own GST portal is capable enough for their needs \u2014 and they've been paying for ClearTax when they didn't need to." },
      { type: "p", text: "ClearTax's value \u2014 AI reconciliation, bulk invoice processing, Tally integration, ITC optimisation \u2014 matters enormously for CA firms managing 50+ clients and enterprises processing thousands of invoices monthly. For a small business with 20\u201350 invoices per month and a single GSTIN, however, the direct portal handles everything adequately." },
      { type: "statGrid", items: [
        { n: "\u20B90", l: "Cost to file GSTR-1 and GSTR-3B directly on the government GST portal" },
        { n: "37", l: "Returns a regular GST-registered business files per year (36 monthly + 1 annual)" },
        { n: "3 yrs", l: "Maximum window to file overdue returns \u2014 after which they're permanently blocked" }
      ] },
      { type: "p", text: `The direct portal's main limitations are manual data entry (no bulk import from Tally or Excel) and a less intuitive reconciliation interface. For those who need Tally integration or multi-GSTIN management, <a href="https://themunim.com">Munim's ClearTax alternative</a> is the most comprehensive free option available.` },
      { type: "highlight", html: `<strong>The bottom line for small businesses:</strong> If you file one GSTIN, have under 50 invoices per month, and don't need Tally sync or AI reconciliation \u2014 the government portal plus a free calculation tool handles your full GST workflow at \u20B90/month. Use <a href="https://gstcalculator.me">GSTCalculator.me</a> for instant CGST/SGST/IGST calculations while you prepare your invoice data, then file directly on the portal.` },
      { type: "h2", text: "What About ClearTax's GST Lite Plan \u2014 Is It Still Available?" },
      { type: "p", text: 'ClearTax does offer a "GST Returns Lite" plan specifically for small businesses and e-commerce sellers. The plan allows unlimited B2C invoices and up to 10 B2B invoices, with GSTR-1 and GSTR-3B generation included. Notably, this plan is not applicable if your turnover exceeds \u20B92 crore.' },
      { type: "p", text: "However, ClearTax has progressively reduced the features available on lower-tier plans and focused development on its enterprise segment. If your plan was cancelled or your renewal was rejected, it's worth checking whether a Lite plan resubscription is available \u2014 but also worth evaluating whether you need ClearTax's features at all, given the free alternatives above." },
      { type: "p", text: 'For accountants managing multiple clients post-ClearTax, our guide to the <a href="/blog/gst-calculator-for-accountants-india">best GST calculators for CAs and accountants in India</a> covers the workflow tools that complement any filing platform. Also see our <a href="/blog/cleartax-vs-zoho-vs-vakilsearch-gst">ClearTax vs Zoho vs VakilSearch comparison</a> for a full platform decision guide.' },
      { type: "h2", text: "ClearTax Subscription Cancelled \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Is filing GST directly on the government portal really free?", a: "Yes. The GST portal at gst.gov.in is the government's own filing platform for GSTR-1, GSTR-3B, GSTR-9 and more, and it is completely free \u2014 there is no subscription or hidden cost." },
        { q: "What happens if I can't file before the 3-year time bar?", a: "From July 2025, the GSTN enforces a hard 3-year limit on filing returns. Returns due before August 2022 can no longer be filed on any platform, including the free government portal, so outstanding returns in that window must be filed immediately." },
        { q: "Can I still export my data from ClearTax after my subscription expires?", a: "In most cases, yes \u2014 ClearTax allows data export (filed GSTR-1 JSON, GSTR-3B summaries, 2A/2B reconciliation, invoice registers) while your account is active, even on an expired subscription. Export everything before fully closing the account." },
        { q: "Is the ClearTax GST Returns Lite plan still an option?", a: "ClearTax does offer a GST Returns Lite plan for small businesses with unlimited B2C invoices and up to 10 B2B invoices, but it's not applicable if turnover exceeds \u20B92 crore, and ClearTax has reduced features on lower-tier plans over time." },
        { q: "Which free alternative is best if I need Tally integration?", a: "Munim is the most comprehensive free option for Tally sync, offering a Tally Connector, IMS support, and GSTR-2B reconciliation in a free trial aimed at businesses migrating from ClearTax." }
      ] },
      { type: "cta", title: "Handle Calculations While You Sort Out Filing", text: "Whatever GST filing tool you land on, you'll need instant calculations for quotes, invoices, and margins along the way. GSTCalculator.me does this in seconds \u2014 free, with no account ever required." }
    ]
  },
  {
    slug: "cleartax-vs-zoho-vs-vakilsearch-gst",
    title: "ClearTax vs Zoho vs VakilSearch: Real GST Filing Costs (2026) + Free Alternative",
    description: "Real prices exposed: ClearTax (\u20B9899/mo), Zoho Books, VakilSearch (\u20B940,000/yr) \u2014 which is worth it? Plus the free no-login GST calculator none of them offer.",
    category: "Tools & Guides",
    readTime: "10 min",
    date: "2025-05-13",
    updated: "2026-07-11",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "Three of India's most recognised names in GST \u2014 ClearTax, Zoho Books, and VakilSearch \u2014 and yet most accountants and small business owners use only one of them correctly. Choosing the wrong tool for the wrong job costs you time, money, and sometimes a missed filing deadline." },
      { type: "tldr", items: [
        "<strong>ClearTax</strong> is built for filing at scale \u2014 bulk GSTR processing and AI reconciliation \u2014 and suits CA firms managing 10+ clients.",
        "<strong>Zoho Books</strong> is full accounting software with GST bundled in, starting at \u20B9899/month, best if you're already in the Zoho ecosystem.",
        "<strong>VakilSearch (now Zolvit)</strong> is an assisted legal-services platform, not DIY software \u2014 its GST filing service starts at \u20B9899/month with expert help included.",
        "All three get the underlying GST maths right, but <strong>none offers a fast, no-login calculator</strong> for daily arithmetic like quoting or invoice checks.",
        "Starting prices range from <strong>\u20B9899/month (Zoho, VakilSearch) to \u20B940,000/year (ClearTax professional)</strong> \u2014 pick based on workflow, not brand recognition."
      ] },
      { type: "p", text: `The <strong>ClearTax vs Zoho vs VakilSearch GST</strong> debate isn't really about which product is "better." It's about what you're actually trying to do. Each platform solves a different problem. One is built for filing at scale. Another is full accounting software. The third focuses on legal services with GST bundled in. This article cuts through the marketing and tells you exactly which one fits your situation \u2014 and when none of them is the right answer.` },
      { type: "h2", text: "What Is Each Platform Actually Designed For?" },
      { type: "p", text: "Before comparing features, it helps to understand the fundamental purpose of each tool. They are not competing for the same user. In fact, picking the wrong one often means you're paying for features you'll never use." },
      { type: "h3", text: "ClearTax: The Filing Powerhouse" },
      { type: "p", text: `<a href="https://cleartax.in/s/gst-calculator">ClearTax</a> started as an ITR filing platform and grew into one of India's most comprehensive GST compliance tools. It serves over 20,000 CAs and handles large-volume GSTR-1, GSTR-3B, and GSTR-9 filing workflows. Consequently, it's the go-to choice for CA firms managing multiple clients under a single dashboard.` },
      { type: "p", text: "The free GST calculator on ClearTax works well for basic calculations. However, serious use \u2014 bulk filing, ITC reconciliation, AI error-detection \u2014 requires a paid subscription. For individual business owners doing their own GST, it can feel like overkill." },
      { type: "h3", text: "Zoho Books: The Full Accounting Suite" },
      { type: "p", text: "Zoho Books is accounting software first, GST tool second. It handles everything from invoicing and expense tracking to GSTR filing and e-way bill generation. Furthermore, it connects natively to other Zoho products \u2014 CRM, Inventory, Payroll \u2014 making it powerful for businesses already in the Zoho ecosystem." },
      { type: "p", text: "The trade-off is complexity and cost. Zoho Books starts at \u20B9899/month for small businesses. Additionally, features like e-invoicing and e-way bills are only available on higher plans. For someone who just needs GST calculations, it's far more than necessary." },
      { type: "h3", text: "VakilSearch (now Zolvit): The Legal Services Platform" },
      { type: "p", text: "VakilSearch \u2014 recently rebranded as Zolvit \u2014 is primarily a legal services marketplace. GST registration, GST filing, and compliance services are available but delivered by professionals, not DIY software. Specifically, their GST filing service starts at \u20B9899/month with expert assistance included." },
      { type: "p", text: "This makes VakilSearch ideal for founders who want to outsource GST compliance entirely. Nevertheless, if you want to understand and control your own calculations, it's not the right fit." },
      { type: "h2", text: "ClearTax vs Zoho vs VakilSearch: Full Feature Comparison" },
      { type: "table", headers: ["Feature", "ClearTax", "Zoho Books", "VakilSearch"], rows: [
        ["Free GST calculator", "\u2713 Yes", "\u2713 Yes", "Basic only"],
        ["Login required for calculator", "No (basic) / Yes (advanced)", "Yes \u2014 account needed", "Yes \u2014 service form"],
        ["GSTR-1 / GSTR-3B filing", "\u2713 Yes (paid)", "\u2713 Yes (paid)", "\u2713 Yes (assisted)"],
        ["ITC reconciliation", "\u2713 AI-powered", "\u2713 Built-in", "Via CA"],
        ["E-invoicing support", "\u2713 Yes", "Higher plans only", "Assisted"],
        ["Multi-GSTIN management", "\u2713 Yes", "\u2713 Yes", "Per GSTIN fee"],
        ["Accounting & invoicing", "Limited", "\u2713 Full suite", "Not included"],
        ["Starting price", "\u20B940,000/yr (professional)", "\u20B9899/month", "\u20B9899/month (filing)"],
        ["DIY vs assisted", "DIY", "DIY", "Assisted only"],
        ["Standalone GST calculator", "Basic (free page)", "Basic (free page)", "No"]
      ] },
      { type: "h2", text: "Which GST Tool Should You Actually Use? A Decision by User Type" },
      { type: "p", text: `The honest answer is that none of these three platforms is the best choice for quick, standalone GST calculation. They're built for compliance workflows, not instant arithmetic. For that specific need, a dedicated tool like <a href="https://gstcalculator.me">GSTCalculator.me</a> gives you CGST, SGST, and IGST results in under two seconds \u2014 no account, no upsell.` },
      { type: "p", text: "However, if you need deeper compliance features, here's how to decide:" },
      { type: "h3", text: "Choose ClearTax if\u2026" },
      { type: "ul", items: [
        "You're a CA managing 10+ clients",
        "You need bulk GSTR filing",
        "AI error detection matters",
        "You file GSTR-9 annually"
      ] },
      { type: "h3", text: "Choose Zoho Books if\u2026" },
      { type: "ul", items: [
        "You need full accounting + GST",
        "You're already in Zoho ecosystem",
        "You want invoicing + GST together",
        "Cloud-first workflow suits you"
      ] },
      { type: "h3", text: "Choose VakilSearch if\u2026" },
      { type: "ul", items: [
        "You want to outsource GST entirely",
        "You're registering a new business",
        "You'd rather pay a CA than DIY",
        "Compliance is not your focus"
      ] },
      { type: "highlight", html: `<strong>The gap all three miss:</strong> None of ClearTax, Zoho, or VakilSearch offers a fast, no-login GST calculator built purely for daily arithmetic \u2014 quoting clients, checking invoices, calculating margins. That's exactly what <a href="https://gstcalculator.me">GSTCalculator.me</a> does, and why thousands of Indian businesses and freelancers use it daily alongside their primary filing tool.` },
      { type: "h2", text: "ClearTax vs Zoho GST: Which Has Better Accuracy and Error Detection?" },
      { type: "p", text: "For pure calculation accuracy, all three platforms get the maths right. CGST, SGST, and IGST splits follow the same GST Act rules regardless of which tool you use. The difference lies in how each handles edge cases and error-prone data entry." },
      { type: "h3", text: "ClearTax's AI Error Detection Advantage" },
      { type: "p", text: "ClearTax's strongest differentiator for serious filers is its AI-powered reconciliation engine. It flags mismatches between GSTR-2A (supplier data) and your own purchase register before you file. Additionally, it supports bulk invoice processing \u2014 reportedly handling thousands of invoices per minute for large enterprises. For a CA managing a portfolio of business clients, this matters enormously." },
      { type: "p", text: "The caveat: these features sit behind the paid professional plan, which is priced for firms rather than individual businesses. A solo accountant or small business owner won't recoup that cost unless they're filing for multiple GSTINs." },
      { type: "h3", text: "Zoho Books' Real-Time Tax Calculation" },
      { type: "p", text: "Zoho's approach is to make errors impossible at the invoice stage rather than catching them at filing. When you raise an invoice in Zoho Books, it automatically selects CGST+SGST or IGST based on the buyer's state, applies the correct rate for that HSN/SAC code, and populates the return data as you go. As a result, filing becomes a confirmation step rather than a data entry task." },
      { type: "p", text: "For freelancers and small businesses who raise fewer than 40 invoices per month, Zoho's free plan covers these basics. However, the moment you need e-invoicing (mandatory above \u20B95 crore turnover), you'll need to upgrade." },
      { type: "h2", text: "What About the Free GST Calculators on ClearTax and Zoho?" },
      { type: "p", text: "Both ClearTax and Zoho host simple free GST calculators as lead-generation pages. These tools perform basic inclusive/exclusive tax calculations across standard GST slabs. They're accurate. However, both are designed to funnel users toward paid products." },
      { type: "p", text: "Specifically, ClearTax's calculator page is surrounded by calls-to-action for their GST filing software. Zoho's page promotes Zoho Books. Neither tool saves your calculations, offers GSTIN validation, or works offline. Furthermore, both pages carry marketing weight \u2014 ads, pop-ups, and subscription prompts \u2014 that slow the experience down." },
      { type: "warn", html: "<strong>\u26A0\uFE0F Key distinction:</strong> ClearTax and Zoho offer free calculators as marketing tools. VakilSearch doesn't offer a standalone calculator at all \u2014 their GST services require you to initiate a service engagement. If you just need numbers, look elsewhere." },
      { type: "p", text: `For daily calculation without friction, Indian accountants, ecom sellers, and freelancers increasingly rely on dedicated tools. Our own comparison of the <a href="/blog/free-gst-calculator-no-login-india">5 best free GST calculators with no login</a> covers this category in detail. Additionally, if you're a CA looking at workflow-specific tools, our <a href="/blog/gst-calculator-for-accountants-india">GST calculator guide for accountants</a> is worth reading.` },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal \u2014 gst.gov.in" },
      { type: "h2", text: "Just Need to Calculate GST \u2014 Without the Complexity?" },
      { type: "p", text: "GSTCalculator.me does one thing perfectly: instant, accurate GST for any slab, for any transaction type, with no account required. Indian businesses use it alongside ClearTax and Zoho for their daily calculations." },
      { type: "h2", text: "ClearTax vs Zoho vs VakilSearch \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Which platform is best for a CA managing multiple clients?", a: "ClearTax, because it's built for bulk GSTR-1/3B/9 filing across multiple GSTINs with AI-powered reconciliation \u2014 features that justify its professional-plan pricing for firms handling 10+ clients." },
        { q: "Is Zoho Books worth it if I just need to calculate GST?", a: "No. Zoho Books is full accounting software starting at \u20B9899/month \u2014 far more than necessary if you only need quick CGST/SGST/IGST calculations. A dedicated free calculator handles that in seconds." },
        { q: "Can I file my own GST returns on VakilSearch (Zolvit)?", a: "No. VakilSearch is an assisted, expert-led service, not DIY software. If you want to file and control your own calculations, ClearTax or Zoho Books are better fits." },
        { q: "Do ClearTax, Zoho, and VakilSearch calculate GST accurately?", a: "Yes, all three apply the same CGST/SGST/IGST rules correctly. The real differences are in workflow \u2014 bulk filing, real-time invoice tax calculation, or assisted service \u2014 not calculation accuracy." },
        { q: "Why doesn't any of the three platforms suit quick daily GST calculations?", a: "All three are built around compliance workflows (filing, accounting, or legal services), not instant arithmetic. A dedicated tool like GSTCalculator.me gives CGST, SGST, and IGST results in seconds with no login." }
      ] },
      { type: "p", text: `For a head-to-head between just ClearTax and Zoho without VakiSearch, see our <a href="/blog/cleartax-vs-zoho-gst-calculator">ClearTax vs Zoho GST calculator comparison</a>. If TaxAdda is part of your evaluation, the <a href="/blog/gst-taxadda-calculator-alternative">TaxAdda GST calculator review</a> covers what it does better than the big three. And if you're specifically trying to understand Zoho's login friction before committing, our <a href="/blog/zoho-books-gst-calculator-login-required">Zoho login requirements guide</a> maps every wall exactly.` },
      { type: "cta", title: "Need GST Calculated Right Now?", text: "No signup. No subscription. Just instant CGST + SGST + IGST for any amount and slab." }
    ]
  },
  {
    slug: "free-gst-calculator-no-login-india",
    title: "5 Free GST Calculators in India With No Login \u2014 Tested & Ranked (2025)",
    description: "We tested 5 free GST calculators in India that require zero login. Here's the honest ranking \u2014 speed, accuracy, mobile UX, and feature depth compared for 2025.",
    category: "Tools & Guides",
    readTime: "9 min",
    date: "2025-05-13",
    updated: "2026-12-18",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "We tested five of the most-used free GST calculators in India \u2014 all with zero login, zero account, and zero cost. They're not all equal. Here's the honest ranking, with scores for speed, accuracy, mobile experience, and feature depth." },
      { type: "tldr", items: [
        "We tested 5 free, no-login GST calculators across speed, accuracy, mobile UX, and feature depth.",
        "All 5 tools scored a perfect <strong>10/10 on accuracy</strong> \u2014 the GST formula is public law and every tool applies it correctly.",
        "<strong>GSTCalculator.me ranked #1 overall</strong> on speed and mobile experience; <strong>TaxAdda ranked #1 on feature depth</strong>.",
        "ClearTax and Bajaj Finance scored lowest on mobile UX due to heavy promotional content and slow load times.",
        "The optimal free setup combines a fast daily-driver tool with a deeper specialist suite \u2014 at \u20B90/month total cost."
      ] },
      { type: "h2", text: "What Makes a GST Calculator Free?" },
      { type: "p", text: 'A genuinely free GST calculator applies the standard CGST/SGST/IGST formula \u2014 publicly defined under GST law \u2014 without requiring payment, an account, or a login for the core calculation. The five tools in this guide all meet that bar for basic use; what differs is whether "free" stays friction-free as you ask for more than a single number, and how fast and usable that free experience actually is.' },
      { type: "h2", text: "How We Tested: The 4 Criteria That Matter for Indian GST Users" },
      { type: "p", text: "Every calculator was tested with the same inputs: \u20B975,000 at 18% GST exclusive, \u20B91,18,000 at 18% GST inclusive (reverse), and \u20B925,000 at 5% GST. Each was tested on Chrome (desktop), Safari (mobile iPhone), and Chrome (Android). The four scoring criteria:" },
      { type: "h3", text: "Speed \u2014 \u26A1 Time from page load to first result. Includes login friction." },
      { type: "h3", text: "Accuracy \u2014 \u{1F3AF} Correct CGST/SGST split, correct reverse calculation, rounding." },
      { type: "h3", text: "Mobile UX \u2014 \u{1F4F1} Usability on a 375px viewport. Button size, input ease, readability." },
      { type: "h3", text: "Feature Depth \u2014 \u{1F527} Extra tools beyond basic calc \u2014 ITC, GSTIN validator, late fee, etc." },
      { type: "p", text: "All five tools scored 10/10 on accuracy \u2014 the GST formula is public law and all tested calculators applied it correctly. Furthermore, all five confirmed zero login requirement. The rankings are therefore determined by speed, mobile experience, and feature depth \u2014 the factors that differentiate daily usability." },
      { type: "h2", text: "Rank #1: GSTCalculator.me" },
      { type: "p", text: "Built specifically for one purpose \u2014 instant, accurate GST calculation for Indian businesses \u2014 GSTCalculator.me outperforms every other tool on speed and mobile experience. The page loads in under a second on a 4G connection. The input fields are large, the slab selector is clearly labelled, and the CGST + SGST or IGST result appears without clicking any button. Inclusive and exclusive modes are immediately accessible via a prominent toggle, not buried in a dropdown." },
      { type: "p", text: `On mobile (iPhone Safari, Android Chrome), the experience is identical to desktop. No zoom-in required. No horizontal scrolling. No popups or consent banners blocking the calculator. Additionally, the result display is clear \u2014 pre-tax amount, GST amount, and total are each labelled distinctly with the CGST/SGST split shown prominently. The tool's single weakness is depth: beyond the GST calculator and a <a href="/gst-late-fee-calculator/">late fee calculator</a>, there's no GSTIN validator and no ITC optimiser. For those features, TaxAdda is the supplement.` },
      { type: "h2", text: "Rank #2: TaxAdda GST Calculator Suite" },
      { type: "p", text: `TaxAdda's <a href="https://calculator.taxadda.com/gst-calculator">calculator subdomain</a> is the deepest free toolkit available in India \u2014 no login, no account, no payment. The basic GST calculator allows you to enter any one of three values (amount without GST, amount with GST, or GST amount itself) and calculates the other two. Additionally, the full suite includes an ITC optimiser (applying Rule 88A's correct set-off sequence), a composition scheme calculator, a bulk GSTIN validator, a GST late fee calculator, and an Amazon/Flipkart ecom profit tool.` },
      { type: "p", text: "The speed penalty is real, however. The calculator subdomain loads notably more slowly than GSTCalculator.me, particularly on mobile data connections in tier-2 cities. The UI is functional but visually dated. On mobile, the input fields require precise tapping and the results can feel cramped on smaller screens. Nevertheless, for accountants and ecom sellers who need the extended toolkit, TaxAdda remains the best free option in this category." },
      { type: "h2", text: "Rank #3: ClearTax GST Calculator" },
      { type: "p", text: `<a href="https://cleartax.in/s/gst-calculator">ClearTax's GST calculator</a> is accurate and genuinely free with no login required for basic calculation. The tool loads on a content-heavy page dominated by advertising and ClearTax subscription promotions. Results are displayed correctly with CGST and SGST breakdown, and the inclusive/exclusive toggle works reliably. The associated educational content \u2014 GST rate tables, HSN guides \u2014 adds reference value for users who need context alongside calculation.` },
      { type: "p", text: "The mobile experience suffers most. On a 375px viewport, the ClearTax page is busy with promotional banners, pop-up consent requests, and newsletter prompts that compete with the calculator for attention. Specifically, the calculator input fields require scrolling past significant marketing content before reaching them. Furthermore, the page load time on mobile is the slowest of the five tools tested. As a daily driver on mobile, it's a frustrating experience despite the accurate calculations." },
      { type: "h2", text: "Rank #4: Tally Solutions GST Calculator" },
      { type: "p", text: `Tally's <a href="https://tallysolutions.com/business-tools-templates/gst-calculator/">free GST calculator</a> is clean, accurate, and loads reasonably quickly. No login required. The interface is simple \u2014 amount, rate, and type \u2014 and the result shows the standard CGST/SGST/IGST breakdown correctly. The real strength of Tally's page is the educational content: it includes one of the clearest written explanations of the ITC supply chain mechanism, with worked examples at multiple stages. This makes it genuinely useful for users who need to understand the tax mechanics, not just get a number.` },
      { type: "p", text: "The tool itself is basic \u2014 there's no extended calculator suite, no GSTIN validator, no reverse-from-GST-amount mode. The mobile experience is good but not exceptional. The page is sponsored by TallyPrime software, but the promotional content is less aggressive than ClearTax's. Consequently, it feels more like a reference page than a sales funnel. Best suited to Tally users who want familiar branding alongside their calculations." },
      { type: "h2", text: "Rank #5: Bajaj Finance GST Calculator" },
      { type: "p", text: `<a href="https://www.bajajfinserv.in/gst-calculator">Bajaj Finance's free GST calculator</a> is accurate and requires no login. It's part of Bajaj Finserv's broader financial calculator suite \u2014 EMI, SIP, FD, and tax calculators all sit on the same domain. The GST calculator itself handles standard inclusive and exclusive calculations with correct CGST/SGST/IGST splits across all major slabs.` },
      { type: "p", text: "The weaknesses are clear. The page is designed to promote Bajaj Finserv's financial products \u2014 business loans, credit cards, insurance \u2014 and the calculator is secondary to that purpose. On mobile, the experience involves navigating significant promotional content. Page load time is the second-slowest of the five tested. Additionally, the tool offers no extended features \u2014 no rate reference, no ITC explainer, no reverse-from-GST mode beyond the standard toggle. It's a functional calculator in an environment designed to convert you into a Bajaj customer." },
      { type: "h2", text: "Summary Table: All 5 Tools Compared" },
      { type: "table", headers: ["Tool", "Speed", "Accuracy", "Mobile UX", "Depth", "Overall"], rows: [
        ["GSTCalculator.me", "9.8", "10", "9.6", "7.0", "9.1 \u2605"],
        ["TaxAdda Suite", "7.8", "10", "7.2", "9.4", "8.6"],
        ["ClearTax", "7.5", "10", "6.8", "6.5", "7.7"],
        ["Tally Solutions", "7.9", "10", "7.5", "6.0", "7.9"],
        ["Bajaj Finance", "6.5", "10", "6.0", "5.5", "7.0"]
      ] },
      { type: "h2", text: "Which Free No-Login GST Calculator Should You Use \u2014 and When?" },
      { type: "p", text: "Based on the testing results, the optimal approach for most Indian businesses and accountants is to use two tools in combination \u2014 one for speed, one for depth." },
      { type: "h3", text: "Use GSTCalculator.me for Speed (Daily Driver)" },
      { type: "p", text: `Keep <a href="https://gstcalculator.me">GSTCalculator.me</a> open as a permanent browser tab. It handles the 20\u201350 daily calculations that most businesses and CAs perform \u2014 cross-checking client invoices, quoting rates, verifying amounts \u2014 faster than any other tested tool. Furthermore, on mobile it outperforms every other option, making it the right choice for on-site or on-call calculations. Use it as the default for any calculation that doesn't require GSTIN validation or ITC analysis.` },
      { type: "h3", text: "Use TaxAdda for Depth (Specialist Tasks)" },
      { type: "p", text: `Bookmark <a href="https://calculator.taxadda.com">TaxAdda's calculator suite</a> as a secondary tab for tasks that require depth. Specifically, monthly ITC set-off calculation, verifying supplier GSTINs before invoice entry, checking late fee exposure for a delayed return, or calculating ecom seller profits after GST \u2014 TaxAdda's suite handles all of these without any account, and does so correctly.` },
      { type: "highlight", html: '<strong>The optimal free setup:</strong> GSTCalculator.me for daily speed + TaxAdda for monthly depth. Both completely free, both no-login, both accessible on any device. Total cost: \u20B90/month, forever. For a deeper comparison of these two, see our <a href="/blog/gst-taxadda-calculator-alternative">TaxAdda GST calculator review</a>. For CA-specific toolkit recommendations, see our <a href="/blog/gst-calculator-for-accountants-india">GST calculator guide for accountants</a>.' },
      { type: "warn", html: "<strong>Note on the new GST rate structure (September 2025):</strong> The GST Council revised India's slab structure in September 2025 to a simplified four-slab system: 0%, 5%, 18%, and 40%. The previous 12% and 28% slabs were replaced. All five calculators in this guide have been updated to reflect the new rates \u2014 verify directly on each tool if you're using non-standard slabs." },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal (gst.gov.in)" },
      { type: "h2", text: "Free No-Login GST Calculators \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Are all free GST calculators equally accurate?", a: "Yes \u2014 all five tools tested scored 10/10 on accuracy. The GST formula is public law, so any correctly built calculator will return the same CGST/SGST/IGST figures. The differences lie in speed, mobile usability, and feature depth, not correctness." },
        { q: "Which free GST calculator is fastest on mobile?", a: "GSTCalculator.me ranked #1 for mobile UX in our testing, with no zoom, no horizontal scrolling, and no popups blocking the calculator on a 375px viewport." },
        { q: "Do any of these tools require login for basic calculation?", a: "No. All five tools tested confirmed zero login requirement for the core CGST/SGST/IGST calculation." },
        { q: "Which free tool has the most features beyond basic calculation?", a: "TaxAdda's calculator suite ranked #1 on feature depth, including an ITC optimiser, composition scheme calculator, bulk GSTIN validator, and a GST late fee calculator \u2014 all free with no login." }
      ] },
      { type: "cta", title: "The #1 Ranked Free GST Calculator \u2014 Open It Now", text: "GSTCalculator.me scored highest overall: fastest result, best mobile UX, zero friction. CGST + SGST + IGST for any amount and slab in under 2 seconds." }
    ]
  },
  {
    slug: "gst-calculator-for-accountants-india",
    title: "Best GST Calculator for CAs and Accountants in India 2025: Ranked",
    description: "The best GST calculators for Indian CAs and accountants in 2025 \u2014 ranked by speed, ITC tools, multi-client support, and daily workflow fit. Free options included.",
    category: "Tools & Guides",
    readTime: "10 min",
    date: "2025-05-13",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "A CA's GST toolkit is not a single tool \u2014 it's a layered system. Quick arithmetic needs a different instrument than bulk ITC reconciliation. Client-specific filing needs a different platform than daily invoice checking. This guide cuts through the noise and tells you exactly which tool belongs where in a CA's workflow." },
      { type: "tldr", items: [
        "CAs need <strong>two distinct tool categories</strong>: a fast no-login calculator for daily arithmetic, and a filing platform for compliance \u2014 confusing the two wastes time or money.",
        "<strong>GSTCalculator.me</strong> ranks #1 for daily arithmetic speed (20-50 calculations/day); <strong>ClearTax Expert Pack</strong> and <strong>SPEQTA (free for ICAI members)</strong> rank top for filing.",
        "The <strong>ICAI-SPEQTA partnership</strong> gives practicing CAs free filing software for up to 20 client GSTINs \u2014 one of the least-known free resources available.",
        "<strong>ClearTax Expert Pack</strong> supports up to 300 GSTINs and uses AI-based GSTR-2A reconciliation for high-volume firms.",
        "The government's own <strong>gst.gov.in portal</strong> remains a free, reliable fallback for filing when paid tools experience downtime."
      ] },
      { type: "h2", text: "What Should a CA Look for in a GST Calculator?" },
      { type: "p", text: 'A GST tool that works for a CA needs to satisfy two very different jobs: instant, accurate arithmetic for dozens of daily client checks, and structured compliance support \u2014 ITC reconciliation, GSTIN validation, and return filing \u2014 for monthly and annual obligations. No single tool excels at both, which is why the rankings below are split by task rather than treated as one universal "best" list.' },
      { type: "p", text: "The search for the best <strong>GST calculator for accountants in India</strong> consistently points to one fundamental mismatch: most articles rank filing software when CAs are often asking about calculation tools, and vice versa. The honest answer involves two distinct categories \u2014 tools for daily arithmetic speed, and platforms for compliance management. A CA needs both, and confusing them leads to either overpaying for a calculator or under-equipping for a filing workflow." },
      { type: "h2", text: "What a CA Actually Needs from a GST Tool: The Workflow Map" },
      { type: "p", text: "Before ranking any tool, it's worth being precise about which CA task you're solving. The wrong tool for the right task is still the wrong tool." },
      { type: "h3", text: "Quick Calculation \u2014 20\u201350\xD7 per day" },
      { type: "h3", text: "GSTIN Validation \u2014 5\u201315\xD7 per day" },
      { type: "h3", text: "ITC Reconciliation \u2014 Monthly per client" },
      { type: "h3", text: "GSTR Filing \u2014 Monthly / quarterly" },
      { type: "h3", text: "Client Reporting \u2014 Monthly" },
      { type: "h3", text: "Annual Return (GSTR-9) \u2014 Once per year" },
      { type: "p", text: "The key insight: quick calculation (20\u201350 times daily) and GSTR filing (monthly) require completely different tools. A filing platform handles filing poorly as a calculator, and a calculator handles filing not at all. Consequently, the optimal CA toolkit combines a fast no-login calculator for arithmetic with a dedicated filing platform for compliance \u2014 at zero or low marginal cost." },
      { type: "h2", text: "Best GST Calculators for Accountants in India 2025: Full Rankings" },
      { type: "p", text: 'The six tools below are ranked across both categories \u2014 daily calculation and compliance management. Each has a clear use case. None is "the best" for every situation; the best CA workflow uses two or three of them in combination.' },
      { type: "h3", text: "Rank #1: GSTCalculator.me \u2014 Best for Daily Arithmetic Speed" },
      { type: "p", text: "For the 20\u201350 GST calculations a CA does daily \u2014 cross-checking client invoices, quoting rates, verifying amounts \u2014 nothing beats a dedicated, no-login tool. GSTCalculator.me returns CGST + SGST + IGST for any amount and slab in under two seconds. No account setup, no session management, no OTP. Works identically in every browser and on every phone. This belongs as a permanent browser tab in every Indian CA's workflow." },
      { type: "h3", text: "Rank #2: TaxAdda Calculator Suite \u2014 Best Free Depth for CAs" },
      { type: "p", text: `TaxAdda's <a href="https://calculator.taxadda.com">calculator.taxadda.com</a> offers six free tools with no login: basic GST, ITC set-off optimiser (Rule 88A compliant), composition scheme calculator, bulk GSTIN validator, Amazon/Flipkart ecom profit calculator, and GST late fee calculator. The ITC optimiser is the standout \u2014 it calculates optimal IGST-first set-off to minimise cash outflow, a genuinely valuable tool for CAs whose clients have accumulated IGST credit. No login required for any tool.` },
      { type: "h3", text: "Rank #3: SPEQTA GST (Free for ICAI Members) \u2014 Best Free Filing Software" },
      { type: "p", text: `ICAI has partnered with SPEQTA GST to provide free desktop filing software to all practicing CA members managing up to 20 client GSTINs. Features include GSTR-1, GSTR-3B, GSTR-4, GSTR-9, and GSTR-9C filing; GSTR-2A/2B reconciliation; AI-based error validation; and one-click data download from the GST portal. Critically, data is stored on the CA's own PC \u2014 not on a cloud \u2014 providing maximum client data security. This is the most overlooked free tool in any CA's arsenal. Members can activate via <a href="https://icai.speqtalive.com/">icai.speqtalive.com</a>.` },
      { type: "h3", text: "Rank #4: ClearTax GST (Expert Pack) \u2014 Best for High-Volume CA Firms" },
      { type: "p", text: `ClearTax's Expert Pack supports up to 300 GSTINs with 3,000 invoices per GSTIN per year across 5 users. Its AI-powered ITC reconciliation engine matches GSTR-2A data against purchase registers using fuzzy logic \u2014 reportedly processing thousands of invoices per minute. Features include bulk GSTR-1/3B filing, multi-month 2A downloads, GSTR-3B vs 2A mismatch reports, and Tally/Excel data import. The professional plan is priced for firms, not individuals \u2014 but for larger CA practices, the time savings justify the cost. A <a href="https://cleartax.in/gst">30-day free trial</a> is available.` },
      { type: "h3", text: "Rank #5: Zoho Books (Professional Plan) \u2014 Best for CA-Managed Client Accounting" },
      { type: "p", text: "For CAs who handle not just GST filing but complete accounting for clients \u2014 invoicing, expenses, bank reconciliation, TDS \u2014 Zoho Books Professional (\u20B91,499/month) covers the full stack. It supports 2 GSTINs, 5 users, inventory management, and direct GSTR filing as a GSP. The accounting-first approach means every transaction auto-populates the return data, reducing manual reconciliation significantly. Best deployed when a CA manages end-to-end books for a client, not just periodic filing." },
      { type: "h3", text: "Rank #6: Government GST Portal (gst.gov.in) \u2014 Free Fallback for All Filing" },
      { type: "p", text: "The government's own GST portal is free for all filing \u2014 GSTR-1, GSTR-3B, GSTR-9 \u2014 with no subscription required. For CAs managing fewer than 10 simple clients with low invoice volumes, the portal handles everything necessary. It lacks bulk import, AI reconciliation, and multi-client dashboards \u2014 but for straightforward compliance, it's a viable option. Particularly useful as a backup when any paid tool experiences downtime during deadline periods." },
      { type: "h2", text: "The ICAI-SPEQTA Free Software: Why Most CAs Don't Know About It" },
      { type: "p", text: "One of the most valuable free resources available to Indian CAs is also one of the least publicised. ICAI has an active arrangement with SPEQTA GST to provide practicing CA members with fully-featured filing software at no cost for firms managing up to 20 client GSTINs. For firms above 20 GSTINs, a 70% discount is available." },
      { type: "highlight", html: '<strong>\u{1F4D8} ICAI-SPEQTA Free GST Software \u2014 Key Facts:</strong><br>\u2713 Free for ICAI members in practice with up to 20 client GSTINs<br>\u2713 Covers GSTR-1, GSTR-3B, GSTR-4, GSTR-9, GSTR-9C, CMP-08<br>\u2713 GSTR-2A and 2B reconciliation with AI-based mismatch detection<br>\u2713 Data stored locally on your PC \u2014 no cloud exposure of client data<br>\u2713 One-click download of GSTR-2A for full year in under 2 minutes<br>\u2713 Offline preparation \u2014 internet only needed for portal upload/download<br>\u2192 Activate at: <a href="https://icai.speqtalive.com/">icai.speqtalive.com</a>' },
      { type: "p", text: "The desktop-first approach \u2014 where client data never leaves the CA's PC \u2014 is actually a significant advantage for smaller CA firms where data security is a primary concern. Additionally, the offline preparation workflow means you can prepare returns without needing a live internet connection until the final upload." },
      { type: "h2", text: "Building the Ideal CA GST Toolkit: A Practical Combination" },
      { type: "p", text: "Based on firm size and workflow requirements, here's how to assemble the right toolkit without overspending." },
      { type: "h3", text: "Solo CA or Small Firm (Under 20 Client GSTINs)" },
      { type: "p", text: `The optimal free combination: <a href="https://gstcalculator.me">GSTCalculator.me</a> for daily arithmetic + SPEQTA (ICAI free tier) for all filing + TaxAdda's ITC optimiser for monthly credit set-off. Total monthly cost: \u20B90. This covers 100% of a small firm's GST workflow without any subscription.` },
      { type: "h3", text: "Mid-Size CA Firm (20\u2013100 Client GSTINs)" },
      { type: "p", text: "At this scale, the manual friction of the government portal becomes a genuine productivity drain. ClearTax's professional plan with Tally integration and AI reconciliation typically saves more in professional time than it costs. Furthermore, keeping GSTCalculator.me and TaxAdda open as daily calculation tabs costs nothing and eliminates the friction of logging into a filing platform for quick arithmetic." },
      { type: "statGrid", items: [
        { n: "20", l: "Max GSTINs on SPEQTA's ICAI-free tier \u2014 covering most small CA firms at \u20B90" },
        { n: "300", l: "GSTINs supported on ClearTax Expert Pack \u2014 for larger CA practices" },
        { n: "40,000+", l: "Tax professionals using SPEQTA GST software across India" }
      ] },
      { type: "highlight", html: '<strong>The CA toolkit rule:</strong> Never use a filing platform as a daily calculator \u2014 the login overhead compounds across dozens of daily checks. Keep <a href="https://gstcalculator.me">GSTCalculator.me</a> open as a permanent tab for instant arithmetic, and use your filing software (SPEQTA, ClearTax, or Zoho Books) only when managing returns. Two tools, two purposes, zero redundancy.' },
      { type: "p", text: 'For the full comparison of filing platforms, <a href="/blog/cleartax-vs-zoho-vs-vakilsearch-gst">our ClearTax vs Zoho vs VakilSearch guide</a> covers the major options in depth. For a broader look at all free options with no login, see our <a href="/blog/free-gst-calculator-no-login-india">5 free GST calculators with no login in India</a>.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal (gst.gov.in)" },
      { type: "h2", text: "GST Calculator for CAs \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Is the ICAI-SPEQTA free filing software available to every CA?", a: "It's free for practicing ICAI members managing up to 20 client GSTINs, with a 70% discount for firms above that threshold. Members activate it at icai.speqtalive.com." },
        { q: "Should a CA use a filing platform as their daily calculator?", a: "No. Filing platforms require login overhead that compounds across dozens of daily quick checks \u2014 a dedicated no-login calculator like GSTCalculator.me is faster for that specific task." },
        { q: "How many GSTINs can ClearTax's Expert Pack handle?", a: "Up to 300 GSTINs with 3,000 invoices per GSTIN per year across 5 users, making it suited to larger CA practices rather than solo practitioners." },
        { q: "Is the government GST portal a viable option for CAs?", a: "Yes, particularly for CAs managing fewer than 10 simple clients with low invoice volumes, or as a free backup when a paid tool experiences downtime during deadline periods." }
      ] },
      { type: "cta", title: "The Calculator Every Indian CA Should Have Open Right Now", text: "GSTCalculator.me: instant CGST + SGST + IGST for any amount, any slab \u2014 no login, no session, no friction. The permanent tab in your daily workflow." }
    ]
  },
  {
    slug: "is-zoho-gst-calculator-free",
    title: "Is Zoho GST Calculator Free? (2026 \u2014 Exact Limits Explained)",
    description: "Zoho's GST calculator is free for 3 fields only. Everything beyond needs login or a \u20B9899/month plan. Full breakdown of every tier \u2014 plus a truly free alternative.",
    category: "Tools & Guides",
    readTime: "7 min",
    date: "2025-05-13",
    updated: "2026-07-17",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: `Yes, Zoho offers a free GST calculator \u2014 but "free" does a lot of heavy lifting in that sentence. Depending on what you actually need it to do, you may hit a login wall, a plan paywall, or a feature gap much sooner than you'd expect. Here's exactly where the free ends.` },
      { type: "tldr", items: [
        "Zoho's three-field <strong>basic calculator is genuinely free with no login</strong> \u2014 but it's a marketing entry point into the paid Zoho Books ecosystem.",
        "Saving results, generating invoices, validating GSTIN, and filing returns <strong>all require a Zoho account</strong>, and most require a paid plan.",
        "The Zoho Books <strong>free plan caps out at \u20B925 lakh annual revenue</strong> and 1,000 invoices/year \u2014 beyond that, Standard plan costs \u20B9899/month.",
        "Zoho Books and a dedicated calculator are <strong>complementary, not competing</strong> \u2014 use Zoho for accounting, a free tool for pure arithmetic."
      ] },
      { type: "h2", text: "Is Zoho GST Calculator Really Free?" },
      { type: "p", text: `Yes, for a single basic calculation \u2014 Zoho's standalone three-field calculator (amount, GST percentage, inclusive/exclusive toggle) requires no login and no payment. But "free" only describes that one isolated calculation. The moment you want to save a result, generate an invoice, validate a GSTIN, or file a return, you move into Zoho Books' account-gated and largely paid ecosystem.` },
      { type: "p", text: `The question "is <strong>Zoho GST calculator free</strong>" comes up constantly among Indian freelancers, small business owners, and accountants who want quick calculations without committing to a software subscription. The short answer is: the three-field calculator page is free. Everything beyond that \u2014 saving results, generating invoices, filing returns \u2014 requires either a Zoho account or a paid Zoho Books plan. This article maps out every tier so you know precisely what you're getting before you invest time in the tool.` },
      { type: "h2", text: `What "Free" Actually Means on Zoho's GST Calculator` },
      { type: "p", text: `Zoho's free GST calculator lives at <a href="https://www.zoho.com/in/books/free-gst-calculator/">zoho.com/in/books/free-gst-calculator</a>. Notice the URL: it sits inside the Zoho Books product section. That placement is deliberate. The calculator is a marketing entry point \u2014 genuinely useful for a basic calculation, but designed to introduce you to the broader paid ecosystem.` },
      { type: "p", text: "The tool itself has three fields: Amount, GST percentage, and inclusive/exclusive toggle. Enter those three values and it gives you the GST amount, pre-GST price, and post-GST price. That is the complete scope of the free experience. No results history. No GSTIN lookup. No invoice generation. No export." },
      { type: "h3", text: "What Zoho Gives You Free" },
      { type: "ul", items: [
        "Basic GST calculation (3 fields)",
        "Inclusive and exclusive toggle",
        "CGST + SGST / IGST display",
        "Pre-tax and post-tax amounts",
        "All current GST slabs (0%, 5%, 18%, 40% under GST 2.0)"
      ] },
      { type: "h3", text: "What You Can't Do Without Logging In" },
      { type: "ul", items: [
        "Save or export calculation results",
        "Generate a GST-compliant invoice",
        "Validate a GSTIN number",
        "File GSTR-1 or GSTR-3B returns",
        "Access bulk or multi-item calculation",
        "Use the mobile app with saved data"
      ] },
      { type: "p", text: "In practice, the free calculator handles a single, one-off calculation well. However, the moment your workflow involves anything beyond arithmetic \u2014 quoting clients, generating invoices, tracking input tax credit \u2014 you're being asked to create an account and, soon after, upgrade to a paid plan." },
      { type: "h2", text: "Zoho GST Calculator Free vs Paid: The Full Tier Breakdown" },
      { type: "p", text: "Zoho Books has six plans. Each unlocks a different set of GST features. Understanding where each wall sits helps you decide whether it's worth signing up at all \u2014 or whether a dedicated free tool does the job better." },
      { type: "h3", text: "Free Tier \u2014 No login required" },
      { type: "p", text: "Three-field GST calculator. Displays CGST, SGST, IGST and net/gross amounts. No save, no export, no invoice. One calculation at a time. Surrounded by upsell to Zoho Books." },
      { type: "h3", text: "Free Plan (Login needed) \u2014 Revenue Under \u20B925 Lakh/Year" },
      { type: "p", text: "For businesses below \u20B925 lakh annual revenue. Includes 1 user + 1 accountant, up to 1,000 invoices/year, GST-compliant invoicing, basic reports, and bank statement reconciliation. No e-invoicing, no multi-GSTIN, no GSTR filing." },
      { type: "h3", text: "Standard Plan \u2014 \u20B9899/mo" },
      { type: "p", text: "3 users, 10,000 invoices/year, automated bank feeds, direct GSTR-1 and GSTR-3B filing, 1 GSTIN. Suitable for growing businesses that need compliance automation." },
      { type: "h3", text: "Professional Plan \u2014 \u20B91,499/mo" },
      { type: "p", text: "5 users, 2 GSTINs, inventory management, purchase orders, vendor portal, project tracking. Best for trading businesses and service firms with multiple states." },
      { type: "h3", text: "Premium / Elite / Ultimate Plans \u2014 \u20B92,999+/mo" },
      { type: "p", text: "E-invoicing (IRP integration), e-way bills, warehouse management, advanced analytics. Mandatory for businesses above \u20B95 crore turnover needing e-invoicing compliance." },
      { type: "statGrid", items: [
        { n: "\u20B925L", l: "Max annual revenue for Zoho Books free plan to remain active" },
        { n: "1,000", l: "Maximum invoices per year on the free Zoho Books plan" },
        { n: "\u20B9899", l: "Monthly cost when you outgrow the free plan (Standard)" }
      ] },
      { type: "h2", text: "Does Zoho's Free GST Calculator Require Login? The Real Answer" },
      { type: "p", text: "The standalone calculator page \u2014 the three-field form on Zoho's website \u2014 does <em>not</em> require login. You can visit it, enter an amount, and get your GST split without creating any account. In that narrow sense, it is genuinely free and open." },
      { type: "p", text: `The friction begins when you expect anything more. Specifically, Zoho's calculator page is surrounded by prominent calls-to-action pushing Zoho Books signup. Furthermore, there is no "save this calculation" button, no calculation history, and no way to chain multiple calculations together. Each refresh resets to zero.` },
      { type: "warn", html: "<strong>\u26A0\uFE0F Important:</strong> If you sign up for Zoho Books \u2014 even the free plan \u2014 your GST calculations become tied to a Zoho account. Zoho Books free plan requires a business with annual revenue below \u20B925 lakh. If your revenue crosses that threshold, the plan requires an upgrade to Standard at \u20B9899/month. There is no grace period for crossing the revenue limit." },
      { type: "h3", text: "What Triggers the Login Wall on Zoho's GST Tools" },
      { type: "ul", items: [
        '<strong>Creating a GST invoice from a calculation:</strong> Clicking "Create Invoice" always triggers a Zoho Books signup prompt \u2014 even on the free plan page.',
        "<strong>GSTIN validation or lookup:</strong> Any GSTIN verification feature requires a Zoho Books account to access.",
        "<strong>GST return filing (GSTR-1, GSTR-3B):</strong> Filing requires at minimum the Standard plan (\u20B9899/mo). The free plan does not include return filing.",
        "<strong>E-invoicing and IRN generation:</strong> E-invoicing is available only from the Professional plan upward. Mandatory above \u20B95 crore turnover.",
        "<strong>Multi-GSTIN management:</strong> Managing more than one GSTIN requires the Professional plan (\u20B91,499/mo) or higher."
      ] },
      { type: "h2", text: "Zoho Books Free Plan vs Truly Free GST Calculators: A Direct Comparison" },
      { type: "p", text: "The Zoho Books free plan is a real offer \u2014 not a trial. Businesses with annual revenue under \u20B925 lakh can use it indefinitely with 1 user, 1,000 invoices per year, and core GST invoicing features. For very early-stage businesses, it's genuinely useful." },
      { type: "p", text: "However, the free plan is still a software product that requires account creation, business setup, GSTIN entry, and onboarding. That's appropriate for managing your books \u2014 but it's completely unnecessary if all you need is a number. Additionally, the free plan does not include GSTR filing, meaning you'll still need another tool for compliance." },
      { type: "table", headers: ["What You Need", "Zoho Books Free", "GSTCalculator.me"], rows: [
        ["Instant GST calculation", "\u2713 Yes", "\u2713 Yes \u2014 faster"],
        ["No account or login", "\u2717 Account required", "\u2713 Never"],
        ["No revenue cap", "\u2717 \u20B925L limit", "\u2713 No limit"],
        ["Unlimited calculations", "1,000 invoices/yr cap", "\u2713 Unlimited"],
        ["CGST + SGST + IGST split", "\u2713 Yes", "\u2713 Yes"],
        ["All current GST slabs (5%, 18%, 40% \u2014 GST 2.0)", "\u2713 Yes", "\u2713 Yes"],
        ["GST-compliant invoicing", "\u2713 Yes", "\u2717 Not included"],
        ["GSTR filing support", "\u2717 Paid plan only", "\u2717 Not included"],
        ["Best for\u2026", "Early-stage businesses managing books", "Anyone who just needs instant GST numbers"]
      ] },
      { type: "h2", text: "When Should You Actually Sign Up for Zoho Books?" },
      { type: "p", text: "Zoho Books is an excellent product \u2014 but for the right use case. If your primary need is pure GST calculation, signing up adds complexity without benefit. However, there are clear situations where Zoho Books is exactly the right tool." },
      { type: "p", text: "Consider creating a Zoho Books account if your annual revenue is growing toward \u20B925 lakh and you want to set up structured invoicing before hitting the threshold. Furthermore, if you're already using Zoho CRM, Zoho Inventory, or other Zoho products, the Books integration creates a seamless end-to-end workflow. Additionally, businesses operating in two or more states benefit from Zoho's automatic CGST/SGST vs. IGST selection based on buyer location \u2014 which eliminates a common error in multi-state invoicing." },
      { type: "highlight", html: '<strong>The practical rule:</strong> Use Zoho Books if you need accounting software. Use <a href="https://gstcalculator.me">GSTCalculator.me</a> if you need GST calculated. These are complementary tools, not competing ones \u2014 and thousands of Indian businesses use both in their daily workflow.' },
      { type: "p", text: `For a broader look at all free options with zero login requirements, see our guide on <a href="/blog/free-gst-calculator-no-login-india">5 free GST calculators in India with no login</a>. If you're a freelancer specifically, <a href="/blog/best-gst-tool-freelancers-india">the best GST tool for Indian freelancers</a> covers what matters most for service-based income. And for a full three-way comparison, our <a href="/blog/cleartax-vs-zoho-vs-vakilsearch-gst">ClearTax vs Zoho vs VakiSearch comparison</a> goes deeper on the compliance software question. If you specifically want to understand when Zoho asks for login and when it doesn't, see our <a href="/blog/zoho-books-gst-calculator-login-required">Zoho GST calculator login guide</a>.` },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal (gst.gov.in)" },
      { type: "h2", text: "Is Zoho GST Calculator Free \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Does Zoho's basic GST calculator require login?", a: "No. The three-field calculator at zoho.com/in/books/free-gst-calculator works without creating any account. Login is only required for saving results, invoicing, GSTIN validation, or return filing." },
        { q: "What is the revenue cap on Zoho Books' free plan?", a: "\u20B925 lakh annual revenue. There is no grace period \u2014 crossing the threshold requires upgrading to the Standard plan at \u20B9899/month." },
        { q: "Can I file GST returns on Zoho Books' free plan?", a: "No. GSTR-1 and GSTR-3B filing require at minimum the Standard plan (\u20B9899/month). The free plan covers only basic GST-compliant invoicing." },
        { q: "Is there a completely free alternative to Zoho with no revenue cap?", a: "Yes \u2014 GSTCalculator.me has no revenue cap, no invoice limit, and no account requirement, though it does not include invoicing or return filing features." }
      ] },
      { type: "cta", title: "Stop Navigating Paywalls Just to Calculate Tax", text: "GSTCalculator.me is 100% free with no plan tiers, no revenue cap, no account required \u2014 ever. Get your CGST, SGST, and IGST result in under two seconds." }
    ]
  },
  {
    slug: "zoho-gst-calculator-not-working",
    title: "Zoho GST Calculator Not Working? Fix It or Switch in 30 Seconds",
    description: "Zoho GST calculator not working? Here are the 6 most common reasons \u2014 with exact fixes for each \u2014 plus a zero-friction backup that works instantly.",
    category: "Tools & Guides",
    readTime: "8 min",
    date: "2025-05-13",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "instant-fix", html: "<strong>\u26A1 Need a GST result right now?</strong> Skip the troubleshooting \u2014 GSTCalculator.me works instantly with no login required." },
      { type: "lead", text: "Zoho's GST tools are powerful \u2014 but they depend on active login sessions, a live connection to the GST portal, and a Zoho account that's in good standing. When any of those breaks, you're blocked. Here's exactly what's wrong and how to fix it in under five minutes." },
      { type: "tldr", items: [
        '"Zoho GST calculator not working" covers <strong>6 distinct problems</strong> \u2014 blank page, session expiry, OTP failure, portal sync failure, GSTIN format errors, and rate mismatches.',
        "Most issues are caused by <strong>session expiry, OTP delivery delays, or GST portal downtime</strong> \u2014 not bugs in Zoho itself.",
        "Mobile-specific fixes include force-closing the app, clearing cache, and re-authenticating the GST portal connection.",
        "When fixing isn't worth the time \u2014 especially during a deadline crunch \u2014 <strong>GSTCalculator.me works with zero login, OTP, or session dependency</strong>."
      ] },
      { type: "h2", text: "Why Is Zoho GST Calculator Not Working?" },
      { type: "p", text: "Zoho's GST calculator and related Books features depend on three things staying healthy at once: an active login session, a live connection to the GST portal, and a Zoho account in good standing. When any one of these breaks \u2014 a session timeout, an undelivered OTP, or a GST portal outage \u2014 the calculator or filing feature appears broken even though the underlying tool is fine. The fixes below are grouped by root cause so you can diagnose quickly instead of guessing." },
      { type: "p", text: `The phrase "<strong>Zoho GST calculator not working</strong>" covers at least six distinct problems \u2014 each with a different root cause and a different fix. A session timeout looks nothing like a portal sync failure, and a blank page error is not the same as an OTP loop. This guide separates them clearly. For each issue, you'll get the cause and the exact fix. And for moments when Zoho's friction isn't worth the time, you'll know your 30-second escape route.` },
      { type: "h2", text: "The 6 Most Common Zoho GST Calculator Problems \u2014 and Exact Fixes" },
      { type: "h3", text: "Problem 1: Blank Page or Calculator Not Loading" },
      { type: "p", text: "<strong>Cause:</strong> The Zoho GST calculator page fails to display the input fields. You see a loading spinner, a blank white section, or a partial page. Usually caused by browser cache, a conflicting extension, or a JavaScript error on the page." },
      { type: "p", text: "<strong>Fix:</strong> Open the calculator in an <strong>Incognito / Private window</strong> (Ctrl+Shift+N on Chrome, Cmd+Shift+N on Safari). This bypasses cached scripts and extensions. If it loads there, clear your browser cache and disable extensions. Alternatively, switch to Chrome or Firefox \u2014 Zoho's tools are less reliable on older Edge versions." },
      { type: "h3", text: "Problem 2: Session Expired \u2014 Keeps Redirecting to Login" },
      { type: "p", text: "<strong>Cause:</strong> Zoho's sessions expire after a period of inactivity. If you opened a calculation tab and came back later, or if your browser cleared cookies, you're in a login loop. This is one of Zoho's most frequently reported pain points for daily users." },
      { type: "p", text: '<strong>Fix:</strong> Log in again at <a href="https://accounts.zoho.in">accounts.zoho.in</a> directly rather than clicking through the calculator page. Once logged in, return to the calculator URL. Enabling "Keep me logged in" on the Zoho sign-in page extends the session. If the loop continues, clear cookies for zoho.com specifically (not all cookies) and log in fresh.' },
      { type: "h3", text: "Problem 3: OTP Not Received \u2014 Can't Complete Login" },
      { type: "p", text: "<strong>Cause:</strong> Zoho requires OTP verification via SMS or email on new devices and after session resets. OTP delivery fails due to SMS aggregator delays, blocked promotional SMS settings on Android, or incorrect registered mobile numbers." },
      { type: "p", text: `<strong>Fix:</strong> Wait 5 minutes before retrying \u2014 OTP batches sometimes queue. Toggle Airplane Mode on and off on your phone to reset the SMS connection. Check that your SMS app doesn't block "unknown" sender IDs. If the OTP still doesn't arrive, use the <strong>"Send OTP to email"</strong> option instead. Alternatively, set up Zoho OneAuth (their authenticator app) to eliminate SMS dependency entirely.` },
      { type: "h3", text: "Problem 4: Zoho Books \u2194 GST Portal Sync Failure" },
      { type: "p", text: "<strong>Cause:</strong> When pushing GSTR-1 or GSTR-3B from Zoho Books to the GST portal, transactions sometimes fail to upload. The GST portal itself goes down or throttles during peak filing periods \u2014 particularly around the 11th, 20th, and 13th of each month when GSTR-1 and GSTR-3B deadlines converge." },
      { type: "p", text: `<strong>Fix:</strong> Wait 2 hours and retry. The GST portal's own servers cause most of these failures \u2014 not Zoho. Check <a href="https://www.gst.gov.in">gst.gov.in</a> directly to confirm the portal is online. If sync still fails after the portal is stable, verify you've answered all pre-filing questionnaire questions in the GST portal's Return Dashboard \u2014 Zoho Books requires these to be completed before pushing.` },
      { type: "h3", text: "Problem 5: Incorrect GSTIN Format Error on Transactions" },
      { type: "p", text: "<strong>Cause:</strong> Zoho Books validates GSTIN format when pushing transactions to the GST portal. If any invoice in the batch contains an incorrect or incomplete GSTIN (wrong state code, wrong checksum digit, or a GSTIN that has been cancelled), the entire batch push fails." },
      { type: "p", text: `<strong>Fix:</strong> Go to the failed transactions report and look for the specific invoice flagged. Cross-check the GSTIN using the <a href="https://www.gst.gov.in/searchablelist/gstinenquiry">official GSTN search portal</a> or a bulk validator like TaxAdda's GSTIN tool. Update the incorrect GSTIN on the contact record in Zoho Books, then retry the push.` },
      { type: "h3", text: "Problem 6: Calculator Shows Wrong GST Amount (Rate Mismatch)" },
      { type: "p", text: "<strong>Cause:</strong> Zoho Books automatically assigns GST rates based on HSN/SAC codes configured on each item. If an item's tax rate was set up incorrectly \u2014 or if you haven't updated rates after a GST Council rate revision \u2014 the calculator and invoices will show the wrong amount." },
      { type: "p", text: `<strong>Fix:</strong> Go to <strong>Settings \u2192 Taxes \u2192 Tax Rates</strong> in Zoho Books and verify the rate for the affected item. Cross-check the correct rate at the <a href="https://www.cbic.gov.in">CBIC GST rate finder</a>. If it's an item-level error, update the tax rate on the item master. If it's a system-wide rate change after a GST Council revision, Zoho Books usually pushes the update automatically \u2014 log out and log back in to trigger it.` },
      { type: "h2", text: "When Fixing Zoho Isn't Worth the Time: Switch in 30 Seconds" },
      { type: "p", text: "Some Zoho GST problems take five minutes to fix. Others \u2014 particularly session issues during a deadline crunch, or portal sync failures on the last day of filing \u2014 can cost you thirty minutes you don't have. In those moments, knowing an instant fallback is more valuable than the troubleshooting guide." },
      { type: "h3", text: "Zoho GST Calculator \u2014 When It's Broken" },
      { type: "ul", items: [
        "Login wall blocks access immediately",
        "OTP delay adds 5\u201315 minutes",
        "Session refresh needed mid-workflow",
        "Blank page until cache cleared",
        "Portal sync failure during peak hours",
        "Error messages with no clear resolution"
      ] },
      { type: "h3", text: "GSTCalculator.me \u2014 Zero Friction Backup" },
      { type: "ul", items: [
        "No login \u2014 ever. Open and calculate",
        "No OTP, no session, no cookies needed",
        "Works on any device, any browser",
        "No portal dependency \u2014 fully offline-capable",
        "CGST + SGST + IGST result in under 2 seconds",
        "No account, no subscription, no upsell"
      ] },
      { type: "p", text: 'For daily GST arithmetic \u2014 quoting clients, verifying invoice amounts, checking margins \u2014 <a href="https://gstcalculator.me">GSTCalculator.me</a> handles the job with none of the overhead. You can return to Zoho Books once the session issue or portal glitch resolves.' },
      { type: "h2", text: "Zoho GST Calculator Not Working on Mobile? Specific Fixes" },
      { type: "p", text: "Mobile-specific Zoho GST issues are slightly different from desktop problems. The Zoho Books mobile app and the mobile browser version of the calculator both have distinct failure modes." },
      { type: "h3", text: "Zoho Books App \u2014 Common Mobile Fixes" },
      { type: "steps", items: [
        "Force-close and reopen the app. Most session glitches on mobile are resolved by a full app restart, not just switching away and back.",
        "Update to the latest app version. Zoho pushes GST law compliance updates through app updates. An outdated app version may calculate rates incorrectly or fail to push to the portal.",
        "Check network connectivity. Zoho Books requires a stable internet connection for all GST portal-connected features. Switch from Wi-Fi to mobile data (or vice versa) to rule out a network-specific issue.",
        "Clear app cache (Android). Go to Settings \u2192 Apps \u2192 Zoho Books \u2192 Storage \u2192 Clear Cache. This resolves blank screen and loading issues without removing your account data.",
        "Re-authenticate the GST portal connection. In the app, go to GST \u2192 Portal Settings and reconnect your GSTIN credentials. Portal tokens expire and need periodic renewal."
      ] },
      { type: "warn", html: `<strong>\u26A0\uFE0F Known issue:</strong> Zoho Books' GST portal sync is less reliable on mobile than on desktop during peak filing hours. If you're trying to push a return from the mobile app near a deadline, switch to the desktop browser version at <a href="https://books.zoho.in">books.zoho.in</a> for a more stable connection.` },
      { type: "h2", text: "Should You Fix Zoho or Permanently Switch? A Decision Framework" },
      { type: "p", text: "Not every Zoho GST error is worth fixing. Sometimes the friction reveals a more fundamental mismatch between the tool and your actual workflow. Here's a quick decision guide." },
      { type: "table", headers: ["Your situation", "Recommendation"], rows: [
        ["You use Zoho Books for full accounting, invoicing, and filing", "Fix it \u2014 Zoho is the right tool, session issues are temporary"],
        ["You only use the calculator for basic CGST/SGST/IGST figures", "Switch \u2014 a dedicated calculator is faster and never breaks"],
        ["You hit the login wall every time you need a quick number", "Switch \u2014 the friction is structural, not a bug"],
        ["Portal sync fails during deadline week", "Fix it + keep a backup \u2014 GST portal itself is usually at fault"],
        ["OTP never arrives and you can't access any Zoho tools", "Switch immediately for calculations \u2014 fix Zoho separately"],
        ["You're on Zoho's free plan and revenue is under \u20B925L", "Fix it \u2014 the free plan is worth keeping for invoicing"],
        ["Your Zoho subscription expired and filing deadline is near", "Switch \u2014 see our post-subscription guide"]
      ] },
      { type: "highlight", html: `<strong>The practical takeaway:</strong> Zoho Books is excellent accounting software \u2014 but a poor daily calculator because it requires persistent authentication. Use <a href="https://gstcalculator.me">GSTCalculator.me</a> for instant calculations alongside Zoho Books for filing. These tools complement each other; you don't have to choose one permanently.` },
      { type: "p", text: `For more context on Zoho's GST tool vs purpose-built calculators, see our <a href="/blog/zoho-gst-calculator-alternative">full Zoho GST calculator comparison</a>. If you're evaluating whether Zoho's free tier is worth keeping, our <a href="/blog/is-zoho-gst-calculator-free">breakdown of Zoho's free plan limits</a> covers exactly what you get.` },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal (gst.gov.in)" },
      { type: "h2", text: "Zoho GST Calculator Not Working \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Why does Zoho's GST calculator show a blank page?", a: "Usually browser cache, a conflicting extension, or a JavaScript error. Open it in an Incognito/Private window \u2014 if it loads there, clear your cache and disable extensions." },
        { q: "Why does Zoho keep redirecting me to login?", a: 'Zoho sessions expire after inactivity. Log in directly at accounts.zoho.in, enable "Keep me logged in," and if the loop continues, clear cookies for zoho.com specifically.' },
        { q: "Is a Zoho-to-GST-portal sync failure Zoho's fault?", a: "Usually not \u2014 the GST portal itself goes down or throttles during peak filing periods around the 11th, 20th, and 13th of each month. Wait 2 hours and retry, or check gst.gov.in directly." },
        { q: "What's the fastest fallback when Zoho is broken during a deadline?", a: "GSTCalculator.me \u2014 it has no login, OTP, session, or portal dependency, so it keeps working regardless of what's wrong with Zoho." }
      ] },
      { type: "cta", title: "Don't Let a Broken Session Cost You a Deadline", text: "GSTCalculator.me never goes down, never expires, and never needs a login. Get your CGST + SGST + IGST result in under two seconds \u2014 on any device, any time." }
    ]
  },
  {
    slug: "best-gst-tool-freelancers-india",
    title: "Best GST Calculator for Indian Freelancers: Free, Instant, No Account Needed",
    description: "The best free GST calculator for Indian freelancers in 2025 \u2014 covers 18% GST on services, domestic vs export rules, ITC on tools, and instant invoice calculations.",
    category: "Tools & Guides",
    readTime: "9 min",
    date: "2025-05-13",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "For Indian freelancers, GST isn't just a compliance box \u2014 it affects every invoice you raise, every client quote you give, and every tool subscription you pay for. The right calculator handles all three without requiring you to log in, sign up, or navigate a billing platform. Here's what you actually need to know." },
      { type: "tldr", items: [
        "The standard GST rate for most freelance services in India is <strong>18%</strong> (SAC 9983), with registration mandatory above <strong>\u20B920 lakh</strong> annual turnover (\u20B910 lakh in special category states).",
        "<strong>Export of services to foreign clients is 0% GST (zero-rated)</strong> when LUT is filed and payment is received in foreign currency.",
        "<strong>Fiverr income is treated as export of services</strong> regardless of the end client's location, since Fiverr invoices clients directly.",
        "Registered freelancers can claim <strong>ITC on GST-eligible tool subscriptions</strong>, directly offsetting their output GST liability.",
        "GSTCalculator.me, TaxAdda's ITC optimiser, and the GSTN portal's LUT filing cover the three core freelancer GST needs \u2014 all free, no login required."
      ] },
      { type: "h2", text: "What Is the Best GST Tool for Indian Freelancers?" },
      { type: "p", text: `For most freelancers, the "best" tool isn't a single app \u2014 it's a small combination: a fast no-login calculator for everyday invoice math, an ITC tool for monthly credit set-off, and the GSTN portal itself for LUT filing if you serve foreign clients. The right combination depends on whether your work is domestic, export, or both.` },
      { type: "p", text: "The search for the <strong>best GST tool for freelancers in India</strong> reflects a very specific need: quick, accurate calculation for service invoices, without the overhead of accounting software. Whether you're a developer in Bangalore billing a startup, a content writer in Delhi invoicing a corporate, or a designer in Pune quoting a foreign client \u2014 the GST calculation principles are the same, but the rate and treatment differ based on client type, location, and your own registration status." },
      { type: "h2", text: "GST for Indian Freelancers: The Rate That Applies to Your Services" },
      { type: "p", text: "The standard GST rate for most freelance services in India is <strong>18%</strong>. This applies to professional, technical, and digital services including software development, content writing, graphic design, digital marketing, consulting, legal services, accounting, and web design \u2014 all classified under SAC 9983 (Other Professional, Technical, and Business Services)." },
      { type: "statGrid", items: [
        { n: "18%", l: "Standard GST rate for developer, designer, and content creator services (SAC 9983)" },
        { n: "5%", l: "GST rate for e-books and electronically supplied content (OIDAR services)" },
        { n: "0%", l: "Zero-rated GST for export of services when LUT is filed and payment is in foreign currency" }
      ] },
      { type: "p", text: "Most freelancers \u2014 whether they're working for domestic Indian clients or foreign companies \u2014 apply 18% GST as the default rate. However, exceptions exist. Additionally, your registration status and annual turnover determine whether you're required to charge GST at all." },
      { type: "h3", text: "GST Registration Threshold for Freelancers" },
      { type: "p", text: "GST registration is mandatory for freelancers when annual service turnover exceeds \u20B920 lakh (\u20B910 lakh in special category states like Uttarakhand, Himachal Pradesh, and the northeastern states). Below this threshold, registration is optional \u2014 but voluntary registration allows you to claim input tax credit on your business expenses and issue GST invoices to corporate clients who need them for their own ITC." },
      { type: "h2", text: "GST Calculator for Freelancers: Domestic vs Export Clients \u2014 What Changes?" },
      { type: "p", text: "The most common source of GST confusion for Indian freelancers is the domestic vs. export distinction. The treatment differs significantly, and getting it wrong means either charging GST you shouldn't or missing a legitimate zero-rating you're entitled to." },
      { type: "table", headers: ["Client Type", "GST Rate", "What You Charge", "Key Condition"], rows: [
        ["Domestic Indian client (same state)", "18% (9% CGST + 9% SGST)", "Add GST to invoice", "You're GST-registered"],
        ["Domestic Indian client (different state)", "18% IGST", "Add IGST to invoice", "You're GST-registered"],
        ["Foreign client \u2014 paid in foreign currency", "0% (Zero-rated export)", "No GST on invoice", "File LUT annually + receive payment in foreign currency"],
        ["Foreign client \u2014 paid via Indian platform", "18% (treated as domestic)", "Add GST to invoice", "Payment is in INR, not foreign currency"],
        ["E-books / digital content (OIDAR)", "5%", "Add 5% GST to invoice", "Electronically supplied content only"]
      ] },
      { type: "warn", html: "<strong>\u26A0\uFE0F Important for Upwork/Fiverr freelancers:</strong> If you work through Fiverr, Fiverr raises invoices directly to end clients in its own name. Your income from Fiverr is treated as export of services regardless of where the end client is." },
      { type: "h2", text: "How to Calculate GST on a Freelance Invoice \u2014 With Worked Examples" },
      { type: "p", text: `The calculation for a domestic freelance invoice is straightforward. Use <a href="https://gstcalculator.me">GSTCalculator.me</a> to get the result instantly \u2014 but here's the formula so you understand exactly what's happening.` },
      { type: "formula", title: "Standard freelance invoice \u2014 domestic Indian client, same state", code: "Service Fee (base)  = \u20B950,000\nGST @ 18%           = \u20B950,000 \xD7 18 \xF7 100 = \u20B99,000\nCGST (9%)           = \u20B94,500\nSGST (9%)           = \u20B94,500\nTotal Invoice Value = \u20B959,000" },
      { type: "h3", text: "A Real Freelancer's GST Invoice \u2014 What It Should Look Like" },
      { type: "invoiceFields", items: [
        { title: "Service Description", text: "Website Development (SAC: 998314)" },
        { title: "Place of Supply", text: "Maharashtra (same state \u2014 CGST + SGST)" },
        { title: "Taxable Value", text: "\u20B975,000.00" },
        { title: "CGST @ 9%", text: "\u20B96,750.00" },
        { title: "SGST @ 9%", text: "\u20B96,750.00" },
        { title: "Total Invoice Amount", text: "\u20B988,500.00" }
      ] },
      { type: "p", text: `Every GST-compliant freelance invoice must include your GSTIN, the client's GSTIN (for B2B), SAC code for your service, invoice number, date, taxable value, GST components, and place of supply. To get the exact CGST/SGST split for any invoice amount, enter your figure directly at <a href="https://gstcalculator.me">GSTCalculator.me</a>.` },
      { type: "h2", text: "ITC for Indian Freelancers: Which Tool Subscriptions Can You Claim?" },
      { type: "p", text: "Input Tax Credit is one of the most underused benefits for registered freelancers. If you're under the regular GST scheme, you can claim ITC on any business expense where the vendor has charged GST and filed their own returns. This directly reduces your monthly GST cash outflow." },
      { type: "h3", text: "ITC Claimable vs Not Claimable" },
      { type: "highlight", html: "<strong>ITC example for a freelance developer:</strong> If you pay \u20B918,000/month in GST-eligible tool subscriptions (Adobe, GitHub, coworking, etc.), and collect \u20B918,000 GST from a domestic client on a \u20B91,00,000 invoice \u2014 your net GST cash outflow is \u20B90. The ITC offsets your output liability completely. This is a real benefit that most freelancers leave unclaimed." },
      { type: "h2", text: "Best Free GST Calculator Tools for Indian Freelancers \u2014 Ranked" },
      { type: "p", text: "Three tools stand out for freelancer-specific GST needs. The right choice depends on what you're calculating: a quick invoice amount, a monthly ITC set-off, or an export scenario." },
      { type: "p", text: "<strong>#1 GSTCalculator.me \u2014 Best for Daily Invoice Calculations:</strong> The fastest way to get CGST + SGST or IGST for any invoice amount at 18% (or any other slab). No login, no account, no upsell. Works in under 2 seconds on mobile. Perfect for every quote, every invoice cross-check, and every client negotiation where you need an immediate number." },
      { type: "p", text: "<strong>#2 TaxAdda ITC Optimiser \u2014 Best for Monthly GST Set-Off:</strong> Once you've filed GSTR-1 and are preparing GSTR-3B, TaxAdda's free ITC optimiser helps you apply your accumulated credit in the correct Rule 88A order \u2014 IGST credit first, then CGST and SGST separately. No login required." },
      { type: "p", text: "<strong>#3 GSTN Portal LUT Filing \u2014 For Export-of-Services Freelancers:</strong> If you work with foreign clients and want to invoice at 0% GST (export of services), you need to file a Letter of Undertaking (LUT) annually on gst.gov.in. This is not a calculator tool, but it's the key workflow step that enables zero-rated invoicing." },
      { type: "table", headers: ["Tool", "Best For", "Login Required", "Cost"], rows: [
        ["GSTCalculator.me", "Daily invoice & quote calculations", "No", "Free"],
        ["TaxAdda ITC Optimiser", "Monthly GST set-off (Rule 88A)", "No", "Free"],
        ["GSTN Portal (LUT Filing)", "Zero-rated export invoicing", "Yes (GSTIN login)", "Free"]
      ] },
      { type: "statGrid", items: [
        { n: "18%", l: "Standard GST rate on most Indian freelance services \u2014 applies to 95%+ of freelancers" },
        { n: "\u20B920L", l: "Annual turnover threshold above which GST registration is mandatory for freelancers" },
        { n: "0%", l: "GST rate on export of services when LUT is filed and payment received in foreign currency" }
      ] },
      { type: "h2", text: "Common GST Mistakes Indian Freelancers Make \u2014 And How to Avoid Them" },
      { type: "p", text: "Understanding the most frequent errors saves money and prevents compliance notices. Each one is easily avoidable with the right tools and workflow." },
      { type: "h3", text: "Not Filing LUT for Foreign Client Work" },
      { type: "p", text: 'Freelancers working with US, UK, or other international clients often charge 18% GST on their invoices "just to be safe." In most cases, this is unnecessary and creates a refund claim process. If you meet the export conditions \u2014 client outside India, payment in convertible foreign currency, you in India \u2014 file an LUT at the start of the financial year and invoice at 0%. This is simpler and improves your cash flow significantly.' },
      { type: "p", text: `For a broader look at the compliance platforms available alongside your calculation tool, see our <a href="/blog/cleartax-vs-zoho-vs-vakilsearch-gst">ClearTax vs Zoho vs VakilSearch comparison</a>. For CA-specific tool recommendations if you're working with an accountant, see our <a href="/blog/gst-calculator-for-accountants-india">best GST calculators for accountants guide</a>.` },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal (gst.gov.in)" },
      { type: "h2", text: "Best GST Tool for Freelancers \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "What GST rate applies to most freelance services in India?", a: "18%, under SAC 9983 (Other Professional, Technical, and Business Services) \u2014 this covers developers, designers, writers, and consultants." },
        { q: "Do I need to charge GST on invoices to foreign clients?", a: "No, if you meet export conditions \u2014 client outside India, payment in convertible foreign currency, and you have filed an LUT \u2014 the invoice is zero-rated at 0% GST." },
        { q: "When is GST registration mandatory for a freelancer?", a: "When annual service turnover exceeds \u20B920 lakh (\u20B910 lakh in special category states like Uttarakhand, Himachal Pradesh, and the northeastern states)." },
        { q: "Can freelancers claim ITC on tool subscriptions?", a: "Yes \u2014 registered freelancers can claim Input Tax Credit on GST-eligible business expenses, such as software subscriptions, directly reducing their monthly GST cash outflow." }
      ] },
      { type: "cta", title: "Calculate Your Freelance Invoice GST Instantly", text: "Enter your service fee, select 18%, toggle intra-state or inter-state \u2014 get CGST + SGST or IGST in under 2 seconds. No account needed." }
    ]
  },
  {
    slug: "cleartax-gstr-3b-filing-issues",
    title: "ClearTax GSTR-3B Not Submitting? 6 Fixes + a Backup Tool That Always Works",
    description: "ClearTax GSTR-3B not submitting? These 6 fixes cover every common cause \u2014 expired data, OTP loops, hard-lock errors, DSC failures, and more. Plus a backup tool.",
    category: "Troubleshooting",
    readTime: "11 min",
    date: "2025-05-13",
    updated: "2026-06-25",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "ClearTax GSTR-3B filing failures follow predictable patterns. Most are not bugs \u2014 they're missed procedural steps, expired data sessions, or the July 2025 hard-lock change that caught thousands of filers off-guard. This guide covers all six root causes with exact fixes, ranked from most common to most complex." },
      { type: "tldr", items: [
        "ClearTax GSTR-3B submission failures fall into <strong>6 distinct root causes</strong> \u2014 most are resolvable in under ten minutes.",
        "The <strong>July 2025 hard-lock rule</strong> made Table 3 values non-editable in GSTR-3B once auto-populated from GSTR-1 \u2014 corrections now require filing a GSTR-1A amendment first.",
        "Late filing carries <strong>\u20B950/day late fee</strong> plus 18% p.a. interest, and a <strong>3-year hard deadline</strong> (effective August 2025) permanently blocks very old returns.",
        "When ClearTax itself is the bottleneck near a deadline, filing directly on <strong>gst.gov.in</strong> is always available as a fallback."
      ] },
      { type: "warn", html: "<strong>\u23F0 Deadline pressure? Calculate GST while you troubleshoot.</strong> GSTCalculator.me works instantly \u2014 no login, no subscription, no ClearTax dependency." },
      { type: "h2", text: "Why Is ClearTax GSTR-3B Not Submitting?" },
      { type: "p", text: "GSTR-3B submission failures on ClearTax almost always trace back to one of six causes: expired session data, a skipped liability confirmation step, OTP delivery problems, a duplicate filing request, the July 2025 Table 3 hard-lock, or a DSC authentication failure. None of these are typically platform bugs \u2014 they're procedural steps or GST portal-side conditions that ClearTax cannot bypass." },
      { type: "p", text: 'The search term "<strong>ClearTax GSTR-3B filing issues</strong>" spikes every month between the 18th and 20th \u2014 the days before the monthly GSTR-3B deadline when filing pressure is highest and platform errors hurt most. Most errors are resolvable in under ten minutes once you know the cause.' },
      { type: "highlight", html: "<strong>\u{1F4D8} July 2025 Rule Change: GSTR-3B Hard-Lock:</strong> From the July 2025 tax period onwards, Table 3 values in GSTR-3B auto-populated from GSTR-1, GSTR-1A, or IFF are now <strong>non-editable</strong> (hard-locked). If your GSTR-3B shows a mismatch between auto-populated outward supply figures and your books, you can no longer correct it directly in GSTR-3B." },
      { type: "h2", text: "The 6 Most Common ClearTax GSTR-3B Submission Failures \u2014 With Exact Fixes" },
      { type: "h3", text: 'Fix #1: Data Expired \u2014 "Information not saved properly, save each section again"' },
      { type: "p", text: "<strong>Cause:</strong> GSTR-3B data entered in ClearTax has a session expiry. If you entered invoice data, closed the browser or left the tab inactive for several hours, and then returned to offset liability, the entered data may have expired on the GST portal's side \u2014 even if ClearTax still shows it. This is the single most common GSTR-3B submission failure." },
      { type: "p", text: '<strong>Fix:</strong> Navigate to the GSTR-3B return page. Do not click "Offset Liability" yet. First, click <strong>"Save GSTR-3B"</strong> on each section \u2014 outward supplies, ITC, and payment. Wait for the confirmation message "GSTR-3B details saved successfully" on each section. Only then click "Make Payment / Proceed to File."' },
      { type: "h3", text: 'Fix #2: Liability Confirmation Not Completed \u2014 "Proceed to File" Button Greyed Out' },
      { type: "p", text: '<strong>Cause:</strong> The GST portal added a mandatory liability confirmation step \u2014 reviewing and explicitly confirming the CGST/SGST/IGST liability breakup \u2014 that many filers skip. The "Proceed to File" button remains disabled until this confirmation is explicitly clicked.' },
      { type: "p", text: '<strong>Fix:</strong> Go to the <strong>Tax Liability tab</strong> within GSTR-3B. Scroll through the full liability breakdown \u2014 CGST, SGST, IGST, and cess. At the bottom, look for a <strong>"Confirm"</strong> or <strong>"I agree to the above tax liability"</strong> checkbox or button. Click it. Save the section. The "Proceed to File" button should now become active.' },
      { type: "h3", text: 'Fix #3: OTP Not Received or Expired \u2014 "OTP entered is incorrect or expired"' },
      { type: "p", text: "<strong>Cause:</strong> GSTR-3B requires OTP verification via the GST portal's registered mobile number as part of the EVC (Electronic Verification Code) filing method. OTP delivery fails due to SMS aggregator delays, blocked promotional SMS settings, or the 10-minute OTP expiry window. Multiple OTP requests in quick succession also lock the OTP for a period." },
      { type: "p", text: `<strong>Fix:</strong> Wait at least 5 minutes before requesting a new OTP \u2014 multiple rapid requests are ignored by the portal. Toggle Airplane Mode off and on to reset the SMS connection. If the OTP still doesn't arrive, use the <strong>"Resend OTP"</strong> option and select email delivery instead. Alternatively, if you have a valid DSC, switch to DSC-based filing to bypass the OTP entirely.` },
      { type: "h3", text: 'Fix #4: ITC Mismatch \u2014 "Previous GSTR-3B filing request still in progress"' },
      { type: "p", text: `<strong>Cause:</strong> There are two separate issues behind this error message. First, a duplicate submission attempt \u2014 you clicked "File" twice within 10 minutes, creating two queued requests. Second, a cash/credit ledger mismatch where ITC claimed doesn't match GSTR-2B data, causing the portal to flag the filing silently without a clear error.` },
      { type: "p", text: "<strong>Fix for duplicate submission:</strong> Wait exactly 10 minutes from the last attempt, then log out of ClearTax, clear browser cache, log back in, and retry. Do not click File again until the previous request shows a completed or failed status." },
      { type: "h3", text: 'Fix #5: Hard-Lock Error \u2014 "Table 3 values cannot be edited" (July 2025 Rule)' },
      { type: "p", text: "<strong>Cause:</strong> From July 2025 onwards, outward supply values in Table 3 of GSTR-3B are auto-populated from GSTR-1 and are no longer editable. If your GSTR-1 contains errors \u2014 wrong turnover figures, incorrect tax heads, missing invoices \u2014 you cannot fix them directly in GSTR-3B." },
      { type: "p", text: "<strong>Fix:</strong> You must correct the source data first. File a <strong>GSTR-1A</strong> (amendment return) for the affected period. GSTR-1A allows you to amend or add invoice details before GSTR-3B is filed for the same period. Once GSTR-1A is filed, the corrected values will auto-populate into Table 3 of your GSTR-3B within a few minutes." },
      { type: "h3", text: 'Fix #6: DSC Authentication Failed \u2014 "Authentication has failed at EMAS"' },
      { type: "p", text: "<strong>Cause:</strong> DSC (Digital Signature Certificate) filing fails due to expired certificates, a mismatch between the DSC and the signatory's PAN registered on the GST portal, or missing/outdated emSigner software on the filing computer." },
      { type: "p", text: "<strong>Fix:</strong> First, verify your DSC hasn't expired \u2014 open your DSC token's ePass2003 or Safenet client and check the certificate validity date. Second, ensure the authorised signatory's PAN on the GST portal matches the PAN on the DSC. Third, download and reinstall the latest <strong>emSigner utility</strong> from the GST portal's Downloads section \u2014 outdated emSigner versions break with portal updates." },
      { type: "h2", text: "ClearTax GSTR-3B Errors vs Government Portal: When to Switch" },
      { type: "p", text: "ClearTax adds value through reconciliation tools and bulk processing \u2014 but when the platform itself is the source of friction near a deadline, the government portal is always available as a direct fallback. Understanding when each is appropriate saves hours of troubleshooting." },
      { type: "warn", html: "<strong>\u26A0\uFE0F 3-Year Hard Deadline (Effective August 2025):</strong> GSTR-3B returns cannot be filed after three years from their original due date. Returns due before August 2022 were permanently blocked from August 2025." },
      { type: "h2", text: "What Are the GSTR-3B Filing Deadlines and Penalties in 2025\u201326?" },
      { type: "p", text: "Understanding the penalty structure gives urgency to resolving ClearTax errors quickly. <strong>ClearTax GSTR-3B filing issues</strong> that persist past the deadline create real financial consequences, not just compliance risk." },
      { type: "table", headers: ["Taxpayer Category", "Monthly Due Date", "Late Fee", "Interest"], rows: [
        ["Monthly filer (turnover >\u20B95 crore)", "20th of next month", "\u20B950/day (nil: \u20B920/day)", "18% p.a. on tax due"],
        ["Monthly filer (turnover \u20B91.5\u20135 crore)", "20th of next month", "\u20B950/day (nil: \u20B920/day)", "18% p.a. on tax due"],
        ["Quarterly QRMP filer \u2014 Category A states", "22nd of month after quarter", "\u20B950/day (nil: \u20B920/day)", "18% p.a. on tax due"],
        ["Quarterly QRMP filer \u2014 Category B states", "24th of month after quarter", "\u20B950/day (nil: \u20B920/day)", "18% p.a. on tax due"]
      ] },
      { type: "statGrid", items: [
        { n: "20th", l: "Monthly GSTR-3B deadline for most filers \u2014 the date ClearTax errors hurt most" },
        { n: "\u20B950", l: "Per-day late fee for GSTR-3B \u2014 plus 18% p.a. interest on unpaid tax" },
        { n: "3 yrs", l: "Hard deadline after which GSTR-3B cannot be filed \u2014 active from August 2025" }
      ] },
      { type: "h2", text: "How to File GSTR-3B Directly on the GST Portal (Backup Method)" },
      { type: "p", text: "If ClearTax is unavailable, your subscription has expired, or you're hitting a platform-specific error that the fixes above haven't resolved, the government portal is your reliable fallback. Here's the fastest path to filing directly." },
      { type: "steps", items: [
        "Log in at gst.gov.in using your GSTIN and password. Complete OTP verification on your registered mobile.",
        "Navigate to Services \u2192 Returns \u2192 Returns Dashboard. Select the Financial Year and Return Filing Period.",
        "Click on GSTR-3B. If a draft exists from a previous session, it will load automatically.",
        "Fill Section 4 (ITC). Refer to your GSTR-2B for eligible ITC. Do not claim more than GSTR-2B shows.",
        "Confirm tax liability in Section 6. Check all heads \u2014 IGST, CGST, SGST. Click Confirm.",
        "Offset liability using available ITC. Pay any balance in cash via challan.",
        "Proceed to File. Select EVC (OTP) or DSC. Enter OTP received on registered mobile or use DSC token.",
        "Download the ARN (Acknowledgement Reference Number). This is your proof of filing. Save it immediately."
      ] },
      { type: "highlight", html: `<strong>The practical checklist for every GSTR-3B filing:</strong> (1) Ensure GSTR-1 for the same period is filed and Table 3 values are correct before filing GSTR-3B. (2) Save each section of GSTR-3B explicitly \u2014 don't assume auto-save. (3) Confirm liability before clicking "Proceed to File." (4) Complete the offset step fully \u2014 including cash payment if your ITC is insufficient. (5) Download the ARN immediately after successful filing.` },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal (gst.gov.in)" },
      { type: "h2", text: "ClearTax GSTR-3B Filing Issues \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Why does ClearTax say GSTR-3B data wasn't saved properly?", a: `GSTR-3B data has a session expiry on the GST portal's side. Navigate to the return page and click "Save GSTR-3B" on each section again before proceeding to offset liability.` },
        { q: "What is the July 2025 GSTR-3B hard-lock rule?", a: "From the July 2025 tax period, Table 3 values auto-populated from GSTR-1, GSTR-1A, or IFF are non-editable in GSTR-3B. Errors must be corrected by filing a GSTR-1A amendment first." },
        { q: "What happens if I miss the GSTR-3B deadline?", a: "You incur a \u20B950/day late fee (\u20B920/day for nil returns) plus 18% p.a. interest on unpaid tax. Returns also cannot be filed more than 3 years after their original due date, effective August 2025." },
        { q: "Can I file GSTR-3B if ClearTax is unavailable?", a: "Yes \u2014 you can file directly on gst.gov.in using your GSTIN and password, following the same liability confirmation and offset steps." }
      ] },
      { type: "cta", title: "Need GST Calculated While You Fix the Filing Issue?", text: "GSTCalculator.me gives you CGST + SGST + IGST instantly \u2014 no ClearTax login, no portal dependency, no subscription." }
    ]
  },
  {
    slug: "gst-taxadda-calculator-alternative",
    title: "TaxAdda GST Calculator: Free, No Login \u2014 All GST 2.0 Slabs (2026)",
    description: "Need a TaxAdda-style GST calculator? gstcalculator.me is faster, no login needed, all GST 2.0 slabs (5%, 18%, 40%), instant CGST/SGST/IGST. Free forever.",
    category: "Tools & Guides",
    readTime: "10 min",
    date: "2025-05-13",
    updated: "2026-12-18",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "TaxAdda has quietly built one of the most comprehensive free GST calculator suites in India \u2014 and most users only know about the basic one. Here's the full picture: what it does well, where it falls short, and when a purpose-built alternative serves you better." },
      { type: "tldr", items: [
        "TaxAdda offers <strong>6+ free calculators</strong> \u2014 basic GST, ITC optimiser, composition scheme, ecom profit, GSTIN validator, and late fee \u2014 all with no login.",
        "TaxAdda's <strong>ITC optimiser applies Rule 88A's correct set-off sequence</strong>, a genuinely valuable tool rarely available free elsewhere.",
        "TaxAdda's main weakness is <strong>page weight and load time</strong> on mobile, since it's part of a content-heavy platform rather than a tool-first interface.",
        "<strong>GSTCalculator.me wins on speed and mobile UX</strong>; TaxAdda wins on feature depth \u2014 the two are complementary, not competing."
      ] },
      { type: "h2", text: "Is TaxAdda a Good GST Calculator Alternative?" },
      { type: "p", text: "Yes, for users who need more than basic arithmetic \u2014 TaxAdda's suite includes specialist tools (ITC optimiser, composition scheme calculator, GSTIN validator) that most pure calculators don't offer. The trade-off is speed: TaxAdda's calculator lives on a content-heavy platform, so it loads more slowly than a tool built for a single purpose, particularly on mobile." },
      { type: "p", text: "The <strong>TaxAdda GST calculator</strong> sits on a dedicated subdomain and covers more than basic tax arithmetic. It's part of a broader ecosystem from TaxAdda \u2014 a Jaipur-based tax platform founded in 2011 \u2014 that also includes practice management software for CAs, GST return services for freelancers and ecom sellers, and a growing library of tax guides." },
      { type: "h2", text: "What the TaxAdda GST Calculator Actually Does: Full Feature Map" },
      { type: "p", text: "TaxAdda doesn't offer a single calculator \u2014 it offers a suite. Understanding the full toolkit helps you use the right tool for each situation, rather than defaulting to the basic calculator for tasks it wasn't designed for." },
      { type: "p", text: "<strong>\u{1F9EE} Basic GST Calculator:</strong> Enter any one of three values \u2014 amount without GST, amount with GST, or GST amount itself \u2014 plus select the rate. The tool calculates all three and displays CGST + SGST or IGST split. Supports 0%, 3%, 5%, 12%, 18%, 28%. No login required." },
      { type: "p", text: "<strong>\u{1F4CA} GST ITC Optimizer:</strong> Enter your output tax liability and available ITC across IGST, CGST, and SGST. The calculator applies the legally correct set-off sequence (Section 49A, 49B, Rule 88A) and shows you the optimal utilisation to minimise cash outflow." },
      { type: "p", text: "<strong>\u{1F3ED} Composition Scheme Calculator:</strong> For taxpayers under the GST Composition Scheme. Select business type (Manufacturer 1%, Trader 1%, Restaurant 5%, Services 6%) and enter turnover. Shows total GST payable with CGST + SGST split." },
      { type: "p", text: "<strong>\u{1F6D2} Amazon/Flipkart Profit + GST Tool:</strong> Specifically built for ecom sellers. Enter selling price, purchase cost, platform commission, and delivery charges. Calculates net profit, GST payable to government, and cash flow after ITC set-off." },
      { type: "p", text: "<strong>\u{1F50D} GSTIN Search & Validator:</strong> Search or validate any GSTIN \u2014 free and in bulk. Returns business name, address, and registration status from the GSTN server. Useful for verifying supplier GSTINs before invoice entry." },
      { type: "statGrid", items: [
        { n: "6+", l: "Distinct GST calculators in TaxAdda's free suite \u2014 most users only know one" },
        { n: "\u20B90", l: "Cost to use every calculator in TaxAdda's suite \u2014 forever, no account needed" },
        { n: "2011", l: "Year TaxAdda launched as a tax blog \u2014 one of India's longer-standing tax resources" }
      ] },
      { type: "h2", text: "TaxAdda GST Calculator vs GSTCalculator.me: Head-to-Head" },
      { type: "p", text: "Both tools are free, both require no login, and both correctly calculate CGST, SGST, and IGST. However, they're built for different primary workflows. Here's where each one wins." },
      { type: "p", text: "<strong>Speed (Calculation):</strong> GSTCalculator.me delivers results in under 2 seconds on mobile, with a tool-first interface. TaxAdda's basic calculator is accurate but loads as part of a content-heavy site, making it noticeably slower on slow connections (common in tier-2 and tier-3 Indian cities)." },
      { type: "p", text: "<strong>UI Simplicity:</strong> GSTCalculator.me has a two-field, minimalist design that requires zero cognitive load \u2014 just type and go. TaxAdda's three-input design (amount, rate, inclusive/exclusive) is smart but requires slightly more visual parsing." },
      { type: "p", text: "<strong>Mobile Experience:</strong> GSTCalculator.me is fully optimised for mobile devices with responsive design that works at any screen size. TaxAdda's calculator works on mobile but feels designed for desktop first." },
      { type: "p", text: '<strong>Tool Depth / Suite:</strong> TaxAdda offers six distinct calculators (basic, ITC optimiser, composition, ecom, GSTIN validator, late fee). GSTCalculator.me has two: the instant CGST/SGST/IGST calculator across all slabs, and a <a href="/gst-late-fee-calculator/">late fee and interest calculator for GSTR-3B and GSTR-1</a>.' },
      { type: "p", text: "<strong>ITC Optimiser:</strong> TaxAdda includes this \u2014 a genuinely valuable tool that applies Rule 88A correctly. GSTCalculator.me does not include this feature." },
      { type: "p", text: "<strong>Ecom Profit Tool:</strong> TaxAdda has one built for Amazon/Flipkart sellers. GSTCalculator.me does not." },
      { type: "table", headers: ["Factor", "GSTCalculator.me", "TaxAdda"], rows: [
        ["Speed (mobile)", "Under 2 seconds", "Slower on tier-2/3 connections"],
        ["UI simplicity", "Two-field, minimal", "Three-input, smart but denser"],
        ["Mobile optimisation", "Fully responsive", "Desktop-first feel"],
        ["Tool depth", "Calculation only", "6+ calculators (ITC, composition, ecom, GSTIN)"],
        ["ITC optimiser", "Not included", "Included (Rule 88A compliant)"],
        ["Ecom profit tool", "Not included", "Included (Amazon/Flipkart)"],
        ["Login required", "Never", "Never"]
      ] },
      { type: "h2", text: "TaxAdda's Hidden Strengths: The Calculators Most Users Miss" },
      { type: "p", text: "The basic GST calculator at TaxAdda draws most of the search traffic \u2014 but it's arguably the least distinctive tool in the suite. Two calculators in particular stand out as genuinely valuable and rarely available elsewhere for free." },
      { type: "h3", text: "The ITC Optimiser \u2014 A Tool Every GST Filer Should Know" },
      { type: "p", text: "Input Tax Credit set-off rules changed significantly with Section 49A and 49B of the CGST Act, and Rule 88A. Many businesses still use the old set-off method \u2014 and end up with an unbalanced CGST/SGST credit position that requires unnecessary cash outflow. TaxAdda's ITC optimiser applies the current rules correctly." },
      { type: "formula", title: "Correct ITC set-off order under Rule 88A (current law):", code: "Step 1: IGST credit \u2192 set off against IGST liability first\nStep 2: Remaining IGST credit \u2192 set off against CGST or SGST (choose strategically)\nStep 3: CGST credit \u2192 set off against CGST liability only\nStep 4: SGST credit \u2192 set off against SGST liability only" },
      { type: "p", text: "Consequently, businesses with large IGST credit balances \u2014 common for exporters, or businesses with significant inter-state purchases \u2014 can reduce their monthly cash outflow materially by applying the correct set-off. This single tool is worth bookmarking even if you use a different calculator for day-to-day arithmetic." },
      { type: "h3", text: "The Amazon / Flipkart Profit + GST Tool" },
      { type: "p", text: "For ecom sellers on Amazon, Flipkart, or Meesho, GST calculation is intertwined with margin analysis. Specifically, the platform commission, delivery charges, and TCS all affect your net GST liability. TaxAdda's ecom calculator handles this holistically \u2014 enter selling price, purchase cost, commissions, and delivery charges, and it shows you both your profit and the net GST payable after ITC set-off. This is a niche but genuinely well-designed tool." },
      { type: "h2", text: "Where TaxAdda GST Calculator Falls Short for Daily Use" },
      { type: "p", text: "TaxAdda's suite depth is impressive. However, depth comes with trade-offs that matter for everyday calculation workflows." },
      { type: "p", text: "The primary issue is page weight and load time. TaxAdda's calculator subdomain is part of a content-heavy platform. Even though the calculator itself is functional, getting to a result takes noticeably longer than a tool-first interface. On a slow mobile connection \u2014 common in tier-2 and tier-3 Indian cities \u2014 this matters." },
      { type: "p", text: "Additionally, the basic calculator UI feels dated compared to modern alternatives. The three-input design is smart, but the visual presentation requires more cognitive load than a clean two-field interface. For a CA doing twenty calculations per day, this friction compounds." },
      { type: "highlight", html: `<strong>Bottom line:</strong> TaxAdda is one of India's most underrated free GST tool suites. Its ITC optimiser and ecom calculator are genuinely excellent. For pure calculation speed on mobile, <a href="https://gstcalculator.me">GSTCalculator.me</a> is the faster daily driver \u2014 and the two tools complement each other perfectly.` },
      { type: "p", text: `If you're comparing TaxAdda against paid platforms like ClearTax, see our <a href="/blog/cleartax-vs-taxadda-gst-calculator">ClearTax vs TaxAdda comparison</a>. For a broader look across Zoho, ClearTax, and standalone tools, the <a href="/blog/zoho-gst-calculator-alternative">Zoho GST calculator alternative guide</a> is a good starting point.` },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal (gst.gov.in)" },
      { type: "h2", text: "TaxAdda GST Calculator Alternative \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Does TaxAdda's calculator suite require login?", a: "No \u2014 none of TaxAdda's six calculators, including the ITC optimiser and GSTIN validator, require an account or login." },
        { q: "What does TaxAdda's ITC optimiser do that a basic calculator doesn't?", a: "It applies the legally correct set-off sequence under Section 49A, 49B, and Rule 88A \u2014 IGST credit first, then CGST and SGST separately \u2014 minimising cash outflow for businesses with accumulated credit." },
        { q: "Why is TaxAdda slower than GSTCalculator.me on mobile?", a: "TaxAdda's calculator is part of a content-heavy platform rather than a tool-first interface, which adds load time, particularly on slower tier-2/3 city connections." },
        { q: "Can I use both TaxAdda and GSTCalculator.me together?", a: "Yes \u2014 they're designed to be complementary. Use GSTCalculator.me for fast daily arithmetic and TaxAdda for ITC optimisation, composition scheme, or ecom profit calculations." },
        { q: "Has TaxAdda updated for GST 2.0 new slabs (5%, 18%, 40%)?", a: "TaxAdda has updated for the new GST 2.0 rate structure effective September 22, 2025. Always verify your specific item's rate at cbic.gov.in before filing." }
      ] },
      { type: "cta", title: "The Fastest Way to Calculate GST \u2014 No Account, No Friction", text: "While TaxAdda excels at depth, GSTCalculator.me excels at speed. Get your CGST, SGST, and IGST split in under two seconds \u2014 free, on any device, forever." }
    ]
  },
  {
    slug: "zoho-books-gst-calculator-login-required",
    title: "Zoho GST Calculator Login Required? Free No-Login Alternative (2026)",
    description: "Zoho's GST calculator needs login for anything useful. gstcalculator.me is 100% free \u2014 no account, no OTP, instant CGST/SGST/IGST for all current slabs.",
    category: "Tools & Guides",
    readTime: "8 min",
    date: "2025-05-13",
    updated: "2026-07-17",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "The short answer is: Zoho's basic three-field calculator doesn't require login. But virtually everything useful beyond it does \u2014 and the login requirement is baked into Zoho's product design by intention, not oversight. Here's the complete picture, plus three tools that never ask for an account." },
      { type: "tldr", items: [
        "Zoho operates GST tools across <strong>3 tiers</strong> \u2014 a no-login basic calculator, a login-required free Books plan, and paid plans for the full GST suite.",
        "The login requirement exists because Zoho's GST tools are <strong>integrated into Zoho Books</strong>, which must store GSTIN, invoices, and filing status \u2014 not because the calculation itself needs an account.",
        "<strong>3 tools \u2014 GSTCalculator.me, TaxAdda, and Tally Solutions \u2014 never require login</strong> for any feature.",
        "Even after Zoho Books signup, sessions expire regularly, requiring repeated OTP re-verification on mobile."
      ] },
      { type: "h2", text: "Does Zoho GST Calculator Really Require Login?" },
      { type: "p", text: "Only partially. Zoho's standalone three-field calculator \u2014 amount, GST rate, inclusive/exclusive \u2014 works with no login at all. The login requirement kicks in the moment you want anything beyond that single calculation: saving a result, validating a GSTIN, generating an invoice, or filing a return. Those all sit inside Zoho Books, which requires account creation regardless of which plan you choose." },
      { type: "p", text: "This distinction matters enormously in practice. If you want to calculate \u20B950,000 at 18% GST right now, Zoho's basic calculator works without a login. However, the moment your workflow involves anything more \u2014 generating a compliant invoice, checking a GSTIN, or filing a return \u2014 you're inside Zoho's account-gated ecosystem." },
      { type: "h2", text: "Exactly Where Zoho's Login Gate Sits: A Level-by-Level Breakdown" },
      { type: "p", text: "Zoho operates GST tools across three distinct tiers. Understanding which tier you're in determines whether you'll hit a login wall \u2014 and how deep into the Zoho ecosystem you're being pulled." },
      { type: "h3", text: "Tier 1: Zoho's Free Calculator Page \u2014 No Login at All" },
      { type: "p", text: "The three-field form: amount, GST rate, inclusive/exclusive toggle. Returns net price, GST amount, and CGST/SGST or IGST split. Completely open \u2014 no cookies tracked beyond standard analytics, no account prompt on the calculation itself. This is the full extent of Zoho's no-login GST experience." },
      { type: "h3", text: "Tier 2: Zoho Books Free Plan \u2014 Login Required" },
      { type: "p", text: "Requires creating a Zoho account, verifying your email, setting up an organisation, and entering your GSTIN. Once set up: GST-compliant invoicing (up to 1,000/year), basic reports, bank reconciliation via statement upload. No GSTR filing, no auto bank feeds, no multi-GSTIN. The signup process takes 10\u201315 minutes the first time." },
      { type: "h3", text: "Tier 3: Zoho Books Paid Plans \u2014 Full GST Suite" },
      { type: "p", text: "Direct GSTR-1 and GSTR-3B filing, automated bank feeds, ITC reconciliation, e-invoicing (Professional plan+), e-way bill generation, multi-GSTIN support, and TDS management. Every feature is behind a paid subscription with login, OTP authentication, and GSTN portal connection setup required." },
      { type: "statGrid", items: [
        { n: "3", l: "Fields in Zoho's no-login calculator \u2014 amount, rate, inclusive/exclusive" },
        { n: "10\u201315", l: "Minutes to set up a Zoho Books free account before you can do anything useful" },
        { n: "\u20B9899", l: "Monthly cost when you need GSTR filing \u2014 the first real paywall after the free plan" }
      ] },
      { type: "h2", text: "Why Does Zoho Require Login for GST Features \u2014 Is It Really Necessary?" },
      { type: "p", text: "The login requirement isn't a technical necessity for a GST calculation. The formula is public law \u2014 anyone can apply it without an account. Zoho requires login because its GST tools are deeply integrated into Zoho Books, a cloud accounting product that needs to store your GSTIN, invoice history, bank data, and filing status." },
      { type: "warn", html: "<strong>\u26A0\uFE0F The friction compounds over time.</strong> Even after setting up a Zoho Books account, sessions expire regularly. Users on mobile report being re-prompted for OTP every few days. Each re-login takes 2\u20135 minutes \u2014 small individually, but significant across a typical month of daily GST use." },
      { type: "h2", text: "3 GST Calculators That Don't Require Login \u2014 Ever" },
      { type: "p", text: "If you want to calculate GST without creating an account, entering your email, or receiving an OTP, these three tools deliver precisely that. None of them will ever ask for a login, for any feature." },
      { type: "p", text: `<strong>#1 GSTCalculator.me \u2014 Fastest, No Account, No Friction</strong> Purpose-built for instant GST calculation with zero overhead. Enter your amount, pick your slab \u2014 CGST + SGST or IGST result in under two seconds. No account, no email, no OTP, no setup. Works identically on desktop and mobile. Supports all current GST 2.0 slabs (0%, 5%, 18%, 40%) with both inclusive and exclusive modes. For a full comparison of why Zoho's free tier still falls short, see our <a href="/blog/is-zoho-gst-calculator-free">Is Zoho GST calculator free?</a> breakdown.` },
      { type: "p", text: `<strong>#2 TaxAdda Calculator Suite \u2014 No Login, Deeper Tools</strong> TaxAdda's entire calculator subdomain is completely free and requires no account for any tool \u2014 including the basic GST calculator, ITC optimiser, composition scheme calculator, GSTIN validator, and Amazon/Flipkart profit calculator. See our <a href="/blog/gst-taxadda-calculator-alternative">TaxAdda GST calculator alternative guide</a> for the full feature comparison.` },
      { type: "p", text: "<strong>#3 Tally Solutions GST Calculator \u2014 No Login, Clean UI</strong> Tally's free online GST calculator handles standard calculations cleanly with no account required. Includes a well-explained ITC mechanics guide and formula reference. Best used by businesses already familiar with TallyPrime who want a web-based calculator from a trusted brand." },
      { type: "h2", text: "Zoho GST Calculator Login Required vs No-Login Tools: Feature Comparison" },
      { type: "p", text: "For users who want to see exactly how the login-required experience compares to no-login alternatives across specific features, this table captures the full picture." },
      { type: "table", headers: ["Feature", "Zoho (No Login)", "Zoho (Free Account)", "GSTCalculator.me"], rows: [
        ["Basic GST calculation", "\u2713 Yes", "\u2713 Yes", "\u2713 Yes \u2014 faster"],
        ["CGST + SGST / IGST split", "\u2713 Yes", "\u2713 Yes", "\u2713 Yes"],
        ["Inclusive / exclusive toggle", "\u2713 Yes", "\u2713 Yes", "\u2713 Yes"],
        ["No account required", "\u2713 Yes (basic only)", "\u2717 Account needed", "\u2713 Always"],
        ["Result under 2 seconds", "\u2713 Yes", "Depends on session", "\u2713 Yes"],
        ["GST invoice generation", "\u2717 Requires login", "\u2713 Yes (1,000/yr)", "\u2717 Not included"],
        ["GSTR-1 / GSTR-3B filing", "\u2717 No", "\u2717 Paid plan only", "\u2717 Not included"]
      ] },
      { type: "highlight", html: `<strong>The practical verdict:</strong> Zoho's basic calculator is a useful no-login option for a quick one-off check. For anything recurring \u2014 daily invoice calculations, client quotes, margin checking \u2014 the login friction makes it the wrong daily tool. <a href="https://gstcalculator.me">GSTCalculator.me</a> eliminates that friction entirely, with no trade-off in accuracy.` },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal (gst.gov.in)" },
      { type: "h2", text: "Frequently Asked Questions: Zoho GST Login and Account Requirements" },
      { type: "faq", items: [
        { q: "Can I use Zoho's GST calculator without signing up for Zoho Books?", a: "Yes \u2014 the basic calculator at zoho.com/in/books/free-gst-calculator works without any account. You get three input fields and an immediate result. Any feature beyond that \u2014 invoicing, filing, GSTIN lookup \u2014 requires a Zoho account." },
        { q: "Does the Zoho Books free plan require a login every time?", a: "Yes. Zoho Books is a cloud application \u2014 every session requires authentication. Sessions typically last several days on trusted devices before requiring OTP re-verification." },
        { q: "Why does Zoho ask for my GSTIN and business details just to calculate GST?", a: "Zoho's free account setup configures a full accounting organisation, not just a calculator. The GSTIN is required to generate compliant invoices and connect to the GSTN portal for filing." },
        { q: "Does GSTCalculator.me ever require login or account creation?", a: "No \u2014 not for any feature, now or in the future. Enter your amount, pick your slab, get your result." }
      ] },
      { type: "cta", title: "No Login. No OTP. No Account. Just GST.", text: "GSTCalculator.me gives you instant CGST + SGST + IGST for any amount, any slab \u2014 free forever, on any device, with zero sign-up friction." }
    ]
  },
  {
    slug: "zoho-gst-calculator-alternative",
    title: "Zoho GST Calculator \u2014 Free Instant Alternative (No Login, No Zoho Account)",
    description: "Skip Zoho's login wall and \u20B9899/mo plan. Calculate GST free in your browser \u2014 all slabs (5%, 18%, 40%), CGST/SGST/IGST breakdown, results in seconds.",
    category: "Tools & Guides",
    readTime: "7 min",
    date: "2025-05-13",
    updated: "2026-08-18",
    author: "GST Calculator Team",
    body: [
      { type: "lead", text: "You opened Zoho's GST calculator for a quick tax figure. Suddenly you're staring at a login prompt and a pitch for Zoho Books. Sound familiar? For millions of Indian accountants, freelancers, and ecom sellers, that single moment of friction is one moment too many." },
      { type: "tldr", items: [
        "Zoho's free calculator handles <strong>3 basic inputs</strong> (amount, GST%, inclusive/exclusive) with no login \u2014 but it's a lead-generation page for paid Zoho Books.",
        "<strong>GSTCalculator.me has no login requirement at all</strong>, no upsell, and faster page load since it's tool-first rather than a marketing page.",
        "Zoho Books is worth using when you need <strong>automated GST filing, GSTIN-linked invoicing, e-way bills, and multi-user accounting</strong> \u2014 not for one-off calculations.",
        "For CAs, freelancers, and ecom sellers doing repeated daily calculations, a dedicated no-login tool eliminates the context-switching cost of Zoho's marketing funnel."
      ] },
      { type: "h2", text: "What Is the Best Zoho GST Calculator Alternative?" },
      { type: "p", text: "GSTCalculator.me is the most direct alternative for users who only need fast, accurate GST arithmetic without an account. It applies the same CGST/SGST/IGST formula correctly across all slabs, but with no login wall, no upsell interruptions, and a tool-first interface that loads faster than Zoho's marketing-driven calculator page." },
      { type: "p", text: "The <strong>Zoho GST calculator alternative</strong> question comes up constantly in CA forums, small business groups, and WhatsApp threads. Zoho built a perfectly functional tool \u2014 but wrapped it inside an ecosystem designed to upsell you on paid software. If all you need is a clean, fast, no-login GST calculation, there's a better option. This comparison breaks down exactly where each tool wins, where each falls short, and which one actually respects your time." },
      { type: "h2", text: "What Does Zoho's GST Calculator Actually Offer?" },
      { type: "p", text: "Zoho's free GST calculator is hosted under zoho.com/in/books \u2014 that URL placement tells you everything. It's a lead-generation tool for Zoho Books, their paid accounting suite. The calculator itself handles three inputs: amount, GST percentage, and inclusive vs. exclusive selection. That's it." },
      { type: "p", text: "For basic calculations, it gets the job done. However, the experience comes with a cost. Every visit puts you inside Zoho's marketing funnel. Moreover, full features \u2014 like GSTIN validation, invoice generation, and return filing \u2014 require signing up for Zoho Books. The free plan has limits on the number of invoices per year." },
      { type: "h3", text: "What Zoho's Calculator Handles Well" },
      { type: "p", text: "To be fair, Zoho covers the fundamentals. It correctly splits CGST and SGST for intra-state transactions, and handles IGST for inter-state supply. Additionally, the interface is clean and the math is accurate. If you're already a Zoho Books subscriber, there's obvious convenience in using a tool within the same ecosystem." },
      { type: "h2", text: "Zoho GST Calculator vs GSTCalculator.me: Side-by-Side Comparison" },
      { type: "p", text: "Here's how the two tools compare on the factors that matter most to Indian businesses, accountants, and ecom sellers. No login needed to view this table." },
      { type: "table", headers: ["Feature", "Zoho GST Calculator", "GSTCalculator.me"], rows: [
        ["Login required", "Yes (for full use)", "No \u2014 ever"],
        ["CGST / SGST split", "\u2713 Yes", "\u2713 Yes"],
        ["IGST (inter-state)", "\u2713 Yes", "\u2713 Yes"],
        ["All GST 2.0 slabs (0/5/18/40%)", "\u2713 Yes", "\u2713 Yes"],
        ["Instant results (no reload)", "Partial", "\u2713 Instant"],
        ["Upsell / ad interruptions", "Frequent upsell", "None"],
        ["Mobile experience", "Moderate", "\u2713 Optimised"],
        ["Speed (page load)", "Medium (marketing page)", "Fast (tool-first)"],
        ["Price", "Free basic / paid suite", "100% free"]
      ] },
      { type: "p", text: "For users who want to see exactly how the login-required experience compares to no-login alternatives across specific features, this table captures the full picture." },
      { type: "h2", text: "Is Zoho's Free GST Calculator Really Free? What the Fine Print Says" },
      { type: "p", text: "This is the question most users don't ask until they're mid-workflow. The basic three-field GST calculator on Zoho's website is genuinely free. You can enter an amount, pick a rate, and get a result without creating an account. Consequently, for a one-off calculation, it works fine." },
      { type: "p", text: "The problem surfaces when your needs grow even slightly. Want to validate a GSTIN? You need Zoho Books. Want to create an invoice from that calculation? Zoho Books again. Want to access saved calculations? You guessed it. In fact, Zoho's calculator page itself prominently promotes Zoho Books subscription plans \u2014 the free tool is essentially a landing page for their SaaS product." },
      { type: "statGrid", items: [
        { n: "\u20B90", l: "Cost to use GSTCalculator.me \u2014 forever, all features" },
        { n: "0", l: "Fields you need to fill before calculating \u2014 no account required" },
        { n: "4", l: "GST 2.0 slabs supported: 0%, 5%, 18%, 40%" },
        { n: "<2s", l: "Average time to get a full CGST + SGST + IGST result" }
      ] },
      { type: "h2", text: "Which Zoho GST Calculator Alternative Is Best for Indian Accountants & Freelancers?" },
      { type: "p", text: "The answer depends heavily on your use pattern. Here's a practical breakdown by user type." },
      { type: "h3", text: "If You're a CA or Accountant Processing Multiple Clients" },
      { type: "p", text: "Speed is everything. You're not doing one calculation \u2014 you're doing dozens per day across different clients, each with different GST slabs and transaction types. Furthermore, you need inclusive and exclusive calculations at your fingertips without toggling between tabs or logging in and out." },
      { type: "p", text: `For this use case, a dedicated, no-login tool like <a href="https://gstcalculator.me">GSTCalculator.me</a> becomes your tab that never closes. It handles CGST, SGST, and IGST correctly for every transaction type. In contrast, using Zoho's calculator means navigating a marketing page every single time \u2014 and that's a context-switching tax on your productivity.` },
      { type: "h3", text: "If You're an E-commerce Seller or Small Business Owner" },
      { type: "p", text: "For ecom sellers on Flipkart, Amazon, or Meesho, GST calculation is a daily task tied directly to pricing and margins. Specifically, getting the inclusive vs. exclusive calculation wrong can mean either undercharging customers or eroding your own margin. Additionally, many ecom sellers operate across state lines \u2014 so IGST vs. CGST/SGST distinctions matter practically, not just academically." },
      { type: "highlight", html: '<strong>Quick guide for ecom sellers:</strong> For orders within your home state, apply CGST + SGST (split equally). For orders to any other state or UT, apply IGST at the full rate. You can verify all of these calculations instantly at <a href="https://gstcalculator.me">GSTCalculator.me</a> \u2014 no account needed.' },
      { type: "h2", text: "When Should You Still Use Zoho for GST?" },
      { type: "p", text: "To be completely fair: Zoho Books is an excellent, full-featured GST accounting platform. If your business needs automated GST return filing, GSTIN-linked invoice generation, e-way bills, and multi-user accounting access \u2014 Zoho Books earns its subscription cost. The GST calculator is just the front door to a much deeper product." },
      { type: "p", text: "Nevertheless, if your need is purely to calculate GST for a quote, invoice check, or margin calculation, you're using a sports car to go to the local grocery store. It works. But it's overkill \u2014 and the parking process takes longer than the drive." },
      { type: "highlight", html: '<strong>Bottom line:</strong> Use Zoho Books if you need GST accounting software. Use <a href="https://gstcalculator.me">GSTCalculator.me</a> if you just need to calculate GST \u2014 fast, free, and without creating an account or wading through a sales funnel.' },
      { type: "sourceLink", href: "https://www.gst.gov.in/", label: "Official GST Portal (gst.gov.in)" },
      { type: "p", text: `For a deeper breakdown of exactly where Zoho's login walls kick in, see our <a href="/blog/zoho-books-gst-calculator-login-required">Zoho GST calculator login requirements guide</a>. If you want to understand whether the Zoho free tier is genuinely useful for your business size, <a href="/blog/is-zoho-gst-calculator-free">is Zoho GST calculator free</a> covers every tier in detail. And if you're running a restaurant or food business and need quick GST figures for billing, our <a href="/blog/gst-on-restaurants-food-india-2025/">GST on restaurant food guide</a> has the rate breakdown you need. For broader context on how India's multi-slab GST compares to single-rate VAT systems used in most other countries, see our <a href="/blog/gst-vs-vat-global-comparison-statistics">GST vs VAT global comparison</a> \u2014 55+ data points from OECD, IMF, and RBI. And if you want the background on the 0/5/18/40% slabs both calculators now use, our <a href="/blog/gst-2-0-reforms-india-2025">GST 2.0 reforms guide</a> covers the September 2025 rate restructuring in full.` },
      { type: "h2", text: "Zoho GST Calculator Alternative \u2014 Frequently Asked Questions" },
      { type: "faq", items: [
        { q: "Does Zoho's GST calculator require login?", a: "Only for full use \u2014 the basic three-field calculator works without login, but invoicing, GSTIN validation, and filing all require a Zoho account." },
        { q: "Is GSTCalculator.me really free with no hidden limits?", a: "Yes \u2014 it's 100% free with no account, no revenue cap, and no plan tiers, unlike Zoho which gates most features behind Zoho Books signup." },
        { q: "When should I still use Zoho Books instead of a calculator?", a: "When you need automated GST return filing, GSTIN-linked invoice generation, e-way bills, or multi-user accounting access \u2014 the calculator is just the entry point to that larger product." },
        { q: "Which tool is faster for CAs processing multiple clients daily?", a: "A dedicated no-login tool like GSTCalculator.me, since it avoids navigating Zoho's marketing page and login flow for every single calculation." }
      ] },
      { type: "cta", title: "Stop Logging In Just to Do a Tax Calculation", text: "GSTCalculator.me is built for Indian businesses, freelancers, and accountants who need instant, accurate GST figures \u2014 CGST, SGST, and IGST \u2014 without the friction." }
    ]
  }
];
var getPost = (slug) => POSTS.find((p) => p.slug === slug);

// src/pages/Blog.tsx
import { jsx as jsx13, jsxs as jsxs9 } from "react/jsx-runtime";
var Blog = () => {
  useEffect6(() => {
    clearJsonLdScripts();
    setPageSeo({
      title: "GST Blog \u2014 Guides, Rates & Compliance Tips | GST Calculator",
      description: "Practical GST guides for Indian businesses: how to calculate GST, slabs explained, CGST vs SGST vs IGST, and GST for freelancers.",
      path: "/blog",
      keywords: "GST blog India, GST guides, GST rate slabs, CGST SGST IGST explained, GST for freelancers"
    });
    setBreadcrumbListSchema([
      { position: 1, name: "Home", item: "https://gstcalculator.me/" },
      { position: 2, name: "Blog", item: "https://gstcalculator.me/blog/" }
    ]);
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = "blog-jsonld";
    el.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "GST Calculator Blog",
      description: "Practical GST guides for Indian businesses: how to calculate GST, slabs explained, CGST vs SGST vs IGST, and GST for freelancers.",
      url: "https://gstcalculator.me/blog/",
      publisher: {
        "@type": "Organization",
        name: "GST Calculator India",
        url: "https://gstcalculator.me/"
      }
    });
    document.head.appendChild(el);
    return () => {
      document.getElementById("blog-jsonld")?.remove();
    };
  }, []);
  return /* @__PURE__ */ jsxs9("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsx13(SiteHeader_default, { active: "blog" }),
    /* @__PURE__ */ jsxs9("header", { className: "bg-primary-dark px-6 sm:px-8 pb-8 text-primary-foreground", children: [
      /* @__PURE__ */ jsxs9(Link4, { to: "/", className: "inline-flex items-center gap-1.5 text-primary-mid text-xs hover:text-primary-foreground mb-3", children: [
        /* @__PURE__ */ jsx13(ArrowLeft, { className: "h-3.5 w-3.5" }),
        " Back to calculator"
      ] }),
      /* @__PURE__ */ jsx13("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight", children: "GST Blog" }),
      /* @__PURE__ */ jsx13("p", { className: "text-primary-mid text-sm mt-1", children: "Guides, rate references and compliance tips for Indian businesses" })
    ] }),
    /* @__PURE__ */ jsx13("main", { className: "max-w-4xl mx-auto px-6 sm:px-8 py-8 grid gap-4", children: POSTS.map((p) => /* @__PURE__ */ jsxs9(
      Link4,
      {
        to: `/blog/${p.slug}/`,
        className: "block bg-card rounded-2xl border border-border p-5 hover:border-primary-mid hover:shadow-md transition-all group",
        children: [
          /* @__PURE__ */ jsxs9("div", { className: "flex items-center gap-2 text-[0.7rem] text-muted-foreground mb-2", children: [
            /* @__PURE__ */ jsx13("span", { className: "bg-primary-light text-primary-dark px-2 py-0.5 rounded-full font-semibold", children: p.category }),
            /* @__PURE__ */ jsxs9("span", { className: "inline-flex items-center gap-1", children: [
              /* @__PURE__ */ jsx13(Calendar, { className: "h-3 w-3" }),
              new Date(p.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
            ] }),
            /* @__PURE__ */ jsxs9("span", { className: "inline-flex items-center gap-1", children: [
              /* @__PURE__ */ jsx13(Clock, { className: "h-3 w-3" }),
              p.readTime
            ] })
          ] }),
          /* @__PURE__ */ jsx13("h2", { className: "text-lg font-bold text-foreground group-hover:text-primary-dark transition-colors", children: p.title }),
          /* @__PURE__ */ jsx13("p", { className: "text-sm text-muted-foreground mt-1.5 leading-relaxed", children: p.description })
        ]
      },
      p.slug
    )) }),
    /* @__PURE__ */ jsx13(SiteFooter_default, {})
  ] });
};
var Blog_default = Blog;

// src/pages/BlogPost.tsx
import { useEffect as useEffect7 } from "react";
import { Link as Link5, useParams } from "react-router-dom";
import { ArrowLeft as ArrowLeft2, Home } from "lucide-react";

// src/components/RentGstChecker.tsx
import { useState as useState6 } from "react";

// src/lib/gst-rent.ts
var RENT_RATE = 0.18;
var CREDIT_LANDLORD = {
  regular: "Ask for a tax invoice with your GSTIN on it. You can usually claim the GST back if the place is used for your business.",
  composition: "It is a cost to you, because composition businesses cannot claim input tax credit.",
  unregistered: "It is a cost to the tenant, who has no GST registration to claim it back with.",
  "own-home": "It is a cost to the tenant."
};
var gstOnRent = (place, landlordRegistered, tenant, rent) => {
  const amount = Math.max(0, rent);
  const gst = Math.round(amount * RENT_RATE);
  const none = (why, next) => ({ payer: "none", gst: 0, toLandlord: amount, toGovernment: 0, why, next });
  const byLandlord = (why) => ({ payer: "landlord", gst, toLandlord: amount + gst, toGovernment: 0, why, next: CREDIT_LANDLORD[tenant] });
  const byTenant = (why, next) => ({ payer: "tenant", gst, toLandlord: amount, toGovernment: gst, why, next });
  if (place === "commercial") {
    if (landlordRegistered) return byLandlord("A registered landlord adds GST to the rent of a shop, office or warehouse, whoever the tenant is.");
    if (tenant === "regular")
      return byTenant(
        "The landlord is not registered and you are, so the tax moves to you. This has applied since 10 October 2024.",
        "Report it in Table 3.1(d) of GSTR-3B and pay it in cash. You can usually claim it back if the place is used for your business."
      );
    if (tenant === "composition")
      return none("Composition businesses were taken out of this rule from 16 January 2025.", "Keep something on file that shows the landlord is not registered.");
    return none("Neither side is registered, so nobody charges or pays GST.", "Check again if either of you registers for GST.");
  }
  if (tenant === "own-home" && place === "home")
    return none(
      "You are renting in your own name, for your own home, and the business does not pay the rent.",
      "Keep the agreement in your own name and pay the rent from your personal account."
    );
  if (tenant === "composition")
    return byTenant(
      "The tenant of a house or flat pays the GST once they are registered. Composition businesses are not excluded here, as they are for shops.",
      "Report it in Form CMP-08 and pay it in cash. You cannot claim it back."
    );
  if (tenant === "regular" || tenant === "own-home")
    return byTenant(
      "The tenant of a house or flat pays the GST once they are registered. It makes no difference whether the landlord is.",
      place === "home" ? "Report it in Table 3.1(d) of GSTR-3B and pay it in cash. Whether you can claim it back depends on why the person lives there." : "Report it in Table 3.1(d) of GSTR-3B and pay it in cash. You can usually claim it back if the place is used for your business."
    );
  if (place === "home") return none("A home rented to live in is exempt when the tenant is not registered, however high the rent.", "There is nothing to pay or report on the tenant's side.");
  if (landlordRegistered) return byLandlord("The exemption is only for homes people live in. Used as an office or store, the flat is taxed like other business premises.");
  return none("The rent is not exempt, but neither side is registered, so nobody charges GST.", "Check again if either of you registers for GST.");
};

// src/components/RentGstChecker.tsx
import { Fragment as Fragment2, jsx as jsx14, jsxs as jsxs10 } from "react/jsx-runtime";
var inr = (n) => "\u20B9" + Math.round(n).toLocaleString("en-IN");
var num = (s) => Number(s.replace(/[^0-9.]/g, "")) || 0;
var PLACES = [
  { id: "commercial", label: "Shop, office or warehouse" },
  { id: "home", label: "House or flat to live in" },
  { id: "home-business", label: "House or flat used for business" }
];
var TENANTS = [
  { id: "unregistered", label: "Not registered for GST" },
  { id: "regular", label: "Registered, regular scheme" },
  { id: "composition", label: "Registered, composition scheme" },
  { id: "own-home", label: "Registered owner renting their own home, in their own name" }
];
var HEAD = { none: "No GST on this rent", landlord: "The landlord charges it", tenant: "The tenant pays it to the government" };
var RentGstChecker = () => {
  const [place, setPlace] = useState6("commercial");
  const [landlord, setLandlord] = useState6(false);
  const [tenant, setTenant] = useState6("regular");
  const [rent, setRent] = useState6("50000");
  const r = gstOnRent(place, landlord, tenant, num(rent));
  const pickPlace = (p) => {
    setPlace(p);
    if (p !== "home" && tenant === "own-home") setTenant("regular");
  };
  const group = "border-0 p-0 m-0 min-w-0";
  const legend = "text-sm font-semibold text-foreground mb-2";
  const option = (on) => `cursor-pointer rounded-lg border px-3 py-2.5 text-sm focus-within:ring-2 focus-within:ring-primary ${on ? "border-primary bg-primary-light/40 font-semibold" : "border-border bg-background"}`;
  return /* @__PURE__ */ jsxs10("div", { id: "checker", className: "bg-card border border-border rounded-xl p-4 sm:p-5 space-y-5", children: [
    /* @__PURE__ */ jsxs10("fieldset", { className: group, children: [
      /* @__PURE__ */ jsx14("legend", { className: legend, children: "1. What is being rented?" }),
      /* @__PURE__ */ jsx14("div", { className: "grid sm:grid-cols-3 gap-2", children: PLACES.map((p) => /* @__PURE__ */ jsxs10("label", { className: option(place === p.id), children: [
        /* @__PURE__ */ jsx14("input", { type: "radio", name: "rent-place", className: "sr-only", checked: place === p.id, onChange: () => pickPlace(p.id) }),
        p.label
      ] }, p.id)) })
    ] }),
    /* @__PURE__ */ jsxs10("fieldset", { className: group, children: [
      /* @__PURE__ */ jsx14("legend", { className: legend, children: "2. Is the landlord registered for GST?" }),
      /* @__PURE__ */ jsx14("div", { className: "grid grid-cols-2 gap-2", children: [true, false].map((v) => /* @__PURE__ */ jsxs10("label", { className: option(landlord === v), children: [
        /* @__PURE__ */ jsx14("input", { type: "radio", name: "rent-landlord", className: "sr-only", checked: landlord === v, onChange: () => setLandlord(v) }),
        v ? "Yes" : "No"
      ] }, String(v))) })
    ] }),
    /* @__PURE__ */ jsxs10("fieldset", { className: group, children: [
      /* @__PURE__ */ jsx14("legend", { className: legend, children: "3. Who is the tenant?" }),
      /* @__PURE__ */ jsx14("div", { className: "grid sm:grid-cols-2 gap-2", children: TENANTS.filter((t) => t.id !== "own-home" || place === "home").map((t) => /* @__PURE__ */ jsxs10("label", { className: option(tenant === t.id), children: [
        /* @__PURE__ */ jsx14("input", { type: "radio", name: "rent-tenant", className: "sr-only", checked: tenant === t.id, onChange: () => setTenant(t.id) }),
        t.label
      ] }, t.id)) })
    ] }),
    /* @__PURE__ */ jsxs10("div", { children: [
      /* @__PURE__ */ jsx14("label", { htmlFor: "rent-amount", className: `block ${legend}`, children: "Monthly rent before GST (\u20B9)" }),
      /* @__PURE__ */ jsx14("input", { id: "rent-amount", inputMode: "decimal", className: "w-full sm:w-60 rounded-lg border border-border bg-background px-3 py-2 text-base", value: rent, onChange: (e) => setRent(e.target.value) })
    ] }),
    /* @__PURE__ */ jsxs10("div", { className: "rounded-xl bg-primary-dark text-primary-foreground p-5", "aria-live": "polite", children: [
      /* @__PURE__ */ jsx14("p", { className: "text-xl font-bold", children: HEAD[r.payer] }),
      r.payer !== "none" && /* @__PURE__ */ jsxs10("p", { className: "text-sm mt-1", children: [
        "18% of ",
        inr(num(rent)),
        " is ",
        inr(r.gst),
        " a month."
      ] }),
      /* @__PURE__ */ jsxs10("p", { className: "text-sm mt-1", children: [
        "The tenant pays the landlord ",
        inr(r.toLandlord),
        r.toGovernment > 0 && /* @__PURE__ */ jsxs10(Fragment2, { children: [
          " and the government ",
          inr(r.toGovernment)
        ] }),
        "."
      ] }),
      /* @__PURE__ */ jsx14("p", { className: "text-sm mt-3", children: r.why }),
      /* @__PURE__ */ jsx14("p", { className: "text-sm mt-2", children: r.next })
    ] })
  ] });
};
var RentGstChecker_default = RentGstChecker;

// src/pages/BlogPost.tsx
import { Fragment as Fragment3, jsx as jsx15, jsxs as jsxs11 } from "react/jsx-runtime";
var renderBlock = (b, i) => {
  switch (b.type) {
    case "lead":
      return /* @__PURE__ */ jsx15(
        "p",
        {
          className: "text-base sm:text-lg text-primary-dark italic border-l-[3px] border-primary-mid bg-primary-light/40 rounded-r-lg px-4 py-3 leading-relaxed",
          children: b.text
        },
        i
      );
    case "p":
      return /* @__PURE__ */ jsx15(
        "p",
        {
          className: "text-[15px] text-foreground leading-relaxed [&_a]:text-primary-dark [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-primary-mid",
          dangerouslySetInnerHTML: { __html: b.text }
        },
        i
      );
    case "h2":
      return /* @__PURE__ */ jsx15(
        "h2",
        {
          className: "text-xl sm:text-2xl font-bold text-foreground mt-8 pt-4 border-t border-border",
          children: b.text
        },
        i
      );
    case "h3":
      return /* @__PURE__ */ jsx15("h3", { className: "text-base sm:text-lg font-bold text-primary-dark mt-5", children: b.text }, i);
    case "stat":
      return /* @__PURE__ */ jsxs11(
        "div",
        {
          className: "bg-card border-l-4 border-primary-mid rounded-r-xl px-5 py-4 shadow-sm",
          children: [
            /* @__PURE__ */ jsx15("div", { className: "text-3xl font-bold text-primary-dark font-serif", children: b.num }),
            /* @__PURE__ */ jsx15("div", { className: "text-xs text-muted-foreground mt-1", children: b.label })
          ]
        },
        i
      );
    case "statGrid":
      return /* @__PURE__ */ jsx15("div", { className: "grid grid-cols-2 gap-3", children: b.items.map((it, j) => /* @__PURE__ */ jsxs11(
        "div",
        {
          className: "bg-card border border-border rounded-xl p-4 text-center",
          children: [
            /* @__PURE__ */ jsx15("div", { className: "text-lg font-bold text-primary-dark", children: it.n }),
            /* @__PURE__ */ jsx15("div", { className: "text-[11px] text-muted-foreground uppercase tracking-wider mt-1 leading-snug", children: it.l })
          ]
        },
        j
      )) }, i);
    case "slabGrid":
      return /* @__PURE__ */ jsx15("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-2.5", children: b.items.map((it, j) => /* @__PURE__ */ jsxs11(
        "div",
        {
          className: "bg-card border border-border rounded-lg p-3 text-center",
          children: [
            /* @__PURE__ */ jsx15("div", { className: "text-xl font-bold text-primary-dark", children: it.r }),
            /* @__PURE__ */ jsx15("div", { className: "text-[10px] text-muted-foreground uppercase tracking-wide mt-1 leading-snug", children: it.l })
          ]
        },
        j
      )) }, i);
    case "formula":
      return /* @__PURE__ */ jsxs11("div", { className: "bg-card border border-border rounded-xl p-5", children: [
        /* @__PURE__ */ jsx15("div", { className: "text-sm font-bold text-foreground mb-2", children: b.title }),
        /* @__PURE__ */ jsx15("pre", { className: "text-[13px] text-muted-foreground bg-primary-light/40 rounded-md p-3 whitespace-pre-wrap font-mono leading-relaxed", children: b.code })
      ] }, i);
    case "highlight":
      return /* @__PURE__ */ jsx15(
        "div",
        {
          className: "bg-primary-light/60 border-l-[3px] border-primary-mid rounded-r-lg px-5 py-4 text-sm text-primary-dark leading-relaxed",
          dangerouslySetInnerHTML: { __html: b.html }
        },
        i
      );
    case "warn":
      return /* @__PURE__ */ jsx15(
        "div",
        {
          className: "bg-yellow-50 border-l-[3px] border-yellow-500 rounded-r-lg px-5 py-4 text-sm text-yellow-900 leading-relaxed",
          dangerouslySetInnerHTML: { __html: b.html }
        },
        i
      );
    case "checklist":
      return /* @__PURE__ */ jsx15("div", { className: "flex flex-col gap-2.5", children: b.items.map((it, j) => /* @__PURE__ */ jsxs11(
        "div",
        {
          className: "flex gap-3 items-start bg-card border border-border rounded-xl px-4 py-3",
          children: [
            /* @__PURE__ */ jsx15("span", { className: "text-primary-dark font-bold text-sm flex-shrink-0 mt-0.5 min-w-[1rem]", children: it.mark ?? "\u2022" }),
            /* @__PURE__ */ jsx15(
              "p",
              {
                className: "text-[15px] text-foreground leading-relaxed flex-1 [&_a]:text-primary-dark [&_a]:underline",
                dangerouslySetInnerHTML: { __html: it.html }
              }
            )
          ]
        },
        j
      )) }, i);
    case "invoiceFields":
      return /* @__PURE__ */ jsx15("div", { className: "flex flex-col", children: b.items.map((it, j) => /* @__PURE__ */ jsxs11(
        "div",
        {
          className: "flex gap-3 items-start py-3 border-b border-border last:border-b-0",
          children: [
            /* @__PURE__ */ jsx15("div", { className: "bg-primary-dark text-primary-foreground text-[11px] font-bold w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5", children: j + 1 }),
            /* @__PURE__ */ jsxs11("div", { className: "flex-1", children: [
              /* @__PURE__ */ jsx15("div", { className: "text-sm font-bold text-foreground mb-1", children: it.title }),
              /* @__PURE__ */ jsx15("p", { className: "text-[14px] text-muted-foreground leading-relaxed", children: it.text })
            ] })
          ]
        },
        j
      )) }, i);
    case "example":
      return /* @__PURE__ */ jsxs11("div", { className: "bg-card border border-border rounded-xl p-5", children: [
        /* @__PURE__ */ jsx15("div", { className: "text-[11px] font-bold text-primary-dark uppercase tracking-wider mb-2", children: b.title }),
        /* @__PURE__ */ jsx15("div", { className: "space-y-1.5", children: b.lines.map((l, j) => /* @__PURE__ */ jsx15(
          "p",
          {
            className: "text-sm text-foreground leading-relaxed",
            dangerouslySetInnerHTML: { __html: l }
          },
          j
        )) })
      ] }, i);
    case "quote":
      return /* @__PURE__ */ jsx15(
        "blockquote",
        {
          className: "border-l-[3px] border-primary-mid pl-4 py-2 italic text-primary-dark bg-primary-light/30 rounded-r-md",
          children: b.text
        },
        i
      );
    case "steps":
      return /* @__PURE__ */ jsx15("div", { className: "space-y-3", children: b.items.map((s, j) => /* @__PURE__ */ jsxs11("div", { className: "flex gap-3 items-start", children: [
        /* @__PURE__ */ jsx15("div", { className: "bg-primary-dark text-primary-foreground text-xs font-bold w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5", children: j + 1 }),
        /* @__PURE__ */ jsx15("p", { className: "text-[15px] text-foreground leading-relaxed flex-1", dangerouslySetInnerHTML: { __html: s } })
      ] }, j)) }, i);
    case "cta":
      return /* @__PURE__ */ jsxs11(
        "div",
        {
          className: "bg-primary-dark rounded-2xl p-6 sm:p-8 text-center my-4",
          children: [
            /* @__PURE__ */ jsx15("h3", { className: "text-lg sm:text-xl font-bold text-primary-foreground mb-2", children: b.title }),
            /* @__PURE__ */ jsx15("p", { className: "text-sm text-primary-mid mb-5", children: b.text }),
            /* @__PURE__ */ jsx15(
              Link5,
              {
                to: "/",
                className: "inline-block bg-primary-foreground text-primary-dark font-bold text-sm px-6 py-3 rounded-full hover:opacity-90 transition-opacity",
                children: "Open the Free GST Calculator India \u2192"
              }
            )
          ]
        },
        i
      );
    case "image":
      return /* @__PURE__ */ jsx15(
        "img",
        {
          src: b.src,
          alt: b.alt,
          loading: "lazy",
          className: "w-full rounded-xl border border-border my-2"
        },
        i
      );
    case "table":
      return /* @__PURE__ */ jsx15("div", { className: "overflow-x-auto rounded-xl border border-border", children: /* @__PURE__ */ jsxs11("table", { className: "w-full text-sm", children: [
        /* @__PURE__ */ jsx15("thead", { className: "bg-primary-light/40", children: /* @__PURE__ */ jsx15("tr", { children: b.headers.map((h, j) => /* @__PURE__ */ jsx15("th", { className: "text-left font-bold text-primary-dark px-3 py-2 border-b border-border", children: h }, j)) }) }),
        /* @__PURE__ */ jsx15("tbody", { children: b.rows.map((row, r) => /* @__PURE__ */ jsx15("tr", { className: "odd:bg-card even:bg-background", children: row.map((cell, c) => /* @__PURE__ */ jsx15(
          "td",
          {
            className: "px-3 py-2 border-b border-border last:border-b-0 text-foreground align-top",
            dangerouslySetInnerHTML: { __html: cell }
          },
          c
        )) }, r)) })
      ] }) }, i);
    case "ul":
      return /* @__PURE__ */ jsx15("ul", { className: "list-disc pl-5 space-y-1.5 text-[15px] text-foreground leading-relaxed marker:text-primary-mid", children: b.items.map((it, j) => /* @__PURE__ */ jsx15("li", { dangerouslySetInnerHTML: { __html: it } }, j)) }, i);
    case "divider":
      return /* @__PURE__ */ jsx15("hr", { className: "border-t border-border my-2" }, i);
    case "tldr":
      return /* @__PURE__ */ jsxs11(
        "div",
        {
          className: "bg-primary-light/60 border-l-[3px] border-primary-mid rounded-r-lg px-5 py-4",
          children: [
            /* @__PURE__ */ jsx15("div", { className: "text-xs font-bold text-primary-dark uppercase tracking-wider mb-2", children: "Key Takeaways" }),
            /* @__PURE__ */ jsx15("ul", { className: "list-disc pl-5 space-y-1.5 text-[15px] text-primary-dark leading-relaxed marker:text-primary-mid", children: b.items.map((it, j) => /* @__PURE__ */ jsx15("li", { dangerouslySetInnerHTML: { __html: it } }, j)) })
          ]
        },
        i
      );
    case "rentCheck":
      return /* @__PURE__ */ jsx15(RentGstChecker_default, {}, i);
    case "faq":
      return /* @__PURE__ */ jsx15("div", { className: "flex flex-col gap-3", children: b.items.map((it, j) => /* @__PURE__ */ jsxs11("div", { className: "bg-card border border-border rounded-xl p-4", children: [
        /* @__PURE__ */ jsx15("p", { className: "text-[15px] font-bold text-foreground mb-1.5", children: it.q }),
        /* @__PURE__ */ jsx15(
          "p",
          {
            className: "text-sm text-muted-foreground leading-relaxed",
            dangerouslySetInnerHTML: { __html: it.a }
          }
        )
      ] }, j)) }, i);
    case "sourceLink":
      return /* @__PURE__ */ jsx15("p", { className: "text-xs", children: /* @__PURE__ */ jsx15(
        "a",
        {
          href: b.href,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "text-primary-dark underline underline-offset-2 hover:text-primary-mid",
          children: b.label ?? "Source"
        }
      ) }, i);
  }
};
var BlogPost = () => {
  const { slug } = useParams();
  const post = slug ? getPost(slug) : void 0;
  useEffect7(() => {
    if (post) {
      clearJsonLdScripts();
      setPageSeo({
        title: `${post.title} | GST Calculator`,
        description: post.description,
        path: `/blog/${post.slug}`,
        type: "article"
      });
      setArticleSchema({
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        author: post.author
      });
      setBreadcrumbListSchema([
        { position: 1, name: "Home", item: "https://gstcalculator.me/" },
        { position: 2, name: "Blog", item: "https://gstcalculator.me/blog/" },
        { position: 3, name: post.title, item: `https://gstcalculator.me/blog/${post.slug}/` }
      ]);
      const faqBlock = post.body.find((b) => b.type === "faq");
      if (faqBlock && faqBlock.type === "faq") {
        setFAQPageSchema(faqBlock.items.map((it) => ({ question: it.q, answer: it.a })));
      }
    }
  }, [post]);
  if (!post) {
    return /* @__PURE__ */ jsx15("div", { className: "min-h-screen bg-background flex items-center justify-center", children: /* @__PURE__ */ jsxs11("div", { className: "text-center", children: [
      /* @__PURE__ */ jsx15("p", { className: "text-muted-foreground mb-3", children: "Post not found." }),
      /* @__PURE__ */ jsx15(Link5, { to: "/blog", className: "text-primary-dark underline", children: "Back to blog" })
    ] }) });
  }
  const related = POSTS.filter((p) => p.slug !== post.slug).slice(0, 4);
  return /* @__PURE__ */ jsxs11("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsx15(SiteHeader_default, { active: "blog" }),
    /* @__PURE__ */ jsxs11("main", { className: "max-w-3xl mx-auto px-6 sm:px-8 py-8", children: [
      /* @__PURE__ */ jsxs11("div", { className: "flex items-center gap-4 text-xs mb-4", children: [
        /* @__PURE__ */ jsxs11(
          Link5,
          {
            to: "/blog",
            className: "inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground",
            children: [
              /* @__PURE__ */ jsx15(ArrowLeft2, { className: "h-3.5 w-3.5" }),
              " All posts"
            ]
          }
        ),
        /* @__PURE__ */ jsxs11(
          Link5,
          {
            to: "/",
            className: "inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground",
            children: [
              /* @__PURE__ */ jsx15(Home, { className: "h-3.5 w-3.5" }),
              " Home"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxs11("article", { className: "bg-card rounded-2xl border border-border p-6 sm:p-8", children: [
        /* @__PURE__ */ jsxs11("div", { className: "flex items-center gap-2 text-[0.7rem] text-muted-foreground mb-3", children: [
          /* @__PURE__ */ jsx15("span", { className: "bg-primary-light text-primary-dark px-2 py-0.5 rounded-full font-semibold", children: post.category }),
          /* @__PURE__ */ jsx15("span", { children: new Date(post.date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
          }) }),
          /* @__PURE__ */ jsxs11("span", { children: [
            "\xB7 ",
            post.readTime,
            " read"
          ] })
        ] }),
        /* @__PURE__ */ jsx15("h1", { className: "text-2xl sm:text-3xl font-bold tracking-tight mb-2 text-foreground", children: post.title }),
        /* @__PURE__ */ jsxs11("div", { className: "text-xs text-muted-foreground mb-5", children: [
          "By ",
          post.author ?? "GST Calculator Team",
          post.updated && post.updated !== post.date && /* @__PURE__ */ jsxs11(Fragment3, { children: [
            " ",
            "\xB7 Last updated",
            " ",
            new Date(post.updated).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric"
            })
          ] })
        ] }),
        /* @__PURE__ */ jsx15("div", { className: "space-y-4", children: post.body.map(renderBlock) }),
        /* @__PURE__ */ jsxs11("div", { className: "bg-background border border-border rounded-2xl p-5 mt-10", children: [
          /* @__PURE__ */ jsx15("h3", { className: "text-sm font-bold text-foreground mb-3", children: "More from GST Calculator" }),
          /* @__PURE__ */ jsx15("div", { className: "flex flex-col gap-2.5", children: related.map((r) => /* @__PURE__ */ jsxs11(
            Link5,
            {
              to: `/blog/${r.slug}`,
              className: "flex gap-2.5 items-start group",
              children: [
                /* @__PURE__ */ jsx15("span", { className: "text-[10px] bg-primary-light text-primary-dark px-2 py-0.5 rounded-full font-semibold border border-primary-mid/30 flex-shrink-0 mt-0.5", children: r.category }),
                /* @__PURE__ */ jsx15("span", { className: "text-sm text-foreground group-hover:text-primary-dark transition-colors leading-snug", children: r.title })
              ]
            },
            r.slug
          )) })
        ] }),
        /* @__PURE__ */ jsxs11("div", { className: "flex items-center gap-4 text-sm mt-6", children: [
          /* @__PURE__ */ jsxs11(Link5, { to: "/blog", className: "text-primary-dark hover:underline inline-flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsx15(ArrowLeft2, { className: "h-3.5 w-3.5" }),
            " All articles"
          ] }),
          /* @__PURE__ */ jsxs11(Link5, { to: "/", className: "text-primary-dark hover:underline inline-flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsx15(Home, { className: "h-3.5 w-3.5" }),
            " Back to calculator"
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx15(SiteFooter_default, {})
  ] });
};
var BlogPost_default = BlogPost;

// src/pages/Privacy.tsx
import { useEffect as useEffect8 } from "react";
import { Link as Link6 } from "react-router-dom";
import { ArrowLeft as ArrowLeft3 } from "lucide-react";
import { jsx as jsx16, jsxs as jsxs12 } from "react/jsx-runtime";
var Privacy = () => {
  useEffect8(() => {
    setPageSeo({
      title: "Privacy Policy | GST Calculator",
      description: "How GST Calculator handles your data: localStorage usage, no server-side logging of financial inputs, AdSense & Analytics cookies, and how to clear stored preferences.",
      path: "/privacy",
      keywords: "GST Calculator privacy policy, gstcalculator.me privacy, localStorage GST calculator, AdSense cookies, Google Analytics"
    });
  }, []);
  const lastUpdated = "April 2025";
  return /* @__PURE__ */ jsxs12("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsx16(SiteHeader_default, { active: "privacy" }),
    /* @__PURE__ */ jsxs12("header", { className: "bg-primary-dark px-6 sm:px-8 pb-8 text-primary-foreground", children: [
      /* @__PURE__ */ jsxs12(Link6, { to: "/", className: "inline-flex items-center gap-1.5 text-primary-mid text-xs hover:text-primary-foreground mb-3", children: [
        /* @__PURE__ */ jsx16(ArrowLeft3, { className: "h-3.5 w-3.5" }),
        " Back to calculator"
      ] }),
      /* @__PURE__ */ jsx16("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight", children: "Privacy Policy" }),
      /* @__PURE__ */ jsxs12("p", { className: "text-primary-mid text-sm mt-1", children: [
        "Last updated: ",
        lastUpdated
      ] })
    ] }),
    /* @__PURE__ */ jsx16("main", { className: "max-w-3xl mx-auto px-6 sm:px-8 py-8", children: /* @__PURE__ */ jsxs12("article", { className: "bg-card rounded-2xl border border-border p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-foreground", children: [
      /* @__PURE__ */ jsx16("section", { children: /* @__PURE__ */ jsxs12("p", { className: "text-muted-foreground", children: [
        "GST Calculator (",
        /* @__PURE__ */ jsx16("strong", { className: "text-foreground", children: "gstcalculator.me" }),
        ") is a free, browser-based tool. We've built it to be useful without being invasive \u2014 this page explains exactly what happens to your data when you use the site."
      ] }) }),
      /* @__PURE__ */ jsxs12("section", { children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-lg font-bold mb-2", children: "1. No accounts, no personal data collection" }),
        /* @__PURE__ */ jsx16("p", { className: "text-muted-foreground", children: "You do not need to create an account, log in, or provide any personal information to use GST Calculator. We do not collect names, email addresses, phone numbers, GSTIN, PAN, or any other personally identifiable information." })
      ] }),
      /* @__PURE__ */ jsxs12("section", { children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-lg font-bold mb-2", children: "2. Your financial inputs stay on your device" }),
        /* @__PURE__ */ jsxs12("p", { className: "text-muted-foreground", children: [
          "The amounts you enter into the calculator, the GST slab you choose, the inclusive/exclusive mode, and the intra-/inter-state toggle are processed ",
          /* @__PURE__ */ jsx16("strong", { className: "text-foreground", children: "entirely in your browser" }),
          ". These values are ",
          /* @__PURE__ */ jsx16("strong", { className: "text-foreground", children: "never transmitted to our servers" }),
          " and are ",
          /* @__PURE__ */ jsx16("strong", { className: "text-foreground", children: "never logged or stored server-side" }),
          "."
        ] })
      ] }),
      /* @__PURE__ */ jsxs12("section", { children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-lg font-bold mb-2", children: "3. localStorage \u2014 what we store on your device" }),
        /* @__PURE__ */ jsxs12("p", { className: "text-muted-foreground mb-2", children: [
          "To make the calculator more useful on repeat visits, we save a small amount of data in your browser's ",
          /* @__PURE__ */ jsx16("strong", { className: "text-foreground", children: "localStorage" }),
          ". This data lives on your device only and is never sent to us."
        ] }),
        /* @__PURE__ */ jsxs12("ul", { className: "list-disc pl-5 text-muted-foreground space-y-1", children: [
          /* @__PURE__ */ jsx16("li", { children: "Your last entered amount, selected slab, mode and transaction type \u2014 so you can resume where you left off." }),
          /* @__PURE__ */ jsx16("li", { children: "A visit counter and calculation count \u2014 used to decide which contextual tip to show." }),
          /* @__PURE__ */ jsx16("li", { children: "Dismissal flags for tips you've already closed, so we don't nag you." })
        ] }),
        /* @__PURE__ */ jsx16("p", { className: "text-muted-foreground mt-2", children: "localStorage data is not a cookie, is not shared across sites, and is not accessible to any third party." })
      ] }),
      /* @__PURE__ */ jsxs12("section", { children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-lg font-bold mb-2", children: "4. Google AdSense" }),
        /* @__PURE__ */ jsxs12("p", { className: "text-muted-foreground", children: [
          "We display ads served by Google AdSense to keep this tool free. Google and its partners use cookies and similar technologies to serve ads based on your prior visits to this site and other sites on the internet. Google's use of advertising cookies enables it and its partners to serve ads to you. You can opt out of personalised advertising by visiting",
          " ",
          /* @__PURE__ */ jsx16("a", { href: "https://www.google.com/settings/ads", target: "_blank", rel: "noopener noreferrer", className: "text-primary-dark underline", children: "Google Ads Settings" }),
          " ",
          "or",
          " ",
          /* @__PURE__ */ jsx16("a", { href: "https://www.aboutads.info", target: "_blank", rel: "noopener noreferrer", className: "text-primary-dark underline", children: "aboutads.info" }),
          "."
        ] })
      ] }),
      /* @__PURE__ */ jsxs12("section", { children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-lg font-bold mb-2", children: "5. Google Analytics" }),
        /* @__PURE__ */ jsxs12("p", { className: "text-muted-foreground", children: [
          "We use Google Analytics to understand aggregate traffic patterns \u2014 pages visited, country, device type, referral source. Google Analytics sets cookies on your device to do this. We do ",
          /* @__PURE__ */ jsx16("strong", { className: "text-foreground", children: "not" }),
          " send any of your calculator inputs or outputs to Analytics. You can opt out using the",
          " ",
          /* @__PURE__ */ jsx16("a", { href: "https://tools.google.com/dlpage/gaoptout", target: "_blank", rel: "noopener noreferrer", className: "text-primary-dark underline", children: "Google Analytics opt-out browser add-on" }),
          "."
        ] })
      ] }),
      /* @__PURE__ */ jsxs12("section", { children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-lg font-bold mb-2", children: "6. Clearing your stored preferences" }),
        /* @__PURE__ */ jsx16("p", { className: "text-muted-foreground mb-2", children: "You can wipe everything we've stored on your device at any time, with no impact on the site's functionality:" }),
        /* @__PURE__ */ jsxs12("ul", { className: "list-disc pl-5 text-muted-foreground space-y-1", children: [
          /* @__PURE__ */ jsxs12("li", { children: [
            /* @__PURE__ */ jsx16("strong", { className: "text-foreground", children: "Chrome / Edge:" }),
            ' Settings \u2192 Privacy and security \u2192 Clear browsing data \u2192 tick "Cookies and other site data" for gstcalculator.me.'
          ] }),
          /* @__PURE__ */ jsxs12("li", { children: [
            /* @__PURE__ */ jsx16("strong", { className: "text-foreground", children: "Firefox:" }),
            " Settings \u2192 Privacy & Security \u2192 Cookies and Site Data \u2192 Manage Data \u2192 search gstcalculator.me \u2192 Remove."
          ] }),
          /* @__PURE__ */ jsxs12("li", { children: [
            /* @__PURE__ */ jsx16("strong", { className: "text-foreground", children: "Safari:" }),
            " Settings \u2192 Privacy \u2192 Manage Website Data \u2192 search gstcalculator.me \u2192 Remove."
          ] }),
          /* @__PURE__ */ jsxs12("li", { children: [
            "Or open DevTools (F12) \u2192 Application \u2192 Local Storage \u2192 right-click ",
            /* @__PURE__ */ jsx16("code", { className: "bg-muted px-1 rounded", children: "gstcalculator.me" }),
            " \u2192 Clear."
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs12("section", { children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-lg font-bold mb-2", children: "7. Children's privacy" }),
        /* @__PURE__ */ jsx16("p", { className: "text-muted-foreground", children: "GST Calculator is not directed to children under 13 and we do not knowingly collect any information from them." })
      ] }),
      /* @__PURE__ */ jsxs12("section", { children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-lg font-bold mb-2", children: "8. Changes to this policy" }),
        /* @__PURE__ */ jsx16("p", { className: "text-muted-foreground", children: `If we update this policy we'll change the "Last updated" date at the top. Material changes will be highlighted on the homepage for at least a week.` })
      ] }),
      /* @__PURE__ */ jsxs12("section", { children: [
        /* @__PURE__ */ jsx16("h2", { className: "text-lg font-bold mb-2", children: "9. Contact" }),
        /* @__PURE__ */ jsxs12("p", { className: "text-muted-foreground", children: [
          "Questions about this policy? Reach out via the contact details on",
          " ",
          /* @__PURE__ */ jsx16("strong", { className: "text-foreground", children: "gstcalculator.me" }),
          "."
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx16(SiteFooter_default, {})
  ] });
};
var Privacy_default = Privacy;

// src/pages/LateFeeCalculator.tsx
import { useEffect as useEffect9, useRef as useRef2, useState as useState7 } from "react";
import { Link as Link7 } from "react-router-dom";
import { ArrowLeft as ArrowLeft4 } from "lucide-react";

// src/lib/late-fee.ts
var PER_DAY = { nil: 20, normal: 50 };
var CAPS = { "upto1.5": 2e3, "1.5to5": 5e3, above5: 1e4 };
var NIL_CAP = 500;
var INTEREST_RATE = 0.18;
var DAY_MS = 864e5;
var daysBetween = (due, filed) => {
  const d = Date.parse(due + "T00:00:00Z");
  const f = Date.parse(filed + "T00:00:00Z");
  if (Number.isNaN(d) || Number.isNaN(f)) return 0;
  return Math.max(0, Math.round((f - d) / DAY_MS));
};
var lateFee = (days, nil, slab) => {
  const perDay = nil ? PER_DAY.nil : PER_DAY.normal;
  const cap = nil ? NIL_CAP : CAPS[slab];
  const total = Math.min(days * perDay, cap);
  const capDay = Math.ceil(cap / perDay);
  return { perDay, cap, total, cgst: total / 2, sgst: total / 2, capped: days * perDay >= cap, capDay };
};
var interest = (taxInCash, days) => Math.round(Math.max(0, taxInCash) * INTEREST_RATE * days / 365);
var monthlyDueDate = (type, period) => {
  const [y, m] = period.split("-").map(Number);
  if (!y || !m) return "";
  const next = new Date(Date.UTC(y, m, type === "GSTR-1" ? 11 : 20));
  return next.toISOString().slice(0, 10);
};

// src/pages/LateFeeCalculator.tsx
import { jsx as jsx17, jsxs as jsxs13 } from "react/jsx-runtime";
var SOURCES = {
  n19: "https://gstcouncil.gov.in/sites/default/files/2024-05/notfctn-19-central-tax-english-2021.pdf",
  n20: "https://gstcouncil.gov.in/sites/default/files/2024-05/notfctn-20-central-tax-english-2021.pdf",
  act: "https://cbic-gst.gov.in/gst-acts.html"
};
var TITLE = "GST Late Fee Calculator for GSTR-3B and GSTR-1 (with Interest)";
var DESCRIPTION = "Work out the GST late fee for a late GSTR-3B or GSTR-1: \u20B950/day (\u20B920 for nil), capped by turnover, split into CGST and SGST, plus 18% interest on tax paid late.";
var FAQ = [
  {
    question: "What is the late fee for GSTR-3B and GSTR-1?",
    answer: "\u20B950 per day (\u20B925 CGST + \u20B925 SGST), or \u20B920 per day (\u20B910 + \u20B910) for a nil return. The total is capped by your aggregate turnover in the previous financial year: \u20B92,000 up to \u20B91.5 crore, \u20B95,000 from \u20B91.5 crore to \u20B95 crore, and \u20B910,000 above \u20B95 crore. Nil returns are capped at \u20B9500 whatever the turnover."
  },
  {
    question: "Is interest charged on top of the late fee?",
    answer: "Yes, if tax was paid late. Interest is 18% a year on the tax paid in cash after the due date, for each day of delay. A nil return has no tax, so no interest."
  },
  {
    question: "How are the days counted?",
    answer: "From the day after the due date up to the day you file. Filing on the due date itself attracts no late fee."
  },
  {
    question: "Is there a late fee on IGST?",
    answer: "The late fee is charged under CGST and SGST (or UTGST) in equal halves; there is no separate IGST late fee on these returns."
  }
];
var inr2 = (n) => "\u20B9" + Math.round(n).toLocaleString("en-IN");
var today = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
var lastMonth = () => {
  const d = /* @__PURE__ */ new Date();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - 1);
  return d.toISOString().slice(0, 7);
};
var SLAB_LABEL = {
  "upto1.5": "Up to \u20B91.5 crore",
  "1.5to5": "\u20B91.5 crore to \u20B95 crore",
  above5: "Above \u20B95 crore"
};
var EXAMPLE = { days: 15, tax: 1e5 };
var exampleFee = lateFee(EXAMPLE.days, false, "upto1.5");
var exampleInterest = interest(EXAMPLE.tax, EXAMPLE.days);
var CAP_ROWS = [
  { name: "Nil return, any turnover", nil: true, slab: "upto1.5" },
  ...Object.keys(CAPS).map((slab) => ({
    name: `With tax, turnover ${SLAB_LABEL[slab].toLowerCase()}`,
    nil: false,
    slab
  }))
];
var LateFeeCalculator = () => {
  useEffect9(() => {
    clearJsonLdScripts();
    setPageSeo({
      title: TITLE,
      description: DESCRIPTION,
      path: "/gst-late-fee-calculator",
      keywords: "GST late fee calculator, GSTR-3B late fee, GSTR-1 late fee, GST interest calculator, late fee for nil return"
    });
    setWebApplicationSchema({ name: "GST Late Fee Calculator", description: DESCRIPTION });
    setFAQPageSchema(FAQ);
  }, []);
  const [type, setType] = useState7("GSTR-3B");
  const [period, setPeriod] = useState7(lastMonth());
  const [due, setDue] = useState7(monthlyDueDate("GSTR-3B", lastMonth()));
  const [filed, setFiled] = useState7(today());
  const [nil, setNil] = useState7(false);
  const [slab, setSlab] = useState7("upto1.5");
  const [tax, setTax] = useState7("");
  useEffect9(() => {
    setDue(monthlyDueDate(type, period));
  }, [type, period]);
  const days = daysBetween(due, filed);
  const fee = lateFee(days, nil, slab);
  const taxAmount = Number(tax.replace(/[^0-9.]/g, "")) || 0;
  const showInterest = type === "GSTR-3B" && !nil;
  const int = showInterest ? interest(taxAmount, days) : 0;
  const tracked = useRef2("");
  useEffect9(() => {
    const key = `${type}|${nil}|${slab}|${days > 0}`;
    if (days <= 0 || key === tracked.current) return;
    const t = setTimeout(() => {
      tracked.current = key;
      const g = window.gtag;
      g?.("event", "gst_late_fee_calc", { return_type: type, nil, turnover: slab, capped: fee.capped });
    }, 1500);
    return () => clearTimeout(t);
  }, [type, nil, slab, days, fee.capped]);
  const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm";
  const label = "block text-xs font-semibold text-muted-foreground mb-1";
  return /* @__PURE__ */ jsxs13("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsx17(SiteHeader_default, { active: "home" }),
    /* @__PURE__ */ jsxs13("header", { className: "bg-primary-dark px-6 sm:px-8 pb-8 text-primary-foreground", children: [
      /* @__PURE__ */ jsxs13(Link7, { to: "/", className: "inline-flex items-center gap-1.5 text-primary-mid text-xs hover:text-primary-foreground mb-3", children: [
        /* @__PURE__ */ jsx17(ArrowLeft4, { className: "h-3.5 w-3.5" }),
        " GST calculator"
      ] }),
      /* @__PURE__ */ jsx17("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight", children: "GST late fee calculator" }),
      /* @__PURE__ */ jsx17("p", { className: "text-primary-mid text-sm mt-2 max-w-2xl", children: "For a late GSTR-3B or GSTR-1. Enter the dates and your turnover; you get the late fee split into CGST and SGST, plus 18% interest if tax was paid late." })
    ] }),
    /* @__PURE__ */ jsxs13("main", { className: "max-w-3xl mx-auto px-6 sm:px-8 py-8 space-y-8", children: [
      /* @__PURE__ */ jsxs13("section", { className: "bg-card rounded-2xl border border-border p-6 sm:p-8 space-y-5", children: [
        /* @__PURE__ */ jsxs13("div", { className: "grid sm:grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxs13("div", { children: [
            /* @__PURE__ */ jsx17("label", { className: label, htmlFor: "lf-type", children: "Return" }),
            /* @__PURE__ */ jsxs13("select", { id: "lf-type", className: field, value: type, onChange: (e) => setType(e.target.value), children: [
              /* @__PURE__ */ jsx17("option", { value: "GSTR-3B", children: "GSTR-3B" }),
              /* @__PURE__ */ jsx17("option", { value: "GSTR-1", children: "GSTR-1" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs13("div", { children: [
            /* @__PURE__ */ jsx17("label", { className: label, htmlFor: "lf-period", children: "Tax period (month)" }),
            /* @__PURE__ */ jsx17("input", { id: "lf-period", type: "month", className: field, value: period, onChange: (e) => setPeriod(e.target.value) })
          ] }),
          /* @__PURE__ */ jsxs13("div", { children: [
            /* @__PURE__ */ jsx17("label", { className: label, htmlFor: "lf-due", children: "Due date" }),
            /* @__PURE__ */ jsx17("input", { id: "lf-due", type: "date", className: field, value: due, onChange: (e) => setDue(e.target.value) }),
            /* @__PURE__ */ jsxs13("p", { className: "text-[11px] text-muted-foreground mt-1", children: [
              "Filled in for monthly filers (",
              type === "GSTR-1" ? "11th" : "20th",
              " of next month). QRMP filers and extended deadlines: change it."
            ] })
          ] }),
          /* @__PURE__ */ jsxs13("div", { children: [
            /* @__PURE__ */ jsx17("label", { className: label, htmlFor: "lf-filed", children: "Date filed (or planned)" }),
            /* @__PURE__ */ jsx17("input", { id: "lf-filed", type: "date", className: field, value: filed, onChange: (e) => setFiled(e.target.value) })
          ] }),
          /* @__PURE__ */ jsxs13("div", { children: [
            /* @__PURE__ */ jsx17("label", { className: label, htmlFor: "lf-slab", children: "Turnover in the previous financial year" }),
            /* @__PURE__ */ jsx17("select", { id: "lf-slab", className: field, value: slab, onChange: (e) => setSlab(e.target.value), children: Object.keys(SLAB_LABEL).map((s) => /* @__PURE__ */ jsx17("option", { value: s, children: SLAB_LABEL[s] }, s)) })
          ] }),
          /* @__PURE__ */ jsx17("div", { className: "flex items-end", children: /* @__PURE__ */ jsxs13("label", { className: "inline-flex items-center gap-2 text-sm font-medium cursor-pointer", children: [
            /* @__PURE__ */ jsx17("input", { type: "checkbox", checked: nil, onChange: (e) => setNil(e.target.checked), className: "h-4 w-4" }),
            "Nil return (no sales, no tax)"
          ] }) }),
          showInterest && /* @__PURE__ */ jsxs13("div", { className: "sm:col-span-2", children: [
            /* @__PURE__ */ jsx17("label", { className: label, htmlFor: "lf-tax", children: "Tax paid in cash after the due date (optional, for interest)" }),
            /* @__PURE__ */ jsx17("input", { id: "lf-tax", inputMode: "decimal", placeholder: "e.g. 100000", className: field, value: tax, onChange: (e) => setTax(e.target.value) })
          ] })
        ] }),
        /* @__PURE__ */ jsx17("div", { className: "rounded-xl bg-primary-light/30 border border-border p-5", "aria-live": "polite", children: days <= 0 ? /* @__PURE__ */ jsx17("p", { className: "text-sm font-semibold", children: "Filed on or before the due date: no late fee." }) : /* @__PURE__ */ jsxs13("div", { className: "space-y-2 text-sm", children: [
          /* @__PURE__ */ jsxs13("p", { className: "text-base", children: [
            /* @__PURE__ */ jsxs13("strong", { children: [
              days,
              " day",
              days === 1 ? "" : "s",
              " late."
            ] }),
            " Late fee:",
            " ",
            /* @__PURE__ */ jsx17("strong", { className: "text-lg", children: inr2(fee.total) }),
            " ",
            /* @__PURE__ */ jsxs13("span", { className: "text-muted-foreground", children: [
              "(",
              inr2(fee.cgst),
              " CGST + ",
              inr2(fee.sgst),
              " SGST)"
            ] })
          ] }),
          /* @__PURE__ */ jsxs13("p", { className: "text-muted-foreground", children: [
            inr2(fee.perDay),
            "/day, capped at ",
            inr2(fee.cap),
            fee.capped ? " \u2014 the cap has been reached, so filing later won't add more late fee." : `. The cap is reached on day ${fee.capDay}.`
          ] }),
          showInterest && taxAmount > 0 && /* @__PURE__ */ jsxs13("p", { children: [
            "Interest at 18% a year on ",
            inr2(taxAmount),
            " for ",
            days,
            " days: ",
            /* @__PURE__ */ jsx17("strong", { children: inr2(int) }),
            ".",
            " ",
            "Total: ",
            /* @__PURE__ */ jsx17("strong", { children: inr2(fee.total + int) }),
            "."
          ] })
        ] }) }),
        /* @__PURE__ */ jsxs13("p", { className: "text-[11px] text-muted-foreground", children: [
          "An estimate based on the",
          " ",
          /* @__PURE__ */ jsx17("a", { href: SOURCES.act, target: "_blank", rel: "noopener noreferrer", className: "underline", children: "CGST Act" }),
          " (sections 47 and 50) and the late fee caps in",
          " ",
          /* @__PURE__ */ jsx17("a", { href: SOURCES.n19, target: "_blank", rel: "noopener noreferrer", className: "underline", children: "Notification 19/2021" }),
          " ",
          "(GSTR-3B) and",
          " ",
          /* @__PURE__ */ jsx17("a", { href: SOURCES.n20, target: "_blank", rel: "noopener noreferrer", className: "underline", children: "Notification 20/2021" }),
          " ",
          "(GSTR-1), Central Tax. Those notifications state the caps per tax (\u20B9250, \u20B91,000 and \u20B92,500 of CGST, with the same again under SGST); the table below shows the combined totals. The GST portal computes the final amount when you file; check with your CA for anything unusual."
        ] })
      ] }),
      /* @__PURE__ */ jsxs13("section", { className: "space-y-3 text-sm leading-relaxed", children: [
        /* @__PURE__ */ jsx17("h2", { className: "text-xl font-bold", children: "GSTR-3B and GSTR-1 late fee: per day and maximum" }),
        /* @__PURE__ */ jsx17("div", { className: "overflow-x-auto rounded-xl border border-border", children: /* @__PURE__ */ jsxs13("table", { className: "w-full text-sm", children: [
          /* @__PURE__ */ jsx17("thead", { className: "bg-primary-light/40", children: /* @__PURE__ */ jsxs13("tr", { children: [
            /* @__PURE__ */ jsx17("th", { className: "text-left px-3 py-2", children: "Return" }),
            /* @__PURE__ */ jsx17("th", { className: "text-left px-3 py-2", children: "Per day" }),
            /* @__PURE__ */ jsx17("th", { className: "text-left px-3 py-2", children: "Maximum" })
          ] }) }),
          /* @__PURE__ */ jsxs13("tbody", { children: [
            /* @__PURE__ */ jsxs13("tr", { className: "border-t border-border", children: [
              /* @__PURE__ */ jsx17("td", { className: "px-3 py-2", children: "Nil return (any turnover)" }),
              /* @__PURE__ */ jsxs13("td", { className: "px-3 py-2", children: [
                "\u20B9",
                PER_DAY.nil,
                " (\u20B910 CGST + \u20B910 SGST)"
              ] }),
              /* @__PURE__ */ jsxs13("td", { className: "px-3 py-2", children: [
                "\u20B9",
                NIL_CAP
              ] })
            ] }),
            Object.keys(CAPS).map((s) => /* @__PURE__ */ jsxs13("tr", { className: "border-t border-border", children: [
              /* @__PURE__ */ jsxs13("td", { className: "px-3 py-2", children: [
                "With tax, turnover ",
                SLAB_LABEL[s].toLowerCase()
              ] }),
              /* @__PURE__ */ jsxs13("td", { className: "px-3 py-2", children: [
                "\u20B9",
                PER_DAY.normal,
                " (\u20B925 CGST + \u20B925 SGST)"
              ] }),
              /* @__PURE__ */ jsx17("td", { className: "px-3 py-2", children: inr2(CAPS[s]) })
            ] }, s))
          ] })
        ] }) }),
        /* @__PURE__ */ jsxs13("p", { children: [
          "The same rates and caps apply to GSTR-3B and GSTR-1 (",
          /* @__PURE__ */ jsx17("a", { href: SOURCES.n19, target: "_blank", rel: "noopener noreferrer", className: "underline", children: "Notification 19/2021" }),
          ",",
          " ",
          /* @__PURE__ */ jsx17("a", { href: SOURCES.n20, target: "_blank", rel: "noopener noreferrer", className: "underline", children: "Notification 20/2021" }),
          "). Above \u20B95 crore turnover the notifications set no lower cap, so the CGST Act's own maximum applies. On GSTR-3B, tax paid after the due date also attracts interest at 18% a year on the cash portion (",
          /* @__PURE__ */ jsx17("a", { href: SOURCES.act, target: "_blank", rel: "noopener noreferrer", className: "underline", children: "CGST Act, section 50" }),
          "). For penalties beyond late fees, see the",
          " ",
          /* @__PURE__ */ jsx17(Link7, { to: "/blog/gst-late-fee-penalty-guide/", className: "underline", children: "GST late fee and penalty guide" }),
          "."
        ] }),
        /* @__PURE__ */ jsx17("h2", { className: "text-xl font-bold pt-4", children: "How to use the calculator" }),
        /* @__PURE__ */ jsxs13("ol", { className: "list-decimal pl-5 space-y-1", children: [
          /* @__PURE__ */ jsx17("li", { children: "Pick the return and the month it covers. The due date fills in for monthly filers." }),
          /* @__PURE__ */ jsx17("li", { children: "Change the due date if you file quarterly under QRMP or the government extended it." }),
          /* @__PURE__ */ jsx17("li", { children: "Enter the date you filed, or the date you plan to." }),
          /* @__PURE__ */ jsx17("li", { children: "Choose last year's turnover. It only changes the maximum, not the daily fee." }),
          /* @__PURE__ */ jsx17("li", { children: "For a GSTR-3B with tax due, add the tax you paid in cash after the due date to get the interest." })
        ] }),
        /* @__PURE__ */ jsx17("h2", { className: "text-xl font-bold pt-4", children: "How is interest on late GST payment calculated?" }),
        /* @__PURE__ */ jsx17("p", { children: "Interest = tax paid late in cash \xD7 18% \xD7 days late \xF7 365. It runs on the part you pay in cash, not on the part you settle with input tax credit in the same return. Unlike the late fee, interest has no maximum, so it keeps growing until you pay." }),
        /* @__PURE__ */ jsxs13("h2", { className: "text-xl font-bold pt-4", children: [
          "Example: GSTR-3B filed ",
          EXAMPLE.days,
          " days late with ",
          inr2(EXAMPLE.tax),
          " tax"
        ] }),
        /* @__PURE__ */ jsxs13("p", { children: [
          "A shop with turnover under \u20B91.5 crore files GSTR-3B ",
          EXAMPLE.days,
          " days late and pays ",
          inr2(EXAMPLE.tax),
          " in cash on that day."
        ] }),
        /* @__PURE__ */ jsxs13("ul", { className: "list-disc pl-5 space-y-1", children: [
          /* @__PURE__ */ jsxs13("li", { children: [
            "Late fee: ",
            EXAMPLE.days,
            " \xD7 ",
            inr2(PER_DAY.normal),
            " = ",
            inr2(exampleFee.total),
            " (",
            inr2(exampleFee.cgst),
            " CGST +",
            " ",
            inr2(exampleFee.sgst),
            " SGST)"
          ] }),
          /* @__PURE__ */ jsxs13("li", { children: [
            "Interest: ",
            inr2(EXAMPLE.tax),
            " \xD7 18% \xD7 ",
            EXAMPLE.days,
            " \xF7 365 = ",
            inr2(exampleInterest)
          ] }),
          /* @__PURE__ */ jsxs13("li", { children: [
            "Total extra cost: ",
            /* @__PURE__ */ jsx17("strong", { children: inr2(exampleFee.total + exampleInterest) })
          ] })
        ] }),
        /* @__PURE__ */ jsx17("h2", { className: "text-xl font-bold pt-4", children: "When does the late fee stop growing?" }),
        /* @__PURE__ */ jsx17("p", { children: "The fee stops at the cap. These are the days it takes to get there, worked out from the rates above. Interest carries on after that." }),
        /* @__PURE__ */ jsx17("div", { className: "overflow-x-auto rounded-xl border border-border", children: /* @__PURE__ */ jsxs13("table", { className: "w-full text-sm", children: [
          /* @__PURE__ */ jsx17("thead", { className: "bg-primary-light/40", children: /* @__PURE__ */ jsxs13("tr", { children: [
            /* @__PURE__ */ jsx17("th", { className: "text-left px-3 py-2", children: "Return" }),
            /* @__PURE__ */ jsx17("th", { className: "text-left px-3 py-2", children: "After 10 days" }),
            /* @__PURE__ */ jsx17("th", { className: "text-left px-3 py-2", children: "After 30 days" }),
            /* @__PURE__ */ jsx17("th", { className: "text-left px-3 py-2", children: "Cap reached on" })
          ] }) }),
          /* @__PURE__ */ jsx17("tbody", { children: CAP_ROWS.map(({ name, nil: isNil, slab: s }) => /* @__PURE__ */ jsxs13("tr", { className: "border-t border-border", children: [
            /* @__PURE__ */ jsx17("td", { className: "px-3 py-2", children: name }),
            /* @__PURE__ */ jsx17("td", { className: "px-3 py-2", children: inr2(lateFee(10, isNil, s).total) }),
            /* @__PURE__ */ jsx17("td", { className: "px-3 py-2", children: inr2(lateFee(30, isNil, s).total) }),
            /* @__PURE__ */ jsxs13("td", { className: "px-3 py-2", children: [
              "Day ",
              lateFee(1, isNil, s).capDay,
              " (",
              inr2(lateFee(1, isNil, s).cap),
              ")"
            ] })
          ] }, name)) })
        ] }) }),
        /* @__PURE__ */ jsx17("h2", { className: "text-xl font-bold pt-4", children: "Questions" }),
        FAQ.map((f) => /* @__PURE__ */ jsxs13("div", { children: [
          /* @__PURE__ */ jsx17("p", { className: "font-semibold", children: f.question }),
          /* @__PURE__ */ jsx17("p", { className: "text-muted-foreground", children: f.answer })
        ] }, f.question))
      ] })
    ] }),
    /* @__PURE__ */ jsx17(SiteFooter_default, {})
  ] });
};
var LateFeeCalculator_default = LateFeeCalculator;

// src/pages/InterestCalculator.tsx
import { useEffect as useEffect10, useState as useState8 } from "react";
import { Link as Link8 } from "react-router-dom";

// src/lib/gst-interest.ts
var RATE = 0.18;
var charge = (base, days) => Math.round(Math.max(0, base) * RATE * days / 365);
var lateReturnInterest = (taxDue, itcUsed, inLedger, due, filed) => {
  const cash = Math.max(0, taxDue - itcUsed);
  const base = Math.max(0, cash - Math.max(0, inLedger));
  const days = daysBetween(due, filed);
  return { cash, base, days, interest: charge(base, days), withoutLedgerRule: charge(cash, days) };
};
var flatInterest = (amount, from, to) => {
  const days = daysBetween(from, to);
  return { base: Math.max(0, amount), days, interest: charge(amount, days) };
};

// src/pages/InterestCalculator.tsx
import { Fragment as Fragment4, jsx as jsx18, jsxs as jsxs14 } from "react/jsx-runtime";
var SRC = {
  act: "https://www.vertarilegal.com/commentary/central-goods-and-services-tax-act/section-50/",
  circular: "https://www.gstcouncil.gov.in/sites/default/files/2024-06/circular-cgst-192.pdf",
  delhi: "https://taxguru.in/goods-and-service-tax/gst-interest-cannot-levied-tax-timely-deposited-electronic-cash-ledger-delhi-hc.html"
};
var TITLE2 = "GST Interest Calculator: Late Tax, Cash Ledger and Wrong ITC";
var DESCRIPTION2 = "Work out GST interest under section 50 for a late GSTR-3B, tax you missed, or credit used by mistake. Leaves out cash already in your ledger on the due date.";
var FAQ2 = [
  {
    question: "Do I pay GST interest on the full tax or only the cash part?",
    answer: "For a return filed late, only on the part paid from your electronic cash ledger. The part you settle with input tax credit carries no interest. The exception is a return filed after the department has started proceedings for that period: then interest runs on the whole tax."
  },
  {
    question: "I paid the challan on time but filed GSTR-3B late. Is there interest?",
    answer: "Not on that money, if it reached your electronic cash ledger by the due date and stayed there until you filed. A proviso added to rule 88B(1) on 10 July 2024 says so. The late fee for the return still applies."
  },
  {
    question: "Is the interest on wrong ITC 18% or 24%?",
    answer: "It is 18%. The Act allows up to 24%, and 24% was the first notified rate, but the Finance Act 2022 changed it to 18% with effect from 1 July 2017. It applies only to credit you both claimed wrongly and used."
  }
];
var inr3 = (n) => "\u20B9" + Math.round(n).toLocaleString("en-IN");
var num2 = (s) => Number(s.replace(/[^0-9.]/g, "")) || 0;
var iso = (d) => d.toISOString().slice(0, 10);
var lastDueDate = () => {
  const d = /* @__PURE__ */ new Date();
  if (d.getUTCDate() <= 20) d.setUTCMonth(d.getUTCMonth() - 1, 20);
  else d.setUTCDate(20);
  return iso(d);
};
var CASES = [
  { id: "late-return", label: "I filed GSTR-3B late", hint: "Interest on the cash part only" },
  { id: "missed-tax", label: "I left tax out and paid it later", hint: "Interest on the full amount" },
  { id: "wrong-itc", label: "I used credit I should not have", hint: "Interest from use to reversal" }
];
var EX = { tax: 2e5, itc: 12e4, ledger: 5e4, due: "2026-10-20", filed: "2026-11-19" };
var ex = lateReturnInterest(EX.tax, EX.itc, EX.ledger, EX.due, EX.filed);
var InterestCalculator = () => {
  useEffect10(() => {
    clearJsonLdScripts();
    setPageSeo({ title: TITLE2, description: DESCRIPTION2, path: "/gst-interest-calculator" });
    setWebApplicationSchema({ name: "GST Interest Calculator", description: DESCRIPTION2 });
    setFAQPageSchema(FAQ2);
  }, []);
  const [kind, setKind] = useState8("late-return");
  const [tax, setTax] = useState8("");
  const [itc, setItc] = useState8("");
  const [ledger, setLedger] = useState8("");
  const [from, setFrom] = useState8(lastDueDate());
  const [to, setTo] = useState8(iso(/* @__PURE__ */ new Date()));
  const late = lateReturnInterest(num2(tax), num2(itc), num2(ledger), from, to);
  const flat = flatInterest(num2(tax), from, to);
  const r = kind === "late-return" ? late : flat;
  const saved = late.withoutLedgerRule - late.interest;
  const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm";
  const label = "block text-xs font-semibold text-muted-foreground mb-1";
  const fromLabel = { "late-return": "GSTR-3B due date", "missed-tax": "Date the tax was due", "wrong-itc": "Date the credit was used" }[kind];
  const toLabel = { "late-return": "Date you filed", "missed-tax": "Date you paid it", "wrong-itc": "Date you reversed or paid it" }[kind];
  return /* @__PURE__ */ jsxs14("div", { className: "min-h-screen bg-background", children: [
    /* @__PURE__ */ jsx18(SiteHeader_default, { active: "home" }),
    /* @__PURE__ */ jsxs14("main", { className: "max-w-3xl mx-auto px-6 sm:px-8 py-10", children: [
      /* @__PURE__ */ jsx18("h1", { className: "text-3xl sm:text-4xl font-bold tracking-tight", children: "GST interest calculator" }),
      /* @__PURE__ */ jsx18("p", { className: "mt-3 text-base leading-relaxed max-w-2xl", children: "Interest under GST is 18% a year, counted by the day. What changes is the amount it runs on. Pick what happened and the calculator uses the right amount." }),
      /* @__PURE__ */ jsxs14("fieldset", { className: "mt-8 grid sm:grid-cols-3 gap-3", children: [
        /* @__PURE__ */ jsx18("legend", { className: "sr-only", children: "What happened" }),
        CASES.map((c) => /* @__PURE__ */ jsxs14(
          "label",
          {
            className: `cursor-pointer rounded-xl border p-4 text-sm ${kind === c.id ? "border-primary bg-primary-light/40" : "border-border bg-card"}`,
            children: [
              /* @__PURE__ */ jsx18("input", { type: "radio", name: "gi-case", className: "sr-only", checked: kind === c.id, onChange: () => setKind(c.id) }),
              /* @__PURE__ */ jsx18("span", { className: "block font-semibold", children: c.label }),
              /* @__PURE__ */ jsx18("span", { className: "block text-muted-foreground mt-1", children: c.hint })
            ]
          },
          c.id
        ))
      ] }),
      /* @__PURE__ */ jsxs14("div", { className: "mt-5 grid sm:grid-cols-2 gap-4", children: [
        /* @__PURE__ */ jsxs14("div", { children: [
          /* @__PURE__ */ jsx18("label", { className: label, htmlFor: "gi-tax", children: kind === "late-return" ? "Total tax for the month (\u20B9)" : kind === "missed-tax" ? "Tax left out (\u20B9)" : "Credit wrongly used (\u20B9)" }),
          /* @__PURE__ */ jsx18("input", { id: "gi-tax", inputMode: "decimal", className: field, placeholder: "e.g. 200000", value: tax, onChange: (e) => setTax(e.target.value) })
        ] }),
        kind === "late-return" && /* @__PURE__ */ jsxs14(Fragment4, { children: [
          /* @__PURE__ */ jsxs14("div", { children: [
            /* @__PURE__ */ jsx18("label", { className: label, htmlFor: "gi-itc", children: "Paid with input tax credit (\u20B9)" }),
            /* @__PURE__ */ jsx18("input", { id: "gi-itc", inputMode: "decimal", className: field, placeholder: "0", value: itc, onChange: (e) => setItc(e.target.value) })
          ] }),
          /* @__PURE__ */ jsxs14("div", { className: "sm:col-span-2", children: [
            /* @__PURE__ */ jsx18("label", { className: label, htmlFor: "gi-ledger", children: "Already in your cash ledger on the due date, and left there (\u20B9)" }),
            /* @__PURE__ */ jsx18("input", { id: "gi-ledger", inputMode: "decimal", className: field, placeholder: "0", value: ledger, onChange: (e) => setLedger(e.target.value) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs14("div", { children: [
          /* @__PURE__ */ jsx18("label", { className: label, htmlFor: "gi-from", children: fromLabel }),
          /* @__PURE__ */ jsx18("input", { id: "gi-from", type: "date", className: field, value: from, onChange: (e) => setFrom(e.target.value) })
        ] }),
        /* @__PURE__ */ jsxs14("div", { children: [
          /* @__PURE__ */ jsx18("label", { className: label, htmlFor: "gi-to", children: toLabel }),
          /* @__PURE__ */ jsx18("input", { id: "gi-to", type: "date", className: field, value: to, onChange: (e) => setTo(e.target.value) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs14("div", { className: "mt-5 rounded-xl bg-primary-dark text-primary-foreground p-6", "aria-live": "polite", children: [
        /* @__PURE__ */ jsx18("p", { className: "text-sm text-primary-mid", children: "Interest to pay" }),
        /* @__PURE__ */ jsx18("p", { className: "text-3xl font-bold", children: inr3(r.interest) }),
        /* @__PURE__ */ jsxs14("p", { className: "text-sm mt-1", children: [
          inr3(r.base),
          " \xD7 18% \xD7 ",
          r.days,
          " day",
          r.days === 1 ? "" : "s",
          " \xF7 365"
        ] }),
        kind === "late-return" && saved > 0 && /* @__PURE__ */ jsxs14("p", { className: "text-sm mt-2", children: [
          "The cash already in your ledger saves you ",
          inr3(saved),
          "."
        ] })
      ] }),
      /* @__PURE__ */ jsxs14("article", { className: "mt-10 space-y-4 text-[15px] leading-relaxed", children: [
        /* @__PURE__ */ jsx18("h2", { className: "text-xl font-bold", children: "Which amount does the 18% run on?" }),
        /* @__PURE__ */ jsx18("div", { className: "overflow-x-auto rounded-xl border border-border", children: /* @__PURE__ */ jsxs14("table", { className: "w-full text-sm", children: [
          /* @__PURE__ */ jsx18("thead", { className: "bg-primary-light/40", children: /* @__PURE__ */ jsxs14("tr", { children: [
            /* @__PURE__ */ jsx18("th", { className: "text-left px-3 py-2", children: "What happened" }),
            /* @__PURE__ */ jsx18("th", { className: "text-left px-3 py-2", children: "Interest runs on" }),
            /* @__PURE__ */ jsx18("th", { className: "text-left px-3 py-2", children: "Counted from" })
          ] }) }),
          /* @__PURE__ */ jsxs14("tbody", { children: [
            /* @__PURE__ */ jsxs14("tr", { className: "border-t border-border", children: [
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "Sales were in the return, but it was late" }),
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "Cash part, minus cash in the ledger by the due date" }),
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "Day after the due date" })
            ] }),
            /* @__PURE__ */ jsxs14("tr", { className: "border-t border-border", children: [
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "Late return, filed after proceedings began" }),
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "The whole tax" }),
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "Day after the due date" })
            ] }),
            /* @__PURE__ */ jsxs14("tr", { className: "border-t border-border", children: [
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "Tax missed and paid in a later month" }),
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "The whole missed amount" }),
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "Day after it was first due" })
            ] }),
            /* @__PURE__ */ jsxs14("tr", { className: "border-t border-border", children: [
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "Wrong credit, claimed and used" }),
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "The credit used" }),
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "The date it was used" })
            ] }),
            /* @__PURE__ */ jsxs14("tr", { className: "border-t border-border", children: [
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "Wrong credit, claimed but never used" }),
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "Nothing" }),
              /* @__PURE__ */ jsx18("td", { className: "px-3 py-2", children: "No interest" })
            ] })
          ] })
        ] }) }),
        /* @__PURE__ */ jsxs14("p", { children: [
          "The rules sit in section 50 of the CGST Act and rule 88B of the CGST Rules. You can read",
          " ",
          /* @__PURE__ */ jsx18("a", { className: "underline", href: SRC.act, target: "_blank", rel: "noopener noreferrer", children: "section 50 with its amendments and court cases" }),
          "."
        ] }),
        /* @__PURE__ */ jsx18("h2", { className: "text-xl font-bold pt-3", children: "Paid the challan on time, filed the return late?" }),
        /* @__PURE__ */ jsx18("p", { children: "This is the case that gets overcharged. In December 2026 the Delhi High Court looked at a demand for \u20B972,19,331 of interest on returns from July 2017 to October 2018. The money had been sitting in the business's cash ledger before the returns were filed." }),
        /* @__PURE__ */ jsxs14("p", { children: [
          "The court held that no interest is due on cash that reached the ledger by the due date and stayed there until it was used. It also said the 2024 rule that spells this out covers earlier years too (",
          /* @__PURE__ */ jsx18("a", { className: "underline", href: SRC.delhi, target: "_blank", rel: "noopener noreferrer", children: "Parmanand and Sons v. Union of India, 4 December 2026" }),
          "). High Courts have differed on those earlier years, so if your demand is for a period before July 2024, show your CA the ruling."
        ] }),
        /* @__PURE__ */ jsx18("h2", { className: "text-xl font-bold pt-3", children: "A worked example with all three numbers" }),
        /* @__PURE__ */ jsxs14("p", { children: [
          "Tax for September is ",
          inr3(EX.tax),
          ". Credit covers ",
          inr3(EX.itc),
          ", leaving ",
          inr3(ex.cash),
          " in cash. The owner put",
          " ",
          inr3(EX.ledger),
          " in the cash ledger on 18 October, two days before the due date, and filed on 19 November with the rest."
        ] }),
        /* @__PURE__ */ jsxs14("ul", { className: "list-disc pl-5 space-y-1", children: [
          /* @__PURE__ */ jsxs14("li", { children: [
            "Interest on the full tax would be ",
            inr3(flatInterest(EX.tax, EX.due, EX.filed).interest),
            ". That is the wrong way."
          ] }),
          /* @__PURE__ */ jsxs14("li", { children: [
            "On the cash part it would be ",
            inr3(ex.withoutLedgerRule),
            "."
          ] }),
          /* @__PURE__ */ jsxs14("li", { children: [
            "With the ledger money left out, it is ",
            /* @__PURE__ */ jsx18("strong", { children: inr3(ex.interest) }),
            ": ",
            inr3(ex.base),
            " for ",
            ex.days,
            " days."
          ] })
        ] }),
        /* @__PURE__ */ jsx18("h2", { className: "text-xl font-bold pt-3", children: 'When is wrong ITC treated as "used"?' }),
        /* @__PURE__ */ jsxs14("p", { children: [
          "When your credit balance drops below the wrong amount. Say you claimed \u20B940,000 by mistake. If the total of your IGST, CGST and SGST credit never fell under \u20B940,000 before you reversed it, you never used it, and no interest is due. CBIC explains this for IGST credit in",
          " ",
          /* @__PURE__ */ jsx18("a", { className: "underline", href: SRC.circular, target: "_blank", rel: "noopener noreferrer", children: "Circular 192/04/2023" }),
          "."
        ] }),
        /* @__PURE__ */ jsx18("h2", { className: "text-xl font-bold pt-3", children: "Common questions" }),
        FAQ2.map((f) => /* @__PURE__ */ jsxs14("div", { children: [
          /* @__PURE__ */ jsx18("h3", { className: "font-semibold", children: f.question }),
          /* @__PURE__ */ jsx18("p", { children: f.answer })
        ] }, f.question)),
        /* @__PURE__ */ jsxs14("p", { children: [
          "A late GSTR-3B usually brings a daily fee as well. The",
          " ",
          /* @__PURE__ */ jsx18(Link8, { to: "/gst-late-fee-calculator/", className: "underline", children: "late fee calculator" }),
          " covers that part, with the caps by turnover."
        ] }),
        /* @__PURE__ */ jsx18("p", { className: "text-sm text-muted-foreground", children: "This is an estimate, not tax advice. The government has set lower rates for some past periods, and the GST portal works out the final figure." })
      ] })
    ] }),
    /* @__PURE__ */ jsx18(SiteFooter_default, {})
  ] });
};
var InterestCalculator_default = InterestCalculator;

// src/App.tsx
import { jsx as jsx19, jsxs as jsxs15 } from "react/jsx-runtime";
function TrailingSlashRedirect() {
  const location = useLocation2();
  const { pathname, search, hash } = location;
  if (pathname !== "/" && !pathname.endsWith("/") && !/\.[a-zA-Z0-9]+$/.test(pathname)) {
    return /* @__PURE__ */ jsx19(Navigate, { to: pathname + "/" + search + hash, replace: true });
  }
  return null;
}
var queryClient = new QueryClient();
var AppRoutes = () => /* @__PURE__ */ jsxs15(Routes, { children: [
  /* @__PURE__ */ jsx19(Route, { path: "/", element: /* @__PURE__ */ jsx19(Index_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "/blog", element: /* @__PURE__ */ jsx19(Blog_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "/blog/", element: /* @__PURE__ */ jsx19(Blog_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "/blog/:slug", element: /* @__PURE__ */ jsx19(BlogPost_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "/blog/:slug/", element: /* @__PURE__ */ jsx19(BlogPost_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "/privacy", element: /* @__PURE__ */ jsx19(Privacy_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "/privacy/", element: /* @__PURE__ */ jsx19(Privacy_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "/gst-late-fee-calculator", element: /* @__PURE__ */ jsx19(LateFeeCalculator_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "/gst-late-fee-calculator/", element: /* @__PURE__ */ jsx19(LateFeeCalculator_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "/gst-interest-calculator", element: /* @__PURE__ */ jsx19(InterestCalculator_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "/gst-interest-calculator/", element: /* @__PURE__ */ jsx19(InterestCalculator_default, {}) }),
  /* @__PURE__ */ jsx19(Route, { path: "*", element: /* @__PURE__ */ jsx19(NotFound_default, {}) })
] });
var App = ({ location } = {}) => /* @__PURE__ */ jsx19(QueryClientProvider, { client: queryClient, children: /* @__PURE__ */ jsxs15(TooltipProvider, { children: [
  /* @__PURE__ */ jsx19(Toaster2, {}),
  /* @__PURE__ */ jsx19(Toaster, {}),
  location ? (
    // SSR prerender — StaticRouter, no TrailingSlashRedirect needed
    /* @__PURE__ */ jsx19(StaticRouter, { location, children: /* @__PURE__ */ jsx19(AppRoutes, {}) })
  ) : (
    // Client — BrowserRouter with trailing slash enforcer
    /* @__PURE__ */ jsxs15(BrowserRouter, { children: [
      /* @__PURE__ */ jsx19(TrailingSlashRedirect, {}),
      /* @__PURE__ */ jsx19(AppRoutes, {})
    ] })
  )
] }) });
var App_default = App;

// src/entry-server.tsx
import { jsx as jsx20 } from "react/jsx-runtime";
var render = (url) => {
  return renderToString(/* @__PURE__ */ jsx20(App_default, { location: url }));
};
export {
  render
};
