import { useEffect, useState } from 'react'
import { apiRequest } from '../utils/api.js'
import DataTable from '../components/DataTable.jsx'
import PropertyForm from '../components/forms/PropertyForm.jsx'
import FormModal from '../components/modals/FormModal.jsx'

function PropertiesPage() {
  const [properties, setProperties] = useState([])
  const [editingPropertyId, setEditingPropertyId] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [pageError, setPageError] = useState('')
  const [isLoadingList, setIsLoadingList] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    const loadProperties = async () => {
      try {
        const data = await apiRequest('/api/properties')
        setProperties(data)
      } catch (loadError) {
        setPageError(loadError.message)
      } finally {
        setIsLoadingList(false)
      }
    }

    void loadProperties()
  }, [])

  const openCreateModal = () => {
    setIsCreateModalOpen(true)
  }

  const closeCreateModal = () => {
    setIsCreateModalOpen(false)
  }

  const onCreated = (createdProperty) => {
    setProperties((prev) => [createdProperty, ...prev])
    closeCreateModal()
  }

  const startEdit = (propertyId) => {
    setEditingPropertyId(propertyId)
  }

  const cancelEdit = () => {
    setEditingPropertyId(null)
  }

  const onUpdated = (updatedProperty) => {
    setProperties((prev) =>
      prev.map((property) => (property.id === updatedProperty.id ? { ...property, ...updatedProperty } : property)),
    )
    cancelEdit()
  }

  const onDelete = async (propertyId) => {
    const isConfirmed = window.confirm('Delete this property?')
    if (!isConfirmed) return

    setPageError('')
    setDeletingId(propertyId)
    try {
      await apiRequest(`/api/properties/${propertyId}`, { method: 'DELETE' })
      setProperties((prev) => prev.filter((property) => property.id !== propertyId))
      if (editingPropertyId === propertyId) {
        cancelEdit()
      }
    } catch (deleteError) {
      setPageError(deleteError.message)
    } finally {
      setDeletingId(null)
    }
  }

  const propertyColumns = [
    { key: 'title', label: 'Title' },
    { key: 'address', label: 'Address' },
    { key: 'price', label: 'Price' },
    {
      key: 'actions',
      label: 'Actions',
      render: (property) => (
        <div className="row-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => startEdit(property.id)}
            disabled={deletingId === property.id}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={() => onDelete(property.id)}
            disabled={deletingId === property.id}
          >
            {deletingId === property.id ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      ),
    },
  ]

  return (
    <section className="page-content">
      <div className="card">
        <div className="header-actions">
          <h2>My Properties</h2>
          <button type="button" onClick={openCreateModal}>
            Add Property
          </button>
        </div>
        {pageError ? <p className="error">{pageError}</p> : null}
        {isLoadingList ? <p>Loading properties...</p> : null}
        {!isLoadingList ? (
          <DataTable
            columns={propertyColumns}
            rows={properties}
            rowKey={(property) => property.id}
            emptyText="No properties yet."
          />
        ) : null}
      </div>

      {isCreateModalOpen ? (
        <FormModal title="Add Property" onClose={closeCreateModal}>
          <PropertyForm
            key="create-property-form"
            mode="create"
            onSaved={onCreated}
          />
        </FormModal>
      ) : null}

      {editingPropertyId ? (
        <FormModal title="Edit Property" onClose={cancelEdit}>
          <PropertyForm
            key={`edit-property-${editingPropertyId}`}
            mode="edit"
            propertyId={editingPropertyId}
            onSaved={onUpdated}
          />
        </FormModal>
      ) : null}
    </section>
  )
}

export default PropertiesPage
