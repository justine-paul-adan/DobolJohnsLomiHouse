import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import { getCategories } from "../../services/categoryService";
import {
  getAllMenuItems,
  createMenuItem,
  updateMenuItem,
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

function AdminMenuPage() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function loadData() {
    try {
      setErrorMessage("");

      const [menuData, categoryData] = await Promise.all([
        getAllMenuItems(),
        getCategories(),
      ]);

      setMenuItems(menuData);
      setCategories(categoryData);
    } catch (error) {
      setErrorMessage(error.message || "Unable to load menu data.");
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

  function openCreateForm() {
    setEditingId(null);
    setFormData(initialFormData);
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormVisible(true);
  }

  function openEditForm(item) {
    setEditingId(item.menuItemId);
    setFormData({
      itemCode: item.itemCode,
      itemName: item.itemName,
      description: item.description || "",
      categoryId: String(item.categoryId),
      price: String(item.price),
      imageUrl: item.imageUrl || "",
      isAvailable: item.isAvailable,
    });
    setErrorMessage("");
    setSuccessMessage("");
    setIsFormVisible(true);
  }

  function closeForm() {
    setIsFormVisible(false);
    setEditingId(null);
    setFormData(initialFormData);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      const payload = {
        itemCode: formData.itemCode.trim(),
        itemName: formData.itemName.trim(),
        description: formData.description.trim() || null,
        categoryId: Number(formData.categoryId),
        price: Number(formData.price),
        imageUrl: formData.imageUrl.trim() || null,
        isAvailable: formData.isAvailable,
      };

      if (editingId) {
        await updateMenuItem(editingId, payload);
        setSuccessMessage("Menu item updated successfully.");
      } else {
        await createMenuItem(payload);
        setSuccessMessage("Menu item created successfully.");
      }

      closeForm();
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Unable to save menu item.");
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
    const matchesSearch =
      item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.itemCode.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      item.categoryId === Number(selectedCategory);

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="page-container">
      <PageHeader
        title="Menu Management"
        description="Create, update, and manage your restaurant menu."
      >
        <Button onClick={openCreateForm}>+ Add Menu Item</Button>
      </PageHeader>

      {errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {isFormVisible && (
        <div className="card admin-menu-form-card">
          <h2>{editingId ? "Edit Menu Item" : "Add Menu Item"}</h2>

          <form onSubmit={handleSubmit} className="admin-menu-form">
            <div className="admin-menu-form-grid">
              <div>
                <label htmlFor="itemCode">Item Code</label>
                <input
                  id="itemCode"
                  name="itemCode"
                  className="form-control"
                  value={formData.itemCode}
                  onChange={handleInputChange}
                  maxLength={50}
                  required
                />
              </div>

              <div>
                <label htmlFor="itemName">Item Name</label>
                <input
                  id="itemName"
                  name="itemName"
                  className="form-control"
                  value={formData.itemName}
                  onChange={handleInputChange}
                  maxLength={150}
                  required
                />
              </div>

              <div>
                <label htmlFor="categoryId">Category</label>
                <select
                  id="categoryId"
                  name="categoryId"
                  className="form-control"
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

              <div>
                <label htmlFor="price">Price (₱)</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  className="form-control"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="admin-menu-full-width">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  className="form-control"
                  value={formData.description}
                  onChange={handleInputChange}
                  maxLength={500}
                  rows={3}
                />
              </div>

              <div className="admin-menu-full-width">
                <label htmlFor="imageUrl">Image URL</label>
                <input
                  id="imageUrl"
                  name="imageUrl"
                  type="url"
                  className="form-control"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  maxLength={500}
                  placeholder="https://example.com/image.jpg"
                />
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

            <div className="admin-menu-form-actions">
              <Button type="submit" disabled={isSaving}>
                {isSaving
                  ? "Saving..."
                  : editingId
                    ? "Update Menu Item"
                    : "Create Menu Item"}
              </Button>

              <Button
                type="button"
                variant="accent"
                onClick={closeForm}
                disabled={isSaving}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="card admin-menu-filters">
        <input
          type="text"
          className="form-control"
          placeholder="Search by item name or code..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        <select
          className="form-control"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option value="All">All Categories</option>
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

      {isLoading && <p>Loading menu items...</p>}

      {!isLoading && filteredMenuItems.length === 0 && (
        <div className="card">
          <h2>No Menu Items Found</h2>
          <p>Try changing your search or category filter.</p>
        </div>
      )}

      {!isLoading && filteredMenuItems.length > 0 && (
        <div className="admin-menu-grid">
          {filteredMenuItems.map((item) => (
            <div className="card admin-menu-card" key={item.menuItemId}>
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.itemName}
                  className="admin-menu-image"
                />
              ) : (
                <div className="admin-menu-image-placeholder">
                  No Image
                </div>
              )}

              <div className="admin-menu-card-content">
                <div className="admin-menu-card-header">
                  <div>
                    <h3>{item.itemName}</h3>
                    <span>{item.itemCode}</span>
                  </div>

                  <span
                    className={
                      item.isAvailable
                        ? "menu-availability available"
                        : "menu-availability unavailable"
                    }
                  >
                    {item.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>

                <p className="admin-menu-category">
                  {item.categoryName}
                </p>

                <p className="admin-menu-description">
                  {item.description || "No description provided."}
                </p>

                <strong className="admin-menu-price">
                  ₱{Number(item.price).toFixed(2)}
                </strong>

                <div className="admin-menu-card-actions">
                  <Button onClick={() => openEditForm(item)}>
                    Edit
                  </Button>

                  <Button
                    variant="accent"
                    onClick={() => handleDelete(item)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminMenuPage;