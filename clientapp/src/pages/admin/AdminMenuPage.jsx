
import { useEffect, useState } from "react";

import {
  Utensils,
  Plus,
  Search,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  Upload,
} from "lucide-react";

import { getCategories } from "../../services/categoryService";

import {
  getAllMenuItems,
  createMenuItem,
  updateMenuItem,
  uploadMenuItemImage,
  removeMenuItemImage,
  deleteMenuItem,
} from "../../services/menuService";

const initialFormData = {
  itemCode: "",
  itemName: "",
  description: "",
  categoryId: "",
  price: "",
  imageUrl: "",
  isAvailable: true,
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function formatCurrency(amount) {
  return Number(amount || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function AdminMenuPage() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [formData, setFormData] = useState(initialFormData);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Track images that failed to load in menu cards.
  const [failedImages, setFailedImages] = useState([]);

  // Track broken image URLs in the form preview.
  const [failedPreviewUrl, setFailedPreviewUrl] = useState("");

  // Create and clean up the selected image preview.
  useEffect(() => {
    if (!selectedImage) {
      setImagePreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImage);

    setImagePreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedImage]);

  async function loadData() {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const [menuData, categoryData] = await Promise.all([
        getAllMenuItems(),
        getCategories(),
      ]);

      setMenuItems(menuData || []);
      setCategories(categoryData || []);

      setFailedImages([]);
    } catch (error) {
      setErrorMessage(error.message || "Unable to load menu items.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleInputChange(event) {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setErrorMessage("");

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrorMessage("Only JPG, JPEG, PNG, and WEBP images are allowed.");

      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setErrorMessage("Image size must not exceed 5 MB.");

      event.target.value = "";
      return;
    }

    setFailedPreviewUrl("");
    setSelectedImage(file);
  }

  function handleCardImageError(menuItemId) {
    setFailedImages((previous) =>
      previous.includes(menuItemId)
        ? previous
        : [...previous, menuItemId],
    );
  }

  function handlePreviewImageError(imageUrl) {
    setFailedPreviewUrl(imageUrl);
  }

  function openCreateForm() {
    setEditingId(null);
    setFormData(initialFormData);
    setSelectedImage(null);
    setFailedPreviewUrl("");
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function openEditForm(item) {
    setEditingId(item.menuItemId);

    setFormData({
      itemCode: item.itemCode || "",
      itemName: item.itemName || "",
      description: item.description || "",
      categoryId: String(item.categoryId),
      price: String(item.price),
      imageUrl: item.imageUrl || "",
      isAvailable: item.isAvailable,
    });

    setSelectedImage(null);
    setFailedPreviewUrl("");
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingId(null);
    setFormData(initialFormData);
    setSelectedImage(null);
    setFailedPreviewUrl("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      const wasEditing = editingId !== null;

      const payload = {
        itemCode: formData.itemCode.trim(),
        itemName: formData.itemName.trim(),
        description: formData.description.trim() || null,
        categoryId: Number(formData.categoryId),
        price: Number(formData.price),
        imageUrl: formData.imageUrl.trim() || null,
        isAvailable: formData.isAvailable,
      };

      let menuItemId = editingId;

      if (wasEditing) {
        await updateMenuItem(menuItemId, payload);
      } else {
        const createdItem = await createMenuItem(payload);

        menuItemId = createdItem?.menuItemId;

        if (!menuItemId) {
          throw new Error(
            "Menu item was created, but its ID was not returned by the API."
          );
        }

        // Keep the created item selected if image upload fails.
        setEditingId(menuItemId);
      }

      if (selectedImage) {
        await uploadMenuItemImage(menuItemId, selectedImage);
      }

      setSuccessMessage(
        wasEditing
          ? "Menu item updated successfully."
          : "Menu item created successfully."
      );

      closeForm();
      await loadData();
    } catch (error) {
      const message = error.message || "Unable to save menu item.";

      // Refresh the list in case the item was created
      // before its image upload failed.
      await loadData();

      // Restore the original error after refreshing.
      setErrorMessage(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRemoveImage() {
    if (editingId === null || !formData.imageUrl) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to remove this menu item image?"
    );

    if (!confirmed) return;

    try {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      await removeMenuItemImage(editingId);

      setFormData((previous) => ({
        ...previous,
        imageUrl: "",
      }));

      setSelectedImage(null);
      setFailedPreviewUrl("");

      setSuccessMessage("Menu item image removed successfully.");

      await loadData();
    } catch (error) {
      setErrorMessage(
        error.message || "Unable to remove menu item image."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.itemName}"?`
    );

    if (!confirmed) return;

    try {
      setErrorMessage("");
      setSuccessMessage("");

      await deleteMenuItem(item.menuItemId);

      setSuccessMessage("Menu item deleted successfully.");
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Unable to delete menu item.");
    }
  }

  const filteredMenuItems = menuItems.filter((item) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (item.itemName || "").toLowerCase().includes(search) ||
      (item.itemCode || "").toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "All" ||
      Number(item.categoryId) === Number(selectedCategory);

    return matchesSearch && matchesCategory;
  });

  const currentPreviewUrl = imagePreviewUrl || formData.imageUrl;

  const hasPreviewImage =
    Boolean(currentPreviewUrl) &&
    failedPreviewUrl !== currentPreviewUrl;

  return (
    <div className="admin-menu-page">
      {/* Page Heading */}
      <div className="admin-page-heading">
        <div className="admin-page-title">
          <Utensils size={27} />

          <div>
            <h1>Menu Management</h1>
            <p>Create, update, and manage your restaurant menu.</p>
          </div>
        </div>

        <button
          type="button"
          className="admin-primary-button"
          onClick={openCreateForm}
        >
          <Plus size={18} />
          Add Menu Item
        </button>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="admin-menu-alert error">
          <AlertCircle size={18} />
          <span>{errorMessage}</span>

          <button type="button" onClick={() => setErrorMessage("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="admin-menu-alert success">
          <span>{successMessage}</span>

          <button type="button" onClick={() => setSuccessMessage("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Search and Category Filter */}
      <div className="admin-menu-toolbar">
        <div className="admin-menu-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search menu items..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          className="admin-menu-category-filter"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>

          {categories.map((category) => (
            <option key={category.categoryId} value={category.categoryId}>
              {category.categoryName}
            </option>
          ))}
        </select>
      </div>

      {/* Menu Items */}
      {isLoading ? (
        <div className="admin-menu-state">
          <LoaderCircle size={32} />
          <strong>Loading menu items...</strong>
        </div>
      ) : errorMessage && menuItems.length === 0 ? (
        <div className="admin-menu-state">
          <AlertCircle size={32} />
          <strong>Unable to load menu items</strong>

          <button
            type="button"
            className="admin-primary-button"
            onClick={loadData}
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      ) : filteredMenuItems.length === 0 ? (
        <div className="admin-menu-state">
          <Utensils size={36} />
          <strong>No Menu Items Found</strong>
          <span>Try changing your search or category filter.</span>
        </div>
      ) : (
        <div className="admin-menu-grid">
          {filteredMenuItems.map((item) => {
            const hasImage =
              Boolean(item.imageUrl) &&
              !failedImages.includes(item.menuItemId);

            return (
              <article className="admin-menu-card" key={item.menuItemId}>
                <div className="admin-menu-card-image">
                  {hasImage ? (
                    <img
                      src={item.imageUrl}
                      alt={item.itemName}
                      loading="lazy"
                      onError={() =>
                        handleCardImageError(item.menuItemId)
                      }
                    />
                  ) : (
                    <div className="admin-menu-image-placeholder">
                      <ImagePlus size={32} />
                      <span>No Image Available</span>
                    </div>
                  )}

                  <span
                    className={`admin-menu-status ${
                      item.isAvailable ? "available" : "unavailable"
                    }`}
                  >
                    {item.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>

                <div className="admin-menu-card-content">
                  <div className="admin-menu-card-title">
                    <h3>{item.itemName}</h3>
                    <span>{item.itemCode}</span>
                  </div>

                  <p className="admin-menu-card-category">
                    {item.categoryName || "Uncategorized"}
                  </p>

                  <p className="admin-menu-card-description">
                    {item.description || "No description provided."}
                  </p>

                  <strong className="admin-menu-card-price">
                    ₱{formatCurrency(item.price)}
                  </strong>

                  <div className="admin-menu-card-actions">
                    <button
                      type="button"
                      className="admin-menu-edit-button"
                      onClick={() => openEditForm(item)}
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      className="admin-menu-delete-button"
                      disabled={!item.isAvailable}
                      title={
                        !item.isAvailable
                          ? "This menu item is already unavailable"
                          : "Delete menu item"
                      }
                      onClick={() => handleDelete(item)}
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isFormOpen && (
        <div
          className="admin-menu-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) {
              closeForm();
            }
          }}
        >
          <div
            className="admin-menu-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-menu-modal-title"
          >
            <div className="admin-menu-modal-header">
              <div>
                <h2 id="admin-menu-modal-title">
                  {editingId !== null ? "Edit Menu Item" : "Add Menu Item"}
                </h2>

                <p>Enter the menu item information below.</p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={isSaving}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-menu-modal-body">
                <div className="admin-menu-form-grid">
                  <div className="admin-menu-form-field">
                    <label htmlFor="itemCode">Item Code</label>

                    <input
                      id="itemCode"
                      name="itemCode"
                      value={formData.itemCode}
                      onChange={handleInputChange}
                      maxLength={50}
                      required
                    />
                  </div>

                  <div className="admin-menu-form-field">
                    <label htmlFor="itemName">Item Name</label>

                    <input
                      id="itemName"
                      name="itemName"
                      value={formData.itemName}
                      onChange={handleInputChange}
                      maxLength={150}
                      required
                    />
                  </div>

                  <div className="admin-menu-form-field">
                    <label htmlFor="categoryId">Category</label>

                    <select
                      id="categoryId"
                      name="categoryId"
                      value={formData.categoryId}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Category</option>

                      {categories.map((category) => (
                        <option
                          key={category.categoryId}
                          value={category.categoryId}
                        >
                          {category.categoryName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-menu-form-field">
                    <label htmlFor="price">Price (₱)</label>

                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="admin-menu-form-field full-width">
                    <label htmlFor="description">Description</label>

                    <textarea
                      id="description"
                      name="description"
                      rows={3}
                      maxLength={500}
                      value={formData.description}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Image Upload */}
                  <div className="admin-menu-form-field full-width">
                    <label htmlFor="menuItemImage">Menu Item Image</label>

                    <div className="admin-menu-image-upload">
                      <div className="admin-menu-image-preview">
                        {hasPreviewImage ? (
                          <img
                            src={currentPreviewUrl}
                            alt="Menu item preview"
                            onError={() =>
                              handlePreviewImageError(currentPreviewUrl)
                            }
                          />
                        ) : (
                          <div className="admin-menu-image-placeholder">
                            <ImagePlus size={34} />
                            <span>No image available</span>
                          </div>
                        )}
                      </div>

                      <div className="admin-menu-image-upload-controls">
                        <label
                          htmlFor="menuItemImage"
                          className="admin-menu-image-upload-button"
                        >
                          <Upload size={16} />
                          Choose Image
                        </label>

                        <input
                          id="menuItemImage"
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          onChange={handleImageChange}
                          disabled={isSaving}
                        />

                        <span className="admin-menu-image-help">
                          JPG, PNG, or WEBP. Maximum size: 5 MB.
                        </span>

                        {selectedImage && (
                          <span className="admin-menu-selected-file">
                            {selectedImage.name}
                          </span>
                        )}

                        {!selectedImage && formData.imageUrl && (
                          <>
                            <span className="admin-menu-image-help">
                              Current image will be kept unless replaced.
                            </span>

                            {editingId !== null && (
                              <button
                                type="button"
                                className="admin-menu-delete-button"
                                onClick={handleRemoveImage}
                                disabled={isSaving}
                              >
                                <Trash2 size={15} />
                                Remove Image
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <label className="admin-menu-availability">
                  <input
                    type="checkbox"
                    name="isAvailable"
                    checked={formData.isAvailable}
                    onChange={handleInputChange}
                  />
                  Available for ordering
                </label>
              </div>

              <div className="admin-menu-modal-actions">
                <button
                  type="button"
                  className="admin-menu-cancel-button"
                  onClick={closeForm}
                  disabled={isSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <LoaderCircle size={17} />
                      Saving...
                    </>
                  ) : editingId !== null ? (
                    "Update Menu Item"
                  ) : (
                    "Create Menu Item"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminMenuPage;
