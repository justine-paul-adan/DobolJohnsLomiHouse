
import { useEffect, useState } from 'react';

import {
  Tags,
  Plus,
  Search,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
} from 'lucide-react';

import {
  getCategories,
  createCategory,
  updateCategory,
} from '../../services/categoryService';

const initialFormData = {
  categoryName: '',
  description: '',
};

function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState(initialFormData);
  const [editingCategory, setEditingCategory] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formError, setFormError] = useState('');

  async function loadCategories() {
    try {
      setIsLoading(true);
      setErrorMessage('');

      const response = await getCategories();

      setCategories(
        Array.isArray(response) ? response : response?.data || []
      );
    } catch (error) {
      console.error('Failed to load categories:', error);
      setErrorMessage('Unable to load categories. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function openAddForm() {
    setEditingCategory(null);
    setFormData(initialFormData);
    setFormError('');
    setErrorMessage('');
    setSuccessMessage('');
    setIsFormOpen(true);
  }

  function openEditForm(category) {
    setEditingCategory(category);

    setFormData({
      categoryName: category.categoryName || '',
      description: category.description || '',
    });

    setFormError('');
    setErrorMessage('');
    setSuccessMessage('');
    setIsFormOpen(true);
  }

  function closeForm() {
    if (isSaving) return;

    setIsFormOpen(false);
    setEditingCategory(null);
    setFormData(initialFormData);
    setFormError('');
  }

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setFormError('');
    setSuccessMessage('');

    const categoryName = formData.categoryName.trim();
    const description = formData.description.trim();

    if (!categoryName) {
      setFormError('Category name is required.');
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.categoryId !== editingCategory?.categoryId &&
        category.categoryName?.trim().toLowerCase() ===
          categoryName.toLowerCase()
    );

    if (duplicate) {
      setFormError('A category with this name already exists.');
      return;
    }

    const payload = {
      categoryName,
      description: description || null,
    };

    try {
      setIsSaving(true);

      if (editingCategory) {
        await updateCategory(editingCategory.categoryId, payload);
        setSuccessMessage('Category updated successfully.');
      } else {
        await createCategory(payload);
        setSuccessMessage('Category added successfully.');
      }

      setIsFormOpen(false);
      setEditingCategory(null);
      setFormData(initialFormData);

      await loadCategories();
    } catch (error) {
      console.error('Failed to save category:', error);

      setFormError(
        error.response?.data?.message ||
          error.response?.data ||
          'Unable to save category. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  const filteredCategories = categories.filter((category) =>
    (category.categoryName || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-categories-page">

      {/* Page Heading */}
      <div className="admin-page-heading">
        <div className="admin-page-title">
          <Tags size={27} />

          <div>
            <h1>Category Management</h1>
            <p>Organize and manage your menu categories.</p>
          </div>
        </div>

        <button
          type="button"
          className="admin-primary-button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="admin-category-alert error">
          <AlertCircle size={18} />
          <span>{errorMessage}</span>

          <button
            type="button"
            onClick={loadCategories}
            aria-label="Retry loading categories"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      )}

      {successMessage && (
        <div className="admin-category-alert success">
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Search Toolbar */}
      <div className="admin-category-toolbar">
        <div className="admin-category-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Categories */}
      {isLoading ? (
        <div className="admin-category-state">
          <LoaderCircle size={32} className="admin-category-spinner" />
          <strong>Loading categories...</strong>
        </div>
      ) : errorMessage && categories.length === 0 ? (
        <div className="admin-category-state">
          <AlertCircle size={32} />
          <strong>Unable to load categories</strong>

          <button
            type="button"
            className="admin-primary-button"
            onClick={loadCategories}
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="admin-category-state">
          <Tags size={36} />
          <strong>No Categories Found</strong>
          <span>
            {searchTerm
              ? 'Try changing your search.'
              : 'Create your first menu category.'}
          </span>
        </div>
      ) : (
        <div className="admin-category-grid">
          {filteredCategories.map((category) => (
            <article
              className="admin-category-card"
              key={category.categoryId}
            >
              {/* Category Icon Area */}
              <div className="admin-category-card-visual">
                <div className="admin-category-card-icon">
                  <Tags size={36} />
                </div>
              </div>

              {/* Category Details */}
              <div className="admin-category-card-content">
                <div className="admin-category-card-title">
                  <h3>{category.categoryName}</h3>
                </div>

                <p className="admin-category-card-description">
                  {category.description || 'No description provided.'}
                </p>

                <span className="admin-category-card-id">
                  Category ID: {category.categoryId}
                </span>

                {/* Actions */}
                <div className="admin-category-card-actions">
                  <button
                    type="button"
                    className="admin-category-edit-button"
                    onClick={() => openEditForm(category)}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    className="admin-category-delete-button"
                    disabled
                    title="Delete functionality is not available yet"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isFormOpen && (
        <div
          className="admin-category-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isSaving
            ) {
              closeForm();
            }
          }}
        >
          <div
            className="admin-category-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-category-modal-title"
          >
            <div className="admin-category-modal-header">
              <div>
                <h2 id="admin-category-modal-title">
                  {editingCategory ? 'Edit Category' : 'Add Category'}
                </h2>

                <p>
                  {editingCategory
                    ? 'Update the category information below.'
                    : 'Enter the new category information below.'}
                </p>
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

            {formError && (
              <div className="admin-category-modal-error">
                <AlertCircle size={18} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="admin-category-modal-body">
                <div className="admin-category-form-field">
                  <label htmlFor="categoryName">
                    Category Name <span>*</span>
                  </label>

                  <input
                    id="categoryName"
                    name="categoryName"
                    type="text"
                    placeholder="Enter category name"
                    value={formData.categoryName}
                    onChange={handleInputChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="admin-category-form-field">
                  <label htmlFor="description">Description</label>

                  <textarea
                    id="description"
                    name="description"
                    placeholder="Enter category description"
                    rows={4}
                    maxLength={500}
                    value={formData.description}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="admin-category-modal-actions">
                <button
                  type="button"
                  className="admin-category-cancel-button"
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
                      <LoaderCircle
                        size={17}
                        className="admin-category-spinner"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {editingCategory
                        ? 'Update Category'
                        : 'Create Category'}
                    </>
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

export default AdminCategoriesPage;
