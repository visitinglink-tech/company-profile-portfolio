"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useParams } from "next/navigation";
import { getProjectById } from "../../services/api";

const HTMLFlipBook = dynamic(() => import("react-pageflip"), {
  ssr: false,
  loading: () => <div className="bg-transparent w-full h-full" />,
});

/* =======================
   PAGE COMPONENT
======================= */

const Page = React.forwardRef(({ image, number }, ref) => {
  const block = (e) => e.preventDefault();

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
          backgroundImage: `url("${image}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          transform: "translateZ(0)",
        }}
      />

      {/* Bookmark overlay */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-20"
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
   SINGLE BOOK ITEM
======================= */

function SingleBookView() {
  const params = useParams();
  const slug = params?.slug;

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  // FlipBook state
  const [currentPage, setCurrentPage] = useState(0);
  const flipBookRef = useRef(null);
  const hasFlippedInitially = useRef(false);
  const pageFlipReady = useRef(false);
  const isMountedRef = useRef(true);
  const timeoutRefs = useRef([]);
  const audioRef = useRef(null);
  const audioReadyRef = useRef(false);
  const imagesLoadedRef = useRef(false);
  const [isBookLoading, setIsBookLoading] = useState(true);
  const isAutomaticFlipRef = useRef(false);
  const automaticFlipCountRef = useRef(0);

  // Handle window resize
  useEffect(() => {
    isMountedRef.current = true;
    const update = () => {
      setIsMobile(window.innerWidth < 768);
    };
    update();
    window.addEventListener("resize", update);

    return () => {
      isMountedRef.current = false;
      window.removeEventListener("resize", update);
      // Clear timeouts
      timeoutRefs.current.forEach((timeout) => {
        if (timeout) clearTimeout(timeout);
      });
      timeoutRefs.current = [];
    };
  }, []);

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

  // Fetch book data
  useEffect(() => {
    const fetchBook = async () => {
      if (!slug) return;

      try {
        setLoading(true);
        const data = await getProjectById(slug);

        // Ensure we have pages
        if (!data.pages) data.pages = [];

        setBook(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching book:", err);
        setError("Book not found or could not be loaded.");
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [slug]);

  // Preload audio
  useEffect(() => {
    try {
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
  }, []);

  // Preload images
  useEffect(() => {
    if (!book || !book.pages || book.pages.length === 0) return;

    const preloadBookImages = async () => {
      if (imagesLoadedRef.current) return;

      setIsBookLoading(true);
      const imagePromises = book.pages.map((pagePath) => {
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = resolve;
          img.onerror = resolve;
          img.src = pagePath;
        });
      });

      try {
        await Promise.all(imagePromises);
        imagesLoadedRef.current = true;
        setIsBookLoading(false);
      } catch (error) {
        imagesLoadedRef.current = true;
        setIsBookLoading(false);
      }
    };

    preloadBookImages();
  }, [book]);

  // Handle Flip Sound
  const playFlipSound = (pageIndex) => {
    if (!isMountedRef.current) return;

    try {
      const audio = new Audio(
        "https://assets.mixkit.co/sfx/preview/mixkit-page-turn-1104.mp3",
      );
      audio.volume = pageIndex === 0 ? 0.3 : 0.2;
      audio.currentTime = 0;

      const playPromise = audio.play();

      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Silently handle
        });
      }
    } catch (error) {
      // Silently handle
    }
  };

  const onFlip = (e) => {
    if (!isMountedRef.current) return;

    const pageIndex = e.data;

    if (!isMobile) {
      requestAnimationFrame(() => {
        if (isMountedRef.current) {
          setCurrentPage(pageIndex);
        }
      });
    }

    if (pageIndex !== undefined && isMountedRef.current) {
      if (isAutomaticFlipRef.current) {
        if (automaticFlipCountRef.current < 2) {
          playFlipSound(pageIndex);
          automaticFlipCountRef.current++;
        }
      } else {
        playFlipSound(pageIndex);
      }
    }
  };

  const handleInit = () => {
    if (!isMountedRef.current) return;

    if (isBookLoading) {
      const checkImages = setInterval(() => {
        if (!isBookLoading && imagesLoadedRef.current) {
          clearInterval(checkImages);
          initializeBook();
        }
      }, 100);
      timeoutRefs.current.push(checkImages);
      return;
    }

    initializeBook();
  };

  const initializeBook = () => {
    if (!isMountedRef.current) return;

    console.log("initializeBook called");
    try {
      pageFlipReady.current = true;

      // Auto flip animation on start
      if (!hasFlippedInitially.current && !isBookLoading) {
        console.log("Starting auto flip sequence");
        const delay = isMobile ? 1200 : 900;
        const timeout1 = setTimeout(() => {
          if (!isMountedRef.current || !flipBookRef.current) return;

          try {
            // Access pageFlip instance safely
            const pageFlipObj = flipBookRef.current.pageFlip
              ? flipBookRef.current.pageFlip()
              : null;

            if (
              pageFlipObj &&
              typeof pageFlipObj.flip === "function" &&
              !hasFlippedInitially.current &&
              isMountedRef.current
            ) {
              hasFlippedInitially.current = true;
              console.log("Triggering first flip");

              requestAnimationFrame(() => {
                if (!isMountedRef.current || !flipBookRef.current) return;
                try {
                  const currentPageFlip = flipBookRef.current.pageFlip
                    ? flipBookRef.current.pageFlip()
                    : null;
                  if (currentPageFlip) {
                    automaticFlipCountRef.current = 0;
                    isAutomaticFlipRef.current = true;

                    currentPageFlip.flip(1, "top");

                    const timeout2 = setTimeout(() => {
                      if (!isMountedRef.current || !flipBookRef.current) return;
                      try {
                        const finalPageFlip = flipBookRef.current.pageFlip
                          ? flipBookRef.current.pageFlip()
                          : null;
                        if (finalPageFlip) {
                          console.log("Triggering flip back");
                          finalPageFlip.flip(0, "top");

                          setTimeout(() => {
                            isAutomaticFlipRef.current = false;
                            automaticFlipCountRef.current = 0;
                          }, 800);
                        }
                      } catch (error) {
                        console.error("Error in second flip:", error);
                        isAutomaticFlipRef.current = false;
                      }
                    }, 1200);
                    timeoutRefs.current.push(timeout2);
                  }
                } catch (error) {
                  console.error("Error in animation frame:", error);
                }
              });
            } else {
              console.warn("pageFlip object not ready or invalid", pageFlipObj);
            }
          } catch (error) {
            console.error("Error in first timeout:", error);
          }
        }, delay);
        timeoutRefs.current.push(timeout1);
      }
    } catch (error) {
      console.error("Error in initializeBook:", error);
    }
  };

  // Loading Screen using exact same style as ScrollLibrary
  if (loading || isBookLoading) {
    return (
      <AnimatePresence>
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
            <motion.img
              src="/visitinglink-logo-black.png"
              alt="Visitinglink"
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="h-10 md:h-12 w-auto object-contain brightness-0 invert mb-2"
            />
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
              Loading Project...
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  if (error || !book) {
    return (
      <div className="relative h-screen w-full bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || "Project not found"}</p>
          <a
            href="/"
            className="px-4 py-2 bg-zinc-900 text-white rounded hover:bg-zinc-800 transition-colors"
          >
            Back to Home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-screen w-full bg-white overflow-hidden select-none"
      style={{ WebkitTouchCallout: "none", userSelect: "none" }}
    >
      <section
        className={`h-[100dvh] w-full flex flex-col ${
          isMobile ? "justify-start pt-4" : "justify-center"
        } items-center relative`}
        style={{
          willChange: "transform",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        {/* Company logo (uploaded from admin): top-left, centred on phone */}
        {book.logo && (
          <img
            src={book.logo}
            alt={`${book.title} logo`}
            className={`absolute z-50 w-auto object-contain pointer-events-none ${
              isMobile
                ? "top-6 left-1/2 -translate-x-1/2 h-12 max-w-[60%]"
                : "top-6 left-8 h-16 max-w-[220px]"
            }`}
          />
        )}

        {/* Credit: top-right on desktop, bottom-centre on phone */}
        <div
          className={`absolute z-20 flex items-center gap-1.5 pointer-events-none ${
            isMobile ? "bottom-3 inset-x-0 justify-center" : "top-6 right-6"
          }`}
        >
          <span className="text-sm tracking-widest text-zinc-500">
            Created by
          </span>
          <img
            src="/visitinglink-logo-black.png"
            alt="VisitingLink"
            className="h-6 w-auto object-contain -ml-3"
          />
        </div>

        <div className="relative w-full h-full flex justify-center items-center">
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
                {book.pages.map((p, i) => (
                  <Page key={i} image={p} number={i + 1} />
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
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
              // 👇 PHONE BOOK SIZE: yahan se chhota/bada karo (w-[80%] = ScrollLibrary jitna)
              className="w-[70%] flex justify-center items-center"
              style={{
                willChange: "transform, opacity",
                backfaceVisibility: "hidden",
                perspective: 1000,
              }}
            >
              <HTMLFlipBook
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
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="h-screen w-full bg-zinc-950" />}>
      <SingleBookView />
    </Suspense>
  );
}