import { FileIcon, UploadCloudIcon, XIcon } from "lucide-react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useEffect, useRef } from "react";
import { Button } from "../ui/button";
import axios from "axios";
import { Skeleton } from "../ui/skeleton";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

function ProductImageUpload({
  imageFile,
  setImageFile,
  imageLoadingState,
  uploadedImageUrl,
  setUploadedImageUrl,
  setImageLoadingState,
  isEditMode,
  isCustomStyling = false,
}) {
  const inputRef = useRef(null);

  function handleImageFileChange(event) {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) setImageFile(selectedFile);
  }
  function handleDragOver(event) { event.preventDefault(); }
  function handleDrop(event) {
    event.preventDefault();
    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile && !isEditMode) setImageFile(droppedFile);
  }
  function handleRemoveImage() {
    setImageFile(null);
    setUploadedImageUrl("");
    if (inputRef.current) inputRef.current.value = "";
  }

  useEffect(() => {
    if (!imageFile) return undefined;
    let cancelled = false;
    const controller = new AbortController();

    async function uploadImageToCloudinary() {
      setImageLoadingState(true);
      const data = new FormData();
      data.append("my_file", imageFile);
      try {
        const response = await api.post("/admin/products/upload-image", data, {
          signal: controller.signal,
        });
        if (!cancelled && response.data?.success) {
          setUploadedImageUrl(response.data.result.url);
        }
      } catch (error) {
        if (!cancelled && !axios.isCancel(error)) {
          console.error("Product image upload failed:", error.response?.data?.message || error.message);
          setUploadedImageUrl("");
        }
      } finally {
        if (!cancelled) setImageLoadingState(false);
      }
    }

    uploadImageToCloudinary();
    return () => { cancelled = true; controller.abort(); };
  }, [imageFile, setImageLoadingState, setUploadedImageUrl]);

  return (
    <div className={`w-full mt-4 ${isCustomStyling ? "" : "max-w-md mx-auto"}`}>
      <Label className="text-lg font-semibold mb-2 block">Upload Image</Label>
      <div onDragOver={handleDragOver} onDrop={handleDrop} className={`${isEditMode ? "opacity-60" : ""} border-2 border-dashed rounded-lg p-4`}>
        <Input
          id="image-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          ref={inputRef}
          onChange={handleImageFileChange}
          disabled={isEditMode || imageLoadingState}
        />
        {!imageFile ? (
          <Label htmlFor="image-upload" className={`${isEditMode ? "cursor-not-allowed" : ""} flex flex-col items-center justify-center h-32 cursor-pointer`}>
            <UploadCloudIcon className="w-10 h-10 text-muted-foreground mb-2" />
            <span>Drag & drop or click to upload image</span>
            <span className="text-xs text-muted-foreground">JPEG, PNG or WebP · up to 5 MB</span>
          </Label>
        ) : imageLoadingState ? (
          <Skeleton className="h-10 bg-gray-100" />
        ) : (
          <div className="flex items-center justify-between gap-3">
            <FileIcon className="w-8 text-primary h-8 shrink-0" />
            <p className="text-sm font-medium truncate">{imageFile.name}</p>
            <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground" onClick={handleRemoveImage}>
              <XIcon className="w-4 h-4" />
              <span className="sr-only">Remove File</span>
            </Button>
          </div>
        )}
      </div>
      {uploadedImageUrl ? <img src={uploadedImageUrl} alt="Uploaded product preview" className="mt-3 h-28 w-28 rounded-md object-cover" /> : null}
    </div>
  );
}

export default ProductImageUpload;
