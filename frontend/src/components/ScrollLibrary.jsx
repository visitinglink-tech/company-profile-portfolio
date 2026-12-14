"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useSyncExternalStore,
  Suspense,
} from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import { getProjects, getProjectById } from "../services/api";
import LottieLoader from "./LottieLoader";

const HTMLFlipBook = dynamic(() => import("react-pageflip"), {
  ssr: false,
  loading: () => <div className="bg-transparent w-full h-full" />,
});

/* =======================
   IMAGE LOADER (10 first, then 6 per batch)
======================= */

const FIRST_BATCH = 10;
const NEXT_BATCH = 6;
const IMAGE_TIMEOUT = 20000;

const loadedImages = new Set();
const imageListeners = new Set();

const subscribeImages = (listener) => {
  imageListeners.add(listener);
  return () => imageListeners.delete(listener);
};

function loadImage(src, signal) {
  if (!src || loadedImages.has(src) || signal.aborted) return Promise.resolve();

  return new Promise((resolve) => {
    const img = new Image();
    let timer = null;

    const finish = (markLoaded) => {
      clearTimeout(timer);
      img.onload = img.onerror = null;
      signal.removeEventListener("abort", cancel);
      if (markLoaded) {
        loadedImages.add(src);
        imageListeners.forEach((listener) => listener());
      }
      resolve();
    };

    // User moved to another book: stop this download
    const cancel = () => {
      finish(false);
      img.src = "";
    };

    signal.addEventListener("abort", cancel);
    img.onload = () => finish(true);
    img.onerror = () => finish(true); // a broken image must not block the loader
    timer = setTimeout(() => finish(true), IMAGE_TIMEOUT);
    img.src = src;
  });
}

async function loadInBatches(pages, signal, onFirstBatch) {
  let start = 0;
  let size = FIRST_BATCH;

  while (start < pages.length && !signal.aborted) {
    const batch = pages.slice(start, start + size);
    await Promise.all(batch.map((src) => loadImage(src, signal)));
    if (signal.aborted) return;
    if (start === 0) onFirstBatch();
    start += size;
    size = NEXT_BATCH;
  }

  if (pages.length === 0 && !signal.aborted) onFirstBatch();
}

/* =======================
   PAGE COMPONENT
======================= */

const Page = React.forwardRef(({ image, number }, ref) => {
  const block = (e) => e.preventDefault();
  // Re-renders only this page when its image arrives (flipbook is not rebuilt)
  const isLoaded = useSyncExternalStore(
    subscribeImages,
    () => loadedImages.has(image),
    () => false,
  );

  return (
    <div
      ref={ref}
      className="relative w-full h-full bg-transparent select-none"
      onContextMenu={block}
      onDragStart={block}
      style={{
        overflow: "hidden",
        isolation: "isolate",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        WebkitTouchCallout: "none",
        userSelect: "none",
      }}
    >
      {/* Page image as background (no <img> tag) */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          backgroundImage: isLoaded ? `url("${image}")` : "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          transform: "translateZ(0)",
        }}
      />

      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 pointer-events-none">
          <span className="text-[10px] font-mono text-zinc-400 tracking-[0.4em] uppercase animate-pulse">
            Loading...
          </span>
        </div>
      )}

      {/* Bookmark overlay */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-50"
        style={{
          backgroundImage: `url("/bookmark.png")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          transform: "translateZ(0)",
        }}
      />

      {/* Page number */}
      <div className="absolute bottom-4 right-4 z-20 pointer-events-none">
        <span className="text-[10px] text-black/40">
          {String(number).padStart(2, "0")}
        </span>
      </div>

      {/* Protection overlay: sabse upar, transparent */}
      <div
        className="absolute inset-0 z-30"
        onContextMenu={block}
        onDragStart={block}
        style={{ background: "transparent" }}
      />
    </div>
  );
});

Page.displayName = "Page";

/* =======================
   BOOK ITEM
======================= */

function BookReelItem({
  book,
  index,
  isMobile,
  windowDims,
  onInit,
  shouldLoad,
  isSelectedBook,
  isReady,
  hasFailed,
  onRetry,
}) {
  const [currentPage, setCurrentPage] = useState(0);
  const flipBookRef = useRef(null);
  const hasFlippedInitially = useRef(false);
  const pageFlipReady = useRef(false);
  const isMountedRef = useRef(true);
  const timeoutRefs = useRef([]);
  const audioRef = useRef(null);
  const audioReadyRef = useRef(false);
  const isAutomaticFlipRef = useRef(false);
  const automaticFlipCountRef = useRef(0);

  const pagesCount = book.pages ? book.pages.length : 0;

  // Preload audio when book starts loading
  useEffect(() => {
    if (!isSelectedBook) return;

    try {
      // Use Mixkit which is more reliable
      audioRef.current = new Audio(
        "https://assets.mixkit.co/sfx/preview/mixkit-page-turn-1104.mp3",
      );
      audioRef.current.volume = 0.2;
      audioRef.current.preload = "auto";

      const handleCanPlay = () => {
        audioReadyRef.current = true;
      };

      const handleError = () => {
        audioReadyRef.current = false;
      };

      audioRef.current.addEventListener("canplaythrough", handleCanPlay);
      audioRef.current.addEventListener("error", handleError);
      audioRef.current.load();

      return () => {
        if (audioRef.current) {
          audioRef.current.removeEventListener("canplaythrough", handleCanPlay);
          audioRef.current.removeEventListener("error", handleError);
        }
      };
    } catch (error) {
      audioReadyRef.current = false;
    }
  }, [isSelectedBook]);

  // Save opened book to localStorage
  useEffect(() => {
    if (isSelectedBook && isReady && pagesCount > 0) {
      try {
        const openedBooks = JSON.parse(
          localStorage.getItem("openedBooks") || "[]",
        );
        if (!openedBooks.includes(book.id)) {
          openedBooks.push(book.id);
          localStorage.setItem("openedBooks", JSON.stringify(openedBooks));
        }
      } catch (error) {
        // Silently handle localStorage errors
      }
    }
  }, [isSelectedBook, isReady, pagesCount, book.id]);

  // Cleanup function
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      // Clear all timeouts
      timeoutRefs.current.forEach((timeout) => {
        if (timeout) clearTimeout(timeout);
      });
      timeoutRefs.current = [];

      // Safely cleanup flip book
      try {
        if (flipBookRef.current) {
          const pageFlip = flipBookRef.current?.pageFlip?.();
          if (pageFlip && typeof pageFlip.destroy === "function") {
            // Don't call destroy as it might cause removeChild errors
            // The library should handle cleanup itself
          }
        }
      } catch (error) {
        // Silently handle cleanup errors
      }
    };
  }, []);

  // Reliable audio playback function
  const playFlipSound = (pageIndex) => {
    if (!isMountedRef.current) return;

    try {
      // Use Mixkit as primary source (more reliable)
      const audio = new Audio(
        "https://assets.mixkit.co/sfx/preview/mixkit-page-turn-1104.mp3",
      );
      audio.volume = pageIndex === 0 ? 0.3 : 0.2;
      audio.currentTime = 0;

      // Play immediately
      const playPromise = audio.play();

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            // Audio started playing successfully
          })
          .catch((error) => {
            // If autoplay is blocked, try loading first
            audio.load();
            audio.addEventListener(
              "canplaythrough",
              () => {
                if (isMountedRef.current) {
                  audio.currentTime = 0;
                  audio.play().catch(() => {
                    // Silently handle - may need user interaction
                  });
                }
              },
              { once: true },
            );
          });
      }
    } catch (error) {
      // Silently handle audio errors
    }
  };

  // Wait for pageFlip to be ready before triggering animation
  const handleInit = () => {
    if (!isMountedRef.current) return;

    // The flipbook mounts only after the first batch, so images are ready here
    initializeBook();
  };

  const initializeBook = () => {
    if (!isMountedRef.current) return;

    try {
      if (onInit) onInit();
      pageFlipReady.current = true;

      // For the selected book (first book), trigger flip animation after initialization
      // Works for both desktop and mobile
      if (isSelectedBook && !hasFlippedInitially.current) {
        const delay = isMobile ? 1200 : 900;
        const timeout1 = setTimeout(() => {
          if (!isMountedRef.current || !flipBookRef.current) return;

          try {
            const pageFlip = flipBookRef.current?.pageFlip?.();
            if (
              pageFlip &&
              typeof pageFlip.flip === "function" &&
              !hasFlippedInitially.current &&
              isMountedRef.current
            ) {
              hasFlippedInitially.current = true;
              // Use requestAnimationFrame for smoother animation
              requestAnimationFrame(() => {
                if (!isMountedRef.current || !flipBookRef.current) return;
                try {
                  // Check if pageFlip is still valid
                  const currentPageFlip = flipBookRef.current?.pageFlip?.();
                  if (
                    currentPageFlip &&
                    typeof currentPageFlip.flip === "function" &&
                    isMountedRef.current
                  ) {
                    // Reset counter for automatic flips
                    automaticFlipCountRef.current = 0;
                    isAutomaticFlipRef.current = true;

                    // Flip to page 1 - onFlip will be called and will play sound (count = 0, so it plays)
                    currentPageFlip.flip(1, "top");

                    // Hold for 1.2 seconds
                    const timeout2 = setTimeout(() => {
                      if (!isMountedRef.current || !flipBookRef.current) return;
                      try {
                        const finalPageFlip = flipBookRef.current?.pageFlip?.();
                        if (
                          finalPageFlip &&
                          typeof finalPageFlip.flip === "function" &&
                          isMountedRef.current
                        ) {
                          // Flip back to cover - onFlip will be called and will play sound (count = 1, so it plays)
                          finalPageFlip.flip(0, "top");

                          // Reset flag after both automatic flips are complete
                          setTimeout(() => {
                            isAutomaticFlipRef.current = false;
                            automaticFlipCountRef.current = 0;
                          }, 800);
                        }
                      } catch (error) {
                        // Silently handle error - prevent removeChild errors
                        isAutomaticFlipRef.current = false;
                        automaticFlipCountRef.current = 0;
                      }
                    }, 1200);
                    timeoutRefs.current.push(timeout2);
                  }
                } catch (error) {
                  // Silently handle error - prevent removeChild errors
                }
              });
            }
          } catch (error) {
            // Silently handle error - prevent removeChild errors
          }
        }, delay);
        timeoutRefs.current.push(timeout1);
      }
    } catch (error) {
      // Silently handle initialization errors
    }
  };

  // Trigger initial half-flip animation when book becomes visible (for non-selected books)
  useEffect(() => {
    if (!shouldLoad || isSelectedBook || !isMountedRef.current) return;

    const sectionElement = document.getElementById(`reel-${index}`);
    if (!sectionElement) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (
            entry.isIntersecting &&
            !hasFlippedInitially.current &&
            isMountedRef.current
          ) {
            // Wait for pageFlip to be ready
            const checkAndFlip = () => {
              if (!isMountedRef.current) return;

              if (!pageFlipReady.current || !flipBookRef.current) {
                const timeout = setTimeout(checkAndFlip, 100);
                timeoutRefs.current.push(timeout);
                return;
              }

              if (!isMountedRef.current) return;

              hasFlippedInitially.current = true;
              const timeout1 = setTimeout(
                () => {
                  if (!isMountedRef.current || !flipBookRef.current) return;

                  try {
                    const pageFlip = flipBookRef.current?.pageFlip?.();
                    if (
                      pageFlip &&
                      typeof pageFlip.flip === "function" &&
                      isMountedRef.current
                    ) {
                      // Use requestAnimationFrame for smoother animation
                      requestAnimationFrame(() => {
                        if (!isMountedRef.current || !flipBookRef.current)
                          return;
                        try {
                          // Check if pageFlip is still valid
                          const currentPageFlip =
                            flipBookRef.current?.pageFlip?.();
                          if (
                            currentPageFlip &&
                            typeof currentPageFlip.flip === "function" &&
                            isMountedRef.current
                          ) {
                            // Flip to page 1
                            isAutomaticFlipRef.current = true;
                            currentPageFlip.flip(1, "top");
                            // Hold for 1.2 seconds
                            const timeout2 = setTimeout(() => {
                              if (!isMountedRef.current || !flipBookRef.current)
                                return;
                              try {
                                const finalPageFlip =
                                  flipBookRef.current?.pageFlip?.();
                                if (
                                  finalPageFlip &&
                                  typeof finalPageFlip.flip === "function" &&
                                  isMountedRef.current
                                ) {
                                  // Flip back to cover
                                  isAutomaticFlipRef.current = true;
                                  finalPageFlip.flip(0, "top");
                                  // Reset flag after a short delay
                                  setTimeout(() => {
                                    isAutomaticFlipRef.current = false;
                                  }, 100);
                                }
                              } catch (error) {
                                // Silently handle error - prevent removeChild errors
                                isAutomaticFlipRef.current = false;
                              }
                            }, 1200);
                            timeoutRefs.current.push(timeout2);
                          }
                        } catch (error) {
                          // Silently handle error - prevent removeChild errors
                        }
                      });
                    }
                  } catch (error) {
                    // Silently handle error - prevent removeChild errors
                  }
                },
                isMobile ? 1000 : 800,
              );
              timeoutRefs.current.push(timeout1);
            };

            checkAndFlip();
          }
        });
      },
      { threshold: 0.5 },
    );

    observer.observe(sectionElement);

    return () => {
      observer.disconnect();
    };
  }, [shouldLoad, index, isMobile, isSelectedBook]);

  // Not allowed to load yet (too far down the list)
  if (!shouldLoad)
    return (
      <section id={`reel-${index}`} className="h-screen w-full snap-start" />
    );

  // First batch not ready yet -> placeholder
  // (the flipbook is mounted only once it can show real pages)
  if (!isReady || pagesCount === 0)
    return (
      <section
        id={`reel-${index}`}
        className="h-screen w-full snap-start flex items-center justify-center"
      >
        <div className="text-center">
          <h2 className="text-2xl font-semibold uppercase tracking-tighter text-zinc-900">
            {book.title}
          </h2>
          {hasFailed ? (
            <button
              onClick={onRetry}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded"
            >
              Retry
            </button>
          ) : (
            <div className="text-[10px] font-mono text-zinc-400 mt-3 tracking-[0.4em] uppercase">
              {isReady ? "No pages" : "Loading..."}
            </div>
          )}
        </div>
      </section>
    );

  const onFlip = (e) => {
    if (!isMountedRef.current) return;

    const pageIndex = e.data;

    if (!isMobile) {
      // Use requestAnimationFrame for smoother state updates
      requestAnimationFrame(() => {
        if (isMountedRef.current) {
          setCurrentPage(pageIndex);
        }
      });
    }

    // Play flip sound
    // For automatic flips on selected book, we want exactly 2 sounds (one for each flip)
    // For manual flips, play sound normally
    if (pageIndex !== undefined && isMountedRef.current) {
      if (isAutomaticFlipRef.current && isSelectedBook) {
        // This is an automatic flip on the selected book
        // Only play sound for the first 2 automatic flips (count 0 and 1)
        if (automaticFlipCountRef.current < 2) {
          playFlipSound(pageIndex);
          automaticFlipCountRef.current++;
        }
        // After 2 sounds, don't play any more for automatic flips
      } else {
        // Normal flip (manual or not selected book) - always play sound
        playFlipSound(pageIndex);
      }
    }

    // Auto-scroll to next book when finished
    if (pageIndex === book.pages.length - 1 && isMountedRef.current) {
      const timeout = setTimeout(() => {
        if (!isMountedRef.current) return;
        const nextSection = document.getElementById(`reel-${index + 1}`);
        if (nextSection) {
          nextSection.scrollIntoView({ behavior: "smooth" });
        }
      }, 1500);
      timeoutRefs.current.push(timeout);
    }
  };

  return (
    <section
      id={`reel-${index}`}
      className={`h-screen w-full snap-start flex flex-col ${
        isMobile ? "justify-start pt-4" : "justify-center"
      } items-center relative`}
      style={{
        willChange: "transform",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
      }}
    >
      {/* Book Title Display */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: isMobile ? 0.2 : 0.3,
          duration: isMobile ? 0.4 : 0.5,
          ease: [0.25, 0.46, 0.45, 0.94],
        }}
        className={`absolute ${
          isMobile ? "top-6" : "top-12"
        } left-1/2 -translate-x-1/2 z-0 px-4`}
        style={{
          willChange: "opacity, transform",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <h2
          className={`${
            isMobile ? "text-2xl" : "text-2xl md:text-3xl"
          } font-semibold text-nowrap uppercase tracking-tighter text-zinc-900 text-center`}
        >
          {book.title}
        </h2>
        <div
          className="h-1 bg-red-600 md:mt-2 mx-auto"
          style={{ width: isMobile ? "80%" : "100%" }}
        />
      </motion.div>

      <div
        className={`relative w-full ${
          isMobile ? "h-[85vh] mt-16" : "h-[70vh] mt-24"
        } flex justify-center items-center`}
      >
        {!isMobile ? (
          <motion.div
            animate={{
              x:
                currentPage === 0
                  ? "-25%"
                  : currentPage === book.pages.length - 1
                    ? "25%"
                    : "0%",
            }}
            transition={{
              type: "spring",
              damping: 30,
              stiffness: 120,
              mass: 0.5,
            }}
            style={{
              willChange: "transform",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            {/* ================= DESKTOP BOOK ================= */}
            <HTMLFlipBook
              key={`desktop-${book.id}-${book.pages.length}`}
              ref={flipBookRef}
              onInit={handleInit}
              width={454}
              height={620}
              size="fixed"
              showCover={true}
              startPage={0}
              usePortrait={false}
              onFlip={onFlip}
              drawShadow={false}
              flippingTime={1000}
              swipeDistance={30}
              showPageCorners={false}
              disableFlipByClick
              useMouseEvents={true}
              mobileScrollSupport
              clickEventForward={false}
              style={{
                backgroundColor: "transparent",
                willChange: "transform",
                transform: "translateZ(0)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                WebkitTransform: "translateZ(0)",
                WebkitPerspective: 1000,
              }}
            >
              {/* COVER */}
              <Page image={book.pages[0]} number={1} />

              {/* BACK OF COVER */}
              <Page image={book.pages[1]} number={2} />

              {/* REST PAGES */}
              {book.pages.slice(2).map((p, i) => (
                <Page key={i} image={p} number={i + 3} />
              ))}
            </HTMLFlipBook>
          </motion.div>
        ) : (
          /* ================= MOBILE BOOK ================= */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.4,
              delay: 0.15,
              ease: [0.25, 0.46, 0.45, 0.94], // Custom easing for smoother animation
            }}
            className="w-[80%] flex justify-center items-center"
            style={{
              willChange: "transform, opacity",
              backfaceVisibility: "hidden",
              perspective: 1000,
            }}
          >
            <HTMLFlipBook
              key={`mobile-${book.id}-${book.pages.length}`}
              ref={flipBookRef}
              onInit={handleInit}
              width={350}
              height={500}
              size="fixed"
              showCover={false}
              usePortrait={true}
              onFlip={onFlip}
              drawShadow={true}
              maxShadowOpacity={0.15}
              flippingTime={isMobile ? 600 : 800}
              swipeDistance={isMobile ? 25 : 30}
              showPageCorners={false}
              useMouseEvents={true}
              pageSpacing={2}
              mobileScrollSupport
              clickEventForward={false}
              style={{
                willChange: "transform",
                transform: "translateZ(0)",
                width: "100%",
                height: "100%",
                maxWidth: "100%",
                maxHeight: "100%",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                WebkitTransform: "translateZ(0)",
                WebkitPerspective: 1000,
              }}
            >
              {book.pages.map((p, i) => (
                <Page key={i} image={p} number={i + 1} />
              ))}
            </HTMLFlipBook>
          </motion.div>
        )}
      </div>
    </section>
  );
}

/* =======================
   MAIN LIBRARY
======================= */

function LibraryContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  // Get slug from dynamic route params or fallback to query param
  const slugFromParams =
    params?.slug || (params && typeof params === "object" ? params.slug : null);
  const selectedId =
    slugFromParams ||
    searchParams?.get("id") ||
    searchParams?.get("slug") ||
    null; // Can be slug, MongoDB _id, or number

  const [isMobile, setIsMobile] = useState(false);
  const [windowDims, setWindowDims] = useState({ width: 1200, height: 800 });
  const [mounted, setMounted] = useState(false);
  const [isBookReady, setIsBookReady] = useState(false);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0); // which reel is currently on screen
  const pagesRequestRef = useRef(new Map()); // bookId -> promise of its page URLs
  const [readyIds, setReadyIds] = useState(() => new Set()); // first batch done
  const [failedId, setFailedId] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  // Basic download / inspect deterrents
  useEffect(() => {
    const block = (e) => e.preventDefault();

    const onKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (
        e.key === "F12" ||
        (e.ctrlKey && ["s", "u", "p"].includes(key)) ||
        (e.ctrlKey && e.shiftKey && ["i", "j", "c"].includes(key)) ||
        (e.metaKey && ["s", "u", "p"].includes(key)) ||
        (e.metaKey && e.altKey && ["i", "j", "c"].includes(key))
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Fetch basic book info (cover, title, category, id) - no pages
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);

        // Only fetch cover, title, category, slug, and _id (id) - no pages
        const projects = await getProjects([
          "cover",
          "title",
          "category",
          "slug",
          "_id",
        ]);

        if (!Array.isArray(projects)) {
          console.error("Projects is not an array:", projects);
          throw new Error("Invalid response format: expected array");
        }

        // Transform backend data to match frontend structure
        const transformedBooks = projects.map((project) => ({
          id: project._id || project.id,
          slug: project.slug || project._id || project.id,
          title: project.title || "Untitled",
          category: project.category || "Uncategorized",
          cover: project.cover || "",
          pages: [], // Pages are loaded lazily (see fetchPagesFor)
        }));

        setBooks(transformedBooks);
        setError(null);
      } catch (err) {
        console.error("Error fetching books:", err);
        setError(`Failed to load books: ${err.message || "Unknown error"}`);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // Fetch the page URLs of ONE book and merge them into `books`
  const fetchPagesFor = (target) => {
    const key = String(target.id);
    const cache = pagesRequestRef.current;

    if (!cache.has(key)) {
      const request = getProjectById(target.slug || target.id)
        .then((fullBook) => {
          const pages = fullBook.pages || [];
          setBooks((prev) =>
            prev.map((b) =>
              b.id === target.id
                ? {
                    ...b,
                    pages,
                    title: fullBook.title || b.title,
                    category: fullBook.category || b.category,
                    cover: fullBook.cover || b.cover,
                  }
                : b,
            ),
          );
          return pages;
        })
        .catch((err) => {
          cache.delete(key); // allow retry later
          throw err;
        });
      cache.set(key, request);
    }

    return cache.get(key);
  };

  useEffect(() => {
    setMounted(true);
    const update = () => {
      setIsMobile(window.innerWidth < 768);
      setWindowDims({ width: window.innerWidth, height: window.innerHeight });
    };
    update();
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("resize", update);
    };
  }, []);

  // Find selected book index - check both slug and id
  const selectedIndex = selectedId
    ? books.findIndex((b) => {
        const bookSlug = (b.slug || "").toString();
        const bookId = (b.id || "").toString();
        const selectedIdStr = selectedId.toString();
        return (
          (bookSlug && bookSlug === selectedIdStr) ||
          (bookId && bookId === selectedIdStr)
        );
      })
    : -1;

  // Filter books to only show selected book and books after it (no preceding books)
  // Reorder so selected book is first
  const filteredBooks =
    selectedIndex >= 0
      ? [
          books[selectedIndex], // Selected book first
          ...books.slice(selectedIndex + 1), // Books after selected book
        ]
      : books;

  const activeBook = filteredBooks[activeIndex];
  const nextBook = filteredBooks[activeIndex + 1];

  // ONE book at a time: current book completely, then the next one.
  // Scrolling to another book aborts this queue and starts a new one.
  useEffect(() => {
    if (!activeBook) return;
    const controller = new AbortController();
    const { signal } = controller;

    const loadBook = async (book) => {
      const pages = await fetchPagesFor(book);
      if (signal.aborted) return;
      await loadInBatches(pages, signal, () =>
        setReadyIds((prev) => new Set(prev).add(book.id)),
      );
    };

    const run = async () => {
      setFailedId(null);
      try {
        await loadBook(activeBook);
      } catch (err) {
        console.error("Error loading book:", activeBook.id, err);
        if (!signal.aborted) setFailedId(activeBook.id);
        return;
      }

      if (!nextBook || signal.aborted) return;

      try {
        await loadBook(nextBook);
      } catch (err) {
        // Will be retried when the user reaches this book
        console.error("Error prefetching book:", nextBook.id, err);
      }
    };

    run();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBook?.id, nextBook?.id, retryCount]);

  const activeFailed = Boolean(activeBook && failedId === activeBook.id);
  const activeWaiting = Boolean(
    activeBook && !activeFailed && !readyIds.has(activeBook.id),
  );
  // The first flipbook also needs to finish initialising
  const openingWaiting =
    activeIndex === 0 && activeBook?.pages?.length > 0 && !isBookReady;
  const showLoader = loading || !mounted || activeWaiting || openingWaiting;

  // Track which reel is on screen
  const handleScroll = (e) => {
    const el = e.currentTarget;
    if (!el.clientHeight) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  };

  // Set callback for when book is ready
  const handleBookReady = () => {
    setIsBookReady(true);
  };

  useEffect(() => {
    if (mounted && isBookReady && filteredBooks.length > 0) {
      // Scroll to the first book (which is the selected one)
      document
        .getElementById(`reel-0`)
        ?.scrollIntoView({ behavior: "instant" });
    }
  }, [mounted, isBookReady, filteredBooks.length]);

  // Note: custom loader handles all loading states (shows when !mounted || !isBookReady)

  if (error) {
    return (
      <div className="relative h-screen w-full bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-screen w-full bg-white overflow-hidden select-none"
      style={{ WebkitTouchCallout: "none", userSelect: "none" }}
    >
      <AnimatePresence>
        {showLoader && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[500] bg-zinc-950 flex flex-col items-center justify-center"
          >
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
              <div className="absolute -inset-[100%] bg-[radial-gradient(45%_50%_at_50%_50%,rgba(220,38,38,0.05)_0%,transparent_100%)] rotate-12 transform-gpu" />
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <LottieLoader className="w-44 h-44 mb-2" invert />
              <motion.h2
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-4xl font-black uppercase tracking-tighter text-white"
              >
                VISITING <span className="text-red-600">LINK.</span>
              </motion.h2>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{
                  duration: 1.5,
                  ease: "easeInOut",
                  repeat: Infinity,
                }}
                className="h-1 bg-red-600 mt-2"
              />
              <div className="text-[10px] font-mono text-zinc-400 mt-4 tracking-[0.4em] uppercase text-center animate-pulse">
                Loading Archive...
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        onScroll={handleScroll}
        className={`h-screen w-full overflow-y-scroll overflow-x-hidden snap-y snap-mandatory bg-white ${
          isMobile ? "overscroll-none" : ""
        }`}
      >
        {mounted &&
          filteredBooks.map((book, idx) => (
            <BookReelItem
              key={book.id}
              book={book}
              index={idx}
              isMobile={isMobile}
              windowDims={windowDims}
              shouldLoad={idx <= activeIndex + 1}
              isSelectedBook={idx === 0}
              isReady={readyIds.has(book.id)}
              hasFailed={failedId === book.id}
              onRetry={() => setRetryCount((n) => n + 1)}
              onInit={
                idx === 0
                  ? () => {
                      // Wait a bit for the book to fully initialize
                      setTimeout(() => {
                        handleBookReady();
                      }, 500);
                    }
                  : undefined
              }
            />
          ))}
      </div>
    </div>
  );
}

/* =======================
   EXPORT
======================= */

export default function ScrollLibrary() {
  return (
    <Suspense fallback={<div className="h-screen w-full bg-black" />}>
      <LibraryContent />
    </Suspense>
  );
}
