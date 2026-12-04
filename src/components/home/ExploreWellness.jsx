
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Sparkles,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { getHomeCategories } from "../../services/homeService";

import "../../styles/explore-wellness.css";

/* ============================================================
   AUMVEDA — EXPLORE WELLNESS

   Source:
   Existing Customer Backend / Home Categories API

   Preserved:
   - Real category images and names
   - Category navigation
   - Continuous automatic scrolling at 20px/s
   - Infinite looping
   - Manual arrows
   - Mouse dragging and mobile swiping
   - Pause on hover / focus / interaction
   - Reduced-motion support

   Design:
   - Independent warm-ivory section
   - Circular photographic categories
   - Clean centered heading
   - Subtle arrows and edge fades
============================================================ */

const AUTO_SCROLL_SPEED = 20;
const MANUAL_SCROLL_PAUSE = 2200;
const ARROW_SCROLL_DURATION = 500;

const CATEGORY_PASTEL_PALETTES = [
  { bg: "#FCEEEF", rim: "#F6DBDD", border: "#ECCBCF", icon: "#A13A58" }, // Blush Rose (Women Care)
  { bg: "#EFF7E8", rim: "#DFECD4", border: "#CCE0BE", icon: "#2B5B32" }, // Soft Sage (Wellness)
  { bg: "#F4ECFA", rim: "#E7D8F3", border: "#D7C3E8", icon: "#5E3888" }, // Lavender (Personal Care)
  { bg: "#FDF3E1", rim: "#F6E2C2", border: "#EBD3AE", icon: "#7E5119" }, // Warm Amber (Hair Care)
  { bg: "#FCEEEB", rim: "#F5DDD8", border: "#ECCDC7", icon: "#944335" }, // Blush Peach (Skin Care)
  { bg: "#EDF6E9", rim: "#DCECD6", border: "#C8DFBF", icon: "#22592E" }, // Mint Sage (Immunity)
  { bg: "#E4F4F6", rim: "#D2EBEE", border: "#B2DBE0", icon: "#145D63" }, // Aqua Mint
  { bg: "#FEF5DA", rim: "#F7E6B7", border: "#EAD08C", icon: "#7A520B" }, // Butter Cream
  { bg: "#E9F0FC", rim: "#D5E3F8", border: "#BACFEA", icon: "#274D86" }, // Soft Sky
  { bg: "#F3EFE4", rim: "#E6DFCE", border: "#D4C9B0", icon: "#554D27" }, // Warm Oat
];

function getCategoryPastel(name = "", index = 0) {
  const norm = String(name || "").toLowerCase();
  if (norm.includes("women") || norm.includes("fem") || norm.includes("matern")) {
    return CATEGORY_PASTEL_PALETTES[0];
  }
  if (norm.includes("well") || norm.includes("tea") || norm.includes("ayur")) {
    return CATEGORY_PASTEL_PALETTES[1];
  }
  if (norm.includes("personal") || norm.includes("body") || norm.includes("bath")) {
    return CATEGORY_PASTEL_PALETTES[2];
  }
  if (norm.includes("hair") || norm.includes("scalp")) {
    return CATEGORY_PASTEL_PALETTES[3];
  }
  if (norm.includes("skin") || norm.includes("face") || norm.includes("glow")) {
    return CATEGORY_PASTEL_PALETTES[4];
  }
  if (norm.includes("immunit") || norm.includes("health") || norm.includes("digest")) {
    return CATEGORY_PASTEL_PALETTES[5];
  }

  return CATEGORY_PASTEL_PALETTES[Math.abs(index) % CATEGORY_PASTEL_PALETTES.length];
}

function extractCategories(response) {
  if (Array.isArray(response)) return response;

  const candidates = [
    response?.data?.data?.categories,
    response?.data?.categories,
    response?.data?.data,
    response?.data,
    response?.categories,
  ];

  return candidates.find(Array.isArray) || [];
}

function normalizePosition(position, width) {
  if (width <= 0) return 0;
  return ((position % width) + width) % width;
}

export default function ExploreWellness({ section }) {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  const visibleCategories = useMemo(() => {
    const items = Array.isArray(section?.items)
      ? [...section.items]
          .filter(
            (item) =>
              item?.is_visible !== false &&
              item?.target_type === "category" &&
              item?.target_id
          )
          .sort(
            (left, right) =>
              Number(left.sort_order || 0) -
              Number(right.sort_order || 0)
          )
      : [];
    const hasCategoryConfiguration =
      section?.content_config?.categories_managed === true ||
      items.length > 0;

    if (!hasCategoryConfiguration) {
      return categories;
    }

    const byId = new Map(
      categories.map((category) => [
        String(category.id),
        category,
      ])
    );

    return items
      .map((item) => byId.get(String(item.target_id)))
      .filter(Boolean);
  }, [categories, section]);

  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  const positionRef = useRef(0);
  const loopWidthRef = useRef(0);

  const animationRef = useRef(null);
  const arrowAnimationRef = useRef(null);

  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const interactingRef = useRef(false);
  const pauseUntilRef = useRef(0);
  const pointerRef = useRef(null);
  const suppressClickRef = useRef(false);

  /* ==========================================================
     LOAD CATEGORIES
  ========================================================== */

  useEffect(() => {
    let mounted = true;

    async function loadCategories() {
      try {
        setLoading(true);

        const response = await getHomeCategories();

        if (!mounted) return;

        const unique = new Map();

        for (const category of extractCategories(response)) {
          if (
            !category ||
            category.id == null ||
            !category.name
          ) {
            continue;
          }

          const id = String(category.id);

          if (!unique.has(id)) {
            unique.set(id, category);
          }
        }

        setCategories([...unique.values()]);
      } catch (error) {
        console.error(
          "AUMVEDA Explore Wellness categories failed:",
          error
        );

        if (mounted) {
          setCategories([]);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      mounted = false;
    };
  }, []);

  /* ==========================================================
     REDUCED MOTION
  ========================================================== */

  useEffect(() => {
    if (!window.matchMedia) return undefined;

    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const update = () => setReducedMotion(media.matches);

    update();

    media.addEventListener?.("change", update);

    return () => {
      media.removeEventListener?.("change", update);
    };
  }, []);

  /* ==========================================================
     REPEATED CATEGORIES FOR INFINITE SCROLLING
  ========================================================== */

  const carouselItems = useMemo(() => {
    if (visibleCategories.length <= 1) return visibleCategories;

    return [
      ...visibleCategories,
      ...visibleCategories,
      ...visibleCategories,
    ];
  }, [visibleCategories]);

  const paintPosition = useCallback(() => {
    const track = trackRef.current;

    if (!track) return;

    track.style.transform =
      `translate3d(${-positionRef.current}px, 0, 0)`;
  }, []);

  const setPosition = useCallback(
    (position) => {
      positionRef.current = normalizePosition(
        position,
        loopWidthRef.current
      );

      paintPosition();
    },
    [paintPosition]
  );

  const measureTrack = useCallback(() => {
    const track = trackRef.current;

    if (!track || visibleCategories.length < 2) {
      loopWidthRef.current = 0;
      return;
    }

    const first = track.children[0];
    const nextSet = track.children[visibleCategories.length];

    if (!first || !nextSet) return;

    const width =
      nextSet.offsetLeft - first.offsetLeft;

    if (width > 0) {
      loopWidthRef.current = width;

      positionRef.current = normalizePosition(
        positionRef.current,
        width
      );

      paintPosition();
    }
  }, [visibleCategories.length, paintPosition]);

  const pauseAutoScroll = useCallback((duration = MANUAL_SCROLL_PAUSE) => {
    pauseUntilRef.current =
      performance.now() + duration;
  }, []);

  /* ==========================================================
     CONTINUOUS AUTO SCROLL
  ========================================================== */

  useEffect(() => {
    if (loading || visibleCategories.length < 2) {
      return undefined;
    }

    let cancelled = false;
    let lastTimestamp = null;

    measureTrack();

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measureTrack)
        : null;

    if (trackRef.current) {
      observer?.observe(trackRef.current);

      if (trackRef.current.firstElementChild) {
        observer?.observe(
          trackRef.current.firstElementChild
        );
      }
    }

    const onResize = () => measureTrack();

    window.addEventListener("resize", onResize);

    function animate(timestamp) {
      if (cancelled) return;

      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
      }

      const delta = Math.min(
        timestamp - lastTimestamp,
        50
      );

      lastTimestamp = timestamp;

      const paused =
        hoveredRef.current ||
        focusedRef.current ||
        interactingRef.current ||
        reducedMotion ||
        document.hidden ||
        timestamp < pauseUntilRef.current ||
        arrowAnimationRef.current !== null;

      if (
        !paused &&
        loopWidthRef.current > 0
      ) {
        setPosition(
          positionRef.current +
          (AUTO_SCROLL_SPEED * delta) / 1000
        );
      }

      animationRef.current =
        requestAnimationFrame(animate);
    }

    animationRef.current =
      requestAnimationFrame(animate);

    return () => {
      cancelled = true;

      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }

      animationRef.current = null;
      observer?.disconnect();

      window.removeEventListener(
        "resize",
        onResize
      );
    };
  }, [
    visibleCategories,
    loading,
    reducedMotion,
    measureTrack,
    setPosition,
  ]);

  /* ==========================================================
     MANUAL ARROWS
  ========================================================== */

  function moveCategories(direction) {
    if (
      !trackRef.current ||
      visibleCategories.length < 2
    ) {
      return;
    }

    pauseAutoScroll(
      ARROW_SCROLL_DURATION + 1500
    );

    if (arrowAnimationRef.current !== null) {
      cancelAnimationFrame(
        arrowAnimationRef.current
      );

      arrowAnimationRef.current = null;
    }

    const firstCard =
      trackRef.current.children[0];

    const gap = parseFloat(
      getComputedStyle(trackRef.current).columnGap
    ) || 12;

    const cardWidth =
      firstCard?.getBoundingClientRect().width ||
      100;

    const distance =
      (cardWidth + gap) *
      (direction === "right" ? 1 : -1);

    if (reducedMotion) {
      setPosition(
        positionRef.current + distance
      );
      return;
    }

    const initialPosition = positionRef.current;
    let startTime = null;

    function animateArrow(timestamp) {
      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      const progress = Math.min(
        elapsed / ARROW_SCROLL_DURATION,
        1
      );

      const eased =
        1 - Math.pow(1 - progress, 3);

      setPosition(
        initialPosition + distance * eased
      );

      if (progress < 1) {
        arrowAnimationRef.current =
          requestAnimationFrame(animateArrow);
      } else {
        arrowAnimationRef.current = null;
        pauseAutoScroll(1500);
      }
    }

    arrowAnimationRef.current =
      requestAnimationFrame(animateArrow);
  }

  /* ==========================================================
     POINTER DRAG / SWIPE
  ========================================================== */

  function handlePointerDown(event) {
    if (
      event.pointerType === "mouse" &&
      event.button !== 0
    ) {
      return;
    }

    pointerRef.current = {
      x: event.clientX,
      position: positionRef.current,
      moved: false,
    };

    interactingRef.current = true;
    pauseAutoScroll();
  }

  function handlePointerMove(event) {
    const start = pointerRef.current;

    if (!start) return;

    const distance = event.clientX - start.x;

    if (Math.abs(distance) > 6) {
      start.moved = true;
    }

    if (
      event.pointerType === "mouse" ||
      event.pointerType === "pen"
    ) {
      setPosition(
        start.position - distance
      );
    }
  }

  function handlePointerEnd() {
    if (pointerRef.current?.moved) {
      suppressClickRef.current = true;
    }

    pointerRef.current = null;
    interactingRef.current = false;
    pauseAutoScroll(1800);
  }

  /* ==========================================================
     CATEGORY NAVIGATION
  ========================================================== */

  function handleCategoryClick(category) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    if (category?.id == null) return;

    navigate(
      `/products?category=${encodeURIComponent(
        category.id
      )}`
    );
  }

  /* ==========================================================
     IMAGE FALLBACK
  ========================================================== */

  function markImageFailed(category) {
    setFailedImages((previous) => ({
      ...previous,
      [String(category.id)]: true,
    }));
  }

  /* ==========================================================
     CLEANUP MANUAL ANIMATION
  ========================================================== */

  useEffect(() => {
    return () => {
      if (arrowAnimationRef.current !== null) {
        cancelAnimationFrame(
          arrowAnimationRef.current
        );
      }
    };
  }, []);

  /* ==========================================================
     CATEGORY CARD
  ========================================================== */

  function renderCategory(category, index) {
    const duplicate =
      visibleCategories.length > 1 &&
      index >= visibleCategories.length;

    const imageFailed =
      failedImages[String(category.id)];

    const baseIndex =
      visibleCategories.length > 0
        ? index % visibleCategories.length
        : index;
    const pastel = getCategoryPastel(category.name, baseIndex);

    return (
      <article
        key={`${category.id}-${index}`}
        className="explore-category"
        style={{
          "--explore-pastel-bg": pastel.bg,
          "--explore-pastel-rim": pastel.rim,
          "--explore-pastel-border": pastel.border,
          "--explore-pastel-icon": pastel.icon,
        }}
        role="button"
        tabIndex={duplicate ? -1 : 0}
        aria-hidden={duplicate ? true : undefined}
        aria-label={
          duplicate
            ? undefined
            : `Shop ${category.name}`
        }
        onClick={() =>
          handleCategoryClick(category)
        }
        onKeyDown={(event) => {
          if (duplicate) return;

          if (
            event.key === "Enter" ||
            event.key === " "
          ) {
            event.preventDefault();
            handleCategoryClick(category);
          }
        }}
      >
        <div className="explore-category__visual">
          <div className="explore-category__ring">
            <div className="explore-category__image">
              {category.image_url && !imageFailed ? (
                <img
                  src={category.image_url}
                  alt={duplicate ? "" : category.name}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  onError={() =>
                    markImageFailed(category)
                  }
                />
              ) : (
                <span className="explore-category__fallback">
                  <Leaf
                    size={24}
                    strokeWidth={1.4}
                    aria-hidden="true"
                  />
                </span>
              )}
            </div>
          </div>

          <span
            className="explore-category__open"
            aria-hidden="true"
          >
            <ArrowUpRight size={12} />
          </span>
        </div>

        <h3>{category.name}</h3>
      </article>
    );
  }

  if (!visibleCategories.length) {
    return null;
  }

  return (
    <section
      className="explore-wellness"
      aria-labelledby="explore-wellness-title"
    >
      <div className="explore-wellness__header">
        <div className="explore-wellness__eyebrow">
          <span className="explore-wellness__eyebrow-line" />

          <Sparkles
            size={12}
            strokeWidth={1.7}
            aria-hidden="true"
          />

          <span>SHOP BY CATEGORY</span>

          <span className="explore-wellness__eyebrow-line" />
        </div>

        <h2 id="explore-wellness-title">
          Explore Wellness
        </h2>

        <p>
          Find everyday wellness, personal care,
          nutrition and lifestyle products.
        </p>
      </div>

      <div
        className="explore-carousel"
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
        }}
        onFocusCapture={() => {
          focusedRef.current = true;
        }}
        onBlurCapture={(event) => {
          if (
            !event.currentTarget.contains(
              event.relatedTarget
            )
          ) {
            focusedRef.current = false;
          }
        }}
      >
        {visibleCategories.length > 1 && (
          <button
            type="button"
            className="explore-carousel__arrow explore-carousel__arrow--left"
            aria-label="Previous categories"
            onClick={() => moveCategories("left")}
          >
            <ChevronLeft size={18} />
          </button>
        )}

        <div
          ref={viewportRef}
          className="explore-carousel__viewport"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onWheel={() => pauseAutoScroll(1500)}
          onClickCapture={(event) => {
            if (suppressClickRef.current) {
              event.stopPropagation();
              suppressClickRef.current = false;
            }
          }}
        >
          <div
            ref={trackRef}
            className="explore-carousel__track"
          >
            {carouselItems.map(renderCategory)}
          </div>
        </div>

        {visibleCategories.length > 1 && (
          <button
            type="button"
            className="explore-carousel__arrow explore-carousel__arrow--right"
            aria-label="Next categories"
            onClick={() => moveCategories("right")}
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>
    </section>
  );
}
