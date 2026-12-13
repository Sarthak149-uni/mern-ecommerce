import ProductImageUpload from "@/components/admin-view/image-upload";
import AdminProductTile from "@/components/admin-view/product-tile";
import CommonForm from "@/components/common/form";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/use-toast";
import { addProductFormElements } from "@/config";
import { addNewProduct, deleteProduct, editProduct, fetchAllProducts } from "@/store/admin/products-slice";
import { Fragment, useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";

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

  async function handleFlipkartSync() {
    setSyncingFlipkart(true);
    try {
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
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
        <div><h1 className="text-2xl font-bold">Product catalogue</h1><p className="text-sm text-muted-foreground">Manage inventory and affiliate listings. Affiliate clicks are tracked when visitors continue to a merchant.</p></div>
        <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={handleFlipkartSync} disabled={syncingFlipkart}>{syncingFlipkart ? "Syncing Flipkart..." : "Sync Flipkart catalogue"}</Button><Button onClick={() => { resetForm(); setFormData({ ...initialFormData, listingType: "affiliate" }); setOpenCreateProductsDialog(true); }}>Add New Product</Button></div>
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
