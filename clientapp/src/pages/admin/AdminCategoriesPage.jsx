import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/categoryService";

const initialFormData = {
  categoryName: "",
  description: "",
  isActive: true,
};

function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function loadCategories() {
    try {
      setErrorMessage("");
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      setErrorMessage(error.message || "Unable to load categories.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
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

  function openEditForm(category) {
    setEditingId(category.categoryId);
    setFormData({
      categoryName: category.categoryName,
      description: category.description || "",
      isActive: category.isActive,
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
        categoryName: formData.categoryName.trim(),
        description: formData.description.trim() || null,
        ...(editingId !== null && {
          isActive: formData.isActive,
        }),
      };

      if (editingId !== null) {
        await updateCategory(editingId, payload);
        setSuccessMessage("Category updated successfully.");
      } else {
        await createCategory(payload);
        setSuccessMessage("Category created successfully.");
      }

      closeForm();
      await loadCategories();
    } catch (error) {
      setErrorMessage(error.message || "Unable to save category.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(category) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.categoryName}"?`
    );

    if (!confirmed) return;

    try {
      setErrorMessage("");
      setSuccessMessage("");

      await deleteCategory(category.categoryId);

      setSuccessMessage("Category deleted successfully.");
      await loadCategories();
    } catch (error) {
      setErrorMessage(
        error.message ||
          "Unable to delete category. It may have associated menu items."
      );
    }
  }

  const filteredCategories = categories.filter((category) =>
    category.categoryName
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="page-container">
      <PageHeader
        title="Category Management"
        description="Create, update, and manage restaurant menu categories."
      >
        <Button onClick={openCreateForm}>+ Add Category</Button>
      </PageHeader>

      {errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {isFormVisible && (
        <div className="card admin-category-form-card">
          <h2>{editingId !== null ? "Edit Category" : "Add Category"}</h2>

          <form onSubmit={handleSubmit}>
            <div className="admin-category-form-grid">
              <div>
                <label htmlFor="categoryName">Category Name</label>
                <input
                  id="categoryName"
                  name="categoryName"
                  className="form-control"
                  value={formData.categoryName}
                  onChange={handleInputChange}
                  maxLength={100}
                  required
                />
              </div>

              <div>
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

              {editingId !== null && (
                <label className="admin-category-active">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                  />
                  Active
                </label>
              )}
            </div>

            <div className="admin-category-form-actions">
              <Button type="submit" disabled={isSaving}>
                {isSaving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Category"
                    : "Create Category"}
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

      <div className="card admin-category-search">
        <input
          type="text"
          className="form-control"
          placeholder="Search categories..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      {isLoading && <p>Loading categories...</p>}

      {!isLoading && filteredCategories.length === 0 && (
        <div className="card">
          <h2>No Categories Found</h2>
          <p>Try changing your search or add a new category.</p>
        </div>
      )}

      {!isLoading && filteredCategories.length > 0 && (
        <div className="admin-category-grid">
          {filteredCategories.map((category) => (
            <div className="card admin-category-card" key={category.categoryId}>
              <div className="admin-category-card-header">
                <div>
                  <h3>{category.categoryName}</h3>
                  <span>Category #{category.categoryId}</span>
                </div>

                <span
                  className={
                    category.isActive
                      ? "category-status active"
                      : "category-status inactive"
                  }
                >
                  {category.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <p className="admin-category-description">
                {category.description || "No description provided."}
              </p>

              <span className="admin-category-date">
                Created:{" "}
                {new Date(category.createdDate).toLocaleDateString()}
              </span>

              <div className="admin-category-card-actions">
                <Button onClick={() => openEditForm(category)}>
                  Edit
                </Button>

                <Button
                  variant="accent"
                  onClick={() => handleDelete(category)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminCategoriesPage;