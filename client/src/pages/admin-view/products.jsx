import ProductImageUpload from "@/components/admin-view/image-upload";
import AdminProductTile from "@/components/admin-view/product-tile";
import CommonForm from "@/components/common/form";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/use-toast";
import { addProductFormElements } from "@/config";
import { addNewProduct, deleteProduct, editProduct, fetchAllProducts } from "@/store/admin/products-slice";
import { Fragment, useEffect, useRef, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";

const CSV_HEADERS = ["title", "description", "category", "brand", "price", "image", "merchantName", "affiliateUrl"];

function parseCsv(text) {
  const rows = []; let row = [], value = "", quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i], next = text[i + 1];
    if (ch === '"' && quoted && next === '"' ) { value += '"' ; i += 1; }
    else if (ch === '"' ) quoted = !quoted;
    else if (ch === "," && !quoted) { row.push(value); value = ""; }
    else if ((ch === "\n" || ch === "\r") && !quoted) { if (ch === "\r" && next === "\n") i += 1; row.push(value); if (row.some((v) => v.trim())) rows.push(row); row = []; value = ""; }
    else value += ch;
  }
  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  row.push(value); if (row.some((v) => v.trim())) rows.push(row);
  if (rows.length < 2) throw new Error("CSV must contain a header and at least one product.");
  const headers = rows.shift().map((v) => v.trim());
  const missing = CSV_HEADERS.filter((v) => !headers.includes(v));
  if (missing.length) throw new Error("Missing CSV columns: " + missing.join(", "));
  return rows.map((cells) => Object.fromEntries(headers.map((header, index) => [header, (cells[index] || "").trim()])));
}

const initialFormData = {
  image: "", title: "", description: "", category: "", brand: "",
  price: "", salePrice: "", totalStock: "0", listingType: "affiliate",
  merchantName: "", affiliateUrl: "", affiliateNetwork: "",
};

function AdminProducts() {
  const [openCreateProductsDialog, setOpenCreateProductsDialog] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [syncingFlipkart, setSyncingFlipkart] = useState(false);
  const [importingCsv, setImportingCsv] = useState(false);
  const csvInputRef = useRef(null);
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const [currentEditedId, setCurrentEditedId] = useState(null);
  const { productList } = useSelector((state) => state.adminProducts);
  const dispatch = useDispatch();
  const { toast } = useToast();

  function resetForm() {
    setFormData(initialFormData);
    setImageFile(null);
    setUploadedImageUrl("");
    setCurrentEditedId(null);
  }

  function onSubmit(event) {
    event.preventDefault();
    const payload = { ...formData, image: uploadedImageUrl || formData.image || "" };
    const action = currentEditedId !== null
      ? editProduct({ id: currentEditedId, formData: payload })
      : addNewProduct(payload);
    dispatch(action).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchAllProducts());
        setOpenCreateProductsDialog(false);
        resetForm();
        toast({ title: currentEditedId !== null ? "Product updated" : "Product added" });
      } else {
        toast({ title: data?.payload?.message || "Unable to save product", variant: "destructive" });
      }
    });
  }

  function downloadCsvTemplate() {
    const sample = "Everyday Moisturiser,Sample product description,beauty,Sample Brand,499,https://example.com/image.jpg,Nykaa,https://your-earnkaro-profit-link.example";
    const blob = new Blob([[CSV_HEADERS.join(","), sample].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "affiliate-products-template.csv"; anchor.click(); URL.revokeObjectURL(url);
  }

  async function handleCsvImport(event) {
    const file = event.target.files?.[0]; event.target.value = ""; if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv") || file.size > 1024 * 1024) { toast({ title: "Choose a CSV file smaller than 1 MB.", variant: "destructive" }); return; }
    setImportingCsv(true);
    try {
      const products = parseCsv(await file.text());
      if (products.length > 200) throw new Error("Import is limited to 200 products per upload.");
      const apiBase = import.meta.env.PROD ? "/api" : import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const response = await axios.post(apiBase + "/admin/products/import-affiliate-csv", { products }, { withCredentials: true });
      const result = response.data?.data || {};
      toast({ title: "Affiliate catalogue updated", description: `${result.added || 0} added · ${result.updated || 0} updated · ${result.unchanged || 0} unchanged.` });
      dispatch(fetchAllProducts());
    } catch (error) {
      const details = error.response?.data?.errors?.slice(0, 3).map((item) => "Row " + item.row + ": " + item.message).join(" ");
      toast({ title: error.response?.data?.message || error.message || "CSV import failed", description: details || "Correct the CSV and try again.", variant: "destructive" });
    } finally { setImportingCsv(false); }
  }
  async function handleFlipkartSync() {
    setSyncingFlipkart(true);
    try {
      const apiBase = import.meta.env.PROD ? "/api" : import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const response = await axios.post(`${apiBase}/admin/products/sync/flipkart`, {}, { withCredentials: true });
      const result = response.data?.data || {};
      toast({ title: "Flipkart catalogue synchronised", description: `${result.categoriesProcessed || 0} categories processed; ${result.productsUpsertedOrUpdated || 0} products added or updated.` });
      dispatch(fetchAllProducts());
    } catch (error) {
      toast({ title: error.response?.data?.message || "Flipkart sync could not run", description: "Confirm your Flipkart API credentials are configured in Render.", variant: "destructive" });
    } finally {
      setSyncingFlipkart(false);
    }
  }

  function handleDelete(id) {
    dispatch(deleteProduct(id)).then((data) => {
      if (data?.payload?.success) dispatch(fetchAllProducts());
    });
  }

  function isFormValid() {
    const required = ["title", "category", "brand", "price"];
    if (formData.listingType === "affiliate") required.push("merchantName", "affiliateUrl");
    else required.push("totalStock");
    return required.every((key) => String(formData[key] ?? "").trim() !== "") &&
      Number(formData.price) >= 0 &&
      (formData.listingType !== "affiliate" || /^https:\/\//i.test(formData.affiliateUrl));
  }

  useEffect(() => { dispatch(fetchAllProducts()); }, [dispatch]);

  return (
    <Fragment>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Product catalogue</h1><p className="text-sm text-muted-foreground">Manage inventory and affiliate listings. Import product-specific EarnKaro Profit Links using the CSV template, or sync Flipkart when API access is approved.</p></div>
        <div className="flex flex-wrap gap-2"><input ref={csvInputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleCsvImport} /><Button variant="outline" onClick={downloadCsvTemplate}>Download CSV template</Button><Button variant="outline" onClick={() => csvInputRef.current?.click()} disabled={importingCsv}>{importingCsv ? "Importing CSV..." : "Import EarnKaro CSV"}</Button><Button variant="outline" onClick={handleFlipkartSync} disabled={syncingFlipkart}>{syncingFlipkart ? "Syncing Flipkart..." : "Sync Flipkart catalogue"}</Button><Button onClick={() => { resetForm(); setFormData({ ...initialFormData, listingType: "affiliate" }); setOpenCreateProductsDialog(true); }}>Add New Product</Button></div>
      </div>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        {productList?.map((item) => <AdminProductTile key={item._id} product={item} setFormData={setFormData} setOpenCreateProductsDialog={setOpenCreateProductsDialog} setCurrentEditedId={setCurrentEditedId} handleDelete={handleDelete} />)}
      </div>
      <Sheet open={openCreateProductsDialog} onOpenChange={(open) => { setOpenCreateProductsDialog(open); if (!open) resetForm(); }}>
        <SheetContent side="right" className="overflow-auto">
          <SheetHeader><SheetTitle>{currentEditedId ? "Edit Product" : "Add New Product"}</SheetTitle></SheetHeader>
          <ProductImageUpload imageFile={imageFile} setImageFile={setImageFile} uploadedImageUrl={uploadedImageUrl} setUploadedImageUrl={setUploadedImageUrl} setImageLoadingState={setImageLoadingState} imageLoadingState={imageLoadingState} isEditMode={currentEditedId !== null} />
          <div className="py-6">
            <CommonForm onSubmit={onSubmit} formData={formData} setFormData={setFormData} buttonText={currentEditedId !== null ? "Save changes" : "Add product"} formControls={addProductFormElements} isBtnDisabled={!isFormValid() || imageLoadingState} />
          </div>
        </SheetContent>
      </Sheet>
    </Fragment>
  );
}
export default AdminProducts;
