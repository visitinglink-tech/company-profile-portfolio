import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Save,
  Search,
  ChevronDown,
  Upload,
  Link as LinkIcon,
  QrCode,
  Download,
  ChevronUp,
  ChevronDown as ChevronDownIcon,
  GripVertical,
  Check,
  Copy,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  projectsAPI,
  uploadAPI,
  Project,
  ProjectListItem,
  projectToListItem,
} from "../lib/api";
import { publicBookUrl } from "../lib/site";
import { compressImageForUpload } from "../utils/compressImage";
import { pdfToImageFiles } from "../utils/pdfToImages";

interface BookPage {
  id: string;
  url: string;
  file?: File;
  isNew: boolean;
}

/** Frozen form state for async save (optimistic create closes the modal first) */
interface SaveSnapshot {
  editingProject: Project | null;
  formData: {
    title: string;
    category: string;
    cover: string;
    logo: string;
    pages: string;
  };
  bookPages: BookPage[];
  uploadMode: "file" | "url" | "page";
  logoUploadMode: "file" | "url";
  pageUploadMode: "file" | "url" | "pdf";
  selectedFile: File | null;
  selectedLogoFile: File | null;
  previewUrl: string;
  logoPreviewUrl: string;
}

function cardPageCount(p: ProjectListItem): number {
  const n = p.pageCount;
  if (typeof n === "number" && Number.isFinite(n)) return n;
  if (typeof n === "string" && n !== "") {
    const v = parseInt(n, 10);
    return Number.isFinite(v) ? v : 0;
  }
  return 0;
}

export default function AdminPanel() {
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  /** Set when opening edit so the modal title stays "Edit Book" while details load */
  const [pendingEditId, setPendingEditId] = useState<string | null>(null);
  /** One round-trip when opening edit (was 5 sequential partial fetches) */
  const [editLoadingBook, setEditLoadingBook] = useState(false);
  const [qrLoadingId, setQrLoadingId] = useState<string | null>(null);
  const [listLoading, setListLoading] = useState(false);
  const [savingBook, setSavingBook] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [staggerList, setStaggerList] = useState(false);
  const [visibleCardCount, setVisibleCardCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "title">("date");
  const [uploadMode, setUploadMode] = useState<"file" | "url" | "page">("file");
  const [logoUploadMode, setLogoUploadMode] = useState<"file" | "url">("url");
  const [pageUploadMode, setPageUploadMode] = useState<"file" | "url" | "pdf">(
    "pdf",
  );
  /** Progress while a PDF is being split into page images (null = not converting) */
  const [pdfConverting, setPdfConverting] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedLogoFile, setSelectedLogoFile] = useState<File | null>(null);
  const [bookPages, setBookPages] = useState<BookPage[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string>("");
  const [isCopied, setIsCopied] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedProjectForQR, setSelectedProjectForQR] =
    useState<Project | null>(null);
  const qrCodeRef = useRef<HTMLDivElement>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] =
    useState<ProjectListItem | null>(null);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    cover: "",
    logo: "",
    pages: "",
  });
  const coverInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const showEditShimmer = Boolean(
    (pendingEditId || editingProject) && editLoadingBook,
  );
  const editLoadingPlaceholder = "Loading…";
  /** Cover used by the "1st Page" option; follows page reordering */
  const firstPageUrl = bookPages.find((p) => p.url.trim())?.url ?? "";

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sortProjectsList = (list: ProjectListItem[]) =>
    [...list].sort((a, b) => {
      if (sortBy === "date") {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      }
      return a.title.localeCompare(b.title);
    });

  const fetchProjects = async () => {
    try {
      setListLoading(true);
      const data = await projectsAPI.getListSummary();
      setProjects(sortProjectsList(data));
    } catch (error) {
      console.error("Error fetching projects:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch projects";
      console.error("Full error:", errorMessage);
      // Only show alert for actual errors, not empty results
      if (
        errorMessage.includes("Failed to connect") ||
        errorMessage.includes("NetworkError")
      ) {
        alert(
          `Cannot connect to backend server. Please make sure the backend is running on http://localhost:5000`,
        );
      } else if (
        !errorMessage.includes("404") &&
        !errorMessage.includes("No projects")
      ) {
        // Don't show alert for empty results, just log
        console.warn("No projects found or API error:", errorMessage);
      }
      setProjects([]);
    } finally {
      setListLoading(false);
    }
  };

  const filteredProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.category.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [projects, searchTerm],
  );

  const displayedProjects = useMemo(
    () => filteredProjects.slice(0, visibleCardCount),
    [filteredProjects, visibleCardCount],
  );

  useEffect(() => {
    if (!staggerList) {
      setVisibleCardCount(filteredProjects.length);
      return;
    }
    setVisibleCardCount(0);
    if (filteredProjects.length === 0) {
      setStaggerList(false);
      return;
    }
    let cancelled = false;
    let v = 0;
    const tick = () => {
      if (cancelled) return;
      v = Math.min(v + 2, filteredProjects.length);
      setVisibleCardCount(v);
      if (v < filteredProjects.length) {
        window.setTimeout(tick, 55);
      } else {
        setStaggerList(false);
      }
    };
    window.setTimeout(tick, 0);
    return () => {
      cancelled = true;
    };
  }, [filteredProjects, staggerList]);

  const openModal = async (project?: ProjectListItem) => {
    setSelectedFile(null);
    setSelectedLogoFile(null);
    setUploadMode("file");
    setLogoUploadMode("url");
    setPageUploadMode("pdf");
    setPdfConverting(null);

    if (project) {
      const id = String(project.id || project._id || "");
      setPendingEditId(id);
      setEditLoadingBook(true);
      setEditingProject(null);
      setFormData({
        title: "",
        category: "",
        cover: "",
        logo: "",
        pages: "",
      });
      setPreviewUrl("");
      setLogoPreviewUrl("");
      setBookPages([]);
      setIsModalOpen(true);
      try {
        const doc = await projectsAPI.getById(id);
        const pages = Array.isArray(doc.pages) ? doc.pages : [];
        setFormData({
          title: doc.title ?? "",
          category: doc.category ?? "",
          cover: doc.cover ?? "",
          logo: doc.logo || "",
          pages: pages.join(", "),
        });
        setPreviewUrl(doc.cover || "");
        setLogoPreviewUrl(doc.logo || "");
        if (doc.cover && doc.cover === pages[0]) setUploadMode("page");
        setEditLoadingBook(false);

        const merged: Project = {
          _id: doc._id,
          id: doc._id || doc.id,
          slug: doc.slug,
          title: doc.title,
          category: doc.category,
          cover: doc.cover ?? "",
          logo: doc.logo || "",
          pages,
        };
        setEditingProject(merged);
        setPendingEditId(null);

        setBookPages(
          pages.map((url) => ({
            id: Math.random().toString(36).substr(2, 9),
            url,
            isNew: false,
          })),
        );
      } catch (error) {
        console.error("Error loading book:", error);
        const msg =
          error instanceof Error ? error.message : "Failed to load book";
        alert(msg);
        setPendingEditId(null);
        setEditLoadingBook(false);
        setIsModalOpen(false);
      }
      return;
    }

    setPendingEditId(null);
    setEditLoadingBook(false);
    setEditingProject(null);
    setFormData({
      title: "",
      category: "",
      cover: "",
      logo: "",
      pages: "",
    });
    setPreviewUrl("");
    setLogoPreviewUrl("");
    setBookPages([]);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setPendingEditId(null);
    setEditLoadingBook(false);
    setEditingProject(null);
    setFormData({
      title: "",
      category: "",
      cover: "",
      logo: "",
      pages: "",
    });
    setSelectedFile(null);
    setSelectedLogoFile(null);
    setBookPages([]);
    setUploadMode("file");
    setLogoUploadMode("url");
    setPageUploadMode("pdf");
    setPdfConverting(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePageFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newPages: BookPage[] = files.map((file) => ({
        id: Math.random().toString(36).substr(2, 9),
        url: URL.createObjectURL(file), // Create temporary object URL for preview
        file,
        isNew: true,
      }));
      setBookPages((prev) => [...prev, ...newPages]);
    }
    // Reset input value so allowing same file selection again if needed (though typically covered by appending)
    e.target.value = "";
  };

  /** PDF -> one JPG per page, added to bookPages like normal uploaded image files */
  const handlePdfSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      alert("Please select a PDF file");
      return;
    }

    try {
      setPdfConverting({ current: 0, total: 0 });
      const imageFiles = await pdfToImageFiles(file, {
        onProgress: (current, total) => setPdfConverting({ current, total }),
      });

      const newPages: BookPage[] = imageFiles.map((f) => ({
        id: Math.random().toString(36).substr(2, 9),
        url: URL.createObjectURL(f),
        file: f,
        isNew: true,
      }));
      setBookPages((prev) => [...prev, ...newPages]);
    } catch (error) {
      console.error("PDF conversion failed:", error);
      alert(
        "Could not read this PDF. It may be corrupted or password protected.",
      );
    } finally {
      setPdfConverting(null);
    }
  };

  const persistBookFromSnapshot = async (
    snapshot: SaveSnapshot,
    fastCompress: boolean,
  ): Promise<Project> => {
    const needCover = snapshot.uploadMode === "file" && snapshot.selectedFile;
    const needLogo =
      snapshot.logoUploadMode === "file" && snapshot.selectedLogoFile;
    const pagesToUpload = snapshot.bookPages.filter((p) => p.isNew && p.file);
    const needPages = pagesToUpload.length > 0;

    /** Smaller outputs + JPEG-only + skip re-encode under threshold = less CPU and faster uploads */
    const cCover = fastCompress
      ? {
          maxEdge: 900,
          quality: 0.66,
          skipBelowBytes: 512 * 1024,
          fastEncoding: true as const,
        }
      : {
          maxEdge: 1150,
          quality: 0.72,
          skipBelowBytes: 384 * 1024,
          fastEncoding: true as const,
        };
    const cLogo = fastCompress
      ? {
          maxEdge: 400,
          quality: 0.7,
          skipBelowBytes: 256 * 1024,
          fastEncoding: true as const,
        }
      : {
          maxEdge: 480,
          quality: 0.76,
          skipBelowBytes: 200 * 1024,
          fastEncoding: true as const,
        };
    const cPages = fastCompress
      ? {
          maxEdge: 1000,
          quality: 0.64,
          skipBelowBytes: 384 * 1024,
          fastEncoding: true as const,
        }
      : {
          maxEdge: 1200,
          quality: 0.68,
          skipBelowBytes: 384 * 1024,
          fastEncoding: true as const,
        };

    const [coverFile, logoFile, pageFiles] = await Promise.all([
      needCover
        ? compressImageForUpload(snapshot.selectedFile!, cCover)
        : Promise.resolve(null),
      needLogo
        ? compressImageForUpload(snapshot.selectedLogoFile!, cLogo)
        : Promise.resolve(null),
      needPages
        ? Promise.all(
            pagesToUpload.map((p) => compressImageForUpload(p.file!, cPages)),
          )
        : Promise.resolve([] as File[]),
    ]);

    let coverUrl = snapshot.formData.cover;
    let logoUrl = snapshot.formData.logo;
    let pageUrls: string[] = [];

    if (needCover || needLogo || needPages) {
      const bundle = await uploadAPI.uploadBookAssets({
        cover: coverFile ?? undefined,
        logo: logoFile ?? undefined,
        pages: pageFiles.length ? pageFiles : undefined,
      });
      if (needCover && bundle.coverUrl) coverUrl = bundle.coverUrl;
      if (needLogo && bundle.logoUrl) logoUrl = bundle.logoUrl;
      const uploadedUrls = needPages ? bundle.pageUrls : [];
      let uploadIndex = 0;
      if (snapshot.bookPages.length > 0) {
        pageUrls = snapshot.bookPages
          .map((page) => {
            if (page.isNew && page.file) {
              return uploadedUrls[uploadIndex++];
            }
            return page.url;
          })
          .filter((url) => url && url.trim() !== "");
      }
    } else if (snapshot.bookPages.length > 0) {
      pageUrls = snapshot.bookPages
        .map((p) => p.url)
        .filter((url) => url && url.trim() !== "");
    }

    /** "1st Page" mode reuses the uploaded page image, so nothing is uploaded twice */
    if (snapshot.uploadMode === "page" && pageUrls[0]) {
      coverUrl = pageUrls[0];
    }

    const projectData = {
      title: snapshot.formData.title,
      category: snapshot.formData.category,
      cover: coverUrl,
      logo: logoUrl,
      pages: pageUrls,
    };

    if (snapshot.editingProject) {
      return projectsAPI.update(
        snapshot.editingProject.id || snapshot.editingProject._id || "",
        projectData,
      );
    }
    return projectsAPI.create(projectData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploadMode === "page" && !firstPageUrl) {
      alert("Add at least one book page, or choose another cover option.");
      return;
    }

    const snapshot: SaveSnapshot = {
      editingProject,
      formData: { ...formData },
      bookPages: bookPages.map((p) => ({ ...p })),
      uploadMode,
      logoUploadMode,
      pageUploadMode,
      selectedFile,
      selectedLogoFile,
      previewUrl,
      logoPreviewUrl,
    };

    const needCover = snapshot.uploadMode === "file" && snapshot.selectedFile;
    const needLogo =
      snapshot.logoUploadMode === "file" && snapshot.selectedLogoFile;
    const needPages = snapshot.bookPages.some((p) => p.isNew && p.file);
    const needsUpload = needCover || needLogo || needPages;

    /** New book: close modal immediately, show card, finish upload in background */
    if (!snapshot.editingProject) {
      const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      const optimisticCover =
        snapshot.uploadMode === "page"
          ? firstPageUrl
          : snapshot.previewUrl.trim() || snapshot.formData.cover.trim() || "";
      const optimistic: ProjectListItem = {
        id: tempId,
        title: snapshot.formData.title,
        category: snapshot.formData.category,
        cover: optimisticCover,
        pageCount: snapshot.bookPages.length,
        active: true,
        createdAt: new Date().toISOString(),
      };
      setProjects((prev) => sortProjectsList([optimistic, ...prev]));
      closeModal();

      void (async () => {
        try {
          const saved = await persistBookFromSnapshot(snapshot, true);
          const normalized: Project = {
            ...saved,
            id: saved._id || saved.id,
          };
          const listItem = projectToListItem(normalized);
          const idStr = String(listItem.id || "");
          setProjects((prev) => {
            const withoutTemp = prev.filter((p) => p.id !== tempId);
            const withoutDup = withoutTemp.filter(
              (p) => String(p.id || p._id) !== idStr,
            );
            return sortProjectsList([listItem, ...withoutDup]);
          });
        } catch (error) {
          console.error("Error saving project:", error);
          setProjects((prev) => prev.filter((p) => p.id !== tempId));
          const errorMessage =
            error instanceof Error ? error.message : "Failed to save project";
          alert(`Error saving project: ${errorMessage}`);
        }
      })();
      return;
    }

    setSavingBook(true);
    if (needsUpload) {
      setUploadProgress(true);
    }
    try {
      const saved = await persistBookFromSnapshot(snapshot, false);
      const normalized: Project = {
        ...saved,
        id: saved._id || saved.id,
      };
      const listItem = projectToListItem(normalized);
      const idStr = String(listItem.id || "");
      setProjects((prev) => {
        const without = prev.filter((p) => String(p.id || p._id) !== idStr);
        return sortProjectsList([listItem, ...without]);
      });
      closeModal();
    } catch (error) {
      console.error("Error saving project:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to save project";
      alert(`Error saving project: ${errorMessage}`);
    } finally {
      setSavingBook(false);
      setUploadProgress(false);
    }
  };

  const handleToggleActive = async (project: ProjectListItem) => {
    const idStr = String(project.id || project._id || "");
    if (!idStr || idStr.startsWith("temp-") || togglingId === idStr) return;

    const currentActive = project.active !== false;
    const nextActive = !currentActive;

    setTogglingId(idStr);
    setProjects((prev) =>
      prev.map((p) =>
        String(p.id || p._id) === idStr ? { ...p, active: nextActive } : p,
      ),
    );

    try {
      await projectsAPI.update(idStr, { active: nextActive });
    } catch (error) {
      console.error("Error toggling project status:", error);
      setProjects((prev) =>
        prev.map((p) =>
          String(p.id || p._id) === idStr ? { ...p, active: currentActive } : p,
        ),
      );
      const errorMessage =
        error instanceof Error ? error.message : "Failed to update status";
      alert(`Error updating book status: ${errorMessage}`);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteClick = (project: ProjectListItem) => {
    setProjectToDelete(project);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!projectToDelete) return;
    const idStr = String(projectToDelete.id || projectToDelete._id || "");
    setDeleteConfirmOpen(false);
    setProjectToDelete(null);
    setDeletingId(idStr);
    try {
      await projectsAPI.delete(idStr);
      await fetchProjects();
      setStaggerList(true);
    } catch (error) {
      console.error("Error deleting project:", error);
      alert("Error deleting project");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDragStart = (index: number) => {
    dragItem.current = index;
  };

  const handleDragEnter = (index: number) => {
    dragOverItem.current = index;
  };

  const handleDragEnd = () => {
    if (dragItem.current === null || dragOverItem.current === null) return;
    const newPages = [...bookPages];
    const draggedItem = newPages[dragItem.current];
    newPages.splice(dragItem.current, 1);
    newPages.splice(dragOverItem.current, 0, draggedItem);
    setBookPages(newPages);
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const handleGenerateQR = async (project: ProjectListItem) => {
    const id = String(project.id || project._id || "");
    setQrLoadingId(id);
    try {
      const full = await projectsAPI.getById(id);
      setSelectedProjectForQR(full);
      setQrModalOpen(true);
    } catch (error) {
      console.error("Error loading book for QR:", error);
      const msg =
        error instanceof Error ? error.message : "Failed to load book";
      alert(msg);
    } finally {
      setQrLoadingId(null);
    }
  };

  const handleDownloadQR = () => {
    if (!qrCodeRef.current) return;

    const svg = qrCodeRef.current.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);

      // Add logo overlay
      if (selectedProjectForQR?.logo) {
        const logo = new Image();
        logo.crossOrigin = "anonymous";
        logo.src = selectedProjectForQR.logo;

        logo.onload = () => {
          if (ctx) {
            const logoSize = canvas.width * 0.2; // 20% of QR code size
            const logoX = (canvas.width - logoSize) / 2;
            const logoY = (canvas.height - logoSize) / 2;

            // Draw white background for logo
            ctx.fillStyle = "white";
            ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);

            // Draw logo
            ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
          }

          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = `${selectedProjectForQR?.slug || selectedProjectForQR?.title?.toLowerCase().replace(/\s+/g, "-") || "qr-code"}.png`;
              link.click();
              URL.revokeObjectURL(url);
            }
          });
        };

        logo.onerror = () => {
          // If logo fails to load, just download QR without logo
          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = `${selectedProjectForQR?.slug || selectedProjectForQR?.title?.toLowerCase().replace(/\s+/g, "-") || "qr-code"}.png`;
              link.click();
              URL.revokeObjectURL(url);
            }
          });
        };
      } else {
        // No logo, just download QR code
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${selectedProjectForQR?.slug || selectedProjectForQR?.title?.toLowerCase().replace(/\s+/g, "-") || "qr-code"}.png`;
            link.click();
            URL.revokeObjectURL(url);
          }
        });
      }
    };

    const svgBlob = new Blob([svgData], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(svgBlob);
    img.src = url;
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <header className="sticky top-0 z-30 bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="px-4 sm:px-6 lg:px-8 py-4 md:py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                Books/Projects
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Manage and showcase your portfolio books
              </p>
            </div>
            <button
              onClick={() => void openModal()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all font-medium shadow-md hover:shadow-lg"
            >
              <Plus className="w-5 h-5" />
              Add Book
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between">
          <div className="flex-1 relative md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search books..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Sort by:
            </span>
            <div className="relative">
              <button
                onClick={() => {
                  setSortBy(sortBy === "date" ? "title" : "date");
                  fetchProjects();
                }}
                className="flex items-center gap-2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium"
              >
                {sortBy === "date" ? "Date" : "Title"}
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {listLoading && projects.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-gray-100 dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700">
            <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
              No books found
            </p>
            <p className="text-gray-600 dark:text-gray-400 text-center max-w-xs">
              {searchTerm
                ? "Try a different search term"
                : 'Click "Add Book" to get started'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedProjects.map((project) => (
              <div
                key={project.id || project._id}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 group relative"
              >
                {deletingId === String(project.id || project._id) && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/90 dark:bg-gray-900/90 backdrop-blur-[1px] rounded-xl">
                    <Loader2
                      className="w-10 h-10 animate-spin text-blue-600"
                      aria-hidden
                    />
                  </div>
                )}
                {String(project.id || "").startsWith("temp-") && (
                  <div className="absolute top-2 left-2 z-10 flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                    Saving
                  </div>
                )}
                <div className="aspect-video w-full overflow-hidden bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 relative">
                  {project.cover ? (
                    <img
                      src={project.cover}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <div className="text-center">
                        <svg
                          className="w-12 h-12 mx-auto mb-2 opacity-50"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <p className="text-sm">No cover</p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2">
                        {project.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        Category:{" "}
                        <span className="font-medium">{project.category}</span>
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        Pages: {cardPageCount(project)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={project.active !== false}
                        aria-label={`Set ${project.title} ${project.active !== false ? "inactive" : "active"}`}
                        onClick={() => void handleToggleActive(project)}
                        disabled={
                          togglingId === String(project.id || project._id) ||
                          String(project.id || "").startsWith("temp-")
                        }
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 ${
                          project.active !== false
                            ? "bg-emerald-500"
                            : "bg-gray-300 dark:bg-gray-600"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            project.active !== false
                              ? "translate-x-6"
                              : "translate-x-1"
                          }`}
                        />
                      </button>
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-wide ${
                          project.active !== false
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-gray-500 dark:text-gray-400"
                        }`}
                      >
                        {project.active !== false ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <button
                      type="button"
                      onClick={() => void openModal(project)}
                      disabled={
                        editLoadingBook ||
                        String(project.id || "").startsWith("temp-")
                      }
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors font-medium text-sm disabled:opacity-50"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleGenerateQR(project)}
                      disabled={
                        qrLoadingId === String(project.id || project._id) ||
                        String(project.id || "").startsWith("temp-")
                      }
                      className="flex-1 flex items-center text-nowrap justify-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg transition-colors font-medium text-sm disabled:opacity-50"
                    >
                      {/* <QrCode className="w-4 h-4" /> */}
                      {qrLoadingId === String(project.id || project._id)
                        ? "…"
                        : "QR Code"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(project)}
                      disabled={
                        deletingId !== null ||
                        String(project.id || "").startsWith("temp-")
                      }
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg transition-colors font-medium text-sm disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {isModalOpen &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
            style={{
              zIndex: 99999,
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeModal();
              }
            }}
          >
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto relative modal-scrollbar animate-in fade-in zoom-in duration-300">
              {/* Custom Loader Overlay - sticky to cover entire visible modal */}
              {(uploadProgress || savingBook) && (
                <div
                  className="fixed inset-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-3xl z-[100002] flex flex-col items-center justify-center"
                  style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                  }}
                >
                  <div className="relative">
                    {/* Spinning loader */}
                    <div className="w-16 h-16 border-4 border-blue-200 dark:border-blue-800 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin"></div>
                    {/* Pulse effect */}
                    <div className="absolute inset-0 w-16 h-16 border-4 border-blue-400 dark:border-blue-500 rounded-full animate-ping opacity-20"></div>
                  </div>
                  <p className="mt-6 text-lg font-semibold text-gray-700 dark:text-gray-300">
                    {uploadProgress ? "Uploading images..." : "Saving book..."}
                  </p>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Please wait, this may take a moment
                  </p>
                </div>
              )}
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between z-10">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {pendingEditId || editingProject
                      ? "Edit Book"
                      : "Add New Book"}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {pendingEditId || editingProject
                      ? "Update your book details"
                      : "Create a new book entry"}
                  </p>
                </div>
                <button
                  onClick={closeModal}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Book Title
                    </label>
                    <div className="relative w-full">
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) =>
                          setFormData({ ...formData, title: e.target.value })
                        }
                        className="relative z-0 w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        placeholder={
                          showEditShimmer
                            ? editLoadingPlaceholder
                            : "Enter book title"
                        }
                        required
                      />
                      {(pendingEditId || editingProject) && editLoadingBook && (
                        <div
                          className="absolute inset-0 z-[1] cursor-wait shimmer-field-overlay"
                          aria-hidden
                        />
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Category
                    </label>
                    <div className="relative w-full">
                      <input
                        type="text"
                        value={formData.category}
                        onChange={(e) =>
                          setFormData({ ...formData, category: e.target.value })
                        }
                        className="relative z-0 w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        placeholder={
                          showEditShimmer
                            ? editLoadingPlaceholder
                            : "e.g., Brand Strategy, Digital Production"
                        }
                        required
                      />
                      {(pendingEditId || editingProject) && editLoadingBook && (
                        <div
                          className="absolute inset-0 z-[1] cursor-wait shimmer-field-overlay"
                          aria-hidden
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="relative space-y-5">
                  {(pendingEditId || editingProject) && editLoadingBook && (
                    <div
                      className="absolute inset-0 z-[1] cursor-wait rounded-lg shimmer-field-overlay"
                      aria-hidden
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                        <Upload className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        Cover Image
                      </h3>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Image Source
                      </label>
                      <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => setUploadMode("file")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            uploadMode === "file"
                              ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm"
                              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Upload
                        </button>
                        <button
                          type="button"
                          onClick={() => setUploadMode("url")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            uploadMode === "url"
                              ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm"
                              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                          }`}
                        >
                          <LinkIcon className="w-3.5 h-3.5" />
                          URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setUploadMode("page")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            uploadMode === "page"
                              ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm"
                              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                          }`}
                        >
                          <Copy className="w-3.5 h-3.5" />
                          1st Page
                        </button>
                      </div>
                    </div>

                    {/* Hidden file input for cover - always rendered so Change button works */}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="cover-upload"
                      ref={coverInputRef}
                    />
                    {uploadMode === "file" ? (
                      <div className="space-y-3">
                        {/* Card Style for Cover File Upload */}
                        {!previewUrl ? (
                          showEditShimmer ? (
                            <div
                              className="flex items-center justify-center gap-2 w-full min-h-[120px] rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/50"
                              aria-busy
                            >
                              <Loader2 className="w-4 h-4 shrink-0 animate-spin text-gray-400" />
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 animate-pulse">
                                {editLoadingPlaceholder}
                              </span>
                            </div>
                          ) : (
                            <label
                              htmlFor="cover-upload"
                              className="flex items-center justify-center gap-2 w-full px-4 py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 cursor-pointer transition-colors"
                            >
                              <Upload className="w-5 h-5" />
                              <span className="font-medium">
                                {selectedFile
                                  ? selectedFile.name
                                  : "Choose cover image"}
                              </span>
                            </label>
                          )
                        ) : (
                          <div className="flex items-start gap-4 p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800/50 shadow-sm w-full">
                            {/* Thumbnail */}
                            <div className="relative w-28 h-36 shrink-0 bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden">
                              <img
                                src={previewUrl}
                                alt="Cover Preview"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            {/* Info + Actions */}
                            <div className="flex-1 min-w-0 py-1">
                              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
                                Cover Image
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 truncate">
                                {selectedFile?.name || "Uploaded image"}
                              </p>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => coverInputRef.current?.click()}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors border border-blue-100 dark:border-blue-800"
                                >
                                  <Upload className="w-3 h-3" />
                                  Change
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedFile(null);
                                    setPreviewUrl("");
                                    setFormData((f) => ({ ...f, cover: "" }));
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-xs font-semibold transition-colors border border-gray-200 dark:border-gray-700"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : uploadMode === "page" ? (
                      firstPageUrl ? (
                        <div className="flex items-start gap-4 p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800/50 shadow-sm w-full">
                          <div className="w-28 h-36 shrink-0 bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden">
                            <img
                              src={firstPageUrl}
                              alt="Cover Preview"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0 py-1">
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
                              Cover Image
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Using the first book page. Reorder pages to change
                              the cover.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full px-4 py-8 text-center text-sm border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400">
                          Add book pages below and the first one will be used as
                          the cover.
                        </div>
                      )
                    ) : (
                      <>
                        {/* Card Style Input for Cover */}
                        {!formData.cover ? (
                          showEditShimmer ? (
                            <div
                              className="flex items-center justify-center gap-2 w-full min-h-[120px] rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/50"
                              aria-busy
                            >
                              <Loader2 className="w-4 h-4 shrink-0 animate-spin text-gray-400" />
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 animate-pulse">
                                {editLoadingPlaceholder}
                              </span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({ ...formData, cover: " " })
                              } // Set to space temporarily
                              className="flex items-center justify-center gap-2 w-full px-4 py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                            >
                              <Plus className="w-5 h-5" />
                              <span className="font-medium">Add Cover URL</span>
                            </button>
                          )
                        ) : (
                          <div className="flex items-start gap-4 p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800/50 shadow-sm w-full">
                            {/* Thumbnail */}
                            <div className="relative w-28 h-36 shrink-0 bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
                              {formData.cover.trim() ? (
                                <img
                                  src={formData.cover}
                                  alt="Cover Preview"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                      "https://via.placeholder.com/150?text=Invalid+URL";
                                  }}
                                />
                              ) : (
                                <div className="text-gray-400 text-center">
                                  <Upload className="w-6 h-6 opacity-50 mx-auto mb-1" />
                                  <span className="text-[10px]">No Image</span>
                                </div>
                              )}
                            </div>
                            {/* Info + Input */}
                            <div className="flex-1 min-w-0 py-1">
                              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
                                Cover Image
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                                {showEditShimmer ? (
                                  <span className="text-gray-400 dark:text-gray-500 animate-pulse">
                                    {editLoadingPlaceholder}
                                  </span>
                                ) : (
                                  "Paste the image URL below"
                                )}
                              </p>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={formData.cover}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      cover: e.target.value,
                                    })
                                  }
                                  placeholder={
                                    showEditShimmer
                                      ? editLoadingPlaceholder
                                      : "https://..."
                                  }
                                  className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFormData({ ...formData, cover: "" })
                                  }
                                  className="flex items-center gap-1.5 px-3 py-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-xs font-semibold transition-colors border border-gray-200 dark:border-gray-700"
                                  title="Remove"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                        {/* End Cover Input */}
                      </>
                    )}
                  </div>
                </div>

                <div className="relative space-y-5">
                  {(pendingEditId || editingProject) && editLoadingBook && (
                    <div
                      className="absolute inset-0 z-[1] cursor-wait rounded-lg shimmer-field-overlay"
                      aria-hidden
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2 mb-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <QrCode className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        Logo & QR Settings
                      </h3>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Logo Source
                      </label>
                      <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => setLogoUploadMode("file")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            logoUploadMode === "file"
                              ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm"
                              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Upload
                        </button>
                        <button
                          type="button"
                          onClick={() => setLogoUploadMode("url")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            logoUploadMode === "url"
                              ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm"
                              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                          }`}
                        >
                          <LinkIcon className="w-3.5 h-3.5" />
                          URL
                        </button>
                      </div>
                    </div>

                    {/* Hidden file input for logo - always rendered so Change button works */}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileSelect}
                      className="hidden"
                      id="logo-upload"
                      ref={logoInputRef}
                    />
                    {logoUploadMode === "file" ? (
                      <div className="space-y-3">
                        {/* Card Style for Logo File Upload */}
                        {!logoPreviewUrl ? (
                          showEditShimmer ? (
                            <div
                              className="flex items-center justify-center gap-2 w-full min-h-[120px] rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/50"
                              aria-busy
                            >
                              <Loader2 className="w-4 h-4 shrink-0 animate-spin text-gray-400" />
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 animate-pulse">
                                {editLoadingPlaceholder}
                              </span>
                            </div>
                          ) : (
                            <label
                              htmlFor="logo-upload"
                              className="flex items-center justify-center gap-2 w-full px-4 py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 cursor-pointer transition-colors"
                            >
                              <Upload className="w-5 h-5" />
                              <span className="font-medium">
                                {selectedLogoFile
                                  ? selectedLogoFile.name
                                  : "Choose logo image"}
                              </span>
                            </label>
                          )
                        ) : (
                          <div className="flex items-start gap-4 p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800/50 shadow-sm w-full">
                            {/* Thumbnail */}
                            <div className="relative w-24 h-24 shrink-0 bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
                              <img
                                src={logoPreviewUrl}
                                alt="Logo Preview"
                                className="w-full h-full object-contain"
                              />
                            </div>
                            {/* Info + Actions */}
                            <div className="flex-1 min-w-0 py-1">
                              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
                                Logo Image
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 truncate">
                                {selectedLogoFile?.name || "Uploaded image"}
                              </p>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => logoInputRef.current?.click()}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors border border-blue-100 dark:border-blue-800"
                                >
                                  <Upload className="w-3 h-3" />
                                  Change
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedLogoFile(null);
                                    setLogoPreviewUrl("");
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-xs font-semibold transition-colors border border-gray-200 dark:border-gray-700"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        {/* Card Style Input for Logo */}
                        {!formData.logo ? (
                          showEditShimmer ? (
                            <div
                              className="flex items-center justify-center gap-2 w-full min-h-[120px] rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/50"
                              aria-busy
                            >
                              <Loader2 className="w-4 h-4 shrink-0 animate-spin text-gray-400" />
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 animate-pulse">
                                {editLoadingPlaceholder}
                              </span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setFormData({ ...formData, logo: " " })
                              } // Set to space temporarily to show input card
                              className="flex items-center justify-center gap-2 w-full px-4 py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                            >
                              <Plus className="w-5 h-5" />
                              <span className="font-medium">Add Logo URL</span>
                            </button>
                          )
                        ) : (
                          <div className="flex items-start gap-4 p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800/50 shadow-sm w-full">
                            {/* Thumbnail */}
                            <div className="relative w-24 h-24 shrink-0 bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
                              {formData.logo.trim() ? (
                                <img
                                  src={formData.logo}
                                  alt="Logo Preview"
                                  className="w-full h-full object-contain"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                      "https://via.placeholder.com/150?text=Invalid+URL";
                                  }}
                                />
                              ) : (
                                <div className="text-gray-400 text-center">
                                  <Upload className="w-6 h-6 opacity-50 mx-auto mb-1" />
                                  <span className="text-[10px]">No Image</span>
                                </div>
                              )}
                            </div>
                            {/* Info + Input */}
                            <div className="flex-1 min-w-0 py-1">
                              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
                                Logo Image
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                                {showEditShimmer ? (
                                  <span className="text-gray-400 dark:text-gray-500 animate-pulse">
                                    {editLoadingPlaceholder}
                                  </span>
                                ) : (
                                  "Paste the logo URL below"
                                )}
                              </p>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={formData.logo}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      logo: e.target.value,
                                    })
                                  }
                                  placeholder={
                                    showEditShimmer
                                      ? editLoadingPlaceholder
                                      : "https://..."
                                  }
                                  className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFormData({ ...formData, logo: "" })
                                  }
                                  className="flex items-center gap-1.5 px-3 py-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-xs font-semibold transition-colors border border-gray-200 dark:border-gray-700"
                                  title="Remove"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                        {/* End Logo Input */}
                      </>
                    )}
                  </div>
                </div>

                <div className="relative space-y-5">
                  {(pendingEditId || editingProject) && editLoadingBook && (
                    <div
                      className="absolute inset-0 z-[1] cursor-wait rounded-lg shimmer-field-overlay"
                      aria-hidden
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2 mb-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                        <LinkIcon className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        Book Pages
                      </h3>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Pages Source
                      </label>
                      <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => setPageUploadMode("pdf")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            pageUploadMode === "pdf"
                              ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm"
                              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => setPageUploadMode("file")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            pageUploadMode === "file"
                              ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm"
                              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Upload
                        </button>
                        <button
                          type="button"
                          onClick={() => setPageUploadMode("url")}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            pageUploadMode === "url"
                              ? "bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm"
                              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                          }`}
                        >
                          <LinkIcon className="w-3.5 h-3.5" />
                          URLs
                        </button>
                      </div>
                    </div>

                    {/* Unified Book Pages - all pages in bookPages array */}
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-4">
                        {/* Render All Page Cards (both file and URL) */}
                        {bookPages.map((page, index) => (
                          <div
                            key={page.id}
                            draggable
                            onDragStart={() => handleDragStart(index)}
                            onDragEnter={() => handleDragEnter(index)}
                            onDragEnd={handleDragEnd}
                            onDragOver={(e) => e.preventDefault()}
                            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 w-48 shrink-0 relative group shadow-sm cursor-grab active:cursor-grabbing transition-all duration-150 hover:shadow-md"
                          >
                            {/* Drag Handle */}
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                              <GripVertical className="w-4 h-4 text-gray-400" />
                            </div>
                            {/* Preview Area */}
                            <div className="relative aspect-[3/4] w-full bg-gray-100 dark:bg-gray-900 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                              {page.url && page.url.trim() ? (
                                <img
                                  src={page.url}
                                  alt={`Page ${index + 1}`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                      "https://via.placeholder.com/150?text=Invalid+URL";
                                  }}
                                />
                              ) : (
                                <div className="text-gray-400 text-center">
                                  <Upload className="w-8 h-8 opacity-50 mx-auto mb-2" />
                                  <span className="text-xs">
                                    Paste URL below
                                  </span>
                                </div>
                              )}
                              <div className="absolute top-1.5 left-1.5 bg-black/60 text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
                                {index + 1}
                              </div>
                              {/* Show badge for file vs URL */}
                              <div
                                className={`absolute top-1.5 right-1.5 text-[9px] font-medium px-1.5 py-0.5 rounded-full ${page.isNew && page.file ? "bg-green-500/80 text-white" : "bg-blue-500/80 text-white"}`}
                              >
                                {page.isNew && page.file ? "File" : "URL"}
                              </div>
                            </div>

                            {/* URL input for URL-type pages */}
                            {!page.file && (
                              <div className="mb-3">
                                <input
                                  type="text"
                                  value={page.url}
                                  onChange={(e) => {
                                    const newPages = [...bookPages];
                                    newPages[index] = {
                                      ...newPages[index],
                                      url: e.target.value,
                                    };
                                    setBookPages(newPages);
                                  }}
                                  placeholder={
                                    showEditShimmer
                                      ? editLoadingPlaceholder
                                      : "https://..."
                                  }
                                  autoFocus={page.url === ""}
                                  className="w-full px-2.5 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50/50 dark:bg-gray-700/50 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                                />
                              </div>
                            )}

                            {/* Actions */}
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (index > 0) {
                                      const newPages = [...bookPages];
                                      [newPages[index], newPages[index - 1]] = [
                                        newPages[index - 1],
                                        newPages[index],
                                      ];
                                      setBookPages(newPages);
                                    }
                                  }}
                                  disabled={index === 0}
                                  className="p-1.5 text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors border border-gray-200 dark:border-gray-700 disabled:opacity-30"
                                >
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (index < bookPages.length - 1) {
                                      const newPages = [...bookPages];
                                      [newPages[index], newPages[index + 1]] = [
                                        newPages[index + 1],
                                        newPages[index],
                                      ];
                                      setBookPages(newPages);
                                    }
                                  }}
                                  disabled={index === bookPages.length - 1}
                                  className="p-1.5 text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors border border-gray-200 dark:border-gray-700 disabled:opacity-30"
                                >
                                  <ChevronDownIcon className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  const newPages = [...bookPages];
                                  newPages.splice(index, 1);
                                  setBookPages(newPages);
                                }}
                                className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors border border-gray-200 dark:border-gray-700"
                                title="Remove"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add buttons based on current mode */}
                      {pageUploadMode === "pdf" ? (
                        <div className="relative">
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            onChange={handlePdfSelect}
                            className="hidden"
                            id="pdf-upload"
                            disabled={pdfConverting !== null}
                          />
                          {pdfConverting ? (
                            <div
                              className="flex items-center justify-center gap-2 w-full min-h-[52px] rounded-lg border-2 border-dashed border-blue-200 dark:border-blue-900/30 bg-blue-50/40 dark:bg-blue-900/10"
                              aria-busy
                            >
                              <Loader2 className="w-4 h-4 shrink-0 animate-spin text-blue-500" />
                              <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                {pdfConverting.total > 0
                                  ? `Converting page ${pdfConverting.current} of ${pdfConverting.total}...`
                                  : "Reading PDF..."}
                              </span>
                            </div>
                          ) : showEditShimmer ? (
                            <div
                              className="flex items-center justify-center gap-2 w-full min-h-[52px] rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/50"
                              aria-busy
                            >
                              <Loader2 className="w-4 h-4 shrink-0 animate-spin text-gray-400" />
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 animate-pulse">
                                {editLoadingPlaceholder}
                              </span>
                            </div>
                          ) : (
                            <label
                              htmlFor="pdf-upload"
                              className="flex items-center justify-center gap-2 w-full px-4 py-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 cursor-pointer transition-colors"
                            >
                              <Upload className="w-5 h-5" />
                              <span className="font-medium">
                                {bookPages.length > 0
                                  ? "Add another PDF"
                                  : "Choose PDF (pages auto-convert to images)"}
                              </span>
                            </label>
                          )}
                        </div>
                      ) : pageUploadMode === "file" ? (
                        <div className="relative">
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handlePageFilesSelect}
                            className="hidden"
                            id="pages-upload"
                          />
                          {showEditShimmer ? (
                            <div
                              className="flex items-center justify-center gap-2 w-full min-h-[52px] rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/50"
                              aria-busy
                            >
                              <Loader2 className="w-4 h-4 shrink-0 animate-spin text-gray-400" />
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 animate-pulse">
                                {editLoadingPlaceholder}
                              </span>
                            </div>
                          ) : (
                            <label
                              htmlFor="pages-upload"
                              className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 cursor-pointer transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                              <span className="font-medium">
                                {bookPages.length > 0
                                  ? "Add more pages (file)"
                                  : "Choose book pages"}
                              </span>
                            </label>
                          )}
                        </div>
                      ) : showEditShimmer ? (
                        <div
                          className="flex items-center justify-center gap-2 w-full min-h-[52px] rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/50"
                          aria-busy
                        >
                          <Loader2 className="w-4 h-4 shrink-0 animate-spin text-gray-400" />
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400 animate-pulse">
                            {editLoadingPlaceholder}
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const newPage: BookPage = {
                              id: Math.random().toString(36).substr(2, 9),
                              url: "",
                              isNew: false,
                            };
                            setBookPages((prev) => [...prev, newPage]);
                          }}
                          className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-blue-200 dark:border-blue-900/30 rounded-xl bg-blue-50/30 dark:bg-blue-900/10 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-600 dark:text-blue-400 transition-all group"
                        >
                          <Plus className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          <span className="font-semibold text-sm text-blue-600 dark:text-blue-400">
                            Add Page URL
                          </span>
                        </button>
                      )}

                      {bookPages.length === 0 &&
                        !showEditShimmer &&
                        !pdfConverting && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                            {pageUploadMode === "pdf"
                              ? "No pages yet. Upload a PDF and each page becomes an image."
                              : pageUploadMode === "file"
                                ? "No pages added yet. Click to upload images."
                                : 'No page URLs added yet. Click "Add Page URL" to start.'}
                          </p>
                        )}

                      {bookPages.length > 0 && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => setBookPages([])}
                            className="text-xs text-red-600 hover:text-red-700 font-medium"
                          >
                            Clear All Pages
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="submit"
                    disabled={
                      savingBook || editLoadingBook || pdfConverting !== null
                    }
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 text-white rounded-lg transition-all font-semibold shadow-md hover:shadow-lg"
                  >
                    <Save className="w-5 h-5" />
                    {uploadProgress
                      ? "Uploading..."
                      : savingBook
                        ? "Saving..."
                        : pdfConverting
                          ? "Converting PDF..."
                          : editLoadingBook
                            ? "Loading..."
                            : editingProject
                              ? "Update Book"
                              : "Create Book"}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-6 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* QR Code Modal */}
      {qrModalOpen &&
        mounted &&
        selectedProjectForQR &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
            style={{
              zIndex: 99999,
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setQrModalOpen(false);
                setSelectedProjectForQR(null);
              }
            }}
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  QR Code
                </h2>
                <button
                  onClick={() => {
                    setQrModalOpen(false);
                    setSelectedProjectForQR(null);
                  }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>

              <div className="flex flex-col items-center space-y-4">
                <div
                  ref={qrCodeRef}
                  className="bg-white p-4 rounded-lg relative"
                >
                  <QRCodeSVG
                    value={publicBookUrl(selectedProjectForQR)}
                    size={256}
                    level="H"
                    includeMargin={true}
                  />
                  {/* Logo overlay */}
                  {selectedProjectForQR.logo && (
                    <div
                      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                      style={{
                        width: "20%",
                        height: "20%",
                        backgroundColor: "white",
                        padding: "4px",
                        borderRadius: "400px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <img
                        src={selectedProjectForQR.logo}
                        alt="Logo"
                        className="w-full h-full object-contain"
                        style={{ borderRadius: "2px" }}
                      />
                    </div>
                  )}
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                  {selectedProjectForQR.title}
                </p>

                {/* URL Display and Copy Button */}
                <div
                  className={`flex items-center gap-2 w-full p-2 rounded-lg transition-all duration-300 ${
                    isCopied
                      ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
                      : "bg-gray-100 dark:bg-gray-700 border border-transparent"
                  }`}
                >
                  <p
                    className={`text-xs truncate flex-1 font-mono transition-colors ${
                      isCopied
                        ? "text-green-700 dark:text-green-400"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {publicBookUrl(selectedProjectForQR)}
                  </p>
                  <button
                    onClick={() => {
                      const url = publicBookUrl(selectedProjectForQR);
                      navigator.clipboard.writeText(url);
                      setIsCopied(true);
                      setTimeout(() => setIsCopied(false), 2000);
                    }}
                    className={`p-1.5 rounded shadow-sm transition-all duration-200 ${
                      isCopied
                        ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-white dark:bg-gray-600 hover:bg-gray-50 dark:hover:bg-gray-500 text-gray-600 dark:text-gray-300"
                    }`}
                    title={isCopied ? "Copied!" : "Copy URL"}
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3 w-full">
                  <button
                    onClick={handleDownloadQR}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all font-semibold shadow-md hover:shadow-lg"
                  >
                    <Download className="w-5 h-5" />
                    Download QR Code
                  </button>
                  <button
                    onClick={() => {
                      setQrModalOpen(false);
                      setSelectedProjectForQR(null);
                    }}
                    className="px-6 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
      {/* Delete Confirmation Modal */}
      {deleteConfirmOpen &&
        mounted &&
        projectToDelete &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            style={{
              zIndex: 999999,
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setDeleteConfirmOpen(false);
                setProjectToDelete(null);
              }
            }}
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-fade-in-up">
              <div className="flex flex-col items-center text-center">
                {/* Warning Icon */}
                <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
                  <AlertTriangle className="w-8 h-8 text-red-500 animate-shake" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  Delete Book?
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  You're about to delete
                </p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                  "{projectToDelete.title}"
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mb-6">
                  This action cannot be undone. All pages and data associated
                  with this book will be permanently removed.
                </p>
                <div className="flex items-center gap-3 w-full">
                  <button
                    onClick={() => {
                      setDeleteConfirmOpen(false);
                      setProjectToDelete(null);
                    }}
                    className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl transition-colors font-medium text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteConfirm}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors font-semibold text-sm shadow-md hover:shadow-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
